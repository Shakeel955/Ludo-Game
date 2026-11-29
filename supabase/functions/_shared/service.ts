// No keys in source. Service credentials exist only in the Edge runtime.
export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string) { super(code); }
}
export class Service {
  constructor(readonly url: string, private readonly secret: string) {}
  static environment() {
    const url = Deno.env.get('SUPABASE_URL');
    const secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !secret) throw new ApiError(503, 'SERVICE_UNAVAILABLE');
    return new Service(url.replace(/\/$/, ''), secret);
  }
  async request(path: string, options: RequestInit = {}) {
    const headers = new Headers(options.headers);
    headers.set('apikey', this.secret);
    headers.set('authorization', `Bearer ${this.secret}`);
    if (!headers.has('content-type')) headers.set('content-type', 'application/json');
    const response = await fetch(`${this.url}${path}`, {...options, headers});
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      const allowed = ['ALREADY_IN_ROOM','ROOM_UNAVAILABLE','MATCH_ALREADY_STARTED','ROOM_FULL',
        'STALE_VERSION','ACTION_ID_REUSED','NOT_EXPIRED','NOT_A_MEMBER','ACTION_EXPIRED',
        'STALE_ROOM','HOST_REQUIRED','ROOM_NOT_FULL','NOT_READY','STALE_PROFILE','STALE_REPORT','RECONNECT_EXPIRED',
        // admin_change_role raises STALE_ROLE on a version conflict
        // (202611240002_admin_sanctions.sql); without this entry the
        // specific code was masked as SERVICE_UNAVAILABLE (AT-ADM-15).
        'STALE_ROLE',
        // Conflict with current state (409): seats/colors already fixed,
        // leave requires a forfeit first, last owner cannot be demoted,
        // Sathi friend has not consented, frozen ruleset mismatch,
        // stale sanction version (ADM-FR-023).
        'COLORS_FIXED','FORFEIT_REQUIRED','LAST_OWNER',
        'FRIEND_CONSENT_REQUIRED','RULESET_MISMATCH','STALE_SANCTION'];
      // Malformed request values raised by RPC validation (400).
      const badRequest = ['INVALID_MESSAGE','INVALID_REPORT','INVALID_SEATS',
        'INVALID_START','INVALID_TRANSITION','INVALID_OPERATION',
        'INVALID_ACTION','INVALID_DECISION','INVALID_DURATION',
        'INVALID_FILTER','INVALID_ROLE','INVALID_STATUS','INVALID_NOTE'];
      // Referenced rows that do not exist (404).
      const notFound = ['MATCH_NOT_FOUND','PROFILE_NOT_FOUND',
        'PLAYER_NOT_FOUND','STAFF_NOT_FOUND','CASE_UNAVAILABLE'];
      // Unique-violation (e.g. rooms.code collision): callers that mint
      // random codes retry on this code instead of surfacing a 503.
      if (error.code === '23505') throw new ApiError(409, 'CODE_COLLISION');
      if (error.message === 'ACCESS_DENIED') throw new ApiError(403, 'ACCESS_DENIED');
      // Active moderation sanction blocks the action (ADM-FR-014).
      if (error.message === 'SANCTIONED') throw new ApiError(403, 'SANCTIONED');
      if (error.message === 'CHAT_RATE_LIMIT') throw new ApiError(429, 'CHAT_RATE_LIMIT');
      if (badRequest.includes(error.message)) throw new ApiError(400,error.message);
      if (notFound.includes(error.message)) throw new ApiError(404,error.message);
      if (allowed.includes(error.message)) throw new ApiError(409, error.message);
      throw new ApiError(503, 'SERVICE_UNAVAILABLE');
    }
    if (response.status === 204 || response.headers.get('content-length') === '0') return null;
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }
  async user(request: Request): Promise<string> {
    const authorization = request.headers.get('authorization') ?? '';
    if (!/^Bearer \S+$/i.test(authorization)) throw new ApiError(401, 'SIGN_IN_REQUIRED');
    // Verify against Auth on every request; never decode an unverified JWT as identity.
    const response = await fetch(`${this.url}/auth/v1/user`, {
      headers: {apikey: this.secret, authorization},
    });
    if (!response.ok) throw new ApiError(401, 'SIGN_IN_REQUIRED');
    const user = await response.json();
    if (typeof user.id !== 'string') throw new ApiError(401, 'SIGN_IN_REQUIRED');
    return user.id;
  }
  // Identity + email, for operations that need reauthentication
  // (ADM-FR-003/021). Same Auth verification as user().
  async userProfile(request: Request): Promise<{id: string; email: string | null}> {
    const authorization = request.headers.get('authorization') ?? '';
    if (!/^Bearer \S+$/i.test(authorization)) throw new ApiError(401, 'SIGN_IN_REQUIRED');
    const response = await fetch(`${this.url}/auth/v1/user`, {
      headers: {apikey: this.secret, authorization},
    });
    if (!response.ok) throw new ApiError(401, 'SIGN_IN_REQUIRED');
    const user = await response.json();
    if (typeof user.id !== 'string') throw new ApiError(401, 'SIGN_IN_REQUIRED');
    return {id: user.id, email: typeof user.email === 'string' ? user.email : null};
  }
  // Re-verify the caller's own password against Supabase Auth
  // (ADM-FR-003/021 high-trust authentication). Returns true only when
  // the password signs in as exactly the expected user id. The password
  // is used for this one check and never stored or logged.
  async reauthenticate(email: string, password: string, expectedUserId: string): Promise<boolean> {
    const response = await fetch(`${this.url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {apikey: this.secret, 'content-type': 'application/json'},
      body: JSON.stringify({email, password}),
    });
    if (!response.ok) return false;
    const data = await response.json().catch(() => ({}));
    return data?.user?.id === expectedUserId;
  }
  // Sanction enforcement (ADM-FR-014/028): throws 403 SANCTIONED when
  // the user holds an active, unexpired sanction of one of the given
  // actions. Expired sanctions (expires_at <= now) never block. The
  // SQL RPCs enforce the same rule as a backstop
  // (202611290002_admin_enforcement.sql); this check gives the fast,
  // truthful 403 before any write is attempted.
  async assertNotSanctioned(userId: string, actions: string[]) {
    const rows = await this.request(
      `/rest/v1/player_sanctions?user_id=eq.${userId}&active=eq.true&select=action,expires_at&limit=100`);
    const now = Date.now();
    const blocked = (rows as {action: string; expires_at: string | null}[]).some((row) =>
      actions.includes(row.action) &&
      (row.expires_at === null || Date.parse(row.expires_at) > now));
    if (blocked) throw new ApiError(403, 'SANCTIONED');
  }
}
export const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info',
  'access-control-allow-methods': 'POST, OPTIONS',
};
export function reply(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {status, headers: {...cors, 'content-type': 'application/json'}});
}
export async function body(request: Request, maxBytes = 4096): Promise<Record<string, unknown>> {
  // Bound the streamed body too: content-length alone is not trustworthy.
  const reader = request.body?.getReader();
  if (!reader) throw new ApiError(400, 'INVALID_REQUEST');
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) { await reader.cancel(); throw new ApiError(413, 'REQUEST_TOO_LARGE'); }
    chunks.push(value);
  }
  try {
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    const value = JSON.parse(new TextDecoder().decode(bytes));
    if (!value || Array.isArray(value) || typeof value !== 'object') throw Error();
    return value;
  } catch (_) { throw new ApiError(400, 'INVALID_REQUEST'); }
}
export function failure(error: unknown) {
  return error instanceof ApiError ? reply({code: error.code}, error.status)
    : reply({code: 'SERVICE_UNAVAILABLE'}, 503);
}
