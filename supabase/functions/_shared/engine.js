(function dartProgram(){function copyProperties(a,b){var s=Object.keys(a)
for(var r=0;r<s.length;r++){var q=s[r]
b[q]=a[q]}}function mixinPropertiesHard(a,b){var s=Object.keys(a)
for(var r=0;r<s.length;r++){var q=s[r]
if(!b.hasOwnProperty(q)){b[q]=a[q]}}}function mixinPropertiesEasy(a,b){Object.assign(b,a)}var z=function(){var s=function(){}
s.prototype={p:{}}
var r=new s()
if(!(Object.getPrototypeOf(r)&&Object.getPrototypeOf(r).p===s.prototype.p))return false
try{if(typeof navigator!="undefined"&&typeof navigator.userAgent=="string"&&navigator.userAgent.indexOf("Chrome/")>=0)return true
if(typeof version=="function"&&version.length==0){var q=version()
if(/^\d+\.\d+\.\d+\.\d+$/.test(q))return true}}catch(p){}return false}()
function inherit(a,b){a.prototype.constructor=a
a.prototype["$i"+a.name]=a
if(b!=null){if(z){Object.setPrototypeOf(a.prototype,b.prototype)
return}var s=Object.create(b.prototype)
copyProperties(a.prototype,s)
a.prototype=s}}function inheritMany(a,b){for(var s=0;s<b.length;s++){inherit(b[s],a)}}function mixinEasy(a,b){mixinPropertiesEasy(b.prototype,a.prototype)
a.prototype.constructor=a}function mixinHard(a,b){mixinPropertiesHard(b.prototype,a.prototype)
a.prototype.constructor=a}function lazy(a,b,c,d){var s=a
a[b]=s
a[c]=function(){if(a[b]===s){a[b]=d()}a[c]=function(){return this[b]}
return a[b]}}function lazyFinal(a,b,c,d){var s=a
a[b]=s
a[c]=function(){if(a[b]===s){var r=d()
if(a[b]!==s){A.j0(b)}a[b]=r}var q=a[b]
a[c]=function(){return q}
return q}}function makeConstList(a,b){if(b!=null)A.z(a,b)
a.$flags=7
return a}function convertToFastObject(a){function t(){}t.prototype=a
new t()
return a}function convertAllToFastObject(a){for(var s=0;s<a.length;++s){convertToFastObject(a[s])}}var y=0
function instanceTearOffGetter(a,b){var s=null
return a?function(c){if(s===null)s=A.eH(b)
return new s(c,this)}:function(){if(s===null)s=A.eH(b)
return new s(this,null)}}function staticTearOffGetter(a){var s=null
return function(){if(s===null)s=A.eH(a).prototype
return s}}var x=0
function tearOffParameters(a,b,c,d,e,f,g,h,i,j){if(typeof h=="number"){h+=x}return{co:a,iS:b,iI:c,rC:d,dV:e,cs:f,fs:g,fT:h,aI:i||0,nDA:j}}function installStaticTearOff(a,b,c,d,e,f,g,h){var s=tearOffParameters(a,true,false,c,d,e,f,g,h,false)
var r=staticTearOffGetter(s)
a[b]=r}function installInstanceTearOff(a,b,c,d,e,f,g,h,i,j){c=!!c
var s=tearOffParameters(a,false,c,d,e,f,g,h,i,!!j)
var r=instanceTearOffGetter(c,s)
a[b]=r}function setOrUpdateInterceptorsByTag(a){var s=v.interceptorsByTag
if(!s){v.interceptorsByTag=a
return}copyProperties(a,s)}function setOrUpdateLeafTags(a){var s=v.leafTags
if(!s){v.leafTags=a
return}copyProperties(a,s)}function updateTypes(a){var s=v.types
var r=s.length
s.push.apply(s,a)
return r}function updateHolder(a,b){copyProperties(b,a)
return a}var hunkHelpers=function(){var s=function(a,b,c,d,e){return function(f,g,h,i){return installInstanceTearOff(f,g,a,b,c,d,[h],i,e,false)}},r=function(a,b,c,d){return function(e,f,g,h){return installStaticTearOff(e,f,a,b,c,[g],h,d)}}
return{inherit:inherit,inheritMany:inheritMany,mixin:mixinEasy,mixinHard:mixinHard,installStaticTearOff:installStaticTearOff,installInstanceTearOff:installInstanceTearOff,_instance_0u:s(0,0,null,["$0"],0),_instance_1u:s(0,1,null,["$1"],0),_instance_2u:s(0,2,null,["$2"],0),_instance_0i:s(1,0,null,["$0"],0),_instance_1i:s(1,1,null,["$1"],0),_instance_2i:s(1,2,null,["$2"],0),_static_0:r(0,null,["$0"],0),_static_1:r(1,null,["$1"],0),_static_2:r(2,null,["$2"],0),makeConstList:makeConstList,lazy:lazy,lazyFinal:lazyFinal,updateHolder:updateHolder,convertToFastObject:convertToFastObject,updateTypes:updateTypes,setOrUpdateInterceptorsByTag:setOrUpdateInterceptorsByTag,setOrUpdateLeafTags:setOrUpdateLeafTags}}()
function initializeDeferredHunk(a){x=v.types.length
a(hunkHelpers,v,w,$)}var J={
eL(a,b,c,d){return{i:a,p:b,e:c,x:d}},
eI(a){var s,r,q,p,o,n="_$dart_js",m=a[v.dispatchPropertyName]
if(m==null)if($.eJ==null){A.iS()
m=a[v.dispatchPropertyName]}if(m!=null){s=m.p
if(!1===s)return m.i
if(!0===s)return a
r=Object.getPrototypeOf(a)
if(s===r)return m.i
if(m.e===r)throw A.b(A.ff("Return interceptor for "+A.C(s(a,m))))}q=a.constructor
if(q==null)p=null
else{o=$.e0
if(o==null)o=$.e0=A.ea(n)
p=q[o]}if(p!=null)return p
p=A.iX(a)
if(p!=null)return p
if(typeof a=="function")return B.S
s=Object.getPrototypeOf(a)
if(s==null)return B.B
if(s===Object.prototype)return B.B
if(typeof q=="function"){o=$.e0
if(o==null)o=$.e0=A.ea(n)
Object.defineProperty(q,o,{value:B.p,enumerable:false,writable:true,configurable:true})
return B.p}return B.p},
hj(a,b){if(a<0||a>4294967295)throw A.b(A.bA(a,0,4294967295,"length",null))
return J.hl(new Array(a),b)},
hk(a,b){if(a<0)throw A.b(A.ao("Length must be a non-negative integer: "+a))
return A.z(new Array(a),b.h("r<0>"))},
em(a,b){if(a<0)throw A.b(A.ao("Length must be a non-negative integer: "+a))
return A.z(new Array(a),b.h("r<0>"))},
hl(a,b){var s=A.z(a,b.h("r<0>"))
s.$flags=1
return s},
hm(a,b){var s=t.V
return J.fZ(s.a(a),s.a(b))},
f_(a){if(a<256)switch(a){case 9:case 10:case 11:case 12:case 13:case 32:case 133:case 160:return!0
default:return!1}switch(a){case 5760:case 8192:case 8193:case 8194:case 8195:case 8196:case 8197:case 8198:case 8199:case 8200:case 8201:case 8202:case 8232:case 8233:case 8239:case 8287:case 12288:case 65279:return!0
default:return!1}},
hn(a,b){var s,r
for(s=a.length;b<s;){r=a.charCodeAt(b)
if(r!==32&&r!==13&&!J.f_(r))break;++b}return b},
ho(a,b){var s,r,q
for(s=a.length;b>0;b=r){r=b-1
if(!(r<s))return A.d(a,r)
q=a.charCodeAt(r)
if(q!==32&&q!==13&&!J.f_(q))break}return b},
aH(a){if(typeof a=="number"){if(Math.floor(a)==a)return J.bg.prototype
return J.cb.prototype}if(typeof a=="string")return J.ag.prototype
if(a==null)return J.bh.prototype
if(typeof a=="boolean")return J.ca.prototype
if(Array.isArray(a))return J.r.prototype
if(typeof a!="object"){if(typeof a=="function")return J.ah.prototype
if(typeof a=="symbol")return J.bk.prototype
if(typeof a=="bigint")return J.bi.prototype
return a}if(a instanceof A.n)return a
return J.eI(a)},
b_(a){if(typeof a=="string")return J.ag.prototype
if(a==null)return a
if(Array.isArray(a))return J.r.prototype
if(typeof a!="object"){if(typeof a=="function")return J.ah.prototype
if(typeof a=="symbol")return J.bk.prototype
if(typeof a=="bigint")return J.bi.prototype
return a}if(a instanceof A.n)return a
return J.eI(a)},
ac(a){if(a==null)return a
if(Array.isArray(a))return J.r.prototype
if(typeof a!="object"){if(typeof a=="function")return J.ah.prototype
if(typeof a=="symbol")return J.bk.prototype
if(typeof a=="bigint")return J.bi.prototype
return a}if(a instanceof A.n)return a
return J.eI(a)},
iN(a){if(typeof a=="number")return J.aN.prototype
if(typeof a=="string")return J.ag.prototype
if(a==null)return a
if(!(a instanceof A.n))return J.ax.prototype
return a},
iO(a){if(typeof a=="string")return J.ag.prototype
if(a==null)return a
if(!(a instanceof A.n))return J.ax.prototype
return a},
J(a,b){if(a==null)return b==null
if(typeof a!="object")return b!=null&&a===b
return J.aH(a).Y(a,b)},
m(a,b){if(typeof b==="number")if(Array.isArray(a)||typeof a=="string"||A.iV(a,a[v.dispatchPropertyName]))if(b>>>0===b&&b<a.length)return a[b]
return J.b_(a).k(a,b)},
eP(a,b,c){return J.ac(a).t(a,b,c)},
eQ(a,b){return J.ac(a).q(a,b)},
fY(a,b){return J.ac(a).a6(a,b)},
fZ(a,b){return J.iN(a).a_(a,b)},
h_(a,b){return J.ac(a).B(a,b)},
c_(a,b){return J.ac(a).G(a,b)},
a4(a){return J.aH(a).gE(a)},
ei(a){return J.b_(a).gp(a)},
eR(a){return J.ac(a).gA(a)},
a5(a){return J.ac(a).gn(a)},
X(a){return J.b_(a).gi(a)},
h0(a){return J.aH(a).gH(a)},
cH(a,b,c){return J.ac(a).a0(a,b,c)},
h1(a,b){return J.ac(a).aM(a,b)},
b3(a){return J.aH(a).j(a)},
h2(a){return J.iO(a).bx(a)},
c8:function c8(){},
ca:function ca(){},
bh:function bh(){},
bj:function bj(){},
ai:function ai(){},
cr:function cr(){},
ax:function ax(){},
ah:function ah(){},
bi:function bi(){},
bk:function bk(){},
r:function r(a){this.$ti=a},
c9:function c9(){},
cL:function cL(a){this.$ti=a},
ap:function ap(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
aN:function aN(){},
bg:function bg(){},
cb:function cb(){},
ag:function ag(){}},A={en:function en(){},
ej(a,b,c){if(t.Q.b(a))return new A.bI(a,b.h("@<0>").u(c).h("bI<1,2>"))
return new A.aq(a,b.h("@<0>").u(c).h("aq<1,2>"))},
ak(a,b){a=a+b&536870911
a=a+((a&524287)<<10)&536870911
return a^a>>>6},
ez(a){a=a+((a&67108863)<<3)&536870911
a^=a>>>11
return a+((a&16383)<<15)&536870911},
iG(a,b,c){return a},
eK(a){var s,r
for(s=$.T.length,r=0;r<s;++r)if(a===$.T[r])return!0
return!1},
hF(a,b,c,d){A.dU(b,"start")
if(c!=null){A.dU(c,"end")
if(b>c)A.b2(A.bA(b,0,c,"start",null))}return new A.bD(a,b,c,d.h("bD<0>"))},
f7(a,b,c,d){if(t.Q.b(a))return new A.b8(a,b,c.h("@<0>").u(d).h("b8<1,2>"))
return new A.au(a,b,c.h("@<0>").u(d).h("au<1,2>"))},
eY(a,b,c){return new A.b7(a,b,c.h("b7<0>"))},
bf(){return new A.aR("No element")},
eZ(){return new A.aR("Too many elements")},
al:function al(){},
b4:function b4(a,b){this.a=a
this.$ti=b},
aq:function aq(a,b){this.a=a
this.$ti=b},
bI:function bI(a,b){this.a=a
this.$ti=b},
bH:function bH(){},
a6:function a6(a,b){this.a=a
this.$ti=b},
ar:function ar(a,b){this.a=a
this.$ti=b},
cJ:function cJ(a,b){this.a=a
this.b=b},
cI:function cI(a){this.a=a},
ce:function ce(a){this.a=a},
dV:function dV(){},
e:function e(){},
y:function y(){},
bD:function bD(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.$ti=d},
aa:function aa(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
au:function au(a,b,c){this.a=a
this.b=b
this.$ti=c},
b8:function b8(a,b,c){this.a=a
this.b=b
this.$ti=c},
br:function br(a,b,c){var _=this
_.a=null
_.b=a
_.c=b
_.$ti=c},
B:function B(a,b,c){this.a=a
this.b=b
this.$ti=c},
D:function D(a,b,c){this.a=a
this.b=b
this.$ti=c},
bG:function bG(a,b,c){this.a=a
this.b=b
this.$ti=c},
bd:function bd(a,b,c){this.a=a
this.b=b
this.$ti=c},
b7:function b7(a,b,c){this.a=a
this.b=b
this.$ti=c},
be:function be(a,b,c){var _=this
_.a=a
_.b=b
_.c=-1
_.$ti=c},
O:function O(){},
bZ:function bZ(){},
ek(a,b,c){var s,r,q,p,o,n,m,l=A.er(a.gD(),!0,b),k=l.length,j=0
for(;;){if(!(j<k)){s=!0
break}r=l[j]
if(typeof r!="string"||"__proto__"===r){s=!1
break}++j}if(s){q={}
for(p=0,j=0;j<l.length;l.length===k||(0,A.b1)(l),++j,p=o){r=l[j]
c.a(a.k(0,r))
o=p+1
q[r]=p}n=A.er(a.gN(),!0,c)
m=new A.a8(q,n,b.h("@<0>").u(c).h("a8<1,2>"))
m.$keys=l
return m}return new A.b5(A.hp(a,b,c),b.h("@<0>").u(c).h("b5<1,2>"))},
hb(){throw A.b(A.fg("Cannot modify unmodifiable Map"))},
hc(){throw A.b(A.fg("Cannot modify constant Set"))},
fL(a){var s=A.fK(a)
if(s!=null)return s
return"minified:"+a},
iV(a,b){var s
if(b!=null){s=b.x
if(s!=null)return s}return t.p.b(a)},
C(a){var s
if(typeof a=="string")return a
if(typeof a=="number"){if(a!==0)return""+a}else if(!0===a)return"true"
else if(!1===a)return"false"
else if(a==null)return"null"
s=J.b3(a)
return s},
by(a){var s,r=$.fa
if(r==null)r=$.fa=Symbol("identityHashCode")
s=a[r]
if(s==null){s=Math.random()*0x3fffffff|0
a[r]=s}return s},
cs(a){var s,r,q,p
if(a instanceof A.n)return A.S(A.an(a),null)
s=J.aH(a)
if(s===B.R||s===B.T||t.o.b(a)){r=B.r(a)
if(r!=="Object"&&r!=="")return r
q=a.constructor
if(typeof q=="function"){p=q.name
if(typeof p=="string"&&p!=="Object"&&p!=="")return p}}return A.S(A.an(a),null)},
fb(a){var s,r,q
if(a==null||typeof a=="number"||A.eE(a))return J.b3(a)
if(typeof a=="string")return JSON.stringify(a)
if(a instanceof A.af)return a.j(0)
if(a instanceof A.a3)return a.aE(!0)
s=$.fX()
for(r=0;r<1;++r){q=s[r].by(a)
if(q!=null)return q}return"Instance of '"+A.cs(a)+"'"},
L(a){var s
if(a<=65535)return String.fromCharCode(a)
if(a<=1114111){s=a-65536
return String.fromCharCode((B.b.aD(s,10)|55296)>>>0,s&1023|56320)}throw A.b(A.bA(a,0,1114111,null,null))},
d(a,b){if(a==null)J.X(a)
throw A.b(A.cF(a,b))},
cF(a,b){var s,r="index"
if(!A.eF(b))return new A.ae(!0,b,r,null)
s=J.X(a)
if(b<0||b>=s)return A.cK(b,s,a,r)
return A.hA(b,r)},
b(a){return A.M(a,new Error())},
M(a,b){var s
if(a==null)a=new A.bE()
b.dartException=a
s=A.j1
if("defineProperty" in Object){Object.defineProperty(b,"message",{get:s})
b.name=""}else b.toString=s
return b},
j1(){return J.b3(this.dartException)},
b2(a,b){throw A.M(a,b==null?new Error():b)},
cG(a,b,c){var s
if(b==null)b=0
if(c==null)c=0
s=Error()
A.b2(A.ib(a,b,c),s)},
ib(a,b,c){var s,r,q,p,o,n,m,l,k
if(typeof b=="string")s=b
else{r="[]=;add;removeWhere;retainWhere;removeRange;setRange;setInt8;setInt16;setInt32;setUint8;setUint16;setUint32;setFloat32;setFloat64".split(";")
q=r.length
p=b
if(p>q){c=p/q|0
p%=q}s=r[p]}o=typeof c=="string"?c:"modify;remove from;add to".split(";")[c]
n=t.j.b(a)?"list":"ByteData"
m=a.$flags|0
l="a "
if((m&4)!==0)k="constant "
else if((m&2)!==0){k="unmodifiable "
l="an "}else k=(m&1)!==0?"fixed-length ":""
return new A.bF("'"+s+"': Cannot "+o+" "+l+k+n)},
b1(a){throw A.b(A.K(a))},
ab(a){var s,r,q,p,o,n
a=A.j_(a.replace(String({}),"$receiver$"))
s=a.match(/\\\$[a-zA-Z]+\\\$/g)
if(s==null)s=A.z([],t.s)
r=s.indexOf("\\$arguments\\$")
q=s.indexOf("\\$argumentsExpr\\$")
p=s.indexOf("\\$expr\\$")
o=s.indexOf("\\$method\\$")
n=s.indexOf("\\$receiver\\$")
return new A.dW(a.replace(new RegExp("\\\\\\$arguments\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$argumentsExpr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$expr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$method\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$receiver\\\\\\$","g"),"((?:x|[^x])*)"),r,q,p,o,n)},
dX(a){return function($expr$){var $argumentsExpr$="$arguments$"
try{$expr$.$method$($argumentsExpr$)}catch(s){return s.message}}(a)},
fe(a){return function($expr$){try{$expr$.$method$}catch(s){return s.message}}(a)},
eo(a,b){var s=b==null,r=s?null:b.method
return new A.cc(a,r,s?null:b.receiver)},
eN(a){if(a==null)return new A.dQ(a)
if(typeof a!=="object")return a
if("dartException" in a)return A.aJ(a,a.dartException)
return A.iF(a)},
aJ(a,b){if(t.C.b(b))if(b.$thrownJsError==null)b.$thrownJsError=a
return b},
iF(a){var s,r,q,p,o,n,m,l,k,j,i,h,g
if(!("message" in a))return a
s=a.message
if("number" in a&&typeof a.number=="number"){r=a.number
q=r&65535
if((B.b.aD(r,16)&8191)===10)switch(q){case 438:return A.aJ(a,A.eo(A.C(s)+" (Error "+q+")",null))
case 445:case 5007:A.C(s)
return A.aJ(a,new A.bx())}}if(a instanceof TypeError){p=$.fN()
o=$.fO()
n=$.fP()
m=$.fQ()
l=$.fT()
k=$.fU()
j=$.fS()
$.fR()
i=$.fW()
h=$.fV()
g=p.O(s)
if(g!=null)return A.aJ(a,A.eo(A.x(s),g))
else{g=o.O(s)
if(g!=null){g.method="call"
return A.aJ(a,A.eo(A.x(s),g))}else if(n.O(s)!=null||m.O(s)!=null||l.O(s)!=null||k.O(s)!=null||j.O(s)!=null||m.O(s)!=null||i.O(s)!=null||h.O(s)!=null){A.x(s)
return A.aJ(a,new A.bx())}}return A.aJ(a,new A.cx(typeof s=="string"?s:""))}if(a instanceof RangeError){if(typeof s=="string"&&s.indexOf("call stack")!==-1)return new A.bC()
s=function(b){try{return String(b)}catch(f){}return null}(a)
return A.aJ(a,new A.ae(!1,null,null,typeof s=="string"?s.replace(/^RangeError:\s*/,""):s))}if(typeof InternalError=="function"&&a instanceof InternalError)if(typeof s=="string"&&s==="too much recursion")return new A.bC()
return a},
eM(a){if(a==null)return J.a4(a)
if(typeof a=="object")return A.by(a)
return J.a4(a)},
iH(a){if(typeof a=="number")return B.u.gE(a)
if(a instanceof A.cE)return A.by(a)
if(a instanceof A.a3)return a.gE(a)
return A.eM(a)},
fG(a,b){var s,r,q,p=a.length
for(s=0;s<p;s=q){r=s+1
q=r+1
b.t(0,a[s],a[r])}return b},
il(a,b,c,d,e,f){t.Z.a(a)
switch(A.t(b)){case 0:return a.$0()
case 1:return a.$1(c)
case 2:return a.$2(c,d)
case 3:return a.$3(c,d,e)
case 4:return a.$4(c,d,e,f)}throw A.b(new A.e_("Unsupported number of arguments for wrapped closure"))},
iI(a,b){var s=a.$identity
if(!!s)return s
s=A.iJ(a,b)
a.$identity=s
return s},
iJ(a,b){var s
switch(b){case 0:s=a.$0
break
case 1:s=a.$1
break
case 2:s=a.$2
break
case 3:s=a.$3
break
case 4:s=a.$4
break
default:s=null}if(s!=null)return s.bind(a)
return function(c,d,e){return function(f,g,h,i){return e(c,d,f,g,h,i)}}(a,b,A.il)},
ha(a2){var s,r,q,p,o,n,m,l,k,j,i=a2.co,h=a2.iS,g=a2.iI,f=a2.nDA,e=a2.aI,d=a2.fs,c=a2.cs,b=d[0],a=c[0],a0=i[b],a1=a2.fT
a1.toString
s=h?Object.create(new A.cu().constructor.prototype):Object.create(new A.aK(null,null).constructor.prototype)
s.$initialize=s.constructor
r=h?function static_tear_off(){this.$initialize()}:function tear_off(a3,a4){this.$initialize(a3,a4)}
s.constructor=r
r.prototype=s
s.$_name=b
s.$_target=a0
q=!h
if(q)p=A.eW(b,a0,g,f)
else{s.$static_name=b
p=a0}s.$S=A.h6(a1,h,g)
s[a]=p
for(o=p,n=1;n<d.length;++n){m=d[n]
if(typeof m=="string"){l=i[m]
k=m
m=l}else k=""
j=c[n]
if(j!=null){if(q)m=A.eW(k,m,g,f)
s[j]=m}if(n===e)o=m}s.$C=o
s.$R=a2.rC
s.$D=a2.dV
return r},
h6(a,b,c){if(typeof a=="number")return a
if(typeof a=="string"){if(b)throw A.b("Cannot compute signature for static tearoff.")
return function(d,e){return function(){return e(this,d)}}(a,A.h4)}throw A.b("Error in functionType of tearoff")},
h7(a,b,c,d){var s=A.eV
switch(b?-1:a){case 0:return function(e,f){return function(){return f(this)[e]()}}(c,s)
case 1:return function(e,f){return function(g){return f(this)[e](g)}}(c,s)
case 2:return function(e,f){return function(g,h){return f(this)[e](g,h)}}(c,s)
case 3:return function(e,f){return function(g,h,i){return f(this)[e](g,h,i)}}(c,s)
case 4:return function(e,f){return function(g,h,i,j){return f(this)[e](g,h,i,j)}}(c,s)
case 5:return function(e,f){return function(g,h,i,j,k){return f(this)[e](g,h,i,j,k)}}(c,s)
default:return function(e,f){return function(){return e.apply(f(this),arguments)}}(d,s)}},
eW(a,b,c,d){if(c)return A.h9(a,b,d)
return A.h7(b.length,d,a,b)},
h8(a,b,c,d){var s=A.eV,r=A.h5
switch(b?-1:a){case 0:throw A.b(new A.ct("Intercepted function with no arguments."))
case 1:return function(e,f,g){return function(){return f(this)[e](g(this))}}(c,r,s)
case 2:return function(e,f,g){return function(h){return f(this)[e](g(this),h)}}(c,r,s)
case 3:return function(e,f,g){return function(h,i){return f(this)[e](g(this),h,i)}}(c,r,s)
case 4:return function(e,f,g){return function(h,i,j){return f(this)[e](g(this),h,i,j)}}(c,r,s)
case 5:return function(e,f,g){return function(h,i,j,k){return f(this)[e](g(this),h,i,j,k)}}(c,r,s)
case 6:return function(e,f,g){return function(h,i,j,k,l){return f(this)[e](g(this),h,i,j,k,l)}}(c,r,s)
default:return function(e,f,g){return function(){var q=[g(this)]
Array.prototype.push.apply(q,arguments)
return e.apply(f(this),q)}}(d,r,s)}},
h9(a,b,c){var s,r
if($.eT==null)$.eT=A.eS("interceptor")
if($.eU==null)$.eU=A.eS("receiver")
s=b.length
r=A.h8(s,c,a,b)
return r},
eH(a){return A.ha(a)},
h4(a,b){return A.bX(v.typeUniverse,A.an(a.a),b)},
eV(a){return a.a},
h5(a){return a.b},
eS(a){var s,r,q,p=new A.aK("receiver","interceptor"),o=Object.getOwnPropertyNames(p)
o.$flags=1
s=o
for(o=s.length,r=0;r<o;++r){q=s[r]
if(p[q]===a)return q}throw A.b(A.ao("Field name "+a+" not found."))},
ea(a){return v.getIsolateTag(a)},
iX(a){var s,r,q,p,o,n=A.x($.fH.$1(a)),m=$.e9[n]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.ee[n]
if(s!=null)return s
r=v.interceptorsByTag[n]
if(r==null){q=A.fx($.fE.$2(a,n))
if(q!=null){m=$.e9[q]
if(m!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}s=$.ee[q]
if(s!=null)return s
r=v.interceptorsByTag[q]
n=q}}if(r==null)return null
s=r.prototype
p=n[0]
if(p==="!"){m=A.eg(s)
$.e9[n]=m
Object.defineProperty(a,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
return m.i}if(p==="~"){$.ee[n]=s
return s}if(p==="-"){o=A.eg(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}if(p==="+")return A.fI(a,s)
if(p==="*")throw A.b(A.ff(n))
if(v.leafTags[n]===true){o=A.eg(s)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:o,enumerable:false,writable:true,configurable:true})
return o.i}else return A.fI(a,s)},
fI(a,b){var s=Object.getPrototypeOf(a)
Object.defineProperty(s,v.dispatchPropertyName,{value:J.eL(b,s,null,null),enumerable:false,writable:true,configurable:true})
return b},
eg(a){return J.eL(a,!1,null,!!a.$iR)},
iZ(a,b,c){var s=b.prototype
if(v.leafTags[a]===true)return A.eg(s)
else return J.eL(s,c,null,null)},
iS(){if(!0===$.eJ)return
$.eJ=!0
A.iT()},
iT(){var s,r,q,p,o,n,m,l
$.e9=Object.create(null)
$.ee=Object.create(null)
A.iR()
s=v.interceptorsByTag
r=Object.getOwnPropertyNames(s)
if(typeof window!="undefined"){window
q=function(){}
for(p=0;p<r.length;++p){o=r[p]
n=$.fJ.$1(o)
if(n!=null){m=A.iZ(o,s[o],n)
if(m!=null){Object.defineProperty(n,v.dispatchPropertyName,{value:m,enumerable:false,writable:true,configurable:true})
q.prototype=n}}}}for(p=0;p<r.length;++p){o=r[p]
if(/^[A-Za-z_]/.test(o)){l=s[o]
s["!"+o]=l
s["~"+o]=l
s["-"+o]=l
s["+"+o]=l
s["*"+o]=l}}},
iR(){var s,r,q,p,o,n,m=B.K()
m=A.aZ(B.L,A.aZ(B.M,A.aZ(B.t,A.aZ(B.t,A.aZ(B.N,A.aZ(B.O,A.aZ(B.P(B.r),m)))))))
if(typeof dartNativeDispatchHooksTransformer!="undefined"){s=dartNativeDispatchHooksTransformer
if(typeof s=="function")s=[s]
if(Array.isArray(s))for(r=0;r<s.length;++r){q=s[r]
if(typeof q=="function")m=q(m)||m}}p=m.getTag
o=m.getUnknownTag
n=m.prototypeForTag
$.fH=new A.eb(p)
$.fE=new A.ec(o)
$.fJ=new A.ed(n)},
aZ(a,b){return a(b)||b},
iL(a,b){var s=b.length,r=v.rttc[""+s+";"+a]
if(r==null)return null
if(s===0)return r
if(s===r.length)return r.apply(null,b)
return r(b)},
j_(a){if(/[[\]{}()*+?.\\^$|]/.test(a))return a.replace(/[[\]{}()*+?.\\^$|]/g,"\\$&")
return a},
aV:function aV(a,b){this.a=a
this.b=b},
bQ:function bQ(a,b,c){this.a=a
this.b=b
this.c=c},
b5:function b5(a,b){this.a=a
this.$ti=b},
aL:function aL(){},
a8:function a8(a,b,c){this.a=a
this.b=b
this.$ti=c},
az:function az(a,b){this.a=a
this.$ti=b},
aA:function aA(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
bb:function bb(a,b){this.a=a
this.$ti=b},
b6:function b6(){},
bc:function bc(a,b){this.a=a
this.$ti=b},
bB:function bB(){},
dW:function dW(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
bx:function bx(){},
cc:function cc(a,b,c){this.a=a
this.b=b
this.c=c},
cx:function cx(a){this.a=a},
dQ:function dQ(a){this.a=a},
af:function af(){},
c2:function c2(){},
cv:function cv(){},
cu:function cu(){},
aK:function aK(a,b){this.a=a
this.b=b},
ct:function ct(a){this.a=a},
Z:function Z(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
cN:function cN(a,b){this.a=a
this.b=b},
cM:function cM(a){this.a=a},
cR:function cR(a,b){var _=this
_.a=a
_.b=b
_.d=_.c=null},
a_:function a_(a,b){this.a=a
this.$ti=b},
bo:function bo(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
a9:function a9(a,b){this.a=a
this.$ti=b},
bp:function bp(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
bm:function bm(a,b){this.a=a
this.$ti=b},
bn:function bn(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
as:function as(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
eb:function eb(a){this.a=a},
ec:function ec(a){this.a=a},
ed:function ed(a){this.a=a},
a3:function a3(){},
aT:function aT(){},
aU:function aU(){},
aE(a,b,c){if(a>>>0!==a||a>=c)throw A.b(A.cF(b,a))},
aP:function aP(){},
bu:function bu(){},
ci:function ci(){},
aQ:function aQ(){},
bs:function bs(){},
bt:function bt(){},
cj:function cj(){},
ck:function ck(){},
cl:function cl(){},
cm:function cm(){},
cn:function cn(){},
co:function co(){},
cp:function cp(){},
bv:function bv(){},
cq:function cq(){},
bM:function bM(){},
bN:function bN(){},
bO:function bO(){},
bP:function bP(){},
ey(a,b){var s=b.c
return s==null?b.c=A.bV(a,"eX",[b.x]):s},
fc(a){var s=a.w
if(s===6||s===7)return A.fc(a.x)
return s===11||s===12},
hC(a){return a.as},
W(a){return A.e6(v.typeUniverse,a,!1)},
aF(a1,a2,a3,a4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=a2.w
switch(a0){case 5:case 1:case 2:case 3:case 4:return a2
case 6:s=a2.x
r=A.aF(a1,s,a3,a4)
if(r===s)return a2
return A.fo(a1,r,!0)
case 7:s=a2.x
r=A.aF(a1,s,a3,a4)
if(r===s)return a2
return A.fn(a1,r,!0)
case 8:q=a2.y
p=A.aY(a1,q,a3,a4)
if(p===q)return a2
return A.bV(a1,a2.x,p)
case 9:o=a2.x
n=A.aF(a1,o,a3,a4)
m=a2.y
l=A.aY(a1,m,a3,a4)
if(n===o&&l===m)return a2
return A.eB(a1,n,l)
case 10:k=a2.x
j=a2.y
i=A.aY(a1,j,a3,a4)
if(i===j)return a2
return A.fp(a1,k,i)
case 11:h=a2.x
g=A.aF(a1,h,a3,a4)
f=a2.y
e=A.iC(a1,f,a3,a4)
if(g===h&&e===f)return a2
return A.fm(a1,g,e)
case 12:d=a2.y
a4+=d.length
c=A.aY(a1,d,a3,a4)
o=a2.x
n=A.aF(a1,o,a3,a4)
if(c===d&&n===o)return a2
return A.eC(a1,n,c,!0)
case 13:b=a2.x
if(b<a4)return a2
a=a3[b-a4]
if(a==null)return a2
return a
default:throw A.b(A.c1("Attempted to substitute unexpected RTI kind "+a0))}},
aY(a,b,c,d){var s,r,q,p,o=b.length,n=A.e7(o)
for(s=!1,r=0;r<o;++r){q=b[r]
p=A.aF(a,q,c,d)
if(p!==q)s=!0
n[r]=p}return s?n:b},
iD(a,b,c,d){var s,r,q,p,o,n,m=b.length,l=A.e7(m)
for(s=!1,r=0;r<m;r+=3){q=b[r]
p=b[r+1]
o=b[r+2]
n=A.aF(a,o,c,d)
if(n!==o)s=!0
l.splice(r,3,q,p,n)}return s?l:b},
iC(a,b,c,d){var s,r=b.a,q=A.aY(a,r,c,d),p=b.b,o=A.aY(a,p,c,d),n=b.c,m=A.iD(a,n,c,d)
if(q===r&&o===p&&m===n)return b
s=new A.cA()
s.a=q
s.b=o
s.c=m
return s},
z(a,b){a[v.arrayRti]=b
return a},
fF(a){var s=a.$S
if(s!=null){if(typeof s=="number")return A.iQ(s)
return a.$S()}return null},
iU(a,b){var s
if(A.fc(b))if(a instanceof A.af){s=A.fF(a)
if(s!=null)return s}return A.an(a)},
an(a){if(a instanceof A.n)return A.f(a)
if(Array.isArray(a))return A.q(a)
return A.eD(J.aH(a))},
q(a){var s=a[v.arrayRti],r=t.b
if(s==null)return r
if(s.constructor!==r.constructor)return r
return s},
f(a){var s=a.$ti
return s!=null?s:A.eD(a)},
eD(a){var s=a.constructor,r=s.$ccache
if(r!=null)return r
return A.ij(a,s)},
ij(a,b){var s=a instanceof A.af?Object.getPrototypeOf(Object.getPrototypeOf(a)).constructor:b,r=A.i0(v.typeUniverse,s.name)
b.$ccache=r
return r},
iQ(a){var s,r=v.types,q=r[a]
if(typeof q=="string"){s=A.e6(v.typeUniverse,q,!1)
r[a]=s
return s}return q},
iP(a){return A.aG(A.f(a))},
eG(a){var s
if(a instanceof A.a3)return A.iM(a.$r,a.ah())
s=a instanceof A.af?A.fF(a):null
if(s!=null)return s
if(t.R.b(a))return J.h0(a).a
if(Array.isArray(a))return A.q(a)
return A.an(a)},
aG(a){var s=a.r
return s==null?a.r=new A.cE(a):s},
iM(a,b){var s,r,q=b,p=q.length
if(p===0)return t.F
if(0>=p)return A.d(q,0)
s=A.bX(v.typeUniverse,A.eG(q[0]),"@<0>")
for(r=1;r<p;++r){if(!(r<q.length))return A.d(q,r)
s=A.fr(v.typeUniverse,s,A.eG(q[r]))}return A.bX(v.typeUniverse,s,a)},
a1(a){return A.aG(A.e6(v.typeUniverse,a,!1))},
ii(a){var s=this
s.b=A.iB(s)
return s.b(a)},
iB(a){var s,r,q,p,o
if(a===t.K)return A.is
if(A.aI(a))return A.iw
s=a.w
if(s===6)return A.ig
if(s===1)return A.fC
if(s===7)return A.im
r=A.iA(a)
if(r!=null)return r
if(s===8){q=a.x
if(a.y.every(A.aI)){a.f="$i"+q
if(q==="j")return A.iq
if(a===t.m)return A.ip
return A.iv}}else if(s===10){p=A.iL(a.x,a.y)
o=p==null?A.fC:p
return o==null?A.fw(o):o}return A.id},
iA(a){if(a.w===8){if(a===t.S)return A.eF
if(a===t.i||a===t.H)return A.ir
if(a===t.N)return A.iu
if(a===t.y)return A.eE}return null},
ih(a){var s=this,r=A.ic
if(A.aI(s))r=A.i8
else if(s===t.K)r=A.fw
else if(A.b0(s)){r=A.ie
if(s===t.a3)r=A.i5
else if(s===t.aD)r=A.fx
else if(s===t.cG)r=A.i2
else if(s===t.n)r=A.fv
else if(s===t.I)r=A.i4
else if(s===t.aQ)r=A.i7}else if(s===t.S)r=A.t
else if(s===t.N)r=A.x
else if(s===t.y)r=A.aD
else if(s===t.H)r=A.fu
else if(s===t.i)r=A.i3
else if(s===t.m)r=A.i6
s.a=r
return s.a(a)},
id(a){var s=this
if(a==null)return A.b0(s)
return A.iW(v.typeUniverse,A.iU(a,s),s)},
ig(a){if(a==null)return!0
return this.x.b(a)},
iv(a){var s,r=this
if(a==null)return A.b0(r)
s=r.f
if(a instanceof A.n)return!!a[s]
return!!J.aH(a)[s]},
iq(a){var s,r=this
if(a==null)return A.b0(r)
if(typeof a!="object")return!1
if(Array.isArray(a))return!0
s=r.f
if(a instanceof A.n)return!!a[s]
return!!J.aH(a)[s]},
ip(a){var s=this
if(a==null)return!1
if(typeof a=="object"){if(a instanceof A.n)return!!a[s.f]
return!0}if(typeof a=="function")return!0
return!1},
fB(a){if(typeof a=="object"){if(a instanceof A.n)return t.m.b(a)
return!0}if(typeof a=="function")return!0
return!1},
ic(a){var s=this
if(a==null){if(A.b0(s))return a}else if(s.b(a))return a
throw A.M(A.fy(a,s),new Error())},
ie(a){var s=this
if(a==null||s.b(a))return a
throw A.M(A.fy(a,s),new Error())},
fy(a,b){return new A.bT("TypeError: "+A.fh(a,A.S(b,null)))},
fh(a,b){return A.c6(a)+": type '"+A.S(A.eG(a),null)+"' is not a subtype of type '"+b+"'"},
V(a,b){return new A.bT("TypeError: "+A.fh(a,b))},
im(a){var s=this
return s.x.b(a)||A.ey(v.typeUniverse,s).b(a)},
is(a){return a!=null},
fw(a){if(a!=null)return a
throw A.M(A.V(a,"Object"),new Error())},
iw(a){return!0},
i8(a){return a},
fC(a){return!1},
eE(a){return!0===a||!1===a},
aD(a){if(!0===a)return!0
if(!1===a)return!1
throw A.M(A.V(a,"bool"),new Error())},
i2(a){if(!0===a)return!0
if(!1===a)return!1
if(a==null)return a
throw A.M(A.V(a,"bool?"),new Error())},
i3(a){if(typeof a=="number")return a
throw A.M(A.V(a,"double"),new Error())},
i4(a){if(typeof a=="number")return a
if(a==null)return a
throw A.M(A.V(a,"double?"),new Error())},
eF(a){return typeof a=="number"&&Math.floor(a)===a},
t(a){if(typeof a=="number"&&Math.floor(a)===a)return a
throw A.M(A.V(a,"int"),new Error())},
i5(a){if(typeof a=="number"&&Math.floor(a)===a)return a
if(a==null)return a
throw A.M(A.V(a,"int?"),new Error())},
ir(a){return typeof a=="number"},
fu(a){if(typeof a=="number")return a
throw A.M(A.V(a,"num"),new Error())},
fv(a){if(typeof a=="number")return a
if(a==null)return a
throw A.M(A.V(a,"num?"),new Error())},
iu(a){return typeof a=="string"},
x(a){if(typeof a=="string")return a
throw A.M(A.V(a,"String"),new Error())},
fx(a){if(typeof a=="string")return a
if(a==null)return a
throw A.M(A.V(a,"String?"),new Error())},
i6(a){if(A.fB(a))return a
throw A.M(A.V(a,"JSObject"),new Error())},
i7(a){if(a==null)return a
if(A.fB(a))return a
throw A.M(A.V(a,"JSObject?"),new Error())},
fD(a,b){var s,r,q
for(s="",r="",q=0;q<a.length;++q,r=", ")s+=r+A.S(a[q],b)
return s},
iz(a,b){var s,r,q,p,o,n,m=a.x,l=a.y
if(""===m)return"("+A.fD(l,b)+")"
s=l.length
r=m.split(",")
q=r.length-s
for(p="(",o="",n=0;n<s;++n,o=", "){p+=o
if(q===0)p+="{"
p+=A.S(l[n],b)
if(q>=0)p+=" "+r[q];++q}return p+"})"},
fz(a3,a4,a5){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=", ",a2=null
if(a5!=null){s=a5.length
if(a4==null)a4=A.z([],t.s)
else a2=a4.length
r=a4.length
for(q=s;q>0;--q)B.a.q(a4,"T"+(r+q))
for(p=t.X,o="<",n="",q=0;q<s;++q,n=a1){m=a4.length
l=m-1-q
if(!(l>=0))return A.d(a4,l)
o=o+n+a4[l]
k=a5[q]
j=k.w
if(!(j===2||j===3||j===4||j===5||k===p))o+=" extends "+A.S(k,a4)}o+=">"}else o=""
p=a3.x
i=a3.y
h=i.a
g=h.length
f=i.b
e=f.length
d=i.c
c=d.length
b=A.S(p,a4)
for(a="",a0="",q=0;q<g;++q,a0=a1)a+=a0+A.S(h[q],a4)
if(e>0){a+=a0+"["
for(a0="",q=0;q<e;++q,a0=a1)a+=a0+A.S(f[q],a4)
a+="]"}if(c>0){a+=a0+"{"
for(a0="",q=0;q<c;q+=3,a0=a1){a+=a0
if(d[q+1])a+="required "
a+=A.S(d[q+2],a4)+" "+d[q]}a+="}"}if(a2!=null){a4.toString
a4.length=a2}return o+"("+a+") => "+b},
S(a,b){var s,r,q,p,o,n,m,l=a.w
if(l===5)return"erased"
if(l===2)return"dynamic"
if(l===3)return"void"
if(l===1)return"Never"
if(l===4)return"any"
if(l===6){s=a.x
r=A.S(s,b)
q=s.w
return(q===11||q===12?"("+r+")":r)+"?"}if(l===7)return"FutureOr<"+A.S(a.x,b)+">"
if(l===8){p=A.iE(a.x)
o=a.y
return o.length>0?p+("<"+A.fD(o,b)+">"):p}if(l===10)return A.iz(a,b)
if(l===11)return A.fz(a,b,null)
if(l===12)return A.fz(a.x,b,a.y)
if(l===13){n=a.x
m=b.length
n=m-1-n
if(!(n>=0&&n<m))return A.d(b,n)
return b[n]}return"?"},
iE(a){var s=A.fK(a)
if(s!=null)return s
return"minified:"+a},
i1(a,b){var s=a.tR[b]
while(typeof s=="string")s=a.tR[s]
return s},
i0(a,b){var s,r,q,p,o,n=a.eT,m=n[b]
if(m==null)return A.e6(a,b,!1)
else if(typeof m=="number"){s=m
r=A.bW(a,5,"#")
q=A.e7(s)
for(p=0;p<s;++p)q[p]=r
o=A.bV(a,b,q)
n[b]=o
return o}else return m},
i_(a,b){return A.fs(a.tR,b)},
hZ(a,b){return A.fs(a.eT,b)},
e6(a,b,c){var s,r=a.eC,q=r.get(b)
if(q!=null)return q
s=A.fq(a,null,b,!1)
r.set(b,s)
return s},
bX(a,b,c){var s,r,q=b.z
if(q==null)q=b.z=new Map()
s=q.get(c)
if(s!=null)return s
r=A.fq(a,b,c,!0)
q.set(c,r)
return r},
fr(a,b,c){var s,r,q,p=b.Q
if(p==null)p=b.Q=new Map()
s=c.as
r=p.get(s)
if(r!=null)return r
q=A.eB(a,b,c.w===9?c.y:[c])
p.set(s,q)
return q},
fq(a,b,c,d){return A.hS(A.hM(a,b,c,d))},
am(a,b){b.a=A.ih
b.b=A.ii
return b},
bW(a,b,c){var s,r,q=a.eC.get(c)
if(q!=null)return q
s=new A.a0(null,null)
s.w=b
s.as=c
r=A.am(a,s)
a.eC.set(c,r)
return r},
fo(a,b,c){var s,r=b.as+"?",q=a.eC.get(r)
if(q!=null)return q
s=A.hX(a,b,r,c)
a.eC.set(r,s)
return s},
hX(a,b,c,d){var s,r,q
if(d){s=b.w
r=!0
if(!A.aI(b))if(!(b===t.P||b===t.T))if(s!==6)r=s===7&&A.b0(b.x)
if(r)return b
else if(s===1)return t.P}q=new A.a0(null,null)
q.w=6
q.x=b
q.as=c
return A.am(a,q)},
fn(a,b,c){var s,r=b.as+"/",q=a.eC.get(r)
if(q!=null)return q
s=A.hV(a,b,r,c)
a.eC.set(r,s)
return s},
hV(a,b,c,d){var s,r
if(d){s=b.w
if(A.aI(b)||b===t.K)return b
else if(s===1)return A.bV(a,"eX",[b])
else if(b===t.P||b===t.T)return t.bc}r=new A.a0(null,null)
r.w=7
r.x=b
r.as=c
return A.am(a,r)},
hY(a,b){var s,r,q=""+b+"^",p=a.eC.get(q)
if(p!=null)return p
s=new A.a0(null,null)
s.w=13
s.x=b
s.as=q
r=A.am(a,s)
a.eC.set(q,r)
return r},
bU(a){var s,r,q,p=a.length
for(s="",r="",q=0;q<p;++q,r=",")s+=r+a[q].as
return s},
hU(a){var s,r,q,p,o,n=a.length
for(s="",r="",q=0;q<n;q+=3,r=","){p=a[q]
o=a[q+1]?"!":":"
s+=r+p+o+a[q+2].as}return s},
bV(a,b,c){var s,r,q,p=b
if(c.length>0)p+="<"+A.bU(c)+">"
s=a.eC.get(p)
if(s!=null)return s
r=new A.a0(null,null)
r.w=8
r.x=b
r.y=c
if(c.length>0)r.c=c[0]
r.as=p
q=A.am(a,r)
a.eC.set(p,q)
return q},
eB(a,b,c){var s,r,q,p,o,n
if(b.w===9){s=b.x
r=b.y.concat(c)}else{r=c
s=b}q=s.as+(";<"+A.bU(r)+">")
p=a.eC.get(q)
if(p!=null)return p
o=new A.a0(null,null)
o.w=9
o.x=s
o.y=r
o.as=q
n=A.am(a,o)
a.eC.set(q,n)
return n},
fp(a,b,c){var s,r,q="+"+(b+"("+A.bU(c)+")"),p=a.eC.get(q)
if(p!=null)return p
s=new A.a0(null,null)
s.w=10
s.x=b
s.y=c
s.as=q
r=A.am(a,s)
a.eC.set(q,r)
return r},
fm(a,b,c){var s,r,q,p,o,n=b.as,m=c.a,l=m.length,k=c.b,j=k.length,i=c.c,h=i.length,g="("+A.bU(m)
if(j>0){s=l>0?",":""
g+=s+"["+A.bU(k)+"]"}if(h>0){s=l>0?",":""
g+=s+"{"+A.hU(i)+"}"}r=n+(g+")")
q=a.eC.get(r)
if(q!=null)return q
p=new A.a0(null,null)
p.w=11
p.x=b
p.y=c
p.as=r
o=A.am(a,p)
a.eC.set(r,o)
return o},
eC(a,b,c,d){var s,r=b.as+("<"+A.bU(c)+">"),q=a.eC.get(r)
if(q!=null)return q
s=A.hW(a,b,c,r,d)
a.eC.set(r,s)
return s},
hW(a,b,c,d,e){var s,r,q,p,o,n,m,l
if(e){s=c.length
r=A.e7(s)
for(q=0,p=0;p<s;++p){o=c[p]
if(o.w===1){r[p]=o;++q}}if(q>0){n=A.aF(a,b,r,0)
m=A.aY(a,c,r,0)
return A.eC(a,n,m,c!==m)}}l=new A.a0(null,null)
l.w=12
l.x=b
l.y=c
l.as=d
return A.am(a,l)},
hM(a,b,c,d){return{u:a,e:b,r:c,s:[],p:0,n:d}},
hS(a){var s,r,q,p,o,n,m,l=a.r,k=a.s
for(s=l.length,r=0;r<s;){q=l.charCodeAt(r)
if(q>=48&&q<=57)r=A.hO(r+1,q,l,k)
else if((((q|32)>>>0)-97&65535)<26||q===95||q===36||q===124)r=A.fj(a,r,l,k,!1)
else if(q===46)r=A.fj(a,r,l,k,!0)
else{++r
switch(q){case 44:break
case 58:k.push(!1)
break
case 33:k.push(!0)
break
case 59:k.push(A.aC(a.u,a.e,k.pop()))
break
case 94:k.push(A.hY(a.u,k.pop()))
break
case 35:k.push(A.bW(a.u,5,"#"))
break
case 64:k.push(A.bW(a.u,2,"@"))
break
case 126:k.push(A.bW(a.u,3,"~"))
break
case 60:k.push(a.p)
a.p=k.length
break
case 62:A.hQ(a,k)
break
case 38:A.hP(a,k)
break
case 63:p=a.u
k.push(A.fo(p,A.aC(p,a.e,k.pop()),a.n))
break
case 47:p=a.u
k.push(A.fn(p,A.aC(p,a.e,k.pop()),a.n))
break
case 40:k.push(-3)
k.push(a.p)
a.p=k.length
break
case 41:A.hN(a,k)
break
case 91:k.push(a.p)
a.p=k.length
break
case 93:o=k.splice(a.p)
A.fk(a.u,a.e,o)
a.p=k.pop()
k.push(o)
k.push(-1)
break
case 123:k.push(a.p)
a.p=k.length
break
case 125:o=k.splice(a.p)
A.hT(a.u,a.e,o)
a.p=k.pop()
k.push(o)
k.push(-2)
break
case 43:n=l.indexOf("(",r)
k.push(l.substring(r,n))
k.push(-4)
k.push(a.p)
a.p=k.length
r=n+1
break
default:throw"Bad character "+q}}}m=k.pop()
return A.aC(a.u,a.e,m)},
hO(a,b,c,d){var s,r,q=b-48
for(s=c.length;a<s;++a){r=c.charCodeAt(a)
if(!(r>=48&&r<=57))break
q=q*10+(r-48)}d.push(q)
return a},
fj(a,b,c,d,e){var s,r,q,p,o,n,m=b+1
for(s=c.length;m<s;++m){r=c.charCodeAt(m)
if(r===46){if(e)break
e=!0}else{if(!((((r|32)>>>0)-97&65535)<26||r===95||r===36||r===124))q=r>=48&&r<=57
else q=!0
if(!q)break}}p=c.substring(b,m)
if(e){s=a.u
o=a.e
if(o.w===9)o=o.x
n=A.i1(s,o.x)[p]
if(n==null)A.b2('No "'+p+'" in "'+A.hC(o)+'"')
d.push(A.bX(s,o,n))}else d.push(p)
return m},
hQ(a,b){var s,r=a.u,q=A.fi(a,b),p=b.pop()
if(typeof p=="string")b.push(A.bV(r,p,q))
else{s=A.aC(r,a.e,p)
switch(s.w){case 11:b.push(A.eC(r,s,q,a.n))
break
default:b.push(A.eB(r,s,q))
break}}},
hN(a,b){var s,r,q,p=a.u,o=b.pop(),n=null,m=null
if(typeof o=="number")switch(o){case-1:n=b.pop()
break
case-2:m=b.pop()
break
default:b.push(o)
break}else b.push(o)
s=A.fi(a,b)
o=b.pop()
switch(o){case-3:o=b.pop()
if(n==null)n=p.sEA
if(m==null)m=p.sEA
r=A.aC(p,a.e,o)
q=new A.cA()
q.a=s
q.b=n
q.c=m
b.push(A.fm(p,r,q))
return
case-4:b.push(A.fp(p,b.pop(),s))
return
default:throw A.b(A.c1("Unexpected state under `()`: "+A.C(o)))}},
hP(a,b){var s=b.pop()
if(0===s){b.push(A.bW(a.u,1,"0&"))
return}if(1===s){b.push(A.bW(a.u,4,"1&"))
return}throw A.b(A.c1("Unexpected extended operation "+A.C(s)))},
fi(a,b){var s=b.splice(a.p)
A.fk(a.u,a.e,s)
a.p=b.pop()
return s},
aC(a,b,c){if(typeof c=="string")return A.bV(a,c,a.sEA)
else if(typeof c=="number"){b.toString
return A.hR(a,b,c)}else return c},
fk(a,b,c){var s,r=c.length
for(s=0;s<r;++s)c[s]=A.aC(a,b,c[s])},
hT(a,b,c){var s,r=c.length
for(s=2;s<r;s+=3)c[s]=A.aC(a,b,c[s])},
hR(a,b,c){var s,r,q=b.w
if(q===9){if(c===0)return b.x
s=b.y
r=s.length
if(c<=r)return s[c-1]
c-=r
b=b.x
q=b.w}else if(c===0)return b
if(q!==8)throw A.b(A.c1("Indexed base must be an interface type"))
s=b.y
if(c<=s.length)return s[c-1]
throw A.b(A.c1("Bad index "+c+" for "+b.j(0)))},
iW(a,b,c){var s,r=b.d
if(r==null)r=b.d=new Map()
s=r.get(c)
if(s==null){s=A.I(a,b,null,c,null)
r.set(c,s)}return s},
I(a,b,c,d,e){var s,r,q,p,o,n,m,l,k,j,i
if(b===d)return!0
if(A.aI(d))return!0
s=b.w
if(s===4)return!0
if(A.aI(b))return!1
if(b.w===1)return!0
r=s===13
if(r)if(A.I(a,c[b.x],c,d,e))return!0
q=d.w
p=t.P
if(b===p||b===t.T){if(q===7)return A.I(a,b,c,d.x,e)
return d===p||d===t.T||q===6}if(d===t.K){if(s===7)return A.I(a,b.x,c,d,e)
return s!==6}if(s===7){if(!A.I(a,b.x,c,d,e))return!1
return A.I(a,A.ey(a,b),c,d,e)}if(s===6)return A.I(a,p,c,d,e)&&A.I(a,b.x,c,d,e)
if(q===7){if(A.I(a,b,c,d.x,e))return!0
return A.I(a,b,c,A.ey(a,d),e)}if(q===6)return A.I(a,b,c,p,e)||A.I(a,b,c,d.x,e)
if(r)return!1
p=s!==11
if((!p||s===12)&&d===t.Z)return!0
o=s===10
if(o&&d===t.M)return!0
if(q===12){if(b===t.L)return!0
if(s!==12)return!1
n=b.y
m=d.y
l=n.length
if(l!==m.length)return!1
c=c==null?n:n.concat(c)
e=e==null?m:m.concat(e)
for(k=0;k<l;++k){j=n[k]
i=m[k]
if(!A.I(a,j,c,i,e)||!A.I(a,i,e,j,c))return!1}return A.fA(a,b.x,c,d.x,e)}if(q===11){if(b===t.L)return!0
if(p)return!1
return A.fA(a,b,c,d,e)}if(s===8){if(q!==8)return!1
return A.io(a,b,c,d,e)}if(o&&q===10)return A.it(a,b,c,d,e)
return!1},
fA(a3,a4,a5,a6,a7){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2
if(!A.I(a3,a4.x,a5,a6.x,a7))return!1
s=a4.y
r=a6.y
q=s.a
p=r.a
o=q.length
n=p.length
if(o>n)return!1
m=n-o
l=s.b
k=r.b
j=l.length
i=k.length
if(o+j<n+i)return!1
for(h=0;h<o;++h){g=q[h]
if(!A.I(a3,p[h],a7,g,a5))return!1}for(h=0;h<m;++h){g=l[h]
if(!A.I(a3,p[o+h],a7,g,a5))return!1}for(h=0;h<i;++h){g=l[m+h]
if(!A.I(a3,k[h],a7,g,a5))return!1}f=s.c
e=r.c
d=f.length
c=e.length
for(b=0,a=0;a<c;a+=3){a0=e[a]
for(;;){if(b>=d)return!1
a1=f[b]
b+=3
if(a0<a1)return!1
a2=f[b-2]
if(a1<a0){if(a2)return!1
continue}g=e[a+1]
if(a2&&!g)return!1
g=f[b-1]
if(!A.I(a3,e[a+2],a7,g,a5))return!1
break}}while(b<d){if(f[b+1])return!1
b+=3}return!0},
io(a,b,c,d,e){var s,r,q,p,o,n=b.x,m=d.x
while(n!==m){s=a.tR[n]
if(s==null)return!1
if(typeof s=="string"){n=s
continue}r=s[m]
if(r==null)return!1
q=r.length
p=q>0?new Array(q):v.typeUniverse.sEA
for(o=0;o<q;++o)p[o]=A.bX(a,b,r[o])
return A.ft(a,p,null,c,d.y,e)}return A.ft(a,b.y,null,c,d.y,e)},
ft(a,b,c,d,e,f){var s,r=b.length
for(s=0;s<r;++s)if(!A.I(a,b[s],d,e[s],f))return!1
return!0},
it(a,b,c,d,e){var s,r=b.y,q=d.y,p=r.length
if(p!==q.length)return!1
if(b.x!==d.x)return!1
for(s=0;s<p;++s)if(!A.I(a,r[s],c,q[s],e))return!1
return!0},
b0(a){var s=a.w,r=!0
if(!(a===t.P||a===t.T))if(!A.aI(a))if(s!==6)r=s===7&&A.b0(a.x)
return r},
aI(a){var s=a.w
return s===2||s===3||s===4||s===5||a===t.X},
fs(a,b){var s,r,q=Object.keys(b),p=q.length
for(s=0;s<p;++s){r=q[s]
a[r]=b[r]}},
e7(a){return a>0?new Array(a):v.typeUniverse.sEA},
a0:function a0(a,b){var _=this
_.a=a
_.b=b
_.r=_.f=_.d=_.c=null
_.w=0
_.as=_.Q=_.z=_.y=_.x=null},
cA:function cA(){this.c=this.b=this.a=null},
cE:function cE(a){this.a=a},
cz:function cz(){},
bT:function bT(a){this.a=a},
fl(a,b,c){return 0},
bS:function bS(a,b){var _=this
_.a=a
_.e=_.d=_.c=_.b=null
_.$ti=b},
aW:function aW(a,b){this.a=a
this.$ti=b},
f1(a,b){return new A.Z(a.h("@<0>").u(b).h("Z<1,2>"))},
at(a,b,c){return b.h("@<0>").u(c).h("ep<1,2>").a(A.fG(a,new A.Z(b.h("@<0>").u(c).h("Z<1,2>"))))},
cf(a,b){return new A.Z(a.h("@<0>").u(b).h("Z<1,2>"))},
eq(a){return new A.aB(a.h("aB<0>"))},
hq(a){return new A.aB(a.h("aB<0>"))},
eA(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
hp(a,b,c){var s=A.f1(b,c)
a.L(0,new A.cS(s,b,c))
return s},
cg(a,b,c){var s=A.f1(b,c)
s.Z(0,a)
return s},
hr(a,b){var s,r,q=A.eq(b)
for(s=a.length,r=0;r<a.length;a.length===s||(0,A.b1)(a),++r)q.q(0,b.a(a[r]))
return q},
hs(a,b){var s=A.eq(b)
s.Z(0,a)
return s},
ev(a){var s,r
if(A.eK(a))return"{...}"
s=new A.aS("")
try{r={}
B.a.q($.T,a)
s.a+="{"
r.a=!0
a.L(0,new A.dk(r,s))
s.a+="}"}finally{if(0>=$.T.length)return A.d($.T,-1)
$.T.pop()}r=s.a
return r.charCodeAt(0)==0?r:r},
aB:function aB(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
cD:function cD(a){this.a=a
this.b=null},
bJ:function bJ(a,b,c){var _=this
_.a=a
_.b=b
_.d=_.c=null
_.$ti=c},
cS:function cS(a,b,c){this.a=a
this.b=b
this.c=c},
o:function o(){},
k:function k(){},
dj:function dj(a){this.a=a},
dk:function dk(a,b){this.a=a
this.b=b},
bK:function bK(a,b){this.a=a
this.$ti=b},
bL:function bL(a,b,c){var _=this
_.a=a
_.b=b
_.c=null
_.$ti=c},
bY:function bY(){},
aO:function aO(){},
ay:function ay(a,b){this.a=a
this.$ti=b},
aj:function aj(){},
bR:function bR(){},
aX:function aX(){},
iy(a,b){var s,r,q,p=null
try{p=JSON.parse(a)}catch(r){s=A.eN(r)
q=String(s)
throw A.b(new A.ba(q))}q=A.e8(p)
return q},
e8(a){var s
if(a==null)return null
if(typeof a!="object")return a
if(!Array.isArray(a))return new A.cB(a,Object.create(null))
for(s=0;s<a.length;++s)a[s]=A.e8(a[s])
return a},
f0(a,b,c){return new A.bl(a,b)},
ia(a){return a.U()},
hK(a,b){return new A.e2(a,[],A.iK())},
hL(a,b,c){var s,r=new A.aS(""),q=A.hK(r,b)
q.ab(a)
s=r.a
return s.charCodeAt(0)==0?s:s},
cB:function cB(a,b){this.a=a
this.b=b
this.c=null},
e1:function e1(a){this.a=a},
cC:function cC(a){this.a=a},
c3:function c3(){},
c5:function c5(){},
bl:function bl(a,b){this.a=a
this.b=b},
cd:function cd(a,b){this.a=a
this.b=b},
cO:function cO(){},
cQ:function cQ(a){this.b=a},
cP:function cP(a){this.a=a},
e3:function e3(){},
e4:function e4(a,b){this.a=a
this.b=b},
e2:function e2(a,b,c){this.c=a
this.a=b
this.b=c},
ht(a,b,c,d){var s,r=c?J.hk(a,d):J.hj(a,d)
if(a!==0&&b!=null)for(s=0;s<r.length;++s)r[s]=b
return r},
er(a,b,c){var s,r=A.z([],c.h("r<0>"))
for(s=J.a5(a);s.l();)B.a.q(r,c.a(s.gm()))
if(b)return r
r.$flags=1
return r},
A(a,b){var s,r
if(Array.isArray(a))return A.z(a.slice(0),b.h("r<0>"))
s=A.z([],b.h("r<0>"))
for(r=J.a5(a);r.l();)B.a.q(s,r.gm())
return s},
bq(a,b){var s=A.er(a,!1,b)
s.$flags=3
return s},
fd(a,b,c){var s=J.a5(b)
if(!s.l())return a
if(c.length===0){do a+=A.C(s.gm())
while(s.l())}else{a+=A.C(s.gm())
while(s.l())a=a+c+A.C(s.gm())}return a},
Y(a,b,c){var s,r,q
for(s=a.length,r=0;r<s;++r){q=a[r]
if(q.b===b)return q}throw A.b(A.h3(b,"name","No enum value with that name"))},
c6(a){if(typeof a=="number"||A.eE(a)||a==null)return J.b3(a)
if(typeof a=="string")return JSON.stringify(a)
return A.fb(a)},
c1(a){return new A.c0(a)},
ao(a){return new A.ae(!1,null,null,a)},
h3(a,b,c){return new A.ae(!0,a,b,c)},
hA(a,b){return new A.bz(null,null,!0,a,b,"Value not in range")},
bA(a,b,c,d,e){return new A.bz(b,c,!0,a,d,"Invalid value")},
hB(a,b,c){if(0>a||a>c)throw A.b(A.bA(a,0,c,"start",null))
if(b!=null){if(a>b||b>c)throw A.b(A.bA(b,a,c,"end",null))
return b}return c},
dU(a,b){if(a<0)throw A.b(A.bA(a,0,null,b,null))
return a},
cK(a,b,c,d){return new A.c7(b,!0,a,d,"Index out of range")},
fg(a){return new A.bF(a)},
ff(a){return new A.cw(a)},
hD(a){return new A.aR(a)},
K(a){return new A.c4(a)},
hi(a,b,c){var s,r
if(A.eK(a)){if(b==="("&&c===")")return"(...)"
return b+"..."+c}s=A.z([],t.s)
B.a.q($.T,a)
try{A.ix(a,s)}finally{if(0>=$.T.length)return A.d($.T,-1)
$.T.pop()}r=A.fd(b,t.W.a(s),", ")+c
return r.charCodeAt(0)==0?r:r},
el(a,b,c){var s,r
if(A.eK(a))return b+"..."+c
s=new A.aS(b)
B.a.q($.T,a)
try{r=s
r.a=A.fd(r.a,a,", ")}finally{if(0>=$.T.length)return A.d($.T,-1)
$.T.pop()}s.a+=c
r=s.a
return r.charCodeAt(0)==0?r:r},
ix(a,b){var s,r,q,p,o,n,m,l=a.gn(a),k=0,j=0
for(;;){if(!(k<80||j<3))break
if(!l.l())return
s=A.C(l.gm())
B.a.q(b,s)
k+=s.length+2;++j}if(!l.l()){if(j<=5)return
if(0>=b.length)return A.d(b,-1)
r=b.pop()
if(0>=b.length)return A.d(b,-1)
q=b.pop()}else{p=l.gm();++j
if(!l.l()){if(j<=4){B.a.q(b,A.C(p))
return}r=A.C(p)
if(0>=b.length)return A.d(b,-1)
q=b.pop()
k+=r.length+2}else{o=l.gm();++j
for(;l.l();p=o,o=n){n=l.gm();++j
if(j>100){for(;;){if(!(k>75&&j>3))break
if(0>=b.length)return A.d(b,-1)
k-=b.pop().length+2;--j}B.a.q(b,"...")
return}}q=A.C(p)
r=A.C(o)
k+=r.length+q.length+4}}if(j>b.length+2){k+=5
m="..."}else m=null
for(;;){if(!(k>80&&b.length>3))break
if(0>=b.length)return A.d(b,-1)
k-=b.pop().length+2
if(m==null){k+=5
m="..."}}if(m!=null)B.a.q(b,m)
B.a.q(b,q)
B.a.q(b,r)},
f6(a,b,c,d,e){return new A.ar(a,b.h("@<0>").u(c).u(d).u(e).h("ar<1,2,3,4>"))},
f8(a,b,c,d){var s
if(B.o===c){s=B.b.gE(a)
b=J.a4(b)
return A.ez(A.ak(A.ak($.eh(),s),b))}if(B.o===d){s=B.b.gE(a)
b=J.a4(b)
c=J.a4(c)
return A.ez(A.ak(A.ak(A.ak($.eh(),s),b),c))}s=B.b.gE(a)
b=J.a4(b)
c=J.a4(c)
d=J.a4(d)
d=A.ez(A.ak(A.ak(A.ak(A.ak($.eh(),s),b),c),d))
return d},
cy:function cy(){},
E:function E(){},
c0:function c0(a){this.a=a},
bE:function bE(){},
ae:function ae(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
bz:function bz(a,b,c,d,e,f){var _=this
_.e=a
_.f=b
_.a=c
_.b=d
_.c=e
_.d=f},
c7:function c7(a,b,c,d,e){var _=this
_.f=a
_.a=b
_.b=c
_.c=d
_.d=e},
bF:function bF(a){this.a=a},
cw:function cw(a){this.a=a},
aR:function aR(a){this.a=a},
c4:function c4(a){this.a=a},
bC:function bC(){},
e_:function e_(a){this.a=a},
ba:function ba(a){this.a=a},
c:function c(){},
p:function p(a,b,c){this.a=a
this.b=b
this.$ti=c},
bw:function bw(){},
n:function n(){},
aS:function aS(a){this.a=a},
l:function l(a,b){this.a=a
this.b=b},
j2(a0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null
try{s=t.a.a(B.h.aH(a0,a))
r=A.x(J.m(s,"action"))
q=null
if(J.J(r,"start")){k=A.t(J.m(s,"starter"))
i=A.Y(B.v,A.x(J.m(s,"mode")),t.Y)
p=A.z([],t._)
for(h=J.a5(t.j.a(J.m(s,"players"))),g=t.J;h.l();){o=h.gm()
J.eQ(p,A.ex(!1,A.Y(B.f,A.x(J.m(o,"color")),g),B.q,!1,A.x(J.m(o,"name")),B.x,B.G))}q=A.hy(i,p,!1,k)}else{n=A.hz(B.h.a8(A.at(["schema",1,"state",J.m(s,"state")],t.N,t.z),a))
m=A.t(J.m(s,"expectedVersion"))
p=t.J
l=A.Y(B.f,A.x(J.m(s,"actor")),p)
k=null
switch(r){case"roll":k=A.hx(n,A.t(J.m(s,"value")),l,m)
break
case"move":k=A.hw(n,l,m,A.t(J.m(s,"rollId")),A.t(J.m(s,"token")))
break
case"timeout":i=n
h=i.a
g=i.y
if(!(g>=0&&g<h.length))return A.d(h,g)
A.cT(i,h[g].a,m,!1)
if(i.z===B.n)A.b2(B.a7)
f=A.dZ(i)
e=i.x
d=e.k(0,h[g].a)
c=(d==null?0:d)+1
p=A.cg(e,p,t.S)
p.t(0,h[g].a,c)
f.a=i.b6(p)
f.J("ACTION_TIMEOUT","Current batch cancelled; scheduled turn missed.")
if(c>=3)A.f2(f,h[g].a)
else A.ch(f,"Action timed out.",!0)
k=f.a.a7(f.c,f.b)
break
case"forfeit":k=A.hv(n,l,m)
break
default:k=A.b2(B.a3)}q=k}p=B.h.a8(A.at(["ok",!0,"state",q.U()],t.N,t.K),a)
return p}catch(b){p=A.eN(b)
if(p instanceof A.U){j=p
return B.h.a8(A.at(["ok",!1,"code",j.a],t.N,t.K),a)}else{p=B.h.a8(A.at(["ok",!1,"code","INVALID_STATE"],t.N,t.K),a)
return p}}},
iY(){var s,r=v.G.globalThis,q=new A.ef()
if(typeof q=="function")A.b2(A.ao("Attempting to rewrap a JS function."))
s=function(a,b){return function(c){return a(b,c,arguments.length)}}(A.i9,q)
s[$.eO()]=q
r.ludoCommand=s},
ef:function ef(){},
hz(c4){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3
try{if(c4.length>16777216)throw A.b(B.c)
c=t.a
s=c.a(B.h.aH(c4,null))
if(!J.J(J.m(s,"schema"),1))throw A.b(B.c)
r=c.a(J.m(s,"state"))
if(!J.J(J.m(r,"ruleset"),"owner-2026-11-21-offline-v4"))throw A.b(B.c)
q=new A.dE(r)
c=t.j
b=J.cH(c.a(J.m(r,"players")),new A.dp(),t.k)
a=A.A(b,b.$ti.h("y.E"))
p=a
b=A.Y(B.v,A.x(J.m(r,"mode")),t.Y)
a0=q.$1("activeSeat")
a1=A.Y(B.a0,A.x(J.m(r,"phase")),t.B)
a2=J.cH(c.a(J.m(r,"pending")),new A.dq(),t.O)
a2=A.A(a2,a2.$ti.h("y.E"))
a3=q.$1("rollsRemaining")
a4=q.$1("earnedBonuses")
a5=q.$1("sixStreak")
a6=q.$1("lastRoll")
a7=q.$1("nextRollId")
a8=q.$1("batch")
a9=q.$2$minimum("turn",1)
b0=q.$1("version")
b1=q.$2$minimum("unlockingRollId",-1)
b2=q.$2$minimum("winningTeam",-1)
b3=t.f
b4=t.N
b5=t.S
b6=b3.a(J.m(r,"arrivals")).W(0,b4,b5)
b7=A.aD(J.m(r,"isDraw"))
b8=A.aD(J.m(r,"requiresHandoff"))
b9=t.J
o=A.cf(b9,b5)
for(c0=b3.a(J.m(r,"forfeitRanks")).gK(),c0=c0.gn(c0);c0.l();){n=c0.gm()
J.eP(o,A.Y(B.f,A.x(n.a),b9),A.t(n.b))}m=A.cf(b9,b5)
for(b3=b3.a(J.m(r,"missedTurns")).gK(),b3=b3.gn(b3);b3.l();){l=b3.gm()
J.eP(m,A.Y(B.f,A.x(l.a),b9),A.t(l.b))}b3=J.cH(c.a(J.m(r,"ranks")),new A.dr(),b9)
b3=A.A(b3,b3.$ti.h("y.E"))
b9=t.U
c=J.cH(c.a(J.m(r,"events")),new A.dw(),b9)
c=A.A(c,c.$ti.h("y.E"))
k=A.ew(a0,b6,a8,a4,c,o,b7,a6,A.x(J.m(r,"message")),m,b,a7,a2,a1,p,b3,b8,a3,a5,a9,b1,b0,b2)
o=!0
if(k.ax<=2)if(k.ay<=6){o=k.Q
m=A.q(o)
o=new A.B(o,m.h("a(1)").a(new A.dx()),m.h("B<1,a>")).aJ(0).a!==k.Q.length||B.a.v(k.Q,new A.dy(k))}if(o)throw A.b(B.c)
o=k.z
if(o===B.j||o===B.l?k.as<1:k.as!==0)throw A.b(B.c)
if(k.z===B.m&&k.Q.length===0)throw A.b(B.c)
if(k.z===B.n||k.z===B.d)o=k.Q.length!==0||k.at!==0||k.ax!==0
else o=!1
if(o)throw A.b(B.c)
for(o=p,m=o.length,c1=0;c1<o.length;o.length===m||(0,A.b1)(o),++c1){j=o[c1]
if(j.e)c=k.b!==B.e||j.gR()!==4
else c=!1
if(c)throw A.b(B.c)}i=A.hq(b4)
for(o=p,m=o.length,c1=0;c1<o.length;o.length===m||(0,A.b1)(o),++c1){h=o[c1]
g=0
for(;;){c=g
if(typeof c!=="number")return c.bE()
if(!(c<4))break
c=A.t(g)
b=h.a.b
if(0>=b.length)return A.d(b,0)
J.eQ(i,b[0].toUpperCase()+(c+1))
c=g
if(typeof c!=="number")return c.bB()
g=c+1}}f=i
if(k.e.gK().v(0,new A.dz(f,k)))throw A.b(B.c)
if(A.eY(k.dx,0,b9).v(0,new A.dA(p)))throw A.b(B.c)
if(k.b===B.z){if(k.d!==-1||k.c!==-1)throw A.b(B.c)
if(k.z===B.d)o=!k.f&&k.db.length!==J.X(p)
else o=k.db.length>J.X(p)-2
if(o)throw A.b(B.c)
o=k.db
o=A.hF(o,0,A.iG(k.z===B.d&&!k.f?k.db.length-1:k.db.length,"count",b5),A.q(o).c)
m=o.$ti
o=new A.aa(o,o.gi(0),m.h("aa<y.E>"))
m=m.h("y.E")
while(o.l()){i=o.d
e=i==null?m.a(i):i
c2=!1
if(k.z===B.d){i=k.w
if(i.gA(i)){i=B.a.bp(k.db,e)
c=k.db
b=k.w
b=i===c.length-b.gi(b)-1
c2=b}}d=c2
if(!k.w.C(e)&&!d&&J.h1(p,new A.dB(e)).gR()!==4)throw A.b(B.c)}if(k.z!==B.d){o=k.db
m=k
i=m.a
m=m.y
if(!(m>=0&&m<i.length))return A.d(i,m)
m=B.a.B(o,i[m].a)
o=m}else o=!1
if(o)throw A.b(B.c)}else{if(k.db.length!==0||k.d>1)throw A.b(B.c)
if(k.z===B.d){if(!k.f)if(k.d>=0){o=p
m=A.q(o)
m=!new A.D(o,m.h("i(1)").a(new A.dC(k)),m.h("D<1>")).al(0,new A.dD(k))
o=m}else o=!0
else o=!1
if(o)throw A.b(B.c)}else if(k.d!==-1)throw A.b(B.c)
if(k.c>=0){o=k.z
m=!0
if(o===B.j||o===B.l){o=k
i=o.a
o=o.y
if(!(o>=0&&o<i.length))return A.d(i,o)
if(!i[o].e){o=k
m=o.a
o=o.y
if(!(o>=0&&o<m.length))return A.d(m,o)
o=m[o].gR()!==4||!B.a.v(k.Q,new A.ds(k))}else o=m}else o=m}else o=!1
if(o)throw A.b(B.c)}if(k.f&&k.z!==B.d)throw A.b(B.c)
o=!0
if(!k.w.gD().v(0,new A.dt(p)))if(!k.w.gN().v(0,new A.du(p))){o=k.w.gN()
o=A.hs(o,A.f(o).h("c.E")).a
m=k.w
o=o!==m.gi(m)||k.x.gK().v(0,new A.dv(p))}if(o)throw A.b(B.c)
return k}catch(c3){throw A.b(B.Q)}},
dE:function dE(a){this.a=a},
dp:function dp(){},
dq:function dq(){},
dr:function dr(){},
dw:function dw(){},
dx:function dx(){},
dy:function dy(a){this.a=a},
dz:function dz(a,b){this.a=a
this.b=b},
dA:function dA(a){this.a=a},
dn:function dn(a){this.a=a},
dB:function dB(a){this.a=a},
dC:function dC(a){this.a=a},
dD:function dD(a){this.a=a},
ds:function ds(a){this.a=a},
dt:function dt(a){this.a=a},
dm:function dm(a){this.a=a},
du:function du(a){this.a=a},
dv:function dv(a){this.a=a},
dl:function dl(a){this.a=a},
ex(a,b,c,d,e,f,g){var s=new A.G(b,e,A.bq(f,t.S),d,a,g,c)
s.aQ(a,b,c,d,e,f,g)
return s},
ew(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,a0,a1,a2,a3,a4,a5){var s=t.S,r=t.J
r=new A.dF(A.bq(o,t.k),k,a3,a5,A.ek(b,t.N,s),g,q,A.ek(f,r,s),A.ek(j,r,s),a,n,A.bq(m,t.O),a0,d,a1,h,l,c,a2,a4,A.bq(p,r),A.bq(e,t.U),i)
r.aP(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,a0,a1,a2,a3,a4,a5)
return r},
a2:function a2(a,b){this.a=a
this.b=b},
av:function av(a,b){this.a=a
this.b=b},
aw:function aw(a,b){this.a=a
this.b=b},
ad:function ad(a,b){this.a=a
this.b=b},
P:function P(a,b){this.a=a
this.b=b},
G:function G(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g},
dR:function dR(){},
dS:function dS(){},
dT:function dT(){},
N:function N(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
dF:function dF(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,r,s,a0,a1,a2,a3){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i
_.y=j
_.z=k
_.Q=l
_.as=m
_.at=n
_.ax=o
_.ay=p
_.ch=q
_.CW=r
_.cx=s
_.cy=a0
_.db=a1
_.dx=a2
_.dy=a3},
dH:function dH(){},
dI:function dI(a){this.a=a},
dJ:function dJ(a){this.a=a},
dG:function dG(a){this.a=a},
dK:function dK(){},
dL:function dL(a){this.a=a},
dM:function dM(){},
dN:function dN(){},
dO:function dO(){},
dP:function dP(){},
hy(a,b,c,d){var s=A.A(b,t.k)
B.a.ac(s,new A.di())
return A.ew(d,B.a1,0,0,B.Y,B.y,!1,0,"Roll to begin.",B.y,a,0,B.Z,B.j,s,B.a_,!1,1,0,1,-1,0,-1)},
cT(a,b,c,d){var s,r
if(a.z===B.d)throw A.b(B.a6)
if(d)s=a.gaa().a
else{s=a.a
r=a.y
if(!(r>=0&&r<s.length))return A.d(s,r)
r=s[r].a
s=r}if(b!==s)throw A.b(B.a9)
if(c!==a.cy)throw A.b(B.aa)},
hx(a,b,c,d){var s,r,q,p,o,n,m,l
A.cT(a,c,d,!1)
s=a.z
if(!(s===B.j||s===B.l)||a.as<1)throw A.b(B.a8)
if(b<1||b>6)throw A.b(B.a4)
r=A.dZ(a)
s=b===6
q=s?a.ax+1:0
p=A.A(a.Q,t.O)
o=a.ch
p.push(new A.P(o,b))
n=s?1:0
r.a=a.bg(b,o+1,p,a.as-1+n,q)
r.J("DIE_ROLLED",""+b)
if(a.b===B.e){p=a.a
n=a.y
if(!(n>=0&&n<p.length))return A.d(p,n)
p=p[n].gR()===4&&!p[n].e&&a.c<0&&s}else p=!1
if(p)r.a=r.a.b8(o)
if(q===3){r.J("BATCH_CANCELLED","Three consecutive sixes; current batch cancelled.")
A.ch(r,"Three sixes: this batch was cancelled.",!1)}else{p=r.a
if(p.as===0){if(p.c>=0){s=A.A(p.a,t.k)
p=a.y
o=a.a
if(!(p>=0&&p<o.length))return A.d(o,p)
B.a.t(s,p,o[p].b3(!0))
p=r.a
m=p.c
o=p.Q
n=A.q(o)
l=n.h("D<1>")
o=A.A(new A.D(o,n.h("i(1)").a(new A.dh(m)),l),l.h("c.E"))
r.a=p.be(o,s,-1)
r.J("ASSISTANCE_UNLOCKED","Unlocking six "+m+" consumed; later batch results may assist.")}r.a=r.a.bc("Choose a pending number, then a legal token.",B.m)
A.et(r)}else r.a=p.b5(s?"Six! Finish rolling before moving.":"Finish the bonus rolls before moving.")}return r.a.a7(r.c,r.b)},
eu(a,b,c){var s,r,q,p=null
if(b<0||b>=4||c<1||c>6)return p
s=a.c
if(!(b>=0&&b<s.length))return A.d(s,b)
r=s[b]
if(r===56)return p
if(r===-1)return c===6?0:p
q=r+c
if(q<=56)s=!a.d&&q>50
else s=!0
if(s)return p
return q},
f5(a,b){var s,r,q,p,o
if(a.z!==B.m)return B.w
s=a.Q
r=A.q(s)
q=new A.D(s,r.h("i(1)").a(new A.d9(b)),r.h("D<1>"))
if(!q.gn(0).l())return B.w
p=q.gX(0).b
s=A.z([],t.t)
for(o=0;o<4;++o)if(A.eu(a.gaa(),o,p)!=null)s.push(o)
return s},
hw(b5,b6,b7,b8,b9){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3="MATCH_FINISHED",b4="RANK_ASSIGNED"
A.cT(b5,b6,b7,!0)
if(!B.a.B(A.f5(b5,b8),b9))throw A.b(B.a2)
s=b5.Q
r=B.a.am(s,new A.da(b8)).b
q=A.eu(b5.gaa(),b9,r)
q.toString
p=A.dZ(b5)
o=A.A(b5.a,t.k)
n=B.a.bq(o,new A.db(b5))
if(!(n>=0&&n<o.length))return A.d(o,n)
m=o[n]
l=m.c
if(!(b9>=0&&b9<l.length))return A.d(l,b9)
k=l[b9]
j=t.S
i=A.cg(b5.e,t.N,j)
i.S(0,m.a4(b9))
h=A.A(l,j)
B.a.t(h,b9,q)
p.J("TOKEN_MOVED",m.a4(b9)+":"+l[b9]+"->"+q)
B.a.t(o,n,m.ak(h))
l=q<=50
if(l)i.t(0,m.a4(b9),b5.cy+1)
g=b5.b===B.e
if(g&&k>=0&&k<=50){f=B.i.k(0,m.a)
f.toString
A.hu(p,o,i,B.b.F(f+k,52))}e=!1
if(l){l=m.a
f=B.i.k(0,l)
f.toString
d=B.b.F(f+q,52)
if(!B.ab.B(0,d))for(f=p.c,l=l.a,c=0;c<o.length;++c){if(c!==n)b=g&&B.b.F(o[c].a.a,2)===B.b.F(l,2)
else b=!0
if(b)continue
a=o[c]
if(g&&A.es(o,a.a,d))continue
b=A.A(a.c,j)
for(a0=a.a,a1=a0.b,a2=a1.length,a3=0;a3<4;++a3){if(!(a3<b.length))return A.d(b,a3)
a4=b[a3]
a5=!1
if(a4>=0)if(a4<=50){a5=B.i.k(0,a0)
a5.toString
a4=B.b.F(a5+a4,52)===d}else a4=a5
else a4=a5
if(a4){B.a.t(b,a3,-1)
if(0>=a2)return A.d(a1,0)
a4=""+(a3+1)
i.S(0,a1[0].toUpperCase()+a4)
a5=a1[0]
a6=f.length
a7=p.a
a8=a7.a
a7=a7.y
if(!(a7>=0&&a7<a8.length))return A.d(a8,a7)
B.a.q(f,new A.N(a6,"TOKEN_CAPTURED",a8[a7].a,a5.toUpperCase()+a4))
e=!0}}B.a.t(o,c,a.ak(b))}}if(e&&!m.d)p.J("HOME_UNLOCKED",m.b)
m=m.bb(m.d||e,h)
B.a.t(o,n,m)
l=e?1:0
q=q===56
a9=l+(q?1:0)
if(q)p.J("TOKEN_FINISHED",m.a4(b9))
if(a9>0)p.J("BONUS_EARNED",""+a9)
l=A.q(s)
j=l.h("D<1>")
s=A.A(new A.D(s,l.h("i(1)").a(new A.dc(b8)),j),j.h("c.E"))
if(e)r="Capture! "+m.b+" has unlocked Home."
else r=q?"Token finished. A bonus roll is earned.":m.a4(b9)+" moved "+r+"."
p.a=b5.bf(i,b5.at+a9,r,s,o)
if(g){b0=B.b.F(m.a.a,2)
s=A.q(o)
if(new A.D(o,s.h("i(1)").a(new A.dd(b0)),s.h("D<1>")).al(0,new A.de())){p.a=p.a.bi(0,"Both teammates finished. Team victory.",A.z([],t.G),B.d,0,0,b0)
p.J(b3,"team:"+b0)}else A.et(p)}else if(m.gR()===4){s=t.J
r=A.A(b5.db,s)
q=m.a
r.push(q)
p.a=p.a.b7(r)
p.J(b4,q.b+":"+r.length)
q=A.q(o)
l=q.h("D<1>")
b1=A.A(new A.D(o,q.h("i(1)").a(new A.df(r,b5)),l),l.h("c.E"))
if(b1.length===1){b2=B.a.gap(b1)
q=p.a
s=A.A(r,s)
l=b2.a
s.push(l)
B.a.Z(s,A.f3(b5))
j=A.z([],t.G)
p.a=q.bh(0,B.a.am(o,new A.dg(r)).b+" wins. "+b2.b+" is LOSER.",j,B.d,s,0,0)
p.J(b4,l.b+":"+o.length+":LOSER")
p.J(b3,B.a.gX(r).b)}else A.ch(p,m.b+" finished in place "+r.length+".",!1)}else A.et(p)
return p.a.a7(p.c,p.b)},
et(a){var s,r,q=a.a,p=q.Q
if(B.a.v(p,new A.d6(q)))return
s=p.length!==0
if(s){r=A.q(p)
a.J("ROLLS_DISCARDED",new A.B(p,r.h("a(1)").a(new A.d7()),r.h("B<1,a>")).bv(0,","))}p=q.at
if(p>0){a.a=q.bj(q.CW+1,0,0,"Roll all earned bonuses before moving.",A.z([],t.G),B.l,p,0)
a.J("BONUS_BATCH_STARTED",""+p)}else A.ch(a,s?"No legal movement remains. Unusable numbers discarded.":q.dy,!1)},
ch(a,b,c){var s,r,q,p,o,n,m,l,k,j
a.J("TURN_ENDED",b)
if(A.f4(a.a)){a.a=a.a.aG(0,!0,u.c,A.z([],t.G),B.d,0,0,-1)
a.J("MATCH_DRAWN","No possible movement for any result.")
return}s=a.a.y
for(r=1;q=a.a,p=q.a,o=p.length,r<=o;++r){n=B.b.F(q.y+r,o)
if(!q.w.C(p[n].a)){q=a.a
if(q.b!==B.e){p=q.a
if(!(n<p.length))return A.d(p,n)
p=!B.a.B(q.db,p[n].a)
q=p}else q=!0}else q=!1
if(q){s=n
break}}q=a.a
p=q.r?B.n:B.j
o=A.z([],t.G)
m=a.a
l=m.r?0:1
m=m.x
if(!c){m=A.cg(m,t.J,t.S)
k=a.a
j=k.a
k=k.y
if(!(k>=0&&k<j.length))return A.d(j,k)
m.t(0,j[k].a,0)}a.a=q.b9(s,0,0,b,m,o,p,l,0,a.a.cx+1,-1)},
f3(a){var s,r,q=a.w.gK().aI(0)
B.a.ac(q,new A.cW())
s=A.q(q)
r=s.h("B<1,l>")
s=A.A(new A.B(q,s.h("l(1)").a(new A.cX()),r),r.h("y.E"))
return s},
f4(a){var s=a.a,r=A.q(s),q=new A.D(s,r.h("i(1)").a(new A.d1(a)),r.h("D<1>"))
return!q.gp(0)&&!q.v(0,new A.d2())},
hv(a,b,c){var s,r=a.a,q=a.y
if(!(q>=0&&q<r.length))return A.d(r,q)
A.cT(a,r[q].a,c,!1)
if(!B.a.v(r,new A.d8(b))||B.a.B(a.db,b)||a.w.C(b))throw A.b(B.a5)
s=A.dZ(a)
A.f2(s,b)
return s.a.a7(s.c,s.b)},
f2(a,b){var s,r,q,p,o,n,m,l,k=a.a,j=k.a,i=j.length
for(s=k.w,r=i;s.M(r);)--r
q=t.J
p=t.S
s=A.cg(s,q,p)
s.t(0,b,r)
a.J("PLAYER_FORFEITED",b.b+":"+r)
if(k.b===B.e){j=B.b.F(b.a,2)
a.a=k.bl(0,s,"Team loses by forfeit.",A.z([],t.G),B.d,0,0,-1,1-j)
return}o=A.z([],t._)
for(n=0;n<i;++n){m=j[n]
o.push(m.a===b?m.ba(!1,B.x):m)}p=A.cg(k.e,t.N,p)
p.bw(0,new A.cU(b))
a.a=k.bd(p,s,o)
p=t.D
l=A.A(new A.D(o,t.E.a(new A.cV(k,s)),p),p.h("c.E"))
if(l.length===1){j=a.a
s=A.A(k.db,q)
s.push(B.a.gap(l).a)
B.a.Z(s,A.f3(a.a))
a.a=j.bk(0,"Remaining player placed by forfeit.",A.z([],t.G),B.d,s,0,0,-1)}else{s=k.y
if(!(s>=0&&s<i))return A.d(j,s)
if(j[s].a===b)A.ch(a,"Player forfeited.",!0)
else if(A.f4(a.a))a.a=a.a.aG(0,!0,u.c,A.z([],t.G),B.d,0,0,-1)}},
es(a,b,c){var s=A.q(a)
return new A.D(a,s.h("i(1)").a(new A.d4(b)),s.h("D<1>")).al(0,new A.d5(c))},
hu(a7,a8,a9,b0){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6
for(s=a7.c,r=t.S,q=t.c,p=A.q(a8),o=p.h("i(1)"),p=p.h("D<1>"),n=p.h("c.E"),m=0;m<2;++m){l=A.A(new A.D(a8,o.a(new A.cY(m)),p),n)
if(!A.es(a7.a.a,B.a.gX(l).a,b0)||A.es(a8,B.a.gX(l).a,b0))continue
k=A.z([],q)
for(j=0;j<a8.length;++j){if(B.b.F(a8[j].a.a,2)===m)continue
for(i=0;i<4;++i){if(!(j<a8.length))return A.d(a8,j)
h=a8[j]
g=h.c
if(!(i<g.length))return A.d(g,i)
g=g[i]
f=!1
if(g>=0)if(g<=50){h=B.i.k(0,h.a)
h.toString
g=B.b.F(h+g,52)===b0
h=g}else h=f
else h=f
if(h){if(!(j<a8.length))return A.d(a8,j)
h=a8[j].a.b
if(0>=h.length)return A.d(h,0)
h=a9.k(0,h[0].toUpperCase()+(i+1))
B.a.q(k,new A.bQ(j,i,h==null?0:h))}}}if(k.length===0)continue
B.a.ac(k,new A.cZ(a8))
e=B.a.gX(k).a
for(j=0;h=a8.length,j<h;++j){h=a8[j]
g=h.a
if(B.b.F(g.a,2)!==m)continue
f=h.c
d=A.A(f,r)
for(c=f.length,b=g.b,a=b.length,a0=0;a0<4;++a0){if(!(a0<c))return A.d(f,a0)
a1=f[a0]
a2=!1
if(a1>=0)if(a1<=50){a2=B.i.k(0,g)
a2.toString
a1=B.b.F(a2+a1,52)===b0}else a1=a2
else a1=a2
if(a1){B.a.t(d,a0,-1)
if(0>=a)return A.d(b,0)
a1=""+(a0+1)
a9.S(0,b[0].toUpperCase()+a1)
a2=b[0]
if(!(e<a8.length))return A.d(a8,e)
a3=a8[e]
a4=s.length
a5=a7.a
a6=a5.a
a5=a5.y
if(!(a5>=0&&a5<a6.length))return A.d(a6,a5)
B.a.q(s,new A.N(a4,"PAIR_BREAK_CAPTURE",a6[a5].a,a2.toUpperCase()+a1+" credited:"+a3.a.b+"; bonus:false"))}}B.a.t(a8,j,h.ak(d))}if(!(e<h))return A.d(a8,e)
B.a.t(a8,e,a8[e].b4(!0))}},
dZ(a){var s=A.A(a.dx,t.U)
return new A.dY(a,a.cy+1,s)},
U:function U(a){this.a=a},
di:function di(){},
dh:function dh(a){this.a=a},
d9:function d9(a){this.a=a},
da:function da(a){this.a=a},
db:function db(a){this.a=a},
dc:function dc(a){this.a=a},
dd:function dd(a){this.a=a},
de:function de(){},
df:function df(a,b){this.a=a
this.b=b},
dg:function dg(a){this.a=a},
d6:function d6(a){this.a=a},
d7:function d7(){},
cW:function cW(){},
cX:function cX(){},
d1:function d1(a){this.a=a},
d2:function d2(){},
d_:function d_(){},
d0:function d0(){},
d8:function d8(a){this.a=a},
cU:function cU(a){this.a=a},
cV:function cV(a,b){this.a=a
this.b=b},
d4:function d4(a){this.a=a},
d5:function d5(a){this.a=a},
d3:function d3(){},
cY:function cY(a){this.a=a},
cZ:function cZ(a){this.a=a},
dY:function dY(a,b,c){this.a=a
this.b=b
this.c=c},
fK(a){return v.mangledGlobalNames[a]},
j0(a){throw A.M(new A.ce("Field '"+a+"' has been assigned during initialization."),new Error())},
i9(a,b,c){t.Z.a(a)
if(A.t(c)>=1)return a.$1(b)
return a.$0()}},B={}
var w=[A,J,B]
var $={}
A.en.prototype={}
J.c8.prototype={
Y(a,b){return a===b},
gE(a){return A.by(a)},
j(a){return"Instance of '"+A.cs(a)+"'"},
gH(a){return A.aG(A.eD(this))}}
J.ca.prototype={
j(a){return String(a)},
gE(a){return a?519018:218159},
gH(a){return A.aG(t.y)},
$iv:1,
$ii:1}
J.bh.prototype={
Y(a,b){return null==b},
j(a){return"null"},
gE(a){return 0},
$iv:1}
J.bj.prototype={$iH:1}
J.ai.prototype={
gE(a){return 0},
j(a){return String(a)}}
J.cr.prototype={}
J.ax.prototype={}
J.ah.prototype={
j(a){var s=a[$.fM()]
if(s==null)s=a[$.eO()]
if(s==null)return this.aO(a)
return"JavaScript function for "+J.b3(s)},
$iaM:1}
J.bi.prototype={
gE(a){return 0},
j(a){return String(a)}}
J.bk.prototype={
gE(a){return 0},
j(a){return String(a)}}
J.r.prototype={
a6(a,b){return new A.a6(a,A.q(a).h("@<1>").u(b).h("a6<1,2>"))},
q(a,b){A.q(a).c.a(b)
a.$flags&1&&A.cG(a,29)
a.push(b)},
Z(a,b){var s
A.q(a).h("c<1>").a(b)
a.$flags&1&&A.cG(a,"addAll",2)
if(Array.isArray(b)){this.aS(a,b)
return}for(s=J.a5(b);s.l();)a.push(s.gm())},
aS(a,b){var s,r
t.b.a(b)
s=b.length
if(s===0)return
if(a===b)throw A.b(A.K(a))
for(r=0;r<s;++r)a.push(b[r])},
b2(a){a.$flags&1&&A.cG(a,"clear","clear")
a.length=0},
a0(a,b,c){var s=A.q(a)
return new A.B(a,s.u(c).h("1(2)").a(b),s.h("@<1>").u(c).h("B<1,2>"))},
am(a,b){var s,r,q
A.q(a).h("i(1)").a(b)
s=a.length
for(r=0;r<s;++r){q=a[r]
if(b.$1(q))return q
if(a.length!==s)throw A.b(A.K(a))}throw A.b(A.bf())},
aM(a,b){var s,r,q,p,o,n=A.q(a)
n.h("i(1)").a(b)
s=a.length
for(r=null,q=!1,p=0;p<s;++p){o=a[p]
if(b.$1(o)){if(q)throw A.b(A.eZ())
r=o
q=!0}if(s!==a.length)throw A.b(A.K(a))}if(q)return r==null?n.c.a(r):r
throw A.b(A.bf())},
G(a,b){if(!(b>=0&&b<a.length))return A.d(a,b)
return a[b]},
gX(a){if(a.length>0)return a[0]
throw A.b(A.bf())},
gap(a){var s=a.length
if(s===1){if(0>=s)return A.d(a,0)
return a[0]}if(s===0)throw A.b(A.bf())
throw A.b(A.eZ())},
v(a,b){var s,r
A.q(a).h("i(1)").a(b)
s=a.length
for(r=0;r<s;++r){if(b.$1(a[r]))return!0
if(a.length!==s)throw A.b(A.K(a))}return!1},
ac(a,b){var s,r,q,p,o,n=A.q(a)
n.h("a(1,1)?").a(b)
a.$flags&2&&A.cG(a,"sort")
s=a.length
if(s<2)return
if(b==null)b=J.ik()
if(s===2){r=a[0]
q=a[1]
n=b.$2(r,q)
if(typeof n!=="number")return n.bD()
if(n>0){a[0]=q
a[1]=r}return}p=0
if(n.c.b(null))for(o=0;o<a.length;++o)if(a[o]===void 0){a[o]=null;++p}a.sort(A.iI(b,2))
if(p>0)this.aY(a,p)},
aY(a,b){var s,r=a.length
for(;s=r-1,r>0;r=s)if(a[s]===null){a[s]=void 0;--b
if(b===0)break}},
bp(a,b){var s,r=a.length
if(0>=r)return-1
for(s=0;s<r;++s){if(!(s<a.length))return A.d(a,s)
if(J.J(a[s],b))return s}return-1},
B(a,b){var s
for(s=0;s<a.length;++s)if(J.J(a[s],b))return!0
return!1},
gp(a){return a.length===0},
gA(a){return a.length!==0},
j(a){return A.el(a,"[","]")},
gn(a){return new J.ap(a,a.length,A.q(a).h("ap<1>"))},
gE(a){return A.by(a)},
gi(a){return a.length},
k(a,b){A.t(b)
if(!(b>=0&&b<a.length))throw A.b(A.cF(a,b))
return a[b]},
t(a,b,c){A.q(a).c.a(c)
a.$flags&2&&A.cG(a)
if(!(b>=0&&b<a.length))throw A.b(A.cF(a,b))
a[b]=c},
bq(a,b){var s
A.q(a).h("i(1)").a(b)
if(0>=a.length)return-1
for(s=0;s<a.length;++s)if(b.$1(a[s]))return s
return-1},
$ie:1,
$ic:1,
$ij:1}
J.c9.prototype={
by(a){var s,r,q
if(!Array.isArray(a))return null
s=a.$flags|0
if((s&4)!==0)r="const, "
else if((s&2)!==0)r="unmodifiable, "
else r=(s&1)!==0?"fixed, ":""
q="Instance of '"+A.cs(a)+"'"
if(r==="")return q
return q+" ("+r+"length: "+a.length+")"}}
J.cL.prototype={}
J.ap.prototype={
gm(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s,r=this,q=r.a,p=q.length
if(r.b!==p){q=A.b1(q)
throw A.b(q)}s=r.c
if(s>=p){r.d=null
return!1}r.d=q[s]
r.c=s+1
return!0},
$iF:1}
J.aN.prototype={
a_(a,b){var s
A.fu(b)
if(a<b)return-1
else if(a>b)return 1
else if(a===b){if(a===0){s=this.gao(b)
if(this.gao(a)===s)return 0
if(this.gao(a))return-1
return 1}return 0}else if(isNaN(a)){if(isNaN(b))return 0
return 1}else return-1},
gao(a){return a===0?1/a<0:a<0},
j(a){if(a===0&&1/a<0)return"-0.0"
else return""+a},
gE(a){var s,r,q,p,o=a|0
if(a===o)return o&536870911
s=Math.abs(a)
r=Math.log(s)/0.6931471805599453|0
q=Math.pow(2,r)
p=s<1?s/q:q/s
return((p*9007199254740992|0)+(p*3542243181176521|0))*599197+r*1259&536870911},
F(a,b){var s=a%b
if(s===0)return 0
if(s>0)return s
return s+b},
aD(a,b){var s
if(a>0)s=this.b_(a,b)
else{s=b>31?31:b
s=a>>s>>>0}return s},
b_(a,b){return b>31?0:a>>>b},
gH(a){return A.aG(t.H)},
$ia7:1,
$iu:1,
$iQ:1}
J.bg.prototype={
gH(a){return A.aG(t.S)},
$iv:1,
$ia:1}
J.cb.prototype={
gH(a){return A.aG(t.i)},
$iv:1}
J.ag.prototype={
aN(a,b){var s=b.length
if(s>a.length)return!1
return b===a.substring(0,s)},
a5(a,b,c){return a.substring(b,A.hB(b,c,a.length))},
bx(a){var s,r,q,p=a.trim(),o=p.length
if(o===0)return p
if(0>=o)return A.d(p,0)
if(p.charCodeAt(0)===133){s=J.hn(p,1)
if(s===o)return""}else s=0
r=o-1
if(!(r>=0))return A.d(p,r)
q=p.charCodeAt(r)===133?J.ho(p,r):o
if(s===0&&q===o)return p
return p.substring(s,q)},
a_(a,b){var s
A.x(b)
if(a===b)s=0
else s=a<b?-1:1
return s},
j(a){return a},
gE(a){var s,r,q
for(s=a.length,r=0,q=0;q<s;++q){r=r+a.charCodeAt(q)&536870911
r=r+((r&524287)<<10)&536870911
r^=r>>6}r=r+((r&67108863)<<3)&536870911
r^=r>>11
return r+((r&16383)<<15)&536870911},
gH(a){return A.aG(t.N)},
gi(a){return a.length},
k(a,b){A.t(b)
if(b>=a.length)throw A.b(A.cF(a,b))
return a[b]},
$iv:1,
$ia7:1,
$if9:1,
$ih:1}
A.al.prototype={
gn(a){return new A.b4(J.a5(this.gT()),A.f(this).h("b4<1,2>"))},
gi(a){return J.X(this.gT())},
gp(a){return J.ei(this.gT())},
gA(a){return J.eR(this.gT())},
G(a,b){return A.f(this).y[1].a(J.c_(this.gT(),b))},
B(a,b){return J.h_(this.gT(),b)},
j(a){return J.b3(this.gT())}}
A.b4.prototype={
l(){return this.a.l()},
gm(){return this.$ti.y[1].a(this.a.gm())},
$iF:1}
A.aq.prototype={
gT(){return this.a}}
A.bI.prototype={$ie:1}
A.bH.prototype={
k(a,b){return this.$ti.y[1].a(J.m(this.a,A.t(b)))},
$ie:1,
$ij:1}
A.a6.prototype={
a6(a,b){return new A.a6(this.a,this.$ti.h("@<1>").u(b).h("a6<1,2>"))},
gT(){return this.a}}
A.ar.prototype={
W(a,b,c){return new A.ar(this.a,this.$ti.h("@<1,2>").u(b).u(c).h("ar<1,2,3,4>"))},
M(a){return this.a.M(a)},
C(a){return this.a.C(a)},
k(a,b){return this.$ti.h("4?").a(this.a.k(0,b))},
S(a,b){return this.$ti.h("4?").a(this.a.S(0,b))},
L(a,b){this.a.L(0,new A.cJ(this,this.$ti.h("~(3,4)").a(b)))},
gD(){var s=this.$ti
return A.ej(this.a.gD(),s.c,s.y[2])},
gN(){var s=this.$ti
return A.ej(this.a.gN(),s.y[1],s.y[3])},
gi(a){var s=this.a
return s.gi(s)},
gp(a){var s=this.a
return s.gp(s)},
gA(a){var s=this.a
return s.gA(s)},
gK(){return this.a.gK().a0(0,new A.cI(this),this.$ti.h("p<3,4>"))}}
A.cJ.prototype={
$2(a,b){var s=this.a.$ti
s.c.a(a)
s.y[1].a(b)
this.b.$2(s.y[2].a(a),s.y[3].a(b))},
$S(){return this.a.$ti.h("~(1,2)")}}
A.cI.prototype={
$1(a){var s=this.a.$ti
s.h("p<1,2>").a(a)
return new A.p(s.y[2].a(a.a),s.y[3].a(a.b),s.h("p<3,4>"))},
$S(){return this.a.$ti.h("p<3,4>(p<1,2>)")}}
A.ce.prototype={
j(a){return"LateInitializationError: "+this.a}}
A.dV.prototype={}
A.e.prototype={}
A.y.prototype={
gn(a){var s=this
return new A.aa(s,s.gi(s),A.f(s).h("aa<y.E>"))},
gp(a){return this.gi(this)===0},
B(a,b){var s,r=this,q=r.gi(r)
for(s=0;s<q;++s){if(J.J(r.G(0,s),b))return!0
if(q!==r.gi(r))throw A.b(A.K(r))}return!1},
v(a,b){var s,r,q=this
A.f(q).h("i(y.E)").a(b)
s=q.gi(q)
for(r=0;r<s;++r){if(b.$1(q.G(0,r)))return!0
if(s!==q.gi(q))throw A.b(A.K(q))}return!1},
bv(a,b){var s,r,q,p=this,o=p.gi(p)
if(b.length!==0){if(o===0)return""
s=A.C(p.G(0,0))
if(o!==p.gi(p))throw A.b(A.K(p))
for(r=s,q=1;q<o;++q){r=r+b+A.C(p.G(0,q))
if(o!==p.gi(p))throw A.b(A.K(p))}return r.charCodeAt(0)==0?r:r}else{for(q=0,r="";q<o;++q){r+=A.C(p.G(0,q))
if(o!==p.gi(p))throw A.b(A.K(p))}return r.charCodeAt(0)==0?r:r}},
a0(a,b,c){var s=A.f(this)
return new A.B(this,s.u(c).h("1(y.E)").a(b),s.h("@<y.E>").u(c).h("B<1,2>"))},
aI(a){var s=A.A(this,A.f(this).h("y.E"))
return s},
aJ(a){var s,r=this,q=A.eq(A.f(r).h("y.E"))
for(s=0;s<r.gi(r);++s)q.q(0,r.G(0,s))
return q}}
A.bD.prototype={
gaV(){var s=J.X(this.a),r=this.c
if(r==null||r>s)return s
return r},
gb0(){var s=J.X(this.a),r=this.b
if(r>s)return s
return r},
gi(a){var s,r=J.X(this.a),q=this.b
if(q>=r)return 0
s=this.c
if(s==null||s>=r)return r-q
return s-q},
G(a,b){var s=this,r=s.gb0()+b
if(b<0||r>=s.gaV())throw A.b(A.cK(b,s.gi(0),s,"index"))
return J.c_(s.a,r)}}
A.aa.prototype={
gm(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s,r=this,q=r.a,p=J.b_(q),o=p.gi(q)
if(r.b!==o)throw A.b(A.K(q))
s=r.c
if(s>=o){r.d=null
return!1}r.d=p.G(q,s);++r.c
return!0},
$iF:1}
A.au.prototype={
gn(a){return new A.br(J.a5(this.a),this.b,A.f(this).h("br<1,2>"))},
gi(a){return J.X(this.a)},
gp(a){return J.ei(this.a)},
G(a,b){return this.b.$1(J.c_(this.a,b))}}
A.b8.prototype={$ie:1}
A.br.prototype={
l(){var s=this,r=s.b
if(r.l()){s.a=s.c.$1(r.gm())
return!0}s.a=null
return!1},
gm(){var s=this.a
return s==null?this.$ti.y[1].a(s):s},
$iF:1}
A.B.prototype={
gi(a){return J.X(this.a)},
G(a,b){return this.b.$1(J.c_(this.a,b))}}
A.D.prototype={
gn(a){return new A.bG(J.a5(this.a),this.b,this.$ti.h("bG<1>"))}}
A.bG.prototype={
l(){var s,r
for(s=this.a,r=this.b;s.l();)if(r.$1(s.gm()))return!0
return!1},
gm(){return this.a.gm()},
$iF:1}
A.bd.prototype={
gi(a){return J.X(this.a)},
gp(a){return J.ei(this.a)},
gA(a){return J.eR(this.a)},
G(a,b){return new A.aV(b+this.b,J.c_(this.a,b))},
B(a,b){return!1},
gn(a){return new A.be(J.a5(this.a),this.b,A.f(this).h("be<1>"))}}
A.b7.prototype={
B(a,b){return!1},
$ie:1}
A.be.prototype={
l(){if(++this.c>=0&&this.a.l())return!0
this.c=-2
return!1},
gm(){var s=this.c
return s>=0?new A.aV(this.b+s,this.a.gm()):A.b2(A.bf())},
$iF:1}
A.O.prototype={}
A.bZ.prototype={}
A.aV.prototype={$r:"+(1,2)",$s:1}
A.bQ.prototype={$r:"+(1,2,3)",$s:2}
A.b5.prototype={}
A.aL.prototype={
W(a,b,c){var s=A.f(this)
return A.f6(this,s.c,s.y[1],b,c)},
gp(a){return this.gi(this)===0},
gA(a){return this.gi(this)!==0},
j(a){return A.ev(this)},
S(a,b){A.hb()},
gK(){return new A.aW(this.bo(),A.f(this).h("aW<p<1,2>>"))},
bo(){var s=this
return function(){var r=0,q=1,p=[],o,n,m,l,k
return function $async$gK(a,b,c){if(b===1){p.push(c)
r=q}for(;;)switch(r){case 0:o=s.gD(),o=o.gn(o),n=A.f(s),m=n.y[1],n=n.h("p<1,2>")
case 2:if(!o.l()){r=3
break}l=o.gm()
k=s.k(0,l)
r=4
return a.b=new A.p(l,k==null?m.a(k):k,n),1
case 4:r=2
break
case 3:return 0
case 1:return a.c=p.at(-1),3}}}},
$iw:1}
A.a8.prototype={
gi(a){return this.b.length},
gaz(){var s=this.$keys
if(s==null){s=Object.keys(this.a)
this.$keys=s}return s},
M(a){return B.a.B(this.b,a)},
C(a){if(typeof a!="string")return!1
if("__proto__"===a)return!1
return this.a.hasOwnProperty(a)},
k(a,b){if(!this.C(b))return null
return this.b[this.a[b]]},
L(a,b){var s,r,q,p
this.$ti.h("~(1,2)").a(b)
s=this.gaz()
r=this.b
for(q=s.length,p=0;p<q;++p)b.$2(s[p],r[p])},
gD(){return new A.az(this.gaz(),this.$ti.h("az<1>"))},
gN(){return new A.az(this.b,this.$ti.h("az<2>"))}}
A.az.prototype={
gi(a){return this.a.length},
gp(a){return 0===this.a.length},
gA(a){return 0!==this.a.length},
gn(a){var s=this.a
return new A.aA(s,s.length,this.$ti.h("aA<1>"))}}
A.aA.prototype={
gm(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.c
if(r>=s.b){s.d=null
return!1}s.d=s.a[r]
s.c=r+1
return!0},
$iF:1}
A.bb.prototype={
P(){var s=this,r=s.$map
if(r==null){r=new A.as(s.$ti.h("as<1,2>"))
A.fG(s.a,r)
s.$map=r}return r},
M(a){return this.P().M(a)},
C(a){return this.P().C(a)},
k(a,b){return this.P().k(0,b)},
L(a,b){this.$ti.h("~(1,2)").a(b)
this.P().L(0,b)},
gD(){var s=this.P()
return new A.a_(s,A.f(s).h("a_<1>"))},
gN(){var s=this.P()
return new A.a9(s,A.f(s).h("a9<2>"))},
gi(a){return this.P().a}}
A.b6.prototype={
q(a,b){A.f(this).c.a(b)
A.hc()}}
A.bc.prototype={
gi(a){return this.a.length},
gp(a){return this.a.length===0},
gA(a){return this.a.length!==0},
gn(a){var s=this.a
return new A.aA(s,s.length,this.$ti.h("aA<1>"))},
P(){var s,r,q,p,o=this,n=o.$map
if(n==null){n=new A.as(o.$ti.h("as<1,1>"))
for(s=o.a,r=s.length,q=0;q<s.length;s.length===r||(0,A.b1)(s),++q){p=s[q]
n.t(0,p,p)}o.$map=n}return n},
B(a,b){return this.P().C(b)}}
A.bB.prototype={}
A.dW.prototype={
O(a){var s,r,q=this,p=new RegExp(q.a).exec(a)
if(p==null)return null
s=Object.create(null)
r=q.b
if(r!==-1)s.arguments=p[r+1]
r=q.c
if(r!==-1)s.argumentsExpr=p[r+1]
r=q.d
if(r!==-1)s.expr=p[r+1]
r=q.e
if(r!==-1)s.method=p[r+1]
r=q.f
if(r!==-1)s.receiver=p[r+1]
return s}}
A.bx.prototype={
j(a){return"Null check operator used on a null value"}}
A.cc.prototype={
j(a){var s,r=this,q="NoSuchMethodError: method not found: '",p=r.b
if(p==null)return"NoSuchMethodError: "+r.a
s=r.c
if(s==null)return q+p+"' ("+r.a+")"
return q+p+"' on '"+s+"' ("+r.a+")"}}
A.cx.prototype={
j(a){var s=this.a
return s.length===0?"Error":"Error: "+s}}
A.dQ.prototype={
j(a){return"Throw of null ('"+(this.a===null?"null":"undefined")+"' from JavaScript)"}}
A.af.prototype={
j(a){var s=this.constructor,r=s==null?null:s.name
return"Closure '"+A.fL(r==null?"unknown":r)+"'"},
$iaM:1,
gbC(){return this},
$C:"$1",
$R:1,
$D:null}
A.c2.prototype={$C:"$2",$R:2}
A.cv.prototype={}
A.cu.prototype={
j(a){var s=this.$static_name
if(s==null)return"Closure of unknown static method"
return"Closure '"+A.fL(s)+"'"}}
A.aK.prototype={
Y(a,b){if(b==null)return!1
if(this===b)return!0
if(!(b instanceof A.aK))return!1
return this.$_target===b.$_target&&this.a===b.a},
gE(a){return(A.eM(this.a)^A.by(this.$_target))>>>0},
j(a){return"Closure '"+this.$_name+"' of "+("Instance of '"+A.cs(this.a)+"'")}}
A.ct.prototype={
j(a){return"RuntimeError: "+this.a}}
A.Z.prototype={
gi(a){return this.a},
gp(a){return this.a===0},
gA(a){return this.a!==0},
gD(){return new A.a_(this,A.f(this).h("a_<1>"))},
gN(){return new A.a9(this,A.f(this).h("a9<2>"))},
gK(){return new A.bm(this,A.f(this).h("bm<1,2>"))},
C(a){var s,r
if(typeof a=="string"){s=this.b
if(s==null)return!1
return s[a]!=null}else if(typeof a=="number"&&(a&0x3fffffff)===a){r=this.c
if(r==null)return!1
return r[a]!=null}else return this.br(a)},
br(a){var s=this.d
if(s==null)return!1
return this.a3(this.aw(s,a),a)>=0},
M(a){return new A.a_(this,A.f(this).h("a_<1>")).v(0,new A.cN(this,a))},
Z(a,b){A.f(this).h("w<1,2>").a(b).L(0,new A.cM(this))},
k(a,b){var s,r,q,p,o=null
if(typeof b=="string"){s=this.b
if(s==null)return o
r=s[b]
q=r==null?o:r.b
return q}else if(typeof b=="number"&&(b&0x3fffffff)===b){p=this.c
if(p==null)return o
r=p[b]
q=r==null?o:r.b
return q}else return this.bs(b)},
bs(a){var s,r,q=this.d
if(q==null)return null
s=this.aw(q,a)
r=this.a3(s,a)
if(r<0)return null
return s[r].b},
t(a,b,c){var s,r,q=this,p=A.f(q)
p.c.a(b)
p.y[1].a(c)
if(typeof b=="string"){s=q.b
q.aq(s==null?q.b=q.ai():s,b,c)}else if(typeof b=="number"&&(b&0x3fffffff)===b){r=q.c
q.aq(r==null?q.c=q.ai():r,b,c)}else q.bu(b,c)},
bu(a,b){var s,r,q,p,o=this,n=A.f(o)
n.c.a(a)
n.y[1].a(b)
s=o.d
if(s==null)s=o.d=o.ai()
r=o.a9(a)
q=s[r]
if(q==null)s[r]=[o.aj(a,b)]
else{p=o.a3(q,a)
if(p>=0)q[p].b=b
else q.push(o.aj(a,b))}},
S(a,b){var s=this
if(typeof b=="string")return s.aC(s.b,b)
else if(typeof b=="number"&&(b&0x3fffffff)===b)return s.aC(s.c,b)
else return s.bt(b)},
bt(a){var s,r,q,p,o=this,n=o.d
if(n==null)return null
s=o.a9(a)
r=n[s]
q=o.a3(r,a)
if(q<0)return null
p=r.splice(q,1)[0]
o.aF(p)
if(r.length===0)delete n[s]
return p.b},
L(a,b){var s,r,q=this
A.f(q).h("~(1,2)").a(b)
s=q.e
r=q.r
while(s!=null){b.$2(s.a,s.b)
if(r!==q.r)throw A.b(A.K(q))
s=s.c}},
aq(a,b,c){var s,r=A.f(this)
r.c.a(b)
r.y[1].a(c)
s=a[b]
if(s==null)a[b]=this.aj(b,c)
else s.b=c},
aC(a,b){var s
if(a==null)return null
s=a[b]
if(s==null)return null
this.aF(s)
delete a[b]
return s.b},
aA(){this.r=this.r+1&1073741823},
aj(a,b){var s=this,r=A.f(s),q=new A.cR(r.c.a(a),r.y[1].a(b))
if(s.e==null)s.e=s.f=q
else{r=s.f
r.toString
q.d=r
s.f=r.c=q}++s.a
s.aA()
return q},
aF(a){var s=this,r=a.d,q=a.c
if(r==null)s.e=q
else r.c=q
if(q==null)s.f=r
else q.d=r;--s.a
s.aA()},
a9(a){return J.a4(a)&1073741823},
aw(a,b){return a[this.a9(b)]},
a3(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.J(a[r].a,b))return r
return-1},
j(a){return A.ev(this)},
ai(){var s=Object.create(null)
s["<non-identifier-key>"]=s
delete s["<non-identifier-key>"]
return s},
$iep:1}
A.cN.prototype={
$1(a){var s=this.a
return J.J(s.k(0,A.f(s).c.a(a)),this.b)},
$S(){return A.f(this.a).h("i(1)")}}
A.cM.prototype={
$2(a,b){var s=this.a,r=A.f(s)
s.t(0,r.c.a(a),r.y[1].a(b))},
$S(){return A.f(this.a).h("~(1,2)")}}
A.cR.prototype={}
A.a_.prototype={
gi(a){return this.a.a},
gp(a){return this.a.a===0},
gn(a){var s=this.a
return new A.bo(s,s.r,s.e,this.$ti.h("bo<1>"))},
B(a,b){return this.a.C(b)}}
A.bo.prototype={
gm(){return this.d},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.b(A.K(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.a
r.c=s.c
return!0}},
$iF:1}
A.a9.prototype={
gi(a){return this.a.a},
gp(a){return this.a.a===0},
gn(a){var s=this.a
return new A.bp(s,s.r,s.e,this.$ti.h("bp<1>"))}}
A.bp.prototype={
gm(){return this.d},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.b(A.K(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=s.b
r.c=s.c
return!0}},
$iF:1}
A.bm.prototype={
gi(a){return this.a.a},
gp(a){return this.a.a===0},
gn(a){var s=this.a
return new A.bn(s,s.r,s.e,this.$ti.h("bn<1,2>"))}}
A.bn.prototype={
gm(){var s=this.d
s.toString
return s},
l(){var s,r=this,q=r.a
if(r.b!==q.r)throw A.b(A.K(q))
s=r.c
if(s==null){r.d=null
return!1}else{r.d=new A.p(s.a,s.b,r.$ti.h("p<1,2>"))
r.c=s.c
return!0}},
$iF:1}
A.as.prototype={
a9(a){return A.iH(a)&1073741823},
a3(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.J(a[r].a,b))return r
return-1}}
A.eb.prototype={
$1(a){return this.a(a)},
$S:4}
A.ec.prototype={
$2(a,b){return this.a(a,b)},
$S:9}
A.ed.prototype={
$1(a){return this.a(A.x(a))},
$S:5}
A.a3.prototype={
j(a){return this.aE(!1)},
aE(a){var s,r,q,p,o,n=this.aW(),m=this.ah(),l=(a?"Record ":"")+"("
for(s=n.length,r="",q=0;q<s;++q,r=", "){l+=r
p=n[q]
if(typeof p=="string")l=l+p+": "
if(!(q<m.length))return A.d(m,q)
o=m[q]
l=a?l+A.fb(o):l+A.C(o)}l+=")"
return l.charCodeAt(0)==0?l:l},
aW(){var s,r=this.$s
while($.e5.length<=r)B.a.q($.e5,null)
s=$.e5[r]
if(s==null){s=this.aT()
B.a.t($.e5,r,s)}return s},
aT(){var s,r,q,p=this.$r,o=p.indexOf("("),n=p.substring(1,o),m=p.substring(o),l=m==="()"?0:m.replace(/[^,]/g,"").length+1,k=t.K,j=J.em(l,k)
for(s=0;s<l;++s)j[s]=s
if(n!==""){r=n.split(",")
s=r.length
for(q=l;s>0;){--q;--s
B.a.t(j,q,r[s])}}return A.bq(j,k)}}
A.aT.prototype={
ah(){return[this.a,this.b]},
Y(a,b){if(b==null)return!1
return b instanceof A.aT&&this.$s===b.$s&&J.J(this.a,b.a)&&J.J(this.b,b.b)},
gE(a){return A.f8(this.$s,this.a,this.b,B.o)}}
A.aU.prototype={
ah(){return[this.a,this.b,this.c]},
Y(a,b){var s=this
if(b==null)return!1
return b instanceof A.aU&&s.$s===b.$s&&J.J(s.a,b.a)&&J.J(s.b,b.b)&&J.J(s.c,b.c)},
gE(a){var s=this
return A.f8(s.$s,s.a,s.b,s.c)}}
A.aP.prototype={
gH(a){return B.ac},
$iv:1}
A.bu.prototype={}
A.ci.prototype={
gH(a){return B.ad},
$iv:1}
A.aQ.prototype={
gi(a){return a.length},
$iR:1}
A.bs.prototype={
k(a,b){A.t(b)
A.aE(b,a,a.length)
return a[b]},
$ie:1,
$ic:1,
$ij:1}
A.bt.prototype={$ie:1,$ic:1,$ij:1}
A.cj.prototype={
gH(a){return B.ae},
$iv:1}
A.ck.prototype={
gH(a){return B.af},
$iv:1}
A.cl.prototype={
gH(a){return B.ag},
k(a,b){A.t(b)
A.aE(b,a,a.length)
return a[b]},
$iv:1}
A.cm.prototype={
gH(a){return B.ah},
k(a,b){A.t(b)
A.aE(b,a,a.length)
return a[b]},
$iv:1}
A.cn.prototype={
gH(a){return B.ai},
k(a,b){A.t(b)
A.aE(b,a,a.length)
return a[b]},
$iv:1}
A.co.prototype={
gH(a){return B.ak},
k(a,b){A.t(b)
A.aE(b,a,a.length)
return a[b]},
$iv:1}
A.cp.prototype={
gH(a){return B.al},
k(a,b){A.t(b)
A.aE(b,a,a.length)
return a[b]},
$iv:1}
A.bv.prototype={
gH(a){return B.am},
gi(a){return a.length},
k(a,b){A.t(b)
A.aE(b,a,a.length)
return a[b]},
$iv:1}
A.cq.prototype={
gH(a){return B.an},
gi(a){return a.length},
k(a,b){A.t(b)
A.aE(b,a,a.length)
return a[b]},
$iv:1}
A.bM.prototype={}
A.bN.prototype={}
A.bO.prototype={}
A.bP.prototype={}
A.a0.prototype={
h(a){return A.bX(v.typeUniverse,this,a)},
u(a){return A.fr(v.typeUniverse,this,a)}}
A.cA.prototype={}
A.cE.prototype={
j(a){return A.S(this.a,null)}}
A.cz.prototype={
j(a){return this.a}}
A.bT.prototype={}
A.bS.prototype={
gm(){var s=this.b
return s==null?this.$ti.c.a(s):s},
aZ(a,b){var s,r,q
a=A.t(a)
b=b
s=this.a
for(;;)try{r=s(this,a,b)
return r}catch(q){b=q
a=1}},
l(){var s,r,q,p,o=this,n=null,m=0
for(;;){s=o.d
if(s!=null)try{if(s.l()){o.b=s.gm()
return!0}else o.d=null}catch(r){n=r
m=1
o.d=null}q=o.aZ(m,n)
if(1===q)return!0
if(0===q){o.b=null
p=o.e
if(p==null||p.length===0){o.a=A.fl
return!1}if(0>=p.length)return A.d(p,-1)
o.a=p.pop()
m=0
n=null
continue}if(2===q){m=0
n=null
continue}if(3===q){n=o.c
o.c=null
p=o.e
if(p==null||p.length===0){o.b=null
o.a=A.fl
throw n
return!1}if(0>=p.length)return A.d(p,-1)
o.a=p.pop()
m=1
continue}throw A.b(A.hD("sync*"))}return!1},
bF(a){var s,r,q=this
if(a instanceof A.aW){s=a.a()
r=q.e
if(r==null)r=q.e=[]
B.a.q(r,q.a)
q.a=s
return 2}else{q.d=J.a5(a)
return 2}},
$iF:1}
A.aW.prototype={
gn(a){return new A.bS(this.a(),this.$ti.h("bS<1>"))}}
A.aB.prototype={
gn(a){var s=this,r=new A.bJ(s,s.r,A.f(s).h("bJ<1>"))
r.c=s.e
return r},
gi(a){return this.a},
gp(a){return this.a===0},
gA(a){return this.a!==0},
B(a,b){var s,r
if(typeof b=="string"&&b!=="__proto__"){s=this.b
if(s==null)return!1
return t.g.a(s[b])!=null}else if(typeof b=="number"&&(b&1073741823)===b){r=this.c
if(r==null)return!1
return t.g.a(r[b])!=null}else return this.aU(b)},
aU(a){var s=this.d
if(s==null)return!1
return this.av(s[this.au(a)],a)>=0},
q(a,b){var s,r,q=this
A.f(q).c.a(b)
if(typeof b=="string"&&b!=="__proto__"){s=q.b
return q.ar(s==null?q.b=A.eA():s,b)}else if(typeof b=="number"&&(b&1073741823)===b){r=q.c
return q.ar(r==null?q.c=A.eA():r,b)}else return q.aR(b)},
aR(a){var s,r,q,p=this
A.f(p).c.a(a)
s=p.d
if(s==null)s=p.d=A.eA()
r=p.au(a)
q=s[r]
if(q==null)s[r]=[p.ae(a)]
else{if(p.av(q,a)>=0)return!1
q.push(p.ae(a))}return!0},
ar(a,b){A.f(this).c.a(b)
if(t.g.a(a[b])!=null)return!1
a[b]=this.ae(b)
return!0},
ae(a){var s=this,r=new A.cD(A.f(s).c.a(a))
if(s.e==null)s.e=s.f=r
else s.f=s.f.b=r;++s.a
s.r=s.r+1&1073741823
return r},
au(a){return J.a4(a)&1073741823},
av(a,b){var s,r
if(a==null)return-1
s=a.length
for(r=0;r<s;++r)if(J.J(a[r].a,b))return r
return-1}}
A.cD.prototype={}
A.bJ.prototype={
gm(){var s=this.d
return s==null?this.$ti.c.a(s):s},
l(){var s=this,r=s.c,q=s.a
if(s.b!==q.r)throw A.b(A.K(q))
else if(r==null){s.d=null
return!1}else{s.d=s.$ti.h("1?").a(r.a)
s.c=r.b
return!0}},
$iF:1}
A.cS.prototype={
$2(a,b){this.a.t(0,this.b.a(a),this.c.a(b))},
$S:10}
A.o.prototype={
gn(a){return new A.aa(a,this.gi(a),A.an(a).h("aa<o.E>"))},
G(a,b){return this.k(a,b)},
gp(a){return this.gi(a)===0},
gA(a){return!this.gp(a)},
B(a,b){var s,r=this.gi(a)
for(s=0;s<r;++s){if(J.J(this.k(a,s),b))return!0
if(r!==this.gi(a))throw A.b(A.K(a))}return!1},
v(a,b){var s,r
A.an(a).h("i(o.E)").a(b)
s=this.gi(a)
for(r=0;r<s;++r){if(b.$1(this.k(a,r)))return!0
if(s!==this.gi(a))throw A.b(A.K(a))}return!1},
a0(a,b,c){var s=A.an(a)
return new A.B(a,s.u(c).h("1(o.E)").a(b),s.h("@<o.E>").u(c).h("B<1,2>"))},
a6(a,b){return new A.a6(a,A.an(a).h("@<o.E>").u(b).h("a6<1,2>"))},
j(a){return A.el(a,"[","]")}}
A.k.prototype={
W(a,b,c){var s=A.f(this)
return A.f6(this,s.h("k.K"),s.h("k.V"),b,c)},
L(a,b){var s,r,q,p=A.f(this)
p.h("~(k.K,k.V)").a(b)
for(s=this.gD(),s=s.gn(s),p=p.h("k.V");s.l();){r=s.gm()
q=this.k(0,r)
b.$2(r,q==null?p.a(q):q)}},
M(a){var s
for(s=this.gD(),s=s.gn(s);s.l();)if(J.J(this.k(0,s.gm()),a))return!0
return!1},
gK(){return this.gD().a0(0,new A.dj(this),A.f(this).h("p<k.K,k.V>"))},
bw(a,b){var s,r,q,p,o,n=this,m=A.f(n)
m.h("i(k.K,k.V)").a(b)
s=A.z([],m.h("r<k.K>"))
for(r=n.gD(),r=r.gn(r),m=m.h("k.V");r.l();){q=r.gm()
p=n.k(0,q)
if(b.$2(q,p==null?m.a(p):p))B.a.q(s,q)}for(m=s.length,o=0;o<s.length;s.length===m||(0,A.b1)(s),++o)n.S(0,s[o])},
C(a){return this.gD().B(0,a)},
gi(a){var s=this.gD()
return s.gi(s)},
gp(a){var s=this.gD()
return s.gp(s)},
gA(a){var s=this.gD()
return s.gA(s)},
gN(){return new A.bK(this,A.f(this).h("bK<k.K,k.V>"))},
j(a){return A.ev(this)},
$iw:1}
A.dj.prototype={
$1(a){var s=this.a,r=A.f(s)
r.h("k.K").a(a)
s=s.k(0,a)
if(s==null)s=r.h("k.V").a(s)
return new A.p(a,s,r.h("p<k.K,k.V>"))},
$S(){return A.f(this.a).h("p<k.K,k.V>(k.K)")}}
A.dk.prototype={
$2(a,b){var s,r=this.a
if(!r.a)this.b.a+=", "
r.a=!1
r=this.b
s=A.C(a)
r.a=(r.a+=s)+": "
s=A.C(b)
r.a+=s},
$S:6}
A.bK.prototype={
gi(a){var s=this.a
return s.gi(s)},
gp(a){var s=this.a
return s.gp(s)},
gA(a){var s=this.a
return s.gA(s)},
gn(a){var s=this.a,r=s.gD()
return new A.bL(r.gn(r),s,this.$ti.h("bL<1,2>"))}}
A.bL.prototype={
l(){var s=this,r=s.a
if(r.l()){s.c=s.b.k(0,r.gm())
return!0}s.c=null
return!1},
gm(){var s=this.c
return s==null?this.$ti.y[1].a(s):s},
$iF:1}
A.bY.prototype={}
A.aO.prototype={
W(a,b,c){return this.a.W(0,b,c)},
k(a,b){return this.a.k(0,b)},
C(a){return this.a.C(a)},
M(a){return this.a.M(a)},
L(a,b){this.a.L(0,A.f(this).h("~(1,2)").a(b))},
gp(a){var s=this.a
return s.gp(s)},
gA(a){var s=this.a
return s.gA(s)},
gi(a){var s=this.a
return s.gi(s)},
gD(){return this.a.gD()},
j(a){return this.a.j(0)},
gN(){return this.a.gN()},
gK(){return this.a.gK()},
$iw:1}
A.ay.prototype={
W(a,b,c){return new A.ay(this.a.W(0,b,c),b.h("@<0>").u(c).h("ay<1,2>"))}}
A.aj.prototype={
gp(a){return this.gi(this)===0},
gA(a){return this.gi(this)!==0},
Z(a,b){var s
A.f(this).h("c<1>").a(b)
for(s=b.gn(b);s.l();)this.q(0,s.gm())},
j(a){return A.el(this,"{","}")},
G(a,b){var s,r
A.dU(b,"index")
s=this.gn(this)
for(r=b;s.l();){if(r===0)return s.gm();--r}throw A.b(A.cK(b,b-r,this,"index"))},
$ie:1,
$ic:1}
A.bR.prototype={}
A.aX.prototype={}
A.cB.prototype={
k(a,b){var s,r=this.b
if(r==null)return this.c.k(0,b)
else if(typeof b!="string")return null
else{s=r[b]
return typeof s=="undefined"?this.aX(b):s}},
gi(a){return this.b==null?this.c.a:this.V().length},
gp(a){return this.gi(0)===0},
gA(a){return this.gi(0)>0},
gD(){if(this.b==null){var s=this.c
return new A.a_(s,A.f(s).h("a_<1>"))}return new A.cC(this)},
gN(){var s,r=this
if(r.b==null){s=r.c
return new A.a9(s,A.f(s).h("a9<2>"))}return A.f7(r.V(),new A.e1(r),t.N,t.z)},
M(a){var s,r,q=this
if(q.b==null)return q.c.M(a)
s=q.V()
for(r=0;r<s.length;++r)if(J.J(q.k(0,s[r]),a))return!0
return!1},
C(a){if(this.b==null)return this.c.C(a)
if(typeof a!="string")return!1
return Object.prototype.hasOwnProperty.call(this.a,a)},
S(a,b){if(this.b!=null&&!this.C(b))return null
return this.b1().S(0,b)},
L(a,b){var s,r,q,p,o=this
t.cQ.a(b)
if(o.b==null)return o.c.L(0,b)
s=o.V()
for(r=0;r<s.length;++r){q=s[r]
p=o.b[q]
if(typeof p=="undefined"){p=A.e8(o.a[q])
o.b[q]=p}b.$2(q,p)
if(s!==o.c)throw A.b(A.K(o))}},
V(){var s=t.aL.a(this.c)
if(s==null)s=this.c=A.z(Object.keys(this.a),t.s)
return s},
b1(){var s,r,q,p,o,n=this
if(n.b==null)return n.c
s=A.cf(t.N,t.z)
r=n.V()
for(q=0;p=r.length,q<p;++q){o=r[q]
s.t(0,o,n.k(0,o))}if(p===0)B.a.q(r,"")
else B.a.b2(r)
n.a=n.b=null
return n.c=s},
aX(a){var s
if(!Object.prototype.hasOwnProperty.call(this.a,a))return null
s=A.e8(this.a[a])
return this.b[a]=s}}
A.e1.prototype={
$1(a){return this.a.k(0,A.x(a))},
$S:5}
A.cC.prototype={
gi(a){return this.a.gi(0)},
G(a,b){var s=this.a
if(s.b==null)s=s.gD().G(0,b)
else{s=s.V()
if(!(b>=0&&b<s.length))return A.d(s,b)
s=s[b]}return s},
gn(a){var s=this.a
if(s.b==null){s=s.gD()
s=s.gn(s)}else{s=s.V()
s=new J.ap(s,s.length,A.q(s).h("ap<1>"))}return s},
B(a,b){return this.a.C(b)}}
A.c3.prototype={}
A.c5.prototype={}
A.bl.prototype={
j(a){var s=A.c6(this.a)
return(this.b!=null?"Converting object to an encodable object failed:":"Converting object did not return an encodable object:")+" "+s}}
A.cd.prototype={
j(a){return"Cyclic error in JSON stringify"}}
A.cO.prototype={
aH(a,b){var s=A.iy(a,this.gbm().a)
return s},
a8(a,b){var s=A.hL(a,this.gbn().b,null)
return s},
gbn(){return B.V},
gbm(){return B.U}}
A.cQ.prototype={}
A.cP.prototype={}
A.e3.prototype={
aL(a){var s,r,q,p,o,n,m=a.length
for(s=this.c,r=0,q=0;q<m;++q){p=a.charCodeAt(q)
if(p>92){if(p>=55296){o=p&64512
if(o===55296){n=q+1
n=!(n<m&&(a.charCodeAt(n)&64512)===56320)}else n=!1
if(!n)if(o===56320){o=q-1
o=!(o>=0&&(a.charCodeAt(o)&64512)===55296)}else o=!1
else o=!0
if(o){if(q>r)s.a+=B.k.a5(a,r,q)
r=q+1
o=A.L(92)
s.a+=o
o=A.L(117)
s.a+=o
o=A.L(100)
s.a+=o
o=p>>>8&15
o=A.L(o<10?48+o:87+o)
s.a+=o
o=p>>>4&15
o=A.L(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.L(o<10?48+o:87+o)
s.a+=o}}continue}if(p<32){if(q>r)s.a+=B.k.a5(a,r,q)
r=q+1
o=A.L(92)
s.a+=o
switch(p){case 8:o=A.L(98)
s.a+=o
break
case 9:o=A.L(116)
s.a+=o
break
case 10:o=A.L(110)
s.a+=o
break
case 12:o=A.L(102)
s.a+=o
break
case 13:o=A.L(114)
s.a+=o
break
default:o=A.L(117)
s.a+=o
o=A.L(48)
s.a=(s.a+=o)+o
o=p>>>4&15
o=A.L(o<10?48+o:87+o)
s.a+=o
o=p&15
o=A.L(o<10?48+o:87+o)
s.a+=o
break}}else if(p===34||p===92){if(q>r)s.a+=B.k.a5(a,r,q)
r=q+1
o=A.L(92)
s.a+=o
o=A.L(p)
s.a+=o}}if(r===0)s.a+=a
else if(r<m)s.a+=B.k.a5(a,r,m)},
ad(a){var s,r,q,p
for(s=this.a,r=s.length,q=0;q<r;++q){p=s[q]
if(a==null?p==null:a===p)throw A.b(new A.cd(a,null))}B.a.q(s,a)},
ab(a){var s,r,q,p,o=this
if(o.aK(a))return
o.ad(a)
try{s=o.b.$1(a)
if(!o.aK(s)){q=A.f0(a,null,o.gaB())
throw A.b(q)}q=o.a
if(0>=q.length)return A.d(q,-1)
q.pop()}catch(p){r=A.eN(p)
q=A.f0(a,r,o.gaB())
throw A.b(q)}},
aK(a){var s,r,q=this
if(typeof a=="number"){if(!isFinite(a))return!1
q.c.a+=B.u.j(a)
return!0}else if(a===!0){q.c.a+="true"
return!0}else if(a===!1){q.c.a+="false"
return!0}else if(a==null){q.c.a+="null"
return!0}else if(typeof a=="string"){s=q.c
s.a+='"'
q.aL(a)
s.a+='"'
return!0}else if(t.j.b(a)){q.ad(a)
q.bz(a)
s=q.a
if(0>=s.length)return A.d(s,-1)
s.pop()
return!0}else if(t.f.b(a)){q.ad(a)
r=q.bA(a)
s=q.a
if(0>=s.length)return A.d(s,-1)
s.pop()
return r}else return!1},
bz(a){var s,r,q=this.c
q.a+="["
s=J.ac(a)
if(s.gA(a)){this.ab(s.k(a,0))
for(r=1;r<s.gi(a);++r){q.a+=","
this.ab(s.k(a,r))}}q.a+="]"},
bA(a){var s,r,q,p,o,n,m=this,l={}
if(a.gp(a)){m.c.a+="{}"
return!0}s=a.gi(a)*2
r=A.ht(s,null,!1,t.X)
q=l.a=0
l.b=!0
a.L(0,new A.e4(l,r))
if(!l.b)return!1
p=m.c
p.a+="{"
for(o='"';q<s;q+=2,o=',"'){p.a+=o
m.aL(A.x(r[q]))
p.a+='":'
n=q+1
if(!(n<s))return A.d(r,n)
m.ab(r[n])}p.a+="}"
return!0}}
A.e4.prototype={
$2(a,b){var s,r
if(typeof a!="string")this.a.b=!1
s=this.b
r=this.a
B.a.t(s,r.a++,a)
B.a.t(s,r.a++,b)},
$S:6}
A.e2.prototype={
gaB(){var s=this.c.a
return s.charCodeAt(0)==0?s:s}}
A.cy.prototype={
j(a){return this.a1()},
$ib9:1}
A.E.prototype={}
A.c0.prototype={
j(a){var s=this.a
if(s!=null)return"Assertion failed: "+A.c6(s)
return"Assertion failed"}}
A.bE.prototype={}
A.ae.prototype={
gag(){return"Invalid argument"+(!this.a?"(s)":"")},
gaf(){return""},
j(a){var s=this,r=s.c,q=r==null?"":" ("+r+")",p=s.d,o=p==null?"":": "+p,n=s.gag()+q+o
if(!s.a)return n
return n+s.gaf()+": "+A.c6(s.gan())},
gan(){return this.b}}
A.bz.prototype={
gan(){return A.fv(this.b)},
gag(){return"RangeError"},
gaf(){var s,r=this.e,q=this.f
if(r==null)s=q!=null?": Not less than or equal to "+A.C(q):""
else if(q==null)s=": Not greater than or equal to "+A.C(r)
else if(q>r)s=": Not in inclusive range "+A.C(r)+".."+A.C(q)
else s=q<r?": Valid value range is empty":": Only valid value is "+A.C(r)
return s}}
A.c7.prototype={
gan(){return A.t(this.b)},
gag(){return"RangeError"},
gaf(){if(A.t(this.b)<0)return": index must not be negative"
var s=this.f
if(s===0)return": no indices are valid"
return": index should be less than "+s},
gi(a){return this.f}}
A.bF.prototype={
j(a){return"Unsupported operation: "+this.a}}
A.cw.prototype={
j(a){return"UnimplementedError: "+this.a}}
A.aR.prototype={
j(a){return"Bad state: "+this.a}}
A.c4.prototype={
j(a){var s=this.a
if(s==null)return"Concurrent modification during iteration."
return"Concurrent modification during iteration: "+A.c6(s)+"."}}
A.bC.prototype={
j(a){return"Stack Overflow"},
$iE:1}
A.e_.prototype={
j(a){return"Exception: "+this.a}}
A.ba.prototype={
j(a){var s=this.a,r=""!==s?"FormatException: "+s:"FormatException"
return r}}
A.c.prototype={
a6(a,b){return A.ej(this,A.f(this).h("c.E"),b)},
a0(a,b,c){var s=A.f(this)
return A.f7(this,s.u(c).h("1(c.E)").a(b),s.h("c.E"),c)},
B(a,b){var s
for(s=this.gn(this);s.l();)if(J.J(s.gm(),b))return!0
return!1},
al(a,b){var s
A.f(this).h("i(c.E)").a(b)
for(s=this.gn(this);s.l();)if(!b.$1(s.gm()))return!1
return!0},
v(a,b){var s
A.f(this).h("i(c.E)").a(b)
for(s=this.gn(this);s.l();)if(b.$1(s.gm()))return!0
return!1},
aI(a){var s=A.A(this,A.f(this).h("c.E"))
return s},
gi(a){var s,r=this.gn(this)
for(s=0;r.l();)++s
return s},
gp(a){return!this.gn(this).l()},
gA(a){return!this.gp(this)},
gX(a){var s=this.gn(this)
if(!s.l())throw A.b(A.bf())
return s.gm()},
G(a,b){var s,r
A.dU(b,"index")
s=this.gn(this)
for(r=b;s.l();){if(r===0)return s.gm();--r}throw A.b(A.cK(b,b-r,this,"index"))},
j(a){return A.hi(this,"(",")")}}
A.p.prototype={
j(a){return"MapEntry("+A.C(this.a)+": "+A.C(this.b)+")"}}
A.bw.prototype={
gE(a){return A.n.prototype.gE.call(this,0)},
j(a){return"null"}}
A.n.prototype={$in:1,
Y(a,b){return this===b},
gE(a){return A.by(this)},
j(a){return"Instance of '"+A.cs(this)+"'"},
gH(a){return A.iP(this)},
toString(){return this.j(this)}}
A.aS.prototype={
gi(a){return this.a.length},
j(a){var s=this.a
return s.charCodeAt(0)==0?s:s},
$ihE:1}
A.l.prototype={
a1(){return"PlayerColor."+this.b}}
A.ef.prototype={
$1(a){return A.j2(A.x(a))},
$S:11}
A.dE.prototype={
$2$minimum(a,b){var s=this.a.k(0,a)
if(!A.eF(s)||s<b)throw A.b(B.c)
return s},
$1(a){return this.$2$minimum(a,0)},
$S:12}
A.dp.prototype={
$1(a){var s,r,q,p,o,n=t.a.a(a),m=A.x(J.m(n,"name"))
if(J.h2(m).length===0||J.X(m)>1024)throw A.b(B.c)
s=A.Y(B.f,A.x(J.m(n,"color")),t.J)
r=J.fY(t.j.a(J.m(n,"progress")),t.S)
q=A.aD(J.m(n,"hasCaptured"))
p=A.aD(J.m(n,"assistanceUnlocked"))
o=A.Y(B.X,A.x(J.m(n,"seatType")),t.A)
return A.ex(p,s,A.Y(B.W,A.x(J.m(n,"difficulty")),t.v),q,m,r,o)},
$S:13}
A.dq.prototype={
$1(a){var s=J.b_(a)
return new A.P(A.t(s.k(a,"id")),A.t(s.k(a,"value")))},
$S:14}
A.dr.prototype={
$1(a){return A.Y(B.f,A.x(a),t.J)},
$S:15}
A.dw.prototype={
$1(a){var s=J.b_(a)
return new A.N(A.t(s.k(a,"sequence")),A.x(s.k(a,"type")),A.Y(B.f,A.x(s.k(a,"player")),t.J),A.x(s.k(a,"detail")))},
$S:16}
A.dx.prototype={
$1(a){return t.O.a(a).a},
$S:7}
A.dy.prototype={
$1(a){var s,r
t.O.a(a)
s=a.a
r=!0
if(s>=0)if(s<this.a.ch){s=a.b
s=s<1||s>6}else s=r
else s=r
return s},
$S:1}
A.dz.prototype={
$1(a){var s
t.e.a(a)
if(this.a.B(0,a.a)){s=a.b
s=s<0||s>this.b.cy}else s=!0
return s},
$S:17}
A.dA.prototype={
$1(a){t.r.a(a)
return a.a!==a.b.a||!B.a.v(this.a,new A.dn(a))},
$S:18}
A.dn.prototype={
$1(a){return t.k.a(a).a===this.a.b.c},
$S:0}
A.dB.prototype={
$1(a){return t.k.a(a).a===this.a},
$S:0}
A.dC.prototype={
$1(a){return B.b.F(t.k.a(a).a.a,2)===this.a.d},
$S:0}
A.dD.prototype={
$1(a){var s
if(t.k.a(a).gR()!==4){s=this.a.w
s=s.gA(s)}else s=!0
return s},
$S:0}
A.ds.prototype={
$1(a){t.O.a(a)
return a.a===this.a.c&&a.b===6},
$S:1}
A.dt.prototype={
$1(a){return!B.a.v(this.a,new A.dm(t.J.a(a)))},
$S:8}
A.dm.prototype={
$1(a){return t.k.a(a).a===this.a},
$S:0}
A.du.prototype={
$1(a){A.t(a)
return a<1||a>this.a.length},
$S:2}
A.dv.prototype={
$1(a){var s
t.x.a(a)
if(B.a.v(this.a,new A.dl(a))){s=a.b
s=s<0||s>3}else s=!0
return s},
$S:19}
A.dl.prototype={
$1(a){return t.k.a(a).a===this.a.a},
$S:0}
A.a2.prototype={
a1(){return"TurnPhase."+this.b}}
A.av.prototype={
a1(){return"MatchMode."+this.b}}
A.aw.prototype={
a1(){return"SeatType."+this.b}}
A.ad.prototype={
a1(){return"AiDifficulty."+this.b}}
A.P.prototype={
U(){return A.at(["id",this.a,"value",this.b],t.N,t.S)}}
A.G.prototype={
aQ(a,b,c,d,e,f,g){var s=J.b_(f)
if(s.gi(f)!==4||s.v(f,new A.dR()))throw A.b(A.ao("Exactly four valid token positions are required."))
if(!this.d&&s.v(f,new A.dS()))throw A.b(A.ao("Home requires a personal capture."))},
gR(){var s=this.c,r=A.q(s)
return new A.D(s,r.h("i(1)").a(new A.dT()),r.h("D<1>")).gi(0)},
a4(a){var s=this.a.b
if(0>=s.length)return A.d(s,0)
return s[0].toUpperCase()+(a+1)},
a2(a,b,c){var s,r,q,p=this
t.cl.a(c)
s=c==null?p.c:c
r=b==null?p.d:b
q=a==null?p.e:a
return A.ex(q,p.a,p.r,r,p.b,s,p.f)},
ba(a,b){return this.a2(a,null,b)},
ak(a){return this.a2(null,null,a)},
bb(a,b){return this.a2(null,a,b)},
b4(a){return this.a2(null,a,null)},
b3(a){return this.a2(a,null,null)},
U(){var s=this
return A.at(["color",s.a.b,"name",s.b,"progress",s.c,"hasCaptured",s.d,"assistanceUnlocked",s.e,"seatType",s.f.b,"difficulty",s.r.b],t.N,t.K)}}
A.dR.prototype={
$1(a){A.t(a)
return a<-1||a>56},
$S:2}
A.dS.prototype={
$1(a){return A.t(a)>50},
$S:2}
A.dT.prototype={
$1(a){return A.t(a)===56},
$S:2}
A.N.prototype={
U(){var s=this
return A.at(["sequence",s.a,"type",s.b,"player",s.c.b,"detail",s.d],t.N,t.K)}}
A.dF.prototype={
aP(a,b,c,d,e,f,g,h,i,j,k,l,m,n,o,p,q,a0,a1,a2,a3,a4,a5){var s=o.length,r=!0
if(s>=2)if(s<=4){s=A.q(o)
if(new A.B(o,s.h("l(1)").a(new A.dH()),s.h("B<1,l>")).aJ(0).a===o.length)if(!A.eY(o,0,t.k).v(0,new A.dI(o))){s=this.y
s=s<0||s>=o.length||A.hr(p,A.q(p).c).a!==p.length||B.a.v(p,new A.dJ(o))}else s=r
else s=r}else s=r
else s=r
if(s)throw A.b(A.ao("Use 2\u20134 distinct occupied colors in clockwise order and valid ranks."))
if(this.b===B.e)s=o.length!==4||B.a.v(o,new A.dK())
else s=!1
if(s)throw A.b(A.ao("Sathi requires four humans."))},
gaa(){var s,r,q=this
if(q.b===B.e){s=q.a
r=q.y
if(!(r>=0&&r<s.length))return A.d(s,r)
s=s[r].gR()===4&&s[r].e}else s=!1
r=q.a
if(s)s=B.a.am(r,new A.dL(q))
else{s=q.y
if(!(s>=0&&s<r.length))return A.d(r,s)
s=r[s]}return s},
I(a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3){var s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2=this
t.ax.a(b6)
t.h.a(a4)
s=t.bo
s.a(a8)
s.a(b2)
t.l.a(b4)
t.bB.a(b7)
t.a6.a(a7)
s=b6==null?a2.a:b6
r=c1==null?a2.c:c1
q=c3==null?a2.d:c3
p=a4==null?a2.e:a4
o=a9==null?a2.f:a9
n=a8==null?a2.w:a8
m=b2==null?a2.x:b2
l=a3==null?a2.y:a3
k=b5==null?a2.z:b5
j=b4==null?a2.Q:b4
i=b8==null?a2.as:b8
h=a6==null?a2.at:a6
g=b9==null?a2.ax:b9
f=b0==null?a2.ay:b0
e=b3==null?a2.ch:b3
d=a5==null?a2.CW:a5
c=c0==null?a2.cx:c0
b=c2==null?a2.cy:c2
a=b7==null?a2.db:b7
a0=a7==null?a2.dx:a7
a1=b1==null?a2.dy:b1
return A.ew(l,p,d,h,a0,n,o,f,a1,m,a2.b,e,j,k,s,a,a2.r,i,g,c,r,b,q)},
b6(a){var s=null
return this.I(s,s,s,s,s,s,s,s,s,a,s,s,s,s,s,s,s,s,s,s,s)},
a7(a,b){var s=null
return this.I(s,s,s,s,a,s,s,s,s,s,s,s,s,s,s,s,s,s,s,b,s)},
aG(a,b,c,d,e,f,g,h){var s=null
return this.I(s,s,s,a,s,s,b,s,c,s,s,d,e,s,s,f,g,s,h,s,s)},
b9(a,b,c,d,e,f,g,h,i,j,k){var s=null
return this.I(a,s,s,b,s,s,s,c,d,e,s,f,g,s,s,h,i,j,k,s,s)},
bl(a,b,c,d,e,f,g,h,i){var s=null
return this.I(s,s,s,a,s,b,s,s,c,s,s,d,e,s,s,f,g,s,h,s,i)},
bd(a,b,c){var s=null
return this.I(s,a,s,s,s,b,s,s,s,s,s,s,s,c,s,s,s,s,s,s,s)},
bk(a,b,c,d,e,f,g,h){var s=null
return this.I(s,s,s,a,s,s,s,s,b,s,s,c,d,s,e,f,g,s,h,s,s)},
bf(a,b,c,d,e){var s=null
return this.I(s,a,s,b,s,s,s,s,c,s,s,d,s,e,s,s,s,s,s,s,s)},
bi(a,b,c,d,e,f,g){var s=null
return this.I(s,s,s,a,s,s,s,s,b,s,s,c,d,s,s,e,f,s,s,s,g)},
b7(a){var s=null
return this.I(s,s,s,s,s,s,s,s,s,s,s,s,s,s,a,s,s,s,s,s,s)},
bh(a,b,c,d,e,f,g){var s=null
return this.I(s,s,s,a,s,s,s,s,b,s,s,c,d,s,e,f,g,s,s,s,s)},
bj(a,b,c,d,e,f,g,h){var s=null
return this.I(s,s,a,b,s,s,s,c,d,s,s,e,f,s,s,g,h,s,s,s,s)},
bg(a,b,c,d,e){var s=null
return this.I(s,s,s,s,s,s,s,a,s,s,b,c,s,s,s,d,e,s,s,s,s)},
b8(a){var s=null
return this.I(s,s,s,s,s,s,s,s,s,s,s,s,s,s,s,s,s,s,a,s,s)},
be(a,b,c){var s=null
return this.I(s,s,s,s,s,s,s,s,s,s,s,a,s,b,s,s,s,s,c,s,s)},
bc(a,b){var s=null
return this.I(s,s,s,s,s,s,s,s,a,s,s,s,b,s,s,s,s,s,s,s,s)},
b5(a){var s=null
return this.I(s,s,s,s,s,s,s,s,a,s,s,s,s,s,s,s,s,s,s,s,s)},
U(){var s,r,q,p,o,n,m=this,l=t.N,k=t.S,j=A.cf(l,k)
for(s=m.w.gK(),s=s.gn(s);s.l();){r=s.gm()
j.t(0,r.a.b,r.b)}k=A.cf(l,k)
for(s=m.x.gK(),s=s.gn(s);s.l();){r=s.gm()
k.t(0,r.a.b,r.b)}s=m.a
r=A.q(s)
q=r.h("B<1,w<h,n>>")
s=A.A(new A.B(s,r.h("w<h,n>(1)").a(new A.dM()),q),q.h("y.E"))
r=m.Q
q=A.q(r)
p=q.h("B<1,w<h,a>>")
r=A.A(new A.B(r,q.h("w<h,a>(1)").a(new A.dN()),p),p.h("y.E"))
q=m.db
p=A.q(q)
o=p.h("B<1,h>")
q=A.A(new A.B(q,p.h("h(1)").a(new A.dO()),o),o.h("y.E"))
p=m.dx
o=A.q(p)
n=o.h("B<1,w<h,n>>")
p=A.A(new A.B(p,o.h("w<h,n>(1)").a(new A.dP()),n),n.h("y.E"))
return A.at(["ruleset","owner-2026-11-21-offline-v4","mode",m.b.b,"unlockingRollId",m.c,"winningTeam",m.d,"arrivals",m.e,"isDraw",m.f,"requiresHandoff",m.r,"forfeitRanks",j,"missedTurns",k,"players",s,"activeSeat",m.y,"phase",m.z.b,"pending",r,"rollsRemaining",m.as,"earnedBonuses",m.at,"sixStreak",m.ax,"lastRoll",m.ay,"nextRollId",m.ch,"batch",m.CW,"turn",m.cx,"version",m.cy,"ranks",q,"events",p,"message",m.dy],l,t.K)}}
A.dH.prototype={
$1(a){return t.k.a(a).a},
$S:20}
A.dI.prototype={
$1(a){var s,r
t.q.a(a)
s=a.a
if(s>0){r=this.a;--s
if(!(s<r.length))return A.d(r,s)
s=r[s].a.a>=a.b.a.a}else s=!1
return s},
$S:21}
A.dJ.prototype={
$1(a){return!B.a.v(this.a,new A.dG(t.J.a(a)))},
$S:8}
A.dG.prototype={
$1(a){return t.k.a(a).a===this.a},
$S:0}
A.dK.prototype={
$1(a){return t.k.a(a).f===B.H},
$S:0}
A.dL.prototype={
$1(a){var s,r
t.k.a(a)
s=this.a
r=s.a
s=s.y
if(!(s>=0&&s<r.length))return A.d(r,s)
return a.a.a===(r[s].a.a+2)%4},
$S:0}
A.dM.prototype={
$1(a){return t.k.a(a).U()},
$S:22}
A.dN.prototype={
$1(a){return t.O.a(a).U()},
$S:23}
A.dO.prototype={
$1(a){return t.J.a(a).b},
$S:24}
A.dP.prototype={
$1(a){return t.U.a(a).U()},
$S:25}
A.U.prototype={
j(a){return this.a}}
A.di.prototype={
$2(a,b){var s=t.k
return B.b.a_(s.a(a).a.a,s.a(b).a.a)},
$S:26}
A.dh.prototype={
$1(a){return t.O.a(a).a>this.a},
$S:1}
A.d9.prototype={
$1(a){return t.O.a(a).a===this.a},
$S:1}
A.da.prototype={
$1(a){return t.O.a(a).a===this.a},
$S:1}
A.db.prototype={
$1(a){return t.k.a(a).a===this.a.gaa().a},
$S:0}
A.dc.prototype={
$1(a){return t.O.a(a).a!==this.a},
$S:1}
A.dd.prototype={
$1(a){return B.b.F(t.k.a(a).a.a,2)===this.a},
$S:0}
A.de.prototype={
$1(a){return t.k.a(a).gR()===4},
$S:0}
A.df.prototype={
$1(a){var s=t.k.a(a).a
return!B.a.B(this.a,s)&&!this.b.w.C(s)},
$S:0}
A.dg.prototype={
$1(a){return t.k.a(a).a===B.a.gX(this.a)},
$S:0}
A.d6.prototype={
$1(a){return A.f5(this.a,t.O.a(a).a).length!==0},
$S:1}
A.d7.prototype={
$1(a){return t.O.a(a).b},
$S:7}
A.cW.prototype={
$2(a,b){var s=t.x
return B.b.a_(s.a(a).b,s.a(b).b)},
$S:27}
A.cX.prototype={
$1(a){return t.x.a(a).a},
$S:28}
A.d1.prototype={
$1(a){t.k.a(a)
return!this.a.w.C(a.a)&&a.gR()<4},
$S:0}
A.d2.prototype={
$1(a){var s,r,q,p,o,n
t.k.a(a)
s=J.em(4,t.y)
for(r=t.d,q=0;q<4;++q){p=A.z(new Array(6),r)
for(o=0;o<6;o=n){n=o+1
p[o]=A.eu(a,q,n)!=null}s[q]=B.a.v(p,new A.d_())}return B.a.v(s,new A.d0())},
$S:0}
A.d_.prototype={
$1(a){return A.aD(a)},
$S:3}
A.d0.prototype={
$1(a){return A.aD(a)},
$S:3}
A.d8.prototype={
$1(a){return t.k.a(a).a===this.a},
$S:0}
A.cU.prototype={
$2(a,b){var s
A.x(a)
A.t(b)
s=this.a.b
if(0>=s.length)return A.d(s,0)
return B.k.aN(a,s[0].toUpperCase())},
$S:29}
A.cV.prototype={
$1(a){var s=t.k.a(a).a
return!B.a.B(this.a.db,s)&&!this.b.C(s)},
$S:0}
A.d4.prototype={
$1(a){return B.b.F(t.k.a(a).a.a,2)===B.b.F(this.a.a,2)},
$S:0}
A.d5.prototype={
$1(a){var s,r,q,p,o,n,m,l
t.k.a(a)
s=J.em(4,t.y)
for(r=a.c,q=r.length,p=this.a,o=a.a,n=0;n<4;++n){if(!(n<q))return A.d(r,n)
m=r[n]
l=!1
if(m>=0)if(m<=50){l=B.i.k(0,o)
l.toString
m=B.b.F(l+m,52)===p}else m=l
else m=l
s[n]=m}return B.a.v(s,new A.d3())},
$S:0}
A.d3.prototype={
$1(a){return A.aD(a)},
$S:3}
A.cY.prototype={
$1(a){return B.b.F(t.k.a(a).a.a,2)===this.a},
$S:0}
A.cZ.prototype={
$2(a,b){var s,r,q,p,o=t.w
o.a(a)
o.a(b)
s=B.b.a_(a.c,b.c)
if(s!==0)o=s
else{o=this.a
r=a.a
q=o.length
if(!(r>=0&&r<q))return A.d(o,r)
r=o[r]
p=b.a
if(!(p>=0&&p<q))return A.d(o,p)
p=B.b.a_(r.a.a,o[p].a.a)
o=p}return o},
$S:30}
A.dY.prototype={
J(a,b){var s=this.c,r=s.length,q=this.a,p=q.a
q=q.y
if(!(q>=0&&q<p.length))return A.d(p,q)
return B.a.q(s,new A.N(r,a,p[q].a,b))}};(function aliases(){var s=J.ai.prototype
s.aO=s.j})();(function installTearOffs(){var s=hunkHelpers._static_2,r=hunkHelpers._static_1
s(J,"ik","hm",31)
r(A,"iK","ia",4)})();(function inheritance(){var s=hunkHelpers.mixin,r=hunkHelpers.inherit,q=hunkHelpers.inheritMany
r(A.n,null)
q(A.n,[A.en,J.c8,A.bB,J.ap,A.c,A.b4,A.k,A.af,A.E,A.dV,A.aa,A.br,A.bG,A.be,A.O,A.a3,A.aO,A.aL,A.aA,A.aj,A.dW,A.dQ,A.cR,A.bo,A.bp,A.bn,A.a0,A.cA,A.cE,A.bS,A.cD,A.bJ,A.o,A.bL,A.bY,A.c3,A.c5,A.e3,A.cy,A.bC,A.e_,A.ba,A.p,A.bw,A.aS,A.P,A.G,A.N,A.dF,A.U,A.dY])
q(J.c8,[J.ca,J.bh,J.bj,J.bi,J.bk,J.aN,J.ag])
q(J.bj,[J.ai,J.r,A.aP,A.bu])
q(J.ai,[J.cr,J.ax,J.ah])
r(J.c9,A.bB)
r(J.cL,J.r)
q(J.aN,[J.bg,J.cb])
q(A.c,[A.al,A.e,A.au,A.D,A.bd,A.az,A.aW])
q(A.al,[A.aq,A.bZ])
r(A.bI,A.aq)
r(A.bH,A.bZ)
r(A.a6,A.bH)
q(A.k,[A.ar,A.Z,A.cB])
q(A.af,[A.c2,A.cI,A.cv,A.cN,A.eb,A.ed,A.dj,A.e1,A.ef,A.dE,A.dp,A.dq,A.dr,A.dw,A.dx,A.dy,A.dz,A.dA,A.dn,A.dB,A.dC,A.dD,A.ds,A.dt,A.dm,A.du,A.dv,A.dl,A.dR,A.dS,A.dT,A.dH,A.dI,A.dJ,A.dG,A.dK,A.dL,A.dM,A.dN,A.dO,A.dP,A.dh,A.d9,A.da,A.db,A.dc,A.dd,A.de,A.df,A.dg,A.d6,A.d7,A.cX,A.d1,A.d2,A.d_,A.d0,A.d8,A.cV,A.d4,A.d5,A.d3,A.cY])
q(A.c2,[A.cJ,A.cM,A.ec,A.cS,A.dk,A.e4,A.di,A.cW,A.cU,A.cZ])
q(A.E,[A.ce,A.bE,A.cc,A.cx,A.ct,A.cz,A.bl,A.c0,A.ae,A.bF,A.cw,A.aR,A.c4])
q(A.e,[A.y,A.a_,A.a9,A.bm,A.bK])
q(A.y,[A.bD,A.B,A.cC])
r(A.b8,A.au)
r(A.b7,A.bd)
q(A.a3,[A.aT,A.aU])
r(A.aV,A.aT)
r(A.bQ,A.aU)
r(A.aX,A.aO)
r(A.ay,A.aX)
r(A.b5,A.ay)
q(A.aL,[A.a8,A.bb])
q(A.aj,[A.b6,A.bR])
r(A.bc,A.b6)
r(A.bx,A.bE)
q(A.cv,[A.cu,A.aK])
r(A.as,A.Z)
q(A.bu,[A.ci,A.aQ])
q(A.aQ,[A.bM,A.bO])
r(A.bN,A.bM)
r(A.bs,A.bN)
r(A.bP,A.bO)
r(A.bt,A.bP)
q(A.bs,[A.cj,A.ck])
q(A.bt,[A.cl,A.cm,A.cn,A.co,A.cp,A.bv,A.cq])
r(A.bT,A.cz)
r(A.aB,A.bR)
r(A.cd,A.bl)
r(A.cO,A.c3)
q(A.c5,[A.cQ,A.cP])
r(A.e2,A.e3)
q(A.ae,[A.bz,A.c7])
q(A.cy,[A.l,A.a2,A.av,A.aw,A.ad])
s(A.bZ,A.o)
s(A.bM,A.o)
s(A.bN,A.O)
s(A.bO,A.o)
s(A.bP,A.O)
s(A.aX,A.bY)})()
var v={G:typeof self!="undefined"?self:globalThis,typeUniverse:{eC:new Map(),tR:{},eT:{},tPV:{},sEA:[]},mangledGlobalNames:{a:"int",u:"double",Q:"num",h:"String",i:"bool",bw:"Null",j:"List",n:"Object",w:"Map",H:"JSObject"},mangledNames:{},types:["i(G)","i(P)","i(a)","i(i)","@(@)","@(h)","~(n?,n?)","a(P)","i(l)","@(@,h)","~(@,@)","h(h)","a(h{minimum:a})","G(@)","P(@)","l(@)","N(@)","i(p<h,a>)","i(+(a,N))","i(p<l,a>)","l(G)","i(+(a,G))","w<h,n>(G)","w<h,a>(P)","h(l)","w<h,n>(N)","a(G,G)","a(p<l,a>,p<l,a>)","l(p<l,a>)","i(h,a)","a(+(a,a,a),+(a,a,a))","a(@,@)"],interceptorsByTag:null,leafTags:null,arrayRti:Symbol("$ti"),rttc:{"2;":(a,b)=>c=>c instanceof A.aV&&a.b(c.a)&&b.b(c.b),"3;":(a,b,c)=>d=>d instanceof A.bQ&&a.b(d.a)&&b.b(d.b)&&c.b(d.c)}}
A.i_(v.typeUniverse,JSON.parse('{"ah":"ai","cr":"ai","ax":"ai","j7":"aP","ca":{"i":[],"v":[]},"bh":{"v":[]},"bj":{"H":[]},"ai":{"H":[]},"r":{"j":["1"],"e":["1"],"H":[],"c":["1"]},"c9":{"bB":[]},"cL":{"r":["1"],"j":["1"],"e":["1"],"H":[],"c":["1"]},"ap":{"F":["1"]},"aN":{"u":[],"Q":[],"a7":["Q"]},"bg":{"u":[],"a":[],"Q":[],"a7":["Q"],"v":[]},"cb":{"u":[],"Q":[],"a7":["Q"],"v":[]},"ag":{"h":[],"a7":["h"],"f9":[],"v":[]},"al":{"c":["2"]},"b4":{"F":["2"]},"aq":{"al":["1","2"],"c":["2"],"c.E":"2"},"bI":{"aq":["1","2"],"al":["1","2"],"e":["2"],"c":["2"],"c.E":"2"},"bH":{"o":["2"],"j":["2"],"al":["1","2"],"e":["2"],"c":["2"]},"a6":{"bH":["1","2"],"o":["2"],"j":["2"],"al":["1","2"],"e":["2"],"c":["2"],"o.E":"2","c.E":"2"},"ar":{"k":["3","4"],"w":["3","4"],"k.K":"3","k.V":"4"},"ce":{"E":[]},"e":{"c":["1"]},"y":{"e":["1"],"c":["1"]},"bD":{"y":["1"],"e":["1"],"c":["1"],"c.E":"1","y.E":"1"},"aa":{"F":["1"]},"au":{"c":["2"],"c.E":"2"},"b8":{"au":["1","2"],"e":["2"],"c":["2"],"c.E":"2"},"br":{"F":["2"]},"B":{"y":["2"],"e":["2"],"c":["2"],"c.E":"2","y.E":"2"},"D":{"c":["1"],"c.E":"1"},"bG":{"F":["1"]},"bd":{"c":["+(a,1)"],"c.E":"+(a,1)"},"b7":{"bd":["1"],"e":["+(a,1)"],"c":["+(a,1)"],"c.E":"+(a,1)"},"be":{"F":["+(a,1)"]},"aV":{"aT":[],"a3":[]},"bQ":{"aU":[],"a3":[]},"b5":{"ay":["1","2"],"aX":["1","2"],"aO":["1","2"],"bY":["1","2"],"w":["1","2"]},"aL":{"w":["1","2"]},"a8":{"aL":["1","2"],"w":["1","2"]},"az":{"c":["1"],"c.E":"1"},"aA":{"F":["1"]},"bb":{"aL":["1","2"],"w":["1","2"]},"b6":{"aj":["1"],"e":["1"],"c":["1"]},"bc":{"b6":["1"],"aj":["1"],"e":["1"],"c":["1"]},"bx":{"E":[]},"cc":{"E":[]},"cx":{"E":[]},"af":{"aM":[]},"c2":{"aM":[]},"cv":{"aM":[]},"cu":{"aM":[]},"aK":{"aM":[]},"ct":{"E":[]},"Z":{"k":["1","2"],"ep":["1","2"],"w":["1","2"],"k.K":"1","k.V":"2"},"a_":{"e":["1"],"c":["1"],"c.E":"1"},"bo":{"F":["1"]},"a9":{"e":["1"],"c":["1"],"c.E":"1"},"bp":{"F":["1"]},"bm":{"e":["p<1,2>"],"c":["p<1,2>"],"c.E":"p<1,2>"},"bn":{"F":["p<1,2>"]},"as":{"Z":["1","2"],"k":["1","2"],"ep":["1","2"],"w":["1","2"],"k.K":"1","k.V":"2"},"aT":{"a3":[]},"aU":{"a3":[]},"aP":{"H":[],"v":[]},"bu":{"H":[]},"ci":{"H":[],"v":[]},"aQ":{"R":["1"],"H":[]},"bs":{"o":["u"],"j":["u"],"R":["u"],"e":["u"],"H":[],"c":["u"],"O":["u"]},"bt":{"o":["a"],"j":["a"],"R":["a"],"e":["a"],"H":[],"c":["a"],"O":["a"]},"cj":{"o":["u"],"j":["u"],"R":["u"],"e":["u"],"H":[],"c":["u"],"O":["u"],"v":[],"o.E":"u"},"ck":{"o":["u"],"j":["u"],"R":["u"],"e":["u"],"H":[],"c":["u"],"O":["u"],"v":[],"o.E":"u"},"cl":{"o":["a"],"j":["a"],"R":["a"],"e":["a"],"H":[],"c":["a"],"O":["a"],"v":[],"o.E":"a"},"cm":{"o":["a"],"j":["a"],"R":["a"],"e":["a"],"H":[],"c":["a"],"O":["a"],"v":[],"o.E":"a"},"cn":{"o":["a"],"j":["a"],"R":["a"],"e":["a"],"H":[],"c":["a"],"O":["a"],"v":[],"o.E":"a"},"co":{"o":["a"],"j":["a"],"R":["a"],"e":["a"],"H":[],"c":["a"],"O":["a"],"v":[],"o.E":"a"},"cp":{"o":["a"],"j":["a"],"R":["a"],"e":["a"],"H":[],"c":["a"],"O":["a"],"v":[],"o.E":"a"},"bv":{"o":["a"],"j":["a"],"R":["a"],"e":["a"],"H":[],"c":["a"],"O":["a"],"v":[],"o.E":"a"},"cq":{"o":["a"],"j":["a"],"R":["a"],"e":["a"],"H":[],"c":["a"],"O":["a"],"v":[],"o.E":"a"},"cz":{"E":[]},"bT":{"E":[]},"bS":{"F":["1"]},"aW":{"c":["1"],"c.E":"1"},"aB":{"aj":["1"],"e":["1"],"c":["1"]},"bJ":{"F":["1"]},"k":{"w":["1","2"]},"bK":{"e":["2"],"c":["2"],"c.E":"2"},"bL":{"F":["2"]},"aO":{"w":["1","2"]},"ay":{"aX":["1","2"],"aO":["1","2"],"bY":["1","2"],"w":["1","2"]},"aj":{"e":["1"],"c":["1"]},"bR":{"aj":["1"],"e":["1"],"c":["1"]},"cB":{"k":["h","@"],"w":["h","@"],"k.K":"h","k.V":"@"},"cC":{"y":["h"],"e":["h"],"c":["h"],"c.E":"h","y.E":"h"},"bl":{"E":[]},"cd":{"E":[]},"u":{"Q":[],"a7":["Q"]},"a":{"Q":[],"a7":["Q"]},"j":{"e":["1"],"c":["1"]},"Q":{"a7":["Q"]},"h":{"a7":["h"],"f9":[]},"cy":{"b9":[]},"c0":{"E":[]},"bE":{"E":[]},"ae":{"E":[]},"bz":{"E":[]},"c7":{"E":[]},"bF":{"E":[]},"cw":{"E":[]},"aR":{"E":[]},"c4":{"E":[]},"bC":{"E":[]},"aS":{"hE":[]},"l":{"b9":[]},"a2":{"b9":[]},"av":{"b9":[]},"aw":{"b9":[]},"ad":{"b9":[]},"hh":{"j":["a"],"e":["a"],"c":["a"]},"hJ":{"j":["a"],"e":["a"],"c":["a"]},"hI":{"j":["a"],"e":["a"],"c":["a"]},"hf":{"j":["a"],"e":["a"],"c":["a"]},"hG":{"j":["a"],"e":["a"],"c":["a"]},"hg":{"j":["a"],"e":["a"],"c":["a"]},"hH":{"j":["a"],"e":["a"],"c":["a"]},"hd":{"j":["u"],"e":["u"],"c":["u"]},"he":{"j":["u"],"e":["u"],"c":["u"]}}'))
A.hZ(v.typeUniverse,JSON.parse('{"bZ":2,"aQ":1,"bR":1,"c3":2,"c5":2}'))
var u={c:"DRAW \u2014 No remaining player can ever move."}
var t=(function rtii(){var s=A.W
return{v:s("ad"),V:s("a7<@>"),Q:s("e<@>"),C:s("E"),Z:s("aM"),W:s("c<@>"),G:s("r<P>"),u:s("r<l>"),_:s("r<G>"),c:s("r<+(a,a,a)>"),s:s("r<h>"),d:s("r<i>"),b:s("r<@>"),t:s("r<a>"),T:s("bh"),m:s("H"),L:s("ah"),p:s("R<@>"),j:s("j<@>"),x:s("p<l,a>"),e:s("p<h,a>"),a:s("w<h,@>"),f:s("w<@,@>"),Y:s("av"),P:s("bw"),K:s("n"),O:s("P"),J:s("l"),k:s("G"),M:s("j8"),F:s("+()"),q:s("+(a,G)"),r:s("+(a,N)"),w:s("+(a,a,a)"),U:s("N"),A:s("aw"),N:s("h"),R:s("v"),B:s("a2"),o:s("ax"),D:s("D<G>"),y:s("i"),E:s("i(G)"),i:s("u"),z:s("@"),S:s("a"),bc:s("eX<bw>?"),aQ:s("H?"),l:s("j<P>?"),bB:s("j<l>?"),ax:s("j<G>?"),a6:s("j<N>?"),aL:s("j<@>?"),cl:s("j<a>?"),bo:s("w<l,a>?"),h:s("w<h,a>?"),X:s("n?"),aD:s("h?"),g:s("cD?"),cG:s("i?"),I:s("u?"),a3:s("a?"),n:s("Q?"),H:s("Q"),cQ:s("~(h,@)")}})();(function constants(){var s=hunkHelpers.makeConstList
B.R=J.c8.prototype
B.a=J.r.prototype
B.b=J.bg.prototype
B.u=J.aN.prototype
B.k=J.ag.prototype
B.S=J.ah.prototype
B.T=J.bj.prototype
B.B=J.cr.prototype
B.p=J.ax.prototype
B.q=new A.ad(0,"easy")
B.r=function getTagFallback(o) {
  var s = Object.prototype.toString.call(o);
  return s.substring(8, s.length - 1);
}
B.K=function() {
  var toStringFunction = Object.prototype.toString;
  function getTag(o) {
    var s = toStringFunction.call(o);
    return s.substring(8, s.length - 1);
  }
  function getUnknownTag(object, tag) {
    if (/^HTML[A-Z].*Element$/.test(tag)) {
      var name = toStringFunction.call(object);
      if (name == "[object Object]") return null;
      return "HTMLElement";
    }
  }
  function getUnknownTagGenericBrowser(object, tag) {
    if (object instanceof HTMLElement) return "HTMLElement";
    return getUnknownTag(object, tag);
  }
  function prototypeForTag(tag) {
    if (typeof window == "undefined") return null;
    if (typeof window[tag] == "undefined") return null;
    var constructor = window[tag];
    if (typeof constructor != "function") return null;
    return constructor.prototype;
  }
  function discriminator(tag) { return null; }
  var isBrowser = typeof HTMLElement == "function";
  return {
    getTag: getTag,
    getUnknownTag: isBrowser ? getUnknownTagGenericBrowser : getUnknownTag,
    prototypeForTag: prototypeForTag,
    discriminator: discriminator };
}
B.P=function(getTagFallback) {
  return function(hooks) {
    if (typeof navigator != "object") return hooks;
    var userAgent = navigator.userAgent;
    if (typeof userAgent != "string") return hooks;
    if (userAgent.indexOf("DumpRenderTree") >= 0) return hooks;
    if (userAgent.indexOf("Chrome") >= 0) {
      function confirm(p) {
        return typeof window == "object" && window[p] && window[p].name == p;
      }
      if (confirm("Window") && confirm("HTMLElement")) return hooks;
    }
    hooks.getTag = getTagFallback;
  };
}
B.L=function(hooks) {
  if (typeof dartExperimentalFixupGetTag != "function") return hooks;
  hooks.getTag = dartExperimentalFixupGetTag(hooks.getTag);
}
B.O=function(hooks) {
  if (typeof navigator != "object") return hooks;
  var userAgent = navigator.userAgent;
  if (typeof userAgent != "string") return hooks;
  if (userAgent.indexOf("Firefox") == -1) return hooks;
  var getTag = hooks.getTag;
  var quickMap = {
    "BeforeUnloadEvent": "Event",
    "DataTransfer": "Clipboard",
    "GeoGeolocation": "Geolocation",
    "Location": "!Location",
    "WorkerMessageEvent": "MessageEvent",
    "XMLDocument": "!Document"};
  function getTagFirefox(o) {
    var tag = getTag(o);
    return quickMap[tag] || tag;
  }
  hooks.getTag = getTagFirefox;
}
B.N=function(hooks) {
  if (typeof navigator != "object") return hooks;
  var userAgent = navigator.userAgent;
  if (typeof userAgent != "string") return hooks;
  if (userAgent.indexOf("Trident/") == -1) return hooks;
  var getTag = hooks.getTag;
  var quickMap = {
    "BeforeUnloadEvent": "Event",
    "DataTransfer": "Clipboard",
    "HTMLDDElement": "HTMLElement",
    "HTMLDTElement": "HTMLElement",
    "HTMLPhraseElement": "HTMLElement",
    "Position": "Geoposition"
  };
  function getTagIE(o) {
    var tag = getTag(o);
    var newTag = quickMap[tag];
    if (newTag) return newTag;
    if (tag == "Object") {
      if (window.DataView && (o instanceof window.DataView)) return "DataView";
    }
    return tag;
  }
  function prototypeForTagIE(tag) {
    var constructor = window[tag];
    if (constructor == null) return null;
    return constructor.prototype;
  }
  hooks.getTag = getTagIE;
  hooks.prototypeForTag = prototypeForTagIE;
}
B.M=function(hooks) {
  var getTag = hooks.getTag;
  var prototypeForTag = hooks.prototypeForTag;
  function getTagFixed(o) {
    var tag = getTag(o);
    if (tag == "Document") {
      if (!!o.xmlVersion) return "!Document";
      return "!HTMLDocument";
    }
    return tag;
  }
  function prototypeForTagFixed(tag) {
    if (tag == "Document") return null;
    return prototypeForTag(tag);
  }
  hooks.getTag = getTagFixed;
  hooks.prototypeForTag = prototypeForTagFixed;
}
B.t=function(hooks) { return hooks; }

B.h=new A.cO()
B.o=new A.dV()
B.Q=new A.ba("Saved match is invalid or uses an unsupported rules version.")
B.c=new A.ba("")
B.U=new A.cP(null)
B.V=new A.cQ(null)
B.I=new A.ad(1,"medium")
B.J=new A.ad(2,"hard")
B.W=s([B.q,B.I,B.J],A.W("r<ad>"))
B.z=new A.av(0,"individual")
B.e=new A.av(1,"sathi")
B.v=s([B.z,B.e],A.W("r<av>"))
B.G=new A.aw(0,"human")
B.H=new A.aw(1,"ai")
B.X=s([B.G,B.H],A.W("r<aw>"))
B.Z=s([],t.G)
B.a_=s([],t.u)
B.Y=s([],A.W("r<N>"))
B.w=s([],t.t)
B.j=new A.a2(0,"rolling")
B.m=new A.a2(1,"movement")
B.l=new A.a2(2,"bonuses")
B.n=new A.a2(3,"turnComplete")
B.d=new A.a2(4,"finished")
B.a0=s([B.j,B.m,B.l,B.n,B.d],A.W("r<a2>"))
B.x=s([-1,-1,-1,-1],t.t)
B.C=new A.l(0,"red")
B.D=new A.l(1,"green")
B.E=new A.l(2,"yellow")
B.F=new A.l(3,"blue")
B.f=s([B.C,B.D,B.E,B.F],t.u)
B.A={}
B.y=new A.a8(B.A,[],A.W("a8<l,a>"))
B.a1=new A.a8(B.A,[],A.W("a8<h,a>"))
B.i=new A.bb([B.C,0,B.D,13,B.E,26,B.F,39],A.W("bb<l,a>"))
B.a2=new A.U("ILLEGAL_MOVE")
B.a3=new A.U("INVALID_ACTION")
B.a4=new A.U("INVALID_DIE")
B.a5=new A.U("INVALID_FORFEIT")
B.a6=new A.U("MATCH_FINISHED")
B.a7=new A.U("NOT_ACTIONABLE")
B.a8=new A.U("NOT_ROLLING")
B.a9=new A.U("NOT_YOUR_TURN")
B.aa=new A.U("STALE_VERSION")
B.ab=new A.bc([0,8,13,21,26,34,39,47],A.W("bc<a>"))
B.ac=A.a1("j3")
B.ad=A.a1("j4")
B.ae=A.a1("hd")
B.af=A.a1("he")
B.ag=A.a1("hf")
B.ah=A.a1("hg")
B.ai=A.a1("hh")
B.aj=A.a1("n")
B.ak=A.a1("hG")
B.al=A.a1("hH")
B.am=A.a1("hI")
B.an=A.a1("hJ")})();(function staticFields(){$.e0=null
$.T=A.z([],A.W("r<n>"))
$.fa=null
$.eU=null
$.eT=null
$.fH=null
$.fE=null
$.fJ=null
$.e9=null
$.ee=null
$.eJ=null
$.e5=A.z([],A.W("r<j<n>?>"))})();(function lazyInitializers(){var s=hunkHelpers.lazyFinal
s($,"j6","fM",()=>A.ea("_$dart_dartClosure"))
s($,"j5","eO",()=>A.ea("_$dart_dartClosure_dartJSInterop"))
s($,"jk","fX",()=>A.z([new J.c9()],A.W("r<bB>")))
s($,"j9","fN",()=>A.ab(A.dX({
toString:function(){return"$receiver$"}})))
s($,"ja","fO",()=>A.ab(A.dX({$method$:null,
toString:function(){return"$receiver$"}})))
s($,"jb","fP",()=>A.ab(A.dX(null)))
s($,"jc","fQ",()=>A.ab(function(){var $argumentsExpr$="$arguments$"
try{null.$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"jf","fT",()=>A.ab(A.dX(void 0)))
s($,"jg","fU",()=>A.ab(function(){var $argumentsExpr$="$arguments$"
try{(void 0).$method$($argumentsExpr$)}catch(r){return r.message}}()))
s($,"je","fS",()=>A.ab(A.fe(null)))
s($,"jd","fR",()=>A.ab(function(){try{null.$method$}catch(r){return r.message}}()))
s($,"ji","fW",()=>A.ab(A.fe(void 0)))
s($,"jh","fV",()=>A.ab(function(){try{(void 0).$method$}catch(r){return r.message}}()))
s($,"jj","eh",()=>A.eM(B.aj))})();(function nativeSupport(){!function(){var s=function(a){var m={}
m[a]=1
return Object.keys(hunkHelpers.convertToFastObject(m))[0]}
v.getIsolateTag=function(a){return s("___dart_"+a+v.isolateTag)}
var r="___dart_isolate_tags_"
var q=Object[r]||(Object[r]=Object.create(null))
var p="_ZxYxX"
for(var o=0;;o++){var n=s(p+"_"+o+"_")
if(!(n in q)){q[n]=1
v.isolateTag=n
break}}v.dispatchPropertyName=v.getIsolateTag("dispatch_record")}()
hunkHelpers.setOrUpdateInterceptorsByTag({ArrayBuffer:A.aP,SharedArrayBuffer:A.aP,ArrayBufferView:A.bu,DataView:A.ci,Float32Array:A.cj,Float64Array:A.ck,Int16Array:A.cl,Int32Array:A.cm,Int8Array:A.cn,Uint16Array:A.co,Uint32Array:A.cp,Uint8ClampedArray:A.bv,CanvasPixelArray:A.bv,Uint8Array:A.cq})
hunkHelpers.setOrUpdateLeafTags({ArrayBuffer:true,SharedArrayBuffer:true,ArrayBufferView:false,DataView:true,Float32Array:true,Float64Array:true,Int16Array:true,Int32Array:true,Int8Array:true,Uint16Array:true,Uint32Array:true,Uint8ClampedArray:true,CanvasPixelArray:true,Uint8Array:false})
A.aQ.$nativeSuperclassTag="ArrayBufferView"
A.bM.$nativeSuperclassTag="ArrayBufferView"
A.bN.$nativeSuperclassTag="ArrayBufferView"
A.bs.$nativeSuperclassTag="ArrayBufferView"
A.bO.$nativeSuperclassTag="ArrayBufferView"
A.bP.$nativeSuperclassTag="ArrayBufferView"
A.bt.$nativeSuperclassTag="ArrayBufferView"})()
Function.prototype.$1=function(a){return this(a)}
Function.prototype.$2=function(a,b){return this(a,b)}
Function.prototype.$0=function(){return this()}
Function.prototype.$3=function(a,b,c){return this(a,b,c)}
Function.prototype.$4=function(a,b,c,d){return this(a,b,c,d)}
Function.prototype.$1$1=function(a){return this(a)}
Function.prototype.$2$0=function(){return this()}
Function.prototype.$1$0=function(){return this()}
convertAllToFastObject(w)
convertToFastObject($);(function(a){if(typeof document==="undefined"){a(null)
return}if(typeof document.currentScript!="undefined"){a(document.currentScript)
return}var s=document.scripts
function onLoad(b){for(var q=0;q<s.length;++q){s[q].removeEventListener("load",onLoad,false)}a(b.target)}for(var r=0;r<s.length;++r){s[r].addEventListener("load",onLoad,false)}})(function(a){v.currentScript=a
var s=A.iY
if(typeof dartMainRunner==="function"){dartMainRunner(s,[])}else{s([])}})})()