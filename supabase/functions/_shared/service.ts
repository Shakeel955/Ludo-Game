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
        'STALE_ROOM','HOST_REQUIRED','ROOM_NOT_FULL','STALE_PROFILE','STALE_REPORT','RECONNECT_EXPIRED',
        // admin_change_role raises STALE_ROLE on a version conflict
        // (202611240002_admin_sanctions.sql); without this entry the
        // specific code was masked as SERVICE_UNAVAILABLE (AT-ADM-15).
        'STALE_ROLE'];
      if (error.message === 'ACCESS_DENIED') throw new ApiError(403, 'ACCESS_DENIED');
      if (error.message === 'CHAT_RATE_LIMIT') throw new ApiError(429, 'CHAT_RATE_LIMIT');
      if (['INVALID_MESSAGE','INVALID_REPORT'].includes(error.message)) throw new ApiError(400,error.message);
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
