(function dartProgram(){function copyProperties(a,b){var t=Object.keys(a)
for(var s=0;s<t.length;s++){var r=t[s]
b[r]=a[r]}}function mixinPropertiesHard(a,b){var t=Object.keys(a)
for(var s=0;s<t.length;s++){var r=t[s]
if(!b.hasOwnProperty(r)){b[r]=a[r]}}}function mixinPropertiesEasy(a,b){Object.assign(b,a)}var z=function(){var t=function(){}
t.prototype={p:{}}
var s=new t()
if(!(Object.getPrototypeOf(s)&&Object.getPrototypeOf(s).p===t.prototype.p))return false
try{if(typeof navigator!="undefined"&&typeof navigator.userAgent=="string"&&navigator.userAgent.indexOf("Chrome/")>=0)return true
if(typeof version=="function"&&version.length==0){var r=version()
if(/^\d+\.\d+\.\d+\.\d+$/.test(r))return true}}catch(q){}return false}()
function inherit(a,b){a.prototype.constructor=a
a.prototype["$i"+a.name]=a
if(b!=null){if(z){Object.setPrototypeOf(a.prototype,b.prototype)
return}var t=Object.create(b.prototype)
copyProperties(a.prototype,t)
a.prototype=t}}function inheritMany(a,b){for(var t=0;t<b.length;t++){inherit(b[t],a)}}function mixinEasy(a,b){mixinPropertiesEasy(b.prototype,a.prototype)
a.prototype.constructor=a}function mixinHard(a,b){mixinPropertiesHard(b.prototype,a.prototype)
a.prototype.constructor=a}function lazy(a,b,c,d){var t=a
a[b]=t
a[c]=function(){if(a[b]===t){a[b]=d()}a[c]=function(){return this[b]}
return a[b]}}function lazyFinal(a,b,c,d){var t=a
a[b]=t
a[c]=function(){if(a[b]===t){var s=d()
if(a[b]!==t){A.oR(b)}a[b]=s}var r=a[b]
a[c]=function(){return r}
return r}}function makeConstList(a,b){if(b!=null)A.m(a,b)
a.$flags=7
return a}function convertToFastObject(a){function t(){}t.prototype=a
new t()
return a}function convertAllToFastObject(a){for(var t=0;t<a.length;++t){convertToFastObject(a[t])}}var y=0
function instanceTearOffGetter(a,b){var t=null
return a?function(c){if(t===null)t=A.iO(b)
return new t(c,this)}:function(){if(t===null)t=A.iO(b)
return new t(this,null)}}function staticTearOffGetter(a){var t=null
return function(){if(t===null)t=A.iO(a).prototype
return t}}var x=0
function tearOffParameters(a,b,c,d,e,f,g,h,i,j){if(typeof h=="number"){h+=x}return{co:a,iS:b,iI:c,rC:d,dV:e,cs:f,fs:g,fT:h,aI:i||0,nDA:j}}function installStaticTearOff(a,b,c,d,e,f,g,h){var t=tearOffParameters(a,true,false,c,d,e,f,g,h,false)
var s=staticTearOffGetter(t)
a[b]=s}function installInstanceTearOff(a,b,c,d,e,f,g,h,i,j){c=!!c
var t=tearOffParameters(a,false,c,d,e,f,g,h,i,!!j)
var s=instanceTearOffGetter(c,t)
a[b]=s}function setOrUpdateInterceptorsByTag(a){var t=v.interceptorsByTag
if(!t){v.interceptorsByTag=a
return}copyProperties(a,t)}function setOrUpdateLeafTags(a){var t=v.leafTags
if(!t){v.leafTags=a
return}copyProperties(a,t)}function updateTypes(a){var t=v.types
var s=t.length
t.push.apply(t,a)
return s}function updateHolder(a,b){copyProperties(b,a)
return a}var hunkHelpers=function(){var t=function(a,b,c,d,e){return function(f,g,h,i){return installInstanceTearOff(f,g,a,b,c,d,[h],i,e,false)}},s=function(a,b,c,d){return function(e,f,g,h){return installStaticTearOff(e,f,a,b,c,[g],h,d)}}
return{inherit:inherit,inheritMany:inheritMany,mixin:mixinEasy,mixinHard:mixinHard,installStaticTearOff:installStaticTearOff,installInstanceTearOff:installInstanceTearOff,_instance_0u:t(0,0,null,["$0"],0),_instance_1u:t(0,1,null,["$1"],0),_instance_2u:t(0,2,null,["$2"],0),_instance_0i:t(1,0,null,["$0"],0),_instance_1i:t(1,1,null,["$1"],0),_instance_2i:t(1,2,null,["$2"],0),_static_0:s(0,null,["$0"],0),_static_1:s(1,null,["$1"],0),_static_2:s(2,null,["$2"],0),makeConstList:makeConstList,lazy:lazy,lazyFinal:lazyFinal,updateHolder:updateHolder,convertToFastObject:convertToFastObject,updateTypes:updateTypes,setOrUpdateInterceptorsByTag:setOrUpdateInterceptorsByTag,setOrUpdateLeafTags:setOrUpdateLeafTags}}()
function initializeDeferredHunk(a){x=v.types.length
a(hunkHelpers,v,w,$)}var J={
iR(a,b,c,d){return{i:a,p:b,e:c,x:d}},
ib(a){var t,s,r,q,p,o="_$dart_js",n=a[v.dispatchPropertyName]
if(n==null)if($.iP==null){A.oE()
n=a[v.dispatchPropertyName]}if(n!=null){t=n.p
if(!1===t)return n.i
if(!0===t)return a
s=Object.getPrototypeOf(a)
if(t===s)return n.i
if(n.e===s)throw A.h(A.jW("Return interceptor for "+A.B(t(a,n))))}r=a.constructor
if(r==null)q=null
else{p=$.hT
if(p==null)p=$.hT=A.ia(o)
q=r[p]}if(q!=null)return q
q=A.oJ(a)
if(q!=null)return q
if(typeof a=="function")return B.bW
t=Object.getPrototypeOf(a)
if(t==null)return B.bi
if(t===Object.prototype)return B.bi
if(typeof r=="function"){p=$.hT
if(p==null)p=$.hT=A.ia(o)
Object.defineProperty(r,p,{value:B.ac,enumerable:false,writable:true,configurable:true})
return B.ac}return B.ac},
lI(a,b){if(a<0||a>4294967295)throw A.h(A.aa(a,0,4294967295,"length",null))
return J.jw(new Array(a),b)},
at(a,b){if(a<0||a>4294967295)throw A.h(A.aa(a,0,4294967295,"length",null))
return J.jw(new Array(a),b)},
fV(a,b){if(a<0)throw A.h(A.ca("Length must be a non-negative integer: "+a))
return A.m(new Array(a),b.p("u<0>"))},
bH(a,b){return A.m(new Array(a),b.p("u<0>"))},
jw(a,b){var t=A.m(a,b.p("u<0>"))
t.$flags=1
return t},
jx(a){if(a<256)switch(a){case 9:case 10:case 11:case 12:case 13:case 32:case 133:case 160:return!0
default:return!1}switch(a){case 5760:case 8192:case 8193:case 8194:case 8195:case 8196:case 8197:case 8198:case 8199:case 8200:case 8201:case 8202:case 8232:case 8233:case 8239:case 8287:case 12288:case 65279:return!0
default:return!1}},
lJ(a,b){var t,s
for(t=a.length;b<t;){s=a.charCodeAt(b)
if(s!==32&&s!==13&&!J.jx(s))break;++b}return b},
lK(a,b){var t,s,r
for(t=a.length;b>0;b=s){s=b-1
if(!(s<t))return A.a(a,s)
r=a.charCodeAt(s)
if(r!==32&&r!==13&&!J.jx(r))break}return b},
c7(a){if(typeof a=="number"){if(Math.floor(a)==a)return J.da.prototype
return J.eG.prototype}if(typeof a=="string")return J.cn.prototype
if(a==null)return J.db.prototype
if(typeof a=="boolean")return J.eF.prototype
if(Array.isArray(a))return J.u.prototype
if(typeof a!="object"){if(typeof a=="function")return J.aN.prototype
if(typeof a=="symbol")return J.cp.prototype
if(typeof a=="bigint")return J.co.prototype
return a}if(a instanceof A.N)return a
return J.ib(a)},
Z(a){if(typeof a=="string")return J.cn.prototype
if(a==null)return a
if(Array.isArray(a))return J.u.prototype
if(typeof a!="object"){if(typeof a=="function")return J.aN.prototype
if(typeof a=="symbol")return J.cp.prototype
if(typeof a=="bigint")return J.co.prototype
return a}if(a instanceof A.N)return a
return J.ib(a)},
bf(a){if(a==null)return a
if(Array.isArray(a))return J.u.prototype
if(typeof a!="object"){if(typeof a=="function")return J.aN.prototype
if(typeof a=="symbol")return J.cp.prototype
if(typeof a=="bigint")return J.co.prototype
return a}if(a instanceof A.N)return a
return J.ib(a)},
b_(a){if(a==null)return a
if(typeof a!="object"){if(typeof a=="function")return J.aN.prototype
if(typeof a=="symbol")return J.cp.prototype
if(typeof a=="bigint")return J.co.prototype
return a}if(a instanceof A.N)return a
return J.ib(a)},
fx(a,b){if(a==null)return b==null
if(typeof a!="object")return b!=null&&a===b
return J.c7(a).U(a,b)},
e(a,b){if(typeof b==="number")if(Array.isArray(a)||A.oH(a,a[v.dispatchPropertyName]))if(b>>>0===b&&b<a.length)return a[b]
return J.bf(a).k(a,b)},
a7(a,b,c){return J.bf(a).i(a,b,c)},
j4(a,b,c){return J.b_(a).e4(a,b,c)},
j5(a,b,c){return J.b_(a).e5(a,b,c)},
l9(a,b,c){return J.b_(a).e6(a,b,c)},
la(a,b,c){return J.b_(a).e7(a,b,c)},
im(a,b,c){return J.b_(a).e8(a,b,c)},
lb(a){return J.b_(a).e9(a)},
j6(a,b,c){return J.b_(a).cj(a,b,c)},
ea(a,b,c){return J.b_(a).ea(a,b,c)},
F(a){return J.b_(a).eb(a)},
a8(a,b,c){return J.b_(a).ck(a,b,c)},
lc(a,b){return J.bf(a).bO(a,b)},
cH(a,b,c,d){return J.bf(a).ao(a,b,c,d)},
bg(a){return J.c7(a).gD(a)},
io(a){return J.bf(a).gI(a)},
b0(a){return J.Z(a).gl(a)},
ld(a){return J.c7(a).gap(a)},
le(a,b){return J.bf(a).bx(a,b)},
lf(a,b,c){return J.bf(a).by(a,b,c)},
lg(a,b){return J.bf(a).es(a,b)},
eb(a){return J.c7(a).B(a)},
ez:function ez(){},
eF:function eF(){},
db:function db(){},
dd:function dd(){},
b8:function b8(){},
eW:function eW(){},
dL:function dL(){},
aN:function aN(){},
co:function co(){},
cp:function cp(){},
u:function u(a){this.$ti=a},
eE:function eE(){},
fW:function fW(a){this.$ti=a},
cJ:function cJ(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
dc:function dc(){},
da:function da(){},
eG:function eG(){},
cn:function cn(){}},A={ix:function ix(){},
jA(a){return new A.cq("Field '"+a+"' has not been initialized.")},
lO(a){return new A.cq("Field '"+a+"' has already been initialized.")},
aR(a,b){a=a+b&536870911
a=a+((a&524287)<<10)&536870911
return a^a>>>6},
hn(a){a=a+((a&67108863)<<3)&536870911
a^=a>>>11
return a+((a&16383)<<15)&536870911},
ks(a,b,c){return a},
iQ(a){var t,s
for(t=$.aq.length,s=0;s<t;++s)if(a===$.aq[s])return!0
return!1},
dI(a,b,c,d){A.c_(b,"start")
if(c!=null){A.c_(c,"end")
if(b>c)A.S(A.aa(b,0,c,"start",null))}return new A.dH(a,b,c,d.p("dH<0>"))},
iw(){return new A.ct("No element")},
jv(){return new A.ct("Too few elements")},
hP:function hP(a){this.a=0
this.b=a},
cq:function cq(a){this.a=a},
ay:function ay(a){this.a=a},
hm:function hm(){},
cQ:function cQ(){},
aO:function aO(){},
dH:function dH(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.$ti=d},
bK:function bK(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
dU:function dU(a,b,c){this.a=a
this.b=b
this.$ti=c},
dV:function dV(a,b,c){this.a=a
this.b=b
this.$ti=c},
cR:function cR(a){this.$ti=a},
cS:function cS(a){this.$ti=a},
ab:function ab(){},
aT:function aT(){},
cv:function cv(){},
kI(a){var t=A.kH(a)
if(t!=null)return t
return"minified:"+a},
oH(a,b){var t
if(b!=null){t=b.x
if(t!=null)return t}return u.ez.b(a)},
B(a){var t
if(typeof a=="string")return a
if(typeof a=="number"){if(a!==0)return""+a}else if(!0===a)return"true"
else if(!1===a)return"false"
else if(a==null)return"null"
t=J.eb(a)
return t},
dE(a){var t,s=$.jP
if(s==null)s=$.jP=Symbol("identityHashCode")
t=a[s]
if(t==null){t=Math.random()*0x3fffffff|0
a[s]=t}return t},
eZ(a){var t,s,r,q
if(a instanceof A.N)return A.ap(A.aG(a),null)
t=J.c7(a)
if(t===B.bU||t===B.bX||u.bI.b(a)){s=B.ai(a)
if(s!=="Object"&&s!=="")return s
r=a.constructor
if(typeof r=="function"){q=r.name
if(typeof q=="string"&&q!=="Object"&&q!=="")return q}}return A.ap(A.aG(a),null)},
m9(a){var t,s,r
if(typeof a=="number"||A.iM(a))return J.eb(a)
if(typeof a=="string")return JSON.stringify(a)
if(a instanceof A.b1)return a.B(0)
t=$.l8()
for(s=0;s<1;++s){r=t[s].ik(a)
if(r!=null)return r}return"Instance of '"+A.eZ(a)+"'"},
jO(a){var t,s,r,q,p=a.length
if(p<=500)return String.fromCharCode.apply(null,a)
for(t="",s=0;s<p;s=r){r=s+500
q=r<p?r:p
t+=String.fromCharCode.apply(null,a.slice(s,q))}return t},
ma(a){var t,s,r,q=A.m([],u.t)
for(t=a.length,s=0;s<a.length;a.length===t||(0,A.a1)(a),++s){r=a[s]
if(!A.i4(r))throw A.h(A.be(r))
if(r<=65535)B.c.R(q,r)
else if(r<=1114111){B.c.R(q,55296+(B.a.j(r-65536,10)&1023))
B.c.R(q,56320+(r&1023))}else throw A.h(A.be(r))}return A.jO(q)},
jQ(a){var t,s,r
for(t=a.length,s=0;s<t;++s){r=a[s]
if(!A.i4(r))throw A.h(A.be(r))
if(r<0)throw A.h(A.be(r))
if(r>65535)return A.ma(a)}return A.jO(a)},
mb(a,b,c){var t,s,r,q
if(c<=500&&b===0&&c===a.length)return String.fromCharCode.apply(null,a)
for(t=b,s="";t<c;t=r){r=t+500
q=r<c?r:c
s+=String.fromCharCode.apply(null,a.subarray(t,q))}return s},
Q(a){var t
if(a<=65535)return String.fromCharCode(a)
if(a<=1114111){t=a-65536
return String.fromCharCode((B.a.j(t,10)|55296)>>>0,t&1023|56320)}throw A.h(A.aa(a,0,1114111,null,null))},
ft(a){throw A.h(A.be(a))},
a(a,b){if(a==null)J.b0(a)
throw A.h(A.i7(a,b))},
i7(a,b){var t,s="index",r=null
if(!A.i4(b))return new A.aI(!0,b,s,r)
t=A.o(J.b0(a))
if(b<0||b>=t)return A.fS(b,t,a,r,s)
return new A.aQ(r,r,!0,b,s,"Value not in range")},
ou(a,b,c){if(a<0||a>c)return A.aa(a,0,c,"start",null)
if(b!=null)if(b<a||b>c)return A.aa(b,a,c,"end",null)
return new A.aI(!0,b,"end",null)},
be(a){return new A.aI(!0,a,null,null)},
h(a){return A.a_(a,new Error())},
a_(a,b){var t
if(a==null)a=new A.dJ()
b.dartException=a
t=A.oS
if("defineProperty" in Object){Object.defineProperty(b,"message",{get:t})
b.name=""}else b.toString=t
return b},
oS(){return J.eb(this.dartException)},
S(a,b){throw A.a_(a,b==null?new Error():b)},
b(a,b,c){var t
if(b==null)b=0
if(c==null)c=0
t=Error()
A.S(A.nN(a,b,c),t)},
nN(a,b,c){var t,s,r,q,p,o,n,m,l
if(typeof b=="string")t=b
else{s="[]=;add;removeWhere;retainWhere;removeRange;setRange;setInt8;setInt16;setInt32;setUint8;setUint16;setUint32;setFloat32;setFloat64".split(";")
r=s.length
q=b
if(q>r){c=q/r|0
q%=r}t=s[q]}p=typeof c=="string"?c:"modify;remove from;add to".split(";")[c]
o=u.j.b(a)?"list":"ByteData"
n=a.$flags|0
m="a "
if((n&4)!==0)l="constant "
else if((n&2)!==0){l="unmodifiable "
m="an "}else l=(n&1)!==0?"fixed-length ":""
return new A.dM("'"+t+"': Cannot "+p+" "+m+l+o)},
a1(a){throw A.h(A.b2(a))},
aS(a){var t,s,r,q,p,o
a=A.oN(a.replace(String({}),"$receiver$"))
t=a.match(/\\\$[a-zA-Z]+\\\$/g)
if(t==null)t=A.m([],u.s)
s=t.indexOf("\\$arguments\\$")
r=t.indexOf("\\$argumentsExpr\\$")
q=t.indexOf("\\$expr\\$")
p=t.indexOf("\\$method\\$")
o=t.indexOf("\\$receiver\\$")
return new A.hq(a.replace(new RegExp("\\\\\\$arguments\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$argumentsExpr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$expr\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$method\\\\\\$","g"),"((?:x|[^x])*)").replace(new RegExp("\\\\\\$receiver\\\\\\$","g"),"((?:x|[^x])*)"),s,r,q,p,o)},
hr(a){return function($expr$){var $argumentsExpr$="$arguments$"
try{$expr$.$method$($argumentsExpr$)}catch(t){return t.message}}(a)},
jT(a){return function($expr$){try{$expr$.$method$}catch(t){return t.message}}(a)},
iz(a,b){var t=b==null,s=t?null:b.method
return new A.eM(a,s,t?null:b.receiver)},
cF(a){if(a==null)return new A.hb(a)
if(typeof a!=="object")return a
if("dartException" in a)return A.c9(a,a.dartException)
return A.on(a)},
c9(a,b){if(u.k.b(b))if(b.$thrownJsError==null)b.$thrownJsError=a
return b},
on(a){var t,s,r,q,p,o,n,m,l,k,j,i,h
if(!("message" in a))return a
t=a.message
if("number" in a&&typeof a.number=="number"){s=a.number
r=s&65535
if((B.a.j(s,16)&8191)===10)switch(r){case 438:return A.c9(a,A.iz(A.B(t)+" (Error "+r+")",null))
case 445:case 5007:A.B(t)
return A.c9(a,new A.ds())}}if(a instanceof TypeError){q=$.kN()
p=$.kO()
o=$.kP()
n=$.kQ()
m=$.kT()
l=$.kU()
k=$.kS()
$.kR()
j=$.kW()
i=$.kV()
h=q.bd(t)
if(h!=null)return A.c9(a,A.iz(A.aL(t),h))
else{h=p.bd(t)
if(h!=null){h.method="call"
return A.c9(a,A.iz(A.aL(t),h))}else if(o.bd(t)!=null||n.bd(t)!=null||m.bd(t)!=null||l.bd(t)!=null||k.bd(t)!=null||n.bd(t)!=null||j.bd(t)!=null||i.bd(t)!=null){A.aL(t)
return A.c9(a,new A.ds())}}return A.c9(a,new A.fb(typeof t=="string"?t:""))}if(a instanceof RangeError){if(typeof t=="string"&&t.indexOf("call stack")!==-1)return new A.dG()
t=function(b){try{return String(b)}catch(g){}return null}(a)
return A.c9(a,new A.aI(!1,null,null,typeof t=="string"?t.replace(/^RangeError:\s*/,""):t))}if(typeof InternalError=="function"&&a instanceof InternalError)if(typeof t=="string"&&t==="too much recursion")return new A.dG()
return a},
iS(a){if(a==null)return J.bg(a)
if(typeof a=="object")return A.dE(a)
return J.bg(a)},
oq(a){if(typeof a=="number")return B.b.gD(a)
if(a instanceof A.fq)return A.dE(a)
return A.iS(a)},
kw(a,b){var t,s,r,q=a.length
for(t=0;t<q;t=r){s=t+1
r=s+1
b.i(0,a[t],a[s])}return b},
lr(a1){var t,s,r,q,p,o,n,m,l,k,j=a1.co,i=a1.iS,h=a1.iI,g=a1.nDA,f=a1.aI,e=a1.fs,d=a1.cs,c=e[0],b=d[0],a=j[c],a0=a1.fT
a0.toString
t=i?Object.create(new A.f4().constructor.prototype):Object.create(new A.cb(null,null).constructor.prototype)
t.$initialize=t.constructor
s=i?function static_tear_off(){this.$initialize()}:function tear_off(a2,a3){this.$initialize(a2,a3)}
t.constructor=s
s.prototype=t
t.$_name=c
t.$_target=a
r=!i
if(r)q=A.jb(c,a,h,g)
else{t.$static_name=c
q=a}t.$S=A.ln(a0,i,h)
t[b]=q
for(p=q,o=1;o<e.length;++o){n=e[o]
if(typeof n=="string"){m=j[n]
l=n
n=m}else l=""
k=d[o]
if(k!=null){if(r)n=A.jb(l,n,h,g)
t[k]=n}if(o===f)p=n}t.$C=p
t.$R=a1.rC
t.$D=a1.dV
return s},
ln(a,b,c){if(typeof a=="number")return a
if(typeof a=="string"){if(b)throw A.h("Cannot compute signature for static tearoff.")
return function(d,e){return function(){return e(this,d)}}(a,A.lk)}throw A.h("Error in functionType of tearoff")},
lo(a,b,c,d){var t=A.ja
switch(b?-1:a){case 0:return function(e,f){return function(){return f(this)[e]()}}(c,t)
case 1:return function(e,f){return function(g){return f(this)[e](g)}}(c,t)
case 2:return function(e,f){return function(g,h){return f(this)[e](g,h)}}(c,t)
case 3:return function(e,f){return function(g,h,i){return f(this)[e](g,h,i)}}(c,t)
case 4:return function(e,f){return function(g,h,i,j){return f(this)[e](g,h,i,j)}}(c,t)
case 5:return function(e,f){return function(g,h,i,j,k){return f(this)[e](g,h,i,j,k)}}(c,t)
default:return function(e,f){return function(){return e.apply(f(this),arguments)}}(d,t)}},
jb(a,b,c,d){if(c)return A.lq(a,b,d)
return A.lo(b.length,d,a,b)},
lp(a,b,c,d){var t=A.ja,s=A.ll
switch(b?-1:a){case 0:throw A.h(new A.f3("Intercepted function with no arguments."))
case 1:return function(e,f,g){return function(){return f(this)[e](g(this))}}(c,s,t)
case 2:return function(e,f,g){return function(h){return f(this)[e](g(this),h)}}(c,s,t)
case 3:return function(e,f,g){return function(h,i){return f(this)[e](g(this),h,i)}}(c,s,t)
case 4:return function(e,f,g){return function(h,i,j){return f(this)[e](g(this),h,i,j)}}(c,s,t)
case 5:return function(e,f,g){return function(h,i,j,k){return f(this)[e](g(this),h,i,j,k)}}(c,s,t)
case 6:return function(e,f,g){return function(h,i,j,k,l){return f(this)[e](g(this),h,i,j,k,l)}}(c,s,t)
default:return function(e,f,g){return function(){var r=[g(this)]
Array.prototype.push.apply(r,arguments)
return e.apply(f(this),r)}}(d,s,t)}},
lq(a,b,c){var t,s
if($.j8==null)$.j8=A.j7("interceptor")
if($.j9==null)$.j9=A.j7("receiver")
t=b.length
s=A.lp(t,c,a,b)
return s},
iO(a){return A.lr(a)},
lk(a,b){return A.i_(v.typeUniverse,A.aG(a.a),b)},
ja(a){return a.a},
ll(a){return a.b},
j7(a){var t,s,r,q=new A.cb("receiver","interceptor"),p=Object.getOwnPropertyNames(q)
p.$flags=1
t=p
for(p=t.length,s=0;s<p;++s){r=t[s]
if(q[r]===a)return r}throw A.h(A.ca("Field name "+a+" not found."))},
ia(a){return v.getIsolateTag(a)},
qm(a,b,c){Object.defineProperty(a,b,{value:c,enumerable:false,writable:true,configurable:true})},
oJ(a){var t,s,r,q,p,o=A.aL($.kz.$1(a)),n=$.i8[o]
if(n!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:n,enumerable:false,writable:true,configurable:true})
return n.i}t=$.ig[o]
if(t!=null)return t
s=v.interceptorsByTag[o]
if(s==null){r=A.kh($.kq.$2(a,o))
if(r!=null){n=$.i8[r]
if(n!=null){Object.defineProperty(a,v.dispatchPropertyName,{value:n,enumerable:false,writable:true,configurable:true})
return n.i}t=$.ig[r]
if(t!=null)return t
s=v.interceptorsByTag[r]
o=r}}if(s==null)return null
t=s.prototype
q=o[0]
if(q==="!"){n=A.ii(t)
$.i8[o]=n
Object.defineProperty(a,v.dispatchPropertyName,{value:n,enumerable:false,writable:true,configurable:true})
return n.i}if(q==="~"){$.ig[o]=t
return t}if(q==="-"){p=A.ii(t)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:p,enumerable:false,writable:true,configurable:true})
return p.i}if(q==="+")return A.kD(a,t)
if(q==="*")throw A.h(A.jW(o))
if(v.leafTags[o]===true){p=A.ii(t)
Object.defineProperty(Object.getPrototypeOf(a),v.dispatchPropertyName,{value:p,enumerable:false,writable:true,configurable:true})
return p.i}else return A.kD(a,t)},
kD(a,b){var t=Object.getPrototypeOf(a)
Object.defineProperty(t,v.dispatchPropertyName,{value:J.iR(b,t,null,null),enumerable:false,writable:true,configurable:true})
return b},
ii(a){return J.iR(a,!1,null,!!a.$iam)},
oL(a,b,c){var t=b.prototype
if(v.leafTags[a]===true)return A.ii(t)
else return J.iR(t,c,null,null)},
oE(){if(!0===$.iP)return
$.iP=!0
A.oF()},
oF(){var t,s,r,q,p,o,n,m
$.i8=Object.create(null)
$.ig=Object.create(null)
A.oD()
t=v.interceptorsByTag
s=Object.getOwnPropertyNames(t)
if(typeof window!="undefined"){window
r=function(){}
for(q=0;q<s.length;++q){p=s[q]
o=$.kE.$1(p)
if(o!=null){n=A.oL(p,t[p],o)
if(n!=null){Object.defineProperty(o,v.dispatchPropertyName,{value:n,enumerable:false,writable:true,configurable:true})
r.prototype=o}}}}for(q=0;q<s.length;++q){p=s[q]
if(/^[A-Za-z_]/.test(p)){m=t[p]
t["!"+p]=m
t["~"+p]=m
t["-"+p]=m
t["+"+p]=m
t["*"+p]=m}}},
oD(){var t,s,r,q,p,o,n=B.bz()
n=A.cB(B.bA,A.cB(B.bB,A.cB(B.aj,A.cB(B.aj,A.cB(B.bC,A.cB(B.bD,A.cB(B.bE(B.ai),n)))))))
if(typeof dartNativeDispatchHooksTransformer!="undefined"){t=dartNativeDispatchHooksTransformer
if(typeof t=="function")t=[t]
if(Array.isArray(t))for(s=0;s<t.length;++s){r=t[s]
if(typeof r=="function")n=r(n)||n}}q=n.getTag
p=n.getUnknownTag
o=n.prototypeForTag
$.kz=new A.ic(q)
$.kq=new A.id(p)
$.kE=new A.ie(o)},
cB(a,b){return a(b)||b},
ot(a,b){var t=b.length,s=v.rttc[""+t+";"+a]
if(s==null)return null
if(t===0)return s
if(t===s.length)return s.apply(null,b)
return s(b)},
oN(a){if(/[[\]{}()*+?.\\^$|]/.test(a))return a.replace(/[[\]{}()*+?.\\^$|]/g,"\\$&")
return a},
cO:function cO(){},
dW:function dW(a,b,c){var _=this
_.a=a
_.b=b
_.c=0
_.d=null
_.$ti=c},
bv:function bv(a,b){this.a=a
this.$ti=b},
cP:function cP(){},
cU:function cU(a,b){this.a=a
this.$ti=b},
dF:function dF(){},
hq:function hq(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
ds:function ds(){},
eM:function eM(a,b,c){this.a=a
this.b=b
this.c=c},
fb:function fb(a){this.a=a},
hb:function hb(a){this.a=a},
b1:function b1(){},
eg:function eg(){},
eh:function eh(){},
f5:function f5(){},
f4:function f4(){},
cb:function cb(a,b){this.a=a
this.b=b},
f3:function f3(a){this.a=a},
aA:function aA(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
h7:function h7(a,b){var _=this
_.a=a
_.b=b
_.d=_.c=null},
bJ:function bJ(a,b){this.a=a
this.$ti=b},
M:function M(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
h8:function h8(a,b){this.a=a
this.$ti=b},
a6:function a6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.$ti=d},
bI:function bI(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
ic:function ic(a){this.a=a},
id:function id(a){this.a=a},
ie:function ie(a){this.a=a},
oR(a){throw A.a_(new A.cq("Field '"+a+"' has been assigned during initialization."),new Error())},
c(){throw A.a_(A.jA(""),new Error())},
w(){throw A.a_(A.lO(""),new Error())},
nb(){var t=new A.hQ()
return t.b=t},
hQ:function hQ(){this.b=null},
af(a,b,c){},
v(a){var t,s,r
if(u.e.b(a))return a
t=J.Z(a)
s=A.aB(t.gl(a),null,!1,u.cp)
for(r=0;r<t.gl(a);++r)B.c.i(s,r,t.k(a,r))
return s},
lT(a,b,c){A.af(a,b,c)
return c==null?new DataView(a,b):new DataView(a,b,c)},
lU(a){return new Float32Array(a)},
lV(a,b,c){A.af(a,b,c)
c=B.a.a1(a.byteLength-b,4)
return new Float32Array(a,b,c)},
lW(a,b,c){A.af(a,b,c)
c=B.a.a1(a.byteLength-b,2)
return new Int16Array(a,b,c)},
lX(a){return new Int32Array(a)},
lY(a,b,c){A.af(a,b,c)
c=B.a.a1(a.byteLength-b,4)
return new Int32Array(a,b,c)},
jD(a){return new Int8Array(a)},
lZ(a){return new Int8Array(A.v(a))},
m_(a,b,c){A.af(a,b,c)
return c==null?new Int8Array(a,b):new Int8Array(a,b,c)},
m0(a){return new Uint16Array(a)},
m1(a,b,c){A.af(a,b,c)
c=B.a.a1(a.byteLength-b,2)
return new Uint16Array(a,b,c)},
m2(a){return new Uint32Array(a)},
m3(a,b,c){A.af(a,b,c)
c=B.a.a1(a.byteLength-b,4)
return new Uint32Array(a,b,c)},
bN(a){return new Uint8Array(a)},
m4(a){return new Uint8Array(A.v(a))},
m5(a,b,c){A.af(a,b,c)
return c==null?new Uint8Array(a,b):new Uint8Array(a,b,c)},
aY(a,b,c){if(a>>>0!==a||a>=c)throw A.h(A.i7(b,a))},
fs(a,b,c){var t
if(!(a>>>0!==a))if(b==null)t=a>c
else t=b>>>0!==b||a>b||b>c
else t=!0
if(t)throw A.h(A.ou(a,b,c))
if(b==null)return c
return b},
bL:function bL(){},
dm:function dm(){},
i0:function i0(a){this.a=a},
eR:function eR(){},
a0:function a0(){},
dl:function dl(){},
ao:function ao(){},
dg:function dg(){},
dh:function dh(){},
di:function di(){},
dj:function dj(){},
dk:function dk(){},
dn:function dn(){},
dp:function dp(){},
dq:function dq(){},
bM:function bM(){},
e_:function e_(){},
e0:function e0(){},
e1:function e1(){},
e2:function e2(){},
iE(a,b){var t=b.c
return t==null?b.c=A.e6(a,"jg",[b.x]):t},
jR(a){var t=a.w
if(t===6||t===7)return A.jR(a.x)
return t===11||t===12},
mf(a){return a.as},
W(a){return A.hZ(v.typeUniverse,a,!1)},
c5(a0,a1,a2,a3){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=a1.w
switch(a){case 5:case 1:case 2:case 3:case 4:return a1
case 6:t=a1.x
s=A.c5(a0,t,a2,a3)
if(s===t)return a1
return A.k7(a0,s,!0)
case 7:t=a1.x
s=A.c5(a0,t,a2,a3)
if(s===t)return a1
return A.k6(a0,s,!0)
case 8:r=a1.y
q=A.cA(a0,r,a2,a3)
if(q===r)return a1
return A.e6(a0,a1.x,q)
case 9:p=a1.x
o=A.c5(a0,p,a2,a3)
n=a1.y
m=A.cA(a0,n,a2,a3)
if(o===p&&m===n)return a1
return A.iH(a0,o,m)
case 10:l=a1.x
k=a1.y
j=A.cA(a0,k,a2,a3)
if(j===k)return a1
return A.k8(a0,l,j)
case 11:i=a1.x
h=A.c5(a0,i,a2,a3)
g=a1.y
f=A.oj(a0,g,a2,a3)
if(h===i&&f===g)return a1
return A.k5(a0,h,f)
case 12:e=a1.y
a3+=e.length
d=A.cA(a0,e,a2,a3)
p=a1.x
o=A.c5(a0,p,a2,a3)
if(d===e&&o===p)return a1
return A.iI(a0,o,d,!0)
case 13:c=a1.x
if(c<a3)return a1
b=a2[c-a3]
if(b==null)return a1
return b
default:throw A.h(A.ed("Attempted to substitute unexpected RTI kind "+a))}},
cA(a,b,c,d){var t,s,r,q,p=b.length,o=A.i3(p)
for(t=!1,s=0;s<p;++s){r=b[s]
q=A.c5(a,r,c,d)
if(q!==r)t=!0
o[s]=q}return t?o:b},
ok(a,b,c,d){var t,s,r,q,p,o,n=b.length,m=A.i3(n)
for(t=!1,s=0;s<n;s+=3){r=b[s]
q=b[s+1]
p=b[s+2]
o=A.c5(a,p,c,d)
if(o!==p)t=!0
m.splice(s,3,r,q,o)}return t?m:b},
oj(a,b,c,d){var t,s=b.a,r=A.cA(a,s,c,d),q=b.b,p=A.cA(a,q,c,d),o=b.c,n=A.ok(a,o,c,d)
if(r===s&&p===q&&n===o)return b
t=new A.fl()
t.a=r
t.b=p
t.c=n
return t},
m(a,b){a[v.arrayRti]=b
return a},
kt(a){var t=a.$S
if(t!=null){if(typeof t=="number")return A.oB(t)
return a.$S()}return null},
oG(a,b){var t
if(A.jR(b))if(a instanceof A.b1){t=A.kt(a)
if(t!=null)return t}return A.aG(a)},
aG(a){if(a instanceof A.N)return A.k(a)
if(Array.isArray(a))return A.ax(a)
return A.iL(J.c7(a))},
ax(a){var t=a[v.arrayRti],s=u.cO
if(t==null)return s
if(t.constructor!==s.constructor)return s
return t},
k(a){var t=a.$ti
return t!=null?t:A.iL(a)},
iL(a){var t=a.constructor,s=t.$ccache
if(s!=null)return s
return A.nW(a,t)},
nW(a,b){var t=a instanceof A.b1?Object.getPrototypeOf(Object.getPrototypeOf(a)).constructor:b,s=A.nu(v.typeUniverse,t.name)
b.$ccache=s
return s},
oB(a){var t,s=v.types,r=s[a]
if(typeof r=="string"){t=A.hZ(v.typeUniverse,r,!1)
s[a]=t
return t}return r},
oA(a){return A.c6(A.k(a))},
oi(a){var t=a instanceof A.b1?A.kt(a):null
if(t!=null)return t
if(u.dm.b(a))return J.ld(a).a
if(Array.isArray(a))return A.ax(a)
return A.aG(a)},
c6(a){var t=a.r
return t==null?a.r=new A.fq(a):t},
aH(a){return A.c6(A.hZ(v.typeUniverse,a,!1))},
nV(a){var t=this
t.b=A.oh(t)
return t.b(a)},
oh(a){var t,s,r,q,p
if(a===u.K)return A.o1
if(A.c8(a))return A.o5
t=a.w
if(t===6)return A.nS
if(t===1)return A.kn
if(t===7)return A.nX
s=A.og(a)
if(s!=null)return s
if(t===8){r=a.x
if(a.y.every(A.c8)){a.f="$i"+r
if(r==="r")return A.o_
if(a===u.m)return A.nZ
return A.o4}}else if(t===10){q=A.ot(a.x,a.y)
p=q==null?A.kn:q
return p==null?A.kg(p):p}return A.nQ},
og(a){if(a.w===8){if(a===u.q)return A.i4
if(a===u.V||a===u.n)return A.o0
if(a===u.N)return A.o3
if(a===u.y)return A.iM}return null},
nU(a){var t=this,s=A.nP
if(A.c8(t))s=A.nG
else if(t===u.K)s=A.kg
else if(A.cE(t)){s=A.nR
if(t===u.h6)s=A.nD
else if(t===u.u)s=A.kh
else if(t===u.fQ)s=A.nB
else if(t===u.cg)s=A.kf
else if(t===u.cD)s=A.nC
else if(t===u.an)s=A.nF}else if(t===u.q)s=A.o
else if(t===u.N)s=A.aL
else if(t===u.y)s=A.nA
else if(t===u.n)s=A.ke
else if(t===u.V)s=A.kd
else if(t===u.m)s=A.nE
t.a=s
return t.a(a)},
nQ(a){var t=this
if(a==null)return A.cE(t)
return A.oI(v.typeUniverse,A.oG(a,t),t)},
nS(a){if(a==null)return!0
return this.x.b(a)},
o4(a){var t,s=this
if(a==null)return A.cE(s)
t=s.f
if(a instanceof A.N)return!!a[t]
return!!J.c7(a)[t]},
o_(a){var t,s=this
if(a==null)return A.cE(s)
if(typeof a!="object")return!1
if(Array.isArray(a))return!0
t=s.f
if(a instanceof A.N)return!!a[t]
return!!J.c7(a)[t]},
nZ(a){var t=this
if(a==null)return!1
if(typeof a=="object"){if(a instanceof A.N)return!!a[t.f]
return!0}if(typeof a=="function")return!0
return!1},
km(a){if(typeof a=="object"){if(a instanceof A.N)return u.m.b(a)
return!0}if(typeof a=="function")return!0
return!1},
nP(a){var t=this
if(a==null){if(A.cE(t))return a}else if(t.b(a))return a
throw A.a_(A.kj(a,t),new Error())},
nR(a){var t=this
if(a==null||t.b(a))return a
throw A.a_(A.kj(a,t),new Error())},
kj(a,b){return new A.e4("TypeError: "+A.k0(a,A.ap(b,null)))},
k0(a,b){return A.en(a)+": type '"+A.ap(A.oi(a),null)+"' is not a subtype of type '"+b+"'"},
aw(a,b){return new A.e4("TypeError: "+A.k0(a,b))},
nX(a){var t=this
return t.x.b(a)||A.iE(v.typeUniverse,t).b(a)},
o1(a){return a!=null},
kg(a){if(a!=null)return a
throw A.a_(A.aw(a,"Object"),new Error())},
o5(a){return!0},
nG(a){return a},
kn(a){return!1},
iM(a){return!0===a||!1===a},
nA(a){if(!0===a)return!0
if(!1===a)return!1
throw A.a_(A.aw(a,"bool"),new Error())},
nB(a){if(!0===a)return!0
if(!1===a)return!1
if(a==null)return a
throw A.a_(A.aw(a,"bool?"),new Error())},
kd(a){if(typeof a=="number")return a
throw A.a_(A.aw(a,"double"),new Error())},
nC(a){if(typeof a=="number")return a
if(a==null)return a
throw A.a_(A.aw(a,"double?"),new Error())},
i4(a){return typeof a=="number"&&Math.floor(a)===a},
o(a){if(typeof a=="number"&&Math.floor(a)===a)return a
throw A.a_(A.aw(a,"int"),new Error())},
nD(a){if(typeof a=="number"&&Math.floor(a)===a)return a
if(a==null)return a
throw A.a_(A.aw(a,"int?"),new Error())},
o0(a){return typeof a=="number"},
ke(a){if(typeof a=="number")return a
throw A.a_(A.aw(a,"num"),new Error())},
kf(a){if(typeof a=="number")return a
if(a==null)return a
throw A.a_(A.aw(a,"num?"),new Error())},
o3(a){return typeof a=="string"},
aL(a){if(typeof a=="string")return a
throw A.a_(A.aw(a,"String"),new Error())},
kh(a){if(typeof a=="string")return a
if(a==null)return a
throw A.a_(A.aw(a,"String?"),new Error())},
nE(a){if(A.km(a))return a
throw A.a_(A.aw(a,"JSObject"),new Error())},
nF(a){if(a==null)return a
if(A.km(a))return a
throw A.a_(A.aw(a,"JSObject?"),new Error())},
ko(a,b){var t,s,r
for(t="",s="",r=0;r<a.length;++r,s=", ")t+=s+A.ap(a[r],b)
return t},
o8(a,b){var t,s,r,q,p,o,n=a.x,m=a.y
if(""===n)return"("+A.ko(m,b)+")"
t=m.length
s=n.split(",")
r=s.length-t
for(q="(",p="",o=0;o<t;++o,p=", "){q+=p
if(r===0)q+="{"
q+=A.ap(m[o],b)
if(r>=0)q+=" "+s[r];++r}return q+"})"},
kk(a2,a3,a4){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=", ",a1=null
if(a4!=null){t=a4.length
if(a3==null)a3=A.m([],u.s)
else a1=a3.length
s=a3.length
for(r=t;r>0;--r)B.c.R(a3,"T"+(s+r))
for(q=u.X,p="<",o="",r=0;r<t;++r,o=a0){n=a3.length
m=n-1-r
if(!(m>=0))return A.a(a3,m)
p=p+o+a3[m]
l=a4[r]
k=l.w
if(!(k===2||k===3||k===4||k===5||l===q))p+=" extends "+A.ap(l,a3)}p+=">"}else p=""
q=a2.x
j=a2.y
i=j.a
h=i.length
g=j.b
f=g.length
e=j.c
d=e.length
c=A.ap(q,a3)
for(b="",a="",r=0;r<h;++r,a=a0)b+=a+A.ap(i[r],a3)
if(f>0){b+=a+"["
for(a="",r=0;r<f;++r,a=a0)b+=a+A.ap(g[r],a3)
b+="]"}if(d>0){b+=a+"{"
for(a="",r=0;r<d;r+=3,a=a0){b+=a
if(e[r+1])b+="required "
b+=A.ap(e[r+2],a3)+" "+e[r]}b+="}"}if(a1!=null){a3.toString
a3.length=a1}return p+"("+b+") => "+c},
ap(a,b){var t,s,r,q,p,o,n,m=a.w
if(m===5)return"erased"
if(m===2)return"dynamic"
if(m===3)return"void"
if(m===1)return"Never"
if(m===4)return"any"
if(m===6){t=a.x
s=A.ap(t,b)
r=t.w
return(r===11||r===12?"("+s+")":s)+"?"}if(m===7)return"FutureOr<"+A.ap(a.x,b)+">"
if(m===8){q=A.om(a.x)
p=a.y
return p.length>0?q+("<"+A.ko(p,b)+">"):q}if(m===10)return A.o8(a,b)
if(m===11)return A.kk(a,b,null)
if(m===12)return A.kk(a.x,b,a.y)
if(m===13){o=a.x
n=b.length
o=n-1-o
if(!(o>=0&&o<n))return A.a(b,o)
return b[o]}return"?"},
om(a){var t=A.kH(a)
if(t!=null)return t
return"minified:"+a},
nv(a,b){var t=a.tR[b]
while(typeof t=="string")t=a.tR[t]
return t},
nu(a,b){var t,s,r,q,p,o=a.eT,n=o[b]
if(n==null)return A.hZ(a,b,!1)
else if(typeof n=="number"){t=n
s=A.e7(a,5,"#")
r=A.i3(t)
for(q=0;q<t;++q)r[q]=s
p=A.e6(a,b,r)
o[b]=p
return p}else return n},
ns(a,b){return A.kb(a.tR,b)},
nr(a,b){return A.kb(a.eT,b)},
hZ(a,b,c){var t,s=a.eC,r=s.get(b)
if(r!=null)return r
t=A.k9(a,null,b,!1)
s.set(b,t)
return t},
i_(a,b,c){var t,s,r=b.z
if(r==null)r=b.z=new Map()
t=r.get(c)
if(t!=null)return t
s=A.k9(a,b,c,!0)
r.set(c,s)
return s},
nt(a,b,c){var t,s,r,q=b.Q
if(q==null)q=b.Q=new Map()
t=c.as
s=q.get(t)
if(s!=null)return s
r=A.iH(a,b,c.w===9?c.y:[c])
q.set(t,r)
return r},
k9(a,b,c,d){return A.nk(A.ne(a,b,c,d))},
bd(a,b){b.a=A.nU
b.b=A.nV
return b},
e7(a,b,c){var t,s,r=a.eC.get(c)
if(r!=null)return r
t=new A.aE(null,null)
t.w=b
t.as=c
s=A.bd(a,t)
a.eC.set(c,s)
return s},
k7(a,b,c){var t,s=b.as+"?",r=a.eC.get(s)
if(r!=null)return r
t=A.np(a,b,s,c)
a.eC.set(s,t)
return t},
np(a,b,c,d){var t,s,r
if(d){t=b.w
s=!0
if(!A.c8(b))if(!(b===u.a||b===u.T))if(t!==6)s=t===7&&A.cE(b.x)
if(s)return b
else if(t===1)return u.a}r=new A.aE(null,null)
r.w=6
r.x=b
r.as=c
return A.bd(a,r)},
k6(a,b,c){var t,s=b.as+"/",r=a.eC.get(s)
if(r!=null)return r
t=A.nn(a,b,s,c)
a.eC.set(s,t)
return t},
nn(a,b,c,d){var t,s
if(d){t=b.w
if(A.c8(b)||b===u.K)return b
else if(t===1)return A.e6(a,"jg",[b])
else if(b===u.a||b===u.T)return u.eH}s=new A.aE(null,null)
s.w=7
s.x=b
s.as=c
return A.bd(a,s)},
nq(a,b){var t,s,r=""+b+"^",q=a.eC.get(r)
if(q!=null)return q
t=new A.aE(null,null)
t.w=13
t.x=b
t.as=r
s=A.bd(a,t)
a.eC.set(r,s)
return s},
e5(a){var t,s,r,q=a.length
for(t="",s="",r=0;r<q;++r,s=",")t+=s+a[r].as
return t},
nm(a){var t,s,r,q,p,o=a.length
for(t="",s="",r=0;r<o;r+=3,s=","){q=a[r]
p=a[r+1]?"!":":"
t+=s+q+p+a[r+2].as}return t},
e6(a,b,c){var t,s,r,q=b
if(c.length>0)q+="<"+A.e5(c)+">"
t=a.eC.get(q)
if(t!=null)return t
s=new A.aE(null,null)
s.w=8
s.x=b
s.y=c
if(c.length>0)s.c=c[0]
s.as=q
r=A.bd(a,s)
a.eC.set(q,r)
return r},
iH(a,b,c){var t,s,r,q,p,o
if(b.w===9){t=b.x
s=b.y.concat(c)}else{s=c
t=b}r=t.as+(";<"+A.e5(s)+">")
q=a.eC.get(r)
if(q!=null)return q
p=new A.aE(null,null)
p.w=9
p.x=t
p.y=s
p.as=r
o=A.bd(a,p)
a.eC.set(r,o)
return o},
k8(a,b,c){var t,s,r="+"+(b+"("+A.e5(c)+")"),q=a.eC.get(r)
if(q!=null)return q
t=new A.aE(null,null)
t.w=10
t.x=b
t.y=c
t.as=r
s=A.bd(a,t)
a.eC.set(r,s)
return s},
k5(a,b,c){var t,s,r,q,p,o=b.as,n=c.a,m=n.length,l=c.b,k=l.length,j=c.c,i=j.length,h="("+A.e5(n)
if(k>0){t=m>0?",":""
h+=t+"["+A.e5(l)+"]"}if(i>0){t=m>0?",":""
h+=t+"{"+A.nm(j)+"}"}s=o+(h+")")
r=a.eC.get(s)
if(r!=null)return r
q=new A.aE(null,null)
q.w=11
q.x=b
q.y=c
q.as=s
p=A.bd(a,q)
a.eC.set(s,p)
return p},
iI(a,b,c,d){var t,s=b.as+("<"+A.e5(c)+">"),r=a.eC.get(s)
if(r!=null)return r
t=A.no(a,b,c,s,d)
a.eC.set(s,t)
return t},
no(a,b,c,d,e){var t,s,r,q,p,o,n,m
if(e){t=c.length
s=A.i3(t)
for(r=0,q=0;q<t;++q){p=c[q]
if(p.w===1){s[q]=p;++r}}if(r>0){o=A.c5(a,b,s,0)
n=A.cA(a,c,s,0)
return A.iI(a,o,n,c!==n)}}m=new A.aE(null,null)
m.w=12
m.x=b
m.y=c
m.as=d
return A.bd(a,m)},
ne(a,b,c,d){return{u:a,e:b,r:c,s:[],p:0,n:d}},
nk(a){var t,s,r,q,p,o,n,m=a.r,l=a.s
for(t=m.length,s=0;s<t;){r=m.charCodeAt(s)
if(r>=48&&r<=57)s=A.ng(s+1,r,m,l)
else if((((r|32)>>>0)-97&65535)<26||r===95||r===36||r===124)s=A.k2(a,s,m,l,!1)
else if(r===46)s=A.k2(a,s,m,l,!0)
else{++s
switch(r){case 44:break
case 58:l.push(!1)
break
case 33:l.push(!0)
break
case 59:l.push(A.c4(a.u,a.e,l.pop()))
break
case 94:l.push(A.nq(a.u,l.pop()))
break
case 35:l.push(A.e7(a.u,5,"#"))
break
case 64:l.push(A.e7(a.u,2,"@"))
break
case 126:l.push(A.e7(a.u,3,"~"))
break
case 60:l.push(a.p)
a.p=l.length
break
case 62:A.ni(a,l)
break
case 38:A.nh(a,l)
break
case 63:q=a.u
l.push(A.k7(q,A.c4(q,a.e,l.pop()),a.n))
break
case 47:q=a.u
l.push(A.k6(q,A.c4(q,a.e,l.pop()),a.n))
break
case 40:l.push(-3)
l.push(a.p)
a.p=l.length
break
case 41:A.nf(a,l)
break
case 91:l.push(a.p)
a.p=l.length
break
case 93:p=l.splice(a.p)
A.k3(a.u,a.e,p)
a.p=l.pop()
l.push(p)
l.push(-1)
break
case 123:l.push(a.p)
a.p=l.length
break
case 125:p=l.splice(a.p)
A.nl(a.u,a.e,p)
a.p=l.pop()
l.push(p)
l.push(-2)
break
case 43:o=m.indexOf("(",s)
l.push(m.substring(s,o))
l.push(-4)
l.push(a.p)
a.p=l.length
s=o+1
break
default:throw"Bad character "+r}}}n=l.pop()
return A.c4(a.u,a.e,n)},
ng(a,b,c,d){var t,s,r=b-48
for(t=c.length;a<t;++a){s=c.charCodeAt(a)
if(!(s>=48&&s<=57))break
r=r*10+(s-48)}d.push(r)
return a},
k2(a,b,c,d,e){var t,s,r,q,p,o,n=b+1
for(t=c.length;n<t;++n){s=c.charCodeAt(n)
if(s===46){if(e)break
e=!0}else{if(!((((s|32)>>>0)-97&65535)<26||s===95||s===36||s===124))r=s>=48&&s<=57
else r=!0
if(!r)break}}q=c.substring(b,n)
if(e){t=a.u
p=a.e
if(p.w===9)p=p.x
o=A.nv(t,p.x)[q]
if(o==null)A.S('No "'+q+'" in "'+A.mf(p)+'"')
d.push(A.i_(t,p,o))}else d.push(q)
return n},
ni(a,b){var t,s=a.u,r=A.k1(a,b),q=b.pop()
if(typeof q=="string")b.push(A.e6(s,q,r))
else{t=A.c4(s,a.e,q)
switch(t.w){case 11:b.push(A.iI(s,t,r,a.n))
break
default:b.push(A.iH(s,t,r))
break}}},
nf(a,b){var t,s,r,q=a.u,p=b.pop(),o=null,n=null
if(typeof p=="number")switch(p){case-1:o=b.pop()
break
case-2:n=b.pop()
break
default:b.push(p)
break}else b.push(p)
t=A.k1(a,b)
p=b.pop()
switch(p){case-3:p=b.pop()
if(o==null)o=q.sEA
if(n==null)n=q.sEA
s=A.c4(q,a.e,p)
r=new A.fl()
r.a=t
r.b=o
r.c=n
b.push(A.k5(q,s,r))
return
case-4:b.push(A.k8(q,b.pop(),t))
return
default:throw A.h(A.ed("Unexpected state under `()`: "+A.B(p)))}},
nh(a,b){var t=b.pop()
if(0===t){b.push(A.e7(a.u,1,"0&"))
return}if(1===t){b.push(A.e7(a.u,4,"1&"))
return}throw A.h(A.ed("Unexpected extended operation "+A.B(t)))},
k1(a,b){var t=b.splice(a.p)
A.k3(a.u,a.e,t)
a.p=b.pop()
return t},
c4(a,b,c){if(typeof c=="string")return A.e6(a,c,a.sEA)
else if(typeof c=="number"){b.toString
return A.nj(a,b,c)}else return c},
k3(a,b,c){var t,s=c.length
for(t=0;t<s;++t)c[t]=A.c4(a,b,c[t])},
nl(a,b,c){var t,s=c.length
for(t=2;t<s;t+=3)c[t]=A.c4(a,b,c[t])},
nj(a,b,c){var t,s,r=b.w
if(r===9){if(c===0)return b.x
t=b.y
s=t.length
if(c<=s)return t[c-1]
c-=s
b=b.x
r=b.w}else if(c===0)return b
if(r!==8)throw A.h(A.ed("Indexed base must be an interface type"))
t=b.y
if(c<=t.length)return t[c-1]
throw A.h(A.ed("Bad index "+c+" for "+b.B(0)))},
oI(a,b,c){var t,s=b.d
if(s==null)s=b.d=new Map()
t=s.get(c)
if(t==null){t=A.Y(a,b,null,c,null)
s.set(c,t)}return t},
Y(a,b,c,d,e){var t,s,r,q,p,o,n,m,l,k,j
if(b===d)return!0
if(A.c8(d))return!0
t=b.w
if(t===4)return!0
if(A.c8(b))return!1
if(b.w===1)return!0
s=t===13
if(s)if(A.Y(a,c[b.x],c,d,e))return!0
r=d.w
q=u.a
if(b===q||b===u.T){if(r===7)return A.Y(a,b,c,d.x,e)
return d===q||d===u.T||r===6}if(d===u.K){if(t===7)return A.Y(a,b.x,c,d,e)
return t!==6}if(t===7){if(!A.Y(a,b.x,c,d,e))return!1
return A.Y(a,A.iE(a,b),c,d,e)}if(t===6)return A.Y(a,q,c,d,e)&&A.Y(a,b.x,c,d,e)
if(r===7){if(A.Y(a,b,c,d.x,e))return!0
return A.Y(a,b,c,A.iE(a,d),e)}if(r===6)return A.Y(a,b,c,q,e)||A.Y(a,b,c,d.x,e)
if(s)return!1
q=t!==11
if((!q||t===12)&&d===u.Z)return!0
p=t===10
if(p&&d===u.gT)return!0
if(r===12){if(b===u.O)return!0
if(t!==12)return!1
o=b.y
n=d.y
m=o.length
if(m!==n.length)return!1
c=c==null?o:o.concat(c)
e=e==null?n:n.concat(e)
for(l=0;l<m;++l){k=o[l]
j=n[l]
if(!A.Y(a,k,c,j,e)||!A.Y(a,j,e,k,c))return!1}return A.kl(a,b.x,c,d.x,e)}if(r===11){if(b===u.O)return!0
if(q)return!1
return A.kl(a,b,c,d,e)}if(t===8){if(r!==8)return!1
return A.nY(a,b,c,d,e)}if(p&&r===10)return A.o2(a,b,c,d,e)
return!1},
kl(a2,a3,a4,a5,a6){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1
if(!A.Y(a2,a3.x,a4,a5.x,a6))return!1
t=a3.y
s=a5.y
r=t.a
q=s.a
p=r.length
o=q.length
if(p>o)return!1
n=o-p
m=t.b
l=s.b
k=m.length
j=l.length
if(p+k<o+j)return!1
for(i=0;i<p;++i){h=r[i]
if(!A.Y(a2,q[i],a6,h,a4))return!1}for(i=0;i<n;++i){h=m[i]
if(!A.Y(a2,q[p+i],a6,h,a4))return!1}for(i=0;i<j;++i){h=m[n+i]
if(!A.Y(a2,l[i],a6,h,a4))return!1}g=t.c
f=s.c
e=g.length
d=f.length
for(c=0,b=0;b<d;b+=3){a=f[b]
for(;;){if(c>=e)return!1
a0=g[c]
c+=3
if(a<a0)return!1
a1=g[c-2]
if(a0<a){if(a1)return!1
continue}h=f[b+1]
if(a1&&!h)return!1
h=g[c-1]
if(!A.Y(a2,f[b+2],a6,h,a4))return!1
break}}while(c<e){if(g[c+1])return!1
c+=3}return!0},
nY(a,b,c,d,e){var t,s,r,q,p,o=b.x,n=d.x
while(o!==n){t=a.tR[o]
if(t==null)return!1
if(typeof t=="string"){o=t
continue}s=t[n]
if(s==null)return!1
r=s.length
q=r>0?new Array(r):v.typeUniverse.sEA
for(p=0;p<r;++p)q[p]=A.i_(a,b,s[p])
return A.kc(a,q,null,c,d.y,e)}return A.kc(a,b.y,null,c,d.y,e)},
kc(a,b,c,d,e,f){var t,s=b.length
for(t=0;t<s;++t)if(!A.Y(a,b[t],d,e[t],f))return!1
return!0},
o2(a,b,c,d,e){var t,s=b.y,r=d.y,q=s.length
if(q!==r.length)return!1
if(b.x!==d.x)return!1
for(t=0;t<q;++t)if(!A.Y(a,s[t],c,r[t],e))return!1
return!0},
cE(a){var t=a.w,s=!0
if(!(a===u.a||a===u.T))if(!A.c8(a))if(t!==6)s=t===7&&A.cE(a.x)
return s},
c8(a){var t=a.w
return t===2||t===3||t===4||t===5||a===u.X},
kb(a,b){var t,s,r=Object.keys(b),q=r.length
for(t=0;t<q;++t){s=r[t]
a[s]=b[s]}},
i3(a){return a>0?new Array(a):v.typeUniverse.sEA},
aE:function aE(a,b){var _=this
_.a=a
_.b=b
_.r=_.f=_.d=_.c=null
_.w=0
_.as=_.Q=_.z=_.y=_.x=null},
fl:function fl(){this.c=this.b=this.a=null},
fq:function fq(a){this.a=a},
fj:function fj(){},
e4:function e4(a){this.a=a},
lP(a,b){return new A.aA(a.p("@<0>").c8(b).p("aA<1,2>"))},
iB(a,b,c){return b.p("@<0>").c8(c).p("iA<1,2>").a(A.kw(a,new A.aA(b.p("@<0>").c8(c).p("aA<1,2>"))))},
K(a,b){return new A.aA(a.p("@<0>").c8(b).p("aA<1,2>"))},
jB(a){return new A.dX(a.p("dX<0>"))},
iG(){var t=Object.create(null)
t["<non-identifier-key>"]=t
delete t["<non-identifier-key>"]
return t},
eQ(a,b,c){var t=A.lP(b,c)
a.bl(0,new A.h9(t,b,c))
return t},
iC(a){var t,s
if(A.iQ(a))return"{...}"
t=new A.c0("")
try{s={}
B.c.R($.aq,a)
t.a+="{"
s.a=!0
a.bl(0,new A.ha(s,t))
t.a+="}"}finally{if(0>=$.aq.length)return A.a($.aq,-1)
$.aq.pop()}s=t.a
return s.charCodeAt(0)==0?s:s},
lQ(a){return 8},
lR(a){var t
a=(a<<1>>>0)-1
for(;;a=t){t=(a&a-1)>>>0
if(t===0)return a}},
dX:function dX(a){var _=this
_.a=0
_.f=_.e=_.d=_.c=_.b=null
_.r=0
_.$ti=a},
fn:function fn(a){this.a=a
this.b=null},
dY:function dY(a,b,c){var _=this
_.a=a
_.b=b
_.d=_.c=null
_.$ti=c},
h9:function h9(a,b,c){this.a=a
this.b=b
this.c=c},
D:function D(){},
an:function an(){},
ha:function ha(a,b){this.a=a
this.b=b},
df:function df(a,b){var _=this
_.a=a
_.d=_.c=_.b=0
_.$ti=b},
dZ:function dZ(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=null
_.$ti=e},
bb:function bb(){},
e3:function e3(){},
nx(a,b,c){var t,s,r,q,p=c-b
if(p<=4096)t=$.l1()
else t=new Uint8Array(p)
for(s=0;s<p;++s){r=b+s
if(!(r<a.length))return A.a(a,r)
q=a[r]
if((q&255)!==q)q=255
t[s]=q}return t},
nw(a,b,c,d){var t=a?$.l0():$.l_()
if(t==null)return null
if(0===c&&d===b.length)return A.ka(t,b)
return A.ka(t,b.subarray(c,d))},
ka(a,b){var t,s
try{t=a.decode(b)
return t}catch(s){}return null},
na(a,b,c,d,e,f,g,h){var t,s,r,q,p,o,n,m,l,k,j=h>>>2,i=3-(h&3)
for(t=b.length,s=a.length,r=f.$flags|0,q=c,p=0;q<d;++q){if(!(q<t))return A.a(b,q)
o=b[q]
p|=o
j=(j<<8|o)&16777215;--i
if(i===0){n=g+1
m=j>>>18&63
if(!(m<s))return A.a(a,m)
r&2&&A.b(f)
l=f.length
if(!(g<l))return A.a(f,g)
f[g]=a.charCodeAt(m)
g=n+1
m=j>>>12&63
if(!(m<s))return A.a(a,m)
if(!(n<l))return A.a(f,n)
f[n]=a.charCodeAt(m)
n=g+1
m=j>>>6&63
if(!(m<s))return A.a(a,m)
if(!(g<l))return A.a(f,g)
f[g]=a.charCodeAt(m)
g=n+1
m=j&63
if(!(m<s))return A.a(a,m)
if(!(n<l))return A.a(f,n)
f[n]=a.charCodeAt(m)
j=0
i=3}}if(p>=0&&p<=255){if(i<3){n=g+1
k=n+1
if(3-i===1){t=j>>>2&63
if(!(t<s))return A.a(a,t)
r&2&&A.b(f)
r=f.length
if(!(g<r))return A.a(f,g)
f[g]=a.charCodeAt(t)
t=j<<4&63
if(!(t<s))return A.a(a,t)
if(!(n<r))return A.a(f,n)
f[n]=a.charCodeAt(t)
g=k+1
if(!(k<r))return A.a(f,k)
f[k]=61
if(!(g<r))return A.a(f,g)
f[g]=61}else{t=j>>>10&63
if(!(t<s))return A.a(a,t)
r&2&&A.b(f)
r=f.length
if(!(g<r))return A.a(f,g)
f[g]=a.charCodeAt(t)
t=j>>>4&63
if(!(t<s))return A.a(a,t)
if(!(n<r))return A.a(f,n)
f[n]=a.charCodeAt(t)
g=k+1
t=j<<2&63
if(!(t<s))return A.a(a,t)
if(!(k<r))return A.a(f,k)
f[k]=a.charCodeAt(t)
if(!(g<r))return A.a(f,g)
f[g]=61}return 0}return(j<<2|3-i)>>>0}for(q=c;q<d;){if(!(q<t))return A.a(b,q)
o=b[q]
if(o>255)break;++q}if(!(q<t))return A.a(b,q)
throw A.h(A.lh(b,"Not a byte value at index "+q+": 0x"+B.a.d5(b[q],16),null))},
n9(a,b,c,d,e,a0){var t,s,r,q,p,o,n,m,l,k,j="Invalid encoding before padding",i="Invalid character",h=B.a.j(a0,2),g=a0&3,f=$.kY()
for(t=a.length,s=f.length,r=d.$flags|0,q=b,p=0;q<c;++q){if(!(q<t))return A.a(a,q)
o=a.charCodeAt(q)
p|=o
n=o&127
if(!(n<s))return A.a(f,n)
m=f[n]
if(m>=0){h=(h<<6|m)&16777215
g=g+1&3
if(g===0){l=e+1
r&2&&A.b(d)
n=d.length
if(!(e<n))return A.a(d,e)
d[e]=h>>>16&255
e=l+1
if(!(l<n))return A.a(d,l)
d[l]=h>>>8&255
l=e+1
if(!(e<n))return A.a(d,e)
d[e]=h&255
e=l
h=0}continue}else if(m===-1&&g>1){if(p>127)break
if(g===3){if((h&3)!==0)throw A.h(A.b3(j,a,q))
l=e+1
r&2&&A.b(d)
t=d.length
if(!(e<t))return A.a(d,e)
d[e]=h>>>10
if(!(l<t))return A.a(d,l)
d[l]=h>>>2}else{if((h&15)!==0)throw A.h(A.b3(j,a,q))
r&2&&A.b(d)
if(!(e<d.length))return A.a(d,e)
d[e]=h>>>4}k=(3-g)*3
if(o===37)k+=2
return A.k_(a,q+1,c,-k-1)}throw A.h(A.b3(i,a,q))}if(p>=0&&p<=127)return(h<<2|g)>>>0
for(q=b;q<c;++q){if(!(q<t))return A.a(a,q)
if(a.charCodeAt(q)>127)break}throw A.h(A.b3(i,a,q))},
n7(a,b,c,d){var t=A.n8(a,b,c),s=(d&3)+(t-b),r=B.a.j(s,2)*3,q=s&3
if(q!==0&&t<c)r+=q-1
if(r>0)return new Uint8Array(r)
return $.kX()},
n8(a,b,c){var t,s=a.length,r=c,q=r,p=0
for(;;){if(!(q>b&&p<2))break
A:{--q
if(!(q>=0&&q<s))return A.a(a,q)
t=a.charCodeAt(q)
if(t===61){++p
r=q
break A}if((t|32)===100){if(q===b)break;--q
if(!(q>=0&&q<s))return A.a(a,q)
t=a.charCodeAt(q)}if(t===51){if(q===b)break;--q
if(!(q>=0&&q<s))return A.a(a,q)
t=a.charCodeAt(q)}if(t===37){++p
r=q
break A}break}}return r},
k_(a,b,c,d){var t,s,r
if(b===c)return d
t=-d-1
for(s=a.length;t>0;){if(!(b<s))return A.a(a,b)
r=a.charCodeAt(b)
if(t===3){if(r===61){t-=3;++b
break}if(r===37){--t;++b
if(b===c)break
if(!(b<s))return A.a(a,b)
r=a.charCodeAt(b)}else break}if((t>3?t-3:t)===2){if(r!==51)break;++b;--t
if(b===c)break
if(!(b<s))return A.a(a,b)
r=a.charCodeAt(b)}if((r|32)!==100)break;++b;--t
if(b===c)break}if(b!==c)throw A.h(A.b3("Invalid padding character",a,b))
return-t-1},
jz(a,b,c){return new A.de(a,b)},
nM(a){return a.iy()},
nc(a,b){return new A.hU(a,[],A.or())},
nd(a,b,c){var t,s=new A.c0(""),r=A.nc(s,b)
r.cs(a)
t=s.a
return t.charCodeAt(0)==0?t:t},
ny(a){switch(a){case 65:return"Missing extension byte"
case 67:return"Unexpected extension byte"
case 69:return"Invalid UTF-8 byte"
case 71:return"Overlong encoding"
case 73:return"Out of unicode range"
case 75:return"Encoded surrogate"
case 77:return"Unfinished UTF-8 octet sequence"
default:return""}},
i2:function i2(){},
i1:function i1(){},
hY:function hY(){},
cK:function cK(){},
fA:function fA(){},
hO:function hO(a){this.a=0
this.b=a},
fz:function fz(){},
hN:function hN(){this.a=0},
aj:function aj(){},
el:function el(){},
em:function em(){},
de:function de(a,b){this.a=a
this.b=b},
eO:function eO(a,b){this.a=a
this.b=b},
eN:function eN(){},
h5:function h5(a){this.b=a},
hV:function hV(){},
hW:function hW(a,b){this.a=a
this.b=b},
hU:function hU(a,b,c){this.c=a
this.a=b
this.b=c},
eP:function eP(){},
h6:function h6(a){this.a=a},
fc:function fc(){},
fd:function fd(a){this.a=a},
fr:function fr(a){this.a=a
this.b=16
this.c=0},
aB(a,b,c,d){var t,s=c?J.fV(a,d):J.lI(a,d)
if(a!==0&&b!=null)for(t=0;t<s.length;++t)s[t]=b
return s},
jC(a,b){var t,s,r=A.m([],b.p("u<0>"))
for(t=a.length,s=0;s<a.length;a.length===t||(0,A.a1)(a),++s)B.c.R(r,b.a(a[s]))
return r},
p(a,b){var t,s
if(Array.isArray(a))return A.m(a.slice(0),b.p("u<0>"))
t=A.m([],b.p("u<0>"))
for(s=J.io(a);s.H();)B.c.R(t,s.gV())
return t},
lS(a,b,c){var t,s=J.fV(a,c)
for(t=0;t<a;++t)B.c.i(s,t,b.$1(t))
return s},
cu(a,b,c){var t,s,r,q,p
A.c_(b,"start")
t=c==null
s=!t
if(s){r=c-b
if(r<0)throw A.h(A.aa(c,b,null,"end",null))
if(r===0)return""}if(Array.isArray(a)){q=a
p=q.length
if(t)c=p
return A.jQ(b>0||c<p?q.slice(b,c):q)}if(u.bm.b(a))return A.mi(a,b,c)
if(s)a=J.lg(a,c)
if(b>0)a=J.le(a,b)
t=A.p(a,u.q)
return A.jQ(t)},
mi(a,b,c){var t=a.length
if(b>=t)return""
return A.mb(a,b,c==null||c>t?t:c)},
jS(a,b,c){var t=J.io(b)
if(!t.H())return a
if(c.length===0){do a+=A.B(t.gV())
while(t.H())}else{a+=A.B(t.gV())
while(t.H())a=a+c+A.B(t.gV())}return a},
en(a){if(typeof a=="number"||A.iM(a)||a==null)return J.eb(a)
if(typeof a=="string")return JSON.stringify(a)
return A.m9(a)},
ed(a){return new A.ec(a)},
ca(a){return new A.aI(!1,null,null,a)},
lh(a,b,c){return new A.aI(!0,a,b,c)},
me(a){var t=null
return new A.aQ(t,t,!1,t,t,a)},
aa(a,b,c,d,e){return new A.aQ(b,c,!0,a,d,"Invalid value")},
aD(a,b,c){if(0>a||a>c)throw A.h(A.aa(a,0,c,"start",null))
if(b!=null){if(a>b||b>c)throw A.h(A.aa(b,a,c,"end",null))
return b}return c},
c_(a,b){if(a<0)throw A.h(A.aa(a,0,null,b,null))
return a},
fS(a,b,c,d,e){return new A.ey(b,!0,a,e,"Index out of range")},
aU(a){return new A.dM(a)},
jW(a){return new A.fa(a)},
mg(a){return new A.ct(a)},
b2(a){return new A.ej(a)},
b3(a,b,c){return new A.ac(a,b,c)},
lH(a,b,c){var t,s
if(A.iQ(a)){if(b==="("&&c===")")return"(...)"
return b+"..."+c}t=A.m([],u.s)
B.c.R($.aq,a)
try{A.o6(a,t)}finally{if(0>=$.aq.length)return A.a($.aq,-1)
$.aq.pop()}s=A.jS(b,u.hf.a(t),", ")+c
return s.charCodeAt(0)==0?s:s},
fU(a,b,c){var t,s
if(A.iQ(a))return b+"..."+c
t=new A.c0(b)
B.c.R($.aq,a)
try{s=t
s.a=A.jS(s.a,a,", ")}finally{if(0>=$.aq.length)return A.a($.aq,-1)
$.aq.pop()}t.a+=c
s=t.a
return s.charCodeAt(0)==0?s:s},
o6(a,b){var t,s,r,q,p,o,n,m=a.gI(a),l=0,k=0
for(;;){if(!(l<80||k<3))break
if(!m.H())return
t=A.B(m.gV())
B.c.R(b,t)
l+=t.length+2;++k}if(!m.H()){if(k<=5)return
if(0>=b.length)return A.a(b,-1)
s=b.pop()
if(0>=b.length)return A.a(b,-1)
r=b.pop()}else{q=m.gV();++k
if(!m.H()){if(k<=4){B.c.R(b,A.B(q))
return}s=A.B(q)
if(0>=b.length)return A.a(b,-1)
r=b.pop()
l+=s.length+2}else{p=m.gV();++k
for(;m.H();q=p,p=o){o=m.gV();++k
if(k>100){for(;;){if(!(l>75&&k>3))break
if(0>=b.length)return A.a(b,-1)
l-=b.pop().length+2;--k}B.c.R(b,"...")
return}}r=A.B(q)
s=A.B(p)
l+=s.length+r.length+4}}if(k>b.length+2){l+=5
n="..."}else n=null
for(;;){if(!(l>80&&b.length>3))break
if(0>=b.length)return A.a(b,-1)
l-=b.pop().length+2
if(n==null){l+=5
n="..."}}if(n!=null)B.c.R(b,n)
B.c.R(b,r)
B.c.R(b,s)},
m6(a,b,c,d){var t
if(B.Q===c){t=B.a.gD(a)
b=B.a.gD(b)
return A.hn(A.aR(A.aR($.fw(),t),b))}if(B.Q===d){t=B.a.gD(a)
b=B.a.gD(b)
c=J.bg(c)
return A.hn(A.aR(A.aR(A.aR($.fw(),t),b),c))}t=B.a.gD(a)
b=B.a.gD(b)
c=J.bg(c)
d=J.bg(d)
d=A.hn(A.aR(A.aR(A.aR(A.aR($.fw(),t),b),c),d))
return d},
j(a){var t,s,r=$.fw()
for(t=a.length,s=0;s<a.length;a.length===t||(0,A.a1)(a),++s)r=A.aR(r,J.bg(a[s]))
return A.hn(r)},
hR:function hR(){},
L:function L(){},
ec:function ec(a){this.a=a},
dJ:function dJ(){},
aI:function aI(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
aQ:function aQ(a,b,c,d,e,f){var _=this
_.e=a
_.f=b
_.a=c
_.b=d
_.c=e
_.d=f},
ey:function ey(a,b,c,d,e){var _=this
_.f=a
_.a=b
_.b=c
_.c=d
_.d=e},
dM:function dM(a){this.a=a},
fa:function fa(a){this.a=a},
ct:function ct(a){this.a=a},
ej:function ej(a){this.a=a},
eS:function eS(){},
dG:function dG(){},
ac:function ac(a,b,c){this.a=a
this.b=b
this.c=c},
d:function d(){},
dr:function dr(){},
N:function N(){},
c0:function c0(a){this.a=a},
ep:function ep(a,b){this.a=a
this.$ti=b},
is(a,b){var t=new A.fL()
t.eM(a,b)
return t},
fL:function fL(){this.a=$
this.b=0
this.c=2147483647},
d7:function d7(a,b){this.a=a
this.b=b},
d6:function d6(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=null
_.r=_.f=_.e=0
_.w=d
_.x=null
_.y=0},
cz:function cz(a,b){this.a=a
this.b=b},
fT:function fT(a,b){var _=this
_.a=a
_.b=null
_.c=b
_.f=!1
_.w=_.r=0},
ai(a){return new A.cI(a,null,null)},
ip(a){return new A.fy(a,null,null)},
cI:function cI(a,b,c){this.a=a
this.b=b
this.c=c},
fy:function fy(a,b,c){this.a=a
this.b=b
this.c=c},
ef:function ef(a,b){this.a=a
this.b=b},
js(a){return new A.bE(new A.fi(a,0,new Uint8Array(65536)),0,null,B.P)},
jt(a,b,c){return new A.bE(a.b,a.c+b,c,a.a)},
bE:function bE(a,b,c,d){var _=this
_.b=a
_.c=b
_.d=c
_.e=0
_.a=d},
fi:function fi(a,b,c){var _=this
_.b=a
_.c=b
_.d=c
_.r=_.f=_.e=0
_.w=!1},
ju(a,b,c,d){var t=new A.cm(b)
t.dg(a,b,c,d)
return t},
cm:function cm(a){var _=this
_.b=null
_.c=0
_.d=$
_.a=a},
bF:function bF(){},
hd:function hd(a){this.b=0
this.c=a},
dt:function dt(){},
fC:function fC(a,b){this.a=a
this.b=b},
I:function I(a){this.a=-1
this.b=a},
bh:function bh(a){this.a=a},
ls(a,b,c,d){var t=new Float32Array(4)
t[0]=a
t[1]=b
t[2]=c
t[3]=d
return new A.bi(t)},
bi:function bi(a){this.a=a},
bj:function bj(a){this.a=a},
bk:function bk(a){this.a=a},
bl:function bl(a){this.a=a},
bm:function bm(a){this.a=a},
bn:function bn(a,b){this.a=a
this.b=b},
bo:function bo(a){this.a=a},
bp:function bp(a,b){this.a=a
this.b=b},
bq:function bq(a){this.a=a},
br:function br(a,b){this.a=a
this.b=b},
jc(a,b,c){var t=new A.cL(new Uint8Array(3))
t.eK(a,b,c)
return t},
lt(a,b,c,d){var t=new A.cM(new Uint8Array(4))
t.eL(a,b,c,d)
return t},
bs:function bs(a){this.a=a},
cL:function cL(a){this.a=a},
cM:function cM(a){this.a=a},
cN:function cN(a){this.a=a},
ek:function ek(a){this.a=a},
cC(a,b,c){var t
if(b===c)return a
switch(b.a){case 0:if(a===0)t=0
else{t=B.bh.k(0,c)
t.toString}return t
case 1:switch(c.a){case 0:return a===0?0:1
case 1:return a
case 2:return a*5
case 3:return a*75
case 4:return a*21845
case 5:return a*1431655765
case 6:return a*42
case 7:return a*10922
case 8:return a*715827882
case 9:case 10:case 11:return a/3}break
case 2:switch(c.a){case 0:return a===0?0:1
case 1:return B.a.j(A.o(a),1)
case 2:return a
case 3:return a*17
case 4:return a*4369
case 5:return a*286331153
case 6:return a*8
case 7:return a*2184
case 8:return a*143165576
case 9:case 10:case 11:return a/3}break
case 3:switch(c.a){case 0:return a===0?0:1
case 1:return B.a.j(A.o(a),6)
case 2:return B.a.j(A.o(a),4)
case 3:return a
case 4:return a*257
case 5:return a*16843009
case 6:return B.a.j(A.o(a),1)
case 7:return a*128
case 8:return a*8421504
case 9:case 10:case 11:return a/255}break
case 4:switch(c.a){case 0:return a===0?0:1
case 1:return B.a.j(A.o(a),14)
case 2:return B.a.j(A.o(a),12)
case 3:return B.a.j(A.o(a),8)
case 4:return a
case 5:return A.o(a)<<8>>>0
case 6:return B.a.j(A.o(a),9)
case 7:return B.a.j(A.o(a),1)
case 8:return a*524296
case 9:case 10:case 11:return a/65535}break
case 5:switch(c.a){case 0:return a===0?0:1
case 1:return B.a.j(A.o(a),30)
case 2:return B.a.j(A.o(a),28)
case 3:return B.a.j(A.o(a),24)
case 4:return B.a.j(A.o(a),16)
case 5:return a
case 6:return B.a.j(A.o(a),25)
case 7:return B.a.j(A.o(a),17)
case 8:return B.a.j(A.o(a),1)
case 9:case 10:case 11:return a/4294967295}break
case 6:switch(c.a){case 0:return a===0?0:1
case 1:return a<=0?0:B.a.j(A.o(a),5)
case 2:return a<=0?0:B.a.j(A.o(a),3)
case 3:return a<=0?0:A.o(a)<<1>>>0
case 4:return a<=0?0:A.o(a)*516
case 5:return a<=0?0:A.o(a)*33818640
case 6:return a
case 7:return a*258
case 8:return a*16909320
case 9:case 10:case 11:return a/127}break
case 7:switch(c.a){case 0:return a===0?0:1
case 1:return a<=0?0:B.a.j(A.o(a),15)
case 2:return a<=0?0:B.a.j(A.o(a),11)
case 3:return a<=0?0:B.a.j(A.o(a),7)
case 4:return a<=0?0:A.o(a)<<1>>>0
case 5:return a<=0?0:A.o(a)*131076
case 6:return B.a.j(A.o(a),8)
case 7:return a
case 8:return A.o(a)*65538
case 9:case 10:case 11:return a/32767}break
case 8:switch(c.a){case 0:return a===0?0:1
case 1:return a<=0?0:B.a.j(A.o(a),29)
case 2:return a<=0?0:B.a.j(A.o(a),27)
case 3:return a<=0?0:B.a.j(A.o(a),23)
case 4:return a<=0?0:B.a.j(A.o(a),16)
case 5:return a<=0?0:A.o(a)<<1>>>0
case 6:return B.a.j(A.o(a),24)
case 7:return B.a.j(A.o(a),16)
case 8:return a
case 9:case 10:case 11:return a/2147483647}break
case 9:case 10:case 11:switch(c.a){case 0:return a===0?0:1
case 1:return B.b.h(B.b.G(a,0,1)*3)
case 2:return B.b.h(B.b.G(a,0,1)*15)
case 3:return B.b.h(B.b.G(a,0,1)*255)
case 4:return B.b.h(B.b.G(a,0,1)*65535)
case 5:return B.b.h(B.b.G(a,0,1)*4294967295)
case 6:return B.b.h(a<0?B.b.G(a,-1,1)*128:B.b.G(a,-1,1)*127)
case 7:return B.b.h(a<0?B.b.G(a,-1,1)*32768:B.b.G(a,-1,1)*32767)
case 8:return B.b.h(a<0?B.b.G(a,-1,1)*2147483648:B.b.G(a,-1,1)*2147483647)
case 9:case 10:case 11:return a}break}},
a9:function a9(a,b){this.a=a
this.b=b},
ee:function ee(a,b){this.a=a
this.b=b},
cT(a){var t,s=new A.bt(A.K(u.N,u.P))
s.eN(a)
t=a.b
if(t!=null)s.b=new Uint8Array(A.v(t))
return s},
je(a){var t=new A.bt(A.K(u.N,u.P))
t.bo(a)
return t},
bt:function bt(a){this.b=null
this.c=0
this.a=a},
fk:function fk(a,b){this.a=a
this.b=b},
f(a,b,c){return new A.eo(a,b)},
eo:function eo(a,b){this.a=a
this.b=b},
as:function as(a){this.a=a},
fN:function fN(a){this.a=a},
ji(a){var t=new A.ak(A.K(u.q,u.r),new A.as(A.K(u.N,u.P)))
t.hK(a)
return t},
ak:function ak(a,b){this.a=a
this.b=b},
fO:function fO(a){this.a=a},
fP:function fP(a){this.a=a},
jp(a,b){var t=new A.bC(new Uint16Array(b))
t.eS(a,b)
return t},
it(a){var t=new Uint32Array(1)
t[0]=a
return new A.az(t)},
jk(a,b){var t=new A.az(new Uint32Array(b))
t.eP(a,b)
return t},
jl(a,b){var t,s=J.bH(b,u.i)
for(t=0;t<b;++t)s[t]=new A.cs(a.A(),a.A())
return new A.by(s)},
jo(a,b){var t=new A.bB(new Int16Array(b))
t.eR(a,b)
return t},
jm(a,b){var t=new A.bz(new Int32Array(b))
t.eQ(a,b)
return t},
jn(a,b){var t,s,r,q,p=J.bH(b,u.i)
for(t=0;t<b;++t){s=a.A()
r=$.cG()
r.$flags&2&&A.b(r)
r[0]=s
s=$.il()
if(0>=s.length)return A.a(s,0)
q=s[0]
r[0]=a.A()
p[t]=new A.cs(q,s[0])}return new A.bA(p)},
jq(a,b){var t=new A.cg(new Float32Array(b))
t.eT(a,b)
return t},
jj(a,b){var t=new A.ce(new Float64Array(b))
t.eO(a,b)
return t},
a2:function a2(a,b){this.a=a
this.b=b},
U:function U(){},
aM:function aM(a){this.a=a},
bx:function bx(a){this.a=a},
bC:function bC(a){this.a=a},
az:function az(a){this.a=a},
by:function by(a){this.a=a},
b6:function b6(a){this.a=a},
bB:function bB(a){this.a=a},
bz:function bz(a){this.a=a},
bA:function bA(a){this.a=a},
cg:function cg(a){this.a=a},
ce:function ce(a){this.a=a},
ch:function ch(a){this.a=a},
cf:function cf(a){this.a=a},
li(a,b){return new A.fB(a,b==null?268435456:b)},
fB:function fB(a,b){var _=this
_.a=$
_.b=null
_.c=a
_.d=b},
fD:function fD(){},
fE:function fE(){},
fF:function fF(a){this.a=null
this.b=a},
lz(a){var t=new Uint8Array(a*3)
return new A.fJ(A.lA(a),a,null,new A.b9(t,a,3))},
lA(a){var t
for(t=1;t<=8;++t)if(B.a.O(1,t)>=a)return t
return 0},
fJ:function fJ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
eq:function eq(a){var _=this
_.b=_.a=0
_.e=null
_.r=a},
fK:function fK(a){var _=this
_.a=null
_.b=a
_.f=_.e=_.d=_.c=0
_.x=_.r=null
_.z=_.y=$
_.Q=null
_.as=0
_.at=null
_.ch=_.ay=_.ax=0
_.CW=null
_.fr=_.dy=_.dx=_.db=_.cy=_.cx=0},
lC(a){var t,s,r,q
if(a.M()!==0)return null
t=a.M()
if(t>=3)return null
if(B.c0[t]===B.ao)return null
s=a.M()
r=J.bH(s,u.gx)
for(q=0;q<s;++q){J.e(a.a,a.d++)
J.e(a.a,a.d++)
J.e(a.a,a.d++);++a.d
a.M()
a.M()
r[q]=new A.ew(a.A(),a.A())}return new A.ev(s,r)},
cd:function cd(a,b){this.a=a
this.b=b},
ev:function ev(a,b){this.d=a
this.e=b},
ew:function ew(a,b){this.d=a
this.e=b},
fM:function fM(a){this.b=this.a=null
this.c=a},
jd(a,b,c,d,e){var t,s
if(a===b)t=0
else t=a===1&&b===4?2:1
if(c===d)s=0
else s=c===1&&d===4?2:1
return new A.ei(e,t,s)},
ei:function ei(a,b,c){this.e=a
this.f=b
this.r=c},
kA(a){var t=$.l7(),s=t.a,r=s.get(a)
if(r==null){r=A.nH(a)
t.$ti.p("1?").a(r)
s.set(a,r)
t=r}else t=r
return t},
nH(a){var t,s,r,q,p,o=new Uint16Array(512)
for(t=0;t<512;++t)for(s=a,r=1;r<=9;++r){q=s[B.a.aj(t,9-r)&1]
if(q instanceof A.cc){p=q.a
if(!(t<512))return A.a(o,t)
o[t]=(r<<8|p)>>>0
break}if(!(q instanceof A.bw))break
s=q.a}return o},
b4:function b4(){},
bw:function bw(a){this.a=a},
cc:function cc(a){this.a=a},
px(a,b){var t,s,r,q=b.length,p=B.a.a1(q+65519-1,65519)
if(p>255)throw A.h(A.x("ICC profile is too large for a JPEG"))
for(t=0;t<p;){s=t*65519
r=Math.min(s+65519,q)
a.v(255)
a.v(226)
a.an(16+r-s)
a.aZ(B.b9);++t
a.v(t)
a.v(p)
a.aZ(A.jV(b,s,r))}},
h2:function h2(a){this.a=a
this.b=0
this.c=!0},
jy(a){var t,s=a.f.e
s.toString
t=a.b
t=new A.h3(a,B.a.ai(s+t-1,t),a.gcv())
t.eW(a)
return t},
ky(a){var t,s=A.jy(a)
s.ey(0,a.gcv())
t=s.d
t===$&&A.c()
return t},
h3:function h3(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.w=_.r=_.f=_.e=_.d=$},
fX:function fX(){this.d=null},
b7:function b7(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.x=_.w=_.r=_.f=_.e=$
_.y=!1
_.z=0
_.ay=_.ax=_.at=_.as=_.Q=$},
fZ(){var t,s,r,q,p=A.aB(4,null,!1,u.bC),o=A.m([],u.f8),n=u.eA,m=J.fV(0,n)
n=J.fV(0,n)
t=A.m([],u.eB)
s=A.m([],u.cJ)
r=new Uint8Array(64)
q=new Int32Array(64)
return new A.eH(new A.bt(A.K(u.N,u.P)),p,o,m,n,t,new A.h2(A.K(u.q,u.p)),s,r,q,new Int16Array(0))},
lL(a,b,c,d,e){var t,s,r,q,p,o,n,m,l,k,j,i,h,g=B.a.ai(8,b),f=g*g
for(t=f>>>1,s=c.length,r=0;r<b;++r){q=d+r
if(!(q<s))return A.a(c,q)
q=c[q]
q.toString
for(p=q.$flags|0,o=r*g,n=0;n<b;++n){for(m=n*g,l=0,k=0;k<g;++k){j=(o+k)*8+m
for(i=0;i<g;++i){h=j+i
if(!(h<64))return A.a(a,h)
l+=a[h]}}m=e+n
h=B.a.ai(l+t,f)
p&2&&A.b(q)
if(!(m<q.length))return A.a(q,m)
q[m]=h}}},
eH:function eH(a,b,c,d,e,f,g,h,i,j,k){var _=this
_.a=0
_.b=1
_.d=_.c=$
_.x=_.r=_.f=_.e=null
_.y=a
_.z=b
_.Q=c
_.as=d
_.at=e
_.ax=f
_.ay=!1
_.ch=0
_.cx=_.CW=!1
_.cy=null
_.db=g
_.dx=h
_.dy=i
_.fr=j
_.fx=k},
cy:function cy(a){this.a=a
this.b=0},
fo:function fo(){},
eJ:function eJ(a,b){var _=this
_.e=_.d=_.c=_.b=null
_.r=_.f=0
_.x=_.w=$
_.y=a
_.z=b},
eK:function eK(){this.b=this.a=0},
h4:function h4(){this.r=this.f=$},
eL:function eL(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.f=$
_.r=null
_.y=c
_.z=d
_.Q=e
_.as=f
_.at=g
_.ax=h
_.ay=null
_.cx=_.CW=_.ch=0
_.cy=!1
_.dx=_.db=0
_.dy=$
_.fr=i},
lM(a){var t=a==null?268435456:a
return new A.eI(t)},
eI:function eI(a){this.a=a
this.d=null},
h0:function h0(a,b){this.a=a
this.b=b},
h_:function h_(a,b){this.a=a
this.b=b},
iy(a){var t=new Uint8Array(64),s=new Uint8Array(64),r=new Float32Array(64),q=new Float32Array(64),p=new Int32Array(64),o=new Int32Array(64)
t=new A.h1(t,s,r,q,p,o,new Int32Array(2048))
t.e=t.c9(B.bf,B.V)
t.f=t.c9(B.aR,B.V)
t.r=t.c9(B.aA,B.aG)
t.w=t.c9(B.aL,B.aZ)
t.fN()
t.eE(a)
return t},
lN(a,b){return a>0?a:a+B.a.a9(1,b)-1},
fY:function fY(a,b){this.a=a
this.b=b},
h1:function h1(a,b,c,d,e,f,g){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.w=_.r=_.f=_.e=$
_.x=e
_.y=f
_.z=g
_.Q=null
_.at=_.as=0},
hS:function hS(a,b){this.a=a
this.b=b},
cr:function cr(a,b){this.a=a
this.b=b},
dC:function dC(a,b){this.a=a
this.b=b},
dD:function dD(){},
eA:function eA(a,b,c,d,e,f,g,h,i){var _=this
_.y=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f
_.r=g
_.w=h
_.x=i},
ba:function ba(a,b){this.a=a
this.b=b},
eY:function eY(){},
eB:function eB(a,b,c){var _=this
_.c=_.b=_.a=0
_.d=-1
_.r=_.f=0
_.z=_.x=_.w=null
_.Q=""
_.at=null
_.ax=a
_.CW=1
_.cy=b
_.db=c},
m8(a){var t=u.N,s=A.m([],u.d),r=A.m([],u.t),q=a==null?268435456:a
return new A.eX(new A.eB(A.K(t,t),s,r),q)},
eX:function eX(a,b){var _=this
_.a=a
_.b=b
_.d=_.c=0
_.e=$
_.f=0},
hf:function hf(a,b){this.a=a
this.b=b},
he:function he(a,b){this.a=a
this.b=b},
fm:function fm(){},
hg:function hg(a,b){var _=this
_.b=_.a=null
_.c=a
_.d=b},
hh:function hh(){},
mc(a,b){var t=A.m([],u.cE),s=b==null?268435456:b
s=new A.f_(t,A.K(u.q,u.fh),a.length,s)
s.eX(a,b)
return s},
aC:function aC(a,b){this.a=a
this.b=b},
f_:function f_(a,b,c,d){var _=this
_.b=_.a=0
_.d=_.c=null
_.e=$
_.r=_.f=null
_.w=a
_.x=$
_.y=null
_.z=b
_.as=$
_.at=c
_.ch=_.ay=_.ax=null
_.CW=d},
hj:function hj(a){this.a=null
this.b=a},
f0:function f0(){var _=this
_.Q=_.z=_.y=_.f=_.d=_.b=_.a=0},
f1:function f1(a){var _=this
_.b=0
_.c=a
_.Q=_.r=_.f=0},
f2:function f2(){this.y=this.b=this.a=0},
hk:function hk(a){this.b=this.a=null
this.c=a},
hl:function hl(a,b){this.a=a
this.b=b},
f6:function f6(a){var _=this
_.b=_.a=0
_.c=a
_.Q=_.z=_.y=_.x=_.f=_.e=0
_.as=null
_.ax=0},
ad:function ad(a,b){this.a=a
this.b=b},
ho:function ho(a){this.a=null
this.b=$
this.c=a},
f7:function f7(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=null
_.f=e},
f8:function f8(a,b,c,d){var _=this
_.a=a
_.c=_.b=0
_.d=b
_.w=_.r=_.f=_.e=1
_.x=c
_.y=d
_.z=!1
_.Q=1
_.at=_.as=$
_.ch=_.ay=0
_.cx=_.CW=null
_.db=_.cy=$
_.dy=1
_.fx=_.fr=0
_.id=null
_.k3=_.k2=_.k1=$},
c1:function c1(a,b){this.a=a
this.b=b},
X:function X(a,b){this.a=a
this.b=b},
av:function av(a,b){this.a=a
this.b=b},
f9:function f9(a){var _=this
_.b=_.a=0
_.d=null
_.f=a},
hp:function hp(a){var _=this
_.b=_.a=null
_.c=$
_.d=a},
hu(a,b){var t=new Int32Array(4),s=new Int32Array(4),r=new Int8Array(4),q=new Int8Array(4),p=A.aB(8,null,!1,u.eW),o=A.aB(4,null,!1,u.dP)
return new A.ht(a,b,new A.hC(),new A.hG(),new A.hw(t,s),new A.hI(r,q),p,o,new Uint8Array(4))},
ae(a,b,c,d,e){var t,s,r,q,p
for(t=c.length,s=a.$flags|0,r=0;r<e;++r){q=b+r
p=d+r
if(!(p>=0&&p<t))return A.a(c,p)
p=c[p]
s&2&&A.b(a)
if(!(q>=0&&q<a.length))return A.a(a,q)
a[q]=p}},
jZ(a,b,c){if(c===0)if(a===0)return b===0?6:5
else return b===0?4:0
return c},
ht:function ht(a,b,c,d,e,f,g,h,i){var _=this
_.a=a
_.b=b
_.c=$
_.d=null
_.e=$
_.f=c
_.r=d
_.w=e
_.x=f
_.as=_.Q=_.z=_.y=0
_.ax=_.at=null
_.ch=_.ay=$
_.cx=_.CW=null
_.cy=$
_.db=g
_.dy=h
_.fr=null
_.fy=_.fx=$
_.go=null
_.id=i
_.p3=_.p2=_.p1=_.ok=_.k4=_.k3=_.k2=_.k1=$
_.R8=_.p4=null
_.x2=_.x1=_.to=_.ry=_.rx=_.RG=$
_.xr=null
_.y2=_.y1=0
_.c0=$
_.bD=null
_.cZ=$
_.d_=_.ei=null
_.d0=$},
jX(a){var t=new A.dO(a)
t.b=254
t.c=0
t.d=-8
return t},
dO:function dO(a){var _=this
_.a=a
_.d=_.c=_.b=$
_.e=!1},
A(a,b,c){return B.a.az(B.a.j(a+2*b+c+2,2),32)},
mx(a){var t,s=A.m([A.A(J.e(a.a,a.d+-33),J.e(a.a,a.d+-32),J.e(a.a,a.d+-31)),A.A(J.e(a.a,a.d+-32),J.e(a.a,a.d+-31),J.e(a.a,a.d+-30)),A.A(J.e(a.a,a.d+-31),J.e(a.a,a.d+-30),J.e(a.a,a.d+-29)),A.A(J.e(a.a,a.d+-30),J.e(a.a,a.d+-29),J.e(a.a,a.d+-28))],u.t)
for(t=0;t<4;++t)a.co(t*32,4,s)},
mp(a){var t=J.e(a.a,a.d+-33),s=J.e(a.a,a.d+-1),r=J.e(a.a,a.d+31),q=J.e(a.a,a.d+63),p=J.e(a.a,a.d+95),o=A.q(a,null,0),n=o.cq(),m=A.A(t,s,r)
n.$flags&2&&A.b(n)
if(0>=n.length)return A.a(n,0)
n[0]=16843009*m
o.d+=32
m=o.cq()
n=A.A(s,r,q)
m.$flags&2&&A.b(m)
if(0>=m.length)return A.a(m,0)
m[0]=16843009*n
o.d+=32
n=o.cq()
m=A.A(r,q,p)
n.$flags&2&&A.b(n)
if(0>=n.length)return A.a(n,0)
n[0]=16843009*m
o.d+=32
m=o.cq()
n=A.A(q,p,p)
m.$flags&2&&A.b(m)
if(0>=m.length)return A.a(m,0)
m[0]=16843009*n},
mn(a){var t,s,r,q
for(t=4,s=0;s<4;++s)t+=J.e(a.a,a.d+(s-32))+J.e(a.a,a.d+(-1+s*32))
t=B.a.j(t,3)
for(s=0;s<4;++s){r=a.a
q=a.d+s*32
J.cH(r,q,q+4,t)}},
iF(a,b){var t,s,r,q,p,o,n=255-J.e(a.a,a.d+-33)
for(t=0,s=0;s<b;++s){r=n+J.e(a.a,a.d+(t-1))
for(q=0;q<b;++q){p=$.ij()
o=r+J.e(a.a,a.d+(-32+q))
if(!(o>=0&&o<766))return A.a(p,o)
o=p[o]
J.a7(a.a,a.d+(t+q),o)}t+=32}},
mv(a){A.iF(a,4)},
mw(a){A.iF(a,8)},
mu(a){A.iF(a,16)},
mt(a){var t,s=J.e(a.a,a.d+-1),r=J.e(a.a,a.d+31),q=J.e(a.a,a.d+63),p=J.e(a.a,a.d+95),o=J.e(a.a,a.d+-33),n=J.e(a.a,a.d+-32),m=J.e(a.a,a.d+-31),l=J.e(a.a,a.d+-30),k=J.e(a.a,a.d+-29)
a.i(0,96,A.A(r,q,p))
t=A.A(s,r,q)
a.i(0,97,t)
a.i(0,64,t)
t=A.A(o,s,r)
a.i(0,98,t)
a.i(0,65,t)
a.i(0,32,t)
t=A.A(n,o,s)
a.i(0,99,t)
a.i(0,66,t)
a.i(0,33,t)
a.i(0,0,t)
t=A.A(m,n,o)
a.i(0,67,t)
a.i(0,34,t)
a.i(0,1,t)
t=A.A(l,m,n)
a.i(0,35,t)
a.i(0,2,t)
a.i(0,3,A.A(k,l,m))},
ms(a){var t,s=J.e(a.a,a.d+-32),r=J.e(a.a,a.d+-31),q=J.e(a.a,a.d+-30),p=J.e(a.a,a.d+-29),o=J.e(a.a,a.d+-28),n=J.e(a.a,a.d+-27),m=J.e(a.a,a.d+-26),l=J.e(a.a,a.d+-25)
a.i(0,0,A.A(s,r,q))
t=A.A(r,q,p)
a.i(0,32,t)
a.i(0,1,t)
t=A.A(q,p,o)
a.i(0,64,t)
a.i(0,33,t)
a.i(0,2,t)
t=A.A(p,o,n)
a.i(0,96,t)
a.i(0,65,t)
a.i(0,34,t)
a.i(0,3,t)
t=A.A(o,n,m)
a.i(0,97,t)
a.i(0,66,t)
a.i(0,35,t)
t=A.A(n,m,l)
a.i(0,98,t)
a.i(0,67,t)
a.i(0,99,A.A(m,l,l))},
mz(a){var t=J.e(a.a,a.d+-1),s=J.e(a.a,a.d+31),r=J.e(a.a,a.d+63),q=J.e(a.a,a.d+-33),p=J.e(a.a,a.d+-32),o=J.e(a.a,a.d+-31),n=J.e(a.a,a.d+-30),m=J.e(a.a,a.d+-29),l=B.a.az(B.a.j(q+p+1,1),32)
a.i(0,65,l)
a.i(0,0,l)
l=B.a.az(B.a.j(p+o+1,1),32)
a.i(0,66,l)
a.i(0,1,l)
l=B.a.az(B.a.j(o+n+1,1),32)
a.i(0,67,l)
a.i(0,2,l)
a.i(0,3,B.a.az(B.a.j(n+m+1,1),32))
a.i(0,96,A.A(r,s,t))
a.i(0,64,A.A(s,t,q))
l=A.A(t,q,p)
a.i(0,97,l)
a.i(0,32,l)
l=A.A(q,p,o)
a.i(0,98,l)
a.i(0,33,l)
l=A.A(p,o,n)
a.i(0,99,l)
a.i(0,34,l)
a.i(0,35,A.A(o,n,m))},
my(a){var t,s=J.e(a.a,a.d+-32),r=J.e(a.a,a.d+-31),q=J.e(a.a,a.d+-30),p=J.e(a.a,a.d+-29),o=J.e(a.a,a.d+-28),n=J.e(a.a,a.d+-27),m=J.e(a.a,a.d+-26),l=J.e(a.a,a.d+-25)
a.i(0,0,B.a.az(B.a.j(s+r+1,1),32))
t=B.a.az(B.a.j(r+q+1,1),32)
a.i(0,64,t)
a.i(0,1,t)
t=B.a.az(B.a.j(q+p+1,1),32)
a.i(0,65,t)
a.i(0,2,t)
t=B.a.az(B.a.j(p+o+1,1),32)
a.i(0,66,t)
a.i(0,3,t)
a.i(0,32,A.A(s,r,q))
t=A.A(r,q,p)
a.i(0,96,t)
a.i(0,33,t)
t=A.A(q,p,o)
a.i(0,97,t)
a.i(0,34,t)
t=A.A(p,o,n)
a.i(0,98,t)
a.i(0,35,t)
a.i(0,67,A.A(o,n,m))
a.i(0,99,A.A(n,m,l))},
mq(a){var t,s=J.e(a.a,a.d+-1),r=J.e(a.a,a.d+31),q=J.e(a.a,a.d+63),p=J.e(a.a,a.d+95)
a.i(0,0,B.a.az(B.a.j(s+r+1,1),32))
t=B.a.az(B.a.j(r+q+1,1),32)
a.i(0,32,t)
a.i(0,2,t)
t=B.a.az(B.a.j(q+p+1,1),32)
a.i(0,64,t)
a.i(0,34,t)
a.i(0,1,A.A(s,r,q))
t=A.A(r,q,p)
a.i(0,33,t)
a.i(0,3,t)
t=A.A(q,p,p)
a.i(0,65,t)
a.i(0,35,t)
a.i(0,99,p)
a.i(0,98,p)
a.i(0,97,p)
a.i(0,96,p)
a.i(0,66,p)
a.i(0,67,p)},
mo(a){var t=J.e(a.a,a.d+-1),s=J.e(a.a,a.d+31),r=J.e(a.a,a.d+63),q=J.e(a.a,a.d+95),p=J.e(a.a,a.d+-33),o=J.e(a.a,a.d+-32),n=J.e(a.a,a.d+-31),m=J.e(a.a,a.d+-30),l=B.a.az(B.a.j(t+p+1,1),32)
a.i(0,34,l)
a.i(0,0,l)
l=B.a.az(B.a.j(s+t+1,1),32)
a.i(0,66,l)
a.i(0,32,l)
l=B.a.az(B.a.j(r+s+1,1),32)
a.i(0,98,l)
a.i(0,64,l)
a.i(0,96,B.a.az(B.a.j(q+r+1,1),32))
a.i(0,3,A.A(o,n,m))
a.i(0,2,A.A(p,o,n))
l=A.A(t,p,o)
a.i(0,35,l)
a.i(0,1,l)
l=A.A(s,t,p)
a.i(0,67,l)
a.i(0,33,l)
l=A.A(r,s,t)
a.i(0,99,l)
a.i(0,65,l)
a.i(0,97,A.A(q,r,s))},
mK(a){var t
for(t=0;t<16;++t)a.bP(t*32,16,a,-32)},
mI(a){var t,s,r,q,p
for(t=0,s=16;s>0;--s){r=J.e(a.a,a.d+(t-1))
q=a.a
p=a.d+t
J.cH(q,p,p+16,r)
t+=32}},
hA(a,b){var t,s,r
for(t=0;t<16;++t){s=b.a
r=b.d+t*32
J.cH(s,r,r+16,a)}},
mA(a){var t,s
for(t=16,s=0;s<16;++s)t+=J.e(a.a,a.d+(-1+s*32))+J.e(a.a,a.d+(s-32))
A.hA(B.a.j(t,5),a)},
mC(a){var t,s
for(t=8,s=0;s<16;++s)t+=J.e(a.a,a.d+(-1+s*32))
A.hA(B.a.j(t,4),a)},
mB(a){var t,s
for(t=8,s=0;s<16;++s)t+=J.e(a.a,a.d+(s-32))
A.hA(B.a.j(t,4),a)},
mD(a){A.hA(128,a)},
mL(a){var t
for(t=0;t<8;++t)a.bP(t*32,8,a,-32)},
mJ(a){var t,s,r,q,p
for(t=0,s=0;s<8;++s){r=J.e(a.a,a.d+(t-1))
q=a.a
p=a.d+t
J.cH(q,p,p+8,r)
t+=32}},
hB(a,b){var t,s,r
for(t=0;t<8;++t){s=b.a
r=b.d+t*32
J.cH(s,r,r+8,a)}},
mE(a){var t,s
for(t=8,s=0;s<8;++s)t+=J.e(a.a,a.d+(s-32))+J.e(a.a,a.d+(-1+s*32))
A.hB(B.a.j(t,4),a)},
mF(a){var t,s
for(t=4,s=0;s<8;++s)t+=J.e(a.a,a.d+(s-32))
A.hB(B.a.j(t,3),a)},
mG(a){var t,s
for(t=4,s=0;s<8;++s)t+=J.e(a.a,a.d+(-1+s*32))
A.hB(B.a.j(t,3),a)},
mH(a){A.hB(128,a)},
hx(a,b){return B.a.j(a*b+1073741824,16)-16384},
hy(a,b,c,d,e){var t=b+c+d*32
a.i(0,t,A.mm(J.e(a.a,a.d+t)+(B.a.j(e+65536,3)-8192)))},
hz(a,b,c,d,e){A.hy(a,0,0,b,c+d)
A.hy(a,0,1,b,c+e)
A.hy(a,0,2,b,c-e)
A.hy(a,0,3,b,c-d)},
mr(){var t,s,r,q
if(!$.jY){for(t=-255;t<=255;++t){s=$.iV()
r=255+t
q=t<0?-t:t
s.$flags&2&&A.b(s)
s[r]=q
q=$.iW()
s=B.a.j(s[r],1)
q.$flags&2&&A.b(q)
q[r]=s}for(t=-1020;t<=1020;++t){s=$.iX()
if(t<-128)r=-128
else r=t>127?127:t
s.$flags&2&&A.b(s)
s[1020+t]=r}for(t=-112;t<=112;++t){s=$.iY()
if(t<-16)r=-16
else r=t>15?15:t
s.$flags&2&&A.b(s)
s[112+t]=r}for(t=-255;t<=510;++t){s=$.ij()
if(t<0)r=0
else r=t>255?255:t
s.$flags&2&&A.b(s)
s[255+t]=r}$.jY=!0}},
mm(a){var t
if((a&-256)>>>0===0)t=a
else t=a<0?0:255
return t},
hv:function hv(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
ml(){var t,s=J.at(3,u.p)
for(t=0;t<3;++t)s[t]=new Uint8Array(11)
return new A.dN(s)},
n0(){var t,s,r,q,p=new Uint8Array(3),o=J.at(4,u.B)
for(t=u.dd,s=0;s<4;++s){r=J.at(8,t)
for(q=0;q<8;++q)r[q]=A.ml()
o[s]=r}B.e.ao(p,0,3,255)
return new A.hH(p,o)},
hC:function hC(){this.d=$},
hG:function hG(){},
hI:function hI(a,b){var _=this
_.b=_.a=!1
_.c=!0
_.d=a
_.e=b},
dN:function dN(a){this.a=a},
hH:function hH(a,b){this.a=a
this.b=b},
hw:function hw(a,b){var _=this
_.a=$
_.b=null
_.d=_.c=$
_.e=a
_.f=b},
aV:function aV(){var _=this
_.b=_.a=0
_.c=!1
_.d=0},
dQ:function dQ(){this.b=this.a=0},
fg:function fg(a,b,c){this.a=a
this.b=b
this.c=c},
dR:function dR(a,b){var _=this
_.a=a
_.b=$
_.c=b
_.e=_.d=null
_.f=$},
dS:function dS(a,b,c){this.a=a
this.b=b
this.c=c},
hD(a,b){var t,s=A.m([],u.A),r=A.m([],u.F),q=new Uint32Array(2),p=new A.fe(a,q)
q=p.e=J.a8(B.n.gu(q),0,null)
t=a.F()
q.$flags&2&&A.b(q)
if(0>=q.length)return A.a(q,0)
q[0]=t
t=a.F()
q.$flags&2&&A.b(q)
if(1>=q.length)return A.a(q,1)
q[1]=t
t=a.F()
q.$flags&2&&A.b(q)
if(2>=q.length)return A.a(q,2)
q[2]=t
t=a.F()
q.$flags&2&&A.b(q)
if(3>=q.length)return A.a(q,3)
q[3]=t
t=a.F()
q.$flags&2&&A.b(q)
if(4>=q.length)return A.a(q,4)
q[4]=t
t=a.F()
q.$flags&2&&A.b(q)
if(5>=q.length)return A.a(q,5)
q[5]=t
t=a.F()
q.$flags&2&&A.b(q)
if(6>=q.length)return A.a(q,6)
q[6]=t
t=a.F()
q.$flags&2&&A.b(q)
if(7>=q.length)return A.a(q,7)
q[7]=t
p.b=!1
return new A.dP(p,b,s,r)},
bc(a,b){return B.a.j(a+B.a.O(1,b)-1,b)},
dP:function dP(a,b,c,d){var _=this
_.b=a
_.c=b
_.d=null
_.w=_.r=_.f=0
_.x=null
_.Q=_.z=_.y=0
_.as=null
_.at=0
_.ax=c
_.ay=null
_.ch=d
_.CW=0
_.cx=null
_.cy=$
_.db=0
_.dx=null
_.fr=_.dy=0},
eC:function eC(a,b,c,d){var _=this
_.b=a
_.c=b
_.d=null
_.w=_.r=_.f=0
_.x=null
_.Q=_.z=_.y=0
_.as=null
_.at=0
_.ax=c
_.ay=null
_.ch=d
_.CW=0
_.cx=null
_.cy=$
_.db=0
_.dx=null
_.fr=_.dy=0},
fe:function fe(a,b){var _=this
_.a=0
_.b=!0
_.c=a
_.d=b
_.e=$},
hE:function hE(a,b){this.a=a
this.b=b},
aW(a,b){return((a^b)>>>1&2139062143)+((a&b)>>>0)},
c3(a){if(a<0)return 0
if(a>255)return 255
return a},
hF(a,b,c){return Math.abs(b-c)-Math.abs(a-c)},
mM(a,b,c){return 4278190080},
mN(a,b,c){return a},
mS(a,b,c){if(!(c>=0&&c<b.length))return A.a(b,c)
return b[c]},
mT(a,b,c){var t=c+1
if(!(t>=0&&t<b.length))return A.a(b,t)
return b[t]},
mU(a,b,c){var t=c-1
if(!(t>=0&&t<b.length))return A.a(b,t)
return b[t]},
mV(a,b,c){var t,s,r=b.length
if(!(c>=0&&c<r))return A.a(b,c)
t=b[c]
s=c+1
if(!(s<r))return A.a(b,s)
return A.aW(A.aW(a,b[s]),t)},
mW(a,b,c){var t=c-1
if(!(t>=0&&t<b.length))return A.a(b,t)
return A.aW(a,b[t])},
mX(a,b,c){if(!(c>=0&&c<b.length))return A.a(b,c)
return A.aW(a,b[c])},
mY(a,b,c){var t=c-1,s=b.length
if(!(t>=0&&t<s))return A.a(b,t)
t=b[t]
if(!(c>=0&&c<s))return A.a(b,c)
return A.aW(t,b[c])},
mZ(a,b,c){var t,s,r=b.length
if(!(c>=0&&c<r))return A.a(b,c)
t=b[c]
s=c+1
if(!(s<r))return A.a(b,s)
return A.aW(t,b[s])},
mO(a,b,c){var t,s,r=c-1,q=b.length
if(!(r>=0&&r<q))return A.a(b,r)
r=b[r]
if(!(c>=0&&c<q))return A.a(b,c)
t=b[c]
s=c+1
if(!(s<q))return A.a(b,s)
s=b[s]
return A.aW(A.aW(a,r),A.aW(t,s))},
mP(a,b,c){var t,s,r=b.length
if(!(c>=0&&c<r))return A.a(b,c)
t=b[c]
s=c-1
if(!(s>=0&&s<r))return A.a(b,s)
s=b[s]
return A.hF(t>>>24,a>>>24,s>>>24)+A.hF(t>>>16&255,a>>>16&255,s>>>16&255)+A.hF(t>>>8&255,a>>>8&255,s>>>8&255)+A.hF(t&255,a&255,s&255)<=0?t:a},
mQ(a,b,c){var t,s,r=b.length
if(!(c>=0&&c<r))return A.a(b,c)
t=b[c]
s=c-1
if(!(s>=0&&s<r))return A.a(b,s)
s=b[s]
return(A.c3((a>>>24)+(t>>>24)-(s>>>24))<<24|A.c3((a>>>16&255)+(t>>>16&255)-(s>>>16&255))<<16|A.c3((a>>>8&255)+(t>>>8&255)-(s>>>8&255))<<8|A.c3((a&255)+(t&255)-(s&255)))>>>0},
mR(a,b,c){var t,s,r,q,p,o=b.length
if(!(c>=0&&c<o))return A.a(b,c)
t=b[c]
s=c-1
if(!(s>=0&&s<o))return A.a(b,s)
s=b[s]
r=A.aW(a,t)
t=r>>>24
o=r>>>16&255
q=r>>>8&255
p=r>>>0&255
return(A.c3(t+B.a.a1(t-(s>>>24),2))<<24|A.c3(o+B.a.a1(o-(s>>>16&255),2))<<16|A.c3(q+B.a.a1(q-(s>>>8&255),2))<<8|A.c3(p+B.a.a1(p-(s&255),2)))>>>0},
c2:function c2(a,b){this.a=a
this.b=b},
ff:function ff(a){var _=this
_.a=a
_.c=_.b=0
_.d=null
_.e=0},
hJ:function hJ(a,b,c){var _=this
_.a=a
_.b=b
_.c=c
_.f=_.e=_.d=0
_.r=1
_.w=!1
_.x=$
_.y=!1},
dT:function dT(){},
eD:function eD(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.w=1
_.y=_.x=$},
ir(a){var t,s=J.bH(a,u.x)
for(t=0;t<a;++t)s[t]=new A.er()
return new A.cW(s,0)},
lB(){var t,s,r=J.at(5,u.fa)
for(t=0;t<5;++t)r[t]=A.ir(0)
s=J.at(64,u.ak)
for(t=0;t<64;++t)s[t]=new A.es()
return new A.cV(r,s)},
er:function er(){this.b=this.a=0},
es:function es(){this.b=this.a=0},
cW:function cW(a,b){this.a=a
this.b=b},
cV:function cV(a,b){var _=this
_.a=a
_.b=!1
_.c=0
_.e=_.d=!1
_.f=b},
cX:function cX(){var _=this
_.b=_.a=null
_.e=_.d=0},
et:function et(a){this.a=a
this.b=null},
cx:function cx(a,b){this.a=a
this.b=b},
aX:function aX(a,b){var _=this
_.b=_.a=0
_.e=_.d=!1
_.f=a
_.r=null
_.w=""
_.z=b
_.as=0
_.at=null
_.ch=_.ay=0},
d8:function d8(a,b){var _=this
_.b=_.a=0
_.e=_.d=!1
_.f=a
_.r=null
_.w=""
_.z=b
_.as=0
_.at=null
_.ch=_.ay=0},
fh:function fh(a){this.a=null
this.b=a
this.c=null},
hM:function hM(a,b){this.a=a
this.b=b},
hL:function hL(a,b){this.a=a
this.b=b},
hK:function hK(a,b){this.a=a
this.b=b},
jh(a){return new A.b5(a.a,a.b,B.e.eH(a.c,0))},
eu:function eu(a,b){this.a=a
this.b=b},
b5:function b5(a,b,c){this.a=a
this.b=b
this.c=c},
cY(a,b,c,d,e,f,g,h,i,j,k,l,m){var t,s=new A.al(null,null,null,a,h,e,d,0)
B.c.R(s.gal(),s)
if(l<0||f<0)A.S(A.ca("Invalid image dimensions "+l+"x"+f))
s.c=g
if(b!=null)s.e=A.cT(b)
t=!1
if(j==null)if(m)t=s.gE()===B.v||s.gE()===B.w||s.gE()===B.z||s.gE()===B.h||s.gE()===B.k
s.dt(l,f,c,i,t?s.f5(c,k,i):j)
return s},
cZ(a,b,c,d){var t,s=null,r=a.e
r=r==null?s:A.cT(r)
t=a.c
t=t==null?s:A.jh(t)
r=new A.al(s,t,r,s,a.r,a.w,a.y,a.z)
r.eV(a,b,c,d)
return r},
aJ(a,b,c){var t,s,r=null,q=a.a
q=q==null?r:q.aV(c)
t=a.e
t=t==null?r:A.cT(t)
s=a.c
s=s==null?r:A.jh(s)
q=new A.al(q,s,t,r,a.r,a.w,a.y,a.z)
q.eU(a,b,c)
return q},
fI:function fI(a,b){this.a=a
this.b=b},
al:function al(a,b,c,d,e,f,g,h){var _=this
_.a=a
_.b=null
_.c=b
_.d=null
_.e=c
_.f=d
_.r=e
_.w=f
_.x=$
_.y=g
_.z=h},
fR:function fR(a,b){this.a=a
this.b=b},
fQ:function fQ(){},
a3:function a3(){},
lD(a,b,c){return new A.d_(new Uint16Array(a*b*c),a,b,c)},
d_:function d_(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
lE(a,b,c){return new A.d0(new Float32Array(a*b*c),a,b,c)},
d0:function d0(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
d1:function d1(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
d2:function d2(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
d3:function d3(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
d4:function d4(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
ci:function ci(a,b,c,d,e,f){var _=this
_.d=a
_.e=b
_.f=c
_.r=null
_.a=d
_.b=e
_.c=f},
bD:function bD(a,b,c,d,e){var _=this
_.d=a
_.e=b
_.a=c
_.b=d
_.c=e},
cj:function cj(a,b,c,d,e,f){var _=this
_.d=a
_.e=b
_.f=c
_.r=null
_.a=d
_.b=e
_.c=f},
lF(a,b,c){return new A.d5(new Uint32Array(a*b*c),a,b,c)},
d5:function d5(a,b,c,d){var _=this
_.d=a
_.a=b
_.b=c
_.c=d},
ck:function ck(a,b,c,d,e,f){var _=this
_.d=a
_.e=b
_.f=c
_.r=null
_.a=d
_.b=e
_.c=f},
jr(a,b,c){return new A.cl(new Uint8Array(a*b*c),null,a,b,c)},
cl:function cl(a,b,c,d,e){var _=this
_.d=a
_.e=b
_.a=c
_.b=d
_.c=e},
d9:function d9(a,b){this.a=a
this.b=b},
au:function au(){},
du:function du(a,b,c){this.c=a
this.a=b
this.b=c},
dv:function dv(a,b,c){this.c=a
this.a=b
this.b=c},
dw:function dw(a,b,c){this.c=a
this.a=b
this.b=c},
dx:function dx(a,b,c){this.c=a
this.a=b
this.b=c},
dy:function dy(a,b,c){this.c=a
this.a=b
this.b=c},
dz:function dz(a,b,c){this.c=a
this.a=b
this.b=c},
dA:function dA(a,b,c){this.c=a
this.a=b
this.b=c},
dB:function dB(a,b,c){this.c=a
this.a=b
this.b=c},
m7(a){return new A.b9(new Uint8Array(A.v(a.c)),a.a,a.b)},
b9:function b9(a,b,c){this.c=a
this.a=b
this.b=c},
jG(a){return new A.bO(-1,0,-a.c,a)},
bO:function bO(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
jH(a){return new A.bP(-1,0,-a.c,a)},
bP:function bP(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
jI(a){return new A.bQ(-1,0,-a.c,a)},
bQ:function bQ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
jJ(a){return new A.bR(-1,0,-a.c,a)},
bR:function bR(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
jK(a){return new A.bS(-1,0,-a.c,a)},
bS:function bS(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
jL(a){return new A.bT(-1,0,-a.c,a)},
bT:function bT(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
eT(a){return new A.bU(-1,0,0,-1,0,a)},
bU:function bU(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
jM(a){return new A.bV(-1,0,-a.c,a)},
bV:function bV(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
eU(a){return new A.bW(-1,0,0,-2,0,a)},
bW:function bW(a,b,c,d,e,f){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e
_.f=f},
jN(a){return new A.bX(-1,0,-a.c,a)},
bX:function bX(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
eV(a){return new A.bY(-1,0,0,-(a.c<<2>>>0),a)},
bY:function bY(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
iD(a){return new A.bZ(-1,0,-a.c,a)},
bZ:function bZ(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d},
J:function J(){},
kr(a,b){var t
if(b===B.q)t=A.ah(a)>0
else t=a.gE()===B.h&&!a.gbm()
return t},
kC(a,b){return b>=5&&b<=8?a.gP():a.gN()},
kB(a,b){return b>=5&&b<=8?a.gN():a.gP()},
oO(a,b,c,d,e,f,g,h,i,j,k,l){var t,s,r,q,p
if(!A.kr(a,c))return!1
t=a.X()
s=A.ah(a)
r=new A.hX(t,s,A.kC(a,l),A.kB(a,l))
r.f_(a,l)
q=b.X()
p=b.a.gak()
if(c===B.q){if(A.ah(b)!==s)return!1
A.oc(r,q,p,d,e,f,g,j,k)
return!0}if(b.gE()!==B.h||b.a.c!==a.a.c)return!1
switch(c.a){case 1:A.ob(r,q,p,d,e,f,g,h,i)
return!0
case 3:A.o9(r,q,p,d,e,f,g,h,i)
return!0
case 2:A.oa(r,q,p,d,e,f,g,h,i)
return!0
case 0:return!1}},
oc(a,b,c,a0,a1,a2,a3,a4,a5){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f=a.b,e=a.a,d=new Int32Array(a2)
for(t=a4.length,s=a.f,r=0;r<a2;++r){if(!(r<t))return A.a(a4,r)
q=a4[r]
s===$&&A.c()
if(!(r<a2))return A.a(d,r)
d[r]=q*s}for(t=e.length,s=b.$flags|0,q=a5.length,p=a.e,o=a.r,n=a0*f,m=0;m<a3;++m){if(!(m<q))return A.a(a5,m)
l=a5[m]
p===$&&A.c()
o===$&&A.c()
k=p+l*o
j=(a1+m)*c+n
for(r=0;r<a2;++r){i=k+d[r]
for(h=0;h<f;++h,j=g){g=j+1
l=i+h
if(!(l>=0&&l<t))return A.a(e,l)
l=e[l]
s&2&&A.b(b)
if(!(j>=0&&j<b.length))return A.a(b,j)
b[j]=l}}}},
ob(a,b,c,a0,a1,a2,a3,a4,a5){var t,s,r,q,p,o,n,m,l,k,j,i=a.b,h=a.c-1,g=a.d-1,f=new Int32Array(a2),e=new Int32Array(a2),d=new Float64Array(a2)
for(t=0;t<a2;++t){s=t*a4
r=B.b.h(s)
if(!(t<a2))return A.a(d,t)
d[t]=s-r
q=a.f
q===$&&A.c()
if(!(t<a2))return A.a(f,t)
f[t]=r*q
p=B.a.G(r+1,0,h)
if(!(t<a2))return A.a(e,t)
e[t]=p*q}for(q=a.a,p=a0*i,o=0;o<a3;++o){n=o*a5
m=B.b.h(n)
l=B.a.G(m+1,0,g)
k=a.e
k===$&&A.c()
j=a.r
j===$&&A.c()
A.o7(q,k+m*j,k+l*j,b,(a1+o)*c+p,i,a2,f,e,d,n-m)}},
o7(a,b,c,a0,a1,a2,a3,a4,a5,a6,a7){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d
for(t=a.length,s=a4.length,r=a5.length,q=a6.length,p=0;p<a3;++p){if(!(p<s))return A.a(a4,p)
o=a4[p]
n=b+o
if(!(p<r))return A.a(a5,p)
m=a5[p]
l=b+m
k=c+o
j=c+m
if(!(p<q))return A.a(a6,p)
i=a6[p]
for(h=0;h<a2;++h,a1=d){o=n+h
if(!(o>=0&&o<t))return A.a(a,o)
g=a[o]
f=B.e.k(a,l+h)
o=k+h
if(!(o>=0&&o<t))return A.a(a,o)
e=a[o]
d=a1+1
o=B.b.h(g+i*(f-g+a7*(g+B.e.k(a,j+h)-e-f))+a7*(e-g))
a0.$flags&2&&A.b(a0)
if(!(a1>=0&&a1<a0.length))return A.a(a0,a1)
a0[a1]=o}}},
o9(a4,a5,a6,a7,a8,a9,b0,b1,b2){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=a4.b,a2=new Int32Array(a9),a3=new Int32Array(a9)
for(t=0;t<a9;t=r){s=B.b.h(t*b1)
r=t+1
q=B.b.h(r*b1)
if(q===s)++q
if(!(t<a9))return A.a(a2,t)
a2[t]=s
if(!(t<a9))return A.a(a3,t)
a3[t]=q}p=new Int32Array(a1)
for(o=a4.a,n=a7*a1,m=0;m<b0;m=k){l=B.b.h(m*b2)
k=m+1
j=B.b.h(k*b2)
if(j===l)++j
i=(a8+m)*a6+n
for(h=j-l,t=0;t<a9;++t){s=a2[t]
q=a3[t]
for(g=0;g<a1;++g){if(!(g<a1))return A.a(p,g)
p[g]=0}for(f=q-s,e=l;e<j;++e){d=a4.e
d===$&&A.c()
c=a4.r
c===$&&A.c()
b=a4.f
b===$&&A.c()
A.ol(o,d+e*c+s*b,f,b,a1,p)}a=1/(h*f)
for(f=a5.$flags|0,g=0;g<a1;++g,i=a0){a0=i+1
d=B.b.h(p[g]*a)
f&2&&A.b(a5)
if(!(i>=0&&i<a5.length))return A.a(a5,i)
a5[i]=d}}}},
ol(a,b,c,d,e,f){var t,s,r,q,p,o,n
for(t=f.length,s=a.length,r=f.$flags|0,q=0;q<c;++q,b+=d)for(p=0;p<e;++p){if(!(p<t))return A.a(f,p)
o=f[p]
n=b+p
if(!(n>=0&&n<s))return A.a(a,n)
n=a[n]
r&2&&A.b(f)
f[p]=o+n}},
oa(b9,c0,c1,c2,c3,c4,c5,c6,c7){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3=b9.b,b4=b9.a,b5=c4*4,b6=new Int32Array(b5),b7=new Uint8Array(b5),b8=new Float64Array(c4)
for(t=b9.f,s=b9.c,r=0;r<c4;++r){q=r*c6
p=B.b.h(q)
if(!(r<c4))return A.a(b8,r)
b8[r]=q-p
for(o=r*4,n=0;n<4;++n){m=p+n-1
l=o+n
t===$&&A.c()
if(!(l<b5))return A.a(b6,l)
b6[l]=m*t
k=m<0||m>=s?0:1
if(!(l<b5))return A.a(b7,l)
b7[l]=k}}j=new Int32Array(4)
i=new Uint8Array(4)
h=new Int32Array(16)
g=new Float64Array(4)
for(t=c0.$flags|0,s=b4.length,o=c2*b3,l=b9.e,k=b9.r,f=b9.d,e=0;e<c5;++e){d=e*c7
c=B.b.h(d)
b=d-c
for(n=0;n<4;++n){a=c+n-1
l===$&&A.c()
k===$&&A.c()
if(!(n<4))return A.a(j,n)
j[n]=l+a*k
a0=a<0||a>=f?0:1
if(!(n<4))return A.a(i,n)
i[n]=a0}a1=(c3+e)*c1+o
for(r=0;r<c4;++r){a0=j[1]
a2=r*4
a3=a2+1
if(!(a3<b5))return A.a(b6,a3)
a4=a0+b6[a3]
for(a5=0;a5<4;++a5)for(a0=a5*4,n=0;n<4;++n){a3=a0+n
if(i[a5]!==0){a6=a2+n
if(!(a6<b5))return A.a(b7,a6)
a6=b7[a6]===0}else a6=!0
if(a6)a6=a4
else{a6=j[a5]
a7=a2+n
if(!(a7<b5))return A.a(b6,a7)
a7=a6+b6[a7]
a6=a7}if(!(a3<16))return A.a(h,a3)
h[a3]=a6}a8=b8[r]
for(a9=0;a9<b3;++a9,a1=b2){for(a5=0;a5<4;++a5){b0=a5*4
if(!(b0<16))return A.a(h,b0)
a0=h[b0]+a9
if(!(a0>=0&&a0<s))return A.a(b4,a0)
a0=b4[a0]
a2=b0+1
if(!(a2<16))return A.a(h,a2)
a2=h[a2]+a9
if(!(a2>=0&&a2<s))return A.a(b4,a2)
a2=b4[a2]
a3=b0+2
if(!(a3<16))return A.a(h,a3)
a3=h[a3]+a9
if(!(a3>=0&&a3<s))return A.a(b4,a3)
a3=b4[a3]
a6=b0+3
if(!(a6<16))return A.a(h,a6)
a6=h[a6]+a9
if(!(a6>=0&&a6<s))return A.a(b4,a6)
a6=A.ki(a8,a0,a2,a3,b4[a6])
if(!(a5<4))return A.a(g,a5)
g[a5]=a6}b1=A.ki(b,g[0],g[1],g[2],g[3])
b2=a1+1
if(b1<0)a0=0
else a0=b1>255?255:B.b.h(b1)
t&2&&A.b(c0)
if(!(a1>=0&&a1<c0.length))return A.a(c0,a1)
c0[a1]=a0}}}},
ki(a,b,c,d,e){var t=-b,s=a*a
return c+0.5*(a*(t+d)+s*(2*b-5*c+4*d-e)+s*a*(t+3*c-3*d+e))},
hX:function hX(a,b,c,d){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.r=_.f=_.e=$},
ku(e9,f0,f1,f2,f3,f4){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3,c4,c5,c6,c7,c8,c9,d0,d1,d2,d3,d4,d5,d6,d7,d8,d9,e0,e1,e2,e3,e4,e5,e6=null,e7="ifd0",e8={}
e8.a=f2
if(e9.gbm())e8.a=B.q
t=1
if(e9.gb3().k(0,e7).a.aa(274)&&e9.gb3().k(0,e7).gbn()!==1){s=e9.gb3().k(0,e7).gbn()
s.toString
if(s>=2&&s<=8&&B.c.hR(e9.gal(),new A.i5(e8)))t=s
else e9=A.iN(e9)}r=A.kC(e9,t)
q=A.kB(e9,t)
if(f1<=0){f4.toString
f1=B.b.bw(f4*(q/r))}if(f4==null||f4<=0)f4=B.b.bw(f1*(r/q))
if(f4===r&&f1===q)return t===1?A.aJ(e9,!1,!1):A.iN(e9)
p=new Int32Array(f4)
for(o=0;o<f4;++o){s=B.a.ai(o*r,f4)
if(!(o<f4))return A.a(p,o)
p[o]=s}n=new Int32Array(f1)
for(m=0;m<f1;++m){s=B.a.ai(m*q,f1)
if(!(m<f1))return A.a(n,m)
n[m]=s}l=e9.gal().length
for(s=t>=5,k=u.g,j=t<=8,i=e6,h=0;h<l;++h){g=e9.x
if(g===$)g=e9.x=A.m([],k)
if(!(h<g.length))return A.a(g,h)
f=g[h]
e=A.cZ(f,f1,!0,f4)
d=i==null
if(!d)i.c_(e)
if(d)i=e
d=s&&j
c=f.a
if(d){d=c==null?e6:c.a
if(d==null)d=0}else{d=c==null?e6:c.b
if(d==null)d=0}b=d/f1
if(s&&j){d=c==null?e6:c.b
if(d==null)d=0}else{d=c==null?e6:c.a
if(d==null)d=0}a=d/f4
if(A.oO(f,e,e8.a,0,0,f4,f1,a,b,p,n,t))continue
d=e8.a
if(d===B.ax){a0=f.a6(0,0)
for(m=0;m<f1;m=a2){a1=B.b.h(m*b)
a2=m+1
a3=B.b.h(a2*b)
if(a3===a1)++a3
for(o=0;o<f4;o=a5){a4=B.b.h(o*a)
a5=o+1
a6=B.b.h(a5*a)
if(a6===a4)++a6
for(a7=a1,a8=0,a9=0,b0=0,b1=0,b2=0;a7<a3;++a7)for(b3=a4;b3<a6;++b3,++b2){d=f.a
if(d!=null)d.K(b3,a7,a0)
a8+=a0.gm()
a9+=a0.gq()
b0+=a0.gt()
b1+=a0.gn()}b4=1/b2
d=e.a
if(d!=null)d.aE(o,m,a8*b4,a9*b4,b0*b4,b1*b4)}}}else if(d===B.q){d=f.a
if((d==null?e6:d.gT())!=null)for(m=0;m<f1;++m){if(!(m<f1))return A.a(n,m)
b5=n[m]
for(o=0;o<f4;++o){if(!(o<f4))return A.a(p,o)
d=p[o]
c=f.a
d=c==null?e6:B.b.h(c.aC(d,b5).gJ())
if(d==null)d=0
c=e.a
if(c!=null)c.aR(o,m,d)}}else{a0=f.a6(0,0)
for(m=0;m<f1;++m){if(!(m<f1))return A.a(n,m)
a7=n[m]
for(o=0;o<f4;++o){if(!(o<f4))return A.a(p,o)
d=p[o]
c=f.a
if(c!=null)c.K(d,a7,a0)
d=a0.gm()
c=a0.gq()
b6=a0.gt()
b7=a0.gn()
b8=e.a
if(b8!=null)b8.aE(o,m,d,c,b6,b7)}}}}else if(d===B.bV){b9=f.a6(0,0)
c0=f.a6(0,0)
c1=f.a6(0,0)
c2=f.a6(0,0)
d=f.a
c=d==null
b6=c?e6:d.a
c3=(b6==null?0:b6)-1
d=c?e6:d.b
c4=(d==null?0:d)-1
for(m=0;m<f1;++m){c5=m*b
c6=B.b.h(c5)
c7=c5-c6
c8=B.a.G(c6+1,0,c4)
for(o=0;o<f4;++o){c9=o*a
d0=B.b.h(c9)
d1=c9-d0
d2=B.a.G(d0+1,0,c3)
d=f.a
if(d!=null)d.K(d0,c6,b9)
d=f.a
if(d!=null)d.K(d0,c8,c0)
d=f.a
if(d!=null)d.K(d2,c6,c1)
d=f.a
if(d!=null)d.K(d2,c8,c2)
d=b9.gm()
c=c1.gm()
b6=c0.gm()
b7=c2.gm()
b8=b9.gq()
d3=c1.gq()
d4=c0.gq()
d5=c2.gq()
d6=b9.gt()
d7=c1.gt()
d8=c0.gt()
d9=c2.gt()
e0=b9.gn()
e1=c1.gn()
e2=c0.gn()
e3=c2.gn()
e4=e.a
if(e4!=null)e4.aE(o,m,d+d1*(c-d+c7*(d+b7-b6-c))+c7*(b6-d),b8+d1*(d3-b8+c7*(b8+d5-d4-d3))+c7*(d4-b8),d6+d1*(d7-d6+c7*(d6+d9-d8-d7))+c7*(d8-d6),e0+d1*(e1-e0+c7*(e0+e3-e2-e1))+c7*(e2-e0))}}}else for(m=0;m<f1;++m){e5=m*b
for(o=0;o<f4;++o)e.bF(o,m,f.d6(o*a,e5,e8.a))}}if(t!==1)i.gb3().k(0,e7).sbn(e6)
i.toString
return i},
i5:function i5(a){this.a=a},
ox(a,b){switch(b.a){case 0:A.i9(a)
break
case 1:A.kx(a)
break
case 2:A.oy(a)
break}return a},
kx(a2){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=null,a1=a2.gal().length
for(t=u.g,s=0;s<a1;++s){r=a2.x
if(r===$)r=a2.x=A.m([],t)
if(!(s<r.length))return A.a(r,s)
q=r[s]
p=q.a
o=p==null
n=o?a0:p.a
if(n==null)n=0
m=o?a0:p.b
if(m==null)m=0
l=B.a.a1(m,2)
if(!o){k=J.F(p.gu(p))
if(k==null){p=q.a
p=p==null?a0:p.gu(p)
if(p==null)p=B.e.gu(new Uint8Array(0))
k=J.F(p)}j=q.a.gak()
i=new Uint8Array(j)
for(h=m-1,g=0;g<l;++g,--h){f=g*j
e=h*j
B.e.a0(i,0,j,k,f)
B.e.a0(k,f,f+j,k,e)
B.e.aq(k,e,e+j,i)}continue}p=a2.a
if((p==null?a0:p.gT())!=null)for(h=m-1,g=0;g<l;++g,--h)for(d=0;d<n;++d){p=q.a
c=p==null?a0:p.K(d,g,a0)
if(c==null)c=new A.J()
p=q.a
b=p==null?a0:p.K(d,h,a0)
if(b==null)b=new A.J()
a=c.gJ()
c.sJ(b.gJ())
b.sJ(a)}else for(h=m-1,g=0;g<l;++g,--h)for(d=0;d<n;++d){p=q.a
c=p==null?a0:p.K(d,g,a0)
if(c==null)c=new A.J()
p=q.a
b=p==null?a0:p.K(d,h,a0)
if(b==null)b=new A.J()
a=c.gm()
c.sm(b.gm())
b.sm(a)
a=c.gq()
c.sq(b.gq())
b.sq(a)
a=c.gt()
c.st(b.gt())
b.st(a)
a=c.gn()
c.sn(b.gn())
b.sn(a)}}return a2},
i9(a1){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null,a0=a1.gal().length
for(t=u.g,s=0;s<a0;++s){r=a1.x
if(r===$)r=a1.x=A.m([],t)
if(!(s<r.length))return A.a(r,s)
q=r[s]
p=q.a
o=p==null
n=o?a:p.a
if(n==null)n=0
m=o?a:p.b
if(m==null)m=0
l=B.a.a1(n,2)
k=A.ah(q)
if(k>0){p=q.a
j=p==null?a:J.F(p.gu(p))
if(j==null){p=q.a
p=p==null?a:p.gu(p)
if(p==null)p=B.e.gu(new Uint8Array(0))
j=J.F(p)}i=q.a.gak()
for(h=0;h<m;++h)A.kF(j,h*i,n,k)
continue}p=a1.a
if((p==null?a:p.gT())!=null)for(g=n-1,h=0;h<m;++h)for(f=g,e=0;e<l;++e,--f){p=q.a
d=p==null?a:p.K(e,h,a)
if(d==null)d=new A.J()
p=q.a
c=p==null?a:p.K(f,h,a)
if(c==null)c=new A.J()
b=d.gJ()
d.sJ(c.gJ())
c.sJ(b)}else for(g=n-1,h=0;h<m;++h)for(f=g,e=0;e<l;++e,--f){p=q.a
d=p==null?a:p.K(e,h,a)
if(d==null)d=new A.J()
p=q.a
c=p==null?a:p.K(f,h,a)
if(c==null)c=new A.J()
b=d.gm()
d.sm(c.gm())
c.sm(b)
b=d.gq()
d.sq(c.gq())
c.sq(b)
b=d.gt()
d.st(c.gt())
c.st(b)
b=d.gn()
d.sn(c.gn())
c.sn(b)}}return a1},
oy(a0){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=null,a=a0.gal().length
for(t=u.g,s=0;s<a;++s){r=a0.x
if(r===$)r=a0.x=A.m([],t)
if(!(s<r.length))return A.a(r,s)
q=r[s]
p=q.a
o=p==null
n=o?b:p.a
if(n==null)n=0
m=o?b:p.b
if(m==null)m=0
l=A.ah(q)
if(l>0){p=q.a
p=p==null?b:J.F(p.gu(p))
if(p==null){p=q.a
p=p==null?b:p.gu(p)
if(p==null)p=B.e.gu(new Uint8Array(0))
p=J.F(p)}A.kF(p,0,n*m,l)
continue}p=q.a
if((p==null?b:p.gT())!=null)for(k=m-1,j=n-1,i=0;i<=k;++i,--k){h=i===k?B.a.a1(n,2):n
for(g=j,f=0;f<h;++f,--g){p=q.a
e=p==null?b:p.K(f,i,b)
if(e==null)e=new A.J()
p=q.a
d=p==null?b:p.K(g,k,b)
if(d==null)d=new A.J()
c=e.gJ()
e.sJ(d.gJ())
d.sJ(c)}}else for(k=m-1,j=n-1,i=0;i<=k;++i,--k){h=i===k?B.a.a1(n,2):n
for(g=j,f=0;f<h;++f,--g){p=q.a
e=p==null?b:p.K(f,i,b)
if(e==null)e=new A.J()
p=q.a
d=p==null?b:p.K(g,k,b)
if(d==null)d=new A.J()
c=e.gm()
e.sm(d.gm())
d.sm(c)
c=e.gq()
e.sq(d.gq())
d.sq(c)
c=e.gt()
e.st(d.gt())
d.st(c)
c=e.gn()
e.sn(d.gn())
d.sn(c)}}}return a0},
fG:function fG(a,b){this.a=a
this.b=b},
oC(a,b){var t,s,r,q=A.k4(a),p=A.js(new A.d6(q,B.u,!0,B.ae))
try{t=p.ah(b).X()
if(J.b0(t)===b)p.ah(1).X()
return t}catch(r){q=A.cF(r)
if(q instanceof A.ac){s=q
q=A.x("Invalid compressed data: "+s.a)
throw A.h(q)}else throw r}finally{p.ee()}},
k4(a){var t=new A.fp(B.P)
t.dg(a,B.P,null,null)
return t},
fp:function fp(a){var _=this
_.b=null
_.c=0
_.d=$
_.a=a},
x(a){return new A.ex(a)},
ex:function ex(a){this.a=a},
z(a,b,c,d){var t=J.Z(a),s=t.gl(a)
t=c==null?t.gl(a):d+c
return new A.a4(a,d,Math.min(s,t),d,b)},
q(a,b,c){var t=a.a,s=a.d,r=J.b0(t),q=b==null?a.c:a.d+c+b
return new A.a4(t,a.b,Math.min(r,q),s+c,a.e)},
a4:function a4(a,b,c,d,e){var _=this
_.a=a
_.b=b
_.c=c
_.d=d
_.e=e},
jE(a,b){return new A.hc(a,new Uint8Array(b))},
hc:function hc(a,b){this.a=0
this.b=a
this.c=b},
cs:function cs(a,b){this.a=a
this.b=b},
hi:function hi(a,b){this.a=a
this.b=b},
oP(a){var t,s,r,q,p,o,n,m,l,k,j,i,h,g=null
try{if(a.length>28e5)throw A.h(B.bJ)
s=B.bw.bv(a)
r=s.length
if(r===0||r>2097152)A.S(B.bL)
q=A.ow(s)
if(!(q instanceof A.eI)&&!(q instanceof A.eX)&&!(q instanceof A.fh))A.S(B.bP)
p=q.bT(s)
if(p==null||p.gN()<1||p.gP()<1||p.gN()*p.gP()>24e6)A.S(B.an)
o=q.cX(0)
if(o==null)A.S(B.an)
n=A.iN(o)
s=n.gN()
m=A.cY(g,g,B.h,0,B.H,n.gP(),g,0,3,g,B.h,s,!1)
m.aK(0,A.jc(255,255,255))
A.op(m,n,B.bv,g,g,g,g,g,g,g,g)
l=Math.min(m.gN(),m.gP())
s=A.ku(A.os(m,l,l,B.a.a1(m.gN()-l,2),B.a.a1(m.gP()-l,2)),g,256,B.ax,g,256)
k=A.iy(85).cY(s,B.T)
j=A.iy(85).cY(m,B.T)
s=j.length
if(s>2097152){i=Math.sqrt(2097152/s)*0.9
s=Math.max(1,B.b.aF(m.gN()*i))
s=A.ku(m,g,Math.max(1,B.b.aF(m.gP()*i)),B.q,g,s)
j=A.iy(80).cY(s,B.T)}if(j.length>2097152)A.S(B.bN)
t=new A.hi(j,k)
s=u.W.p("aj.S")
r=s.a(t.a)
r=B.ah.gcm().bv(r)
s=s.a(t.b)
s=B.ak.eh(A.iB(["ok",!0,"original",r,"thumbnail",B.ah.gcm().bv(s)],u.N,u.K),g)
return s}catch(h){s=B.ak.eh(A.iB(["ok",!1],u.N,u.y),g)
return s}},
oK(){var t,s=v.G.globalThis,r=new A.ih()
if(typeof r=="function")A.S(A.ca("Attempting to rewrap a JS function."))
t=function(a,b){return function(c){return a(b,c,arguments.length)}}(A.nJ,r)
t[$.iU()]=r
s.ludoPhoto=t},
ih:function ih(){},
mj(a){throw A.h(A.aU("Uint64List not supported on the web."))},
lG(a,b,c){return J.im(a,b,c)},
jV(a,b,c){var t=a.BYTES_PER_ELEMENT
c=A.aD(b,c,B.a.ai(a.byteLength,t))
return J.a8(B.e.gu(a),a.byteOffset+b*t,(c-b)*t)},
jU(a,b){return J.ea(a,b,null)},
lx(a){return J.j5(a,0,null)},
ly(a){return a.ix(0,0,null)},
kH(a){return v.mangledGlobalNames[a]},
nJ(a,b,c){u.Z.a(a)
if(A.o(c)>=1)return a.$1(b)
return a.$0()},
oo(a){var t,s=a.c
try{if(A.nT(a,s)){t=A.ip("Invalid gzip header checksum")
throw A.h(t)}}finally{a.c=A.o(s)}},
nT(a,b){var t,s,r,q,p,o,n,m,l
if(a.gl(0)<10)return!1
if(a.F()!==31||a.F()!==139||a.F()!==8)return!1
t=a.F()
if((t&2)===0)return!1
a.bx(0,6)
if((t&4)!==0){if(a.gl(0)<2)return!1
s=(a.F()|a.F()<<8)>>>0
if(a.gl(0)<s)return!1
a.bx(0,s)}for(r=0;r<2;++r)if((t&B.cZ[r])!==0)for(;;){q=a.c
p=a.d
p===$&&A.c()
if(q<p){p=a.b
p.toString
a.c=q+1
if(!(q>=0&&q<p.length))return A.a(p,q)
q=p[q]!==0}else q=!1
if(!q)break}if(a.gl(0)<2)return!1
o=a.c
q=a.F()
p=a.F()
a.c=b
for(n=o-b,m=0;n>0;){l=Math.min(n,8192)
m=A.aZ(a.dd(l<8192?l:8192).X(),m)
n-=l}return(m&65535)!==(q|p<<8)>>>0},
kv(a,b){var t,s,r,q,p=a.gcp()
try{t=a.gl(a)
q=t
if(typeof q!=="number")return q.eD()
if(q<=0)return
q=t
if(typeof q!=="number")return q.ct()
q=q<65536?t:65536
s=new Uint8Array(q)
while(!a.gd2()){r=a.eo(s,0,J.b0(s))
q=r
if(typeof q!=="number")return q.eD()
if(q<=0)break
b.cr(s,r)}}finally{a.cw(p)}},
oz(a,b){var t=A.nz(a,b)
return t},
nz(a,b){var t,s,r,q,p,o,n,m,l,k,j,i,h,g=b&65535,f=b>>>16,e=a.length
for(t=e,s=0;t>0;){r=t<3800?t:3800
t-=r
q=s+r
p=q-8
for(;s<=p;g=h){if(!(s>=0&&s<e))return A.a(a,s)
g+=a[s]
o=s+1
if(!(o<e))return A.a(a,o)
n=g+a[o]
o=s+2
if(!(o<e))return A.a(a,o)
m=n+a[o]
o=s+3
if(!(o<e))return A.a(a,o)
l=m+a[o]
o=s+4
if(!(o<e))return A.a(a,o)
k=l+a[o]
o=s+5
if(!(o<e))return A.a(a,o)
j=k+a[o]
o=s+6
if(!(o<e))return A.a(a,o)
i=j+a[o]
o=s+7
if(!(o<e))return A.a(a,o)
h=i+a[o]
f=f+g+n+m+l+k+j+i+h
s+=8}for(;s<q;++s){if(!(s>=0&&s<e))return A.a(a,s)
g+=a[s]
f+=g}g=B.a.a7(g,65521)
f=B.a.a7(f,65521)}return(f<<16|g)>>>0},
aZ(a,b){var t,s,r,q
if(u.p.b(a)&&a.length>=32)return A.nL(a,b)
t=J.Z(a)
s=t.gl(a)
b^=4294967295
for(r=0;s>=8;){q=r+1
b=B.r[(b^t.k(a,r))&255]^b>>>8
r=q+1
b=B.r[(b^t.k(a,q))&255]^b>>>8
q=r+1
b=B.r[(b^t.k(a,r))&255]^b>>>8
r=q+1
b=B.r[(b^t.k(a,q))&255]^b>>>8
q=r+1
b=B.r[(b^t.k(a,r))&255]^b>>>8
r=q+1
b=B.r[(b^t.k(a,q))&255]^b>>>8
q=r+1
b=B.r[(b^t.k(a,r))&255]^b>>>8
r=q+1
b=B.r[(b^t.k(a,q))&255]^b>>>8
s-=8}if(s>0)do{q=r+1
b=B.r[(b^t.k(a,r))&255]^b>>>8
if(--s,s>0){r=q
continue}else break}while(!0)
return(b^4294967295)>>>0},
nI(a){var t,s,r,q,p,o,n,m=new Uint32Array(8192)
for(t=0;t<256;++t){s=a[t]
if(!(t<8192))return A.a(m,t)
m[t]=s}for(r=1;r<32;++r)for(s=(r-1)*256,q=r*256,t=0;t<256;++t){p=s+t
if(!(p>=0&&p<8192))return A.a(m,p)
o=m[p]
p=q+t
n=m[o&255]
if(!(p<8192))return A.a(m,p)
m[p]=(o>>>8^n)>>>0}return m},
nL(c7,c8){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3,c4,c5,c6=$.kp
if(c6==null)c6=$.kp=A.nI(B.r)
t=c7.length
s=J.j4(B.e.gu(c7),c7.byteOffset,t)
r=c8^4294967295
q=t-32
for(p=0;p<=q;){o=r^s.getUint32(p,!0)
n=s.getUint32(p+4,!0)
m=s.getUint32(p+8,!0)
l=s.getUint32(p+12,!0)
k=s.getUint32(p+16,!0)
j=s.getUint32(p+20,!0)
i=s.getUint32(p+24,!0)
h=s.getUint32(p+28,!0)
g=c6[7936+(o&255)]
f=c6[7680+(o>>>8&255)]
e=c6[7424+(o>>>16&255)]
d=7168+(o>>>24)
if(!(d<8192))return A.a(c6,d)
d=c6[d]
c=c6[6912+(n&255)]
b=c6[6656+(n>>>8&255)]
a=c6[6400+(n>>>16&255)]
a0=6144+(n>>>24)
if(!(a0<8192))return A.a(c6,a0)
a0=c6[a0]
a1=c6[5888+(m&255)]
a2=c6[5632+(m>>>8&255)]
a3=c6[5376+(m>>>16&255)]
a4=5120+(m>>>24)
if(!(a4<8192))return A.a(c6,a4)
a4=c6[a4]
a5=c6[4864+(l&255)]
a6=c6[4608+(l>>>8&255)]
a7=c6[4352+(l>>>16&255)]
a8=4096+(l>>>24)
if(!(a8<8192))return A.a(c6,a8)
a8=c6[a8]
a9=c6[3840+(k&255)]
b0=c6[3584+(k>>>8&255)]
b1=c6[3328+(k>>>16&255)]
b2=3072+(k>>>24)
if(!(b2<8192))return A.a(c6,b2)
b2=c6[b2]
b3=c6[2816+(j&255)]
b4=c6[2560+(j>>>8&255)]
b5=c6[2304+(j>>>16&255)]
b6=2048+(j>>>24)
if(!(b6<8192))return A.a(c6,b6)
b6=c6[b6]
b7=c6[1792+(i&255)]
b8=c6[1536+(i>>>8&255)]
b9=c6[1280+(i>>>16&255)]
c0=1024+(i>>>24)
if(!(c0<8192))return A.a(c6,c0)
c0=c6[c0]
c1=c6[768+(h&255)]
c2=c6[512+(h>>>8&255)]
c3=c6[256+(h>>>16&255)]
c4=h>>>24
if(!(c4<8192))return A.a(c6,c4)
r=g^f^e^d^c^b^a^a0^a1^a2^a3^a4^a5^a6^a7^a8^a9^b0^b1^b2^b3^b4^b5^b6^b7^b8^b9^c0^c1^c2^c3^c6[c4]
p+=32}for(;p<t;p=c5){c5=p+1
r=c6[(r^c7[p])&255]^r>>>8}return(r^4294967295)>>>0},
op(a,b,c,d,e,f,g,h,i,j,k){var t,s,r,q,p,o,n,m
if(f==null)f=0
if(g==null)g=0
if(j==null)j=0
if(k==null)k=0
if(i==null)i=b.gN()
if(h==null)h=b.gP()
if(e==null)e=a.gN()<b.gN()?a.gN():b.gN()
if(d==null)d=a.gP()<b.gP()?a.gP():b.gP()
t=c===B.af
if(!t&&a.gbm())a=a.hJ(a.gbQ())
s=h/d
r=i/e
q=u.q
p=J.at(d,q)
for(o=0;o<d;++o)p[o]=k+B.b.h(o*s)
n=J.at(e,q)
for(m=0;m<e;++m)n[m]=j+B.b.h(m*r)
if(t)A.nO(b,a,f,g,e,d,n,p,null,B.am)
else A.nK(b,a,f,g,e,d,n,p,c,!1,null,B.am)
return a},
nO(a4,a5,a6,a7,a8,a9,b0,b1,b2,b3){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=a5.gN(),a2=a5.gP(),a3=A.ah(a4)
if(a3>0&&A.ah(a5)===a3&&a4.gE()===a5.gE()&&a4.gbm()===a5.gbm()&&a6>=0&&a7>=0){t=a4.X()
s=a5.X()
r=a4.a.gak()
q=a5.a.gak()
p=Math.min(a8,a1-a6)
o=t.length
n=s.$flags|0
m=b0.length
l=b1.length
k=a6*a3
j=0
for(;;){if(!(j<a9&&a7+j<a2))break
if(!(j<l))return A.a(b1,j)
i=b1[j]*r
h=(a7+j)*q+k
for(g=0;g<p;++g){if(!(g<m))return A.a(b0,g)
f=i+b0[g]*a3
for(e=0;e<a3;++e,h=d){d=h+1
c=f+e
if(!(c>=0&&c<o))return A.a(t,c)
c=t[c]
n&2&&A.b(s)
if(!(h>=0&&h<s.length))return A.a(s,h)
s[h]=c}}++j}return}for(o=b0.length,n=b1.length,b=null,j=0;j<a9;++j)for(a=a7+j,m=a>=a2,g=0;g<a8;++g){a0=a6+g
if(a0>=a1||m)continue
if(!(g<o))return A.a(b0,g)
l=b0[g]
if(!(j<n))return A.a(b1,j)
k=b1[j]
c=a4.a
b=c==null?null:c.K(l,k,b)
if(b==null)b=new A.J()
a5.bF(a0,a,b)}},
nK(a,b,c,d,e,f,g,h,i,j,k,a0){var t,s,r,q,p,o,n,m,l
for(t=g.length,s=h.length,r=null,q=0;q<f;++q)for(p=d+q,o=0;o<e;++o){if(!(o<t))return A.a(g,o)
n=g[o]
if(!(q<s))return A.a(h,q)
m=h[q]
l=a.a
r=l==null?null:l.K(n,m,r)
if(r==null)r=new A.J()
A.ov(b,c+o,p,r,i,!1,k,a0)}},
ov(a7,a8,a9,b0,b1,b2,b3,b4){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6
if(!a7.ej(a8,a9))return a7
if(b1===B.af||a7.gbm())if(a7.ej(a8,a9)){a7.aC(a8,a9).aD(b0)
return a7}t=b0.gY()
s=b0.gZ()
r=b0.ga2()
q=b0.gl(b0)<4?1:b0.gS()
if(q===0)return a7
p=a7.aC(a8,a9)
o=p.gY()
n=p.gZ()
m=p.ga2()
l=p.gS()
switch(b1.a){case 0:return a7
case 1:break
case 2:t=Math.max(o,t)
s=Math.max(n,s)
r=Math.max(m,r)
break
case 3:t=1-(1-t)*(1-o)
s=1-(1-s)*(1-n)
r=1-(1-r)*(1-m)
break
case 4:k=q*l
j=1-l
i=1-q
h=t*j+o*i
g=s*j+n*i
f=r*j+m*i
i=B.b.G(q,0.01,1)
j=q<0
e=j?0:1
d=B.b.G(t/i*e,0,0.99)
e=B.b.G(q,0.01,1)
i=j?0:1
c=B.b.G(s/e*i,0,0.99)
i=B.b.G(q,0.01,1)
j=j?0:1
b=B.b.G(r/i*j,0,0.99)
j=o*q
i=n*q
e=m*q
a=k<t*l+j?0:1
a0=k<s*l+i?0:1
a1=k<r*l+e?0:1
t=(k+h)*(1-a)+(j/(1-d)+h)*a
s=(k+g)*(1-a0)+(i/(1-c)+g)*a0
r=(k+f)*(1-a1)+(e/(1-b)+f)*a1
break
case 5:t=o+t
s=n+s
r=m+r
break
case 6:t=Math.min(o,t)
s=Math.min(n,s)
r=Math.min(m,r)
break
case 7:t=o*t
s=n*s
r=m*r
break
case 8:t=t!==0?1-(1-o)/t:0
s=s!==0?1-(1-n)/s:0
r=r!==0?1-(1-m)/r:0
break
case 9:j=1-l
i=1-q
e=t*j
a2=o*i
t=2*o<l?2*t*o+e+a2:q*l-2*(l-o)*(q-t)+e+a2
e=s*j
a2=n*i
s=2*n<l?2*s*n+e+a2:q*l-2*(l-n)*(q-s)+e+a2
j=r*j
i=m*i
r=2*m<l?2*r*m+j+i:q*l-2*(l-m)*(q-r)+j+i
break
case 10:j=l===0
if(j)t=0
else{i=o/l
t=o*(q*i+2*t*(1-i))+t*(1-l)+o*(1-q)}if(j)s=0
else{i=n/l
s=n*(q*i+2*s*(1-i))+s*(1-l)+n*(1-q)}if(j)r=0
else{j=m/l
r=m*(q*j+2*r*(1-j))+r*(1-l)+m*(1-q)}break
case 11:j=2*t
i=1-l
e=1-q
a2=t*i
a3=o*e
t=j<q?j*o+a2+a3:q*l-2*(l-o)*(q-t)+a2+a3
j=2*s
a2=s*i
a3=n*e
s=j<q?j*n+a2+a3:q*l-2*(l-n)*(q-s)+a2+a3
j=2*r
i=r*i
e=m*e
r=j<q?j*m+i+e:q*l-2*(l-m)*(q-r)+i+e
break
case 12:t=Math.abs(t-o)
s=Math.abs(s-n)
r=Math.abs(r-m)
break
case 13:t=o-t
s=n-s
r=m-r
break
case 14:t=t!==0?o/t:0
s=s!==0?n/s:0
r=r!==0?m/r:0
break}a4=1-q
a5=q+l*a4
a6=a5>0?1/a5:0
p.sY((t*q+o*l*a4)*a6)
p.sZ((s*q+n*l*a4)*a6)
p.sa2((r*q+m*l*a4)*a6)
p.sS(a5)
return a7},
cD(a,b){var t,s,r
try{s=a.$0()
return s}catch(r){t=A.cF(r)
if(t instanceof A.ex)throw r
throw A.h(A.x("Invalid image data: "+A.B(t)))}},
e8(a,b,c,d){var t
if(d)t=a<0||b<0
else t=a<1||b<1
if(t)throw A.h(A.x("Invalid image dimensions "+a+"x"+b))
if(c>0&&b!==0&&a>B.a.ai(c,b))throw A.h(A.x("Image dimensions "+a+"x"+b+" exceed the maximum of "+c+" pixels"))},
lj(a){if(a.c-a.d<2)return!1
return A.q(a,null,0).M()===19778},
lu(a){var t
if(a.length<8)return!1
t=A.z(a,!1,null,0)
if(t.A()!==20000630)return!1
if(t.F()!==2)return!1
if((t.b5()&4294967289)>>>0!==0)return!1
return!0},
ow(a){var t,s,r,q,p,o,n,m,l,k,j,i,h=null,g=268435456,f=A.lM(h)
if(f.au(a))return f
t=A.m8(h)
if(t.au(a))return t
s=new A.fK(g)
if(s.au(a))return s
r=new A.fh(g)
if(r.au(a))return r
q=new A.hp(g)
if(q.hl(A.z(a,!1,h,0),!0)!=null)return q
p=new A.hj(g)
if(p.au(a))return p
if(A.lu(a))return new A.fF(g)
o=A.li(!1,h)
if(o.au(a))return o
n=A.aB(A.lQ(h),h,!1,u.u)
m=new A.hg(new A.df(n,u.ha),g)
if(m.au(a))return m
l=new A.ho(g)
k=A.z(a,!1,h,0)
n=l.a=new A.f6(B.aa)
n.bo(k)
if(n.i1())return l
j=new A.fM(g)
if(j.au(a))return j
i=new A.hk(g)
if(i.au(a))return i
return h},
oM(b2,b3,b4,b5,b6){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1
if($.iK==null){t=new Uint8Array(768)
for(s=0;s<256;++s){r=256+s
if(!(r<768))return A.a(t,r)
t[r]=s}for(s=256;s<512;++s){r=256+s
if(!(r<768))return A.a(t,r)
t[r]=255}$.iK=t}for(r=b3.length,q=b6.$flags|0,s=0;s<64;++s){p=b4+s
if(!(p<r))return A.a(b3,p)
p=b3[p]
o=b2[s]
q&2&&A.b(b6)
if(!(s<64))return A.a(b6,s)
b6[s]=p*o}for(n=0,s=0;s<8;++s,n+=8){r=1+n
if(!(r<64))return A.a(b6,r)
p=b6[r]
o=!1
if(p===0){m=2+n
if(!(m<64))return A.a(b6,m)
if(b6[m]===0){m=3+n
if(!(m<64))return A.a(b6,m)
if(b6[m]===0){m=4+n
if(!(m<64))return A.a(b6,m)
if(b6[m]===0){m=5+n
if(!(m<64))return A.a(b6,m)
if(b6[m]===0){m=6+n
if(!(m<64))return A.a(b6,m)
if(b6[m]===0){o=7+n
if(!(o<64))return A.a(b6,o)
o=b6[o]===0}}}}}}if(o){if(!(n<64))return A.a(b6,n)
r=B.a.j(5793*b6[n]+512,10)
l=(r&2147483647)-((r&2147483648)>>>0)
q&2&&A.b(b6)
if(!(n<64))return A.a(b6,n)
b6[n]=l
r=n+1
if(!(r<64))return A.a(b6,r)
b6[r]=l
r=n+2
if(!(r<64))return A.a(b6,r)
b6[r]=l
r=n+3
if(!(r<64))return A.a(b6,r)
b6[r]=l
r=n+4
if(!(r<64))return A.a(b6,r)
b6[r]=l
r=n+5
if(!(r<64))return A.a(b6,r)
b6[r]=l
r=n+6
if(!(r<64))return A.a(b6,r)
b6[r]=l
r=n+7
if(!(r<64))return A.a(b6,r)
b6[r]=l
continue}if(!(n<64))return A.a(b6,n)
o=B.a.j(5793*b6[n]+128,8)
k=(o&2147483647)-((o&2147483648)>>>0)
o=4+n
if(!(o<64))return A.a(b6,o)
m=B.a.j(5793*b6[o]+128,8)
j=(m&2147483647)-((m&2147483648)>>>0)
m=2+n
if(!(m<64))return A.a(b6,m)
i=b6[m]
h=6+n
if(!(h<64))return A.a(b6,h)
g=b6[h]
f=7+n
if(!(f<64))return A.a(b6,f)
e=b6[f]
d=B.a.j(2896*(p-e)+128,8)
c=(d&2147483647)-((d&2147483648)>>>0)
e=B.a.j(2896*(p+e)+128,8)
b=(e&2147483647)-((e&2147483648)>>>0)
e=3+n
if(!(e<64))return A.a(b6,e)
p=b6[e]<<4
a=(p&2147483647)-((p&2147483648)>>>0)
p=5+n
if(!(p<64))return A.a(b6,p)
d=b6[p]<<4
a0=(d&2147483647)-((d&2147483648)>>>0)
d=B.a.j(k-j+1,1)
l=(d&2147483647)-((d&2147483648)>>>0)
d=B.a.j(k+j+1,1)
k=(d&2147483647)-((d&2147483648)>>>0)
d=B.a.j(i*3784+g*1567+128,8)
d=(d&2147483647)-((d&2147483648)>>>0)
a1=B.a.j(i*1567-g*3784+128,8)
i=(a1&2147483647)-((a1&2147483648)>>>0)
a1=B.a.j(c-a0+1,1)
a1=(a1&2147483647)-((a1&2147483648)>>>0)
a2=B.a.j(c+a0+1,1)
c=(a2&2147483647)-((a2&2147483648)>>>0)
a2=B.a.j(b+a+1,1)
a2=(a2&2147483647)-((a2&2147483648)>>>0)
a3=B.a.j(b-a+1,1)
a=(a3&2147483647)-((a3&2147483648)>>>0)
a3=B.a.j(k-d+1,1)
a3=(a3&2147483647)-((a3&2147483648)>>>0)
d=B.a.j(k+d+1,1)
k=(d&2147483647)-((d&2147483648)>>>0)
d=B.a.j(l-i+1,1)
d=(d&2147483647)-((d&2147483648)>>>0)
a4=B.a.j(l+i+1,1)
j=(a4&2147483647)-((a4&2147483648)>>>0)
a4=B.a.j(c*2276+a2*3406+2048,12)
l=(a4&2147483647)-((a4&2147483648)>>>0)
a2=B.a.j(c*3406-a2*2276+2048,12)
c=(a2&2147483647)-((a2&2147483648)>>>0)
a2=B.a.j(a*799+a1*4017+2048,12)
a2=(a2&2147483647)-((a2&2147483648)>>>0)
a1=B.a.j(a*4017-a1*799+2048,12)
a=(a1&2147483647)-((a1&2147483648)>>>0)
q&2&&A.b(b6)
if(!(n<64))return A.a(b6,n)
b6[n]=k+l
if(!(f<64))return A.a(b6,f)
b6[f]=k-l
if(!(r<64))return A.a(b6,r)
b6[r]=j+a2
if(!(h<64))return A.a(b6,h)
b6[h]=j-a2
if(!(m<64))return A.a(b6,m)
b6[m]=d+a
if(!(p<64))return A.a(b6,p)
b6[p]=d-a
if(!(e<64))return A.a(b6,e)
b6[e]=a3+c
if(!(o<64))return A.a(b6,o)
b6[o]=a3-c}for(s=0;s<8;++s){a5=8+s
a6=16+s
a7=24+s
a8=32+s
a9=40+s
b0=48+s
b1=56+s
r=b6[a5]
if(r===0&&b6[a6]===0&&b6[a7]===0&&b6[a8]===0&&b6[a9]===0&&b6[b0]===0&&b6[b1]===0){r=B.a.j(5793*b6[s]+8192,14)
l=(r&2147483647)-((r&2147483648)>>>0)
q&2&&A.b(b6)
if(!(s<64))return A.a(b6,s)
b6[s]=l
if(!(a5<64))return A.a(b6,a5)
b6[a5]=l
if(!(a6<64))return A.a(b6,a6)
b6[a6]=l
if(!(a7<64))return A.a(b6,a7)
b6[a7]=l
if(!(a8<64))return A.a(b6,a8)
b6[a8]=l
if(!(a9<64))return A.a(b6,a9)
b6[a9]=l
if(!(b0<64))return A.a(b6,b0)
b6[b0]=l
if(!(b1<64))return A.a(b6,b1)
b6[b1]=l
continue}p=B.a.j(5793*b6[s]+2048,12)
k=(p&2147483647)-((p&2147483648)>>>0)
p=B.a.j(5793*b6[a8]+2048,12)
j=(p&2147483647)-((p&2147483648)>>>0)
i=b6[a6]
g=b6[b0]
p=b6[b1]
o=B.a.j(2896*(r-p)+2048,12)
c=(o&2147483647)-((o&2147483648)>>>0)
p=B.a.j(2896*(r+p)+2048,12)
b=(p&2147483647)-((p&2147483648)>>>0)
a=b6[a7]
a0=b6[a9]
p=B.a.j(k-j+1,1)
l=(p&2147483647)-((p&2147483648)>>>0)
p=B.a.j(k+j+1,1)
k=(p&2147483647)-((p&2147483648)>>>0)
p=B.a.j(i*3784+g*1567+2048,12)
r=(p&2147483647)-((p&2147483648)>>>0)
p=B.a.j(i*1567-g*3784+2048,12)
i=(p&2147483647)-((p&2147483648)>>>0)
p=B.a.j(c-a0+1,1)
p=(p&2147483647)-((p&2147483648)>>>0)
o=B.a.j(c+a0+1,1)
c=(o&2147483647)-((o&2147483648)>>>0)
o=B.a.j(b+a+1,1)
o=(o&2147483647)-((o&2147483648)>>>0)
m=B.a.j(b-a+1,1)
a=(m&2147483647)-((m&2147483648)>>>0)
m=B.a.j(k-r+1,1)
m=(m&2147483647)-((m&2147483648)>>>0)
r=B.a.j(k+r+1,1)
k=(r&2147483647)-((r&2147483648)>>>0)
r=B.a.j(l-i+1,1)
r=(r&2147483647)-((r&2147483648)>>>0)
h=B.a.j(l+i+1,1)
j=(h&2147483647)-((h&2147483648)>>>0)
h=B.a.j(c*2276+o*3406+2048,12)
l=(h&2147483647)-((h&2147483648)>>>0)
o=B.a.j(c*3406-o*2276+2048,12)
c=(o&2147483647)-((o&2147483648)>>>0)
o=B.a.j(a*799+p*4017+2048,12)
o=(o&2147483647)-((o&2147483648)>>>0)
p=B.a.j(a*4017-p*799+2048,12)
a=(p&2147483647)-((p&2147483648)>>>0)
q&2&&A.b(b6)
if(!(s<64))return A.a(b6,s)
b6[s]=k+l
if(!(b1<64))return A.a(b6,b1)
b6[b1]=k-l
b6[a5]=j+o
b6[b0]=j-o
b6[a6]=r+a
b6[a9]=r-a
b6[a7]=m+c
b6[a8]=m-c}for(r=$.iK,q=b5.$flags|0,s=0;s<64;++s){r.toString
p=B.a.j(b6[s]+8,4)
p=384+((p&2147483647)-((p&2147483648)>>>0))
if(!(p>=0&&p<768))return A.a(r,p)
p=r[p]
q&2&&A.b(b5)
if(!(s<64))return A.a(b5,s)
b5[s]=p}},
e9(a,b){return(a&65535)*b+((a>>>16)*b&65535)*65536>>>0},
n5(a,b,c,d,e,f){A.n2(f,a,b,c,d,e,!0,f)},
n6(a,b,c,d,e,f){A.n3(f,a,b,c,d,e,!0,f)},
n4(a,b,c,d,e,f){A.n1(f,a,b,c,d,e,!0,f)},
cw(a,b,c,d,e){var t,s,r
for(t=0;t<d;++t){s=J.e(a.a,a.d+t)
r=J.e(b.a,b.d+t)
J.a7(c.a,c.d+t,s+r)}},
n2(a,b,c,d,e,f,g,h){var t,s,r=null,q=e*d,p=e+f,o=A.z(a,!1,r,q),n=A.z(h,!1,r,q),m=A.q(n,r,0)
if(e===0){n.i(0,0,J.e(o.a,o.d))
A.cw(A.q(o,r,1),m,A.q(n,r,1),b-1,!0)
m.d+=d
o.d+=d
n.d+=d
e=1}for(t=-d,s=b-1;e<p;){A.cw(o,A.q(m,r,t),n,1,!0)
A.cw(A.q(o,r,1),m,A.q(n,r,1),s,!0);++e
m.d+=d
o.d+=d
n.d+=d}},
n3(a,b,c,d,e,f,g,h){var t=null,s=e*d,r=e+f,q=A.z(a,!1,t,s),p=A.z(h,!1,t,s),o=A.q(p,t,0)
if(e===0){p.i(0,0,J.e(q.a,q.d))
A.cw(A.q(q,t,1),o,A.q(p,t,1),b-1,!0)
q.d+=d
p.d+=d
e=1}else o.d-=d
while(e<r){A.cw(q,o,p,b,!0);++e
o.d+=d
q.d+=d
p.d+=d}},
n1(a,b,c,d,e,f,g,h){var t,s,r,q,p,o=null,n=e*d,m=e+f,l=A.z(a,!1,o,n),k=A.z(h,!1,o,n),j=A.q(k,o,0)
if(e===0){k.i(0,0,J.e(l.a,l.d))
A.cw(A.q(l,o,1),j,A.q(k,o,1),b-1,!0)
j.d+=d
l.d+=d
k.d+=d
e=1}for(t=-d;e<m;){A.cw(l,A.q(j,o,t),k,1,!0)
for(s=1;s<b;++s){r=s-d
q=J.e(j.a,j.d+(s-1))+J.e(j.a,j.d+r)-J.e(j.a,j.d+(r-1))
if((q&4294967040)>>>0===0)p=q
else p=q<0?0:255
r=J.e(l.a,l.d+s)
J.a7(k.a,k.d+s,r+p)}++e
j.d+=d
l.d+=d
k.d+=d}},
ah(a){var t,s,r,q=a.a
if(q==null)return 0
t=q.gaU()
if(t==null)t=0
s=t*q.c
if((s&7)!==0)return 0
r=B.a.j(s,3)
return q.gak()===a.gN()*r?r:0},
oQ(a,b,c,d){var t,s,r,q,p,o,n
for(t=a.length,s=a.$flags|0,r=0;r<d;++r){q=b+r
if(!(q>=0&&q<t))return A.a(a,q)
p=a[q]
o=c+r
if(!(o>=0&&o<t))return A.a(a,o)
n=a[o]
s&2&&A.b(a)
a[q]=n
a[o]=p}},
kF(a,b,c,d){var t,s
for(t=b+(c-1)*d,s=b;s<t;s+=d,t-=d)A.oQ(a,s,t,d)},
iN(a){var t,s="ifd0"
if(!a.gb3().k(0,s).a.aa(274)||a.gb3().k(0,s).gbn()===1)return A.aJ(a,!1,!1)
switch(a.gb3().k(0,s).gbn()){case 2:t=A.i9(A.aJ(a,!1,!1))
break
case 3:t=A.ox(A.aJ(a,!1,!1),B.bI)
break
case 4:t=A.kx(A.aJ(a,!1,!1))
break
case 5:t=A.i9(A.i6(a,90,B.q))
break
case 6:t=A.i6(a,90,B.q)
break
case 7:t=A.i9(A.i6(a,-90,B.q))
break
case 8:t=A.i6(a,-90,B.q)
break
default:t=A.aJ(a,!1,!1)
break}t.e=A.cT(a.gb3())
t.gb3().k(0,s).sbn(null)
return t},
os(a0,a1,a2,a3,a4){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=null
a3=B.a.h(B.a.G(a3,0,a0.gN()-1))
a4=B.a.h(B.a.G(a4,0,a0.gP()-1))
if(a3+a2>a0.gN())a2=a0.gN()-a3
if(a4+a1>a0.gP())a1=a0.gP()-a4
t=a0.gal().length
for(s=u.g,r=a,q=0;q<t;++q){p=a0.x
if(p===$)p=a0.x=A.m([],s)
if(!(q<p.length))return A.a(p,q)
o=p[q]
n=r==null
m=n?a:r.bZ()
if(m==null)m=A.cZ(o,a1,!0,a2)
if(n)r=m
l=A.ah(o)
n=!1
if(l>0)if(A.ah(m)===l){n=m.a
n=n==null?a:n.gE()
if(n==null)n=B.h
k=o.a
k=k==null?a:k.gE()
n=n===(k==null?B.h:k)}if(n){n=o.a
j=n==null?a:J.F(n.gu(n))
if(j==null){n=o.a
n=n==null?a:n.gu(n)
if(n==null)n=B.e.gu(new Uint8Array(0))
j=J.F(n)}n=m.a
i=n==null?a:J.F(n.gu(n))
if(i==null){n=m.a
n=n==null?a:n.gu(n)
if(n==null)n=B.e.gu(new Uint8Array(0))
i=J.F(n)}h=o.a.gak()
g=a2*l
for(n=a3*l,f=0;f<a1;f=e){e=f+1
B.e.a0(i,f*g,e*g,j,(a4+f)*h+n)}}else for(n=m.a,n=n.gI(n);n.H();){d=n.gV()
k=d.gaL()
c=d.gaM()
b=o.a
k=b==null?a:b.K(a3+k,a4+c,a)
d.aD(k==null?new A.J():k)}}r.toString
return r},
i6(a8,a9,b0){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6=null,a7=B.a.a7(a9,360)
if(a8.gbm())b0=B.q
if(B.a.a7(a7,90)===0)switch(B.a.a1(a7,90)){case 1:return A.of(a8)
case 2:return A.od(a8)
case 3:return A.oe(a8)
default:return A.aJ(a8,!1,!1)}t=a7*3.141592653589793/180
s=Math.cos(t)
r=Math.sin(t)
q=a8.gN()
p=a8.gN()
o=a8.gP()
n=a8.gP()
m=0.5*a8.gN()
l=0.5*a8.gP()
o=Math.abs(q*s)+Math.abs(o*r)
k=0.5*o
n=Math.abs(p*r)+Math.abs(n*s)
j=0.5*n
i=a8.gal().length
for(q=u.g,h=a6,g=0;g<i;++g){f=a8.x
if(f===$)f=a8.x=A.m([],q)
if(!(g<f.length))return A.a(f,g)
e=f[g]
p=h==null
d=p?a6:h.bZ()
if(d==null){c=B.b.h(o)
d=A.cZ(a8,B.b.h(n),!0,c)}if(p)h=d
for(p=d.a,p=p.gI(p);p.H();){b=p.gV()
a=b.gaL()
a0=b.gaM()
c=a-k
a1=a0-j
a2=m+c*s+a1*r
a3=l-c*r+a1*s
c=!1
if(a2>=0)if(a3>=0){a1=e.a
a4=a1==null
a5=a4?a6:a1.a
if(a2<(a5==null?0:a5)){c=a4?a6:a1.b
c=a3<(c==null?0:c)}}if(c)d.bF(a,a0,e.d6(a2,a3,b0))}}h.toString
return h},
of(a){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=null
for(t=a.gal(),s=t.length,r=c,q=0;q<t.length;t.length===s||(0,A.a1)(t),++q){p=t[q]
o=r==null
n=o?c:r.bZ()
if(n==null){m=p.a
l=m==null
k=l?c:m.b
if(k==null)k=0
m=l?c:m.a
n=A.cZ(p,m==null?0:m,!0,k)}if(o)r=n
o=p.a
o=o==null?c:o.b
j=(o==null?0:o)-1
i=A.ah(p)
if(i>0&&A.ah(n)===i){o=p.a
m=o==null
l=m?c:o.a
h=-(l==null?0:l)*i
g=m?c:J.F(o.gu(o))
if(g==null){o=p.a
o=o==null?c:o.gu(o)
if(o==null)o=B.e.gu(new Uint8Array(0))
g=J.F(o)}o=n.a
f=o==null?c:J.F(o.gu(o))
if(f==null){o=n.a
o=o==null?c:o.gu(o)
if(o==null)o=B.e.gu(new Uint8Array(0))
f=J.F(o)}e=0
for(;;){o=n.a
m=o==null
l=m?c:o.b
if(!(e<(l==null?0:l)))break
l=p.a
l=l==null?c:l.a
if(l==null)l=0
k=m?c:o.a
if(k==null)k=0
o=m?c:o.a
if(o==null)o=0
A.iJ(g,(j*l+e)*i,h,f,e*k*i,o,i);++e}continue}e=0
for(;;){o=n.a
o=o==null?c:o.b
if(!(e<(o==null?0:o)))break
d=0
for(;;){o=n.a
o=o==null?c:o.a
if(!(d<(o==null?0:o)))break
o=p.a
o=o==null?c:o.K(e,j-d,c)
n.bF(d,e,o==null?new A.J():o);++d}++e}}r.toString
return r},
od(a){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=null
for(t=a.gal(),s=t.length,r=d,q=0;q<t.length;t.length===s||(0,A.a1)(t),++q){p=t[q]
o=p.a
n=o==null
m=n?d:o.a
l=(m==null?0:m)-1
o=n?d:o.b
k=(o==null?0:o)-1
o=r==null
j=o?d:r.bZ()
if(j==null)j=A.aJ(p,!0,!0)
if(o)r=j
i=A.ah(p)
if(i>0&&A.ah(j)===i){o=p.a
n=o==null
m=n?d:o.a
if(m==null)m=0
h=n?d:o.b
g=m*(h==null?0:h)
o=n?d:J.F(o.gu(o))
if(o==null){o=p.a
o=o==null?d:o.gu(o)
if(o==null)o=B.e.gu(new Uint8Array(0))
o=J.F(o)}n=j.a
n=n==null?d:J.F(n.gu(n))
if(n==null){n=j.a
n=n==null?d:n.gu(n)
if(n==null)n=B.e.gu(new Uint8Array(0))
n=J.F(n)}A.iJ(o,(g-1)*i,-i,n,0,g,i)
continue}f=0
for(;;){o=j.a
o=o==null?d:o.b
if(!(f<(o==null?0:o)))break
o=k-f
e=0
for(;;){n=j.a
n=n==null?d:n.a
if(!(e<(n==null?0:n)))break
n=p.a
n=n==null?d:n.K(l-e,o,d)
j.bF(e,f,n==null?new A.J():n);++e}++f}}r.toString
return r},
oe(a){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=null
for(t=a.gal(),s=t.length,r=c,q=0;q<t.length;t.length===s||(0,A.a1)(t),++q){p=t[q]
o=a.a
o=o==null?c:o.a
n=(o==null?0:o)-1
o=r==null
m=o?c:r.bZ()
if(m==null){l=p.a
k=l==null
j=k?c:l.b
if(j==null)j=0
l=k?c:l.a
m=A.cZ(p,l==null?0:l,!0,j)}if(o)r=m
i=A.ah(p)
o=!1
if(i>0)if(A.ah(m)===i){o=p.a
o=o==null?c:o.a
if(o==null)o=0
l=a.a
l=l==null?c:l.a
o=o===(l==null?0:l)}if(o){o=p.a
l=o==null
k=l?c:o.a
h=(k==null?0:k)*i
g=l?c:J.F(o.gu(o))
if(g==null){o=p.a
o=o==null?c:o.gu(o)
if(o==null)o=B.e.gu(new Uint8Array(0))
g=J.F(o)}o=m.a
f=o==null?c:J.F(o.gu(o))
if(f==null){o=m.a
o=o==null?c:o.gu(o)
if(o==null)o=B.e.gu(new Uint8Array(0))
f=J.F(o)}e=0
for(;;){o=m.a
l=o==null
k=l?c:o.b
if(!(e<(k==null?0:k)))break
k=l?c:o.a
if(k==null)k=0
o=l?c:o.a
if(o==null)o=0
A.iJ(g,(n-e)*i,h,f,e*k*i,o,i);++e}continue}e=0
for(;;){o=m.a
o=o==null?c:o.b
if(!(e<(o==null?0:o)))break
o=n-e
d=0
for(;;){l=m.a
l=l==null?c:l.a
if(!(d<(l==null?0:l)))break
l=p.a
l=l==null?c:l.K(o,d,c)
m.bF(d,e,l==null?new A.J():l);++d}++e}}r.toString
return r},
iJ(a,b,c,d,e,f,g){var t,s,r,q,p,o
for(t=a.length,s=d.$flags|0,r=0;r<f;++r,b+=c)for(q=0;q<g;++q,e=p){p=e+1
o=b+q
if(!(o>=0&&o<t))return A.a(a,o)
o=a[o]
s&2&&A.b(d)
if(!(e>=0&&e<d.length))return A.a(d,e)
d[e]=o}},
oT(a){var t
$.j0().i(0,0,a)
t=$.l5()
if(0>=t.length)return A.a(t,0)
return t[0]},
kG(a,b,c,d){return(B.a.G(a,0,255)|B.a.G(b,0,255)<<8|B.a.G(c,0,255)<<16|B.a.G(d,0,255)<<24)>>>0},
aF(a,b,c){var t,s,r,q,p,o=b.gl(b),n=b.gE(),m=a.gT(),l=m==null?null:m.gE()
if(l==null)l=a.gE()
t=a.gl(a)
if(o===1){s=a.gl(a)>2?a.ga8():a.k(0,0)
b.i(0,0,A.cC(!B.bj.bc(0,l)?B.b.aF(s):s,l,n))}else if(o===2){s=t>2?a.ga8():a.k(0,0)
b.i(0,0,A.cC(!B.bj.bc(0,l)?B.b.aF(s):s,l,n))
b.i(0,1,A.cC(t===2?a.k(0,1):a.gn(),l,n))}else if(o<=t)for(r=0;r<o;++r)b.i(0,r,A.cC(a.k(0,r),l,n))
else if(t===2){q=A.cC(a.k(0,0),l,n)
if(o===3){b.i(0,0,q)
b.i(0,1,q)
b.i(0,2,q)}else{c=A.cC(a.k(0,1),l,n)
b.i(0,0,q)
b.i(0,1,q)
b.i(0,2,q)
b.i(0,3,c)}}else{for(r=0;r<t;++r)b.i(0,r,A.cC(a.k(0,r),l,n))
p=t===1?b.k(0,0):0
for(r=t;r<o;++r)b.i(0,r,r===3?c:p)}return b},
ag(a,b,c,d,e){var t,s,r=a.gT(),q=r==null?null:r.gE()
if(q==null)q=a.gE()
r=e==null
t=r?null:e.gE()
c=t==null?c:t
if(c==null)c=a.gE()
t=r?null:e.gl(e)
d=t==null?d:t
if(d==null)d=a.gl(a)
if(b==null)b=0
if(c===q&&d===a.gl(a)){if(r)return a.L()
e.aD(a)
return e}switch(c.a){case 3:if(r)s=new A.bs(new Uint8Array(d))
else s=e
return A.aF(a,s,b)
case 0:return A.aF(a,r?new A.bn(d,0):e,b)
case 1:return A.aF(a,r?new A.bp(d,0):e,b)
case 2:if(r){r=d<3?1:2
s=new A.br(d,new Uint8Array(r))}else s=e
return A.aF(a,s,b)
case 4:if(r)s=new A.bo(new Uint16Array(d))
else s=e
return A.aF(a,s,b)
case 5:if(r)s=new A.bq(new Uint32Array(d))
else s=e
return A.aF(a,s,b)
case 6:if(r)s=new A.bm(new Int8Array(d))
else s=e
return A.aF(a,s,b)
case 7:if(r)s=new A.bk(new Int16Array(d))
else s=e
return A.aF(a,s,b)
case 8:if(r)s=new A.bl(new Int32Array(d))
else s=e
return A.aF(a,s,b)
case 9:if(r)s=new A.bh(new Uint16Array(d))
else s=e
return A.aF(a,s,b)
case 10:if(r)s=new A.bi(new Float32Array(d))
else s=e
return A.aF(a,s,b)
case 11:if(r)s=new A.bj(new Float64Array(d))
else s=e
return A.aF(a,s,b)}},
R(a){return 0.299*a.gm()+0.587*a.gq()+0.114*a.gt()},
C(a){var t,s,r,q=$.iZ()
q.$flags&2&&A.b(q)
q[0]=a
q=$.l2()
if(0>=q.length)return A.a(q,0)
t=q[0]
if(a===0)return t>>>16
if($.P==null)A.T()
s=t>>>23&511
q=$.jf.hi()
if(!(s<q.length))return A.a(q,s)
s=q[s]
if(s!==0){r=t&8388607
return s+(r+4095+(r>>>13&1)>>>13)}return A.lv(t)},
lv(a){var t,s,r=a>>>16&32768,q=(a>>>23&255)-112,p=a&8388607
if(q<=0){if(q<-10)return r
p|=8388608
t=14-q
return(r|B.a.c6(p+(B.a.a9(1,t-1)-1)+(B.a.aj(p,t)&1),t))>>>0}else if(q===143)if(p===0)return r|31744
else{p=p>>>13
s=p===0?1:0
return r|p|s|31744}else{p=p+4095+(p>>>13&1)
if((p&8388608)!==0){++q
p=0}if(q>30)return r|31744
return(r|q<<10|p>>>13)>>>0}},
T(){var t,s,r,q,p,o=$.P
if(o!=null)return o
t=new Uint32Array(65536)
$.P=J.j5(B.n.gu(t),0,null)
o=new Uint16Array(512)
$.jf.b=o
for(s=0;s<256;++s){r=(s&255)-112
if(r<=0||r>=30){o[s]=0
q=(s|256)>>>0
if(!(q<512))return A.a(o,q)
o[q]=0}else{q=r<<10>>>0
o[s]=q
p=(s|256)>>>0
if(!(p<512))return A.a(o,p)
o[p]=(q|32768)>>>0}}for(s=0;s<65536;++s)t[s]=A.lw(s)
o=$.P
o.toString
return o},
lw(a){var t,s=a>>>15&1,r=a>>>10&31,q=a&1023
if(r===0)if(q===0)return s<<31>>>0
else{while((q&1024)===0){q=q<<1;--r}++r
q&=4294966271}else if(r===31){t=s<<31
if(q===0)return(t|2139095040)>>>0
else return(t|q<<13|2139095040)>>>0}return(s<<31|r+112<<23|q<<13)>>>0}},B={}
var w=[A,J,B]
var $={}
A.ix.prototype={}
J.ez.prototype={
U(a,b){return a===b},
gD(a){return A.dE(a)},
B(a){return"Instance of '"+A.eZ(a)+"'"},
gap(a){return A.c6(A.iL(this))}}
J.eF.prototype={
B(a){return String(a)},
gD(a){return a?519018:218159},
gap(a){return A.c6(u.y)},
$iH:1,
$iar:1}
J.db.prototype={
U(a,b){return null==b},
B(a){return"null"},
gD(a){return 0},
$iH:1}
J.dd.prototype={$iV:1}
J.b8.prototype={
gD(a){return 0},
B(a){return String(a)}}
J.eW.prototype={}
J.dL.prototype={}
J.aN.prototype={
B(a){var t=a[$.kJ()]
if(t==null)t=a[$.iU()]
if(t==null)return this.eJ(a)
return"JavaScript function for "+J.eb(t)},
$ibu:1}
J.co.prototype={
gD(a){return 0},
B(a){return String(a)}}
J.cp.prototype={
gD(a){return 0},
B(a){return String(a)}}
J.u.prototype={
R(a,b){A.ax(a).c.a(b)
a.$flags&1&&A.b(a,29)
a.push(b)},
cl(a){a.$flags&1&&A.b(a,"clear","clear")
a.length=0},
es(a,b){return A.dI(a,0,A.ks(b,"count",u.q),A.ax(a).c)},
bx(a,b){return A.dI(a,b,null,A.ax(a).c)},
bO(a,b){if(!(b>=0&&b<a.length))return A.a(a,b)
return a[b]},
by(a,b,c){if(b<0||b>a.length)throw A.h(A.aa(b,0,a.length,"start",null))
if(c==null)c=a.length
else if(c<b||c>a.length)throw A.h(A.aa(c,b,a.length,"end",null))
if(b===c)return A.m([],A.ax(a))
return A.m(a.slice(b,c),A.ax(a))},
gem(a){var t=a.length
if(t>0)return a[t-1]
throw A.h(A.iw())},
a0(a,b,c,d,e){var t,s,r,q
A.ax(a).p("d<1>").a(d)
a.$flags&2&&A.b(a,5)
A.aD(b,c,a.length)
t=c-b
if(t===0)return
A.c_(e,"skipCount")
s=d
r=J.Z(s)
if(e+t>r.gl(s))throw A.h(A.jv())
if(e<b)for(q=t-1;q>=0;--q)a[b+q]=r.k(s,e+q)
else for(q=0;q<t;++q)a[b+q]=r.k(s,e+q)},
ao(a,b,c,d){var t,s,r=A.ax(a)
r.p("1?").a(d)
a.$flags&2&&A.b(a,"fillRange")
A.aD(b,c,a.length)
t=d==null?r.c.a(d):d
for(s=b;s<c;++s)a[s]=t},
hR(a,b){var t,s
A.ax(a).p("ar(1)").a(b)
t=a.length
for(s=0;s<t;++s){if(!b.$1(a[s]))return!1
if(a.length!==t)throw A.h(A.b2(a))}return!0},
bc(a,b){var t
for(t=0;t<a.length;++t)if(J.fx(a[t],b))return!0
return!1},
gek(a){return a.length!==0},
B(a){return A.fU(a,"[","]")},
gI(a){return new J.cJ(a,a.length,A.ax(a).p("cJ<1>"))},
gD(a){return A.dE(a)},
gl(a){return a.length},
sl(a,b){a.$flags&1&&A.b(a,"set length","change the length of")
if(b<0)throw A.h(A.aa(b,0,null,"newLength",null))
if(b>a.length)A.ax(a).c.a(null)
a.length=b},
k(a,b){if(!(b>=0&&b<a.length))throw A.h(A.i7(a,b))
return a[b]},
i(a,b,c){A.ax(a).c.a(c)
a.$flags&2&&A.b(a)
if(!(b>=0&&b<a.length))throw A.h(A.i7(a,b))
a[b]=c},
$ia5:1,
$id:1,
$ir:1}
J.eE.prototype={
ik(a){var t,s,r
if(!Array.isArray(a))return null
t=a.$flags|0
if((t&4)!==0)s="const, "
else if((t&2)!==0)s="unmodifiable, "
else s=(t&1)!==0?"fixed, ":""
r="Instance of '"+A.eZ(a)+"'"
if(s==="")return r
return r+" ("+s+"length: "+a.length+")"}}
J.fW.prototype={}
J.cJ.prototype={
gV(){var t=this.d
return t==null?this.$ti.c.a(t):t},
H(){var t,s=this,r=s.a,q=r.length
if(s.b!==q){r=A.a1(r)
throw A.h(r)}t=s.c
if(t>=q){s.d=null
return!1}s.d=r[t]
s.c=t+1
return!0},
$iy:1}
J.dc.prototype={
cV(a,b){var t
if(a<b)return-1
else if(a>b)return 1
else if(a===b){if(a===0){t=this.gd3(b)
if(this.gd3(a)===t)return 0
if(this.gd3(a))return-1
return 1}return 0}else if(isNaN(a)){if(isNaN(b))return 0
return 1}else return-1},
gd3(a){return a===0?1/a<0:a<0},
h(a){var t
if(a>=-2147483648&&a<=2147483647)return a|0
if(isFinite(a)){t=a<0?Math.ceil(a):Math.floor(a)
return t+0}throw A.h(A.aU(""+a+".toInt()"))},
aO(a){var t,s
if(a>=0){if(a<=2147483647){t=a|0
return a===t?t:t+1}}else if(a>=-2147483648)return a|0
s=Math.ceil(a)
if(isFinite(s))return s
throw A.h(A.aU(""+a+".ceil()"))},
aF(a){var t,s
if(a>=0){if(a<=2147483647)return a|0}else if(a>=-2147483648){t=a|0
return a===t?t:t-1}s=Math.floor(a)
if(isFinite(s))return s
throw A.h(A.aU(""+a+".floor()"))},
bw(a){if(a>0){if(a!==1/0)return Math.round(a)}else if(a>-1/0)return 0-Math.round(0-a)
throw A.h(A.aU(""+a+".round()"))},
G(a,b,c){if(this.cV(b,c)>0)throw A.h(A.be(b))
if(this.cV(a,b)<0)return b
if(this.cV(a,c)>0)return c
return a},
d5(a,b){var t,s,r,q,p
if(b<2||b>36)throw A.h(A.aa(b,2,36,"radix",null))
t=a.toString(b)
s=t.length
r=s-1
if(!(r>=0))return A.a(t,r)
if(t.charCodeAt(r)!==41)return t
q=/^([\da-z]+)(?:\.([\da-z]+))?\(e\+(\d+)\)$/.exec(t)
if(q==null)A.S(A.aU("Unexpected toString result: "+t))
s=q.length
if(1>=s)return A.a(q,1)
t=q[1]
if(3>=s)return A.a(q,3)
p=+q[3]
s=q[2]
if(s!=null){t+=s
p-=s.length}return t+B.l.cu("0",p)},
B(a){if(a===0&&1/a<0)return"-0.0"
else return""+a},
gD(a){var t,s,r,q,p=a|0
if(a===p)return p&536870911
t=Math.abs(a)
s=Math.log(t)/0.6931471805599453|0
r=Math.pow(2,s)
q=t<1?t/r:r/t
return((q*9007199254740992|0)+(q*3542243181176521|0))*599197+s*1259&536870911},
a7(a,b){var t=a%b
if(t===0)return 0
if(t>0)return t
if(b<0)return t-b
else return t+b},
ai(a,b){A.ke(b)
if((a|0)===a)if(b>=1||b<-1)return a/b|0
return this.dY(a,b)},
a1(a,b){return(a|0)===a?a/b|0:this.dY(a,b)},
dY(a,b){var t=a/b
if(t>=-2147483648&&t<=2147483647)return t|0
if(t>0){if(t!==1/0)return Math.floor(t)}else if(t>-1/0)return Math.ceil(t)
throw A.h(A.aU("Result of truncating division is "+A.B(t)+": "+A.B(a)+" ~/ "+b))},
a9(a,b){if(b<0)throw A.h(A.be(b))
return b>31?0:a<<b>>>0},
O(a,b){return b>31?0:a<<b>>>0},
c6(a,b){var t
if(b<0)throw A.h(A.be(b))
if(a>0)t=this.a3(a,b)
else{t=b>31?31:b
t=a>>t>>>0}return t},
j(a,b){var t
if(a>0)t=this.a3(a,b)
else{t=b>31?31:b
t=a>>t>>>0}return t},
aj(a,b){if(0>b)throw A.h(A.be(b))
return this.a3(a,b)},
a3(a,b){return b>31?0:a>>>b},
gap(a){return A.c6(u.n)},
$iE:1,
$il:1}
J.da.prototype={
az(a,b){var t=this.a9(1,b-1)
return((a&t-1)>>>0)-((a&t)>>>0)},
gec(a){var t,s=a<0?-a-1:a,r=s
for(t=32;r>=4294967296;){r=this.a1(r,4294967296)
t+=32}return t-Math.clz32(r)},
gap(a){return A.c6(u.q)},
$iH:1,
$ii:1}
J.eG.prototype={
gap(a){return A.c6(u.V)},
$iH:1}
J.cn.prototype={
da(a,b){var t=b.length
if(t>a.length)return!1
return b===a.substring(0,t)},
bH(a,b,c){return a.substring(b,A.aD(b,c,a.length))},
ev(a){var t,s,r,q=a.trim(),p=q.length
if(p===0)return q
if(0>=p)return A.a(q,0)
if(q.charCodeAt(0)===133){t=J.lJ(q,1)
if(t===p)return""}else t=0
s=p-1
if(!(s>=0))return A.a(q,s)
r=q.charCodeAt(s)===133?J.lK(q,s):p
if(t===0&&r===p)return q
return q.substring(t,r)},
cu(a,b){var t,s
if(0>=b)return""
if(b===1||a.length===0)return a
if(b!==b>>>0)throw A.h(B.bF)
for(t=a,s="";;){if((b&1)===1)s=t+s
b=b>>>1
if(b===0)break
t+=t}return s},
B(a){return a},
gD(a){var t,s,r
for(t=a.length,s=0,r=0;r<t;++r){s=s+a.charCodeAt(r)&536870911
s=s+((s&524287)<<10)&536870911
s^=s>>6}s=s+((s&67108863)<<3)&536870911
s^=s>>11
return s+((s&16383)<<15)&536870911},
gap(a){return A.c6(u.N)},
gl(a){return a.length},
$ia5:1,
$iH:1,
$ijF:1,
$iG:1}
A.hP.prototype={
R(a,b){u.L.a(b)
B.c.R(this.b,b)
this.a=this.a+b.length},
ie(){var t,s,r,q,p,o,n,m=this,l=m.a
if(l===0)return $.kZ()
t=m.b
s=t.length
if(s===1){if(0>=s)return A.a(t,0)
r=t[0]
m.a=0
B.c.cl(t)
return r}r=new Uint8Array(l)
for(q=0,p=0;p<t.length;t.length===s||(0,A.a1)(t),++p,q=n){o=t[p]
n=q+o.length
B.e.aq(r,q,n,o)}m.a=0
B.c.cl(t)
return r},
gl(a){return this.a}}
A.cq.prototype={
B(a){return"LateInitializationError: "+this.a}}
A.ay.prototype={
gl(a){return this.a.length},
k(a,b){var t=this.a
if(!(b>=0&&b<t.length))return A.a(t,b)
return t.charCodeAt(b)}}
A.hm.prototype={}
A.cQ.prototype={}
A.aO.prototype={
gI(a){var t=this
return new A.bK(t,t.gl(t),A.k(t).p("bK<aO.E>"))},
gb4(a){return this.gl(this)===0}}
A.dH.prototype={
gfw(){var t=J.b0(this.a),s=this.c
if(s==null||s>t)return t
return s},
ghw(){var t=J.b0(this.a),s=this.b
if(s>t)return t
return s},
gl(a){var t,s=J.b0(this.a),r=this.b
if(r>=s)return 0
t=this.c
if(t==null||t>=s)return s-r
return t-r},
bO(a,b){var t=this,s=t.ghw()+b
if(b<0||s>=t.gfw())throw A.h(A.fS(b,t.gl(0),t,null,"index"))
return J.lc(t.a,s)},
bx(a,b){var t,s,r=this
A.c_(b,"count")
t=r.b+b
s=r.c
if(s!=null&&t>=s)return new A.cR(r.$ti.p("cR<1>"))
return A.dI(r.a,t,s,r.$ti.c)}}
A.bK.prototype={
gV(){var t=this.d
return t==null?this.$ti.c.a(t):t},
H(){var t,s=this,r=s.a,q=J.Z(r),p=q.gl(r)
if(s.b!==p)throw A.h(A.b2(r))
t=s.c
if(t>=p){s.d=null
return!1}s.d=q.bO(r,t);++s.c
return!0},
$iy:1}
A.dU.prototype={
gI(a){return new A.dV(J.io(this.a),this.b,this.$ti.p("dV<1>"))}}
A.dV.prototype={
H(){var t,s
for(t=this.a,s=this.b;t.H();)if(s.$1(t.gV()))return!0
return!1},
gV(){return this.a.gV()},
$iy:1}
A.cR.prototype={
gI(a){return B.by},
gl(a){return 0}}
A.cS.prototype={
H(){return!1},
gV(){throw A.h(A.iw())},
$iy:1}
A.ab.prototype={}
A.aT.prototype={
i(a,b,c){A.k(this).p("aT.E").a(c)
throw A.h(A.aU("Cannot modify an unmodifiable list"))},
a0(a,b,c,d,e){A.k(this).p("d<aT.E>").a(d)
throw A.h(A.aU("Cannot modify an unmodifiable list"))},
aq(a,b,c,d){return this.a0(0,b,c,d,0)},
ao(a,b,c,d){A.k(this).p("aT.E?").a(d)
throw A.h(A.aU("Cannot modify an unmodifiable list"))}}
A.cv.prototype={}
A.cO.prototype={
gb4(a){return this.gl(this)===0},
B(a){return A.iC(this)},
$iaP:1}
A.dW.prototype={
gV(){var t=this.d
return t==null?this.$ti.c.a(t):t},
H(){var t=this,s=t.c
if(s>=t.b){t.d=null
return!1}t.d=t.a[s]
t.c=s+1
return!0},
$iy:1}
A.bv.prototype={
bL(){var t=this,s=t.$map
if(s==null){s=new A.bI(t.$ti.p("bI<1,2>"))
A.kw(t.a,s)
t.$map=s}return s},
k(a,b){return this.bL().k(0,b)},
bl(a,b){this.$ti.p("~(1,2)").a(b)
this.bL().bl(0,b)},
gc2(){var t=this.bL()
return new A.bJ(t,A.k(t).p("bJ<1>"))},
gl(a){return this.bL().a}}
A.cP.prototype={}
A.cU.prototype={
gl(a){return this.a.length},
gI(a){var t=this.a
return new A.dW(t,t.length,this.$ti.p("dW<1>"))},
bL(){var t,s,r,q,p=this,o=p.$map
if(o==null){o=new A.bI(p.$ti.p("bI<1,1>"))
for(t=p.a,s=t.length,r=0;r<t.length;t.length===s||(0,A.a1)(t),++r){q=t[r]
o.i(0,q,q)}p.$map=o}return o},
bc(a,b){return this.bL().aa(b)}}
A.dF.prototype={}
A.hq.prototype={
bd(a){var t,s,r=this,q=new RegExp(r.a).exec(a)
if(q==null)return null
t=Object.create(null)
s=r.b
if(s!==-1)t.arguments=q[s+1]
s=r.c
if(s!==-1)t.argumentsExpr=q[s+1]
s=r.d
if(s!==-1)t.expr=q[s+1]
s=r.e
if(s!==-1)t.method=q[s+1]
s=r.f
if(s!==-1)t.receiver=q[s+1]
return t}}
A.ds.prototype={
B(a){return"Null check operator used on a null value"}}
A.eM.prototype={
B(a){var t,s=this,r="NoSuchMethodError: method not found: '",q=s.b
if(q==null)return"NoSuchMethodError: "+s.a
t=s.c
if(t==null)return r+q+"' ("+s.a+")"
return r+q+"' on '"+t+"' ("+s.a+")"}}
A.fb.prototype={
B(a){var t=this.a
return t.length===0?"Error":"Error: "+t}}
A.hb.prototype={
B(a){return"Throw of null ('"+(this.a===null?"null":"undefined")+"' from JavaScript)"}}
A.b1.prototype={
B(a){var t=this.constructor,s=t==null?null:t.name
return"Closure '"+A.kI(s==null?"unknown":s)+"'"},
$ibu:1,
gis(){return this},
$C:"$1",
$R:1,
$D:null}
A.eg.prototype={$C:"$0",$R:0}
A.eh.prototype={$C:"$2",$R:2}
A.f5.prototype={}
A.f4.prototype={
B(a){var t=this.$static_name
if(t==null)return"Closure of unknown static method"
return"Closure '"+A.kI(t)+"'"}}
A.cb.prototype={
U(a,b){if(b==null)return!1
if(this===b)return!0
if(!(b instanceof A.cb))return!1
return this.$_target===b.$_target&&this.a===b.a},
gD(a){return(A.iS(this.a)^A.dE(this.$_target))>>>0},
B(a){return"Closure '"+this.$_name+"' of "+("Instance of '"+A.eZ(this.a)+"'")}}
A.f3.prototype={
B(a){return"RuntimeError: "+this.a}}
A.aA.prototype={
gl(a){return this.a},
gb4(a){return this.a===0},
gc2(){return new A.bJ(this,A.k(this).p("bJ<1>"))},
aa(a){var t,s
if(typeof a=="string"){t=this.b
if(t==null)return!1
return t[a]!=null}else if(typeof a=="number"&&(a&0x3fffffff)===a){s=this.c
if(s==null)return!1
return s[a]!=null}else return this.hX(a)},
hX(a){var t=this.d
if(t==null)return!1
return this.c1(this.dC(t,a),a)>=0},
k(a,b){var t,s,r,q,p=null
if(typeof b=="string"){t=this.b
if(t==null)return p
s=t[b]
r=s==null?p:s.b
return r}else if(typeof b=="number"&&(b&0x3fffffff)===b){q=this.c
if(q==null)return p
s=q[b]
r=s==null?p:s.b
return r}else return this.hY(b)},
hY(a){var t,s,r=this.d
if(r==null)return null
t=this.dC(r,a)
s=this.c1(t,a)
if(s<0)return null
return t[s].b},
i(a,b,c){var t,s,r=this,q=A.k(r)
q.c.a(b)
q.y[1].a(c)
if(typeof b=="string"){t=r.b
r.di(t==null?r.b=r.cL():t,b,c)}else if(typeof b=="number"&&(b&0x3fffffff)===b){s=r.c
r.di(s==null?r.c=r.cL():s,b,c)}else r.i_(b,c)},
i_(a,b){var t,s,r,q,p=this,o=A.k(p)
o.c.a(a)
o.y[1].a(b)
t=p.d
if(t==null)t=p.d=p.cL()
s=p.cn(a)
r=t[s]
if(r==null)t[s]=[p.cM(a,b)]
else{q=p.c1(r,a)
if(q>=0)r[q].b=b
else r.push(p.cM(a,b))}},
bR(a,b){var t=this
if(typeof b=="string")return t.dS(t.b,b)
else if(typeof b=="number"&&(b&0x3fffffff)===b)return t.dS(t.c,b)
else return t.hZ(b)},
hZ(a){var t,s,r,q,p=this,o=p.d
if(o==null)return null
t=p.cn(a)
s=o[t]
r=p.c1(s,a)
if(r<0)return null
q=s.splice(r,1)[0]
p.e_(q)
if(s.length===0)delete o[t]
return q.b},
bl(a,b){var t,s,r=this
A.k(r).p("~(1,2)").a(b)
t=r.e
s=r.r
while(t!=null){b.$2(t.a,t.b)
if(s!==r.r)throw A.h(A.b2(r))
t=t.c}},
di(a,b,c){var t,s=A.k(this)
s.c.a(b)
s.y[1].a(c)
t=a[b]
if(t==null)a[b]=this.cM(b,c)
else t.b=c},
dS(a,b){var t
if(a==null)return null
t=a[b]
if(t==null)return null
this.e_(t)
delete a[b]
return t.b},
dI(){this.r=this.r+1&1073741823},
cM(a,b){var t=this,s=A.k(t),r=new A.h7(s.c.a(a),s.y[1].a(b))
if(t.e==null)t.e=t.f=r
else{s=t.f
s.toString
r.d=s
t.f=s.c=r}++t.a
t.dI()
return r},
e_(a){var t=this,s=a.d,r=a.c
if(s==null)t.e=r
else s.c=r
if(r==null)t.f=s
else r.d=s;--t.a
t.dI()},
cn(a){return J.bg(a)&1073741823},
dC(a,b){return a[this.cn(b)]},
c1(a,b){var t,s
if(a==null)return-1
t=a.length
for(s=0;s<t;++s)if(J.fx(a[s].a,b))return s
return-1},
B(a){return A.iC(this)},
cL(){var t=Object.create(null)
t["<non-identifier-key>"]=t
delete t["<non-identifier-key>"]
return t},
$iiA:1}
A.h7.prototype={}
A.bJ.prototype={
gl(a){return this.a.a},
gb4(a){return this.a.a===0},
gI(a){var t=this.a
return new A.M(t,t.r,t.e,this.$ti.p("M<1>"))}}
A.M.prototype={
gV(){return this.d},
H(){var t,s=this,r=s.a
if(s.b!==r.r)throw A.h(A.b2(r))
t=s.c
if(t==null){s.d=null
return!1}else{s.d=t.a
s.c=t.c
return!0}},
$iy:1}
A.h8.prototype={
gl(a){return this.a.a},
gI(a){var t=this.a
return new A.a6(t,t.r,t.e,this.$ti.p("a6<1>"))}}
A.a6.prototype={
gV(){return this.d},
H(){var t,s=this,r=s.a
if(s.b!==r.r)throw A.h(A.b2(r))
t=s.c
if(t==null){s.d=null
return!1}else{s.d=t.b
s.c=t.c
return!0}},
$iy:1}
A.bI.prototype={
cn(a){return A.oq(a)&1073741823},
c1(a,b){var t,s
if(a==null)return-1
t=a.length
for(s=0;s<t;++s)if(J.fx(a[s].a,b))return s
return-1}}
A.ic.prototype={
$1(a){return this.a(a)},
$S:7}
A.id.prototype={
$2(a,b){return this.a(a,b)},
$S:12}
A.ie.prototype={
$1(a){return this.a(A.aL(a))},
$S:13}
A.hQ.prototype={
hi(){var t=this.b
if(t===this)throw A.h(A.jA(""))
return t}}
A.bL.prototype={
gap(a){return B.iY},
ck(a,b,c){A.af(a,b,c)
return c==null?new Uint8Array(a,b):new Uint8Array(a,b,c)},
eb(a){return this.ck(a,0,null)},
e8(a,b,c){A.af(a,b,c)
return c==null?new Int8Array(a,b):new Int8Array(a,b,c)},
cj(a,b,c){A.af(a,b,c)
c=B.a.a1(a.byteLength-b,2)
return new Uint16Array(a,b,c)},
e9(a){return this.cj(a,0,null)},
e6(a,b,c){A.af(a,b,c)
c=B.a.a1(a.byteLength-b,2)
return new Int16Array(a,b,c)},
ea(a,b,c){A.af(a,b,c)
c=B.a.a1(a.byteLength-b,4)
return new Uint32Array(a,b,c)},
e7(a,b,c){A.af(a,b,c)
c=B.a.a1(a.byteLength-b,4)
return new Int32Array(a,b,c)},
e5(a,b,c){A.af(a,b,c)
c=B.a.a1(a.byteLength-b,4)
return new Float32Array(a,b,c)},
e4(a,b,c){A.af(a,b,c)
return c==null?new DataView(a,b):new DataView(a,b,c)},
$iH:1,
$ibL:1}
A.dm.prototype={
gu(a){if(((a.$flags|0)&2)!==0)return new A.i0(a.buffer)
else return a.buffer},
fO(a,b,c,d){var t=A.aa(b,0,c,d,null)
throw A.h(t)},
dq(a,b,c,d){if(b>>>0!==b||b>c)this.fO(a,b,c,d)}}
A.i0.prototype={
ck(a,b,c){var t=A.m5(this.a,b,c)
t.$flags=3
return t},
eb(a){return this.ck(0,0,null)},
e8(a,b,c){var t=A.m_(this.a,b,c)
t.$flags=3
return t},
cj(a,b,c){var t=A.m1(this.a,b,c)
t.$flags=3
return t},
e9(a){return this.cj(0,0,null)},
e6(a,b,c){var t=A.lW(this.a,b,c)
t.$flags=3
return t},
ea(a,b,c){var t=A.m3(this.a,b,c)
t.$flags=3
return t},
e7(a,b,c){var t=A.lY(this.a,b,c)
t.$flags=3
return t},
e5(a,b,c){var t=A.lV(this.a,b,c)
t.$flags=3
return t},
e4(a,b,c){var t=A.lT(this.a,b,c)
t.$flags=3
return t}}
A.eR.prototype={
gap(a){return B.iZ},
$iH:1}
A.a0.prototype={
gl(a){return a.length},
hs(a,b,c,d,e){var t,s,r
u.gu.a(d)
t=a.length
this.dq(a,b,t,"start")
this.dq(a,c,t,"end")
if(b>c)throw A.h(A.aa(b,0,c,null,null))
s=c-b
if(e<0)throw A.h(A.ca(e))
r=d.length
if(r-e<s)throw A.h(A.mg("Not enough elements"))
if(e!==0||r!==s)d=d.subarray(e,e+s)
a.set(d,b)},
$ia5:1,
$iam:1}
A.dl.prototype={
k(a,b){A.aY(b,a,a.length)
return a[b]},
i(a,b,c){A.kd(c)
a.$flags&2&&A.b(a)
A.aY(b,a,a.length)
a[b]=c},
a0(a,b,c,d,e){u.l.a(d)
a.$flags&2&&A.b(a,5)
this.de(a,b,c,d,e)},
aq(a,b,c,d){return this.a0(a,b,c,d,0)},
$id:1,
$ir:1}
A.ao.prototype={
i(a,b,c){A.o(c)
a.$flags&2&&A.b(a)
A.aY(b,a,a.length)
a[b]=c},
a0(a,b,c,d,e){u.Y.a(d)
a.$flags&2&&A.b(a,5)
if(u.bc.b(d)){this.hs(a,b,c,d,e)
return}this.de(a,b,c,d,e)},
aq(a,b,c,d){return this.a0(a,b,c,d,0)},
$id:1,
$ir:1}
A.dg.prototype={
gap(a){return B.j_},
$iH:1,
$ifH:1}
A.dh.prototype={
gap(a){return B.j0},
$iH:1,
$iiq:1}
A.di.prototype={
gap(a){return B.j1},
k(a,b){A.aY(b,a,a.length)
return a[b]},
by(a,b,c){return new Int16Array(a.subarray(b,A.fs(b,c,a.length)))},
$iH:1,
$ibG:1}
A.dj.prototype={
gap(a){return B.j2},
k(a,b){A.aY(b,a,a.length)
return a[b]},
$iH:1,
$iiu:1}
A.dk.prototype={
gap(a){return B.j3},
k(a,b){A.aY(b,a,a.length)
return a[b]},
$iH:1,
$iiv:1}
A.dn.prototype={
gap(a){return B.j5},
k(a,b){A.aY(b,a,a.length)
return a[b]},
$iH:1,
$ihs:1}
A.dp.prototype={
gap(a){return B.j6},
k(a,b){A.aY(b,a,a.length)
return a[b]},
$iH:1,
$idK:1}
A.dq.prototype={
gap(a){return B.j7},
gl(a){return a.length},
k(a,b){A.aY(b,a,a.length)
return a[b]},
$iH:1}
A.bM.prototype={
gap(a){return B.j8},
gl(a){return a.length},
k(a,b){A.aY(b,a,a.length)
return a[b]},
by(a,b,c){return new Uint8Array(a.subarray(b,A.fs(b,c,a.length)))},
eH(a,b){return this.by(a,b,null)},
$iH:1,
$ibM:1,
$iaK:1}
A.e_.prototype={}
A.e0.prototype={}
A.e1.prototype={}
A.e2.prototype={}
A.aE.prototype={
p(a){return A.i_(v.typeUniverse,this,a)},
c8(a){return A.nt(v.typeUniverse,this,a)}}
A.fl.prototype={}
A.fq.prototype={
B(a){return A.ap(this.a,null)}}
A.fj.prototype={
B(a){return this.a}}
A.e4.prototype={}
A.dX.prototype={
gI(a){var t=this,s=new A.dY(t,t.r,t.$ti.p("dY<1>"))
s.c=t.e
return s},
gl(a){return this.a},
R(a,b){var t,s,r=this
r.$ti.c.a(b)
if(typeof b=="string"&&b!=="__proto__"){t=r.b
return r.dr(t==null?r.b=A.iG():t,b)}else if(typeof b=="number"&&(b&1073741823)===b){s=r.c
return r.dr(s==null?r.c=A.iG():s,b)}else return r.f0(b)},
f0(a){var t,s,r,q=this
q.$ti.c.a(a)
t=q.d
if(t==null)t=q.d=A.iG()
s=J.bg(a)&1073741823
r=t[s]
if(r==null)t[s]=[q.cD(a)]
else{if(q.fD(r,a)>=0)return!1
r.push(q.cD(a))}return!0},
dr(a,b){this.$ti.c.a(b)
if(u.br.a(a[b])!=null)return!1
a[b]=this.cD(b)
return!0},
cD(a){var t=this,s=new A.fn(t.$ti.c.a(a))
if(t.e==null)t.e=t.f=s
else t.f=t.f.b=s;++t.a
t.r=t.r+1&1073741823
return s},
fD(a,b){var t,s
if(a==null)return-1
t=a.length
for(s=0;s<t;++s)if(J.fx(a[s].a,b))return s
return-1}}
A.fn.prototype={}
A.dY.prototype={
gV(){var t=this.d
return t==null?this.$ti.c.a(t):t},
H(){var t=this,s=t.c,r=t.a
if(t.b!==r.r)throw A.h(A.b2(r))
else if(s==null){t.d=null
return!1}else{t.d=t.$ti.p("1?").a(s.a)
t.c=s.b
return!0}},
$iy:1}
A.h9.prototype={
$2(a,b){this.a.i(0,this.b.a(a),this.c.a(b))},
$S:14}
A.D.prototype={
gI(a){return new A.bK(a,this.gl(a),A.aG(a).p("bK<D.E>"))},
bO(a,b){return this.k(a,b)},
gek(a){return this.gl(a)!==0},
bc(a,b){var t,s=this.gl(a)
for(t=0;t<s;++t){if(this.k(a,t)===b)return!0
if(s!==this.gl(a))throw A.h(A.b2(a))}return!1},
bx(a,b){return A.dI(a,b,null,A.aG(a).p("D.E"))},
es(a,b){return A.dI(a,0,A.ks(b,"count",u.q),A.aG(a).p("D.E"))},
by(a,b,c){var t,s=this.gl(a)
if(c==null)c=s
A.aD(b,c,s)
A.aD(b,c,this.gl(a))
t=A.aG(a).p("D.E")
t=A.p(A.dI(a,b,c,t),t)
return t},
ao(a,b,c,d){var t,s,r=A.aG(a)
r.p("D.E?").a(d)
t=d==null?r.p("D.E").a(d):d
A.aD(b,c,this.gl(a))
for(s=b;s<c;++s)this.i(a,s,t)},
a0(a,b,c,d,e){var t,s,r
A.aG(a).p("d<D.E>").a(d)
A.aD(b,c,this.gl(a))
t=c-b
if(t===0)return
A.c_(e,"skipCount")
s=J.Z(d)
if(e+t>s.gl(d))throw A.h(A.jv())
if(e<b)for(r=t-1;r>=0;--r)this.i(a,b+r,s.k(d,e+r))
else for(r=0;r<t;++r)this.i(a,b+r,s.k(d,e+r))},
aq(a,b,c,d){return this.a0(a,b,c,d,0)},
d7(a,b,c){A.aG(a).p("d<D.E>").a(c)
this.aq(a,b,b+c.length,c)},
B(a){return A.fU(a,"[","]")},
$id:1,
$ir:1}
A.an.prototype={
bl(a,b){var t,s,r,q=A.k(this)
q.p("~(an.K,an.V)").a(b)
for(t=this.gc2(),t=t.gI(t),q=q.p("an.V");t.H();){s=t.gV()
r=this.k(0,s)
b.$2(s,r==null?q.a(r):r)}},
gl(a){var t=this.gc2()
return t.gl(t)},
gb4(a){var t=this.gc2()
return t.gb4(t)},
B(a){return A.iC(this)},
$iaP:1}
A.ha.prototype={
$2(a,b){var t,s=this.a
if(!s.a)this.b.a+=", "
s.a=!1
s=this.b
t=A.B(a)
s.a=(s.a+=t)+": "
t=A.B(b)
s.a+=t},
$S:8}
A.df.prototype={
gI(a){var t=this
return new A.dZ(t,t.c,t.d,t.b,t.$ti.p("dZ<1>"))},
gb4(a){return this.b===this.c},
gl(a){return(this.c-this.b&this.a.length-1)>>>0},
bO(a,b){var t,s,r=this,q=r.gl(0)
if(0>b||b>=q)A.S(A.fS(b,q,r,null,"index"))
q=r.a
t=q.length
s=(r.b+b&t-1)>>>0
if(!(s>=0&&s<t))return A.a(q,s)
s=q[s]
return s==null?r.$ti.c.a(s):s},
hD(a,b){var t,s,r,q,p,o,n,m,l=this,k=l.$ti
k.p("d<1>").a(b)
t=b.length
s=l.gl(0)
r=s+t
q=l.a
p=q.length
if(r>=p){o=A.aB(A.lR(r+(r>>>1)),null,!1,k.p("1?"))
l.c=l.hC(o)
l.a=o
l.b=0
B.c.a0(o,s,r,b,0)
l.c+=t}else{k=l.c
n=p-k
if(t<n){B.c.a0(q,k,k+t,b,0)
l.c+=t}else{m=t-n
B.c.a0(q,k,k+n,b,0)
B.c.a0(l.a,0,m,b,n)
l.c=m}}++l.d},
B(a){return A.fU(this,"{","}")},
er(){var t,s,r=this,q=r.b
if(q===r.c)throw A.h(A.iw());++r.d
t=r.a
if(!(q<t.length))return A.a(t,q)
s=t[q]
if(s==null)s=r.$ti.c.a(s)
B.c.i(t,q,null)
r.b=(r.b+1&r.a.length-1)>>>0
return s},
hC(a){var t,s,r,q,p,o=this
o.$ti.p("r<1?>").a(a)
t=o.b
s=o.c
r=o.a
if(t<=s){q=s-t
B.c.a0(a,0,q,r,t)
return q}else{p=r.length-t
B.c.a0(a,0,p,r,t)
B.c.a0(a,p,p+o.c,o.a,0)
return o.c+p}},
$imd:1}
A.dZ.prototype={
gV(){var t=this.e
return t==null?this.$ti.c.a(t):t},
H(){var t,s,r=this,q=r.a
if(r.c!==q.d)A.S(A.b2(q))
t=r.d
if(t===r.b){r.e=null
return!1}q=q.a
s=q.length
if(!(t<s))return A.a(q,t)
r.e=q[t]
r.d=(t+1&s-1)>>>0
return!0},
$iy:1}
A.bb.prototype={
B(a){return A.fU(this,"{","}")},
$id:1}
A.e3.prototype={}
A.i2.prototype={
$0(){var t,s
try{t=new TextDecoder("utf-8",{fatal:true})
return t}catch(s){}return null},
$S:9}
A.i1.prototype={
$0(){var t,s
try{t=new TextDecoder("utf-8",{fatal:false})
return t}catch(s){}return null},
$S:9}
A.hY.prototype={
bv(a){var t,s,r,q
u.L.a(a)
t=a.length
s=A.aD(0,null,t)
for(r=0;r<s;++r){if(!(r<t))return A.a(a,r)
q=a[r]
if((q&4294967040)!==0){if(!this.a)throw A.h(A.b3("Invalid value in input: "+q,null,null))
return this.f4(a,0,s)}}return A.cu(a,0,s)},
f4(a,b,c){var t,s,r,q
u.L.a(a)
for(t=a.length,s=b,r="";s<c;++s){if(!(s<t))return A.a(a,s)
q=a[s]
r+=A.Q((q&4294967040)!==0?65533:q)}return r.charCodeAt(0)==0?r:r}}
A.cK.prototype={
gcm(){return B.bx}}
A.fA.prototype={
bv(a){var t
u.L.a(a)
t=a.length
if(t===0)return""
t=new A.hO("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/").hQ(a,0,t,!0)
t.toString
return A.cu(t,0,null)}}
A.hO.prototype={
hQ(a,b,c,d){var t,s,r,q,p
u.L.a(a)
t=this.a
s=(t&3)+(c-b)
r=B.a.a1(s,3)
q=r*4
if(s-r*3>0)q+=4
p=new Uint8Array(q)
this.a=A.na(this.b,a,b,c,!0,p,0,t)
if(q>0)return p
return null}}
A.fz.prototype={
bv(a){var t,s,r,q=A.aD(0,null,a.length)
if(0===q)return new Uint8Array(0)
t=new A.hN()
s=t.cW(a,0,q)
s.toString
r=t.a
if(r<-1)A.S(A.b3("Missing padding character",a,q))
if(r>0)A.S(A.b3("Invalid length, must be multiple of four",a,q))
t.a=-1
return s}}
A.hN.prototype={
cW(a,b,c){var t,s=this,r=s.a
if(r<0){s.a=A.k_(a,b,c,r)
return null}if(b===c)return new Uint8Array(0)
t=A.n7(a,b,c,r)
s.a=A.n9(a,b,c,t,0,s.a)
return t}}
A.aj.prototype={}
A.el.prototype={}
A.em.prototype={}
A.de.prototype={
B(a){var t=A.en(this.a)
return(this.b!=null?"Converting object to an encodable object failed:":"Converting object did not return an encodable object:")+" "+t}}
A.eO.prototype={
B(a){return"Cyclic error in JSON stringify"}}
A.eN.prototype={
eh(a,b){var t=A.nd(a,this.gcm().b,null)
return t},
gcm(){return B.bY}}
A.h5.prototype={}
A.hV.prototype={
eA(a){var t,s,r,q,p,o,n=a.length
for(t=this.c,s=0,r=0;r<n;++r){q=a.charCodeAt(r)
if(q>92){if(q>=55296){p=q&64512
if(p===55296){o=r+1
o=!(o<n&&(a.charCodeAt(o)&64512)===56320)}else o=!1
if(!o)if(p===56320){p=r-1
p=!(p>=0&&(a.charCodeAt(p)&64512)===55296)}else p=!1
else p=!0
if(p){if(r>s)t.a+=B.l.bH(a,s,r)
s=r+1
p=A.Q(92)
t.a+=p
p=A.Q(117)
t.a+=p
p=A.Q(100)
t.a+=p
p=q>>>8&15
p=A.Q(p<10?48+p:87+p)
t.a+=p
p=q>>>4&15
p=A.Q(p<10?48+p:87+p)
t.a+=p
p=q&15
p=A.Q(p<10?48+p:87+p)
t.a+=p}}continue}if(q<32){if(r>s)t.a+=B.l.bH(a,s,r)
s=r+1
p=A.Q(92)
t.a+=p
switch(q){case 8:p=A.Q(98)
t.a+=p
break
case 9:p=A.Q(116)
t.a+=p
break
case 10:p=A.Q(110)
t.a+=p
break
case 12:p=A.Q(102)
t.a+=p
break
case 13:p=A.Q(114)
t.a+=p
break
default:p=A.Q(117)
t.a+=p
p=A.Q(48)
t.a=(t.a+=p)+p
p=q>>>4&15
p=A.Q(p<10?48+p:87+p)
t.a+=p
p=q&15
p=A.Q(p<10?48+p:87+p)
t.a+=p
break}}else if(q===34||q===92){if(r>s)t.a+=B.l.bH(a,s,r)
s=r+1
p=A.Q(92)
t.a+=p
p=A.Q(q)
t.a+=p}}if(s===0)t.a+=a
else if(s<n)t.a+=B.l.bH(a,s,n)},
cB(a){var t,s,r,q
for(t=this.a,s=t.length,r=0;r<s;++r){q=t[r]
if(a==null?q==null:a===q)throw A.h(new A.eO(a,null))}B.c.R(t,a)},
cs(a){var t,s,r,q,p=this
if(p.ex(a))return
p.cB(a)
try{t=p.b.$1(a)
if(!p.ex(t)){r=A.jz(a,null,p.gdL())
throw A.h(r)}r=p.a
if(0>=r.length)return A.a(r,-1)
r.pop()}catch(q){s=A.cF(q)
r=A.jz(a,s,p.gdL())
throw A.h(r)}},
ex(a){var t,s,r=this
if(typeof a=="number"){if(!isFinite(a))return!1
r.c.a+=B.b.B(a)
return!0}else if(a===!0){r.c.a+="true"
return!0}else if(a===!1){r.c.a+="false"
return!0}else if(a==null){r.c.a+="null"
return!0}else if(typeof a=="string"){t=r.c
t.a+='"'
r.eA(a)
t.a+='"'
return!0}else if(u.j.b(a)){r.cB(a)
r.iq(a)
t=r.a
if(0>=t.length)return A.a(t,-1)
t.pop()
return!0}else if(u.eO.b(a)){r.cB(a)
s=r.ir(a)
t=r.a
if(0>=t.length)return A.a(t,-1)
t.pop()
return s}else return!1},
iq(a){var t,s,r=this.c
r.a+="["
t=J.Z(a)
if(t.gek(a)){this.cs(t.k(a,0))
for(s=1;s<t.gl(a);++s){r.a+=","
this.cs(t.k(a,s))}}r.a+="]"},
ir(a){var t,s,r,q,p,o,n=this,m={}
if(a.gb4(a)){n.c.a+="{}"
return!0}t=a.gl(a)*2
s=A.aB(t,null,!1,u.X)
r=m.a=0
m.b=!0
a.bl(0,new A.hW(m,s))
if(!m.b)return!1
q=n.c
q.a+="{"
for(p='"';r<t;r+=2,p=',"'){q.a+=p
n.eA(A.aL(s[r]))
q.a+='":'
o=r+1
if(!(o<t))return A.a(s,o)
n.cs(s[o])}q.a+="}"
return!0}}
A.hW.prototype={
$2(a,b){var t,s
if(typeof a!="string")this.a.b=!1
t=this.b
s=this.a
B.c.i(t,s.a++,a)
B.c.i(t,s.a++,b)},
$S:8}
A.hU.prototype={
gdL(){var t=this.c.a
return t.charCodeAt(0)==0?t:t}}
A.eP.prototype={
eg(a){var t
u.L.a(a)
t=B.bZ.bv(a)
return t}}
A.h6.prototype={}
A.fc.prototype={
hL(a,b){u.L.a(a)
return(b===!0?B.ja:B.j9).bv(a)}}
A.fd.prototype={
bv(a){return new A.fr(this.a).ds(u.L.a(a),0,null,!0)}}
A.fr.prototype={
ds(a,b,c,d){var t,s,r,q,p,o,n,m=this
u.L.a(a)
t=A.aD(b,c,a.length)
if(b===t)return""
if(a instanceof Uint8Array){s=a
r=s
q=0}else{r=A.nx(a,b,t)
t-=b
q=b
b=0}if(t-b>=15){p=m.a
o=A.nw(p,r,b,t)
if(o!=null){if(!p)return o
if(o.indexOf("\ufffd")<0)return o}}o=m.cF(r,b,t,!0)
p=m.b
if((p&1)!==0){n=A.ny(p)
m.b=0
throw A.h(A.b3(n,a,q+m.c))}return o},
cF(a,b,c,d){var t,s,r=this
if(c-b>1000){t=B.a.a1(b+c,2)
s=r.cF(a,b,t,!1)
if((r.b&1)!==0)return s
return s+r.cF(a,t,c,d)}return r.hN(a,b,c,d)},
hN(a,b,c,a0){var t,s,r,q,p,o,n,m,l=this,k="AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFFFFFFFFFFFFFFFFGGGGGGGGGGGGGGGGHHHHHHHHHHHHHHHHHHHHHHHHHHHIHHHJEEBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKCCCCCCCCCCCCDCLONNNMEEEEEEEEEEE",j=" \x000:XECCCCCN:lDb \x000:XECCCCCNvlDb \x000:XECCCCCN:lDb AAAAA\x00\x00\x00\x00\x00AAAAA00000AAAAA:::::AAAAAGG000AAAAA00KKKAAAAAG::::AAAAA:IIIIAAAAA000\x800AAAAA\x00\x00\x00\x00 AAAAA",i=65533,h=l.b,g=l.c,f=new A.c0(""),e=b+1,d=a.length
if(!(b>=0&&b<d))return A.a(a,b)
t=a[b]
A:for(s=l.a;;){for(;;e=p){if(!(t>=0&&t<256))return A.a(k,t)
r=k.charCodeAt(t)&31
g=h<=32?t&61694>>>r:(t&63|g<<6)>>>0
q=h+r
if(!(q>=0&&q<144))return A.a(j,q)
h=j.charCodeAt(q)
if(h===0){q=A.Q(g)
f.a+=q
if(e===c)break A
break}else if((h&1)!==0){if(s)switch(h){case 69:case 67:q=A.Q(i)
f.a+=q
break
case 65:q=A.Q(i)
f.a+=q;--e
break
default:q=A.Q(i)
f.a=(f.a+=q)+q
break}else{l.b=h
l.c=e-1
return""}h=0}if(e===c)break A
p=e+1
if(!(e>=0&&e<d))return A.a(a,e)
t=a[e]}p=e+1
if(!(e>=0&&e<d))return A.a(a,e)
t=a[e]
if(t<128){for(;;){if(!(p<c)){o=c
break}n=p+1
if(!(p>=0&&p<d))return A.a(a,p)
t=a[p]
if(t>=128){o=n-1
p=n
break}p=n}if(o-e<20)for(m=e;m<o;++m){if(!(m<d))return A.a(a,m)
q=A.Q(a[m])
f.a+=q}else{q=A.cu(a,e,o)
f.a+=q}if(o===c)break A
e=p}else e=p}if(a0&&h>32)if(s){d=A.Q(i)
f.a+=d}else{l.b=77
l.c=c
return""}l.b=h
l.c=g
d=f.a
return d.charCodeAt(0)==0?d:d}}
A.hR.prototype={
B(a){return this.ad()}}
A.L.prototype={}
A.ec.prototype={
B(a){var t=this.a
if(t!=null)return"Assertion failed: "+A.en(t)
return"Assertion failed"}}
A.dJ.prototype={}
A.aI.prototype={
gcH(){return"Invalid argument"+(!this.a?"(s)":"")},
gcG(){return""},
B(a){var t=this,s=t.c,r=s==null?"":" ("+s+")",q=t.d,p=q==null?"":": "+A.B(q),o=t.gcH()+r+p
if(!t.a)return o
return o+t.gcG()+": "+A.en(t.gd1())},
gd1(){return this.b}}
A.aQ.prototype={
gd1(){return A.kf(this.b)},
gcH(){return"RangeError"},
gcG(){var t,s=this.e,r=this.f
if(s==null)t=r!=null?": Not less than or equal to "+A.B(r):""
else if(r==null)t=": Not greater than or equal to "+A.B(s)
else if(r>s)t=": Not in inclusive range "+A.B(s)+".."+A.B(r)
else t=r<s?": Valid value range is empty":": Only valid value is "+A.B(s)
return t}}
A.ey.prototype={
gd1(){return A.o(this.b)},
gcH(){return"RangeError"},
gcG(){if(A.o(this.b)<0)return": index must not be negative"
var t=this.f
if(t===0)return": no indices are valid"
return": index should be less than "+t},
$iaQ:1,
gl(a){return this.f}}
A.dM.prototype={
B(a){return"Unsupported operation: "+this.a}}
A.fa.prototype={
B(a){return"UnimplementedError: "+this.a}}
A.ct.prototype={
B(a){return"Bad state: "+this.a}}
A.ej.prototype={
B(a){var t=this.a
if(t==null)return"Concurrent modification during iteration."
return"Concurrent modification during iteration: "+A.en(t)+"."}}
A.eS.prototype={
B(a){return"Out of Memory"},
$iL:1}
A.dG.prototype={
B(a){return"Stack Overflow"},
$iL:1}
A.ac.prototype={
B(a){var t,s,r,q,p,o,n,m,l,k,j,i=this.a,h=""!==i?"FormatException: "+i:"FormatException",g=this.c,f=this.b
if(typeof f=="string"){if(g!=null)t=g<0||g>f.length
else t=!1
if(t)g=null
if(g==null){if(f.length>78)f=B.l.bH(f,0,75)+"..."
return h+"\n"+f}for(s=f.length,r=1,q=0,p=!1,o=0;o<g;++o){if(!(o<s))return A.a(f,o)
n=f.charCodeAt(o)
if(n===10){if(q!==o||!p)++r
q=o+1
p=!1}else if(n===13){++r
q=o+1
p=!0}}h=r>1?h+(" (at line "+r+", character "+(g-q+1)+")\n"):h+(" (at character "+(g+1)+")\n")
for(o=g;o<s;++o){if(!(o>=0))return A.a(f,o)
n=f.charCodeAt(o)
if(n===10||n===13){s=o
break}}m=""
if(s-q>78){l="..."
if(g-q<75){k=q+75
j=q}else{if(s-g<75){j=s-75
k=s
l=""}else{j=g-36
k=g+36}m="..."}}else{k=s
j=q
l=""}return h+m+B.l.bH(f,j,k)+l+"\n"+B.l.cu(" ",g-j+m.length)+"^\n"}else return g!=null?h+(" (at offset "+A.B(g)+")"):h}}
A.d.prototype={
gl(a){var t,s=this.gI(this)
for(t=0;s.H();)++t
return t},
bO(a,b){var t,s
A.c_(b,"index")
t=this.gI(this)
for(s=b;t.H();){if(s===0)return t.gV();--s}throw A.h(A.fS(b,b-s,this,null,"index"))},
B(a){return A.lH(this,"(",")")}}
A.dr.prototype={
gD(a){return A.N.prototype.gD.call(this,0)},
B(a){return"null"}}
A.N.prototype={$iN:1,
U(a,b){return this===b},
gD(a){return A.dE(this)},
B(a){return"Instance of '"+A.eZ(this)+"'"},
gap(a){return A.oA(this)},
toString(){return this.B(this)}}
A.c0.prototype={
gl(a){return this.a.length},
B(a){var t=this.a
return t.charCodeAt(0)==0?t:t},
$imh:1}
A.ep.prototype={
B(a){return"Expando:null"}}
A.fL.prototype={
eM(a0,a1){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=this,a=a0.length
for(t=0;t<a;++t){s=a0[t]
if(s>b.b)b.b=s
if(s<b.c)b.c=s}s=b.b
if(s>15)throw A.h(B.bK)
r=s+1
q=new Uint16Array(r)
for(p=0;p<a;++p){o=a0[p]
if(o!==0){if(!(o>=0&&o<r))return A.a(q,o)
n=q[o]
if(!(o<r))return A.a(q,o)
q[o]=n+1}}for(m=1,l=1;l<=s;++l){m=(m<<1>>>0)-q[l]
if(m<0)throw A.h(B.bO)}if(m>0)r=s>(a1?0:1)
else r=!1
if(r)throw A.h(B.bM)
k=B.a.a9(1,s)
s=b.a=new Uint32Array(k)
for(r=b.b,n=a0.length,j=1,i=0,h=2;j<=r;){for(g=j<<16,t=0;t<a;++t){if(!(t<n))return A.a(a0,t)
if(a0[t]===j){for(f=i,e=0,d=0;d<j;++d){e=(e<<1|f&1)>>>0
f=f>>>1}for(c=(g|t)>>>0,d=e;d<k;d+=h){if(!(d>=0&&d<k))return A.a(s,d)
s[d]=c}++i}}++j
i=i<<1>>>0
h=h<<1>>>0}}}
A.d7.prototype={
ad(){return"InflateFormat."+this.b}}
A.d6.prototype={
ghV(){var t,s=this.x
if(s==null)return 32768
t=s.e+s.f-this.y
return t>32768?t:32768},
hM(a){var t,s,r,q,p,o,n,m,l,k,j,i=this,h="Truncated zlib stream"
switch(i.w.a){case 0:t=i.a
s=t.c
r=t.d
r===$&&A.c()
if(s>=r){if(i.e===0&&i.b!==B.bT)throw A.h(A.ai("Empty input is not a "+i.b.b+" stream"))
i.w=B.bu
return!1}if(i.b===B.S){if(i.c)A.oo(t)
if(!i.hk()){if(i.e!==0)throw A.h(A.ai("Data after the last gzip member"))
t.c=s
i.b=B.u}}if(i.b===B.u){if(t.gl(0)<2)A.S(A.ai(h))
q=t.F()
p=t.F()
if((q&15)!==8)A.S(A.ai("Only deflate compression is supported"))
if(B.a.a7(q*256+p,31)!==0)A.S(A.ai("Invalid zlib header"))
if((p&32)!==0)A.S(A.ai("zlib preset dictionaries are not supported"))}i.f=a.e+a.f
i.r=i.b===B.u?1:0
i.d=new A.fT(t,a)
i.w=B.jd
return!0
case 1:o=a.e+a.f
t=i.c
if(t){i.x=a
i.y=o}if(!i.d.hW())i.w=B.je
i.x=null
if(t&&a.e+a.f>o){n=a.aG(o)
t=i.b
if(t===B.S)i.r=A.aZ(n,i.r)
else if(t===B.u)i.r=A.oz(n,i.r)}return!0
case 2:t=i.b
if(t===B.S){t=i.a
if(t.gl(0)<8)throw A.h(A.ai("Truncated gzip stream"))
m=t.A()
l=t.A()
if(B.a.a7(a.e+a.f-i.f,4294967296)!==l)throw A.h(A.ai("gzip member length does not match"))
if(i.c&&m!==i.r)throw A.h(A.ip("Invalid gzip checksum"))}else if(t===B.u){t=i.a
if(t.gl(0)<4)throw A.h(A.ai(h))
for(k=0,j=0;j<4;++j){s=t.b
s.toString
r=t.c++
if(!(r>=0&&r<s.length))return A.a(s,r)
k=(k<<8|s[r])>>>0}if(i.c&&k!==i.r)throw A.h(A.ip("Invalid zlib checksum"))}++i.e
t=i.b===B.S
i.w=t?B.ae:B.bu
return t
case 3:return!1}},
hk(){var t,s,r=this.a
if(r.gl(0)<10)return!1
if(r.M()!==35615)return!1
if(r.F()!==8)return!1
t=r.F()
r.A()
r.F()
r.F()
if((t&4)!==0){if(r.gl(0)<2)return!1
s=r.M()
if(r.gl(0)<s)return!1
r.bx(0,s)}if((t&8)!==0&&!this.dV())return!1
if((t&16)!==0&&!this.dV())return!1
if((t&2)!==0){if(r.gl(0)<2)return!1
r.M()}return!0},
dV(){var t,s,r=this.a
for(;;){t=r.c
s=r.d
s===$&&A.c()
if(!(t<s))break
s=r.b
s.toString
r.c=t+1
if(!(t>=0&&t<s.length))return A.a(s,t)
if(s[t]===0)return!0}return!1},
$ilm:1}
A.cz.prototype={
ad(){return"_State."+this.b}}
A.fT.prototype={
hW(){var t,s="Invalid deflate data",r=null
try{r=this.fU()}catch(t){if(u.b8.b(A.cF(t)))throw A.h(A.ai(s))
else throw t}if(!r&&!this.f)throw A.h(A.ai(s))
return r},
gbs(){var t=this.a
if(t==null)return t
t.d===$&&A.c()
return t},
fU(){var t,s,r,q=this,p=q.gbs()
if(p!=null){t=p.c
s=p.d
s===$&&A.c()
s=t>=s
t=s}else t=!0
if(t)return!1
r=q.aT(3)
t=(r&1)===0
switch(B.a.j(r,1)){case 0:if(q.h3()===-1)return!1
break
case 1:if(q.dv($.kL(),$.kK())===-1)return!1
break
case 2:if(q.fV()===-1)return!1
break
default:return!1}if(!t)q.f=!0
return t},
aT(a){var t,s,r,q,p=this
if(a===0)return 0
while(t=p.w,t<a){t=p.gbs()
s=t.c
t=t.d
t===$&&A.c()
if(s>=t)return-1
t=p.gbs()
s=t.b
s.toString
t=t.c++
if(!(t>=0&&t<s.length))return A.a(s,t)
r=s[t]
t=p.r
s=p.w
p.r=(t|B.a.a9(r,s))>>>0
p.w=s+8}s=p.r
q=B.a.O(1,a)
p.r=B.a.a3(s,a)
p.w=t-a
return(s&q-1)>>>0},
cQ(a){var t,s,r,q,p,o,n=this,m=a.a
m===$&&A.c()
t=a.b
while(n.w<t){s=n.gbs()
r=s.c
s=s.d
s===$&&A.c()
if(r>=s)break
s=n.gbs()
r=s.b
r.toString
s=s.c++
if(!(s>=0&&s<r.length))return A.a(r,s)
q=r[s]
s=n.r
r=n.w
n.r=(s|B.a.a9(q,r))>>>0
n.w=r+8}s=n.r
r=(s&B.a.a9(1,t)-1)>>>0
if(!(r<m.length))return A.a(m,r)
p=m[r]
o=p>>>16
if(o===0||o>n.w)return-1
n.r=B.a.a3(s,o)
n.w-=o
return p&65535},
h3(){var t,s,r=this
r.w=r.r=0
t=r.aT(16)
if(t!==(r.aT(16)^65535)>>>0)return-1
if(t>r.gbs().gl(0))return-1
s=r.gbs()
s.toString
r.c.ez(s.dd(t<8192?t:8192))
return 0},
fV(){var t,s,r,q,p,o,n,m,l,k,j,i,h=this,g=h.aT(5)
if(g===-1)return-1
g+=257
if(g>286)return-1
t=h.aT(5)
if(t===-1)return-1;++t
if(t>32)return-1
s=h.aT(4)
if(s===-1)return-1
s+=4
if(s>19)return-1
r=new Uint8Array(19)
for(q=0;q<s;++q){p=h.aT(3)
if(p===-1)return-1
o=B.h6[q]
if(!(o<19))return A.a(r,o)
r[o]=p}n=h.dX(r,!0)
if(n==null)return-1
o=g+t
m=new Uint8Array(o)
l=J.a8(B.e.gu(m),0,g)
k=J.a8(B.e.gu(m),g,t)
if(h.f6(o,n,m)===-1)return-1
j=h.dW(l)
o=j==null
i=o?null:h.dW(k)
if(o||i==null)return-1
return h.dv(j,i)},
dX(a,b){var t,s
u.L.a(a)
try{t=A.is(a,b)
return t}catch(s){if(A.cF(s) instanceof A.ac)return null
else throw s}},
dW(a){return this.dX(a,!1)},
dv(a,b){var t,s,r,q,p,o,n,m,l,k=this
for(t=k.c;;){s=k.cQ(a)
if(s<0||s>285)return-1
if(s===256)break
if(s<256){t.v(s&255)
continue}r=s-257
if(!(r>=0&&r<31))return A.a(B.be,r)
q=k.aT(B.be[r])
if(q<0)return-1
if(!(r<29))return A.a(B.b4,r)
p=B.b4[r]
o=k.cQ(b)
if(o<0||o>29)return-1
if(!(o>=0&&o<30))return A.a(B.aM,o)
n=k.aT(B.aM[o])
if(n<0)return-1
m=B.hr[o]+n
if(m<1||m>t.gl(t))return-1
t.ew(m,p+q)}while(t=k.w,t>=8){k.w=t-8
t=k.gbs()
p=t.c
if(1>=p)t.c=0
else{l=t.d
l===$&&A.c()
if(1<=p-l)t.c=l
else t.c=p-1}}return 0},
f6(a,b,c){var t,s,r,q,p,o,n,m,l=this
for(t=0,s=0;s<a;){r=l.cQ(b)
if(r===-1)return-1
q=0
switch(r){case 16:if(s===0)return-1
p=l.aT(2)
if(p===-1)return-1
p+=3
if(s+p>a)return-1
for(o=c.$flags|0;n=p-1,p>0;p=n,s=m){m=s+1
o&2&&A.b(c)
if(!(s>=0&&s<c.length))return A.a(c,s)
c[s]=t}break
case 17:p=l.aT(3)
if(p===-1)return-1
p+=3
if(s+p>a)return-1
for(o=c.$flags|0;n=p-1,p>0;p=n,s=m){m=s+1
o&2&&A.b(c)
if(!(s>=0&&s<c.length))return A.a(c,s)
c[s]=0}t=q
break
case 18:p=l.aT(7)
if(p===-1)return-1
p+=11
if(s+p>a)return-1
for(o=c.$flags|0;n=p-1,p>0;p=n,s=m){m=s+1
o&2&&A.b(c)
if(!(s>=0&&s<c.length))return A.a(c,s)
c[s]=0}t=q
break
default:if(r<0||r>15)return-1
m=s+1
c.$flags&2&&A.b(c)
if(!(s>=0&&s<c.length))return A.a(c,s)
c[s]=r
s=m
t=r
break}}return 0}}
A.cI.prototype={}
A.fy.prototype={}
A.ef.prototype={
ad(){return"ByteOrder."+this.b}}
A.bE.prototype={
gcp(){return this.e},
cw(a){return this.e=a},
gl(a){var t=this,s=t.d
if(s!=null)return Math.max(0,s-t.e)
return t.b.eq(t.c+t.e)},
gd2(){var t,s,r=this,q=r.d
if(q!=null&&r.e>=q)return!0
t=r.b
s=r.c+r.e
t.cb(s,1)
return s>=t.e+t.f},
ee(){if(this.c===0&&this.d==null){var t=this.b
t.d=new Uint8Array(0)
t.e=t.e+t.f
t.f=0
t.w=!0}},
dc(a,b){var t,s
if(b==null)b=this.e
t=this.d
if(t!=null){s=Math.max(0,t-b)
a=a==null?s:Math.min(a,s)}return A.jt(this,b,a)},
F(){var t,s=this
if(s.gd2())return 0
t=s.b.hG(s.c+s.e);++s.e
return t},
ah(a){var t,s,r=this,q=r.d
if(q!=null)a=Math.max(0,Math.min(a,q-r.e))
t=r.e
s=A.jt(r,t,a)
r.e=t+a
return s},
eo(a,b,c){var t,s,r,q=this
if(c<=0)return 0
t=q.d
if(t!=null)c=Math.max(0,Math.min(c,t-q.e))
s=q.b.d4(q.c+q.e,c)
r=s.length
B.e.aq(a,b,b+r,s)
q.e+=r
return r},
X(){var t,s,r=this,q=r.d
if(q!=null){t=r.e
return r.b.d4(r.c+t,Math.max(0,q-t))}t=r.b
s=r.c+r.e
return t.d4(s,t.eq(s))}}
A.fi.prototype={
gl(a){return this.e+this.f},
cb(a,b){var t,s=this,r=s.e
if(a<r)throw A.h(A.ai("Position "+a+" of the decoded data has already been read past, only the last "+s.f+" bytes from "+r+" are still held"))
s.r=a
r=s.b
t=a+b
for(;;){if(!(!s.w&&s.e+s.f<t))break
if(!r.hM(s))s.w=!0}},
hG(a){var t,s,r=this
r.cb(a,1)
t=r.e
if(a>=t+r.f)return 0
s=r.d
t=a-t
if(!(t>=0&&t<s.length))return A.a(s,t)
return s[t]},
d4(a,b){var t,s,r=this
r.cb(a,b)
t=r.e
s=Math.max(0,Math.min(b,t+r.f-a))
if(s===0)return new Uint8Array(0)
t=a-t
return B.e.by(r.d,t,t+s)},
eq(a){this.cb(a,1125899906842624)
return Math.max(0,this.e+this.f-a)},
cT(a){var t,s,r,q,p=this,o=p.f,n=p.d
if(o+a<=n.length)return
t=p.e
s=Math.max(t,Math.min(p.r-p.c,t+o-p.b.ghV()))-t
if(s>0){B.e.a0(n,0,o-s,n,s)
o=p.f-=s
p.e+=s}n=o+a
t=p.d
r=t.length
if(n>r){n=Math.max(r*2,n)
q=new Uint8Array(n)
B.e.aq(q,0,o,t)
p.d=q}},
v(a){var t,s,r=this
if(r.f===r.d.length)r.cT(1)
t=r.d
s=r.f++
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a},
cr(a,b){var t,s,r=this
u.L.a(a)
if(b==null)b=a.length
r.cT(b)
t=r.d
s=r.f
B.e.aq(t,s,s+b,a)
r.f+=b},
aZ(a){return this.cr(a,null)},
ez(a){if(a instanceof A.bE){this.aZ(a.X())
return}A.kv(a,this)},
ew(a,b){var t,s,r,q,p,o,n,m,l,k,j=this
j.cT(b)
t=j.f
s=t-a
if(s<0)throw A.h(A.ai("Back reference before the start of the data"))
r=t+b
if(a>=b){q=j.d
B.e.a0(q,t,r,q,s)}else for(q=j.d,p=q.length,o=q.$flags|0,n=s;t<r;t=m,n=l){m=t+1
l=n+1
if(!(n<p))return A.a(q,n)
k=q[n]
o&2&&A.b(q)
if(!(t>=0&&t<p))return A.a(q,t)
q[t]=k}j.f+=b},
eI(a,b){var t,s,r=this
if(a<0)a=r.e+r.f+a
t=r.e
s=r.f
if(a<t)throw A.h(A.ai("Position "+a+" of the decoded data is no longer held"))
return B.e.by(r.d,a-t,t+s-t)},
aG(a){return this.eI(a,null)}}
A.cm.prototype={
dg(a,b,c,d){var t,s,r,q
if(d==null)d=0
A.c_(d,"offset")
if(d<0)d=0
else{t=a.length
if(d>t)d=t}s=a.length-d
if(c==null)c=s
if(c<0||c>s)c=s
r=u.p.b(a)?a:new Uint8Array(A.v(a))
q=J.a8(B.e.gu(r),r.byteOffset+d,c)
this.b=q
this.d=q.length},
gcp(){return this.c},
gl(a){var t=this.b
return t==null?0:t.length-this.c},
gd2(){var t=this.c,s=this.d
s===$&&A.c()
return t>=s},
cw(a){this.c=a},
bx(a,b){var t,s=this,r=s.d
r===$&&A.c()
t=s.c
if(b>=r-t)s.c=r
else if(b<=-t)s.c=0
else s.c=t+b},
dc(a,b){var t,s=this,r=s.b
if(r==null)return A.ju(A.m([],u.t),B.P,null,null)
if(b==null)b=s.c
if(a==null){t=s.d
t===$&&A.c()
a=t-b}return A.ju(r,s.a,a,b)},
F(){var t,s=this.b
s.toString
t=this.c++
if(!(t>=0&&t<s.length))return A.a(s,t)
return s[t]},
eo(a,b,c){var t,s,r,q=this.b
if(q==null)return 0
t=q.length
s=this.c
r=t-s
r=c>r?r:c
if(r<=0)return 0
B.e.a0(a,b,b+r,q,s)
this.c+=r
return r},
X(){var t,s,r,q,p=this,o=p.b
if(o==null)return new Uint8Array(0)
t=p.gl(0)
s=o.length
r=p.c
q=s-r
if(t<0||t>q)t=q
if(r<0)throw A.h(A.aa(r,0,s,"position",null))
return J.a8(B.e.gu(o),p.b.byteOffset+p.c,t)}}
A.bF.prototype={
M(){var t=this.F(),s=this.F()
if(this.a===B.ag)return(t<<8|s)>>>0
return(s<<8|t)>>>0},
A(){var t=this,s=t.F(),r=t.F(),q=t.F(),p=t.F()
if(t.a===B.ag)return(s<<24|r<<16|q<<8|p)>>>0
return(p<<24|q<<16|r<<8|s)>>>0},
ah(a){var t=this,s=t.dc(a,t.gcp())
t.cw(t.gcp()+s.gl(s))
return s}}
A.hd.prototype={
v(a){var t,s,r=this
if(r.b===r.c.length)r.fT()
t=r.c
s=r.b++
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a},
cr(a,b){var t,s,r,q,p=this
u.L.a(a)
if(b==null)b=a.length
while(t=p.b,s=t+b,r=p.c,q=r.length,s>q)p.ce(s-q)
B.e.aq(r,t,s,a)
p.b+=b},
aZ(a){return this.cr(a,null)},
ez(a){var t,s,r,q,p,o=this
if(a instanceof A.cm){t=a.gl(0)
while(s=o.b,r=s+t,q=o.c,p=q.length,r>p)o.ce(r-p)
p=a.b
if(p!=null)B.e.a0(q,s,r,p,a.c)
o.b+=t
return}if(a instanceof A.bE){o.aZ(a.X())
return}s=o.b+a.gl(a)
r=o.c
if(s>r.length){s=new Uint8Array(s)
B.e.aq(s,0,o.b,r)
o.c=s}A.kv(a,o)},
ew(a,b){var t,s,r,q,p,o,n,m,l,k,j=this
while(t=j.b,s=t+b,r=j.c,q=r.length,s>q)j.ce(s-q)
p=t-a
if(a>=b)B.e.a0(r,t,s,r,p)
else for(o=r.$flags|0,n=p;t<s;t=m,n=l){m=t+1
l=n+1
if(!(n>=0&&n<q))return A.a(r,n)
k=r[n]
o&2&&A.b(r)
if(!(t>=0))return A.a(r,t)
r[t]=k}j.b+=b},
ce(a){var t,s=this.c,r=s.length,q=r+(a==null?1:a),p=r===0?32768:r*2
if(p<q)p=q
t=new Uint8Array(p)
B.e.aq(t,0,this.b,s)
this.c=t},
fT(){return this.ce(null)},
gl(a){return this.b}}
A.dt.prototype={}
A.fC.prototype={
ad(){return"Channel."+this.b}}
A.I.prototype={
H(){var t=this.b
return++this.a<t.gl(t)},
gV(){return this.b.k(0,this.a)},
$iy:1}
A.bh.prototype={
L(){return new A.bh(new Uint16Array(A.v(this.a)))},
gE(){return B.A},
gl(a){return this.a.length},
gT(){return null},
k(a,b){var t=this.a,s=t.length
if(b<s){if(!(b>=0))return A.a(t,b)
t=t[b]
s=$.P
s=s!=null?s:A.T()
if(!(t<s.length))return A.a(s,t)
t=s[t]}else t=0
return t},
i(a,b,c){var t,s=this.a,r=s.length
if(b<r){t=A.C(c)
s.$flags&2&&A.b(s)
if(!(b>=0))return A.a(s,b)
s[b]=t}},
gJ(){return this.gm()},
gm(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]
s=$.P
s=s!=null?s:A.T()
if(!(t<s.length))return A.a(s,t)
t=s[t]}else t=0
return t},
gq(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]
s=$.P
s=s!=null?s:A.T()
if(!(t<s.length))return A.a(s,t)
t=s[t]}else if(s>1){t=t[1]
s=$.P
s=s!=null?s:A.T()
if(!(t<s.length))return A.a(s,t)
t=s[t]}else t=0
return t},
gt(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]
s=$.P
s=s!=null?s:A.T()
if(!(t<s.length))return A.a(s,t)
t=s[t]}else if(s>2){t=t[2]
s=$.P
s=s!=null?s:A.T()
if(!(t<s.length))return A.a(s,t)
t=s[t]}else t=0
return t},
gn(){var t=this.a,s=t.length
if(s===2){if(1>=s)return A.a(t,1)
t=t[1]
s=$.P
s=s!=null?s:A.T()
if(!(t<s.length))return A.a(s,t)
t=s[t]}else if(s>3){t=t[3]
s=$.P
s=s!=null?s:A.T()
if(!(t<s.length))return A.a(s,t)
t=s[t]}else t=0
return t},
gS(){return this.gn()/1},
ga8(){return this.a.length===2?this.gm():A.R(this)},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a.length){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
$it:1}
A.bi.prototype={
L(){return new A.bi(new Float32Array(A.v(this.a)))},
gE(){return B.x},
gl(a){return this.a.length},
gT(){return null},
k(a,b){var t=this.a,s=t.length
if(b<s){if(!(b>=0))return A.a(t,b)
t=t[b]}else t=0
return t},
i(a,b,c){var t=this.a,s=t.length
if(b<s){t.$flags&2&&A.b(t)
if(!(b>=0))return A.a(t,b)
t[b]=c}},
gJ(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gm(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gq(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>1?t[1]:0
return t},
gt(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>2?t[2]:0
return t},
gn(){var t=this.a,s=t.length
if(s===2){if(1>=s)return A.a(t,1)
t=t[1]}else t=s>3?t[3]:1
return t},
gY(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t/1},
gZ(){return this.gq()/1},
ga2(){return this.gt()/1},
gS(){return this.gn()/1},
ga8(){var t=this.a,s=t.length
if(s===2)if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
else t=A.R(this)
return t},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a.length){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$it:1}
A.bj.prototype={
L(){return new A.bj(new Float64Array(A.v(this.a)))},
gE(){return B.y},
gl(a){return this.a.length},
gT(){return null},
k(a,b){var t=this.a,s=t.length
if(b<s){if(!(b>=0))return A.a(t,b)
t=t[b]}else t=0
return t},
i(a,b,c){var t=this.a,s=t.length
if(b<s){t.$flags&2&&A.b(t)
if(!(b>=0))return A.a(t,b)
t[b]=c}},
gJ(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gm(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gq(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>1?t[1]:0
return t},
gt(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>2?t[2]:0
return t},
gn(){var t=this.a,s=t.length
if(s===2){if(1>=s)return A.a(t,1)
t=t[1]}else t=s>3?t[3]:1
return t},
gS(){return this.gn()/1},
ga8(){var t=this.a,s=t.length
if(s===2)if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
else t=A.R(this)
return t},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a.length){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
$it:1}
A.bk.prototype={
L(){return new A.bk(new Int16Array(A.v(this.a)))},
gE(){return B.F},
gl(a){return this.a.length},
gT(){return null},
k(a,b){var t=this.a,s=t.length
if(b<s){if(!(b>=0))return A.a(t,b)
t=t[b]}else t=0
return t},
i(a,b,c){var t,s=this.a,r=s.length
if(b<r){t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(b>=0))return A.a(s,b)
s[b]=t}},
gJ(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gm(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gq(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>1?t[1]:0
return t},
gt(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>2?t[2]:0
return t},
gn(){var t=this.a,s=t.length
if(s===2){if(1>=s)return A.a(t,1)
t=t[1]}else t=s>3?t[3]:0
return t},
gS(){return this.gn()/32767},
ga8(){var t=this.a,s=t.length
if(s===2)if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
else t=A.R(this)
return t},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a.length){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
$it:1}
A.bl.prototype={
L(){return new A.bl(new Int32Array(A.v(this.a)))},
gE(){return B.G},
gl(a){return this.a.length},
gT(){return null},
k(a,b){var t=this.a,s=t.length
if(b<s){if(!(b>=0))return A.a(t,b)
t=t[b]}else t=0
return t},
i(a,b,c){var t,s=this.a,r=s.length
if(b<r){t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(b>=0))return A.a(s,b)
s[b]=t}},
gJ(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gm(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gq(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>1?t[1]:0
return t},
gt(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>2?t[2]:0
return t},
gn(){var t=this.a,s=t.length
if(s===2){if(1>=s)return A.a(t,1)
t=t[1]}else t=s>3?t[3]:0
return t},
gS(){return this.gn()/2147483647},
ga8(){var t=this.a,s=t.length
if(s===2)if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
else t=A.R(this)
return t},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a.length){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
$it:1}
A.bm.prototype={
L(){return new A.bm(new Int8Array(A.v(this.a)))},
gE(){return B.E},
gl(a){return this.a.length},
gT(){return null},
k(a,b){var t=this.a,s=t.length
if(b<s){if(!(b>=0))return A.a(t,b)
t=t[b]}else t=0
return t},
i(a,b,c){var t,s=this.a,r=s.length
if(b<r){t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(b>=0))return A.a(s,b)
s[b]=t}},
gJ(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gm(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gq(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>1?t[1]:0
return t},
gt(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>2?t[2]:0
return t},
gn(){var t=this.a,s=t.length
if(s===2){if(1>=s)return A.a(t,1)
t=t[1]}else t=s>3?t[3]:0
return t},
gS(){return this.gn()/127},
ga8(){var t=this.a,s=t.length
if(s===2)if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
else t=A.R(this)
return t},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a.length){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
$it:1}
A.bn.prototype={
L(){var t=this.b
t===$&&A.c()
return new A.bn(this.a,t)},
gE(){return B.v},
gT(){return null},
bp(a){var t
if(a<this.a){t=this.b
t===$&&A.c()
t=B.a.aj(t,7-a)&1}else t=0
return t},
bg(a,b){var t
if(a>=this.a)return
a=7-a
t=this.b
t===$&&A.c()
this.b=b!==0?(t|B.a.a9(1,a))>>>0:(t&~(B.a.a9(1,a)&255))>>>0},
k(a,b){return this.bp(b)},
i(a,b,c){return this.bg(b,c)},
gJ(){return this.bp(0)},
gm(){return this.bp(0)},
gq(){return this.bp(this.a===2?0:1)},
gt(){return this.bp(this.a===2?0:2)},
gn(){return this.bp(this.a===2?1:3)},
gS(){return this.bp(this.a===2?1:3)/1},
ga8(){return this.a===2?this.bp(0):A.R(this)},
ab(a,b,c,d){var t,s=this
s.bg(0,a)
t=s.a
if(t===2)s.bg(1,d)
else if(t>2){s.bg(1,b)
s.bg(2,c)
s.bg(3,d)}},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
$it:1,
gl(a){return this.a}}
A.bo.prototype={
L(){return new A.bo(new Uint16Array(A.v(this.a)))},
gE(){return B.k},
gl(a){return this.a.length},
gT(){return null},
k(a,b){var t=this.a,s=t.length
if(b<s){if(!(b>=0))return A.a(t,b)
t=t[b]}else t=0
return t},
i(a,b,c){var t,s=this.a,r=s.length
if(b<r){t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(b>=0))return A.a(s,b)
s[b]=t}},
gJ(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gm(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gq(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>1?t[1]:0
return t},
gt(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>2?t[2]:0
return t},
gn(){var t=this.a,s=t.length
if(s===2){if(1>=s)return A.a(t,1)
t=t[1]}else t=s>3?t[3]:0
return t},
gS(){return this.gn()/65535},
ga8(){var t=this.a,s=t.length
if(s===2)if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
else t=A.R(this)
return t},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a.length){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
$it:1}
A.bp.prototype={
L(){var t=this.b
t===$&&A.c()
return new A.bp(this.a,t)},
gE(){return B.w},
gT(){return null},
bq(a){var t
if(a<this.a){t=this.b
t===$&&A.c()
t=B.a.aj(t,6-(a<<1>>>0))&3}else t=0
return t},
bh(a,b){var t,s,r
if(a>=this.a)return
if(!(a>=0&&a<4))return A.a(B.aC,a)
t=B.aC[a]
s=B.b.h(b)
r=this.b
r===$&&A.c()
this.b=(r&t|B.a.a9(s&3,6-(a<<1>>>0)))>>>0},
k(a,b){return this.bq(b)},
i(a,b,c){return this.bh(b,c)},
gJ(){return this.bq(0)},
gm(){return this.bq(0)},
gq(){return this.bq(this.a===2?0:1)},
gt(){return this.bq(this.a===2?0:2)},
gn(){return this.bq(this.a===2?1:3)},
gS(){return this.bq(this.a===2?1:3)/3},
ga8(){return this.a===2?this.bq(0):A.R(this)},
ab(a,b,c,d){var t,s=this
s.bh(0,a)
t=s.a
if(t===2)s.bh(1,d)
else if(t>2){s.bh(1,b)
s.bh(2,c)
s.bh(3,d)}},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
$it:1,
gl(a){return this.a}}
A.bq.prototype={
L(){return new A.bq(new Uint32Array(A.v(this.a)))},
gE(){return B.D},
gl(a){return this.a.length},
gT(){return null},
k(a,b){var t=this.a,s=t.length
if(b<s){if(!(b>=0))return A.a(t,b)
t=t[b]}else t=0
return t},
i(a,b,c){var t,s=this.a,r=s.length
if(b<r){t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(b>=0))return A.a(s,b)
s[b]=t}},
gJ(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gm(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gq(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>1?t[1]:0
return t},
gt(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>2?t[2]:0
return t},
gn(){var t=this.a,s=t.length
if(s===2){if(1>=s)return A.a(t,1)
t=t[1]}else t=s>3?t[3]:0
return t},
gS(){return this.gn()/4294967295},
ga8(){var t=this.a,s=t.length
if(s===2)if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
else t=A.R(this)
return t},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a.length){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
$it:1}
A.br.prototype={
L(){return new A.br(this.a,new Uint8Array(A.v(this.b)))},
gE(){return B.z},
gT(){return null},
br(a){var t,s
if(a<0||a>=this.a)t=0
else{t=this.b
s=t.length
if(a<2){if(0>=s)return A.a(t,0)
t=B.a.aj(t[0],4-(a<<2>>>0))&15}else{if(1>=s)return A.a(t,1)
t=B.a.aj(t[1],4-((a&1)<<2))&15}}return t},
bj(a,b){var t,s,r,q
if(a>=this.a)return
t=B.a.G(B.b.h(b),0,15)
if(a>1){a&=1
s=1}else s=0
if(a===0){r=this.b
if(!(s<r.length))return A.a(r,s)
q=r[s]
r.$flags&2&&A.b(r)
r[s]=(q&15|t<<4)>>>0}else if(a===1){r=this.b
if(!(s<r.length))return A.a(r,s)
q=r[s]
r.$flags&2&&A.b(r)
r[s]=(q&240|t)>>>0}},
k(a,b){return this.br(b)},
i(a,b,c){return this.bj(b,c)},
gJ(){return this.br(0)},
gm(){return this.br(0)},
gq(){return this.br(this.a===2?0:1)},
gt(){return this.br(this.a===2?0:2)},
gn(){return this.br(this.a===2?1:3)},
gS(){return this.br(this.a===2?1:3)/15},
ga8(){return this.a===2?this.br(0):A.R(this)},
ab(a,b,c,d){var t,s=this
s.bj(0,a)
t=s.a
if(t===2)s.bj(1,d)
else if(t>2){s.bj(1,b)
s.bj(2,c)
s.bj(3,d)}},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
$it:1,
gl(a){return this.a}}
A.bs.prototype={
eK(a,b,c){var t,s=this.a
s.$flags&2&&A.b(s)
t=s.length
if(0>=t)return A.a(s,0)
s[0]=a
if(1>=t)return A.a(s,1)
s[1]=b
if(2>=t)return A.a(s,2)
s[2]=c},
eL(a,b,c,d){var t,s=this.a
s.$flags&2&&A.b(s)
t=s.length
if(0>=t)return A.a(s,0)
s[0]=a
if(1>=t)return A.a(s,1)
s[1]=b
if(2>=t)return A.a(s,2)
s[2]=c
if(3>=t)return A.a(s,3)
s[3]=d},
L(){return new A.bs(new Uint8Array(A.v(this.a)))},
gE(){return B.h},
gl(a){return this.a.length},
gT(){return null},
k(a,b){var t=this.a,s=t.length
if(b<s){if(!(b>=0))return A.a(t,b)
t=t[b]}else t=0
return t},
i(a,b,c){var t,s=this.a,r=s.length
if(b<r){t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(b>=0))return A.a(s,b)
s[b]=t}},
gJ(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gm(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t},
gq(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>1?t[1]:0
return t},
gt(){var t=this.a,s=t.length
if(s===2){if(0>=s)return A.a(t,0)
t=t[0]}else t=s>2?t[2]:0
return t},
gn(){var t=this.a,s=t.length
if(s===2){if(1>=s)return A.a(t,1)
t=t[1]}else t=s>3?t[3]:255
return t},
gY(){var t=this.a,s=t.length
if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
return t/255},
gZ(){return this.gq()/255},
ga2(){return this.gt()/255},
gS(){return this.gn()/255},
ga8(){var t=this.a,s=t.length
if(s===2)if(s!==0){if(0>=s)return A.a(t,0)
t=t[0]}else t=0
else t=A.R(this)
return t},
gI(a){return new A.I(this)},
U(a,b){var t,s
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===this.a.length){t=b.gD(b)
s=A.p(this,A.k(this).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$it:1}
A.cL.prototype={}
A.cM.prototype={}
A.cN.prototype={
L(){return new A.cN(this.a)},
gE(){return B.h},
gl(a){return 4},
gT(){return null},
k(a,b){var t
if(b>=0&&b<4){t=b<<3>>>0
t=B.a.a3((this.a&B.a.O(255,t))>>>0,t)}else t=0
return t},
i(a,b,c){},
gJ(){return this.k(0,0)},
gm(){return this.k(0,0)},
gq(){return this.k(0,1)},
gt(){return this.k(0,2)},
gn(){return this.k(0,3)},
gS(){return this.gn()/255},
ga8(){return A.R(this)},
gI(a){return new A.I(this)},
U(a,b){var t,s,r=this
if(b==null)return!1
t=!1
if(u.G.b(b))if(b.gl(b)===r.gl(r)){t=b.gD(b)
s=A.p(r,A.k(r).p("d.E"))
t=t===A.j(s)}return t},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
$it:1}
A.ek.prototype={
gn(){return 255},
gS(){return 1},
gl(a){return 3}}
A.a9.prototype={
ad(){return"Format."+this.b}}
A.ee.prototype={
ad(){return"BlendMode."+this.b}}
A.bt.prototype={
c5(a){var t=$.j3()
if(!t.aa(a))return"<unknown>"
return t.k(0,a).a},
B(a){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f=this
for(t=f.a,s=new A.M(t,t.r,t.e,A.k(t).p("M<1>")),r=u.q,q=u.r,p=u.N,o=u.P,n="";s.H();){m=s.d
n+=m+"\n"
l=t.k(0,m)
for(m=l.a,m=new A.M(m,m.r,m.e,A.k(m).p("M<1>"));m.H();){k=m.d
j=l.k(0,k)
n=j==null?n+("\t"+f.c5(k)+"\n"):n+("\t"+f.c5(k)+": "+j.B(0)+"\n")}for(m=l.b.a,k=new A.M(m,m.r,m.e,A.k(m).p("M<1>"));k.H();){i=k.d
n+=i+"\n"
if(!m.aa(i))m.i(0,i,new A.ak(A.K(r,q),new A.as(A.K(p,o))))
h=m.k(0,i)
for(i=h.a,i=new A.M(i,i.r,i.e,A.k(i).p("M<1>"));i.H();){g=i.d
j=h.k(0,g)
n=j==null?n+("\t"+f.c5(g)+"\n"):n+("\t"+f.c5(g)+": "+j.B(0)+"\n")}}}return n.charCodeAt(0)==0?n:n},
aA(a8){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4=this,a5="exif",a6="interop",a7=a8.b
a8.b=!0
a8.an(19789)
a8.an(42)
a8.aQ(8)
t=a4.a
if(t.k(0,"ifd0")==null)t.i(0,"ifd0",new A.ak(A.K(u.q,u.r),new A.as(A.K(u.N,u.P))))
s=t.k(0,"ifd1")
r=a4.b
q=r!=null&&r.length!==0&&s!=null
if(q){s.i(0,513,A.it(0))
s.i(0,514,A.it(r.length))}else if(s!=null){p=s.a
p.bR(0,513)
p.bR(0,514)}o=A.m(["ifd0"],u.s)
for(p=new A.M(t,t.r,t.e,A.k(t).p("M<1>"));p.H();){n=p.d
if(n!=="ifd0")B.c.R(o,n)}p=u.N
n=u.q
m=A.K(p,n)
for(l=o.length,k=u.r,j=u.P,i=8,h=0;h<o.length;o.length===l||(0,A.a1)(o),++h){g=o[h]
f=t.k(0,g)
f.toString
m.i(0,g,i)
e=f.b.a
if(e.aa(a5)){d=new Uint32Array(1)
d[0]=0
f.i(0,34665,new A.az(d))}else f.a.bR(0,34665)
if(e.aa(a6)){d=new Uint32Array(1)
d[0]=0
f.i(0,40965,new A.az(d))}else f.a.bR(0,40965)
if(e.aa("gps")){d=new Uint32Array(1)
d[0]=0
f.i(0,34853,new A.az(d))}else f.a.bR(0,34853)
f=f.a
i+=2+12*f.a+4
for(f=new A.a6(f,f.r,f.e,A.k(f).p("a6<2>"));f.H();){d=f.d
c=d.gam().a
if(!(c<14))return A.a(B.m,c)
b=B.m[c]*d.gl(d)
if(b>4)i+=b}for(f=new A.M(e,e.r,e.e,A.k(e).p("M<1>"));f.H();){d=f.d
if(!e.aa(d))e.i(0,d,new A.ak(A.K(n,k),new A.as(A.K(p,j))))
c=e.k(0,d)
c.toString
m.i(0,d,i)
c=c.a
a=2+12*c.a
for(d=new A.a6(c,c.r,c.e,A.k(c).p("a6<2>"));d.H();){c=d.d
a0=c.gam().a
if(!(a0<14))return A.a(B.m,a0)
b=B.m[a0]*c.gl(c)
if(b>4)a+=b}i+=a}}if(q)s.k(0,513).b0(i)
a1=o.length
for(l=a1-1,a2=0;a2<a1;++a2){if(!(a2<o.length))return A.a(o,a2)
g=o[a2]
a3=t.k(0,g)
f=a3.b.a
if(f.aa(a5)){e=a3.k(0,34665)
e.toString
d=m.k(0,a5)
d.toString
e.b0(d)}if(f.aa(a6)){e=a3.k(0,40965)
e.toString
d=m.k(0,a6)
d.toString
e.b0(d)}if(f.aa("gps")){e=a3.k(0,34853)
e.toString
d=m.k(0,"gps")
d.toString
e.b0(d)}e=m.k(0,g)
e.toString
a4.e1(a8,a3,e+2+12*a3.a.a+4)
if(a2===l)a8.aQ(0)
else{e=a2+1
if(!(e<o.length))return A.a(o,e)
e=m.k(0,o[e])
e.toString
a8.aQ(e)}a4.e2(a8,a3)
for(e=new A.M(f,f.r,f.e,A.k(f).p("M<1>"));e.H();){d=e.d
if(!f.aa(d))f.i(0,d,new A.ak(A.K(n,k),new A.as(A.K(p,j))))
c=f.k(0,d)
c.toString
d=m.k(0,d)
d.toString
a4.e1(a8,c,d+2+12*c.a.a)
a4.e2(a8,c)}}if(q)a8.aZ(r)
a8.b=a7},
e1(a,b,c){var t,s,r,q,p,o,n=b.a
a.an(n.a)
for(n=new A.M(n,n.r,n.e,A.k(n).p("M<1>"));n.H();){t=n.d
s=b.k(0,t)
s.toString
r=t===273
q=r&&s.gam()===B.t?B.j:s.gam()
p=r&&s.gam()===B.t?1:s.gl(s)
a.an(t)
a.an(q.a)
a.aQ(p)
t=s.gam().a
if(!(t<14))return A.a(B.m,t)
o=B.m[t]*s.gl(s)
if(o<=4){s.aA(a)
while(o<4){a.v(0);++o}}else{a.aQ(c)
c+=o}}return c},
e2(a,b){var t,s,r
for(t=b.a,t=new A.a6(t,t.r,t.e,A.k(t).p("a6<2>"));t.H();){s=t.d
r=s.gam().a
if(!(r<14))return A.a(B.m,r)
if(B.m[r]*s.gl(s)>4)s.aA(a)}},
bo(c5){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2=this,c3="Length must be a non-negative integer: ",c4=c5.e
c5.e=!0
t=c5.d
a0=c5.M()
if(a0===18761){c5.e=!1
if(c5.M()!==42){c5.e=c4
return!1}}else if(a0===19789){c5.e=!0
if(c5.M()!==42){c5.e=c4
return!1}}else return!1
s=c5.A()
c2.c=0
r=0
a1=u.q
a2=A.jB(a1)
a3=c2.a
a4=u.gn
a5=c5.c
a6=u.r
a7=u.N
a8=u.P
for(;;){a9=s
if(typeof a9!=="number")return a9.it()
if(a9>0){a9=r
if(typeof a9!=="number")return a9.ct()
a9=a9<64&&a2.R(0,s)}else a9=!1
if(!a9)break
try{a9=t
b0=s
if(typeof a9!=="number")return a9.av()
if(typeof b0!=="number")return A.ft(b0)
b0=a9+b0
c5.d=b0
if(a5-b0<2)break
q=new A.ak(A.K(a1,a6),new A.as(A.K(a7,a8)))
p=c5.M()
a9=p
if(typeof a9!=="number")return a9.cu()
if(a9*12>a5-c5.d)break
o=p
a9=o
if(a9<0)A.S(A.ca(c3+A.B(a9)))
n=A.m(new Array(a9),a4)
m=0
for(;;){a9=m
b0=o
if(typeof a9!=="number")return a9.ct()
if(typeof b0!=="number")return A.ft(b0)
if(!(a9<b0))break
J.a7(n,m,c2.dO(c5,t))
a9=m
if(typeof a9!=="number")return a9.av()
m=a9+1}l=n
for(a9=l,b0=a9.length,b1=0;b1<a9.length;a9.length===b0||(0,A.a1)(a9),++b1){k=a9[b1]
if(k.b!=null){b2=k.a
b3=k.b
b3.toString
J.a7(q,b2,b3)}}a3.i(0,"ifd"+A.B(r),q)
a9=r
if(typeof a9!=="number")return a9.av()
r=a9+1
s=c5.A()}catch(b4){break}}for(a9=new A.a6(a3,a3.r,a3.e,A.k(a3).p("a6<2>"));a9.H();){j=a9.d
for(b0=B.bg.gc2(),b0=b0.gI(b0);b0.H();){i=b0.gV()
b2=A.o(i)
if(j.a.aa(b2))try{h=J.e(j,i).h(0)
b2=t
b3=h
if(typeof b2!=="number")return b2.av()
if(typeof b3!=="number")return A.ft(b3)
c5.d=b2+b3
g=new A.ak(A.K(a1,a6),new A.as(A.K(a7,a8)))
f=c5.M()
e=f
b3=e
if(b3<0)A.S(A.ca(c3+A.B(b3)))
d=A.m(new Array(b3),a4)
c=0
for(;;){b2=c
b3=e
if(typeof b2!=="number")return b2.ct()
if(typeof b3!=="number")return A.ft(b3)
if(!(b2<b3))break
J.a7(d,c,c2.dO(c5,t))
b2=c
if(typeof b2!=="number")return b2.av()
c=b2+1}b=d
for(b2=b,b3=b2.length,b1=0;b1<b2.length;b2.length===b3||(0,A.a1)(b2),++b1){a=b2[b1]
if(a.b!=null){b5=a.a
b6=a.b
b6.toString
J.a7(g,b5,b6)}}b2=j.b
b3=B.bg.k(0,i)
b3.toString
b2.a.i(0,b3,a8.a(g))}catch(b4){continue}}}c2.b=null
b7=a3.k(0,"ifd1")
if(b7!=null){a1=b7.a
a1=a1.aa(513)&&a1.aa(514)}else a1=!1
if(a1){b8=b7.k(0,513).h(0)
b9=b7.k(0,514).h(0)
a1=t
if(typeof a1!=="number")return a1.av()
c0=a1+b8
if(b9>0){a1=t
if(typeof a1!=="number")return A.ft(a1)
a1=c0>=a1&&c0+b9<=a5}else a1=!1
if(a1){c1=c5.d
c5.d=c0
c2.b=c5.ah(b9).X()
c5.d=c1}}c5.e=c4
return!1},
dO(a,b){var t,s,r,q,p,o,n,m=a.M(),l=a.M(),k=a.A(),j=new A.fk(m,null)
if(l>=14)return j
t=B.aV[l]
s=k*B.m[l]
if(this.c+s>16777216)return j
r=a.d
if((s>4?a.d=a.A()+b:r)+s>a.c)return j
q=a.ah(s)
this.c+=s
switch(t.a){case 0:break
case 6:j.b=new A.b6(new Int8Array(A.v(J.im(B.e.gu(q.X()),0,k))))
break
case 1:j.b=new A.aM(new Uint8Array(A.v(q.ah(k).X())))
break
case 7:j.b=new A.ch(new Uint8Array(A.v(q.ah(k).X())))
break
case 2:j.b=new A.bx(k===0?"":q.aX(k-1))
break
case 3:j.b=A.jp(q,k)
break
case 4:j.b=A.jk(q,k)
break
case 5:j.b=A.jl(q,k)
break
case 10:j.b=A.jn(q,k)
break
case 8:j.b=A.jo(q,k)
break
case 9:j.b=A.jm(q,k)
break
case 11:j.b=A.jq(q,k)
break
case 12:j.b=A.jj(q,k)
break
case 13:if(k===1){p=new A.cf(0)
o=q.A()
n=$.cG()
n.$flags&2&&A.b(n)
n[0]=o
o=$.il()
if(0>=o.length)return A.a(o,0)
p.a=o[0]
j.b=p}break}a.d=r+4
return j}}
A.fk.prototype={}
A.eo.prototype={}
A.as.prototype={
eN(a){a.a.bl(0,new A.fN(this))},
gb4(a){var t,s=this.a
if(s.a===0)return!0
for(s=new A.a6(s,s.r,s.e,A.k(s).p("a6<2>"));s.H();){t=s.d
if(!(t.a.a===0&&t.b.gb4(0)))return!1}return!0},
k(a,b){var t=this.a
if(!t.aa(b))t.i(0,b,new A.ak(A.K(u.q,u.r),new A.as(A.K(u.N,u.P))))
t=t.k(0,b)
t.toString
return t}}
A.fN.prototype={
$2(a,b){var t
A.aL(a)
t=A.ji(u.P.a(b))
this.a.a.i(0,a,t)
return t},
$S:10}
A.ak.prototype={
hK(a){a.a.bl(0,new A.fO(this))
a.b.a.bl(0,new A.fP(this))},
k(a,b){var t=this.a.k(0,b)
return t},
i(a,b,c){this.a.i(0,b,c)},
gbn(){var t=this.a.k(0,274)
return t==null?null:t.h(0)},
sbn(a){this.a.bR(0,274)}}
A.fO.prototype={
$2(a,b){var t
A.o(a)
t=u.r.a(b).L()
this.a.a.i(0,a,t)
return t},
$S:15}
A.fP.prototype={
$2(a,b){var t
A.aL(a)
t=A.ji(u.P.a(b))
this.a.b.a.i(0,a,t)
return t},
$S:10}
A.a2.prototype={
ad(){return"IfdValueType."+this.b}}
A.U.prototype={
a4(a,b){A.o(b)
return 0},
h(a){return this.a4(0,0)},
aY(){return new Uint8Array(0)},
B(a){return""},
U(a,b){var t=this
if(b==null)return!1
return b instanceof A.U&&t.gam()===b.gam()&&t.gl(t)===b.gl(b)&&t.gD(t)===b.gD(b)},
gD(a){return 0},
b0(a){}}
A.aM.prototype={
L(){return new A.aM(new Uint8Array(A.v(this.a)))},
gam(){return B.ap},
gl(a){return this.a.length},
U(a,b){var t,s
if(b==null)return!1
if(b instanceof A.aM){t=this.a
s=b.a
t=t.length===s.length&&A.j(t)===A.j(s)}else t=!1
return t},
gD(a){return A.j(this.a)},
a4(a,b){var t
A.o(b)
t=this.a
if(!(b>=0&&b<t.length))return A.a(t,b)
return t[b]},
h(a){return this.a4(0,0)},
b0(a){var t=this.a
t.$flags&2&&A.b(t)
if(0>=t.length)return A.a(t,0)
t[0]=a},
aY(){return this.a},
aA(a){a.aZ(this.a)},
B(a){var t=this.a,s=t.length
if(s===1){if(0>=s)return A.a(t,0)
t=""+t[0]}else t=A.B(t)
return t}}
A.bx.prototype={
L(){return new A.bx(this.a)},
gam(){return B.i},
gl(a){return this.a.length+1},
U(a,b){var t,s
if(b==null)return!1
if(b instanceof A.bx){t=this.a
s=b.a
t=t.length+1===s.length+1&&B.l.gD(t)===B.l.gD(s)}else t=!1
return t},
gD(a){return B.l.gD(this.a)},
aY(){return new Uint8Array(A.v(new A.ay(this.a)))},
aA(a){a.aZ(new A.ay(this.a))
a.v(0)},
B(a){return this.a}}
A.bC.prototype={
eS(a,b){var t,s,r,q
for(t=this.a,s=t.$flags|0,r=0;r<b;++r){q=a.M()
s&2&&A.b(t)
if(!(r<t.length))return A.a(t,r)
t[r]=q}},
L(){return new A.bC(new Uint16Array(A.v(this.a)))},
gam(){return B.f},
gl(a){return this.a.length},
U(a,b){var t,s
if(b==null)return!1
if(b instanceof A.bC){t=this.a
s=b.a
t=t.length===s.length&&A.j(t)===A.j(s)}else t=!1
return t},
gD(a){return A.j(this.a)},
a4(a,b){var t
A.o(b)
t=this.a
if(!(b>=0&&b<t.length))return A.a(t,b)
return t[b]},
h(a){return this.a4(0,0)},
b0(a){var t=this.a
t.$flags&2&&A.b(t)
if(0>=t.length)return A.a(t,0)
t[0]=a},
aY(){return J.F(B.N.gu(this.a))},
aA(a){var t,s=this.a,r=s.length
for(t=0;t<r;++t)a.an(s[t])},
B(a){var t=this.a,s=t.length
if(s===1){if(0>=s)return A.a(t,0)
t=""+t[0]}else t=A.B(t)
return t}}
A.az.prototype={
eP(a,b){var t,s,r,q
for(t=this.a,s=t.$flags|0,r=0;r<b;++r){q=a.A()
s&2&&A.b(t)
if(!(r<t.length))return A.a(t,r)
t[r]=q}},
L(){return new A.az(new Uint32Array(A.v(this.a)))},
gam(){return B.j},
gl(a){return this.a.length},
U(a,b){var t,s
if(b==null)return!1
if(b instanceof A.az){t=this.a
s=b.a
t=t.length===s.length&&A.j(t)===A.j(s)}else t=!1
return t},
gD(a){return A.j(this.a)},
a4(a,b){var t
A.o(b)
t=this.a
if(!(b>=0&&b<t.length))return A.a(t,b)
return t[b]},
h(a){return this.a4(0,0)},
b0(a){var t=this.a
t.$flags&2&&A.b(t)
if(0>=t.length)return A.a(t,0)
t[0]=a},
aY(){return J.F(B.n.gu(this.a))},
aA(a){var t,s=this.a,r=s.length
for(t=0;t<r;++t)a.aQ(s[t])},
B(a){var t=this.a,s=t.length
if(s===1){if(0>=s)return A.a(t,0)
t=""+t[0]}else t=A.B(t)
return t}}
A.by.prototype={
L(){return new A.by(A.jC(this.a,u.i))},
gam(){return B.o},
gl(a){return this.a.length},
a4(a,b){var t
A.o(b)
t=this.a
if(!(b>=0&&b<t.length))return A.a(t,b)
return t[b].h(0)},
h(a){return this.a4(0,0)},
U(a,b){var t,s,r
if(b==null)return!1
if(b instanceof A.by){t=this.a
s=t.length
r=b.a
t=s===r.length&&A.j(t)===A.j(r)}else t=!1
return t},
gD(a){return A.j(this.a)},
aA(a){var t,s,r,q
for(t=this.a,s=t.length,r=0;r<t.length;t.length===s||(0,A.a1)(t),++r){q=t[r]
a.aQ(q.a)
a.aQ(q.b)}},
B(a){var t=this.a,s=t.length
if(s===1){if(0>=s)return A.a(t,0)
t=t[0].B(0)}else t=A.B(t)
return t}}
A.b6.prototype={
L(){return new A.b6(new Int8Array(A.v(this.a)))},
gam(){return B.au},
gl(a){return this.a.length},
U(a,b){var t,s
if(b==null)return!1
if(b instanceof A.b6){t=this.a
s=b.a
t=t.length===s.length&&A.j(t)===A.j(s)}else t=!1
return t},
gD(a){return A.j(this.a)},
a4(a,b){var t
A.o(b)
t=this.a
if(!(b>=0&&b<t.length))return A.a(t,b)
return t[b]},
h(a){return this.a4(0,0)},
b0(a){var t=this.a
t.$flags&2&&A.b(t)
if(0>=t.length)return A.a(t,0)
t[0]=a},
aY(){return J.F(B.a9.gu(this.a))},
aA(a){a.aZ(J.a8(B.a9.gu(this.a),0,null))},
B(a){var t=this.a,s=t.length
if(s===1){if(0>=s)return A.a(t,0)
t=""+t[0]}else t=A.B(t)
return t}}
A.bB.prototype={
eR(a,b){var t,s,r,q,p
for(t=this.a,s=t.$flags|0,r=0;r<b;++r){q=a.M()
p=$.j_()
p.$flags&2&&A.b(p)
p[0]=q
q=$.l3()
if(0>=q.length)return A.a(q,0)
q=q[0]
s&2&&A.b(t)
if(!(r<t.length))return A.a(t,r)
t[r]=q}},
L(){return new A.bB(new Int16Array(A.v(this.a)))},
gam(){return B.av},
gl(a){return this.a.length},
U(a,b){var t,s
if(b==null)return!1
if(b instanceof A.bB){t=this.a
s=b.a
t=t.length===s.length&&A.j(t)===A.j(s)}else t=!1
return t},
gD(a){return A.j(this.a)},
a4(a,b){var t
A.o(b)
t=this.a
if(!(b>=0&&b<t.length))return A.a(t,b)
return t[b]},
h(a){return this.a4(0,0)},
b0(a){var t=this.a
t.$flags&2&&A.b(t)
if(0>=t.length)return A.a(t,0)
t[0]=a},
aY(){return J.F(B.a0.gu(this.a))},
aA(a){var t,s,r,q=new Int16Array(1),p=J.j6(B.a0.gu(q),0,null),o=this.a,n=o.length
for(t=p.length,s=0;s<n;++s){r=o[s]
if(0>=1)return A.a(q,0)
q[0]=r
if(0>=t)return A.a(p,0)
a.an(p[0])}},
B(a){var t=this.a,s=t.length
if(s===1){if(0>=s)return A.a(t,0)
t=""+t[0]}else t=A.B(t)
return t}}
A.bz.prototype={
eQ(a,b){var t,s,r,q,p
for(t=this.a,s=t.$flags|0,r=0;r<b;++r){q=a.A()
p=$.cG()
p.$flags&2&&A.b(p)
p[0]=q
q=$.il()
if(0>=q.length)return A.a(q,0)
q=q[0]
s&2&&A.b(t)
if(!(r<t.length))return A.a(t,r)
t[r]=q}},
L(){return new A.bz(new Int32Array(A.v(this.a)))},
gam(){return B.aw},
gl(a){return this.a.length},
U(a,b){var t,s
if(b==null)return!1
if(b instanceof A.bz){t=this.a
s=b.a
t=t.length===s.length&&A.j(t)===A.j(s)}else t=!1
return t},
gD(a){return A.j(this.a)},
a4(a,b){var t
A.o(b)
t=this.a
if(!(b>=0&&b<t.length))return A.a(t,b)
return t[b]},
h(a){return this.a4(0,0)},
b0(a){var t=this.a
t.$flags&2&&A.b(t)
if(0>=t.length)return A.a(t,0)
t[0]=a},
aY(){return J.F(B.M.gu(this.a))},
aA(a){var t,s,r,q=this.a,p=q.length
for(t=0;t<p;++t){s=q[t]
r=$.fv()
r.$flags&2&&A.b(r)
r[0]=s
s=$.ik()
if(0>=s.length)return A.a(s,0)
a.aQ(s[0])}},
B(a){var t=this.a,s=t.length
if(s===1){if(0>=s)return A.a(t,0)
t=""+t[0]}else t=A.B(t)
return t}}
A.bA.prototype={
L(){return new A.bA(A.jC(this.a,u.i))},
gam(){return B.aq},
gl(a){return this.a.length},
U(a,b){var t,s,r
if(b==null)return!1
if(b instanceof A.bA){t=this.a
s=t.length
r=b.a
t=s===r.length&&A.j(t)===A.j(r)}else t=!1
return t},
gD(a){return A.j(this.a)},
a4(a,b){var t
A.o(b)
t=this.a
if(!(b>=0&&b<t.length))return A.a(t,b)
return t[b].h(0)},
h(a){return this.a4(0,0)},
aA(a){var t,s,r,q,p,o
for(t=this.a,s=t.length,r=0;r<t.length;t.length===s||(0,A.a1)(t),++r){q=t[r]
p=$.fv()
p.$flags&2&&A.b(p)
p[0]=q.a
o=$.ik()
if(0>=o.length)return A.a(o,0)
a.aQ(o[0])
p[0]=q.b
a.aQ(o[0])}},
B(a){var t=this.a,s=t.length
if(s===1){if(0>=s)return A.a(t,0)
t=t[0].B(0)}else t=A.B(t)
return t}}
A.cg.prototype={
eT(a,b){var t,s,r,q,p
for(t=this.a,s=t.$flags|0,r=0;r<b;++r){q=a.A()
p=$.cG()
p.$flags&2&&A.b(p)
p[0]=q
q=$.l4()
if(0>=q.length)return A.a(q,0)
q=q[0]
s&2&&A.b(t)
if(!(r<t.length))return A.a(t,r)
t[r]=q}},
L(){return new A.cg(new Float32Array(A.v(this.a)))},
gam(){return B.ar},
gl(a){return this.a.length},
U(a,b){var t,s
if(b==null)return!1
if(b instanceof A.cg){t=this.a
s=b.a
t=t.length===s.length&&A.j(t)===A.j(s)}else t=!1
return t},
gD(a){return A.j(this.a)},
aY(){return J.F(B.L.gu(this.a))},
aA(a){var t,s=this.a,r=s.length
for(t=0;t<r;++t)a.io(s[t])},
B(a){var t=this.a,s=t.length
if(s===1){if(0>=s)return A.a(t,0)
t=A.B(t[0])}else t=A.B(t)
return t}}
A.ce.prototype={
eO(a,b){var t,s
for(t=this.a,s=0;s<b;++s)B.a_.i(t,s,a.i7())},
L(){return new A.ce(new Float64Array(A.v(this.a)))},
gam(){return B.as},
gl(a){return this.a.length},
U(a,b){var t,s
if(b==null)return!1
if(b instanceof A.ce){t=this.a
s=b.a
t=t.length===s.length&&A.j(t)===A.j(s)}else t=!1
return t},
gD(a){return A.j(this.a)},
aY(){return J.F(B.a_.gu(this.a))},
aA(a){var t,s=this.a,r=s.length
for(t=0;t<r;++t)a.ip(s[t])},
B(a){var t=this.a,s=t.length
if(s===1){if(0>=s)return A.a(t,0)
t=A.B(t[0])}else t=A.B(t)
return t}}
A.ch.prototype={
L(){return new A.ch(new Uint8Array(A.v(this.a)))},
gam(){return B.t},
gl(a){return this.a.length},
aY(){return this.a},
U(a,b){var t,s
if(b==null)return!1
if(b instanceof A.ch){t=this.a
s=b.a
t=t.length===s.length&&A.j(t)===A.j(s)}else t=!1
return t},
gD(a){return A.j(this.a)},
aA(a){a.aZ(this.a)},
B(a){return"<data>"}}
A.cf.prototype={
L(){return A.it(this.a)},
gam(){return B.at},
gl(a){return 1},
U(a,b){var t
if(b==null)return!1
t=!1
if(b instanceof A.cf)t=this.a===b.a
return t},
gD(a){return this.a},
a4(a,b){if(A.o(b)!==0)throw A.h(A.me("Ifd tags must have exactly one entry (the offset)"))
return this.a},
h(a){return this.a4(0,0)},
b0(a){this.a=a},
aY(){var t=this.a
return new Uint8Array(A.v(A.m([B.a.j(t,24),B.a.j(t,16),B.a.j(t,8),t],u.t)))},
aA(a){a.aQ(this.a)},
B(a){return"Ifd@"+this.a}}
A.fB.prototype={
au(a){var t,s
if(!A.lj(A.z(a,!1,null,0))||a.length<18)return!1
t=A.z(a,!1,null,0)
t.d+=14
s=t.A()
return s>=12&&s<=124}}
A.fD.prototype={}
A.fE.prototype={}
A.fF.prototype={}
A.fJ.prototype={}
A.eq.prototype={$iO:1,
gN(){return this.a},
gP(){return this.b}}
A.fK.prototype={
au(a){var t,s
this.r=A.z(a,!1,null,0)
this.a=new A.eq(A.m([],u.b))
try{t=this.fK()
return t}catch(s){return!1}},
fK(){var t,s,r,q,p,o=this,n=o.r.aX(6)
if(n!=="GIF87a"&&n!=="GIF89a")return!1
t=o.a
t.toString
t.a=o.r.M()
t=o.a
t.toString
t.b=o.r.M()
s=o.r.F()
o.a.toString
new Uint8Array(A.v(A.m([o.r.F()],u.t)));++o.r.d
if((s&128)!==0){t=o.a
t.toString
t.e=A.lz(B.a.O(1,(s&7)+1))
for(r=0;r<o.a.e.b;++r){t=o.r
q=J.e(t.a,t.d++)
t=o.r
p=J.e(t.a,t.d++)
t=o.r
s=J.e(t.a,t.d++)
o.a.e.d.ba(r,q,p,s)}}o.a.toString
return!0}}
A.cd.prototype={
ad(){return"IcoType."+this.b}}
A.ev.prototype={$iO:1,
gN(){return 0},
gP(){return 0}}
A.ew.prototype={}
A.fM.prototype={
au(a){var t,s=this,r=A.z(a,!1,null,0)
s.a=r
try{s.b=A.lC(r)}catch(t){s.b=null}return s.b!=null}}
A.ei.prototype={}
A.b4.prototype={}
A.bw.prototype={}
A.cc.prototype={}
A.h2.prototype={
bo(a){var t,s,r,q,p,o,n
if(a.c-a.d<14)return
for(t=0;t<12;++t){s=B.b9[t]
if(J.e(a.a,a.d++)!==s)return}r=a.X()
q=r.length
p=!1
if(q>=4)if(r[0]===0){o=r.BYTES_PER_ELEMENT
n=A.aD(0,null,B.a.ai(r.byteLength,o))
p=J.j4(B.e.gu(r),r.byteOffset+0*o,n*o).getUint32(0,!1)===q}if(p)this.dh(1,1,r)
else{if(0>=q)return A.a(r,0)
p=r[0]
if(1>=q)return A.a(r,1)
this.dh(p,r[1],A.jV(r,2,null))}},
gi6(){var t,s,r,q,p=this
if(p.c){t=p.a.a
t=t===0||t!==p.b}else t=!0
if(t)return null
s=new A.hP(A.m([],u.h))
for(t=p.a,r=1;r<=p.b;++r){q=t.k(0,r)
q.toString
s.R(0,q)}return s.ie()},
dh(a,b,c){var t=this,s=t.b
if(s===0)s=t.b=b
if(a===0||a>b||b!==s||t.a.aa(a)){t.c=!1
return}t.a.i(0,a,c)}}
A.h3.prototype={
eW(a){var t,s,r,q,p,o,n,m=this,l=null,k="ifd0",j=m.a,i=j.y
if(i.k(0,k).a.aa(274)){t=i.k(0,k).gbn()
t.toString
s=t}else s=0
r=s>=5&&s<=8
q=r?m.c:m.b
t=A.cY(l,l,B.h,0,B.H,r?m.b:m.c,l,0,3,l,B.h,q,!1)
t.e=A.cT(i)
t.gb3().k(0,k).sbn(l)
t.c=j.x
m.d!==$&&A.w()
m.d=t
j=t.a
j=J.F(j.gu(j))
m.e!==$&&A.w()
m.e=j
p=t.a.gak()
o=m.b-1
n=m.c-1
j=m.f
switch(s){case 2:j!==$&&A.w()
m.f=o*3
m.r!==$&&A.w()
m.r=-3
m.w!==$&&A.w()
m.w=p
break
case 3:j!==$&&A.w()
m.f=n*p+o*3
m.r!==$&&A.w()
m.r=-3
m.w!==$&&A.w()
m.w=-p
break
case 4:j!==$&&A.w()
m.f=n*p
m.r!==$&&A.w()
m.r=3
m.w!==$&&A.w()
m.w=-p
break
case 5:j!==$&&A.w()
m.f=0
m.r!==$&&A.w()
m.r=p
m.w!==$&&A.w()
m.w=3
break
case 6:j!==$&&A.w()
m.f=n*3
m.r!==$&&A.w()
m.r=p
m.w!==$&&A.w()
m.w=-3
break
case 7:j!==$&&A.w()
m.f=o*p+n*3
m.r!==$&&A.w()
m.r=-p
m.w!==$&&A.w()
m.w=-3
break
case 8:j!==$&&A.w()
m.f=o*p
m.r!==$&&A.w()
m.r=-p
m.w!==$&&A.w()
m.w=3
break
default:j!==$&&A.w()
m.f=0
m.r!==$&&A.w()
m.r=3
m.w!==$&&A.w()
m.w=p
break}},
ey(d2,d3){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3,c4,c5,c6,c7,c8=this,c9=c8.a,d0=c9.ax,d1=d0.length
switch(d1){case 1:if(0>=d1)return A.a(d0,0)
t=d0[0]
s=t.f
r=t.r
c9=c8.f
c9===$&&A.c()
d1=c8.w
d1===$&&A.c()
q=c9+d2*d1
for(c9=c8.b,p=c8.r,o=c8.e,n=t.e,m=n.length,l=d2;l<d3;++l,q+=d1){k=B.a.j(l,r)
if(!(k<m))return A.a(n,k)
j=n[k]
k=j.length
i=q
h=0
while(h<c9){g=B.a.a3(h,s)
if(!(g<k))return A.a(j,g)
f=j[g]
o===$&&A.c()
o.$flags&2&&A.b(o)
g=o.length
if(!(i>=0&&i<g))return A.a(o,i)
o[i]=f
e=i+1
if(!(e<g))return A.a(o,e)
o[e]=f
e=i+2
if(!(e<g))return A.a(o,e)
o[e]=f;++h
p===$&&A.c()
i+=p}}break
case 3:c9=c9.e
d=c9==null||c9.d===1
if(0>=d1)return A.a(d0,0)
t=d0[0]
if(1>=d1)return A.a(d0,1)
c=d0[1]
if(2>=d1)return A.a(d0,2)
b=d0[2]
s=t.f
r=t.r
a=c.f
a0=c.r
a1=b.f
a2=b.r
a3=$.j2()
c9=c8.f
c9===$&&A.c()
d1=c8.w
d1===$&&A.c()
q=c9+d2*d1
for(c9=c8.b,p=c8.r,o=c8.e,n=t.e,m=n.length,k=c.e,g=k.length,e=b.e,a4=e.length,l=d2;l<d3;++l,q+=d1){a5=B.a.j(l,r)
if(!(a5<m))return A.a(n,a5)
a5=n[a5]
a5.toString
a6=B.a.j(l,a0)
if(!(a6<g))return A.a(k,a6)
a6=k[a6]
a6.toString
a7=B.a.j(l,a2)
if(!(a7<a4))return A.a(e,a7)
a7=e[a7]
a7.toString
if(d){a8=a5.length
a9=a6.length
b0=a7.length
i=q
h=0
while(h<c9){b1=B.a.a3(h,s)
if(!(b1<a8))return A.a(a5,b1)
f=(a5[b1]<<8>>>0)+65536
b1=B.a.a3(h,a)
if(!(b1<a9))return A.a(a6,b1)
b2=a6[b1]-128
b1=B.a.a3(h,a1)
if(!(b1<b0))return A.a(a7,b1)
b3=a7[b1]-128
o===$&&A.c()
b1=B.a.j(f+359*b3,8)
if(!(b1<768))return A.a(a3,b1)
b1=a3[b1]
o.$flags&2&&A.b(o)
b4=o.length
if(!(i>=0&&i<b4))return A.a(o,i)
o[i]=b1
b1=i+1
b5=B.a.j(f-88*b2-183*b3,8)
if(!(b5<768))return A.a(a3,b5)
b5=a3[b5]
if(!(b1<b4))return A.a(o,b1)
o[b1]=b5
b5=i+2
b1=B.a.j(f+454*b2,8)
if(!(b1<768))return A.a(a3,b1)
b1=a3[b1]
if(!(b5<b4))return A.a(o,b5)
o[b5]=b1;++h
p===$&&A.c()
i+=p}}else{a8=a5.length
a9=a6.length
b0=a7.length
i=q
h=0
while(h<c9){o===$&&A.c()
b1=B.a.a3(h,s)
if(!(b1<a8))return A.a(a5,b1)
b1=a5[b1]
o.$flags&2&&A.b(o)
b4=o.length
if(!(i>=0&&i<b4))return A.a(o,i)
o[i]=b1
b1=i+1
b5=B.a.a3(h,a)
if(!(b5<a9))return A.a(a6,b5)
b5=a6[b5]
if(!(b1<b4))return A.a(o,b1)
o[b1]=b5
b5=i+2
b1=B.a.a3(h,a1)
if(!(b1<b0))return A.a(a7,b1)
b1=a7[b1]
if(!(b5<b4))return A.a(o,b5)
o[b5]=b1;++h
p===$&&A.c()
i+=p}}}break
case 4:c9=c9.e
if(c9==null)throw A.h(A.x("Unsupported color mode (4 components)"))
c9=c9.d===0
if(0>=d1)return A.a(d0,0)
t=d0[0]
if(1>=d1)return A.a(d0,1)
c=d0[1]
if(2>=d1)return A.a(d0,2)
b=d0[2]
if(3>=d1)return A.a(d0,3)
b6=d0[3]
s=t.f
r=t.r
a=c.f
a0=c.r
a1=b.f
a2=b.r
b7=b6.f
b8=b6.r
a3=$.j2()
d1=c8.f
d1===$&&A.c()
p=c8.w
p===$&&A.c()
q=d1+d2*p
for(d1=c8.b,o=c8.r,n=c8.e,m=t.e,k=m.length,g=c.e,e=g.length,a4=b.e,a5=a4.length,a6=b6.e,a7=a6.length,l=d2;l<d3;++l,q+=p){a8=B.a.j(l,r)
if(!(a8<k))return A.a(m,a8)
a8=m[a8]
a8.toString
a9=B.a.j(l,a0)
if(!(a9<e))return A.a(g,a9)
a9=g[a9]
a9.toString
b0=B.a.j(l,a2)
if(!(b0<a5))return A.a(a4,b0)
b0=a4[b0]
b0.toString
b1=B.a.j(l,b8)
if(!(b1<a7))return A.a(a6,b1)
b9=a6[b1]
b1=a8.length
b4=a9.length
b5=b0.length
c0=b9.length
i=q
h=0
while(h<d1){c1=B.a.a3(h,b7)
if(!(c1<c0))return A.a(b9,c1)
c2=b9[c1]
if(c9){c1=B.a.a3(h,s)
if(!(c1<b1))return A.a(a8,c1)
c3=a8[c1]
c1=B.a.a3(h,a)
if(!(c1<b4))return A.a(a9,c1)
c4=a9[c1]
c1=B.a.a3(h,a1)
if(!(c1<b5))return A.a(b0,c1)
f=b0[c1]}else{c1=B.a.a3(h,s)
if(!(c1<b1))return A.a(a8,c1)
c5=(a8[c1]<<8>>>0)+65536
c1=B.a.a3(h,a)
if(!(c1<b4))return A.a(a9,c1)
b2=a9[c1]-128
c1=B.a.a3(h,a1)
if(!(c1<b5))return A.a(b0,c1)
b3=b0[c1]-128
c1=B.a.j(c5+359*b3,8)
if(!(c1<768))return A.a(a3,c1)
c3=255-a3[c1]
c1=B.a.j(c5-88*b2-183*b3,8)
if(!(c1<768))return A.a(a3,c1)
c4=255-a3[c1]
c1=B.a.j(c5+454*b2,8)
if(!(c1<768))return A.a(a3,c1)
f=255-a3[c1]}n===$&&A.c()
c1=B.a.j(c3*c2,8)
n.$flags&2&&A.b(n)
c6=n.length
if(!(i>=0&&i<c6))return A.a(n,i)
n[i]=c1
c1=i+1
c7=B.a.j(c4*c2,8)
if(!(c1<c6))return A.a(n,c1)
n[c1]=c7
c7=i+2
c1=B.a.j(f*c2,8)
if(!(c7<c6))return A.a(n,c7)
n[c7]=c1;++h
o===$&&A.c()
i+=o}}break
default:throw A.h(A.x("Unsupported color mode"))}}}
A.fX.prototype={}
A.b7.prototype={}
A.eH.prototype={
im(a){var t,s,r,q,p,o=this,n=A.z(u.L.a(a),!0,null,0)
o.c=n
t=n.cz(2,0)
if(J.e(t.a,t.d)!==255||J.e(t.a,t.d+1)!==216)return!1
if(o.bb()!==216)return!1
s=o.bb()
r=!1
q=!1
for(;;){if(s!==217){n=o.c
n=n.d<n.c}else n=!1
if(!n)break
p=o.c.M()
if(p<2)break
n=o.c
n.d=n.d+(p-2)
switch(s){case 192:case 193:case 194:r=!0
break
case 218:if(r)return!0
q=!0
break}s=o.bb()}return r&&q},
i8(a){var t,s,r,q,p,o,n=this
n.c=A.z(u.L.a(a),!0,null,0)
if(n.bb()!==216)return null
t=new A.eK()
s=n.bb()
r=!1
q=!1
for(;;){if(s!==217){p=n.c
p=p.d<p.c}else p=!1
if(!p)break
switch(s){case 192:case 193:case 194:n.dP(s,n.dN(),!1)
r=!0
break
case 218:n.dU()
q=!0
break
default:n.dU()
break}s=n.bb()}p=n.f
if(p!=null){o=p.e
o.toString
t.a=o
p=p.d
p.toString
t.b=p}p=n.f=null
B.c.cl(n.Q)
return r&&q?t:p},
bo(a){var t,s,r,q,p,o,n=this
n.c=A.z(u.L.a(a),!0,null,0)
n.hd()
if(n.Q.length!==1)throw A.h(A.x("Only single frame JPEGs supported"))
t=n.f
t.toString
if(n.cy!=null)return
if(!n.ay){n.ay=!0
t.i5(n.b===8)}for(s=t.z,r=t.y,q=n.ax,p=0;p<s.length;++p){o=r.k(0,s[p])
B.c.R(q,A.jd(o.a,t.f,o.b,t.r,n.f1(t,o)))}},
gcv(){var t,s=this.f.d
s.toString
t=this.b
return B.a.ai(s+t-1,t)},
hd(){var t,s,r,q,p,o=this
o.ch=0
if(o.bb()!==216)throw A.h(A.x("Start Of Image marker not found."))
t=o.bb()
for(;;){if(t!==217){s=o.c
s===$&&A.c()
s=s.d<s.c}else s=!1
if(!s)break
A:{if(t>=208&&t<=215||t===1){t=o.bb()
break A}r=o.dN()
switch(t){case 224:case 225:case 226:case 227:case 228:case 229:case 230:case 231:case 232:case 233:case 234:case 235:case 236:case 237:case 238:case 239:case 254:o.he(t,r)
break
case 219:o.hg(r)
break
case 192:case 193:case 194:o.hj(t,r)
break
case 195:case 197:case 198:case 199:case 200:case 201:case 202:case 203:case 205:case 206:case 207:throw A.h(A.x("Unhandled frame type "+B.a.d5(t,16)))
case 196:o.hf(r)
break
case 221:o.r=r.M()
break
case 218:o.hp(r)
break
case 255:s=o.c
s===$&&A.c()
if(J.e(s.a,s.d)!==255)--o.c.d
break
default:s=o.c
s===$&&A.c()
q=!1
if(J.e(s.a,s.d+-3)===255){s=o.c
if(J.e(s.a,s.d+-2)>=192){s=o.c
s=J.e(s.a,s.d+-2)<=254}else s=q}else s=q
if(s){o.c.d-=3
break}if(t!==0)throw A.h(A.x("Unknown JPEG marker "+B.a.d5(t,16)))
break}t=o.bb()}}p=o.db.gi6()
if(p!=null)o.x=new A.b5("ICC_PROFILE",B.I,p)},
dU(){var t,s=this.c
s===$&&A.c()
t=s.M()
if(t<2)throw A.h(A.x("Invalid Block"))
s=this.c
s.d=s.d+(t-2)},
dN(){var t,s=this.c
s===$&&A.c()
t=s.M()
if(t<2)throw A.h(A.x("Invalid Block"))
return this.c.ah(t-2)},
bb(){var t,s=this,r=s.c
r===$&&A.c()
if(r.d>=r.c)return 0
do{do{t=s.c.F()
if(t!==255){r=s.c
r=r.d<r.c}else r=!1}while(r)
r=s.c
if(r.d>=r.c)return t
do{t=s.c.F()
if(t===255){r=s.c
r=r.d<r.c}else r=!1}while(r)
if(t===0){r=s.c
r=r.d<r.c}else r=!1}while(r)
return t},
hh(a){if(a.A()!==1165519206)return
if(a.M()!==0)return
this.y.bo(a)},
he(a,b){var t,s,r,q,p,o=this,n=b
if(o.cy!=null)t=a===225||a===238
else t=!1
if(t)o.cx=!0
if(a===224){t=n
s=!1
if(J.e(t.a,t.d)===74){t=n
if(J.e(t.a,t.d+1)===70){t=n
if(J.e(t.a,t.d+2)===73){t=n
if(J.e(t.a,t.d+3)===70){t=n
t=J.e(t.a,t.d+4)===0}else t=s}else t=s}else t=s}else t=s
if(t){t=new A.h4()
s=n
J.e(s.a,s.d+5)
s=n
J.e(s.a,s.d+6)
s=n
J.e(s.a,s.d+7)
s=n
J.e(s.a,s.d+8)
s=n
J.e(s.a,s.d+9)
s=n
J.e(s.a,s.d+10)
s=n
J.e(s.a,s.d+11)
s=n
s=J.e(s.a,s.d+12)
t.f=s
r=n
r=J.e(r.a,r.d+13)
t.r=r
o.d=t
n.cz(14+3*s*r,14)}}else if(a===225)o.hh(n)
else if(a===226)o.db.bo(n)
else if(a===238){t=n
s=!1
if(J.e(t.a,t.d)===65){t=n
if(J.e(t.a,t.d+1)===100){t=n
if(J.e(t.a,t.d+2)===111){t=n
if(J.e(t.a,t.d+3)===98){t=n
if(J.e(t.a,t.d+4)===101){t=n
t=J.e(t.a,t.d+5)===0}else t=s}else t=s}else t=s}else t=s}else t=s
if(t){q=new A.fX()
t=n
J.e(t.a,t.d+6)
t=n
J.e(t.a,t.d+7)
t=n
J.e(t.a,t.d+8)
t=n
J.e(t.a,t.d+9)
t=n
J.e(t.a,t.d+10)
t=n
q.d=J.e(t.a,t.d+11)
o.e=q}}else if(a===254)try{n.ib()}catch(p){}},
hg(a){var t,s,r,q,p,o,n,m,l
for(t=a.c,s=this.z;r=a.d,q=r<t,q;){q=a.a
a.d=r+1
p=J.e(q,r)
o=B.a.j(p,4)
p&=15
if(p>=4)throw A.h(A.x("Invalid number of quantization tables"))
if(s[p]==null)B.c.i(s,p,new Int16Array(64))
n=s[p]
for(r=o!==0,m=0;m<64;++m){l=r?a.M():J.e(a.a,a.d++)
n.toString
q=$.fu()
if(!(m<q.length))return A.a(q,m)
q=q[m]
n.$flags&2&&A.b(n)
if(!(q<64))return A.a(n,q)
n[q]=l}}if(q)throw A.h(A.x("Bad length for DQT block"))},
dP(a,b,c){var t,s,r,q,p,o,n,m,l,k,j=this
if(j.f!=null)throw A.h(A.x("Duplicate JPG frame data found."))
t=A.K(u.q,u.c)
s=A.m([],u.t)
r=new A.eJ(t,s)
r.b=a===194
r.c=b.F()
r.d=b.M()
r.e=b.M()
q=b.F()
for(p=j.z,o=0;o<q;++o){n=J.e(b.a,b.d++)
m=J.e(b.a,b.d++)
l=B.a.j(m,4)
k=J.e(b.a,b.d++)
B.c.R(s,n)
t.i(0,n,new A.b7(l&15,m&15,p,k))}if(c)j.hy(r)
j.f=r
B.c.R(j.Q,r)},
hj(a,b){return this.dP(a,b,!0)},
hy(a){var t,s,r,q=a.e
q.toString
t=a.d
t.toString
if(q===0||t===0)throw A.h(A.x("Invalid JPEG dimensions "+q+"x"+t))
s=this.a
if(s>0&&q*t>s)throw A.h(A.x("JPEG dimensions "+q+"x"+t+" exceed the maximum of "+s+" pixels"))
q=a.y
t=q.a
if(t===0||t>4)throw A.h(A.x("Unsupported number of JPEG components: "+t))
for(q=new A.a6(q,q.r,q.e,A.k(q).p("a6<2>"));q.H();){t=q.d
s=t.a
r=!0
if(s>=1)if(s<=4){t=t.b
t=t<1||t>4}else t=r
else t=r
if(t)throw A.h(A.x("Invalid JPEG sampling factor"))}},
hf(a){var t,s,r,q,p,o,n,m,l,k,j,i
for(t=a.c,s=this.at,r=this.as;q=a.d,q<t;){p=a.a
a.d=q+1
o=J.e(p,q)
n=new Uint8Array(16)
for(m=0,l=0;l<16;++l){q=J.e(a.a,a.d++)
if(!(l<16))return A.a(n,l)
n[l]=q
m+=n[l]}k=a.aG(m)
a.d=a.d+(k.c-k.d)
j=k.X()
if((o&16)!==0){o-=16
i=r}else i=s
if(i.length<=o)B.c.sl(i,o+1)
B.c.i(i,o,this.fQ(n,j))}},
hp(a0){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this
if(++a.ch>100)throw A.h(A.x("Too many JPEG scans"))
t=a0.F()
if(t<1||t>4)throw A.h(A.x("Invalid SOS block"))
s=a.f
r=s.y
if(r.a===4&&a.e==null)throw A.h(A.x("Unsupported color mode (4 components)"))
q=A.m([],u.b7)
for(p=a.as,o=a.at,n=u.C,m=0;m<t;++m){l=J.e(a0.a,a0.d++)
k=J.e(a0.a,a0.d++)
if(!r.aa(l))throw A.h(A.x("Invalid Component in SOS block"))
j=r.k(0,l)
j.toString
i=B.a.j(k,4)&15
h=k&15
g=o.length
if(i<g){if(!(i<g))return A.a(o,i)
g=o[i]
g.toString
j.Q=n.a(g)
j.at=A.kA(g)}g=p.length
if(h<g){if(!(h<g))return A.a(p,h)
g=p[h]
g.toString
j.as=n.a(g)
j.ax=A.kA(g)}B.c.R(q,j)}f=a0.F()
e=a0.F()
d=a0.F()
p=B.a.j(d,4)
o=s.b
o.toString
if(o&&a.b===8&&f>0)return
if(a.cy!=null)throw A.h(B.bH)
c=!1
if(!a.ay){a.ay=!0
o=s.z
if(0>=o.length)return A.a(o,0)
o=r.k(0,o[0])
o.toString
if(a.CW){n=s.b
n.toString
if(!n){n=q.length
if(n===r.a)if(n<=1)r=o.a===1&&o.b===1
else r=!0
else r=c
c=r}}s.en(c,a.b===8)
if(c)a.hu(s)}r=a.c
r===$&&A.c()
o=a.r
b=new A.eL(r,s,q,o,f,e,p&15,d&15,new Int16Array(64))
r=s.w
r===$&&A.c()
b.f=r
b.r=s.b
if(c)b.si3(a.gfd())
b.bB()},
fQ(a,b){var t,s,r,q,p,o,n,m,l=A.m([],u.e8),k=16
for(;;){if(!(k>0&&a[k-1]===0))break;--k}t=u.fe
B.c.R(l,new A.cy(A.aB(2,null,!1,t)))
if(0>=l.length)return A.a(l,0)
s=l[0]
for(r=b.length,q=0,p=0;p<k;){for(o=0;o<a[p];++o){if(0>=l.length)return A.a(l,-1)
s=l.pop()
n=s.b
if(!(q>=0&&q<r))return A.a(b,q)
B.c.i(s.a,n,new A.cc(b[q]))
while(n=s.b,n>0){if(0>=l.length)return A.a(l,-1)
s=l.pop()}s.b=n+1
B.c.R(l,s)
for(;l.length<=p;s=m){n=A.aB(2,null,!1,t)
m=new A.cy(n)
B.c.R(l,m)
B.c.i(s.a,s.b,new A.bw(n))}++q}++p
if(p<k){n=A.aB(2,null,!1,t)
m=new A.cy(n)
B.c.R(l,m)
B.c.i(s.a,s.b,new A.bw(n))
s=m}}if(0>=l.length)return A.a(l,0)
return l[0].a},
f1(a,b){var t,s,r,q,p,o,n,m,l=b.e
l===$&&A.c()
t=b.f
t===$&&A.c()
s=B.a.ai(8,this.b)
r=l*s
q=new Int32Array(64)
p=new Uint8Array(64)
o=A.aB(t*s,null,!1,u.D)
for(n=0;n<t;++n){for(l=n*s,m=0;m<s;++m)B.c.i(o,l+m,new Uint8Array(r))
this.dm(b,n,o,l,p,q)}b.x=new Int16Array(0)
return o},
dm(a,b,c,a0,a1,a2){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d
u.by.a(c)
t=B.a.ai(8,this.b)
s=a.x
s===$&&A.c()
r=a.r
r===$&&A.c()
q=a.c
p=a.d
if(!(p>=0&&p<4))return A.a(q,p)
p=q[p]
p.toString
q=t===8
o=t===1
r=b*r
n=c.length
m=s.length
l=0
for(;;){k=a.e
k===$&&A.c()
if(!(l<k))break
A:{j=r+l
i=j<<6>>>0
if(o){k=a.y?j:i
if(!(k>=0&&k<m))return A.a(s,k)
h=s[k]
if(!(a0<n))return A.a(c,a0)
k=c[a0]
k.toString
g=128+B.b.aF((B.b.aF((5793*B.b.aF((5793*(h*p[0])+512)/1024)+8192)/16384)+8)/16)
if(g<0)f=0
else f=g>255?255:g
k.$flags&2&&A.b(k)
if(!(l<k.length))return A.a(k,l)
k[l]=f
break A}A.oM(p,s,i,a1,a2)
e=l*t
if(q)for(k=e+8,d=0;d<8;++d){f=a0+d
if(!(f<n))return A.a(c,f)
f=c[f]
if(f!=null)B.e.a0(f,e,k,a1,d<<3>>>0)}else A.lL(a1,t,c,a0,e)}++l}},
hO(a){var t,s,r,q=this
u.L.a(a)
q.CW=!0
try{q.bo(a)}catch(t){if(A.cF(t) instanceof A.fo)return q.du(a)
else throw t}s=q.cy
if(s==null)return A.ky(q)
if(q.cx)return q.du(a)
r=s.d
r===$&&A.c()
r.c=q.x
return r},
du(a){var t
u.L.a(a)
t=A.fZ()
t.a=this.a
t.b=this.b
t.bo(a)
return A.ky(t)},
hu(a){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=this,c=B.a.ai(8,d.b),b=d.dx
B.c.cl(b)
for(t=a.z,s=t.length,r=u.h,q=a.y,p=d.ax,o=u.D,n=0;n<t.length;t.length===s||(0,A.a1)(t),++n){m=q.k(0,t[n])
l=m.a
k=a.f
j=m.b
i=a.r
h=m.f
h===$&&A.c()
B.c.R(p,A.jd(l,k,j,i,A.aB(h*c,null,!1,o)))
g=j*c
f=A.m(new Array(g),r)
for(l=m.e,e=0;e<g;++e){l===$&&A.c()
f[e]=new Uint8Array(l*c)}B.c.R(b,f)}d.cy=A.jy(d)},
fe(a6){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4=this,a5=a4.f
a5.toString
t=B.a.ai(8,a4.b)
for(s=a5.z,r=a4.dy,q=a4.fr,p=a5.y,o=a4.ax,n=a4.dx,m=0;m<s.length;++m){l=p.k(0,s[m])
l.toString
if(!(m<o.length))return A.a(o,m)
k=o[m].e
if(!(m<n.length))return A.a(n,m)
j=n[m]
for(i=l.b,h=a6*i,g=0;g<i;++g){f=h+g
e=l.f
e===$&&A.c()
if(f>=e)break
for(e=f*t,d=g*t,c=0;c<t;++c){b=d+c
if(!(b<j.length))return A.a(j,b)
B.c.i(k,e+c,j[b])}a4.dm(l,g,k,e,r,q)}l=l.x
l===$&&A.c()
i=a4.fx
h=l.length
if(i.length<h)i=a4.fx=new Int16Array(h)
B.a0.aq(l,0,h,i)}a=a5.r*t
a0=a6*a
a1=Math.min(a0+a,a4.gcv())
if(a0<a1)a4.cy.ey(a0,a1)
for(m=0;m<s.length;++m){a5=p.k(0,s[m])
a5.toString
if(!(m<o.length))return A.a(o,m)
k=o[m].e
a5=a5.b
a2=a6*a5*t
a5=a2+a5*t
r=k.length
a3=a2
for(;;){if(!(a3<a5&&a3<r))break
B.c.i(k,a3,null);++a3}}}}
A.cy.prototype={}
A.fo.prototype={}
A.eJ.prototype={
en(a,b){var t,s,r,q,p,o,n,m,l,k,j=this
for(t=j.y,s=A.k(t).p("M<1>"),r=new A.M(t,t.r,t.e,s);r.H();){q=t.k(0,r.d)
j.f=Math.max(j.f,q.a)
j.r=Math.max(j.r,q.b)}r=j.e
r.toString
j.w=B.b.aO(r/8/j.f)
r=j.d
r.toString
j.x=B.b.aO(r/8/j.r)
for(s=new A.M(t,t.r,t.e,s);s.H();){r=t.k(0,s.d)
r.toString
p=j.e
p.toString
o=r.a
n=B.b.aO(B.b.aO(p/8)*o/j.f)
p=j.d
p.toString
m=r.b
l=B.b.aO(B.b.aO(p/8)*m/j.r)
k=j.w*o
o=j.x
r.e=n
r.f=l
r.r=k
o=r.w=o*m
r.y=b
r.z=a?m:0
p=a?m:o
o=b?1:64
r.x=new Int16Array(k*p*o)}},
i5(a){return this.en(!1,a)}}
A.eK.prototype={$iO:1,
gN(){return this.a},
gP(){return this.b}}
A.h4.prototype={}
A.eL.prototype={
bB(){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=this,a=b.y,a0=a.length,a1=b.r
a1.toString
if(a1)if(b.Q===0)t=b.at===0?b.gfh():b.gfj()
else t=b.at===0?b.gf7():b.gf9()
else t=b.gff()
a1=a0===1
if(a1){if(0>=a0)return A.a(a,0)
s=a[0]
r=s.e
r===$&&A.c()
s=s.f
s===$&&A.c()
q=r*s}else{s=b.f
s===$&&A.c()
r=b.b.x
r===$&&A.c()
q=s*r}s=b.z
if(s==null||s===0)b.z=q
for(s=b.a,r=u.E,p=0;p<q;){for(o=0;o<a0;++o){if(!(o<a.length))return A.a(a,o)
a[o].ay=0}b.db=0
if(a1){if(0>=a.length)return A.a(a,0)
n=a[0]
m=0
for(;;){l=b.z
l.toString
if(!(m<l))break
r.a(t)
l=n.e
l===$&&A.c()
k=B.a.ai(p,l)
j=B.a.a7(p,l)
l=n.z
l=l>0?B.a.a7(k,l):k
i=n.r
i===$&&A.c()
b.dw(n,t,l*i+j);++p
if(b.ay!=null&&B.a.a7(p,n.e)===0)b.cU(B.a.ai(p,n.e));++m}}else{m=0
for(;;){l=b.z
l.toString
if(!(m<l))break
for(o=0;o<a0;++o){if(!(o<a.length))return A.a(a,o)
n=a[o]
h=n.a
g=n.b
for(f=0;f<g;++f)for(e=0;e<h;++e)b.fn(n,t,p,f,e)}++p
if(b.ay!=null){l=b.f
l===$&&A.c()
l=B.a.a7(p,l)===0}else l=!1
if(l){l=b.f
l===$&&A.c()
b.cU(B.a.ai(p,l))}++m}}b.cx=b.CW=0
l=b.cy=!1
if(p>=q)break
d=J.e(s.a,s.d)
c=J.e(s.a,s.d+1)
if(d===255)if(c>=208?c<=215:l)s.d+=2
else break}if(b.ay!=null){if(a1){if(0>=a.length)return A.a(a,0)
a=a[0].f
a===$&&A.c()}else{a=b.b.x
a===$&&A.c()}b.cU(a)}},
cU(a){var t,s
while(t=this.ch,t<a){s=this.ay
s.toString
this.ch=t+1
s.$1(t)}},
cI(){var t,s,r=this,q=r.a,p=q.c
for(;;){if(!(r.cx<=24&&!r.cy))break
t=q.d
if(t>=p){r.cy=!0
break}s=J.e(q.a,t)
if(s===255){t=q.d
if(p-t<2||J.e(q.a,t+1)!==0){r.cy=!0
break}q.d+=2}else ++q.d
r.CW=(r.CW<<8|s)>>>0
r.cx+=8}},
bM(){var t=this,s=t.cx
if(s===0){t.cI()
s=t.cx
if(s===0)return null}--s
t.cx=s
return B.a.aj(t.CW,s)&1},
bX(a,b){var t,s,r,q,p,o,n=this
u.C.a(a)
if(n.cx<9)n.cI()
t=n.cx
if(t>=9){s=B.a.aj(n.CW,t-9)&511
if(!(s<b.length))return A.a(b,s)
r=b[s]
if(r!==0){n.cx=t-(r>>>8)
return r&255}}for(q=a;;){p=n.bM()
if(p==null)return null
if(p>>>0!==p||p>=2)return A.a(q,p)
o=q[p]
if(o instanceof A.cc)return o.a
if(!(o instanceof A.bw))return null
q=o.a}},
cR(a){var t=this,s=t.cx
if(s<a){t.cI()
s=t.cx
if(s<a){t.cx=0
return null}}s-=a
t.cx=s
return(B.a.aj(t.CW,s)&B.a.O(1,a)-1)>>>0},
bY(a){var t
if(a==null)return 0
if(a===1)return this.bM()===1?1:-1
t=this.cR(a)
if(t==null)return 0
if(t>=B.a.a9(1,a-1))return t
return t+B.a.O(-1,a)+1},
fg(a,b,c){var t,s,r,q,p,o,n,m,l=this,k=a.Q
k===$&&A.c()
t=a.at
t===$&&A.c()
s=l.bX(k,t)
r=s===0?0:l.bY(s)
k=a.ay
k===$&&A.c()
k+=r
a.ay=k
b.$flags&2&&A.b(b)
t=b.length
if(!(c<t))return A.a(b,c)
b[c]=k
for(q=1;q<64;){k=a.as
k===$&&A.c()
p=a.ax
p===$&&A.c()
o=l.bX(k,p)
if(o==null)break
n=o&15
m=o>>>4
if(n===0){if(m<15)break
q+=16
continue}q+=m
n=l.bY(n)
k=$.fu()
if(!(q>=0&&q<k.length))return A.a(k,q)
k=c+k[q]
b.$flags&2&&A.b(b)
if(!(k<t))return A.a(b,k)
b[k]=n;++q}},
fi(a,b,c){var t,s,r,q=a.Q
q===$&&A.c()
t=a.at
t===$&&A.c()
s=this.bX(q,t)
r=s===0?0:B.a.O(this.bY(s),this.ax)
q=a.ay
q===$&&A.c()
q+=r
a.ay=q
b.$flags&2&&A.b(b)
if(!(c<b.length))return A.a(b,c)
b[c]=q},
fk(a,b,c){var t,s
if(!(c<b.length))return A.a(b,c)
t=b[c]
s=this.bM()
s.toString
s=B.a.O(s,this.ax)
b.$flags&2&&A.b(b)
b[c]=(t|s)>>>0},
f8(a,b,c){var t,s,r,q,p,o,n,m=this,l=m.db
if(l>0){m.db=l-1
return}t=m.Q
s=m.as
for(l=m.ax;t<=s;){r=a.as
r===$&&A.c()
q=a.ax
q===$&&A.c()
q=m.bX(r,q)
q.toString
p=q&15
o=q>>>4
if(p===0){if(o<15){l=m.cR(o)
l.toString
m.db=l+B.a.O(1,o)-1
break}t+=16
continue}t+=o
r=$.fu()
if(!(t>=0&&t<r.length))return A.a(r,t)
r=c+r[t]
q=m.bY(p)
n=B.a.O(1,l)
b.$flags&2&&A.b(b)
if(!(r<b.length))return A.a(b,r)
b[r]=q*n;++t}},
fa(a,b,c){var t,s,r,q,p,o,n,m,l=this,k=l.Q,j=l.as
A:for(t=b.length,s=l.ax,r=0;k<=j;){q=$.fu()
if(!(k>=0&&k<q.length))return A.a(q,k)
p=c+q[k]
q=l.dx
switch(q){case 0:q=a.as
q===$&&A.c()
o=a.ax
o===$&&A.c()
n=l.bX(q,o)
if(n==null)throw A.h(A.x("Invalid progressive encoding"))
m=n&15
r=n>>>4
if(m===0)if(r<15){q=l.cR(r)
q.toString
l.db=q+B.a.O(1,r)
l.dx=4}else{l.dx=1
r=16}else{if(m!==1)throw A.h(A.x("invalid ACn encoding"))
l.dy=l.bY(m)
l.dx=r!==0?2:3}continue A
case 1:case 2:if(!(p<t))return A.a(b,p)
o=b[p]
if(o!==0){q=l.bM()
q.toString
q=B.a.O(q,s)
b.$flags&2&&A.b(b)
b[p]=o+q}else{--r
if(r===0)l.dx=q===2?3:0}break
case 3:if(!(p<t))return A.a(b,p)
q=b[p]
if(q!==0){o=l.bM()
o.toString
o=B.a.O(o,s)
b.$flags&2&&A.b(b)
b[p]=q+o}else{q=l.dy
q===$&&A.c()
q=B.a.O(q,s)
b.$flags&2&&A.b(b)
b[p]=q
l.dx=0}break
case 4:if(!(p<t))return A.a(b,p)
q=b[p]
if(q!==0){o=l.bM()
o.toString
o=B.a.O(o,s)
b.$flags&2&&A.b(b)
b[p]=q+o}break}++k}if(l.dx===4)if(--l.db===0)l.dx=0},
fn(a,b,c,d,e){var t,s,r,q
u.E.a(b)
t=this.f
t===$&&A.c()
s=B.a.ai(c,t)*a.b+d
r=B.a.a7(c,t)*a.a+e
t=a.w
t===$&&A.c()
if(s<t){t=a.r
t===$&&A.c()
t=r>=t}else t=!0
if(t)return
t=a.z
t=t>0?B.a.a7(s,t):s
q=a.r
q===$&&A.c()
this.dw(a,b,t*q+r)},
dw(a,b,c){var t,s,r
u.E.a(b)
t=a.x
t===$&&A.c()
if(!a.y){b.$3(a,t,c<<6>>>0)
return}s=this.fr
if(!(c>=0&&c<t.length))return A.a(t,c)
r=t[c]
s.$flags&2&&A.b(s)
s[0]=r
b.$3(a,s,0)
r=s[0]
t.$flags&2&&A.b(t)
t[c]=r},
si3(a){this.ay=u.bJ.a(a)}}
A.eI.prototype={
au(a){var t,s=a.length,r=!0
if(s>=2){if(0>=s)return A.a(a,0)
if(a[0]===255){if(1>=s)return A.a(a,1)
s=a[1]!==216}else s=r}else s=r
if(s)return!1
try{s=A.fZ().im(a)
return s}catch(t){return!1}},
bT(a){return A.cD(new A.h0(this,a),u._)},
cX(a){return A.cD(new A.h_(this,a),u.H)},
fR(a){var t,s=this.d
if(s==null)return null
t=A.fZ()
t.a=this.a
t.b=1
return t.hO(s.a)}}
A.h0.prototype={
$0(){var t=this.b
this.a.d=A.z(t,!0,null,0)
return A.fZ().i8(t)},
$S:4}
A.h_.prototype={
$0(){return this.a.fR(this.b)},
$S:5}
A.fY.prototype={
ad(){return"JpegChroma."+this.b}}
A.h1.prototype={
eE(a){a=B.a.h(B.a.G(a,1,100))
if(this.Q===a)return
this.fM(a<50?B.b.aF(5000/a):B.a.aF(200-a*2))
this.Q=a},
cY(b2,b3){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1=this
if(b2.gN()<1||b2.gP()<1||b2.a==null)A.S(A.x("Cannot encode an empty image"))
t=A.jE(!0,8192)
b1.bt(t,216)
b1.bt(t,224)
t.an(16)
t.v(74)
t.v(70)
t.v(73)
t.v(70)
t.v(0)
t.v(1)
t.v(1)
t.v(0)
t.an(1)
t.an(1)
t.v(0)
t.v(0)
b1.hB(t,b2.gb3())
s=b2.c
if(s!=null)A.px(t,s.hP())
b1.hA(t)
s=b2.gN()
r=b2.gP()
b1.bt(t,192)
t.an(17)
t.v(8)
t.an(r)
t.an(s)
t.v(3)
t.v(1)
s=b3===B.T
t.v(s?17:34)
t.v(0)
t.v(2)
t.v(17)
t.v(1)
t.v(3)
t.v(17)
t.v(1)
b1.hz(t)
b1.bt(t,218)
t.an(12)
t.v(3)
t.v(1)
t.v(0)
t.v(2)
t.v(17)
t.v(3)
t.v(17)
t.v(0)
t.v(63)
t.v(0)
b1.at=b1.as=0
q=b2.gN()
p=b2.gP()
if(s){o=new Float32Array(64)
n=new Float32Array(64)
m=new Float32Array(64)
for(s=b1.c,r=b1.d,l=0,k=0,j=0,i=0;i<p;i+=8)for(h=0;h<q;h+=8){b1.bU(b2,h,i,q,p,o,n,m,B.C)
g=b1.e
g===$&&A.c()
f=b1.r
f===$&&A.c()
l=b1.bi(t,o,s,l,g,f)
f=b1.f
f===$&&A.c()
g=b1.w
g===$&&A.c()
k=b1.bi(t,n,r,k,f,g)
j=b1.bi(t,m,r,j,b1.f,b1.w)}}else{s=u.v
o=J.bH(4,s)
for(e=0;e<4;++e)o[e]=new Float32Array(64)
n=J.bH(4,s)
for(e=0;e<4;++e)n[e]=new Float32Array(64)
m=J.bH(4,s)
for(e=0;e<4;++e)m[e]=new Float32Array(64)
d=new Float32Array(64)
c=new Float32Array(64)
for(s=b1.c,r=b1.d,l=0,k=0,j=0,i=0;i<p;i+=16)for(g=i+8,h=0;h<q;h+=16){f=o[0]
b=n[0]
a=m[0]
b1.bU(b2,h,i,q,p,f,b,a,B.C)
a0=h+8
a1=o[1]
a2=n[1]
a3=m[1]
b1.bU(b2,a0,i,q,p,a1,a2,a3,B.C)
a4=o[2]
a5=n[2]
a6=m[2]
b1.bU(b2,h,g,q,p,a4,a5,a6,B.C)
a7=o[3]
a8=n[3]
a9=m[3]
b1.bU(b2,a0,g,q,p,a7,a8,a9,B.C)
b1.dA(d,b,a2,a5,a8)
b1.dA(c,a,a3,a6,a9)
a9=b1.e
a9===$&&A.c()
a6=b1.r
a6===$&&A.c()
l=b1.bi(t,a7,s,b1.bi(t,a4,s,b1.bi(t,a1,s,b1.bi(t,f,s,l,a9,a6),b1.e,b1.r),b1.e,b1.r),b1.e,b1.r)
a6=b1.f
a6===$&&A.c()
a9=b1.w
a9===$&&A.c()
k=b1.bi(t,d,r,k,a6,a9)
j=b1.bi(t,c,r,j,b1.f,b1.w)}}b0=8-b1.at
b1.bk(t,B.a.a9(1,b0)-1,b0)
b1.bt(t,217)
return J.a8(B.e.gu(t.c),0,t.a)},
bU(a,b,c,d,a0,a1,a2,a3,a4){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e
if(a.gE()===B.h&&!a.gbm()&&a.gbQ()>=3){t=a.a
this.f3(J.F(t.gu(t)),a.a.gak(),a.gbQ(),b,c,d,a0,a1,a2,a3,a4)
return}for(t=this.z,s=c+1,r=null,q=0;q<64;++q){p=q>>>3
o=c+p
n=b+(q&7)
if(o>=a0)o-=s+p-a0
if(n>=d)n-=n-d+1
m=a.a
r=m==null?null:m.K(n,o,r)
if(r==null)r=new A.J()
l=r.gE()!==B.h?r.aw(B.h):r
k=B.b.h(l.gm())
j=B.b.h(l.gq())
i=B.b.h(l.gt())
if(l.gl(l)>3){h=l.gS()
g=1-h
k=B.a.G(B.b.bw(k*h+a4.k(0,0)*g),0,255)
j=B.a.G(B.b.bw(j*h+a4.k(0,1)*g),0,255)
i=B.a.G(B.b.bw(i*h+a4.k(0,2)*g),0,255)}if(!(k>=0&&k<2048))return A.a(t,k)
m=t[k]
f=j+256
if(!(f>=0&&f<2048))return A.a(t,f)
f=t[f]
e=i+512
if(!(e>=0&&e<2048))return A.a(t,e)
e=B.a.j(m+f+t[e],16)
a1.$flags&2&&A.b(a1)
if(!(q<64))return A.a(a1,q)
a1[q]=e-128
e=k+768
if(!(e<2048))return A.a(t,e)
e=t[e]
f=j+1024
if(!(f>=0&&f<2048))return A.a(t,f)
f=t[f]
m=i+1280
if(!(m>=0&&m<2048))return A.a(t,m)
m=B.a.j(e+f+t[m],16)
a2.$flags&2&&A.b(a2)
if(!(q<64))return A.a(a2,q)
a2[q]=m-128
m=k+1280
if(!(m<2048))return A.a(t,m)
m=t[m]
f=j+1536
if(!(f>=0&&f<2048))return A.a(t,f)
f=t[f]
e=i+1792
if(!(e>=0&&e<2048))return A.a(t,e)
e=B.a.j(m+f+t[e],16)
a3.$flags&2&&A.b(a3)
if(!(q<64))return A.a(a3,q)
a3[q]=e-128}},
f3(a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a=this.z,a0=b3.k(0,0),a1=b3.k(0,1),a2=b3.k(0,2)
for(t=a5>3,s=a3.length,r=a8-1,q=a9-1,p=0,o=0;p<8;++p){n=a7+p
m=(n<a9?n:q)*a4
for(l=0;l<8;++l,++o){k=a6+l
j=m+(k<a8?k:r)*a5
if(!(j>=0&&j<s))return A.a(a3,j)
i=a3[j]
h=j+1
if(!(h<s))return A.a(a3,h)
g=a3[h]
h=j+2
if(!(h<s))return A.a(a3,h)
f=a3[h]
if(t){h=j+3
if(!(h<s))return A.a(a3,h)
e=a3[h]/255
d=1-e
i=B.a.G(B.b.bw(i*e+a0*d),0,255)
g=B.a.G(B.b.bw(g*e+a1*d),0,255)
f=B.a.G(B.b.bw(f*e+a2*d),0,255)}if(!(i>=0&&i<2048))return A.a(a,i)
h=a[i]
c=g+256
if(!(c>=0&&c<2048))return A.a(a,c)
c=a[c]
b=f+512
if(!(b>=0&&b<2048))return A.a(a,b)
b=B.a.j(h+c+a[b],16)
b0.$flags&2&&A.b(b0)
if(!(o>=0&&o<64))return A.a(b0,o)
b0[o]=b-128
b=i+768
if(!(b<2048))return A.a(a,b)
b=a[b]
c=g+1024
if(!(c>=0&&c<2048))return A.a(a,c)
c=a[c]
h=f+1280
if(!(h>=0&&h<2048))return A.a(a,h)
h=B.a.j(b+c+a[h],16)
b1.$flags&2&&A.b(b1)
if(!(o<64))return A.a(b1,o)
b1[o]=h-128
h=i+1280
if(!(h<2048))return A.a(a,h)
h=a[h]
c=g+1536
if(!(c>=0&&c<2048))return A.a(a,c)
c=a[c]
b=f+1792
if(!(b>=0&&b<2048))return A.a(a,b)
b=B.a.j(h+c+a[b],16)
b2.$flags&2&&A.b(b2)
if(!(o<64))return A.a(b2,o)
b2[o]=b-128}}},
dA(a,b,c,d,e){var t,s,r,q,p,o,n,m
for(t=a.$flags|0,s=0;s<64;++s){if(s<32)r=B.a.a7(s,8)<4?b:c
else r=B.a.a7(s,8)<4?d:e
q=(B.a.a1(B.a.a7(s,32),8)<<4>>>0)+(B.a.a7(s,4)<<1>>>0)
if(!(q<64))return A.a(r,q)
p=r[q]
o=q+1
if(!(o<64))return A.a(r,o)
o=r[o]
n=q+8
if(!(n<64))return A.a(r,n)
n=r[n]
m=q+9
if(!(m<64))return A.a(r,m)
m=r[m]
t&2&&A.b(a)
if(!(s<64))return A.a(a,s)
a[s]=(p+o+n+m)/4}},
bt(a,b){a.v(255)
a.v(b&255)},
fM(a){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c=this
for(t=c.a,s=t.$flags|0,r=0;r<64;++r){q=B.b.aF((B.fk[r]*a+50)/100)
if(q<1)q=1
else if(q>255)q=255
p=B.J[r]
s&2&&A.b(t)
if(!(p<64))return A.a(t,p)
t[p]=q}for(s=c.b,p=s.$flags|0,o=0;o<64;++o){n=B.b.aF((B.cL[o]*a+50)/100)
if(n<1)n=1
else if(n>255)n=255
m=B.J[o]
p&2&&A.b(s)
if(!(m<64))return A.a(s,m)
s[m]=n}for(p=c.c,m=p.$flags|0,l=c.d,k=l.$flags|0,j=0,i=0;i<8;++i)for(h=0;h<8;++h){if(!(j>=0&&j<64))return A.a(B.J,j)
g=B.J[j]
if(!(g<64))return A.a(t,g)
f=t[g]
e=B.aF[i]
d=B.aF[h]
m&2&&A.b(p)
p[j]=1/(f*e*d*8)
g=s[g]
k&2&&A.b(l)
l[j]=1/(g*e*d*8);++j}},
c9(a,b){var t,s,r,q,p,o,n,m=u.L
m.a(a)
m.a(b)
m=new Int32Array(256)
t=new Uint8Array(256)
for(s=b.length,r=0,q=0,p=1;p<=16;++p){for(o=1;o<=a[p];++o){if(!(q>=0&&q<s))return A.a(b,q)
n=b[q]
if(!(n<256))return A.a(m,n)
m[n]=r
t[n]=p;++q;++r}r*=2}return new A.hS(m,t)},
fN(){var t,s,r
for(t=this.z,s=t.$flags|0,r=0;r<256;++r){s&2&&A.b(t)
t[r]=19595*r
t[r+256]=38470*r
t[r+512]=7471*r+32768
t[r+768]=-11059*r
t[r+1024]=-21709*r
t[r+1280]=32768*r+8421375
t[r+1536]=-27439*r
t[r+1792]=-5329*r}},
fB(d5,d6){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1,c2,c3,c4,c5,c6,c7,c8,c9,d0,d1,d2,d3,d4
for(t=d5.$flags|0,s=0,r=0;r<8;++r){if(!(s<64))return A.a(d5,s)
q=d5[s]
p=s+1
if(!(p<64))return A.a(d5,p)
o=d5[p]
n=s+2
if(!(n<64))return A.a(d5,n)
m=d5[n]
l=s+3
if(!(l<64))return A.a(d5,l)
k=d5[l]
j=s+4
if(!(j<64))return A.a(d5,j)
i=d5[j]
h=s+5
if(!(h<64))return A.a(d5,h)
g=d5[h]
f=s+6
if(!(f<64))return A.a(d5,f)
e=d5[f]
d=s+7
if(!(d<64))return A.a(d5,d)
c=d5[d]
b=q+c
a=q-c
a0=o+e
a1=o-e
a2=m+g
a3=m-g
a4=k+i
a5=b+a4
a6=b-a4
a7=a0+a2
t&2&&A.b(d5)
if(!(s<64))return A.a(d5,s)
d5[s]=a5+a7
if(!(j<64))return A.a(d5,j)
d5[j]=a5-a7
a8=(a0-a2+a6)*0.707106781
if(!(n<64))return A.a(d5,n)
d5[n]=a6+a8
if(!(f<64))return A.a(d5,f)
d5[f]=a6-a8
a5=k-i+a3
a9=a1+a
b0=(a5-a9)*0.382683433
b1=0.5411961*a5+b0
b2=1.306562965*a9+b0
b3=(a3+a1)*0.707106781
b4=a+b3
b5=a-b3
if(!(h<64))return A.a(d5,h)
d5[h]=b5+b1
if(!(l<64))return A.a(d5,l)
d5[l]=b5-b1
if(!(p<64))return A.a(d5,p)
d5[p]=b4+b2
if(!(d<64))return A.a(d5,d)
d5[d]=b4-b2
s+=8}for(s=0,r=0;r<8;++r){if(!(s<64))return A.a(d5,s)
q=d5[s]
p=s+8
if(!(p<64))return A.a(d5,p)
o=d5[p]
n=s+16
if(!(n<64))return A.a(d5,n)
m=d5[n]
l=s+24
if(!(l<64))return A.a(d5,l)
k=d5[l]
j=s+32
if(!(j<64))return A.a(d5,j)
i=d5[j]
h=s+40
if(!(h<64))return A.a(d5,h)
g=d5[h]
f=s+48
if(!(f<64))return A.a(d5,f)
e=d5[f]
d=s+56
if(!(d<64))return A.a(d5,d)
c=d5[d]
b6=q+c
b7=q-c
b8=o+e
b9=o-e
c0=m+g
c1=m-g
c2=k+i
c3=b6+c2
c4=b6-c2
c5=b8+c0
t&2&&A.b(d5)
if(!(s<64))return A.a(d5,s)
d5[s]=c3+c5
if(!(j<64))return A.a(d5,j)
d5[j]=c3-c5
c6=(b8-c0+c4)*0.707106781
if(!(n<64))return A.a(d5,n)
d5[n]=c4+c6
if(!(f<64))return A.a(d5,f)
d5[f]=c4-c6
c3=k-i+c1
c7=b9+b7
c8=(c3-c7)*0.382683433
c9=0.5411961*c3+c8
d0=1.306562965*c7+c8
d1=(c1+b9)*0.707106781
d2=b7+d1
d3=b7-d1
if(!(h<64))return A.a(d5,h)
d5[h]=d3+c9
if(!(l<64))return A.a(d5,l)
d5[l]=d3-c9
if(!(p<64))return A.a(d5,p)
d5[p]=d2+d0
if(!(d<64))return A.a(d5,d)
d5[d]=d2-d0;++s}for(t=this.x,r=0;r<64;++r){d4=d5[r]*d6[r]
p=d4>0?B.b.h(d4+0.5):B.b.h(d4-0.5)
t.$flags&2&&A.b(t)
t[r]=p}return t},
hB(a,b){var t,s
if(b.gb4(0))return
t=A.jE(!1,8192)
b.aA(t)
s=J.a8(B.e.gu(t.c),0,t.a)
this.bt(a,225)
a.an(s.length+8)
a.aQ(1165519206)
a.an(0)
a.aZ(s)},
hA(a){var t,s,r
this.bt(a,219)
a.an(132)
a.v(0)
for(t=this.a,s=0;s<64;++s)a.v(t[s])
a.v(1)
for(t=this.b,r=0;r<64;++r)a.v(t[r])},
hz(a){var t,s,r,q,p,o,n,m
this.bt(a,196)
a.an(418)
a.v(0)
for(t=0;t<16;){++t
a.v(B.bf[t])}for(s=0;s<=11;++s)a.v(B.V[s])
a.v(16)
for(r=0;r<16;){++r
a.v(B.aA[r])}for(q=0;q<=161;++q)a.v(B.aG[q])
a.v(1)
for(p=0;p<16;){++p
a.v(B.aR[p])}for(o=0;o<=11;++o)a.v(B.V[o])
a.v(17)
for(n=0;n<16;){++n
a.v(B.aL[n])}for(m=0;m<=161;++m)a.v(B.aZ[m])},
bi(a,b,c,a0,a1,a2){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f=this,e=f.fB(b,c),d=f.y
for(t=d.$flags|0,s=0;s<64;++s){r=B.J[s]
q=e[s]
t&2&&A.b(d)
if(!(r<64))return A.a(d,r)
d[r]=q}t=d[0]
p=t-a0
if(p===0)f.bk(a,a1.a[0],a1.b[0])
else{o=B.a.gec(p<0?-p:p)
r=a1.a
if(!(o>=0&&o<256))return A.a(r,o)
f.bk(a,r[o],a1.b[o])
f.bk(a,A.lN(p,o),o)}n=63
for(;;){if(!(n>0&&d[n]===0))break;--n}if(n===0){f.bk(a,a2.a[0],a2.b[0])
return t}for(r=a2.a,q=a2.b,m=1;m<=n;){l=m
for(;;){if(!(l>=0&&l<64))return A.a(d,l)
if(!(d[l]===0&&l<=n))break;++l}k=l-m
if(k>=16){j=B.a.j(k,4)
for(i=1;i<=j;++i)f.bk(a,r[240],q[240])
k&=15}h=d[l]
o=B.a.gec(h<0?-h:h)
g=(k<<4>>>0)+o
if(!(g>=0&&g<256))return A.a(r,g)
f.bk(a,r[g],q[g])
f.bk(a,h>0?h:h+B.a.a9(1,o)-1,o)
m=l+1}if(n!==63)f.bk(a,r[0],q[0])
return t},
bk(a,b,c){var t,s,r=this
r.as=(B.a.a9(r.as,c)|b)>>>0
r.at+=c
while(t=r.at,t>=8){t-=8
r.at=t
s=B.a.aj(r.as,t)&255
a.v(s)
if(s===255)a.v(0)}r.as=(r.as&B.a.a9(1,t)-1)>>>0}}
A.hS.prototype={
gl(a){return this.b}}
A.cr.prototype={
ad(){return"PngDisposeMode."+this.b}}
A.dC.prototype={
ad(){return"PngBlendMode."+this.b}}
A.dD.prototype={}
A.eA.prototype={}
A.ba.prototype={
ad(){return"PngFilterType."+this.b}}
A.eY.prototype={
sN(a){this.a=A.o(a)},
sP(a){this.b=A.o(a)},
sT(a){this.w=u.di.a(a)},
sij(a){this.x=u.eg.a(a)},
$iO:1,
gN(){return this.a},
gP(){return this.b}}
A.eB.prototype={}
A.eX.prototype={
au(a){var t
if(a.length<8)return!1
for(t=0;t<8;++t)if(a[t]!==B.b3[t])return!1
return!0},
bT(a){return A.cD(new A.hf(this,a),u._)},
h5(b7){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4=this,b5=null,b6=A.z(b7,!0,b5,0)
b4.e=b6
t=b6.ah(8)
for(s=0;s<8;++s)if(J.e(t.a,t.d+s)!==B.b3[s])return b5
for(b6=b4.a,r=b6.cy,q=u.t,p=b6.db,o=u.L,n=b4.b,m=b6.ax;;){l=b4.e
k=l.d-l.b
j=l.A()
i=b4.e.aX(4)
switch(i){case"tEXt":l=b4.e
h=l.aG(j)
l.d=l.d+(h.c-h.d)
g=h.X()
f=g.length
for(s=0;s<f;++s)if(g[s]===0){l=s+1
m.i(0,B.al.eg(new Uint8Array(g.subarray(0,A.fs(0,s,f)))),B.al.eg(new Uint8Array(g.subarray(l,A.fs(l,b5,f)))))
break}b4.e.d+=4
break
case"pHYs":l=b4.e
h=l.aG(j)
l.d=l.d+(h.c-h.d)
e=A.q(h,b5,0)
e.A()
e.A()
J.e(e.a,e.d++)
b4.e.d+=4
break
case"IHDR":l=b4.e
h=l.aG(j)
l.d=l.d+(h.c-h.d)
d=A.q(h,b5,0)
c=d.X()
b6.a=d.A()
l=d.A()
b6.b=l
A.e8(b6.a,l,n,!1)
b6.c=J.e(d.a,d.d++)
b6.d=J.e(d.a,d.d++)
J.e(d.a,d.d++)
b6.f=J.e(d.a,d.d++)
b6.r=J.e(d.a,d.d++)
l=b6.d
if(!(l===0||l===2||l===3||l===4||l===6))return b5
if(b6.f!==0)return b5
switch(l){case 0:if(!B.c.bc(A.m([1,2,4,8,16],q),b6.c))return b5
break
case 2:if(!B.c.bc(A.m([8,16],q),b6.c))return b5
break
case 3:if(!B.c.bc(A.m([1,2,4,8],q),b6.c))return b5
break
case 4:if(!B.c.bc(A.m([8,16],q),b6.c))return b5
break
case 6:if(!B.c.bc(A.m([8,16],q),b6.c))return b5
break}if(b4.e.A()!==A.aZ(o.a(c),A.aZ(new A.ay(i),0)))throw A.h(A.x("Invalid "+i+" checksum"))
break
case"PLTE":l=b4.e
h=l.aG(j)
l.d=l.d+(h.c-h.d)
b6.sT(h.X())
if(b4.e.A()!==A.aZ(o.a(o.a(b6.w)),A.aZ(new A.ay(i),0)))throw A.h(A.x("Invalid "+i+" checksum"))
break
case"tRNS":l=b4.e
h=l.aG(j)
l.d=l.d+(h.c-h.d)
b6.sij(h.X())
b=b4.e.A()
l=b6.x
l.toString
if(b!==A.aZ(o.a(l),A.aZ(new A.ay(i),0)))throw A.h(A.x("Invalid "+i+" checksum"))
break
case"IEND":b4.e.d+=4
break
case"gAMA":if(j!==4)throw A.h(A.x("Invalid gAMA chunk"))
b4.e.A()
b4.e.d+=4
break
case"IDAT":B.c.R(p,k)
l=b4.e
l.d=(l.d+=j)+4
break
case"acTL":b6.CW=b4.e.A()
b4.e.A()
b4.e.d+=4
break
case"fcTL":b4.e.A()
a=b4.e.A()
a0=b4.e.A()
a1=b4.e.A()
a2=b4.e.A()
a3=b4.e.M()
a4=b4.e.M()
l=b4.e
a5=J.e(l.a,l.d++)
l=b4.e
a6=J.e(l.a,l.d++)
l=b6.a
if(a1+a>l||a2+a0>b6.b)throw A.h(A.x("APNG frame "+a+"x"+a0+" at "+a1+","+a2+" is outside the "+l+"x"+b6.b+" canvas"))
if(!(a5>=0&&a5<3))return A.a(B.az,a5)
l=B.az[a5]
if(!(a6>=0&&a6<2))return A.a(B.aS,a6)
a7=B.aS[a6]
B.c.R(r,new A.eA(A.m([],q),a,a0,a1,a2,a3,a4,l,a7))
b4.e.d+=4
break
case"fdAT":b4.e.A()
B.c.R(B.c.gem(r).y,k)
l=b4.e
l.d=(l.d+=j-4)+4
break
case"bKGD":l=b6.d
if(l===3){l=b4.e
a8=J.e(l.a,l.d++);--j
a9=a8*3
l=b6.w
a7=l.length
if(!(a9>=0&&a9<a7))return A.a(l,a9)
b0=l[a9]
b1=a9+1
if(!(b1<a7))return A.a(l,b1)
b2=l[b1]
b1=a9+2
if(!(b1<a7))return A.a(l,b1)
b3=l[b1]
l=b6.x
if(l!=null){l=B.e.bc(l,a8)?0:255
a7=new Uint8Array(4)
a7[0]=b0
a7[1]=b2
a7[2]=b3
a7[3]=l
b6.z=new A.cM(a7)}else{l=new Uint8Array(3)
l[0]=b0
l[1]=b2
l[2]=b3
b6.z=new A.cL(l)}}else if(l===0||l===4){b4.e.M()
j-=2}else if(l===2||l===6){l=b4.e
l.M()
l.M()
l.M()
j-=24}if(j>0)b4.e.d+=j
b4.e.d+=4
break
case"iCCP":b6.Q=b4.e.i9()
l=b4.e
J.e(l.a,l.d++)
l=b6.Q
a7=b4.e
h=a7.aG(j-(l.length+2))
a7.d=a7.d+(h.c-h.d)
b6.at=h.X()
b4.e.d+=4
break
case"cICP":l=b4.e
a7=l.d
if(j===4){b1=l.a
l.d=a7+1
J.e(b1,a7)
a7=b4.e
J.e(a7.a,a7.d++)
a7=b4.e
J.e(a7.a,a7.d++)
a7=b4.e
J.e(a7.a,a7.d++)}else l.d=a7+j
b4.e.d+=4
break
default:l=b4.e
l.d=(l.d+=j)+4
break}if(i==="IEND")break
l=b4.e
if(l.d>=l.c)return b5}return b6},
cX(a){return A.cD(new A.he(this,a),u.H)},
h4(c3){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6=this,b7=null,b8=b6.a,b9=b8.a,c0=b8.b,c1=b8.cy,c2=c1.length
if(c2===0||c3===0){n=A.m([],u.h)
c1=b8.db
m=c1.length
for(c2=u.L,l=0,k=0;k<m;++k){j=b6.e
j===$&&A.c()
if(!(k<c1.length))return A.a(c1,k)
j.d=c1[k]
i=j.A()
h=b6.e.aX(4)
j=b6.e
g=j.aG(i)
j.d=j.d+(g.c-g.d)
f=g.X()
l+=f.length
B.c.R(n,f)
if(b6.e.A()!==A.aZ(c2.a(f),A.aZ(new A.ay(h),0)))throw A.h(A.x("Invalid "+h+" checksum"))}e=new Uint8Array(l)
for(c1=n.length,d=0,c=0;c<n.length;n.length===c1||(0,A.a1)(n),++c){f=n[c]
B.e.d7(e,d,f)
d+=f.length}}else{if(c3>=c2)throw A.h(A.x("Invalid Frame Number: "+c3))
if(!(c3<c2))return A.a(c1,c3)
b=c1[c3]
b9=b.b
c0=b.c
A.e8(b9,c0,b6.b,!1)
n=A.m([],u.h)
for(c1=b.y,l=0,k=0;k<c1.length;++k){c2=b6.e
c2===$&&A.c()
c2.d=c1[k]
i=c2.A()
c2=b6.e
c2.aX(4)
c2.d+=4
c2=b6.e
g=c2.aG(i-4)
c2.d=c2.d+(g.c-g.d)
f=g.X()
l+=f.length
B.c.R(n,f)}e=new Uint8Array(l)
for(c1=n.length,d=0,c=0;c<n.length;n.length===c1||(0,A.a1)(n),++c){f=n[c]
B.e.d7(e,d,f)
d+=f.length}}c1=b8.d
a=1
if(!(c1===3))if(!(c1===0)){if(c1===4)c1=2
else c1=c1===6?4:3
a=c1}c1=A.k4(e)
t=A.js(new A.d6(c1,B.u,!0,B.ae))
b6.d=b6.c=0
a0=b7
if(b8.d===3){c1=b8.w
if(c1!=null){c2=c1.length
a1=c2/3|0
a2=b8.x
j=a2!=null
a3=j?a2.length:0
a4=j?4:3
a0=new A.b9(new Uint8Array(a1*a4),a1,a4)
for(j=a4===4,k=0,a5=0;k<a1;++k,a5+=3){if(j&&k<a3){if(!(k<a2.length))return A.a(a2,k)
a6=a2[k]}else a6=255
if(!(a5<c2))return A.a(c1,a5)
a7=c1[a5]
a8=a5+1
if(!(a8<c2))return A.a(c1,a8)
a8=c1[a8]
a9=a5+2
if(!(a9<c2))return A.a(c1,a9)
a0.b1(k,a7,a8,c1[a9],a6)}}}if(b8.d===0&&b8.x!=null&&a0==null&&b8.c<=8){a2=b8.x
b0=a2.length
c1=b8.c
a1=B.a.a9(1,c1)
c2=a1*4
j=new Uint8Array(c2)
a0=new A.b9(j,a1,4)
if(c1===1)b1=255
else if(c1===2)b1=85
else{c1=c1===4?17:1
b1=c1}for(k=0;k<a1;++k){b2=k*b1
a0.b1(k,b2,b2,b2,255)}for(k=0;k<b0;k+=2){c1=a2[k]
a7=k+1
if(!(a7<b0))return A.a(a2,a7)
b3=(c1&255)<<8|a2[a7]&255
if(b3<a1){c1=b3*4+3
if(!(c1<c2))return A.a(j,c1)
j[c1]=0}}}c1=b8.c
if(c1===1)b4=B.v
else if(c1===2)b4=B.w
else{if(c1===4)c2=B.z
else c2=c1===16?B.k:B.h
b4=c2}c2=b8.d
if(c2===0&&b8.x!=null&&c1>8)a=4
s=A.cY(b7,b7,b4,0,B.H,c0,b7,0,c2===2&&b8.x!=null?4:a,a0,B.h,b9,!1)
r=b8.a
q=b8.b
b8.a=b9
b8.b=c0
p=b9
o=c0
b6.f=0
try{if(b8.r!==0){c1=p
if(typeof c1!=="number")return c1.av()
c1=B.b.j(c1+7,3)
c2=o
if(typeof c2!=="number")return c2.av()
b6.bz(t,s,0,0,8,8,c1,B.b.j(c2+7,3))
c2=p
if(typeof c2!=="number")return c2.av()
c2=B.b.j(c2+3,3)
c1=o
if(typeof c1!=="number")return c1.av()
b6.bz(t,s,4,0,8,8,c2,B.b.j(c1+7,3))
c1=p
if(typeof c1!=="number")return c1.av()
c1=B.b.j(c1+3,2)
c2=o
if(typeof c2!=="number")return c2.av()
b6.bz(t,s,0,4,4,8,c1,B.b.j(c2+3,3))
c2=p
if(typeof c2!=="number")return c2.av()
c2=B.b.j(c2+1,2)
c1=o
if(typeof c1!=="number")return c1.av()
b6.bz(t,s,2,0,4,4,c2,B.b.j(c1+3,2))
c1=p
if(typeof c1!=="number")return c1.av()
c1=B.b.j(c1+1,1)
c2=o
if(typeof c2!=="number")return c2.av()
b6.bz(t,s,0,2,2,4,c1,B.b.j(c2+1,2))
c2=p
if(typeof c2!=="number")return c2.c6()
c2=B.b.j(c2,1)
c1=o
if(typeof c1!=="number")return c1.av()
b6.bz(t,s,1,0,2,2,c2,B.b.j(c1+1,1))
c1=o
if(typeof c1!=="number")return c1.c6()
b6.bz(t,s,0,1,1,2,p,B.b.j(c1,1))}else b6.h7(t,s)
t.ah(1).X()}catch(b5){c1=A.cF(b5)
if(c1 instanceof A.cI)return b7
else if(c1 instanceof A.ac)return b7
else if(c1 instanceof A.fm)return b7
else throw b5}finally{t.ee()
b8.sN(r)
b8.sP(q)}c1=b8.at
if(c1!=null)s.c=new A.b5(b8.Q,B.bQ,c1)
b8=b8.ax
if(b8.a!==0)s.hF(b8)
return s},
gcP(){var t=this.a.d
if(t===4)t=2
else if(t===2)t=3
else t=t===6?4:1
return t},
bz(a,b,c,a0,a1,a2,a3,a4){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=this
if(a3===0||a4===0)return
t=d.gcP()
s=d.a.c
r=t*s
q=B.a.j(r+7,3)
p=B.a.a1(r*a3+7,8)
o=s===8||s===16
n=A.m([0,0,0,0],u.t)
for(m=a0,l=null,k=null,j=0;j<a4;++j,m+=a2,++d.f,k=h){t=a.F()
i=t<5?B.b1[t]:A.S(B.R)
h=a.ah(p).X()
t=h.length
if(t!==p)throw A.h(B.R)
d.dZ(i,q,h,k)
if(o){d.e3(h,b,m,c,a1,a3)
continue}d.d=d.c=0
g=new A.a4(h,0,Math.min(t,t),0,!0)
for(f=c,e=0;e<a3;++e,f+=a1){d.dR(g,n)
t=b.a
l=t==null?null:t.K(f,m,l)
if(l==null)l=new A.J()
d.dT(l,n)}}},
h7(a,b){var t,s,r,q,p,o,n,m=this,l=m.gcP(),k=m.a,j=k.c,i=l*j,h=k.a,g=k.b,f=B.a.a1(h*i+7,8),e=B.a.j(i+7,3),d=j===8||j===16,c=A.m([0,0,0,0],u.t)
l=b.a
t=l.gI(l)
t.H()
for(s=null,r=0;r<g;++r,s=p){l=a.F()
q=l<5?B.b1[l]:A.S(B.R)
p=a.ah(f).X()
l=p.length
if(l!==f)throw A.h(B.R)
m.dZ(q,e,p,s)
if(d){m.e3(p,b,r,0,1,h)
continue}m.d=m.c=0
o=new A.a4(p,0,Math.min(l,l),0,!0)
for(n=0;n<h;++n){m.dR(o,c)
m.dT(t.gV(),c)
t.H()}}},
e3(a1,a2,a3,a4,a5,a6){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=this.gcP(),c=a2.a,b=c.c,a=this.a,a0=a.x
if(a.c===8){t=J.F(c.gu(c))
s=a3*a2.a.gak()+a4*b
r=a5*b
if(b===d){if(a5===1){B.e.aq(t,s,s+a6*d,a1)
return}for(c=a1.length,a=t.$flags|0,q=0,p=0;q<a6;++q,s+=r)for(o=0;o<d;++o,p=m){n=s+o
m=p+1
if(!(p>=0&&p<c))return A.a(a1,p)
l=a1[p]
a&2&&A.b(t)
if(!(n>=0&&n<t.length))return A.a(t,n)
t[n]=l}return}c=a0.length
if(0>=c)return A.a(a0,0)
a=a0[0]
if(1>=c)return A.a(a0,1)
k=(a&255)<<8|a0[1]&255
if(2>=c)return A.a(a0,2)
a=a0[2]
if(3>=c)return A.a(a0,3)
j=(a&255)<<8|a0[3]&255
if(4>=c)return A.a(a0,4)
a=a0[4]
if(5>=c)return A.a(a0,5)
i=(a&255)<<8|a0[5]&255
for(c=a1.length,a=t.$flags|0,q=0,p=0;q<a6;++q,p+=3,s+=r){if(!(p<c))return A.a(a1,p)
h=a1[p]
n=p+1
if(!(n<c))return A.a(a1,n)
g=a1[n]
n=p+2
if(!(n<c))return A.a(a1,n)
f=a1[n]
a&2&&A.b(t)
n=t.length
if(!(s>=0&&s<n))return A.a(t,s)
t[s]=h
l=s+1
if(!(l<n))return A.a(t,l)
t[l]=g
l=s+2
if(!(l<n))return A.a(t,l)
t[l]=f
l=s+3
e=h===k&&g===j&&f===i?0:255
if(!(l<n))return A.a(t,l)
t[l]=e}return}t=u.Q.a(c).d
s=(a3*a2.gN()+a4)*b
r=a5*b
if(b===d)for(c=a1.length,a=t.$flags|0,q=0,p=0;q<a6;++q,s+=r)for(o=0;o<d;++o,p+=2){n=s+o
if(!(p>=0&&p<c))return A.a(a1,p)
l=a1[p]
e=p+1
if(!(e<c))return A.a(a1,e)
e=a1[e]
a&2&&A.b(t)
if(!(n>=0&&n<t.length))return A.a(t,n)
t[n]=(l<<8|e)>>>0}else if(d===3){c=a0.length
if(0>=c)return A.a(a0,0)
a=a0[0]
if(1>=c)return A.a(a0,1)
k=(a&255)<<8|a0[1]&255
if(2>=c)return A.a(a0,2)
a=a0[2]
if(3>=c)return A.a(a0,3)
j=(a&255)<<8|a0[3]&255
if(4>=c)return A.a(a0,4)
a=a0[4]
if(5>=c)return A.a(a0,5)
i=(a&255)<<8|a0[5]&255
for(c=a1.length,a=t.$flags|0,q=0,p=0;q<a6;++q,p+=6,s+=r){if(!(p<c))return A.a(a1,p)
n=a1[p]
l=p+1
if(!(l<c))return A.a(a1,l)
h=(n<<8|a1[l])>>>0
l=p+2
if(!(l<c))return A.a(a1,l)
l=a1[l]
n=p+3
if(!(n<c))return A.a(a1,n)
g=(l<<8|a1[n])>>>0
n=p+4
if(!(n<c))return A.a(a1,n)
n=a1[n]
l=p+5
if(!(l<c))return A.a(a1,l)
f=(n<<8|a1[l])>>>0
a&2&&A.b(t)
l=t.length
if(!(s>=0&&s<l))return A.a(t,s)
t[s]=h
n=s+1
if(!(n<l))return A.a(t,n)
t[n]=g
n=s+2
if(!(n<l))return A.a(t,n)
t[n]=f
n=s+3
e=h===k&&g===j&&f===i?0:65535
if(!(n<l))return A.a(t,n)
t[n]=e}}else{c=a0.length
if(0>=c)return A.a(a0,0)
a=a0[0]
if(1>=c)return A.a(a0,1)
j=(a&255)<<8|a0[1]&255
for(c=a1.length,a=t.$flags|0,q=0,p=0;q<a6;++q,p+=2,s+=r){if(!(p<c))return A.a(a1,p)
n=a1[p]
l=p+1
if(!(l<c))return A.a(a1,l)
g=(n<<8|a1[l])>>>0
a&2&&A.b(t)
l=t.length
if(!(s>=0&&s<l))return A.a(t,s)
t[s]=g
n=s+1
if(!(n<l))return A.a(t,n)
t[n]=g
n=s+2
if(!(n<l))return A.a(t,n)
t[n]=g
n=s+3
e=g===j?0:65535
if(!(n<l))return A.a(t,n)
t[n]=e}}},
dZ(a,b,c,d){var t,s,r,q,p,o,n,m,l,k,j,i,h=c.length,g=b<h?b:h
switch(a.a){case 0:break
case 1:for(t=c.$flags|0,s=b;s<h;++s){r=c[s]
q=s-b
if(!(q>=0))return A.a(c,q)
q=c[q]
t&2&&A.b(c)
c[s]=r+q}break
case 2:if(d!=null)for(t=d.length,r=c.$flags|0,s=0;s<h;++s){q=c[s]
if(!(s<t))return A.a(d,s)
p=d[s]
r&2&&A.b(c)
c[s]=q+p}break
case 3:if(d==null)for(t=c.$flags|0,s=b;s<h;++s){r=c[s]
q=s-b
if(!(q>=0))return A.a(c,q)
q=c[q]
t&2&&A.b(c)
c[s]=r+(q>>>1)}else{for(t=d.length,r=c.$flags|0,s=0;s<g;++s){if(!(s<h))return A.a(c,s)
q=c[s]
if(!(s<t))return A.a(d,s)
p=d[s]
r&2&&A.b(c)
c[s]=q+(p>>>1)}for(s=b;s<h;++s){q=c[s]
p=s-b
if(!(p>=0))return A.a(c,p)
p=c[p]
if(!(s<t))return A.a(d,s)
o=d[s]
r&2&&A.b(c)
c[s]=q+(p+o>>>1)}}break
case 4:if(d==null)for(t=c.$flags|0,s=b;s<h;++s){r=c[s]
q=s-b
if(!(q>=0))return A.a(c,q)
q=c[q]
t&2&&A.b(c)
c[s]=r+q}else{for(t=d.length,r=c.$flags|0,s=0;s<g;++s){if(!(s<h))return A.a(c,s)
q=c[s]
if(!(s<t))return A.a(d,s)
p=d[s]
r&2&&A.b(c)
c[s]=q+p}for(s=b;s<h;++s){q=s-b
if(!(q>=0))return A.a(c,q)
n=c[q]
if(!(s<t))return A.a(d,s)
m=d[s]
if(!(q<t))return A.a(d,q)
l=d[q]
k=m-l
j=n-l
i=k+j
if(k<0)k=-k
if(j<0)j=-j
if(i<0)i=-i
q=c[s]
if(k<=j&&k<=i)p=n
else p=j<=i?m:l
r&2&&A.b(c)
c[s]=q+p}}break}},
b2(a,b){var t,s,r,q,p,o=this
if(b===0)return 0
if(b===8)return a.F()
if(b===16)return a.M()
for(t=a.c;s=o.d,s<b;){s=a.d
if(s>=t)throw A.h(A.x("Invalid PNG data."))
r=a.a
a.d=s+1
q=J.e(r,s)
s=o.d
o.c=B.a.a9(q,s)
o.d=s+8}if(b===1)p=1
else if(b===2)p=3
else{if(b===4)t=15
else t=0
p=t}t=s-b
s=B.a.aj(o.c,t)
o.d=t
return s&p},
dR(a,b){var t,s,r=this
u.L.a(b)
t=r.a
s=t.d
switch(s){case 0:B.c.i(b,0,r.b2(a,t.c))
return
case 2:B.c.i(b,0,r.b2(a,t.c))
B.c.i(b,1,r.b2(a,t.c))
B.c.i(b,2,r.b2(a,t.c))
return
case 3:B.c.i(b,0,r.b2(a,t.c))
return
case 4:B.c.i(b,0,r.b2(a,t.c))
B.c.i(b,1,r.b2(a,t.c))
return
case 6:B.c.i(b,0,r.b2(a,t.c))
B.c.i(b,1,r.b2(a,t.c))
B.c.i(b,2,r.b2(a,t.c))
B.c.i(b,3,r.b2(a,t.c))
return}throw A.h(A.x("Invalid color type: "+s+"."))},
dT(a,b){var t,s,r,q,p,o,n,m,l,k
u.L.a(b)
t=this.a
s=t.d
switch(s){case 0:s=t.x
if(s!=null&&t.c>8){t=s.length
if(0>=t)return A.a(s,0)
r=s[0]
if(1>=t)return A.a(s,1)
s=s[1]
q=b[0]
a.ab(q,q,q,q!==((r&255)<<8|s&255)?a.gC():0)
return}a.ar(b[0],0,0)
return
case 2:p=b[0]
q=b[1]
o=b[2]
t=t.x
if(t!=null){s=t.length
if(0>=s)return A.a(t,0)
r=t[0]
if(1>=s)return A.a(t,1)
n=t[1]
if(2>=s)return A.a(t,2)
m=t[2]
if(3>=s)return A.a(t,3)
l=t[3]
if(4>=s)return A.a(t,4)
k=t[4]
if(5>=s)return A.a(t,5)
t=t[5]
if(p!==((r&255)<<8|n&255)||q!==((m&255)<<8|l&255)||o!==((k&255)<<8|t&255)){a.ab(p,q,o,a.gC())
return}}a.ar(p,q,o)
return
case 3:a.sJ(b[0])
return
case 4:a.ab(b[0],0,0,b[1])
return
case 6:a.ab(b[0],b[1],b[2],b[3])
return}throw A.h(A.x("Invalid color type: "+s+"."))}}
A.hf.prototype={
$0(){return this.a.h5(this.b)},
$S:4}
A.he.prototype={
$0(){return this.a.h4(this.b)},
$S:5}
A.fm.prototype={}
A.hg.prototype={
au(a){var t
this.b=A.z(a,!1,null,0)
t=this.fI()
if(t==="P1"||t==="P2"||t==="P5"||t==="P3"||t==="P6")return!0
return!1},
fI(){var t,s,r,q,p=this.b
if(p==null)return""
t=this.c
if(!t.gb4(0))return t.er()
s=B.l.ev(p.ia())
if(s.length===0)return""
while(B.l.da(s,"#"))s=B.l.ev(this.b.ep(70))
p=u.U
r=A.p(new A.dU(A.m(s.split(" "),u.s),u.bB.a(new A.hh()),p),p.p("d.E"))
for(p=r.length,q=0;q<p;++q)if(B.l.da(r[q],"#")){B.c.sl(r,q)
break}t.hD(0,r)
if(t.b===t.c)return""
return t.er()}}
A.hh.prototype={
$1(a){return A.aL(a)!==""},
$S:17}
A.aC.prototype={
ad(){return"PsdColorMode."+this.b}}
A.f_.prototype={
eX(a,b){var t,s,r=this
r.as=A.z(a,!0,null,0)
r.ha()
if(r.c!==943870035)return
t=r.as.A()
r.as.ah(t)
t=r.as.A()
r.ax=r.as.ah(t)
t=r.as.A()
r.ay=r.as.ah(t)
s=r.as
r.ch=s.ah(s.c-s.d)},
ha(){var t,s,r=this,q=r.as
q===$&&A.c()
r.c=q.A()
q=r.as.M()
r.d=q
if(q!==1){r.c=0
return}t=r.as.ah(6)
for(s=0;s<6;++s)if(J.e(t.a,t.d+s)!==0){r.c=0
return}r.e=r.as.M()
r.b=r.as.A()
r.a=r.as.A()
r.f=r.as.M()
q=r.as.M()
if(!(q<8))return A.a(B.bd,q)
r.r=B.bd[q]},
$iO:1,
gN(){return this.a},
gP(){return this.b}}
A.hj.prototype={
au(a){var t,s
try{t=A.mc(a,null).c
return t===943870035}catch(s){return!1}}}
A.f0.prototype={$iO:1,
gN(){return this.a},
gP(){return this.b}}
A.f1.prototype={$iO:1,
gP(){return this.f},
gN(){return this.r}}
A.f2.prototype={$iO:1,
gN(){return this.a},
gP(){return this.b}}
A.hk.prototype={
au(a){var t,s
try{t=this.bT(a)
return t!=null}catch(s){return!1}},
bT(a){return A.cD(new A.hl(this,a),u._)},
hc(a){var t,s=this,r=a.length,q=r-(r>>>1&1431655765)>>>0
q=(q&858993459)+(q>>>2&858993459)
if((q+(q>>>4)>>>0&252645135)*16843009>>>0>>>24===1){t=s.fc(a)
if(t!=null){s.a=a
return s.b=t}}t=s.fp(a)
if(t!=null){s.a=a
return s.b=t}t=s.fo(a)
if(t!=null){s.a=a
return s.b=t}return null},
fp(a){var t,s,r=A.z(a,!1,null,0)
if(r.c-r.d<52)return null
if(r.A()!==55727696)return null
t=A.m([0,0,0,0],u.t)
s=new A.f1(t)
r.A()
s.b=r.A()
B.c.i(t,0,r.F())
B.c.i(t,1,r.F())
B.c.i(t,2,r.F())
B.c.i(t,3,r.F())
r.A()
r.A()
s.f=r.A()
s.r=r.A()
r.A()
r.A()
r.A()
r.A()
s.Q=r.A()
return s},
fo(a){var t,s,r=A.z(a,!1,null,0)
if(r.A()!==52)return null
t=new A.f0()
t.b=r.A()
t.a=r.A()
r.A()
t.d=r.A()
r.A()
t.f=r.A()
r.A()
r.A()
r.A()
t.y=r.A()
s=r.A()
t.z=s
t.Q=r.A()
if(s!==559044176)return null
return t},
fc(a){var t,s,r,q,p,o,n=null,m=a.length,l=A.z(a,!1,n,0)
if(l.A()!==0)return n
t=new A.f2()
t.b=l.A()
t.a=l.A()
l.A()
l.A()
l.A()
l.A()
l.A()
l.A()
l.A()
s=l.A()
t.y=s
if(s===559044176)return n
r=0
q=8
if(!(m===32)){p=0
for(;;){if(!(p<10)){r=1
break}o=p<<1>>>0
if((B.a.O(64,o)&m)>>>0!==0){q=B.a.O(16,p)
r=1
break}if((B.a.O(128,o)&m)>>>0!==0){q=B.a.O(16,p)
break}++p}if(p===10)return n}if((r+1)*2===4)return n
t.b=t.a=q
return t}}
A.hl.prototype={
$0(){return this.a.hc(this.b)},
$S:4}
A.f6.prototype={
bo(a){var t,s,r=this
if(a.c-a.d<18)return
r.a=a.F()
r.b=a.F()
t=a.F()
if(t<12){if(!(t>=0))return A.a(B.aY,t)
s=B.aY[t]}else s=B.aa
r.c=s
a.M()
r.e=a.M()
r.f=a.F()
a.M()
a.M()
r.x=a.M()
r.y=a.M()
r.z=a.F()
r.Q=a.F()},
i1(){var t=this,s=t.z
if(s!==8&&s!==16&&s!==24&&s!==32)return!1
s=t.c
if(s===B.bk||s===B.bl){if(t.e>256||t.b!==1)return!1
s=t.f
if(s!==16&&s!==24&&s!==32)return!1}else if(t.b===1)return!1
return!0},
$iO:1,
gN(){return this.x},
gP(){return this.y}}
A.ad.prototype={
ad(){return"TgaImageType."+this.b}}
A.ho.prototype={}
A.f7.prototype={
B(a){var t=this,s=t.a,r=$.j3().k(0,s)
if(r!=null)return r.a+": "+t.b.B(0)+" "+t.c
return"<"+s+">: "+t.b.B(0)+" "+t.c},
aW(){var t,s,r,q,p,o,n=this,m=n.e
if(m!=null)return m
m=n.f
t=n.d
m.d=t
s=n.c
r=n.b
q=r!==B.d
if(q){p=r.a
if(!(p<14))return A.a(B.m,p)
p=B.m[p]}else p=0
if(s*p>m.c-t)throw A.h(A.x("Invalid TIFF tag "+n.a+" count: "+s))
if(q){t=r.a
if(!(t<14))return A.a(B.m,t)
t=B.m[t]}else t=0
o=m.ah(s*t)
switch(r.a){case 1:return n.e=new A.aM(new Uint8Array(A.v(o.ah(s).X())))
case 2:return n.e=new A.bx(s===0?"":o.aX(s-1))
case 7:return n.e=new A.aM(new Uint8Array(A.v(o.ah(s).X())))
case 3:return n.e=A.jp(o,s)
case 4:return n.e=A.jk(o,s)
case 5:return n.e=A.jl(o,s)
case 11:return n.e=A.jq(o,s)
case 12:return n.e=A.jj(o,s)
case 6:return n.e=new A.b6(new Int8Array(A.v(J.im(B.e.gu(o.X()),0,s))))
case 8:return n.e=A.jo(o,s)
case 9:return n.e=A.jm(o,s)
case 10:return n.e=A.jn(o,s)
case 13:case 0:return null}}}
A.f8.prototype={
eY(a){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e=this,d=null,c=A.q(a,d,0),b=a.M()
for(t=e.a,s=0;s<b;++s){r=a.M()
q=a.M()
p=a.A()
if(q>13){a.d+=4
continue}o=B.aV[q]
if(p*B.m[q]>4)n=a.A()
else{n=a.d
a.d=n+4}m=new A.f7(r,o,p,n,c)
t.i(0,r,m)
if(r===256){l=m.aW()
l=l==null?d:l.h(0)
e.b=l==null?0:l}else if(r===257){l=m.aW()
l=l==null?d:l.h(0)
e.c=l==null?0:l}else if(r===262){k=m.aW()
j=k==null?d:k.h(0)
if(j==null)j=17
if(j<17){if(!(j>=0))return A.a(B.aP,j)
e.d=B.aP[j]}else e.d=B.ab}else if(r===259){l=m.aW()
l=l==null?d:l.h(0)
e.e=l==null?0:l}else if(r===258){l=m.aW()
l=l==null?d:l.h(0)
e.f=l==null?0:l}else if(r===277){l=m.aW()
l=l==null?d:l.h(0)
e.r=l==null?0:l}else if(r===317){l=m.aW()
l=l==null?d:l.h(0)
e.Q=l==null?0:l}else if(r===339){l=m.aW()
k=l==null?d:l.h(0)
if(k==null)k=0
if(!(k>=0&&k<4))return A.a(B.aT,k)
e.x=B.aT[k]}else if(r===320){k=m.aW()
if(k!=null){l=J.lb(B.e.gu(k.aY()))
e.id=l
e.k1=0
l=l.length/3|0
e.k2=l
e.k3=l*2}}}l=e.id
i=l!=null
if(i&&e.d===B.bq)e.r=1
if(e.b===0||e.c===0)return
if(i&&e.f===8){h=l.length
for(i=l.$flags|0,s=0;s<h;++s){g=l[s]
i&2&&A.b(l)
l[s]=g>>>8}}if(e.d===B.bp)e.z=!0
e.w=e.r
if(t.aa(324)){e.ay=e.bN(322)
e.ch=e.bN(323)
e.CW=e.cg(324)
e.cx=e.cg(325)}else{e.ay=e.cf(322,e.b)
if(!t.aa(278))l=e.ch=e.cf(323,e.c)
else{f=e.bN(278)
if(f===-1){l=e.c
e.ch=l}else{e.ch=f
l=f}}i=e.c
if(l>i)e.ch=i
e.CW=e.cg(273)
e.cx=e.cg(279)}l=e.b
i=e.ay
e.cy=B.a.ai(l+i-1,i)
i=e.c
l=e.ch
e.db=B.a.ai(i+l-1,l)
e.dy=e.cf(266,1)
e.fr=e.bN(292)
e.fx=e.bN(293)
e.bN(338)
switch(e.d.a){case 0:case 1:t=e.f
if(t===1&&e.r===1)e.y=B.bn
else if(t===4&&e.r===1)e.y=B.iD
else if(B.a.a7(t,8)===0){t=e.r
if(t===1)e.y=B.iE
else if(t===2)e.y=B.iF
else e.y=B.O}break
case 2:if(B.a.a7(e.f,8)===0){t=e.r
if(t===3)e.y=B.bo
else if(t===4)e.y=B.iH
else e.y=B.O}break
case 3:t=!1
if(e.r===1)if(e.id!=null){t=e.f
t=t===4||t===8||t===16}if(t)e.y=B.iG
break
case 4:if(e.f===1&&e.r===1)e.y=B.bn
break
case 6:if(e.e===7&&e.f===8&&e.r===3)e.y=B.bo
else{if(t.aa(530)){k=t.k(0,530).aW()
e.as=k.h(0)
t=e.at=k.a4(0,1)}else t=e.at=e.as=2
l=e.as
l===$&&A.c()
if(l*t===1)e.y=B.O
else if(e.f===8&&e.r===3)e.y=B.iI}break
case 5:if(B.a.a7(e.f,8)===0)e.y=B.O
t=e.r
if(t===4)e.w=3
else if(t===5)e.w=4
break
default:if(B.a.a7(e.f,8)===0)e.y=B.O
break}},
cf(a,b){var t=this.a
if(!t.aa(a))return b
t=t.k(0,a).aW()
t=t==null?null:t.h(0)
return t==null?0:t},
bN(a){return this.cf(a,0)},
cg(a){var t,s=this.a
if(!s.aa(a))return null
t=s.k(0,a)
s=t.aW()
s.toString
return A.lS(t.c,s.gbe(s),u.q)}}
A.c1.prototype={
ad(){return"TiffFormat."+this.b}}
A.X.prototype={
ad(){return"TiffPhotometricType."+this.b}}
A.av.prototype={
ad(){return"TiffImageType."+this.b}}
A.f9.prototype={$iO:1,
gN(){return this.a},
gP(){return this.b}}
A.hp.prototype={
hl(a,b){var t,s,r,q,p,o,n,m,l,k,j,i,h=null,g=A.m([],u.aU),f=new A.f9(g),e=a.c
if(e-a.d<8)return h
r=a.M()
if(r!==18761&&r!==19789)return h
if(r===19789)a.e=!0
else a.e=!1
q=a.M()
f.d=q
if(q!==42)return h
p=a.A()
o=A.q(a,h,0)
o.d=p
t=o
q=u.q
n=A.jB(q)
m=u.cV
for(;;){if(!(p!==0&&p<e&&g.length<1024&&n.R(0,p)))break
s=null
try{l=new A.f8(A.K(q,m),B.ab,B.bm,B.iJ)
l.eY(t)
s=l
k=s
if(!(k.b!==0&&k.c!==0))break}catch(j){break}B.c.R(g,s)
k=g.length
if(k===1){if(0>=k)return A.a(g,0)
i=g[0]
f.a=i.b
if(0>=k)return A.a(g,0)
f.b=i.c}if(b)break
p=t.A()
if(p!==0)t.d=p}return g.length!==0?f:h}}
A.ht.prototype={
bC(){var t,s=this.a,r=s.b5()
if((r&1)!==0)return!1
if((r>>>1&7)>3)return!1
if((r>>>4&1)===0)return!1
this.f.d=r>>>5
if(s.b5()!==2752925)return!1
t=this.b
t.a=s.M()&16383
t.b=s.M()&16383
return!0},
bB(){var t,s,r,q,p=this,o=null
if(!p.fG())return o
t=p.b
s=t.a
p.d=A.cY(o,o,B.h,0,B.H,t.b,o,0,4,o,B.h,s,!1)
p.fL()
if(!p.fX())return o
s=t.w
if(s.length!==0){r=A.z(new A.ay(s),!1,o,0)
s=p.d
s.toString
s.e=A.je(r)}q=t.r
if(q!=null)p.d.c=new A.b5("ICC_PROFILE",B.I,q)
return p.d},
fG(){var t,s,r,q,p=this
if(!p.bC())return!1
p.fr=A.n0()
for(t=p.dy,s=0;s<4;++s){r=new Int32Array(2)
q=new Int32Array(2)
B.c.i(t,s,new A.fg(r,q,new Int32Array(2)))}p.y=p.Q=0
t=p.b
r=t.a
p.z=r
t=t.b
p.as=t
p.at=r+15>>>4
p.ax=t+15>>>4
p.k1=0
t=p.a
r=p.f
q=r.d
q===$&&A.c()
q=A.jX(t.aG(q))
p.c=q
t.d+=r.d
q.W(1)
p.c.W(1)
p.h2(p.x,p.fr)
p.fW()
if(!p.fZ(t))return!1
p.h0()
p.c.W(1)
p.h_()
return!0},
h2(a,b){var t,s,r,q=this,p=q.c
p===$&&A.c()
p=p.W(1)!==0
a.a=p
if(p){a.b=q.c.W(1)!==0
if(q.c.W(1)!==0){a.c=q.c.W(1)!==0
for(p=a.d,t=0;t<4;++t){if(q.c.W(1)!==0){s=q.c
r=s.W(7)
s=s.W(1)===1?-r:r}else s=0
p.$flags&2&&A.b(p)
p[t]=s}for(p=a.e,t=0;t<4;++t){if(q.c.W(1)!==0){s=q.c
r=s.W(6)
s=s.W(1)===1?-r:r}else s=0
p.$flags&2&&A.b(p)
p[t]=s}}if(a.b)for(t=0;t<3;++t){p=b.a
s=q.c.W(1)!==0?q.c.W(8):255
p.$flags&2&&A.b(p)
p[t]=s}}else a.b=!1
return!0},
fW(){var t,s,r,q=this,p=q.w,o=q.c
o===$&&A.c()
p.a=o.W(1)!==0
p.b=q.c.W(6)
p.c=q.c.W(3)
o=q.c.W(1)!==0
p.d=o
if(o)if(q.c.W(1)!==0){for(o=p.e,t=0;t<4;++t)if(q.c.W(1)!==0){s=q.c
r=s.W(6)
s=s.W(1)===1?-r:r
o.$flags&2&&A.b(o)
o[t]=s}for(o=p.f,t=0;t<4;++t)if(q.c.W(1)!==0){s=q.c
r=s.W(6)
s=s.W(1)===1?-r:r
o.$flags&2&&A.b(o)
o[t]=s}}if(p.b===0)o=0
else o=p.a?1:2
q.bD=o
return!0},
fZ(a){var t,s,r,q,p,o,n,m=a.c-a.d,l=this.c
l===$&&A.c()
l=B.a.O(1,l.W(2))
this.cy=l
t=l-1
s=t*3
if(m<s)return!1
for(l=this.db,r=0,q=0;q<t;++q,s=o){p=a.cz(3,r)
o=s+((J.e(p.a,p.d)|J.e(p.a,p.d+1)<<8|J.e(p.a,p.d+2)<<16)>>>0)
if(o>m)o=m
n=new A.dO(a.bG(o-s,s))
n.b=254
n.c=0
n.d=-8
B.c.i(l,q,n)
r+=3}B.c.i(l,t,A.jX(a.bG(m-s,a.d-a.b+s)))
return s<m},
h0(){var t,s,r,q,p,o,n,m,l,k,j,i,h,g=this,f=g.c
f===$&&A.c()
t=f.W(7)
s=g.c.W(1)!==0?g.c.bS(4):0
r=g.c.W(1)!==0?g.c.bS(4):0
q=g.c.W(1)!==0?g.c.bS(4):0
p=g.c.W(1)!==0?g.c.bS(4):0
o=g.c.W(1)!==0?g.c.bS(4):0
n=g.x
for(f=g.dy,m=n.d,l=0;l<4;++l){if(n.a){k=m[l]
if(!n.c)k+=t}else{if(l>0){j=f[0]
if(!(l>=0&&l<4))return A.a(f,l)
f[l]=j
continue}k=t}i=f[l]
j=i.a
h=k+s
if(h<0)h=0
else if(h>127)h=127
h=B.a4[h]
j.$flags&2&&A.b(j)
j[0]=h
if(k<0)h=0
else h=k>127?127:k
j[1]=B.a5[h]
h=i.b
j=k+r
if(j<0)j=0
else if(j>127)j=127
j=B.a4[j]
h.$flags&2&&A.b(h)
h[0]=j*2
j=k+q
if(j<0)j=0
else if(j>127)j=127
h[1]=B.a5[j]*101581>>>16
if(h[1]<8)h[1]=8
j=i.c
h=k+p
if(h<0)h=0
else if(h>117)h=117
h=B.a4[h]
j.$flags&2&&A.b(j)
j[0]=h
h=k+o
if(h<0)h=0
else if(h>127)h=127
j[1]=B.a5[h]}},
h_(){var t,s,r,q,p,o,n=this,m=n.fr
for(t=0;t<4;++t)for(s=0;s<8;++s)for(r=0;r<3;++r)for(q=0;q<11;++q){p=n.c
p===$&&A.c()
o=p.a5(B.he[t][s][r][q])!==0?n.c.W(8):B.cw[t][s][r][q]
p=m.b
if(!(t<p.length))return A.a(p,t)
p=p[t]
if(!(s<p.length))return A.a(p,s)
p=p[s].a
if(!(r<p.length))return A.a(p,r)
p=p[r]
p.$flags&2&&A.b(p)
p[q]=o}p=n.c
p===$&&A.c()
p=p.W(1)!==0
n.fx=p
if(p)n.fy=n.c.W(8)},
h6(){var t,s,r,q,p,o,n,m,l,k,j,i,h=this,g=h.bD
g.toString
if(g>0){t=h.w
for(g=t.e,s=t.f,r=h.x,q=r.e,p=0;p<4;++p){if(r.a){o=q[p]
if(!r.c){n=t.b
n.toString
o+=n}}else o=t.b
for(m=0;m<=1;++m){n=h.cZ
n===$&&A.c()
if(!(p<n.length))return A.a(n,p)
l=n[p][m]
n=t.d
n===$&&A.c()
if(n){o.toString
k=o+g[0]
if(m!==0)k+=s[0]}else k=o
k.toString
if(k<0)k=0
else if(k>63)k=63
if(k>0){n=t.c
n===$&&A.c()
if(n>0){j=n>4?B.a.j(k,2):B.a.j(k,1)
i=9-n
if(j>i)j=i}else j=k
if(j<1)j=1
l.b=j
l.a=2*k+j
if(k>=40)n=2
else n=k>=15?1:0
l.d=n}else l.a=0
l.c=m!==0}}}},
fL(){var t,s,r,q,p,o,n,m,l,k,j,i,h=this,g=null,f=h.b,e=f.at
if(e!=null)h.d_=e
e=u.e6
t=J.at(4,e)
for(s=u.ao,r=0;r<4;++r)t[r]=A.m([new A.aV(),new A.aV()],s)
h.cZ=u.gS.a(t)
s=h.at
s.toString
t=J.at(s,u.dE)
for(q=0;q<s;++q){p=new Uint8Array(16)
o=new Uint8Array(8)
t[q]=new A.dS(p,o,new Uint8Array(8))}h.k2=u.R.a(t)
h.ok=new Uint8Array(832)
s=h.at
s.toString
h.go=new Uint8Array(4*s)
p=h.p4=16*s
o=h.R8=8*s
n=h.bD
n.toString
if(!(n<3))return A.a(B.U,n)
m=B.U[n]
l=m*p
k=(m/2|0)*o
h.p1=A.z(new Uint8Array(16*p+l),!1,g,l)
p=8*o+k
h.p2=A.z(new Uint8Array(p),!1,g,k)
h.p3=A.z(new Uint8Array(p),!1,g,k)
f=f.a
h.RG=A.z(new Uint8Array(f),!1,g,0)
j=f+1>>>1
h.rx=A.z(new Uint8Array(j),!1,g,0)
h.ry=A.z(new Uint8Array(j),!1,g,0)
if(n===2)h.ch=h.ay=0
else{f=B.a.a1(h.y-m,16)
h.ay=f
p=B.a.a1(h.Q-m,16)
h.ch=p
if(f<0)h.ay=0
if(p<0)h.ch=0}f=B.a.a1(h.as+15+m,16)
h.cx=f
p=B.a.a1(h.z+15+m,16)
h.CW=p
if(p>s)h.CW=s
p=h.ax
p.toString
if(f>p)h.cx=p
i=s+1
t=J.at(i,u.ai)
for(q=0;q<i;++q)t[q]=new A.dQ()
h.k3=u.eQ.a(t)
f=h.at
f.toString
t=J.at(f,u.w)
for(q=0;q<f;++q){s=new Int16Array(384)
t[q]=new A.dR(s,new Uint8Array(16))}h.c0=u.db.a(t)
f=h.at
f.toString
t=J.at(f,u.fD)
for(q=0;q<f;++q)t[q]=new A.aV()
h.k4=e.a(t)
h.h6()
f=$.iV()
e=$.iW()
s=$.iX()
p=$.iY()
o=$.ij()
n=new Int32Array(16)
A.mr()
h.e=new A.hv(f,e,s,p,o,n)
return!0},
fX(){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f=this
f.y2=0
t=f.id
s=f.x
r=f.db
q=0
for(;;){p=f.cx
p.toString
if(!(q<p))break
p=f.cy
p===$&&A.c()
p=(q&p-1)>>>0
if(!(p>=0&&p<8))return A.a(r,p)
o=r[p]
for(;;){q=f.y1
p=f.at
p.toString
if(!(q<p))break
p=f.k3
p===$&&A.c()
n=p.length
if(0>=n)return A.a(p,0)
m=p[0]
l=1+q
if(!(l<n))return A.a(p,l)
k=p[l]
l=f.c0
l===$&&A.c()
if(!(q<l.length))return A.a(l,q)
j=l[q]
if(s.b){q=f.c
q===$&&A.c()
q=q.a5(f.fr.a[0])
p=f.c
n=f.fr
f.k1=q===0?p.a5(n.a[1]):2+p.a5(n.a[2])}q=f.fx
q===$&&A.c()
if(q){q=f.c
q===$&&A.c()
p=f.fy
p===$&&A.c()
i=q.a5(p)!==0}else i=!1
f.fY()
if(!i)i=f.h1(k,o)
else{m.a=k.a=0
q=j.b
q===$&&A.c()
if(!q)m.b=k.b=0
j.f=j.e=0}q=f.bD
q.toString
if(q>0){q=f.cZ
q===$&&A.c()
p=f.k1
p===$&&A.c()
if(!(p<q.length))return A.a(q,p)
p=q[p]
q=j.b
q===$&&A.c()
h=p[q?1:0]
p=f.k4
p===$&&A.c()
n=f.y1
if(!(n<p.length))return A.a(p,n)
n=p[n]
n.a=h.a
n.b=h.b
n.d=h.d
n.c=h.c||!i}++f.y1}q=f.k3
q===$&&A.c()
if(0>=q.length)return A.a(q,0)
q=q[0]
q.b=q.a=0
B.e.ao(t,0,4,0)
f.y1=0
f.hr()
q=f.bD
q.toString
g=!1
if(q>0){q=f.y2
p=f.ch
p===$&&A.c()
if(q>=p){p=f.cx
p.toString
p=q<=p
g=p}}if(!f.fE(g))return!1
q=++f.y2}return!0},
hr(){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8=this,a9=null,b0=a8.y2,b1=a8.ok
b1===$&&A.c()
t=A.z(b1,!1,a9,40)
s=A.z(b1,!1,a9,584)
r=A.z(b1,!1,a9,600)
q=a8.p1
q===$&&A.c()
p=u.p
o=p.a(q.a)
q=a8.p2
q===$&&A.c()
n=p.a(q.a)
q=a8.p3
q===$&&A.c()
m=p.a(q.a)
q=a8.p4
q.toString
p=a8.R8
p.toString
l=b0>0
k=b1.$flags|0
j=0
for(;;){i=a8.at
i.toString
if(!(j<i))break
i=a8.c0
i===$&&A.c()
if(!(j<i.length))return A.a(i,j)
h=i[j]
if(j>0){for(g=-1;g<16;++g){i=40+g*32
A.ae(b1,i-4,b1,i+12,4)}for(g=-1;g<8;++g){i=g*32
f=584+i
A.ae(b1,f-4,b1,f+4,4)
i=600+i
A.ae(b1,i-4,b1,i+4,4)}}else{for(g=0;g<16;++g){i=40+g*32-1
k&2&&A.b(b1)
if(!(i<832))return A.a(b1,i)
b1[i]=129}for(g=0;g<8;++g){i=g*32
f=584+i-1
k&2&&A.b(b1)
if(!(f<832))return A.a(b1,f)
b1[f]=129
i=600+i-1
if(!(i<832))return A.a(b1,i)
b1[i]=129}if(l){k&2&&A.b(b1)
b1[567]=129
b1[551]=129
b1[7]=129}}i=a8.k2
i===$&&A.c()
if(!(j<i.length))return A.a(i,j)
e=i[j]
d=h.a
c=h.e
if(l){A.ae(b1,8,e.a,0,16)
A.ae(b1,552,e.b,0,8)
A.ae(b1,568,e.c,0,8)}else if(j===0){B.e.ao(b1,7,28,127)
B.e.ao(b1,551,560,127)
B.e.ao(b1,567,576,127)}i=h.b
i===$&&A.c()
if(i){if(l){i=a8.at
i.toString
if(j>=i-1)B.e.ao(b1,24,28,e.a[15])
else{i=a8.k2
f=j+1
if(!(f<i.length))return A.a(i,f)
A.ae(b1,24,i[f].a,0,4)}}A.ae(b1,152,b1,24,4)
A.ae(b1,280,b1,24,4)
A.ae(b1,408,b1,24,4)
for(i=h.c,b=0;b<16;++b,c=c<<2>>>0){a=A.q(t,a9,B.bb[b])
f=i[b]
if(!(f<10))return A.a(B.b_,f)
B.b_[f].$1(a)
c.toString
f=b*16
a8.dz(c,new A.a4(d,f,Math.min(384,384),f,!1),a)}}else{i=A.jZ(j,b0,h.c[0])
i.toString
if(!(i<7))return A.a(B.ba,i)
B.ba[i].$1(t)
if(c!==0)for(b=0;b<16;++b,c=c<<2>>>0){a=A.q(t,a9,B.bb[b])
c.toString
i=b*16
a8.dz(c,new A.a4(d,i,Math.min(384,384),i,!1),a)}}i=h.f
i===$&&A.c()
f=A.jZ(j,b0,h.d)
f.toString
if(!(f<7))return A.a(B.a6,f)
B.a6[f].$1(s)
B.a6[f].$1(r)
f=Math.min(384,384)
a0=new A.a4(d,256,f,256,!1)
if((i&255)!==0){a1=a8.e
if((i&170)!==0){a1===$&&A.c()
a1.bf(a0,s)
a1.bf(A.q(a0,a9,16),A.q(s,a9,4))
a2=A.q(a0,a9,32)
a3=A.q(s,a9,128)
a1.bf(a2,a3)
a1.bf(A.q(a2,a9,16),A.q(a3,a9,4))}else{a1===$&&A.c()
a1.eu(a0,s)}}a4=new A.a4(d,320,f,320,!1)
i=i>>>8
if((i&255)!==0){f=a8.e
if((i&170)!==0){f===$&&A.c()
f.bf(a4,r)
f.bf(A.q(a4,a9,16),A.q(r,a9,4))
i=A.q(a4,a9,32)
a1=A.q(r,a9,128)
f.bf(i,a1)
f.bf(A.q(i,a9,16),A.q(a1,a9,4))}else{f===$&&A.c()
f.eu(a4,r)}}i=a8.ax
i.toString
if(b0<i-1){A.ae(e.a,0,b1,520,16)
A.ae(e.b,0,b1,808,8)
A.ae(e.c,0,b1,824,8)}a5=a8.p1.d+j*16
i=j*8
a6=a8.p2.d+i
a7=a8.p3.d+i
for(g=0;g<16;++g)A.ae(o,a5+g*q,b1,40+g*32,16)
for(g=0;g<8;++g){i=g*p
f=g*32
A.ae(n,a6+i,b1,584+f,8)
A.ae(m,a7+i,b1,600+f,8)}++j}},
dz(a,b,c){var t,s,r,q,p,o
switch(a>>>30){case 3:t=this.e
t===$&&A.c()
t.ii(b,c,!1)
break
case 2:this.e===$&&A.c()
s=J.e(b.a,b.d)+4
r=A.hx(J.e(b.a,b.d+4),35468)
q=A.hx(J.e(b.a,b.d+4),85627)
p=A.hx(J.e(b.a,b.d+1),35468)
o=A.hx(J.e(b.a,b.d+1),85627)
A.hz(c,0,s+q,o,p)
A.hz(c,1,s+r,o,p)
A.hz(c,2,s-r,o,p)
A.hz(c,3,s-q,o,p)
break
case 1:t=this.e
t===$&&A.c()
t.c4(b,c)
break
default:break}},
ft(a,b){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f=this,e=f.p4
e.toString
t=f.k4
t===$&&A.c()
if(!(a>=0&&a<t.length))return A.a(t,a)
s=t[a]
t=f.p1
t===$&&A.c()
r=u.p
q=r.a(t.a)
p=t.d+a*16
o=s.a
if(o===0)return
if(f.bD===1){if(a>0){t=f.e
t===$&&A.c()
t.d8(q,p,e,o+4)}if(s.c){t=f.e
t===$&&A.c()
t.eF(q,p,e,o)}if(b>0){t=f.e
t===$&&A.c()
t.d9(q,p,e,o+4)}if(s.c){t=f.e
t===$&&A.c()
t.eG(q,p,e,o)}}else{n=s.b
t=f.R8
t.toString
m=f.p2
m===$&&A.c()
l=r.a(m.a)
k=a*8
j=m.d+k
m=f.p3
m===$&&A.c()
i=r.a(m.a)
h=m.d+k
g=s.d
if(a>0){r=f.e
r===$&&A.c()
m=o+4
r.bK(q,p,1,e,16,m,n,g)
r.bK(l,j,1,t,8,m,n,g)
r.bK(i,h,1,t,8,m,n,g)}if(s.c){r=f.e
r===$&&A.c()
r.hU(q,p,e,o,n,g)
r.bJ(l,j+4,1,t,8,o,n,g)
r.bJ(i,h+4,1,t,8,o,n,g)}if(b>0){r=f.e
r===$&&A.c()
m=o+4
r.bK(q,p,e,1,16,m,n,g)
r.bK(l,j,t,1,8,m,n,g)
r.bK(i,h,t,1,8,m,n,g)}if(s.c){r=f.e
r===$&&A.c()
r.il(q,p,e,o,n,g)
e=4*t
r.bJ(l,j+e,t,1,8,o,n,g)
r.bJ(i,h+e,t,1,8,o,n,g)}}},
fC(){var t,s=this,r=s.ay
r===$&&A.c()
t=r
for(;;){r=s.CW
r.toString
if(!(t<r))break
s.ft(t,s.y2);++t}},
fE(a1){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=this,a=null,a0=b.bD
a0.toString
if(!(a0<3))return A.a(B.U,a0)
t=B.U[a0]
a0=b.p4
a0.toString
s=t*a0
a0=b.R8
a0.toString
r=(t/2|0)*a0
a0=b.p1
a0===$&&A.c()
q=-s
p=A.q(a0,a,q)
a0=b.p2
a0===$&&A.c()
o=-r
n=A.q(a0,a,o)
a0=b.p3
a0===$&&A.c()
m=A.q(a0,a,o)
l=b.y2
a0=b.cx
a0.toString
k=l*16
j=(l+1)*16
if(a1)b.fC()
if(l!==0){k-=t
b.to=A.q(p,a,0)
b.x1=A.q(n,a,0)
b.x2=A.q(m,a,0)}else{b.to=A.q(b.p1,a,0)
b.x1=A.q(b.p2,a,0)
b.x2=A.q(b.p3,a,0)}a0=l<a0-1
if(a0)j-=t
i=b.as
if(j>i)j=i
b.xr=null
if(b.d_!=null&&k<j){h=b.xr=b.fq(k,j-k)
if(h==null)return!1}else h=a
g=b.Q
if(k<g){f=g-k
e=b.to
e===$&&A.c()
d=e.d
c=b.p4
c.toString
e.d=d+c*f
c=b.x1
c===$&&A.c()
d=c.d
e=b.R8
e.toString
e*=B.a.j(f,1)
c.d=d+e
d=b.x2
d===$&&A.c()
d.d+=e
if(h!=null)h.d=h.d+b.b.a*f
k=g}if(k<j){e=b.to
e===$&&A.c()
d=e.d
c=b.y
e.d=d+c
d=b.x1
d===$&&A.c()
e=c>>>1
d.d=d.d+e
d=b.x2
d===$&&A.c()
d.d+=e
if(h!=null)h.d+=c
b.hb(k-g,b.z-c,j-k)}if(a0){a0=b.p1
h=b.p4
h.toString
a0.bP(q,s,p,16*h)
h=b.p2
q=b.R8
q.toString
h.bP(o,r,n,8*q)
q=b.p3
h=b.R8
h.toString
q.bP(o,r,m,8*h)}return!0},
hb(a,b,c){if(b<=0||c<=0)return!1
this.fv(a,b,c)
this.fu(a,b,c)
return!0},
cC(a){var t
if((a&-4194304)>>>0===0)t=B.a.j(a,14)
else t=a<0?0:255
return t},
bu(a,b,c,d,e){var t,s,r,q
u.p.a(d)
t=19077*a
s=this.cC(t+26149*c+-3644112)
d.$flags&2&&A.b(d)
r=d.length
if(!(e>=0&&e<r))return A.a(d,e)
d[e]=s
s=e+1
q=this.cC(t-6419*b-13320*c+2229552)
if(!(s<r))return A.a(d,s)
d[s]=q
q=e+2
t=this.cC(t+33050*b+-4527440)
if(!(q<r))return A.a(d,q)
d[q]=t
t=e+3
if(!(t<r))return A.a(d,t)
d[t]=255},
ci(c1,c2,c3,c4,c5,c6,c7,c8,c9){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=this,a4=null,a5=u.p,a6=a5.a(c1.a),a7=c1.d,a8=a5.a(c3.a),a9=c3.d,b0=a5.a(c4.a),b1=c4.d,b2=a5.a(c5.a),b3=c5.d,b4=a5.a(c6.a),b5=c6.d,b6=a5.a(c7.a),b7=c7.d,b8=c2==null,b9=b8?a4:a5.a(c2.a),c0=b8?a4:c2.d
if(c0==null)c0=0
b8=c8==null
t=b8?a4:a5.a(c8.a)
s=b8?a4:c8.d
if(s==null)s=0
a5=c9-1
r=B.a.j(a5,1)
b8=a8.length
if(!(a9>=0&&a9<b8))return A.a(a8,a9)
q=a8[a9]
p=b0.length
if(!(b1>=0&&b1<p))return A.a(b0,b1)
o=(q|b0[b1]<<16)>>>0
q=b2.length
if(!(b3>=0&&b3<q))return A.a(b2,b3)
n=b2[b3]
m=b4.length
if(!(b5>=0&&b5<m))return A.a(b4,b5)
l=(n|b4[b5]<<16)>>>0
k=3*o+l+131074>>>2
n=a6.length
if(!(a7>=0&&a7<n))return A.a(a6,a7)
a3.bu(a6[a7],k&255,k>>>16,b6,b7)
j=b9!=null
if(j){k=3*l+o+131074>>>2
if(!(c0>=0&&c0<b9.length))return A.a(b9,c0)
i=b9[c0]
t.toString
a3.bu(i,k&255,k>>>16,t,s)}for(h=1;h<=r;++h,l=e,o=f){i=a9+h
if(!(i<b8))return A.a(a8,i)
i=a8[i]
g=b1+h
if(!(g<p))return A.a(b0,g)
f=(i|b0[g]<<16)>>>0
g=b3+h
if(!(g<q))return A.a(b2,g)
g=b2[g]
i=b5+h
if(!(i<m))return A.a(b4,i)
e=(g|b4[i]<<16)>>>0
d=o+f+l+e+524296
c=d+2*(f+l)>>>3
b=d+2*(o+e)>>>3
k=c+o>>>1
a=b+f>>>1
i=2*h
g=a7+i
a0=g-1
if(!(a0>=0&&a0<n))return A.a(a6,a0)
a1=(i-1)*4
a3.bu(a6[a0],k&255,k>>>16,b6,b7+a1)
if(!(g<n))return A.a(a6,g)
a0=i*4
a3.bu(a6[g],a&255,a>>>16,b6,b7+a0)
if(j){k=b+l>>>1
a=c+e>>>1
i=c0+i
g=i-1
a2=b9.length
if(!(g>=0&&g<a2))return A.a(b9,g)
g=b9[g]
t.toString
a3.bu(g,k&255,k>>>16,t,s+a1)
if(!(i>=0&&i<a2))return A.a(b9,i)
a3.bu(b9[i],a&255,a>>>16,t,s+a0)}}if((c9&1)===0){k=3*o+l+131074>>>2
b8=a7+c9-1
if(!(b8>=0&&b8<n))return A.a(a6,b8)
a5*=4
a3.bu(a6[b8],k&255,k>>>16,b6,b7+a5)
if(j){k=3*l+o+131074>>>2
b8=c0+c9-1
if(!(b8>=0&&b8<b9.length))return A.a(b9,b8)
b8=b9[b8]
t.toString
a3.bu(b8,k&255,k>>>16,t,s+a5)}}},
fu(a,b,c){var t,s,r,q,p,o,n,m,l,k,j,i,h=this,g=h.xr
if(g==null)return
t=u.p.a(g.a)
s=g.d
if(a===0){r=c-1
q=a}else{q=a-1
s-=h.b.a
r=c}g=h.Q
p=h.as
if(g+a+c===p)r=p-g-q
o=h.d.X()
n=h.d.gN()*4
for(g=h.b.a,p=t.length,m=o.$flags|0,l=0;l<r;++l){k=(l+q)*n+3
for(j=0;j<b;++j,k+=4){i=s+j
if(!(i>=0&&i<p))return A.a(t,i)
i=t[i]
m&2&&A.b(o)
if(!(k>=0&&k<o.length))return A.a(o,k)
o[k]=i}s+=g}},
fv(a,b,a0){var t,s,r,q,p,o,n,m,l,k,j,i,h=this,g=null,f=J.a8(h.d.gu(0),0,null),e=h.b.a,d=A.z(f,!1,g,a*e*4),c=h.to
c===$&&A.c()
t=A.q(c,g,0)
c=h.x1
c===$&&A.c()
s=A.q(c,g,0)
c=h.x2
c===$&&A.c()
r=A.q(c,g,0)
q=a+a0
p=B.a.j(b+1,1)
o=e*4
e=h.rx
e===$&&A.c()
n=A.q(e,g,0)
e=h.ry
e===$&&A.c()
m=A.q(e,g,0)
if(a===0){h.ci(t,g,s,r,s,r,d,g,b)
l=a0}else{e=h.RG
e===$&&A.c()
h.ci(e,t,n,m,s,r,A.q(d,g,-o),d,b)
l=a0+1}n.su(0,s.a)
m.su(0,r.a)
for(e=2*o,c=-o,k=a;k+=2,k<q;){n.d=s.d
m.d=r.d
j=s.d
i=h.R8
i.toString
s.d=j+i
r.d+=i
d.d+=e
i=t.d
j=h.p4
j.toString
t.d=i+2*j
h.ci(A.q(t,g,-j),t,n,m,s,r,A.q(d,g,c),d,b)}e=t.d
c=h.p4
c.toString
t.d=e+c
if(h.Q+q<h.as){e=h.RG
e===$&&A.c()
e.co(0,b,t)
h.rx.co(0,p,s)
h.ry.co(0,p,r);--l}else if((q&1)===0)h.ci(t,g,s,r,s,r,A.q(d,g,o),g,b)
return l},
fq(a,b){var t,s,r,q,p,o,n,m,l,k=this,j=k.b,i=j.a,h=j.b
if(a<0||b<=0||a+b>h)return null
if(a===0){j=i*h
k.d0=new Uint8Array(j)
t=k.d_
s=new A.hJ(t,i,h)
r=t.F()
q=s.d=r&3
s.e=B.a.j(r,2)&3
s.f=B.a.j(r,4)&3
s.r=B.a.j(r,6)&3
if(s.gel())if(q===0){if(t.c-t.d<j)s.r=1}else if(q===1){p=new A.aX(B.a1,A.m([],u.J))
p.a=i
p.b=h
j=A.m([],u.A)
q=A.m([],u.F)
o=new Uint32Array(2)
n=new A.fe(t,o)
o=n.e=J.a8(B.n.gu(o),0,null)
m=t.F()
o.$flags&2&&A.b(o)
if(0>=o.length)return A.a(o,0)
o[0]=m
m=t.F()
o.$flags&2&&A.b(o)
if(1>=o.length)return A.a(o,1)
o[1]=m
m=t.F()
o.$flags&2&&A.b(o)
if(2>=o.length)return A.a(o,2)
o[2]=m
m=t.F()
o.$flags&2&&A.b(o)
if(3>=o.length)return A.a(o,3)
o[3]=m
m=t.F()
o.$flags&2&&A.b(o)
if(4>=o.length)return A.a(o,4)
o[4]=m
m=t.F()
o.$flags&2&&A.b(o)
if(5>=o.length)return A.a(o,5)
o[5]=m
m=t.F()
o.$flags&2&&A.b(o)
if(6>=o.length)return A.a(o,6)
o[6]=m
t=t.F()
o.$flags&2&&A.b(o)
if(7>=o.length)return A.a(o,7)
o[7]=t
n.b=!1
q=new A.eC(n,p,j,q)
q.dy=i
q.fr=h
s.x=q
q.bV(i,h,!0)
j=s.x
t=j.ch
q=t.length
if(q===1){if(0>=q)return A.a(t,0)
j=t[0].a===B.bs&&j.fP()}else j=!1
if(j){s.y=!0
j=s.x
t=j.c
l=t.a*t.b
j.db=0
t=B.a.a7(l,4)
t=new Uint8Array(l+(4-t))
j.cy=t
j.cx=J.ea(B.e.gu(t),0,null)}else{s.y=!1
s.x.dj(i)}}else s.r=1
k.ei=s}j=k.ei
if(j!=null)if(!j.w){t=k.d0
t===$&&A.c()
if(!j.cW(a,b,t))return null}j=k.d0
j===$&&A.c()
return A.z(j,!1,null,a*i)},
h1(a5,a6){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1=this,a2=a1.fr.b,a3=a1.dy,a4=a1.k1
a4===$&&A.c()
if(!(a4<4))return A.a(a3,a4)
t=a3[a4]
a4=a1.c0
a4===$&&A.c()
a3=a1.y1
if(!(a3<a4.length))return A.a(a4,a3)
s=a4[a3]
r=A.z(s.a,!1,null,0)
a3=a1.k3
a3===$&&A.c()
if(0>=a3.length)return A.a(a3,0)
q=a3[0]
r.i2(0,r.c-r.d,0)
a3=s.b
a3===$&&A.c()
if(!a3){p=A.z(new Int16Array(16),!1,null,0)
a3=a5.b
a4=q.b
if(1>=a2.length)return A.a(a2,1)
o=a1.cK(a6,a2[1],a3+a4,t.b,0,p)
a5.b=q.b=o>0?1:0
if(o>1)a1.hx(p,r)
else{n=B.a.j(J.e(p.a,p.d)+3,3)
for(m=0;m<256;m+=16)J.a7(r.a,r.d+m,n)}l=a2[0]
k=1}else{if(3>=a2.length)return A.a(a2,3)
l=a2[3]
k=0}j=a5.a&15
i=q.a&15
for(h=0,g=0;g<4;++g){f=i&1
for(e=0,d=0;d<4;++d){o=a1.cK(a6,l,f+(j&1),t.a,k,r)
f=o>k?1:0
j=j>>>1|f<<7
a3=J.e(r.a,r.d)!==0?1:0
if(o>3)a3=3
else if(o>1)a3=2
e=e<<2|a3
r.d+=16}j=j>>>4
i=i>>>1|f<<7
h=(h<<8|e)>>>0}c=i>>>4
for(a3=a2.length,b=j,a=0,a0=0;a0<4;a0+=2){a4=4+a0
j=B.a.a3(a5.a,a4)
i=B.a.a3(q.a,a4)
for(e=0,g=0;g<2;++g){f=i&1
for(d=0;d<2;++d){if(2>=a3)return A.a(a2,2)
o=a1.cK(a6,a2[2],f+(j&1),t.c,0,r)
f=o>0?1:0
j=j>>>1|f<<3
a4=J.e(r.a,r.d)!==0?1:0
if(o>3)a4=3
else if(o>1)a4=2
e=(e<<2|a4)>>>0
r.d+=16}j=j>>>2
i=i>>>1|f<<5}a=(a|B.a.O(e,4*a0))>>>0
b=(b|B.a.O(j<<4>>>0,a0))>>>0
c=(c|B.a.O(i&240,a0))>>>0}a5.a=b
q.a=c
s.e=h
s.f=a
if((a&43690)===0)t.toString
return(h|a)>>>0===0},
hx(a,b){var t,s,r,q,p,o,n,m,l,k,j=new Int32Array(16)
for(t=0;t<4;++t){s=12+t
r=J.e(a.a,a.d+t)+J.e(a.a,a.d+s)
q=4+t
p=8+t
o=J.e(a.a,a.d+q)+J.e(a.a,a.d+p)
n=J.e(a.a,a.d+q)-J.e(a.a,a.d+p)
m=J.e(a.a,a.d+t)-J.e(a.a,a.d+s)
if(!(t<16))return A.a(j,t)
j[t]=r+o
if(!(p<16))return A.a(j,p)
j[p]=r-o
j[q]=m+n
if(!(s<16))return A.a(j,s)
j[s]=m-n}for(l=0,t=0;t<4;++t){s=t*4
if(!(s<16))return A.a(j,s)
k=j[s]+3
q=3+s
if(!(q<16))return A.a(j,q)
q=j[q]
r=k+q
p=1+s
if(!(p<16))return A.a(j,p)
p=j[p]
s=2+s
if(!(s<16))return A.a(j,s)
s=j[s]
o=p+s
n=p-s
m=k-q
q=B.a.j(r+o,3)
J.a7(b.a,b.d+l,q)
q=B.a.j(m+n,3)
J.a7(b.a,b.d+(l+16),q)
q=B.a.j(r-o,3)
J.a7(b.a,b.d+(l+32),q)
q=B.a.j(m-n,3)
J.a7(b.a,b.d+(l+48),q)
l+=64}},
fH(a,b){var t,s,r,q,p,o,n
u.L.a(b)
if(a.a5(b[3])===0)t=a.a5(b[4])===0?2:3+a.a5(b[5])
else if(a.a5(b[6])===0)t=a.a5(b[7])===0?5+a.a5(159):7+2*a.a5(165)+a.a5(145)
else{s=a.a5(b[8])
r=9+s
if(!(r<11))return A.a(b,r)
q=2*s+a.a5(b[r])
if(!(q<4))return A.a(B.aD,q)
p=B.aD[q]
o=p.length
for(t=0,n=0;n<o;++n)t+=t+a.a5(p[n])
t+=3+B.a.O(8,q)}return t},
cK(a,b,c,d,e,f){var t,s,r,q,p,o,n,m,l,k
u.B.a(b)
u.L.a(d)
t=b.length
if(!(e<t))return A.a(b,e)
s=b[e].a
if(!(c<s.length))return A.a(s,c)
r=s[c]
for(;e<16;e=q){if(a.a5(r[0])===0)return e
while(a.a5(r[1])===0){++e
if(!(e>=0&&e<17))return A.a(B.Z,e)
s=B.Z[e]
if(!(s<t))return A.a(b,s)
s=b[s].a
if(0>=s.length)return A.a(s,0)
r=s[0]
if(e===16)return 16}q=e+1
if(!(q>=0&&q<17))return A.a(B.Z,q)
s=B.Z[q]
if(!(s<t))return A.a(b,s)
p=b[s].a
s=p.length
if(a.a5(r[2])===0){if(1>=s)return A.a(p,1)
r=p[1]
o=1}else{o=this.fH(a,r)
if(2>=s)return A.a(p,2)
r=p[2]}if(!(e>=0&&e<16))return A.a(B.aW,e)
s=B.aW[e]
n=a.b
n===$&&A.c()
m=a.dl(B.a.j(n,1))
n=a.b
if(n>>>0!==n||n>=128)return A.a(B.X,n)
l=B.X[n]
a.b=B.b0[n]
n=a.d
n===$&&A.c()
a.d=n-l
n=m!==0?-o:o
k=d[e>0?1:0]
J.a7(f.a,f.d+s,n*k)}return 16},
fY(){var t,s,r,q,p,o,n,m,l,k,j=this,i=j.y1,h=4*i,g=j.go,f=j.id,e=j.c0
e===$&&A.c()
if(!(i<e.length))return A.a(e,i)
t=e[i]
i=j.c
i===$&&A.c()
i=i.a5(145)===0
t.b=i
if(!i){if(j.c.a5(156)!==0)s=j.c.a5(128)!==0?1:3
else s=j.c.a5(163)!==0?2:0
i=t.c
i.$flags&2&&A.b(i)
i[0]=s
g.toString
B.e.ao(g,h,h+4,s)
B.e.ao(f,0,4,s)}else{r=t.c
for(q=0,p=0;p<4;++p,q=k){s=f[p]
for(o=0;o<4;++o){i=h+o
if(!(i<g.length))return A.a(g,i)
e=g[i]
if(!(e<10))return A.a(B.aX,e)
e=B.aX[e]
if(!(s>=0&&s<10))return A.a(e,s)
n=e[s]
m=j.c.a5(n[0])
if(!(m<18))return A.a(B.W,m)
l=B.W[m]
while(l>0){e=j.c
if(!(l<9))return A.a(n,l)
e=2*l+e.a5(n[l])
if(!(e>=0&&e<18))return A.a(B.W,e)
l=B.W[e]}s=-l
g.$flags&2&&A.b(g)
g[i]=s}k=q+4
g.toString
B.e.a0(r,q,k,g,h)
f.$flags&2&&A.b(f)
if(!(p<4))return A.a(f,p)
f[p]=s}}if(j.c.a5(142)===0)i=0
else if(j.c.a5(114)===0)i=2
else i=j.c.a5(183)!==0?1:3
t.d=i}}
A.dO.prototype={
W(a){var t,s
for(t=0;s=a-1,a>0;a=s)t=(t|B.a.a9(this.a5(128),s))>>>0
return t},
bS(a){var t=this.W(a)
return this.W(1)===1?-t:t},
a5(a){var t,s=this,r=s.b
r===$&&A.c()
t=s.dl(B.a.j(r*a,8))
if(s.b<=126)s.ht()
return t},
dl(a){var t,s,r,q,p,o=this,n=o.d
n===$&&A.c()
if(n<0){t=o.a
s=t.c
r=t.d
if(s-r>=1){q=t.F()
n=o.c
n===$&&A.c()
o.c=(q|n<<8)>>>0
n=o.d+8
o.d=n
p=n}else{if(r<s){n=t.F()
t=o.c
t===$&&A.c()
o.c=(n|t<<8)>>>0
t=o.d+8
o.d=t
n=t}else if(!o.e){t=o.c
t===$&&A.c()
o.c=t<<8>>>0
n+=8
o.d=n
o.e=!0}p=n}}else p=n
n=o.c
n===$&&A.c()
if(B.a.c6(n,p)>a){t=o.b
t===$&&A.c()
s=a+1
o.b=t-s
o.c=n-B.a.a9(s,p)
return 1}else{o.b=a
return 0}},
ht(){var t,s=this,r=s.b
r===$&&A.c()
if(!(r>=0&&r<128))return A.a(B.X,r)
t=B.X[r]
s.b=B.b0[r]
r=s.d
r===$&&A.c()
s.d=r-t}}
A.hv.prototype={
d9(a,b,c,d){var t,s
u.p.a(a)
for(t=0;t<16;++t){s=b+t
if(this.dJ(a,s,c,d))this.ca(a,s,c)}},
d8(a,b,c,d){var t,s
u.p.a(a)
for(t=0;t<16;++t){s=b+t*c
if(this.dJ(a,s,1,d))this.ca(a,s,1)}},
eG(a,b,c,d){var t
u.p.a(a)
for(t=1;t<=3;++t)this.d9(a,b+4*t*c,c,d)},
eF(a,b,c,d){var t
u.p.a(a)
for(t=1;t<=3;++t)this.d8(a,b+4*t,c,d)},
il(a,b,c,d,e,f){var t
u.p.a(a)
for(t=1;t<=3;++t)this.bJ(a,b+4*t*c,c,1,16,d,e,f)},
hU(a,b,c,d,e,f){var t
u.p.a(a)
for(t=1;t<=3;++t)this.bJ(a,b+4*t,1,c,16,d,e,f)},
bK(a4,a5,a6,a7,a8,a9,b0,b1){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3=this
u.p.a(a4)
for(t=3*a6,s=a4.length,r=2*a6,q=a3.c,p=a3.e,o=a4.$flags|0,n=0;n<a8;++n,a5+=a7)if(a3.dK(a4,a5,a6,a9,b0))if(a3.dH(a4,a5,a6,b1))a3.ca(a4,a5,a6)
else{m=a5-t
if(!(m>=0&&m<s))return A.a(a4,m)
l=a4[m]
k=a5-r
if(!(k>=0&&k<s))return A.a(a4,k)
j=a4[k]
i=a5-a6
if(!(i>=0&&i<s))return A.a(a4,i)
h=a4[i]
if(!(a5>=0&&a5<s))return A.a(a4,a5)
g=a4[a5]
f=a5+a6
if(!(f<s))return A.a(a4,f)
e=a4[f]
d=a5+r
if(!(d<s))return A.a(a4,d)
c=a4[d]
b=1020+j-e
if(!(b>=0&&b<2041))return A.a(q,b)
b=1020+3*(g-h)+q[b]
if(!(b>=0&&b<2041))return A.a(q,b)
a=q[b]
a0=B.a.j(27*a+63+3456,7)-27
a1=B.a.j(18*a+63+2304,7)-18
a2=B.a.j(9*a+63+1152,7)-9
b=255+l+a2
if(!(b<766))return A.a(p,b)
b=p[b]
o&2&&A.b(a4)
a4[m]=b
b=255+j+a1
if(!(b<766))return A.a(p,b)
a4[k]=p[b]
b=255+h+a0
if(!(b<766))return A.a(p,b)
a4[i]=p[b]
b=255+g-a0
if(!(b>=0&&b<766))return A.a(p,b)
a4[a5]=p[b]
b=255+e-a1
if(!(b>=0&&b<766))return A.a(p,b)
a4[f]=p[b]
b=255+c-a2
if(!(b>=0&&b<766))return A.a(p,b)
a4[d]=p[b]}},
bJ(a,a0,a1,a2,a3,a4,a5,a6){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=this
u.p.a(a)
for(t=2*a1,s=a.length,r=b.d,q=b.e,p=a.$flags|0,o=0;o<a3;++o,a0+=a2)if(b.dK(a,a0,a1,a4,a5))if(b.dH(a,a0,a1,a6))b.ca(a,a0,a1)
else{n=a0-t
if(!(n>=0&&n<s))return A.a(a,n)
m=a[n]
l=a0-a1
if(!(l>=0&&l<s))return A.a(a,l)
k=a[l]
if(!(a0>=0&&a0<s))return A.a(a,a0)
j=a[a0]
i=a0+a1
if(!(i<s))return A.a(a,i)
h=a[i]
g=3*(j-k)
f=B.a.j(g+4+1024,3)-128+112
if(!(f>=0&&f<225))return A.a(r,f)
e=r[f]
f=B.a.j(g+3+1024,3)-128+112
if(!(f>=0&&f<225))return A.a(r,f)
d=r[f]
c=B.a.j(e+1+16,1)-8
f=255+m+c
if(!(f<766))return A.a(q,f)
f=q[f]
p&2&&A.b(a)
a[n]=f
f=255+k+d
if(!(f>=0&&f<766))return A.a(q,f)
a[l]=q[f]
f=255+j-e
if(!(f>=0&&f<766))return A.a(q,f)
a[a0]=q[f]
f=255+h-c
if(!(f>=0&&f<766))return A.a(q,f)
a[i]=q[f]}},
ca(a,b,c){var t,s,r,q,p,o,n,m,l
u.p.a(a)
t=b-2*c
s=a.length
if(!(t>=0&&t<s))return A.a(a,t)
r=a[t]
t=b-c
if(!(t>=0&&t<s))return A.a(a,t)
q=a[t]
if(!(b>=0&&b<s))return A.a(a,b)
p=a[b]
o=b+c
if(!(o<s))return A.a(a,o)
s=this.c
o=1020+r-a[o]
if(!(o>=0&&o<2041))return A.a(s,o)
n=3*(p-q)+s[o]
o=this.d
s=B.a.j(n+4+1024,3)-128+112
if(!(s>=0&&s<225))return A.a(o,s)
m=o[s]
s=B.a.j(n+3+1024,3)-128+112
if(!(s>=0&&s<225))return A.a(o,s)
l=this.e
s=255+q+o[s]
if(!(s>=0&&s<766))return A.a(l,s)
s=l[s]
a.$flags&2&&A.b(a)
a[t]=s
s=255+p-m
if(!(s>=0&&s<766))return A.a(l,s)
a[b]=l[s]},
dH(a,b,c,d){var t,s,r,q,p,o
u.p.a(a)
t=b-2*c
s=a.length
if(!(t>=0&&t<s))return A.a(a,t)
r=a[t]
t=b-c
if(!(t>=0&&t<s))return A.a(a,t)
q=a[t]
if(!(b>=0&&b<s))return A.a(a,b)
p=a[b]
t=b+c
if(!(t<s))return A.a(a,t)
o=a[t]
t=this.a
s=255+r-q
if(!(s>=0&&s<511))return A.a(t,s)
if(t[s]<=d){s=255+o-p
if(!(s>=0&&s<511))return A.a(t,s)
s=t[s]>d
t=s}else t=!0
return t},
dJ(a,b,c,d){var t,s,r,q,p,o,n
u.p.a(a)
t=b-2*c
s=a.length
if(!(t>=0&&t<s))return A.a(a,t)
r=a[t]
t=b-c
if(!(t>=0&&t<s))return A.a(a,t)
q=a[t]
if(!(b>=0&&b<s))return A.a(a,b)
p=a[b]
t=b+c
if(!(t<s))return A.a(a,t)
o=a[t]
t=this.a
s=255+q-p
if(!(s>=0&&s<511))return A.a(t,s)
s=t[s]
t=this.b
n=255+r-o
if(!(n>=0&&n<511))return A.a(t,n)
return 2*s+t[n]<=d},
dK(a,b,c,d,e){var t,s,r,q,p,o,n,m,l,k,j,i,h
u.p.a(a)
t=b-4*c
s=a.length
if(!(t>=0&&t<s))return A.a(a,t)
r=a[t]
t=3*c
q=b-t
if(!(q>=0&&q<s))return A.a(a,q)
p=a[q]
q=2*c
o=b-q
if(!(o>=0&&o<s))return A.a(a,o)
n=a[o]
o=b-c
if(!(o>=0&&o<s))return A.a(a,o)
m=a[o]
if(!(b>=0&&b<s))return A.a(a,b)
l=a[b]
o=b+c
if(!(o<s))return A.a(a,o)
k=a[o]
q=b+q
if(!(q<s))return A.a(a,q)
j=a[q]
t=b+t
if(!(t<s))return A.a(a,t)
i=a[t]
t=this.a
s=255+m-l
if(!(s>=0&&s<511))return A.a(t,s)
s=t[s]
q=this.b
o=255+n
h=o-k
if(!(h>=0&&h<511))return A.a(q,h)
if(2*s+q[h]>d)return!1
s=255+r-p
if(!(s>=0&&s<511))return A.a(t,s)
q=!1
if(t[s]<=e){s=255+p-n
if(!(s>=0&&s<511))return A.a(t,s)
if(t[s]<=e){s=o-m
if(!(s>=0&&s<511))return A.a(t,s)
if(t[s]<=e){s=255+i-j
if(!(s>=0&&s<511))return A.a(t,s)
if(t[s]<=e){s=255+j-k
if(!(s>=0&&s<511))return A.a(t,s)
if(t[s]<=e){s=255+k-l
if(!(s>=0&&s<511))return A.a(t,s)
s=t[s]<=e
t=s}else t=q}else t=q}else t=q}else t=q}else t=q
return t},
bf(a,b){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f=u.dQ.a(a.a),e=u.p.a(b.a),d=this.f,c=a.d
for(t=f.length,s=d.$flags|0,r=0,q=0;q<4;++q){if(!(c>=0&&c<t))return A.a(f,c)
p=f[c]
o=c+8
if(!(o<t))return A.a(f,o)
o=f[o]
n=p+o
m=p-o
o=c+4
if(!(o<t))return A.a(f,o)
o=f[o]
p=B.a.j(o*35468+1073741824,16)
l=c+12
if(!(l<t))return A.a(f,l)
l=f[l]
k=p-16384-(B.a.j(l*85627+1073741824,16)-16384)
j=B.a.j(o*85627+1073741824,16)-16384+(B.a.j(l*35468+1073741824,16)-16384)
i=r+1
s&2&&A.b(d)
if(!(r<16))return A.a(d,r)
d[r]=n+j
r=i+1
if(!(i<16))return A.a(d,i)
d[i]=m+k
i=r+1
if(!(r<16))return A.a(d,r)
d[r]=m-k
r=i+1
if(!(i<16))return A.a(d,i)
d[i]=n-j;++c}h=b.d
for(t=e.$flags|0,s=e.length,r=0,q=0;q<4;++q){if(!(r<16))return A.a(d,r)
g=d[r]+4
p=r+8
if(!(p<16))return A.a(d,p)
p=d[p]
n=g+p
m=g-p
p=r+4
if(!(p<16))return A.a(d,p)
p=d[p]
o=B.a.j(p*35468+1073741824,16)
l=r+12
if(!(l<16))return A.a(d,l)
l=d[l]
k=o-16384-(B.a.j(l*85627+1073741824,16)-16384)
j=B.a.j(p*85627+1073741824,16)-16384+(B.a.j(l*35468+1073741824,16)-16384)
if(!(h>=0&&h<s))return A.a(e,h)
l=e[h]+(B.a.j(n+j+65536,3)-8192)
if((l&-256)>>>0===0)p=l
else p=l<0?0:255
t&2&&A.b(e)
e[h]=p
p=h+1
if(!(p<s))return A.a(e,p)
o=e[p]+(B.a.j(m+k+65536,3)-8192)
if(!((o&-256)>>>0===0))o=o<0?0:255
e[p]=o
o=h+2
if(!(o<s))return A.a(e,o)
p=e[o]+(B.a.j(m-k+65536,3)-8192)
if(!((p&-256)>>>0===0))p=p<0?0:255
e[o]=p
p=h+3
if(!(p<s))return A.a(e,p)
o=e[p]+(B.a.j(n-j+65536,3)-8192)
if(!((o&-256)>>>0===0))o=o<0?0:255
e[p]=o;++r
h+=32}},
ii(a,b,c){this.bf(a,b)
if(c)this.bf(A.q(a,null,16),A.q(b,null,4))},
c4(a,b){var t,s,r,q,p,o
for(t=J.e(a.a,a.d)+4+65536,s=0;s<4;++s)for(r=s*32,q=0;q<4;++q){p=q+r
o=J.e(b.a,b.d+p)+(B.a.j(t,3)-8192)
if(!((o&-256)>>>0===0))o=o<0?0:255
J.a7(b.a,b.d+p,o)}},
eu(a,b){var t=this,s=null
if(J.e(a.a,a.d)!==0)t.c4(a,b)
if(J.e(a.a,a.d+16)!==0)t.c4(A.q(a,s,16),A.q(b,s,4))
if(J.e(a.a,a.d+32)!==0)t.c4(A.q(a,s,32),A.q(b,s,128))
if(J.e(a.a,a.d+48)!==0)t.c4(A.q(a,s,48),A.q(b,s,132))}}
A.hC.prototype={}
A.hG.prototype={}
A.hI.prototype={}
A.dN.prototype={}
A.hH.prototype={}
A.hw.prototype={}
A.aV.prototype={}
A.dQ.prototype={}
A.fg.prototype={}
A.dR.prototype={}
A.dS.prototype={}
A.dP.prototype={
bC(){var t,s,r,q,p=this,o=p.b
if(o.ac(8)!==47)return!1
t=o.ac(14)+1
s=o.ac(14)+1
r=o.ac(1)
p.dy=t
p.fr=s
q=p.c
q.f=B.a2
q.a=t
q.b=s
q.d=r!==0
if(o.ac(3)!==0)return!1
return!0},
bB(){var t,s,r,q,p,o,n=this,m=null
n.f=0
if(!n.bC())return m
n.bV(n.dy,n.fr,!0)
n.dj(n.dy)
t=n.dy
n.d=A.cY(m,m,B.h,0,B.H,n.fr,m,0,4,m,B.h,t,!1)
t=n.cx
t.toString
s=n.c
r=s.a
q=s.b
if(!n.cE(t,r,q,q,n.gh8()))return m
t=s.w
if(t.length!==0){p=A.z(new A.ay(t),!1,m,0)
t=n.d
t.toString
t.e=A.je(p)}o=s.r
if(o!=null)n.d.c=new A.b5("ICC_PROFILE",B.I,o)
return n.d},
dj(a){var t,s=this,r=s.c
r=r.a*r.b+a
t=new Uint32Array(r+a*16)
s.cx=t
s.cy=J.a8(B.n.gu(t),0,null)
s.db=r
return!0},
hq(a){var t,s,r,q,p,o,n,m=this
u.L.a(a)
t=m.b
s=t.ac(2)
r=m.CW
q=B.a.O(1,s)
if((r&q)>>>0!==0)return!1
m.CW=(r|q)>>>0
p=new A.ff(B.br)
B.c.R(m.ch,p)
if(!(s<4))return A.a(B.b6,s)
r=B.b6[s]
p.a=r
p.b=a[0]
p.c=a[1]
switch(r.a){case 0:case 1:t=t.ac(3)+2
p.e=t
p.d=m.bV(A.bc(p.b,t),A.bc(p.c,p.e),!1)
break
case 3:o=t.ac(8)+1
if(o>16)n=0
else if(o>4)n=1
else{t=o>2?2:3
n=t}B.c.i(a,0,A.bc(p.b,n))
p.e=n
p.d=m.bV(o,1,!1)
m.fz(o,p)
break
case 2:break}return!0},
bV(a,b,c){var t,s,r,q,p,o,n,m,l=this
if(c)for(t=l.b,s=u.t,r=b,q=a;t.ac(1)!==0;){p=A.m([q,r],s)
if(!l.hq(p))throw A.h(A.x("Invalid Transform"))
q=p[0]
r=p[1]}else{r=b
q=a}t=l.b
if(t.ac(1)!==0){o=t.ac(4)
if(!(o>=1&&o<=11))throw A.h(A.x("Invalid Color Cache"))}else o=0
if(!l.hn(q,r,o,c))throw A.h(A.x("Invalid Huffman Codes"))
if(o>0){t=B.a.O(1,o)
l.w=t
l.x=new A.hE(new Uint32Array(t),32-o)}else l.w=0
t=l.c
t.a=q
t.b=r
n=l.z
l.Q=A.bc(q,n)
l.y=n===0?4294967295:B.a.O(1,n)-1
if(c){l.f=0
return null}m=new Uint32Array(q*r)
if(!l.cE(m,q,r,r,null))throw A.h(A.x("Failed to decode image data."))
l.f=0
return m},
cE(b5,b6,b7,b8,b9){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3=this,b4=506832829
u.e7.a(b9)
t=b3.f
s=B.a.ai(t,b6)
r=B.a.a7(t,b6)
q=b6*b7
p=b6*b8
if(t>=p){if(b9!=null)b9.$2(b8,!1)
return!0}o=b3.dE(r,s)
n=b3.w
m=280+n
l=n>0?b3.x:null
k=b3.y
for(n=b5.length,j=b3.b,i=b9!=null,h=b5.$flags|0,g=t;g<p;){if((r&k)>>>0===0){f=b3.bW(b3.as,b3.Q,b3.z,r,s)
e=b3.ax
if(!(f<e.length))return A.a(e,f)
o=e[f]}d=0
if(o.d){e=o.c
h&2&&A.b(b5)
if(!(g>=0&&g<n))return A.a(b5,g)
b5[g]=e;++g;++r
if(r>=b6){++s
if(i&&s<=b8)b9.$2(s,!0)
if(l!=null)for(e=l.a,c=l.b,b=e.$flags|0;t<g;){if(!(t>=0&&t<n))return A.a(b5,t)
a=b5[t]
a0=B.a.aj(A.e9(a,b4),c)
b&2&&A.b(e)
if(!(a0<e.length))return A.a(e,a0)
e[a0]=a;++t}r=d}continue}if(j.a>=32)j.bA()
if(o.e){a1=j.c3()&63
e=o.f
if(!(a1<e.length))return A.a(e,a1)
a2=e[a1]
e=a2.a
c=j.a
if(e<256){j.a=c+e
e=a2.b
h&2&&A.b(b5)
if(!(g>=0&&g<n))return A.a(b5,g)
b5[g]=e
a3=0}else{j.a=c+(e-256)
a3=a2.b}if(j.b)break
if(a3===0){++g;++r
if(r>=b6){++s
if(i&&s<=b8)b9.$2(s,!0)
if(l!=null)for(e=l.a,c=l.b,b=e.$flags|0;t<g;){if(!(t>=0&&t<n))return A.a(b5,t)
a=b5[t]
a0=B.a.aj(A.e9(a,b4),c)
b&2&&A.b(e)
if(!(a0<e.length))return A.a(e,a0)
e[a0]=a;++t}r=d}continue}}else a3=o.bE(0,j)
if(a3<256){if(o.b){e=o.c
h&2&&A.b(b5)
if(!(g>=0&&g<n))return A.a(b5,g)
b5[g]=(e|a3<<8)>>>0}else{a4=o.bE(1,j)
if(j.a>=32)j.bA()
a5=A.kG(o.bE(2,j),a3,a4,o.bE(3,j))
h&2&&A.b(b5)
if(!(g>=0&&g<n))return A.a(b5,g)
b5[g]=a5}++g;++r
if(r>=b6){++s
if(i&&s<=b8)b9.$2(s,!0)
if(l!=null)for(e=l.a,c=l.b,b=e.$flags|0;t<g;){if(!(t>=0&&t<n))return A.a(b5,t)
a=b5[t]
a0=B.a.aj(A.e9(a,b4),c)
b&2&&A.b(e)
if(!(a0<e.length))return A.a(e,a0)
e[a0]=a;++t}r=d}}else if(a3<280){a6=b3.cd(a3-256)
a7=o.bE(4,j)
if(j.a>=32)j.bA()
a8=b3.dM(b6,b3.cd(a7))
if(g<a8||q-g<a6)return!1
else{a9=g-a8
for(b0=0;b0<a6;++b0){e=g+b0
c=a9+b0
if(!(c>=0&&c<n))return A.a(b5,c)
c=b5[c]
h&2&&A.b(b5)
if(!(e>=0&&e<n))return A.a(b5,e)
b5[e]=c}}g+=a6
r+=a6
while(r>=b6){r-=b6;++s
if(i&&s<=b8)b9.$2(s,!0)}if((r&k)>>>0!==0){f=b3.bW(b3.as,b3.Q,b3.z,r,s)
e=b3.ax
if(!(f<e.length))return A.a(e,f)
o=e[f]}if(l!=null)for(e=l.a,c=l.b,b=e.$flags|0;t<g;){if(!(t>=0&&t<n))return A.a(b5,t)
a=b5[t]
a0=B.a.aj(A.e9(a,b4),c)
b&2&&A.b(e)
if(!(a0<e.length))return A.a(e,a0)
e[a0]=a;++t}}else if(a3<m){b1=a3-280
while(t<g){l.toString
if(!(t>=0&&t<n))return A.a(b5,t)
e=b5[t]
c=l.a
b=B.a.aj(A.e9(e,b4),l.b)
c.$flags&2&&A.b(c)
if(!(b<c.length))return A.a(c,b)
c[b]=e;++t}e=l.a
c=e.length
if(!(b1<c))return A.a(e,b1)
b=e[b1]
h&2&&A.b(b5)
if(!(g>=0&&g<n))return A.a(b5,g)
b5[g]=b;++g;++r
if(r>=b6){++s
if(i&&s<=b8)b9.$2(s,!0)
for(b=l.b,a=e.$flags|0;t<g;){if(!(t>=0&&t<n))return A.a(b5,t)
a0=b5[t]
b2=B.a.aj(A.e9(a0,b4),b)
a&2&&A.b(e)
if(!(b2<c))return A.a(e,b2)
e[b2]=a0;++t}r=d}}else return!1}if(i)b9.$2(s>b8?b8:s,!1)
b3.f=g
return!0},
fP(){var t,s,r,q,p,o,n,m
if(this.w>0)return!1
for(t=this.at,s=this.ax,r=s.length,q=0;q<t;++q){if(!(q<r))return A.a(s,q)
p=s[q].a
o=p.length
if(1>=o)return A.a(p,1)
n=p[1]
m=n.a
n=n.b
if(!(n<m.length))return A.a(m,n)
if(m[n].a>0)return!1
if(2>=o)return A.a(p,2)
n=p[2]
m=n.a
n=n.b
if(!(n<m.length))return A.a(m,n)
if(m[n].a>0)return!1
if(3>=o)return A.a(p,3)
o=p[3]
n=o.a
o=o.b
if(!(o<n.length))return A.a(n,o)
if(n[o].a>0)return!1}return!0},
fA(a,b){var t,s,r,q,p,o,n,m,l,k,j,i,h=this
if(b&&B.a.a7(a,16)!==0)return
t=h.r
s=a-t
r=h.dy
q=r*t
while(s>0){p=s>16?16:s
o=r*p
n=r*t
m=h.db
h.dk(t,p,q)
for(r=h.dx,l=h.cx,k=0;k<o;++k){r.toString
j=n+k
i=m+k
if(!(i<l.length))return A.a(l,i)
i=l[i]
r.$flags&2&&A.b(r)
if(!(j>=0&&j<r.length))return A.a(r,j)
r[j]=i>>>8&255}s-=p
r=h.dy
q+=p*r
t+=p}h.r=a},
fb(a,a0,a1){var t,s,r,q,p,o,n,m,l,k,j,i,h,g=this,f=g.f,e=B.a.ai(f,a),d=B.a.a7(f,a),c=a*a0,b=a*a1
if(f>=b){g.cc(e)
return!0}t=g.dE(d,e)
s=g.y
r=g.b
for(;;){if(!(!r.b&&f<b))break
if((d&s)>>>0===0){q=g.bW(g.as,g.Q,g.z,d,e)
p=g.ax
if(!(q<p.length))return A.a(p,q)
t=p[q]}if(r.a>=32)r.bA()
o=t.bE(0,r)
if(o<256){p=g.cy
p===$&&A.c()
p.$flags&2&&A.b(p)
if(!(f>=0&&f<p.length))return A.a(p,f)
p[f]=o;++f;++d
if(d>=a){++e
if(B.a.a7(e,16)===0)g.cc(e)
d=0}}else if(o<280){n=g.cd(o-256)
m=t.bE(4,r)
if(r.a>=32)r.bA()
l=g.dM(a,g.cd(m))
if(f>=l&&c-f>=n)for(p=g.cy,k=0;k<n;++k){p===$&&A.c()
j=f+k
i=j-l
h=p.length
if(!(i>=0&&i<h))return A.a(p,i)
i=p[i]
p.$flags&2&&A.b(p)
if(!(j>=0&&j<h))return A.a(p,j)
p[j]=i}else{g.f=f
return!0}f+=n
d+=n
while(d>=a){d-=a;++e
if(B.a.a7(e,16)===0)g.cc(e)}if(f<b&&(d&s)>>>0!==0){q=g.bW(g.as,g.Q,g.z,d,e)
p=g.ax
if(!(q<p.length))return A.a(p,q)
t=p[q]}}else return!1}g.cc(e)
g.f=f
return!0},
cc(a){var t,s,r=this,q=r.r,p=a-q,o=r.cy
o===$&&A.c()
t=A.z(o,!1,null,r.c.a*q)
if(p>0){o=r.dx
o.toString
s=A.z(o,!1,null,r.dy*q)
o=r.ch
if(0>=o.length)return A.a(o,0)
o[0].hH(q,q+p,t,s)}r.r=a},
h9(a,b){var t,s,r,q,p,o,n,m,l,k,j,i=this,h=i.c.a,g=i.r
if(b)if(B.a.a7(a,16)!==0)return
t=a-g
if(t<=0){i.r=a
return}i.dk(g,t,h*g)
h=i.cx
h.toString
s=i.d.X()
g=i.r
r=i.dy
q=g*r*4
for(p=i.db,g=h.length,o=s.$flags|0,n=0;n<t;++n)for(m=0;m<r;++m,++p){if(!(p>=0&&p<g))return A.a(h,p)
l=h[p]
k=q+1
o&2&&A.b(s)
j=s.length
if(!(q>=0&&q<j))return A.a(s,q)
s[q]=l>>>16&255
q=k+1
if(!(k>=0&&k<j))return A.a(s,k)
s[k]=l>>>8&255
k=q+1
if(!(q>=0&&q<j))return A.a(s,q)
s[q]=l&255
q=k+1
if(!(k>=0&&k<j))return A.a(s,k)
s[k]=l>>>24&255}i.r=a},
dk(a,b,c){var t,s=this,r=s.ch,q=r.length,p=s.c.a,o=a+b,n=s.db,m=s.cx
m.toString
B.n.a0(m,n,n+p*b,m,c)
for(;t=q-1,q>0;q=t){if(!(t>=0&&t<r.length))return A.a(r,t)
p=r[t]
m=s.cx
m.toString
p.i0(a,o,m,n,m,n)}},
hn(a,b,c,a0){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f=this,e=1,d=null
if(a0&&f.b.ac(1)!==0){t=2+f.b.ac(3)
s=A.bc(a,t)
r=A.bc(b,t)
q=s*r
p=f.bV(s,r,!1)
if(p==null)return!1
f.z=t
for(o=p.length,n=p.$flags|0,m=e,l=0;l<q;++l){if(!(l<o))return A.a(p,l)
k=p[l]>>>8&65535
n&2&&A.b(p)
p[l]=k
if(k>=m)m=k+1}if(m>1){d=new Int32Array(m)
B.M.ao(d,0,m,-1)
for(e=0,l=0;l<q;++l){if(!(l<o))return A.a(p,l)
j=p[l]
if(!(j<m))return A.a(d,j)
if(d[j]===-1){i=e+1
d[j]=e
e=i}h=d[j]
n&2&&A.b(p)
p[l]=h}}else e=m}else{p=null
m=1}if(f.b.b)return!1
g=f.ho(c,e,m,d)
if(g==null)return!1
f.as=p
f.at=e
f.ax=g
return!0},
cS(a,b,c,d,e,f){var t,s=a.a,r=a.b,q=d
do{q-=c
t=r+(b+q)
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
t.a=e
t.b=f}while(q>0)},
fS(a,b,c){var t=B.a.a9(1,b-c)
while(b<15){t-=a[b]
if(t<=0)break;++b
t=t<<1>>>0}return b-c},
dG(a,b){var t=B.a.a9(1,b-1)
while((a&t)>>>0!==0)t=t>>>1
return t!==0?((a&t-1)>>>0)+t:a},
dn(a4,a5,a6,a7,a8){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0=this,a1=B.a.O(1,a5),a2=new Int32Array(16),a3=new Int32Array(16)
for(t=a6.length,s=0;s<a7;++s){if(!(s<t))return A.a(a6,s)
r=a6[s]
if(r>15)return 0
if(!(r>=0))return A.a(a2,r)
a2[r]=a2[r]+1}if(a2[0]===a7)return 0
a3[1]=0
for(q=1;q<15;q=p){r=a2[q]
if(r>B.a.O(1,q))return 0
p=q+1
a3[p]=a3[q]+r}for(r=a8!=null,s=0;s<a7;++s){if(!(s<t))return A.a(a6,s)
o=a6[s]
if(o>0)if(r){if(!(o<16))return A.a(a3,o)
n=a3[o]
if(n>=a7)return 0
a3[o]=n+1
a8.$flags&2&&A.b(a8)
if(!(n>=0&&n<a8.length))return A.a(a8,n)
a8[n]=s}else{if(!(o<16))return A.a(a3,o)
a3[o]=a3[o]+1}}if(a3[15]===1){if(r){a4.toString
if(0>=a8.length)return A.a(a8,0)
a0.cS(a4,0,1,a1,0,a8[0])}return a1}m=a1-1
for(t=a4==null,l=0,k=1,j=1,s=0,q=1,i=2;q<=a5;++q,i=i<<1>>>0){j=j<<1>>>0
k+=j
if(!(q<16))return A.a(a2,q)
j-=a2[q]
if(j<0)return 0
if(t)continue
for(h=q&255;a2[q]>0;a2[q]=a2[q]-1,s=g){g=s+1
if(!(s>=0&&s<a8.length))return A.a(a8,s)
a0.cS(a4,l,i,a1,h,a8[s])
l=a0.dG(l,q)}}for(q=a5+1,t=!t,f=a1,e=0,d=4294967295,i=2;q<=15;++q,i=i<<1>>>0){j=j<<1>>>0
k+=j
j-=a2[q]
if(j<0)return 0
for(h=q-a5&255;a2[q]>0;a2[q]=a2[q]-1){c=(l&m)>>>0
if(c!==d){if(t)e+=f
b=a0.fS(a2,q,a5)
f=B.a.a9(1,b)
a1+=f
if(t){r=a4.a
n=a4.b+c
if(!(n>=0&&n<r.length))return A.a(r,n)
n=r[n]
n.a=b+a5&255
n.b=e-c}d=c}if(t){g=s+1
if(!(s>=0&&s<a8.length))return A.a(a8,s)
a=a8[s]
a0.cS(a4,e+B.a.a3(l,a5),i,f,h,a)
s=g}l=a0.dG(l,q)}}if(k!==2*a3[15]-1)return 0
return a1},
e0(a,b,c,d){var t,s,r,q,p,o,n=this.dn(null,b,c,d,null)
if(n===0||a==null)return n
t=a.b
s=t.d
r=t.e
if(s+n>=r){q=new A.cX()
if(n>r)r=n
p=A.ir(r)
q.e=r
q.b=q.a=p
a.b=q
t=q}o=new Uint16Array(d)
this.dn(t.b,b,c,d,o)
return n},
hm(a,b,c){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d=new A.et(new A.cX())
d.df(128)
if(this.e0(d,7,a,19)===0)return!1
t=this.b
if(t.ac(1)!==0){s=2+t.ac(2+2*t.ac(3))
if(s>b)return!1}else s=b
for(r=8,q=0;q<b;s=p){p=s-1
if(s===0)break
if(t.a>=32)t.bA()
o=d.b.a
o.toString
n=o.a
o=o.b+(t.c3()&127)
if(!(o<n.length))return A.a(n,o)
m=n[o]
t.a=t.a+m.a
l=m.b
if(l<16){k=q+1
c.$flags&2&&A.b(c)
if(!(q>=0&&q<c.length))return A.a(c,q)
c[q]=l
if(l!==0)r=l
q=k}else{j=l-16
if(!(j<3))return A.a(B.aB,j)
i=B.aB[j]
h=B.ck[j]
g=t.ac(i)+h
if(q+g>b)return!1
f=l===16?r:0
for(o=c.$flags|0;e=g-1,g>0;g=e,q=k){k=q+1
o&2&&A.b(c)
if(!(q>=0&&q<c.length))return A.a(c,q)
c[q]=f}}}return!0},
dQ(a,b,c){var t,s,r,q,p,o,n,m=this.b,l=m.ac(1)
B.M.ao(b,0,a,0)
if(l!==0){t=m.ac(1)
s=m.ac(m.ac(1)===0?1:8)
b.$flags&2&&A.b(b)
r=b.length
if(!(s<r))return A.a(b,s)
b[s]=1
if(t+1===2){s=m.ac(8)
if(!(s<r))return A.a(b,s)
b[s]=1}q=!0}else{p=new Int32Array(19)
o=m.ac(4)+4
for(n=0;n<o;++n){if(!(n<19))return A.a(B.aU,n)
t=B.aU[n]
r=m.ac(3)
if(!(t<19))return A.a(p,t)
p[t]=r}q=this.hm(p,a,b)}return q&&!m.b?this.e0(c,8,b,a):0},
c7(a,b,c){var t=c.a,s=a.a
c.a=t+s
c.b=(c.b|B.a.O(a.b,b))>>>0
return s},
f2(a){var t,s,r,q,p,o,n,m,l,k,j=this
for(t=a.a,s=t.length,r=a.f,q=r.length,p=0;p<64;++p){if(!(p<q))return A.a(r,p)
o=r[p]
if(0>=s)return A.a(t,0)
n=t[0]
m=n.a
n=n.b+p
if(!(n<m.length))return A.a(m,n)
l=m[n]
n=l.b
if(n>=256){o.a=l.a+256
o.b=n}else{o.b=o.a=0
k=B.a.a3(p,j.c7(l,8,o))
if(1>=s)return A.a(t,1)
n=t[1]
m=n.a
n=n.b+k
if(!(n<m.length))return A.a(m,n)
k=B.a.a3(k,j.c7(m[n],16,o))
if(2>=s)return A.a(t,2)
n=t[2]
m=n.a
n=n.b+k
if(!(n<m.length))return A.a(m,n)
k=B.a.a3(k,j.c7(m[n],0,o))
if(3>=s)return A.a(t,3)
n=t[3]
m=n.a
n=n.b+k
if(!(n<m.length))return A.a(m,n)
B.a.a3(k,j.c7(m[n],24,o))}}},
ho(a8,a9,b0,b1){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4=this,a5=null,a6=a8>0,a7=280+(a6?B.a.O(1,a8):0)
if(!(a8<12))return A.a(B.aH,a8)
t=B.aH[a8]
s=b1==null
if(s&&a9!==b0)return a5
r=new Int32Array(a7)
q=J.at(a9,u.f)
for(p=0;p<a9;++p)q[p]=A.lB()
o=new A.et(new A.cX())
o.df(a9*t)
a4.ay=o
for(o=!s,n=0;n<b0;++n){if(o){if(!(n<b1.length))return A.a(b1,n)
m=b1[n]===-1}else m=!1
if(m)for(l=0;l<5;++l){k=B.aJ[l]
if(a4.dQ(l===0&&a6?k+B.a.O(1,a8):k,r,a5)===0)return a5}else{if(s)m=n
else{if(!(n<b1.length))return A.a(b1,n)
m=b1[n]}if(!(m>=0&&m<a9))return A.a(q,m)
j=q[m]
i=j.a
for(m=i.length,h=0,g=!0,f=0,l=0;l<5;++l){k=B.aJ[l]
if(l===0&&a6)k+=B.a.O(1,a8)
e=a4.dQ(k,r,a4.ay)
d=a4.ay.b.b
d.toString
B.c.i(i,l,d)
if(e===0)return a5
if(g&&B.eZ[l]===1){if(!(l<m))return A.a(i,l)
d=i[l]
c=d.a
d=d.b
if(!(d<c.length))return A.a(c,d)
g=c[d].a===0}if(!(l<m))return A.a(i,l)
d=i[l]
c=d.a
d=d.b
if(!(d<c.length))return A.a(c,d)
f+=c[d].a
d=a4.ay.b
d.d+=e
c=d.b
d.b=new A.cW(c.a,c.b+e)
if(l<=3){b=r[0]
for(a=1;a<k;++a){if(!(a<a7))return A.a(r,a)
a0=r[a]
if(a0>b)b=a0}h+=b}}j.b=g
j.d=!1
d=!1
if(g){if(1>=m)return A.a(i,1)
c=i[1]
a1=c.a
c=c.b
if(!(c<a1.length))return A.a(a1,c)
a2=a1[c].b
if(2>=m)return A.a(i,2)
c=i[2]
a1=c.a
c=c.b
if(!(c<a1.length))return A.a(a1,c)
a3=a1[c].b
if(3>=m)return A.a(i,3)
m=i[3]
c=m.a
m=m.b
if(!(m<c.length))return A.a(c,m)
m=(c[m].b<<24|a2<<16|a3)>>>0
j.c=m
if(f===0){d=i[0]
c=d.a
d=d.b
if(!(d<c.length))return A.a(c,d)
d=c[d].b<256}if(d){j.d=!0
c=i[0]
a1=c.a
c=c.b
if(!(c<a1.length))return A.a(a1,c)
j.c=(m|a1[c].b<<8)>>>0}m=d}else m=d
m=!m&&h<6
j.e=m
if(m)a4.f2(j)}}return q},
cd(a){var t
if(a<4)return a+1
t=B.a.j(a-2,1)
return B.a.O(2+(a&1),t)+this.b.ac(t)+1},
dM(a,b){var t,s,r
if(b>120)return b-120
else{t=b-1
if(!(t>=0))return A.a(B.aK,t)
s=B.aK[t]
r=(s>>>4)*a+(8-(s&15))
return r>=1?r:1}},
fz(a,b){var t,s,r,q,p,o,n,m,l=B.a.O(1,B.a.a3(8,b.e)),k=new Uint32Array(l),j=b.d
j.toString
t=J.a8(B.n.gu(j),0,null)
s=J.a8(B.n.gu(k),0,null)
j=b.d
if(0>=j.length)return A.a(j,0)
j=j[0]
if(0>=l)return A.a(k,0)
k[0]=j
r=4*a
for(j=t.length,q=s.length,p=s.$flags|0,o=4;o<r;++o){if(!(o<j))return A.a(t,o)
n=t[o]
m=o-4
if(!(m<q))return A.a(s,m)
m=s[m]
p&2&&A.b(s)
if(!(o<q))return A.a(s,o)
s[o]=n+m&255}for(r=4*l;o<r;++o){p&2&&A.b(s)
if(!(o<q))return A.a(s,o)
s[o]=0}b.d=k
return!0},
bW(a,b,c,d,e){var t
if(c===0||a==null)return 0
t=b*B.a.j(e,c)+B.a.j(d,c)
if(!(t<a.length))return A.a(a,t)
return a[t]},
dE(a,b){var t=this,s=t.bW(t.as,t.Q,t.z,a,b),r=t.ax
if(!(s<r.length))return A.a(r,s)
return r[s]}}
A.eC.prototype={
hT(a,b){return this.fA(a,b)}}
A.fe.prototype={
c3(){var t,s,r,q=this.a
if(q<32){t=this.d
s=B.a.aj(t[0],q)
t=t[1]
if(!(q>=0))return A.a(B.K,q)
r=s+((t&B.K[q])>>>0)*(B.K[32-q]+1)}else{t=this.d
r=q===32?t[1]:B.a.aj(t[1],q-32)}return r},
ac(a){var t,s,r=this
if(!r.b&&a<25){t=r.c3()
if(!(a<33))return A.a(B.K,a)
s=B.K[a]
r.a+=a
r.bA()
return(t&s)>>>0}else{r.b=!0
throw A.h(A.x("Not enough data in input."))}},
bA(){var t,s,r,q=this,p=q.c,o=q.d,n=o.$flags|0,m=p.c
for(;;){if(!(q.a>=8&&p.d<m))break
t=J.e(p.a,p.d++)
s=o[0]
r=o[1]
n&2&&A.b(o)
o[0]=(s>>>8)+(r&255)*16777216
o[1]=r>>>8
o[1]=(o[1]|t*16777216)>>>0
q.a-=8}}}
A.hE.prototype={}
A.c2.prototype={
ad(){return"VP8LImageTransformType."+this.b}}
A.ff.prototype={
i0(a,b,c,d,e,f){var t,s,r,q,p=this,o=p.b
switch(p.a.a){case 2:p.hE(e,f,(b-a)*o)
break
case 0:p.i4(a,b,c,d,e,f)
if(b!==p.c){t=f-o
B.n.a0(e,t,t+o,c,f+(b-a-1)*o)}break
case 1:p.hI(a,b,c,d,e,f)
break
case 3:if(d===f&&p.e>0){s=b-a
r=s*A.bc(o,p.e)
q=f+s*o-r
B.n.a0(e,q,q+r,c,f)
p.ef(a,b,c,q,e,f)}else p.ef(a,b,c,d,e,f)
break}},
hH(a,b,c,d){var t,s,r,q,p,o,n=this.e,m=B.a.a3(8,n),l=this.b,k=this.d
if(m<8){t=B.a.O(1,n)-1
s=B.a.O(1,m)-1
for(r=a;r<b;++r)for(q=0,p=0;p<l;++p){if((p&t)>>>0===0){q=J.e(c.a,c.d);++c.d}n=(q&s)>>>0
if(!(n>=0&&n<k.length))return A.a(k,n)
n=k[n]
J.a7(d.a,d.d,n>>>8&255);++d.d
q=B.a.j(q,m)}}else for(r=a;r<b;++r)for(p=0;p<l;++p){o=J.e(c.a,c.d);++c.d
if(!(o>=0&&o<k.length))return A.a(k,o)
n=k[o]
J.a7(d.a,d.d,n>>>8&255);++d.d}},
ef(a,b,c,d,e,f){var t,s,r,q,p,o,n,m,l,k=this.e,j=B.a.a3(8,k),i=this.b,h=this.d
if(j<8){t=B.a.O(1,k)-1
s=B.a.O(1,j)-1
for(k=e.$flags|0,r=c.length,q=a;q<b;++q)for(p=0,o=0;o<i;++o,f=m){if((o&t)>>>0===0){n=d+1
if(!(d>=0&&d<r))return A.a(c,d)
p=c[d]>>>8&255
d=n}m=f+1
l=p&s
if(!(l>=0&&l<h.length))return A.a(h,l)
l=h[l]
k&2&&A.b(e)
if(!(f>=0&&f<e.length))return A.a(e,f)
e[f]=l
p=B.a.a3(p,j)}}else for(k=c.length,r=e.$flags|0,q=a;q<b;++q)for(o=0;o<i;++o,f=m,d=n){m=f+1
h.toString
n=d+1
if(!(d>=0&&d<k))return A.a(c,d)
l=c[d]>>>8&255
if(!(l<h.length))return A.a(h,l)
l=h[l]
r&2&&A.b(e)
if(!(f>=0&&f<e.length))return A.a(e,f)
e[f]=l}},
hI(a4,a5,a6,a7,a8,a9){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b=this,a=b.b,a0=b.e,a1=B.a.O(1,a0)-1,a2=A.bc(a,a0),a3=B.a.j(a4,b.e)*a2
for(a0=a6.length,t=a8.$flags|0,s=a4;s<a5;){r=new Uint8Array(3)
for(q=a3,p=0;p<a;++p){if((p&a1)>>>0===0){o=b.d
n=q+1
if(!(q<o.length))return A.a(o,q)
o=o[q]
r[0]=o&255
r[1]=o>>>8&255
r[2]=o>>>16&255
q=n}o=a9+p
m=a7+p
if(!(m<a0))return A.a(a6,m)
m=a6[m]
l=m>>>8&255
k=r[0]
j=$.j1()
j.$flags&2&&A.b(j)
j[0]=k
k=$.l6()
if(0>=k.length)return A.a(k,0)
i=k[0]
j[0]=l
h=k[0]
g=$.fv()
g.$flags&2&&A.b(g)
g[0]=i*h
f=$.ik()
if(0>=f.length)return A.a(f,0)
e=(m>>>16&255)+(f[0]>>>5)>>>0&255
j[0]=r[1]
i=k[0]
j[0]=l
g[0]=i*k[0]
d=f[0]
j[0]=r[2]
i=k[0]
j[0]=e
g[0]=i*k[0]
c=f[0]
t&2&&A.b(a8)
if(!(o<a8.length))return A.a(a8,o)
a8[o]=(m&4278255360|e<<16|((m&255)+(d>>>5)>>>0)+(c>>>5)>>>0&255)>>>0}a9+=a
a7+=a;++s
if((s&a1)>>>0===0)a3+=a2}},
bI(a,b){return(((a&4278255360)>>>0)+((b&4278255360)>>>0)&4278255360|(a&16711935)+(b&16711935)&16711935)>>>0},
i4(b0,b1,b2,b3,b4,b5){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7=this,a8=4278190080,a9=a7.b
if(b0===0){t=b2.length
if(!(b3<t))return A.a(b2,b3)
s=a7.bI(b2[b3],a8)
b4.$flags&2&&A.b(b4)
r=b4.length
if(!(b5<r))return A.a(b4,b5)
b4[b5]=s
q=b3+1
p=b5+1
o=a9-1
n=b4[b5]
for(s=b4.$flags|0,m=0;m<o;++m){l=q+m
if(!(l<t))return A.a(b2,l)
n=a7.bI(b2[l],n)
l=p+m
s&2&&A.b(b4)
if(!(l<r))return A.a(b4,l)
b4[l]=n}b3+=a9
b5+=a9;++b0}t=a7.e
k=B.a.O(1,t)
j=k-1
i=A.bc(a9,t)
h=B.a.j(b0,a7.e)*i
for(t=b2.length,s=~j,r=b4.length,g=b0;g<b1;){l=b5-a9
if(!(l>=0&&l<r))return A.a(b4,l)
f=b4[l]
if(!(b3<t))return A.a(b2,b3)
l=a7.bI(b2[b3],f)
b4.$flags&2&&A.b(b4)
if(!(b5<r))return A.a(b4,b5)
b4[b5]=l
for(e=h,d=1;d<a9;d=a0,e=c){l=a7.d
c=e+1
if(!(e<l.length))return A.a(l,e)
b=l[e]>>>8&15
a=$.n_[b]
a0=((d&s)>>>0)+k
if(a0>a9)a0=a9
a1=b3+d
l=b5+d
a2=l-a9
a3=a0-d
if(b===0)for(a4=b4.$flags|0,m=0;m<a3;++m){a5=l+m
a6=a1+m
if(!(a6>=0&&a6<t))return A.a(b2,a6)
a6=a7.bI(b2[a6],a8)
a4&2&&A.b(b4)
if(!(a5>=0&&a5<r))return A.a(b4,a5)
b4[a5]=a6}else if(b===1){a4=l-1
if(!(a4>=0&&a4<r))return A.a(b4,a4)
n=b4[a4]
for(a4=b4.$flags|0,m=0;m<a3;++m){a5=a1+m
if(!(a5>=0&&a5<t))return A.a(b2,a5)
n=a7.bI(b2[a5],n)
a5=l+m
a4&2&&A.b(b4)
if(!(a5>=0&&a5<r))return A.a(b4,a5)
b4[a5]=n}}else for(m=0;m<a3;++m){a4=l+m
a5=a4-1
if(!(a5>=0&&a5<r))return A.a(b4,a5)
f=a.$3(b4[a5],b4,a2+m)
a5=a1+m
if(!(a5>=0&&a5<t))return A.a(b2,a5)
a5=a7.bI(b2[a5],f)
b4.$flags&2&&A.b(b4)
if(!(a4>=0&&a4<r))return A.a(b4,a4)
b4[a4]=a5}}b3+=a9
b5+=a9;++g
if((g&j)>>>0===0)h+=i}},
hE(a,b,c){var t,s,r,q,p,o
for(t=a.length,s=a.$flags|0,r=0;r<c;++r){q=b+r
if(!(q<t))return A.a(a,q)
p=a[q]
o=p>>>8&255
s&2&&A.b(a)
a[q]=(p&4278255360|(p&16711935)+(o<<16|o)&16711935)>>>0}}}
A.hJ.prototype={
gel(){var t=this,s=t.d
if(s>1||t.e>=4||t.f>1||t.r!==0)return!1
return!0},
cW(a,b,c){var t,s,r,q,p,o,n=this
if(!n.gel())return!1
t=n.e
if(!(t<4))return A.a(B.bc,t)
s=B.bc[t]
if(n.d===0){t=n.b
r=a*t
q=n.a
B.e.a0(c,r,r+b*t,q.a,q.d-q.b+r)}else{t=a+b
q=n.x
q===$&&A.c()
q.dx=c
p=q.c
if(n.y)t=q.fb(p.a,p.b,t)
else{o=q.cx
o.toString
q=q.cE(o,p.a,p.b,t,u.d6.a(q.ghS()))
t=q}if(!t)return!1}if(s!=null){t=n.b
s.$6(t,n.c,t,a,b,c)}if(n.f===1)if(!n.fs(c,n.b,n.c,a,b))return!1
if(a+b>=n.c)n.w=!0
return!0},
fs(a,b,c,d,e){if(b<=0||c<=0||d<0||e<0||d+e>c)return!1
return!0}}
A.dT.prototype={
eZ(a,b){a.F()
this.w=0
this.x=a.d-a.b
this.y=b-16}}
A.eD.prototype={}
A.er.prototype={}
A.es.prototype={}
A.cW.prototype={
gl(a){return this.a.length-this.b}}
A.cV.prototype={
bE(a,b){var t,s,r,q,p,o=b.c3()&255,n=this.a
if(!(a<n.length))return A.a(n,a)
t=n[a]
s=t.a
r=t.b+o
if(!(r<s.length))return A.a(s,r)
q=s[r].a-8
if(q>0){b.a+=8
p=b.c3()
n=n[a]
t=n.a
s=n.b+o
if(!(s<t.length))return A.a(t,s)
o=o+t[s].b+((p&B.a.a9(1,q)-1)>>>0)}else n=t
t=b.a
s=n.a
n=n.b+o
if(!(n>=0&&n<s.length))return A.a(s,n)
n=s[n]
b.a=t+n.a
return n.b}}
A.cX.prototype={}
A.et.prototype={
df(a){var t=this.b=this.a,s=A.ir(a)
t.e=a
t.b=t.a=s}}
A.cx.prototype={
ad(){return"WebPFormat."+this.b}}
A.aX.prototype={$iO:1,
gN(){return this.a},
gP(){return this.b}}
A.d8.prototype={}
A.fh.prototype={
au(a){var t,s=A.z(u.L.a(a),!1,null,0)
this.c=s
try{s=this.dD(s)
return s}catch(t){return!1}},
bT(a){return A.cD(new A.hM(this,u.L.a(a)),u.g2)},
hv(a){var t,s,r,q,p,o,n,m,l,k=this,j=null,i=A.z(u.L.a(a),!1,j,0)
k.c=i
if(!k.dD(i))return j
i=new A.d8(B.a1,A.m([],u.J))
k.a=i
t=k.c
t.toString
if(!k.dF(t,i))return j
i=k.a
switch(i.f.a){case 3:t=k.b
A.e8(i.a,i.b,t,!1)
for(i=k.a,s=i.z,r=s.length,q=0;q<s.length;s.length===r||(0,A.a1)(s),++q,i=m){p=s[q]
i=p.c
o=p.d
A.e8(i,o,t,!1)
n=p.a
m=k.a
l=m.a
if(n+i>l||p.b+o>m.b)throw A.h(A.x("WebP frame "+i+"x"+o+" at "+n+","+p.b+" is outside the "+l+"x"+m.b+" canvas"))}i.as=i.z.length
return i
case 2:t=k.c
t.toString
t.d=i.ay
if(!A.hD(t,i).bC())return j
i=k.a
A.e8(i.a,i.b,k.b,!1)
i=k.a
i.as=i.z.length
return i
case 1:t=k.c
t.toString
t.d=i.ay
if(!A.hu(t,i).bC())return j
i=k.a
A.e8(i.a,i.b,k.b,!1)
i=k.a
i.as=i.z.length
return i
case 0:throw A.h(A.x("Unknown format for WebP"))}},
cX(a){return A.cD(new A.hL(this,a),u.H)},
fm(a){var t,s,r,q=this,p=q.c
if(p==null||q.a==null)return null
t=q.a
if(t.e){t=t.z
s=t.length
if(a>=s)return null
if(!(a<s))return A.a(t,a)
r=t[a]
t=r.y
t===$&&A.c()
s=r.x
s===$&&A.c()
return q.fl(p.bG(t,s),a,r.d,r.c)}s=t.f
if(s===B.a2)return A.hD(p.bG(t.ch,t.ay),t).bB()
else if(s===B.ad)return A.hu(p.bG(t.ch,t.ay),t).bB()
return null},
fl(a,b,c,d){var t,s,r=A.m([],u.J),q=new A.d8(B.a1,r)
if(!this.dF(a,q))return null
if(q.e||r.length!==0||q.f===B.bt)throw A.h(A.x("WebP frame holds an animation"))
r=q.f
t=r===B.a2
if(!t&&r!==B.ad)return null
q.as=this.a.as
r=new A.hK(a,q)
if(!(t?A.hD(r.$0(),q).bC():A.hu(r.$0(),q).bC()))return null
s=q.a
if(s!==d||q.b!==c)throw A.h(A.x("WebP frame bitstream size "+s+"x"+q.b+" does not match its frame size "+d+"x"+c))
return t?A.hD(r.$0(),q).bB():A.hu(r.$0(),q).bB()},
dD(a){if(a.aX(4)!=="RIFF")return!1
a.A()
if(a.aX(4)!=="WEBP")return!1
return!0},
dF(a,b){var t,s,r,q,p,o,n,m,l,k,j,i,h
for(t=a.c,s=a.b;a.d<t;){r=a.aX(4)
q=a.A()
p=q+1>>>1<<1>>>0
o=a.d
n=o-s
switch(r){case"VP8X":if(!this.fJ(a,b))return!1
break
case"VP8 ":b.ay=n
b.ch=q
b.f=B.ad
break
case"VP8L":b.ay=n
b.ch=q
b.f=B.a2
break
case"ALPH":b.toString
o=a.a
m=a.e
l=J.Z(o)
k=l.gl(o)
l=l.gl(o)
o=new A.a4(o,0,Math.min(k,l),0,m)
b.at=o
o.d=a.d
a.d+=p
break
case"ANIM":b.f=B.bt
j=a.A()
o=new Uint8Array(4)
o[0]=j>>>16&255
o[1]=j>>>8&255
o[2]=j&255
o[3]=j>>>24&255
a.M()
break
case"ANMF":if(!this.fF(a,b,q))return!1
break
case"ICCP":b.toString
i=a.aG(q)
a.d=o+(i.c-i.d)
b.r=i.X()
break
case"EXIF":b.toString
b.w=a.aX(q)
break
case"XMP ":b.toString
a.aX(q)
break
default:a.d=o+p
break}o=a.d
h=p-(o-s-n)
if(h>0)a.d=o+h}if(!b.d)b.d=b.at!=null
return b.f!==B.a1},
fJ(a,b){var t,s,r,q,p=a.F()
if((p&192)!==0)return!1
t=B.a.j(p,4)
s=B.a.j(p,1)
if((p&1)!==0)return!1
if(a.b5()!==0)return!1
r=a.b5()
q=a.b5()
b.a=r+1
b.b=q+1
b.e=(s&1)!==0
b.d=(t&1)!==0
return!0},
fF(a,b,c){var t,s=a.b5(),r=a.b5(),q=a.b5(),p=a.b5()
a.b5()
t=new A.eD(s*2,r*2,q+1,p+1)
t.eZ(a,c)
if(t.w!==0)return!1
B.c.R(b.z,t)
return!0}}
A.hM.prototype={
$0(){return this.a.hv(this.b)},
$S:18}
A.hL.prototype={
$0(){return this.a.fm(this.b)},
$S:5}
A.hK.prototype={
$0(){var t=this.b
return this.a.bG(t.ch,t.ay)},
$S:19}
A.eu.prototype={
ad(){return"IccProfileCompression."+this.b}}
A.b5.prototype={
hP(){var t,s=this
if(s.b===B.I)return s.c
t=A.oC(s.c,16777216)
s.c=t
s.b=B.I
return t}}
A.fI.prototype={
ad(){return"FrameType."+this.b}}
A.al.prototype={
gal(){var t=this.x
return t===$?this.x=A.m([],u.g):t},
eV(a,b,c,d){var t,s,r,q=this,p=a.gE(),o=a.gbQ(),n=a.a
q.dt(d,b,p,o,n==null?null:n.gT())
p=a.b
if(p!=null)q.b=A.eQ(p,u.N,u.I)
p=a.d
if(p!=null){o=u.N
q.d=A.eQ(p,o,o)}B.c.R(q.gal(),q)
if(!c){t=a.gal().length
for(p=u.g,s=1;s<t;++s){r=a.x
if(r===$)r=a.x=A.m([],p)
if(!(s<r.length))return A.a(r,s)
q.c_(A.cZ(r[s],b,!1,d))}}},
eU(a,b,c){var t,s,r,q,p=this,o=a.b
if(o!=null)p.b=A.eQ(o,u.N,u.I)
o=a.d
if(o!=null){t=u.N
p.d=A.eQ(o,t,t)}B.c.R(p.gal(),p)
if(!b&&a.gal().length>1){s=a.gal().length
for(o=u.g,r=1;r<s;++r){q=a.x
if(q===$)q=a.x=A.m([],o)
if(!(r<q.length))return A.a(q,r)
p.c_(A.aJ(q[r],!1,!1))}}},
c_(a){var t=this
if(a==null)a=A.aJ(t,!0,!0)
a.z=t.gal().length
if(t.gal().length===0||B.c.gem(t.gal())!==a)B.c.R(t.gal(),a)
return a},
bZ(){return this.c_(null)},
dt(a,b,c,d,e){var t,s,r=this,q=null
switch(c.a){case 0:if(e==null){t=B.b.aO(a*d/8)
s=new A.ci($,t,q,a,b,d)
t=Math.max(t*b,1)
s.d=new Uint8Array(t)
r.a=s}else{t=B.b.aO(a/8)
s=new A.ci($,t,e,a,b,1)
t=Math.max(t*b,1)
s.d=new Uint8Array(t)
r.a=s}break
case 1:if(e==null){t=B.b.aO(a*(d<<1>>>0)/8)
s=new A.cj($,t,q,a,b,d)
t=Math.max(t*b,1)
s.d=new Uint8Array(t)
r.a=s}else{t=B.b.aO(a/4)
s=new A.cj($,t,e,a,b,1)
t=Math.max(t*b,1)
s.d=new Uint8Array(t)
r.a=s}break
case 2:if(e==null){if(d===2)t=a
else if(d===4)t=a*2
else t=d===3?B.b.aO(a*1.5):B.b.aO(a/2)
s=new A.ck($,t,q,a,b,d)
t=Math.max(t*b,1)
s.d=new Uint8Array(t)
r.a=s}else{t=B.b.aO(a/2)
s=new A.ck($,t,e,a,b,1)
t=Math.max(t*b,1)
s.d=new Uint8Array(t)
r.a=s}break
case 3:if(e==null)r.a=A.jr(a,b,d)
else r.a=new A.cl(new Uint8Array(a*b),e,a,b,1)
break
case 4:t=a*b
if(e==null)r.a=new A.bD(new Uint16Array(t*d),q,a,b,d)
else r.a=new A.bD(new Uint16Array(t),e,a,b,1)
break
case 5:r.a=A.lF(a,b,d)
break
case 6:r.a=new A.d4(new Int8Array(a*b*d),a,b,d)
break
case 7:r.a=new A.d2(new Int16Array(a*b*d),a,b,d)
break
case 8:r.a=new A.d3(new Int32Array(a*b*d),a,b,d)
break
case 9:r.a=A.lD(a,b,d)
break
case 10:r.a=A.lE(a,b,d)
break
case 11:r.a=new A.d1(new Float64Array(a*b*4*d),a,b,d)
break}},
B(a){var t=this
return"Image("+t.gN()+", "+t.gP()+", "+t.gE().b+", "+t.gbQ()+")"},
gN(){var t=this.a
t=t==null?null:t.a
return t==null?0:t},
gP(){var t=this.a
t=t==null?null:t.b
return t==null?0:t},
gE(){var t=this.a
t=t==null?null:t.gE()
return t==null?B.h:t},
gb3(){var t=this.e
return t==null?this.e=new A.bt(A.K(u.N,u.P)):t},
gI(a){var t=this.a
return t.gI(t)},
gu(a){var t=this.a
t=t==null?null:t.gu(t)
if(t==null)t=B.e.gu(new Uint8Array(0))
return t},
X(){var t=this.a
t=t==null?null:J.F(t.gu(t))
return t==null?J.F(this.gu(0)):t},
gbQ(){var t=this.a
t=t==null?null:t.gT()
t=t==null?null:t.b
if(t==null){t=this.a
t=t==null?null:t.c}return t==null?0:t},
gbm(){var t=this.a
return(t==null?null:t.gT())!=null},
ej(a,b){return a>=0&&b>=0&&a<this.gN()&&b<this.gP()},
aB(a,b,c,d){var t=this.a
t=t==null?null:t.aB(a,b,c,d)
if(t==null)t=new A.bs(new Uint8Array(0))
return t},
K(a,b,c){var t=this.a
t=t==null?null:t.K(a,b,c)
return t==null?new A.J():t},
aC(a,b){return this.K(a,b,null)},
a6(a,b){if(a<0||a>=this.gN()||b<0||b>=this.gP())return new A.J()
return this.K(a,b,null)},
d6(a,b,c){switch(c.a){case 0:return this.a6(B.b.h(a),B.b.h(b))
case 1:case 3:return this.eC(a,b)
case 2:return this.eB(a,b)}},
eC(a,b){var t,s,r,q,p,o,n=this,m=B.b.h(a),l=m-(a>=0?0:1),k=l+1
m=B.b.h(b)
t=m-(b>=0?0:1)
s=t+1
m=new A.fR(a-l,b-t)
r=n.a6(l,t)
q=s>=n.gP()?r:n.a6(l,s)
p=k>=n.gN()?r:n.a6(k,t)
o=k>=n.gN()||s>=n.gP()?r:n.a6(k,s)
return n.aB(m.$4(r.gm(),p.gm(),q.gm(),o.gm()),m.$4(r.gq(),p.gq(),q.gq(),o.gq()),m.$4(r.gt(),p.gt(),q.gt(),o.gt()),m.$4(r.gn(),p.gn(),q.gn(),o.gn()))},
eB(c7,c8){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6,a7,a8,a9,b0,b1,b2,b3,b4,b5,b6,b7,b8,b9,c0,c1=this,c2=B.b.h(c7),c3=c2-(c7>=0?0:1),c4=c3-1,c5=c3+1,c6=c3+2
c2=B.b.h(c8)
t=c2-(c8>=0?0:1)
s=t-1
r=t+1
q=t+2
p=c7-c3
o=c8-t
c2=new A.fQ()
n=c1.a6(c3,t)
m=c4<0
l=!m
k=!l||s<0?n:c1.a6(c4,s)
j=s<0
i=j?n:c1.a6(c3,s)
h=j||c5>=c1.gN()?n:c1.a6(c5,s)
g=c6>=c1.gN()||j?n:c1.a6(c6,s)
f=c2.$5(p,k.gm(),i.gm(),h.gm(),g.gm())
e=c2.$5(p,k.gq(),i.gq(),h.gq(),g.gq())
d=c2.$5(p,k.gt(),i.gt(),h.gt(),g.gt())
c=c2.$5(p,k.gn(),i.gn(),h.gn(),g.gn())
b=m?n:c1.a6(c4,t)
a=c5>=c1.gN()?n:c1.a6(c5,t)
a0=c6>=c1.gN()?n:c1.a6(c6,t)
a1=c2.$5(p,b.gm(),n.gm(),a.gm(),a0.gm())
a2=c2.$5(p,b.gq(),n.gq(),a.gq(),a0.gq())
a3=c2.$5(p,b.gt(),n.gt(),a.gt(),a0.gt())
a4=c2.$5(p,b.gn(),n.gn(),a.gn(),a0.gn())
a5=!l||r>=c1.gP()?n:c1.a6(c4,r)
a6=r>=c1.gP()?n:c1.a6(c3,r)
a7=c5>=c1.gN()||r>=c1.gP()?n:c1.a6(c5,r)
a8=c6>=c1.gN()||r>=c1.gP()?n:c1.a6(c6,r)
a9=c2.$5(p,a5.gm(),a6.gm(),a7.gm(),a8.gm())
b0=c2.$5(p,a5.gq(),a6.gq(),a7.gq(),a8.gq())
b1=c2.$5(p,a5.gt(),a6.gt(),a7.gt(),a8.gt())
b2=c2.$5(p,a5.gn(),a6.gn(),a7.gn(),a8.gn())
b3=!l||q>=c1.gP()?n:c1.a6(c4,q)
b4=q>=c1.gP()?n:c1.a6(c3,q)
b5=c5>=c1.gN()||q>=c1.gP()?n:c1.a6(c5,q)
b6=c6>=c1.gN()||q>=c1.gP()?n:c1.a6(c6,q)
b7=c2.$5(p,b3.gm(),b4.gm(),b5.gm(),b6.gm())
b8=c2.$5(p,b3.gq(),b4.gq(),b5.gq(),b6.gq())
b9=c2.$5(p,b3.gt(),b4.gt(),b5.gt(),b6.gt())
c0=c2.$5(p,b3.gn(),b4.gn(),b5.gn(),b6.gn())
return c1.aB(c2.$5(o,f,a1,a9,b7),c2.$5(o,e,a2,b0,b8),c2.$5(o,d,a3,b1,b9),c2.$5(o,c,a4,b2,c0))},
bF(a,b,c){var t
if(u.dv.b(c))if(c.gaP().gT()!=null)if(this.gbm()){t=this.a
if(t!=null)t.aS(a,b,c.gJ(),0,0)
return}t=this.a
if(t!=null)t.aE(a,b,c.gm(),c.gq(),c.gt(),c.gn())},
aK(a,b){var t=this.a
return t==null?null:t.aK(0,b)},
hJ(b0){var t,s,r,q,p,o,n,m,l,k,j,i,h,g,f,e,d,c,b,a,a0,a1,a2,a3,a4,a5,a6=this,a7=null,a8=a6.gE(),a9=B.bh.k(0,a8)
a9=a9
t=!1
if(a8===a6.gE())if(b0===a6.gbQ()){s=a6.a
t=(s==null?a7:s.gT())==null}if(t){r=A.aJ(a6,!1,!1)
return r}for(t=a6.gal(),s=t.length,q=u.N,p=u.q,o=a7,n=0;n<t.length;t.length===s||(0,A.a1)(t),++n,o=f){m=t[n]
l=m.a
k=l==null
j=k?a7:l.a
if(j==null)j=0
l=k?a7:l.b
if(l==null)l=0
k=m.e
k=k==null?a7:A.cT(k)
i=m.c
if(i==null)i=a7
else{h=i.a
g=i.b
i=i.c
i=new A.b5(h,g,new Uint8Array(i.subarray(0,A.fs(0,a7,i.length))))}r=A.cY(a7,k,a8,m.y,m.w,l,i,m.r,b0,a7,B.h,j,!1)
l=m.d
r.sig(l!=null?A.eQ(l,q,q):a7)
if(o!=null){o.c_(r)
f=o}else f=r
l=r.a
e=l==null?a7:l.gT()
l=r.a
l=l==null?a7:l.gT()
d=l==null?a7:l.gE()
if(d==null)d=a8
l=m.a
if(e!=null){c=A.K(p,p)
b=l==null?a7:l.K(0,0,a7)
if(b==null)b=new A.J()
for(l=r.a,l=l.gI(l),k=e.b>3,a=0;l.H();){a0=l.gV()
a1=B.b.aF(b.gY()*255)
a2=B.b.aF(b.gZ()*255)
a3=B.b.aF(b.ga2()*255)
a4=A.kG(a1,a2,a3,k?B.b.aF(b.gS()*255):0)
if(c.aa(a4)){j=c.k(0,a4)
j.toString
a0.sJ(j)}else{c.i(0,a4,a)
a0.sJ(a)
a5=A.ag(b,a9,d,b0,a7)
if(k)e.b1(a,a5.gm(),a5.gq(),a5.gt(),a5.gn())
else e.ba(a,a5.gm(),a5.gq(),a5.gt());++a}b.H()}}else{b=l==null?a7:l.K(0,0,a7)
if(b==null)b=new A.J()
for(l=r.a,l=l.gI(l);l.H();){A.ag(b,a9,a7,a7,l.gV())
b.H()}}}o.toString
return o},
hF(a){var t,s,r,q
u.ck.a(a)
if(this.d==null){t=u.N
this.d=A.K(t,t)}for(t=new A.M(a,a.r,a.e,A.k(a).p("M<1>"));t.H();){s=t.d
r=this.d
r.toString
q=a.k(0,s)
q.toString
r.i(0,s,q)}},
f5(a,b,c){var t,s=65536
switch(b.a){case 0:return null
case 1:return null
case 2:return null
case 3:t=a===B.k?s:256
return new A.b9(new Uint8Array(t*c),t,c)
case 4:t=a===B.k?s:256
return new A.dA(new Uint16Array(t*c),t,c)
case 5:t=a===B.k?s:256
return new A.dB(new Uint32Array(t*c),t,c)
case 6:t=a===B.k?s:256
return new A.dz(new Int8Array(t*c),t,c)
case 7:t=a===B.k?s:256
return new A.dx(new Int16Array(t*c),t,c)
case 8:t=a===B.k?s:256
return new A.dy(new Int32Array(t*c),t,c)
case 9:t=a===B.k?s:256
return new A.du(new Uint16Array(t*c),t,c)
case 10:t=a===B.k?s:256
return new A.dv(new Float32Array(t*c),t,c)
case 11:t=a===B.k?s:256
return new A.dw(new Float64Array(t*c),t,c)}},
sig(a){this.d=u.cZ.a(a)}}
A.fR.prototype={
$4(a,b,c,d){var t=this.b
return a+this.a*(b-a+t*(a+d-c-b))+t*(c-a)},
$S:20}
A.fQ.prototype={
$5(a,b,c,d,e){var t=-b,s=a*a
return c+0.5*(a*(t+d)+s*(2*b-5*c+4*d-e)+s*a*(t+3*c-3*d+e))},
$S:21}
A.a3.prototype={
gT(){return null}}
A.d_.prototype={
aV(a){var t=this,s=t.d
if(a)s=new Uint16Array(s.length)
else s=new Uint16Array(A.v(s))
return new A.d_(s,t.a,t.b,t.c)},
gE(){return B.A},
gu(a){return B.N.gu(this.d)},
gaU(){return 16},
gak(){return this.a*this.c*2},
gI(a){return A.jG(this)},
gl(a){return this.d.byteLength},
aB(a,b,c,d){var t,s
if(d==null){t=new Uint16Array(3)
s=new A.bh(t)
t[0]=A.C(a)
t[1]=A.C(b)
t[2]=A.C(c)
t=s}else{t=new Uint16Array(4)
s=new A.bh(t)
t[0]=A.C(a)
t[1]=A.C(b)
t[2]=A.C(c)
t[3]=A.C(d)
t=s}return t},
K(a,b,c){if(c==null||!(c instanceof A.bO)||c.d!==this)c=A.jG(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t,s=this.c,r=b*this.a*s+a*s
s=this.d
t=A.C(c)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t},
aS(a,b,c,d,e){var t,s=this.c,r=b*this.a*s+a*s,q=this.d,p=A.C(c)
q.$flags&2&&A.b(q)
t=q.length
if(!(r>=0&&r<t))return A.a(q,r)
q[r]=p
if(s>2){s=r+1
p=A.C(d)
if(!(s<t))return A.a(q,s)
q[s]=p
p=r+2
s=A.C(e)
if(!(p<t))return A.a(q,p)
q[p]=s}},
aE(a,b,c,d,e,f){var t,s,r=this.c,q=b*this.a*r+a*r,p=this.d,o=A.C(c)
p.$flags&2&&A.b(p)
t=p.length
if(!(q>=0&&q<t))return A.a(p,q)
p[q]=o
if(r===2){r=q+1
o=A.C(f)
if(!(r<t))return A.a(p,r)
p[r]=o}else if(r>2){o=q+1
s=A.C(d)
if(!(o<t))return A.a(p,o)
p[o]=s
s=q+2
o=A.C(e)
if(!(s<t))return A.a(p,s)
p[s]=o
if(r>3){r=q+3
o=A.C(f)
if(!(r<t))return A.a(p,r)
p[r]=o}}},
B(a){return"ImageDataFloat16("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){}}
A.d0.prototype={
aV(a){var t=this,s=t.d
if(a)s=new Float32Array(s.length)
else s=new Float32Array(A.v(s))
return new A.d0(s,t.a,t.b,t.c)},
gE(){return B.x},
gu(a){return B.L.gu(this.d)},
gaU(){return 32},
gI(a){return A.jH(this)},
gl(a){return this.d.byteLength},
gak(){return this.a*this.c*4},
aB(a,b,c,d){var t,s
if(d==null){t=new Float32Array(3)
s=new A.bi(t)
t[0]=a
t[1]=b
t[2]=c
t=s}else t=A.ls(a,b,c,d)
return t},
K(a,b,c){if(c==null||!(c instanceof A.bP)||c.d!==this)c=A.jH(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t=this.c,s=b*this.a*t+a*t
t=this.d
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=c},
aS(a,b,c,d,e){var t,s=this.c,r=b*this.a*s+a*s,q=this.d
q.$flags&2&&A.b(q)
t=q.length
if(!(r>=0&&r<t))return A.a(q,r)
q[r]=c
if(s>2){s=r+1
if(!(s<t))return A.a(q,s)
q[s]=d
s=r+2
if(!(s<t))return A.a(q,s)
q[s]=e}},
aE(a,b,c,d,e,f){var t,s,r=this.c,q=b*this.a*r+a*r,p=this.d
p.$flags&2&&A.b(p)
t=p.length
if(!(q>=0&&q<t))return A.a(p,q)
p[q]=c
if(r===2){r=q+1
if(!(r<t))return A.a(p,r)
p[r]=f}else if(r>2){s=q+1
if(!(s<t))return A.a(p,s)
p[s]=d
s=q+2
if(!(s<t))return A.a(p,s)
p[s]=e
if(r>3){r=q+3
if(!(r<t))return A.a(p,r)
p[r]=f}}},
B(a){return"ImageDataFloat32("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){var t,s,r,q,p,o,n,m,l,k,j=this
if(b==null){t=j.d
B.L.ao(t,0,t.length,0)
return}t=j.c
s=u.cA
r=t===2?A.m([b.gY(),b.gS()],s):A.m([b.gY(),b.gZ(),b.ga2(),b.gS()],s)
q=j.a*j.b*t
for(s=j.d,p=r.length,o=s.$flags|0,n=0;n<q;n+=t)for(m=0;m<t;++m){l=n+m
if(!(m<p))return A.a(r,m)
k=r[m]
o&2&&A.b(s)
if(!(l>=0&&l<s.length))return A.a(s,l)
s[l]=k}}}
A.d1.prototype={
aV(a){var t=this,s=t.d
if(a)s=new Float64Array(s.length)
else s=new Float64Array(A.v(s))
return new A.d1(s,t.a,t.b,t.c)},
gE(){return B.y},
gu(a){return B.a_.gu(this.d)},
gl(a){return this.d.byteLength},
gaU(){return 64},
gI(a){return A.jI(this)},
gak(){return this.a*this.c*8},
aB(a,b,c,d){var t,s
if(d==null){t=new Float64Array(3)
s=new A.bj(t)
t[0]=a
t[1]=b
t[2]=c
t=s}else{t=new Float64Array(4)
s=new A.bj(t)
t[0]=a
t[1]=b
t[2]=c
t[3]=d
t=s}return t},
K(a,b,c){if(c==null||!(c instanceof A.bQ)||c.d!==this)c=A.jI(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t=this.c,s=b*this.a*t+a*t
t=this.d
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=c},
aS(a,b,c,d,e){var t,s=this.c,r=b*this.a*s+a*s,q=this.d
q.$flags&2&&A.b(q)
t=q.length
if(!(r>=0&&r<t))return A.a(q,r)
q[r]=c
if(s>2){s=r+1
if(!(s<t))return A.a(q,s)
q[s]=d
s=r+2
if(!(s<t))return A.a(q,s)
q[s]=e}},
aE(a,b,c,d,e,f){var t,s,r=this.c,q=b*this.a*r+a*r,p=this.d
p.$flags&2&&A.b(p)
t=p.length
if(!(q>=0&&q<t))return A.a(p,q)
p[q]=c
if(r===2){r=q+1
if(!(r<t))return A.a(p,r)
p[r]=f}else if(r>2){s=q+1
if(!(s<t))return A.a(p,s)
p[s]=d
s=q+2
if(!(s<t))return A.a(p,s)
p[s]=e
if(r>3){r=q+3
if(!(r<t))return A.a(p,r)
p[r]=f}}},
B(a){return"ImageDataFloat64("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){}}
A.d2.prototype={
aV(a){var t=this,s=t.d
if(a)s=new Int16Array(s.length)
else s=new Int16Array(A.v(s))
return new A.d2(s,t.a,t.b,t.c)},
gE(){return B.F},
gu(a){return B.a0.gu(this.d)},
gI(a){return A.jJ(this)},
gl(a){return this.d.byteLength},
gaU(){return 16},
gak(){return this.a*this.c*2},
aB(a,b,c,d){var t,s,r,q,p,o
if(d==null){t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=new Int16Array(3)
p=new A.bk(q)
q[0]=t
q[1]=s
q[2]=r
t=p}else{t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=B.b.h(d)
p=new Int16Array(4)
o=new A.bk(p)
p[0]=t
p[1]=s
p[2]=r
p[3]=q
t=o}return t},
K(a,b,c){if(c==null||!(c instanceof A.bR)||c.d!==this)c=A.jJ(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t,s=this.c,r=b*this.a*s+a*s
s=this.d
t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t},
aS(a,b,c,d,e){var t,s=this.c,r=b*this.a*s+a*s,q=this.d,p=B.b.h(c)
q.$flags&2&&A.b(q)
t=q.length
if(!(r>=0&&r<t))return A.a(q,r)
q[r]=p
if(s>2){s=r+1
p=B.b.h(d)
if(!(s<t))return A.a(q,s)
q[s]=p
p=r+2
s=B.b.h(e)
if(!(p<t))return A.a(q,p)
q[p]=s}},
aE(a,b,c,d,e,f){var t,s,r=this.c,q=b*this.a*r+a*r,p=this.d,o=B.b.h(c)
p.$flags&2&&A.b(p)
t=p.length
if(!(q>=0&&q<t))return A.a(p,q)
p[q]=o
if(r===2){r=q+1
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}else if(r>2){o=q+1
s=B.b.h(d)
if(!(o<t))return A.a(p,o)
p[o]=s
s=q+2
o=B.b.h(e)
if(!(s<t))return A.a(p,s)
p[s]=o
if(r>3){r=q+3
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}}},
B(a){return"ImageDataInt16("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){}}
A.d3.prototype={
aV(a){var t=this,s=t.d
if(a)s=new Int32Array(s.length)
else s=new Int32Array(A.v(s))
return new A.d3(s,t.a,t.b,t.c)},
gE(){return B.G},
gu(a){return B.M.gu(this.d)},
gaU(){return 32},
gak(){return this.a*this.c*4},
gI(a){return A.jK(this)},
gl(a){return this.d.byteLength},
aB(a,b,c,d){var t,s,r,q,p,o
if(d==null){t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=new Int32Array(3)
p=new A.bl(q)
q[0]=t
q[1]=s
q[2]=r
t=p}else{t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=B.b.h(d)
p=new Int32Array(4)
o=new A.bl(p)
p[0]=t
p[1]=s
p[2]=r
p[3]=q
t=o}return t},
K(a,b,c){if(c==null||!(c instanceof A.bS)||c.d!==this)c=A.jK(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t,s=this.c,r=b*this.a*s+a*s
s=this.d
t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t},
aS(a,b,c,d,e){var t,s=this.c,r=b*this.a*s+a*s,q=this.d,p=B.b.h(c)
q.$flags&2&&A.b(q)
t=q.length
if(!(r>=0&&r<t))return A.a(q,r)
q[r]=p
if(s>2){s=r+1
p=B.b.h(d)
if(!(s<t))return A.a(q,s)
q[s]=p
p=r+2
s=B.b.h(e)
if(!(p<t))return A.a(q,p)
q[p]=s}},
aE(a,b,c,d,e,f){var t,s,r=this.c,q=b*this.a*r+a*r,p=this.d,o=B.b.h(c)
p.$flags&2&&A.b(p)
t=p.length
if(!(q>=0&&q<t))return A.a(p,q)
p[q]=o
if(r===2){r=q+1
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}else if(r>2){o=q+1
s=B.b.h(d)
if(!(o<t))return A.a(p,o)
p[o]=s
s=q+2
o=B.b.h(e)
if(!(s<t))return A.a(p,s)
p[s]=o
if(r>3){r=q+3
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}}},
B(a){return"ImageDataInt32("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){}}
A.d4.prototype={
aV(a){var t=this,s=t.d
if(a)s=new Int8Array(s.length)
else s=new Int8Array(A.v(s))
return new A.d4(s,t.a,t.b,t.c)},
gE(){return B.E},
gu(a){return B.a9.gu(this.d)},
gak(){return this.a*this.c},
gI(a){return A.jL(this)},
gl(a){return this.d.byteLength},
gaU(){return 8},
aB(a,b,c,d){var t,s,r,q,p,o
if(d==null){t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=new Int8Array(3)
p=new A.bm(q)
q[0]=t
q[1]=s
q[2]=r
t=p}else{t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=B.b.h(d)
p=new Int8Array(4)
o=new A.bm(p)
p[0]=t
p[1]=s
p[2]=r
p[3]=q
t=o}return t},
K(a,b,c){if(c==null||!(c instanceof A.bT)||c.d!==this)c=A.jL(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t,s=this.c,r=b*(this.a*s)+a*s
s=this.d
t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t},
aS(a,b,c,d,e){var t,s=this.c,r=b*(this.a*s)+a*s,q=this.d,p=B.b.h(c)
q.$flags&2&&A.b(q)
t=q.length
if(!(r>=0&&r<t))return A.a(q,r)
q[r]=p
if(s>2){s=r+1
p=B.b.h(d)
if(!(s<t))return A.a(q,s)
q[s]=p
p=r+2
s=B.b.h(e)
if(!(p<t))return A.a(q,p)
q[p]=s}},
aE(a,b,c,d,e,f){var t,s,r=this.c,q=b*(this.a*r)+a*r,p=this.d,o=B.b.h(c)
p.$flags&2&&A.b(p)
t=p.length
if(!(q>=0&&q<t))return A.a(p,q)
p[q]=o
if(r===2){r=q+1
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}else if(r>2){o=q+1
s=B.b.h(d)
if(!(o<t))return A.a(p,o)
p[o]=s
s=q+2
o=B.b.h(e)
if(!(s<t))return A.a(p,s)
p[s]=o
if(r>3){r=q+3
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}}},
B(a){return"ImageDataInt8("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){}}
A.ci.prototype={
iu(a,b,c){var t=Math.max(this.e*b,1)
t=new Uint8Array(t)
this.d!==$&&A.w()
this.d=t},
aV(a){var t,s=this,r=s.d
if(a){r===$&&A.c()
r=new Uint8Array(r.length)}else{r===$&&A.c()
r=new Uint8Array(A.v(r))}t=s.f
t=t==null?null:t.L()
return new A.ci(r,s.e,t,s.a,s.b,s.c)},
gE(){return B.v},
gl(a){var t=this.d
t===$&&A.c()
return t.byteLength},
gC(){var t=this.f
t=t==null?null:t.gC()
return t==null?1:t},
gu(a){var t=this.d
t===$&&A.c()
return B.e.gu(t)},
gaU(){return 1},
gI(a){return A.eT(this)},
aB(a,b,c,d){var t,s,r,q
if(d==null){t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=new A.bn(3,0)
q.bg(0,t)
q.bg(1,s)
q.bg(2,r)
t=q}else{t=new A.bn(4,0)
t.ab(B.b.h(a),B.b.h(b),B.b.h(c),B.b.h(d))}return t},
K(a,b,c){if(c==null||!(c instanceof A.bU)||c.f!==this)c=A.eT(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t,s=this
if(s.c<1)return
t=s.r;(t==null?s.r=A.eT(s):t).a_(a,b)
s.r.ae(0,c)},
aS(a,b,c,d,e){var t,s=this
if(s.c<1)return
t=s.r;(t==null?s.r=A.eT(s):t).a_(a,b)
s.r.ar(c,d,e)},
aE(a,b,c,d,e,f){var t,s=this
if(s.c<1)return
t=s.r;(t==null?s.r=A.eT(s):t).a_(a,b)
s.r.ab(c,d,e,f)},
B(a){return"ImageDataUint1("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){},
gak(){return this.e},
gT(){return this.f}}
A.bD.prototype={
aV(a){var t,s=this,r=s.d
if(a)r=new Uint16Array(r.length)
else r=new Uint16Array(A.v(r))
t=s.e
t=t==null?null:t.L()
return new A.bD(r,t,s.a,s.b,s.c)},
gE(){return B.k},
gu(a){return B.N.gu(this.d)},
gaU(){return 16},
gC(){var t=this.e
t=t==null?null:t.gC()
return t==null?65535:t},
gak(){return this.a*this.c*2},
gI(a){return A.jM(this)},
gl(a){return this.d.byteLength},
aB(a,b,c,d){var t,s,r,q,p,o
if(d==null){t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=new Uint16Array(3)
p=new A.bo(q)
q[0]=t
q[1]=s
q[2]=r
t=p}else{t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=B.b.h(d)
p=new Uint16Array(4)
o=new A.bo(p)
p[0]=t
p[1]=s
p[2]=r
p[3]=q
t=o}return t},
K(a,b,c){if(c==null||!(c instanceof A.bV)||c.d!==this)c=A.jM(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t,s=this.c,r=b*this.a*s+a*s
s=this.d
t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t},
aS(a,b,c,d,e){var t,s=this.c,r=b*this.a*s+a*s,q=this.d,p=B.b.h(c)
q.$flags&2&&A.b(q)
t=q.length
if(!(r>=0&&r<t))return A.a(q,r)
q[r]=p
if(s>2){s=r+1
p=B.b.h(d)
if(!(s<t))return A.a(q,s)
q[s]=p
p=r+2
s=B.b.h(e)
if(!(p<t))return A.a(q,p)
q[p]=s}},
aE(a,b,c,d,e,f){var t,s,r=this.c,q=b*this.a*r+a*r,p=this.d,o=B.b.h(c)
p.$flags&2&&A.b(p)
t=p.length
if(!(q>=0&&q<t))return A.a(p,q)
p[q]=o
if(r===2){r=q+1
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}else if(r>2){o=q+1
s=B.b.h(d)
if(!(o<t))return A.a(p,o)
p[o]=s
s=q+2
o=B.b.h(e)
if(!(s<t))return A.a(p,s)
p[s]=o
if(r>3){r=q+3
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}}},
B(a){return"ImageDataUint16("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){},
gT(){return this.e}}
A.cj.prototype={
iv(a,b,c){var t=Math.max(this.e*b,1)
t=new Uint8Array(t)
this.d!==$&&A.w()
this.d=t},
aV(a){var t,s=this,r=s.d
if(a){r===$&&A.c()
r=new Uint8Array(r.length)}else{r===$&&A.c()
r=new Uint8Array(A.v(r))}t=s.f
t=t==null?null:t.L()
return new A.cj(r,s.e,t,s.a,s.b,s.c)},
gE(){return B.w},
gaU(){return 2},
gu(a){var t=this.d
t===$&&A.c()
return B.e.gu(t)},
gI(a){return A.eU(this)},
gl(a){var t=this.d
t===$&&A.c()
return t.byteLength},
gC(){var t=this.f
t=t==null?null:t.gC()
return t==null?3:t},
aB(a,b,c,d){var t,s,r,q
if(d==null){t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=new A.bp(3,0)
q.bh(0,t)
q.bh(1,s)
q.bh(2,r)
t=q}else{t=new A.bp(4,0)
t.ab(B.b.h(a),B.b.h(b),B.b.h(c),B.b.h(d))}return t},
K(a,b,c){if(c==null||!(c instanceof A.bW)||c.f!==this)c=A.eU(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t,s=this
if(s.c<1)return
t=s.r;(t==null?s.r=A.eU(s):t).a_(a,b)
s.r.af(0,c)},
aS(a,b,c,d,e){var t,s=this
if(s.c<1)return
t=s.r;(t==null?s.r=A.eU(s):t).a_(a,b)
s.r.ar(c,d,e)},
aE(a,b,c,d,e,f){var t,s=this
if(s.c<1)return
t=s.r;(t==null?s.r=A.eU(s):t).a_(a,b)
s.r.ab(c,d,e,f)},
B(a){return"ImageDataUint2("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){},
gak(){return this.e},
gT(){return this.f}}
A.d5.prototype={
aV(a){var t=this,s=t.d
if(a)s=new Uint32Array(s.length)
else s=new Uint32Array(A.v(s))
return new A.d5(s,t.a,t.b,t.c)},
gE(){return B.D},
gu(a){return B.n.gu(this.d)},
gak(){return this.a*this.c*4},
gaU(){return 32},
gI(a){return A.jN(this)},
gl(a){return this.d.byteLength},
aB(a,b,c,d){var t,s,r,q,p,o
if(d==null){t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=new Uint32Array(3)
p=new A.bq(q)
q[0]=t
q[1]=s
q[2]=r
t=p}else{t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=B.b.h(d)
p=new Uint32Array(4)
o=new A.bq(p)
p[0]=t
p[1]=s
p[2]=r
p[3]=q
t=o}return t},
K(a,b,c){if(c==null||!(c instanceof A.bX)||c.d!==this)c=A.jN(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t,s=this.c,r=b*this.a*s+a*s
s=this.d
t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t},
aS(a,b,c,d,e){var t,s=this.c,r=b*this.a*s+a*s,q=this.d,p=B.b.h(c)
q.$flags&2&&A.b(q)
t=q.length
if(!(r>=0&&r<t))return A.a(q,r)
q[r]=p
if(s>2){s=r+1
p=B.b.h(d)
if(!(s<t))return A.a(q,s)
q[s]=p
p=r+2
s=B.b.h(e)
if(!(p<t))return A.a(q,p)
q[p]=s}},
aE(a,b,c,d,e,f){var t,s,r=this.c,q=b*this.a*r+a*r,p=this.d,o=B.b.h(c)
p.$flags&2&&A.b(p)
t=p.length
if(!(q>=0&&q<t))return A.a(p,q)
p[q]=o
if(r===2){r=q+1
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}else if(r>2){o=q+1
s=B.b.h(d)
if(!(o<t))return A.a(p,o)
p[o]=s
s=q+2
o=B.b.h(e)
if(!(s<t))return A.a(p,s)
p[s]=o
if(r>3){r=q+3
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}}},
B(a){return"ImageDataUint32("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){}}
A.ck.prototype={
iw(a,b,c){var t=Math.max(this.e*b,1)
t=new Uint8Array(t)
this.d!==$&&A.w()
this.d=t},
aV(a){var t,s=this,r=s.d
if(a){r===$&&A.c()
r=new Uint8Array(r.length)}else{r===$&&A.c()
r=new Uint8Array(A.v(r))}t=s.f
t=t==null?null:t.L()
return new A.ck(r,s.e,t,s.a,s.b,s.c)},
gE(){return B.z},
gu(a){var t=this.d
t===$&&A.c()
return B.e.gu(t)},
gI(a){return A.eV(this)},
gl(a){var t=this.d
t===$&&A.c()
return t.byteLength},
gC(){var t=this.f
t=t==null?null:t.gC()
return t==null?15:t},
gaU(){return 4},
aB(a,b,c,d){var t,s,r,q,p
if(d==null){t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=new A.br(3,new Uint8Array(2))
q.bj(0,t)
q.bj(1,s)
q.bj(2,r)
t=q}else{t=B.b.h(a)
s=B.b.h(b)
r=B.b.h(c)
q=B.b.h(d)
p=new A.br(4,new Uint8Array(2))
p.ab(t,s,r,q)
t=p}return t},
K(a,b,c){if(c==null||!(c instanceof A.bY)||c.e!==this)c=A.eV(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t,s=this
if(s.c<1)return
t=s.r;(t==null?s.r=A.eV(s):t).a_(a,b)
s.r.ag(0,c)},
aS(a,b,c,d,e){var t,s=this
if(s.c<1)return
t=s.r;(t==null?s.r=A.eV(s):t).a_(a,b)
s.r.ar(c,d,e)},
aE(a,b,c,d,e,f){var t,s=this
if(s.c<1)return
t=s.r;(t==null?s.r=A.eV(s):t).a_(a,b)
s.r.ab(c,d,e,f)},
B(a){return"ImageDataUint4("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){},
gak(){return this.e},
gT(){return this.f}}
A.cl.prototype={
aV(a){var t,s=this,r=s.d
if(a)r=new Uint8Array(r.length)
else r=new Uint8Array(A.v(r))
t=s.e
t=t==null?null:t.L()
return new A.cl(r,t,s.a,s.b,s.c)},
gE(){return B.h},
gu(a){return B.e.gu(this.d)},
gak(){return this.a*this.c},
gaU(){return 8},
gI(a){return A.iD(this)},
gl(a){return this.d.byteLength},
gC(){var t=this.e
t=t==null?null:t.gC()
return t==null?255:t},
aB(a,b,c,d){return d==null?A.jc(B.b.h(B.b.G(a,0,255)),B.b.h(B.b.G(b,0,255)),B.b.h(B.b.G(c,0,255))):A.lt(B.b.h(B.b.G(a,0,255)),B.b.h(B.b.G(b,0,255)),B.b.h(B.b.G(c,0,255)),B.b.h(B.b.G(d,0,255)))},
K(a,b,c){if(c==null||!(c instanceof A.bZ)||c.d!==this)c=A.iD(this)
c.a_(a,b)
return c},
aC(a,b){return this.K(a,b,null)},
aR(a,b,c){var t,s=this.c,r=b*(this.a*s)+a*s
s=this.d
t=B.b.h(c)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t},
aS(a,b,c,d,e){var t,s=this.c,r=b*(this.a*s)+a*s,q=this.d,p=B.b.h(c)
q.$flags&2&&A.b(q)
t=q.length
if(!(r>=0&&r<t))return A.a(q,r)
q[r]=p
if(s>2){s=r+1
p=B.b.h(d)
if(!(s<t))return A.a(q,s)
q[s]=p
p=r+2
s=B.b.h(e)
if(!(p<t))return A.a(q,p)
q[p]=s}},
aE(a,b,c,d,e,f){var t,s,r=this.c,q=b*(this.a*r)+a*r,p=this.d,o=B.b.h(c)
p.$flags&2&&A.b(p)
t=p.length
if(!(q>=0&&q<t))return A.a(p,q)
p[q]=o
if(r===2){r=q+1
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}else if(r>2){o=q+1
s=B.b.h(d)
if(!(o<t))return A.a(p,o)
p[o]=s
s=q+2
o=B.b.h(e)
if(!(s<t))return A.a(p,s)
p[s]=o
if(r>3){r=q+3
o=B.b.h(f)
if(!(r<t))return A.a(p,r)
p[r]=o}}},
B(a){return"ImageDataUint8("+this.a+", "+this.b+", "+this.c+")"},
aK(a,b){var t,s,r,q,p,o,n,m,l,k,j,i=this,h=b==null?null:b.aw(B.h),g=i.c
if(g===1){t=h==null?0:B.a.G(A.o(h.gm()),0,255)
g=i.d
B.e.ao(g,0,g.length,t)}else if(g===2){g=h==null
t=g?0:B.a.G(A.o(h.gm()),0,255)
s=g?0:B.a.G(A.o(h.gn()),0,255)
r=J.j6(B.e.gu(i.d),0,null)
B.N.ao(r,0,r.length,(s<<8|t)>>>0)}else if(g===4){g=h==null
t=g?0:B.a.G(A.o(h.gm()),0,255)
q=g?0:B.a.G(A.o(h.gq()),0,255)
p=g?0:B.a.G(A.o(h.gt()),0,255)
s=g?0:B.a.G(A.o(h.gn()),0,255)
o=J.ea(B.e.gu(i.d),0,null)
B.n.ao(o,0,o.length,(s<<24|p<<16|q<<8|t)>>>0)}else{g=h==null
t=g?0:B.a.G(A.o(h.gm()),0,255)
q=g?0:B.a.G(A.o(h.gq()),0,255)
p=g?0:B.a.G(A.o(h.gt()),0,255)
for(n=A.iD(i),g=n.d,m=g.c>0,g=g.d,l=g.$flags|0;n.H();){if(m){k=n.c
j=B.b.h(B.a.G(t,0,255))
l&2&&A.b(g)
if(!(k>=0&&k<g.length))return A.a(g,k)
g[k]=j}n.sq(q)
n.st(p)}}},
gT(){return this.e}}
A.d9.prototype={
ad(){return"Interpolation."+this.b}}
A.au.prototype={}
A.du.prototype={
L(){return new A.du(new Uint16Array(A.v(this.c)),this.a,this.b)},
gE(){return B.A},
gC(){return 1},
ba(a,b,c,d){var t,s,r,q,p=this.b
a*=p
t=this.c
s=A.C(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=A.C(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){p=a+2
s=A.C(d)
if(!(p<r))return A.a(t,p)
t[p]=s}}},
b1(a,b,c,d,e){var t,s,r,q,p=this.b
a*=p
t=this.c
s=A.C(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=A.C(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){s=a+2
q=A.C(d)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>3){p=a+3
s=A.C(e)
if(!(p<r))return A.a(t,p)
t[p]=s}}}},
aN(a,b){var t,s=this.b
if(b<s){t=this.c
s=a*s+b
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=$.P
t=t!=null?t:A.T()
if(!(s<t.length))return A.a(t,s)
s=t[s]}else s=0
return s},
b9(a){var t,s
a*=this.b
t=this.c
if(!(a>=0&&a<t.length))return A.a(t,a)
t=t[a]
s=$.P
s=s!=null?s:A.T()
if(!(t<s.length))return A.a(s,t)
return s[t]},
b8(a){var t,s=this.b
if(s<2)return 0
t=this.c
s=a*s+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=$.P
t=t!=null?t:A.T()
if(!(s<t.length))return A.a(t,s)
return t[s]},
b7(a){var t,s=this.b
if(s<3)return 0
t=this.c
s=a*s+2
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=$.P
t=t!=null?t:A.T()
if(!(s<t.length))return A.a(t,s)
return t[s]},
b6(a){var t,s=this.b
if(s<4)return 0
t=this.c
s=a*s+3
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=$.P
t=t!=null?t:A.T()
if(!(s<t.length))return A.a(t,s)
return t[s]}}
A.dv.prototype={
L(){return new A.dv(new Float32Array(A.v(this.c)),this.a,this.b)},
gE(){return B.x},
gC(){return 1},
ba(a,b,c,d){var t,s,r,q=this.b
a*=q
t=this.c
t.$flags&2&&A.b(t)
s=t.length
if(!(a>=0&&a<s))return A.a(t,a)
t[a]=b
if(q>1){r=a+1
if(!(r<s))return A.a(t,r)
t[r]=c
if(q>2){q=a+2
if(!(q<s))return A.a(t,q)
t[q]=d}}},
b1(a,b,c,d,e){var t,s,r,q=this.b
a*=q
t=this.c
t.$flags&2&&A.b(t)
s=t.length
if(!(a>=0&&a<s))return A.a(t,a)
t[a]=b
if(q>1){r=a+1
if(!(r<s))return A.a(t,r)
t[r]=c
if(q>2){r=a+2
if(!(r<s))return A.a(t,r)
t[r]=d
if(q>3){q=a+3
if(!(q<s))return A.a(t,q)
t[q]=e}}}},
aN(a,b){var t,s=this.b
if(b<s){t=this.c
s=a*s+b
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]}else s=0
return s},
b9(a){var t
a*=this.b
t=this.c
if(!(a>=0&&a<t.length))return A.a(t,a)
return t[a]},
b8(a){var t,s=this.b
if(s<2)return 0
t=this.c
s=a*s+1
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b7(a){var t,s=this.b
if(s<3)return 0
t=this.c
s=a*s+2
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b6(a){var t,s=this.b
if(s<4)return 0
t=this.c
s=a*s+3
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]}}
A.dw.prototype={
L(){return new A.dw(new Float64Array(A.v(this.c)),this.a,this.b)},
gE(){return B.y},
gC(){return 1},
ba(a,b,c,d){var t,s,r,q=this.b
a*=q
t=this.c
t.$flags&2&&A.b(t)
s=t.length
if(!(a>=0&&a<s))return A.a(t,a)
t[a]=b
if(q>1){r=a+1
if(!(r<s))return A.a(t,r)
t[r]=c
if(q>2){q=a+2
if(!(q<s))return A.a(t,q)
t[q]=d}}},
b1(a,b,c,d,e){var t,s,r,q=this.b
a*=q
t=this.c
t.$flags&2&&A.b(t)
s=t.length
if(!(a>=0&&a<s))return A.a(t,a)
t[a]=b
if(q>1){r=a+1
if(!(r<s))return A.a(t,r)
t[r]=c
if(q>2){r=a+2
if(!(r<s))return A.a(t,r)
t[r]=d
if(q>3){q=a+3
if(!(q<s))return A.a(t,q)
t[q]=e}}}},
aN(a,b){var t,s=this.b
if(b<s){t=this.c
s=a*s+b
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]}else s=0
return s},
b9(a){var t
a*=this.b
t=this.c
if(!(a>=0&&a<t.length))return A.a(t,a)
return t[a]},
b8(a){var t,s=this.b
if(s<2)return 0
t=this.c
s=a*s+1
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b7(a){var t,s=this.b
if(s<3)return 0
t=this.c
s=a*s+2
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b6(a){var t,s=this.b
if(s<4)return 0
t=this.c
s=a*s+3
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]}}
A.dx.prototype={
L(){return new A.dx(new Int16Array(A.v(this.c)),this.a,this.b)},
gE(){return B.F},
gC(){return 32767},
ba(a,b,c,d){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){p=a+2
s=B.b.h(d)
if(!(p<r))return A.a(t,p)
t[p]=s}}},
b1(a,b,c,d,e){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){s=a+2
q=B.b.h(d)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>3){p=a+3
s=B.b.h(e)
if(!(p<r))return A.a(t,p)
t[p]=s}}}},
aN(a,b){var t,s=this.b
if(b<s){t=this.c
s=a*s+b
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]}else s=0
return s},
b9(a){var t
a*=this.b
t=this.c
if(!(a>=0&&a<t.length))return A.a(t,a)
return t[a]},
b8(a){var t,s=this.b
if(s<2)return 0
t=this.c
s=a*s+1
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b7(a){var t,s=this.b
if(s<3)return 0
t=this.c
s=a*s+2
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b6(a){var t,s=this.b
if(s<4)return 0
t=this.c
s=a*s+3
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]}}
A.dy.prototype={
L(){return new A.dy(new Int32Array(A.v(this.c)),this.a,this.b)},
gE(){return B.G},
gC(){return 2147483647},
ba(a,b,c,d){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){p=a+2
s=B.b.h(d)
if(!(p<r))return A.a(t,p)
t[p]=s}}},
b1(a,b,c,d,e){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){s=a+2
q=B.b.h(d)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>3){p=a+3
s=B.b.h(e)
if(!(p<r))return A.a(t,p)
t[p]=s}}}},
aN(a,b){var t,s=this.b
if(b<s){t=this.c
s=a*s+b
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]}else s=0
return s},
b9(a){var t
a*=this.b
t=this.c
if(!(a>=0&&a<t.length))return A.a(t,a)
return t[a]},
b8(a){var t,s=this.b
if(s<2)return 0
t=this.c
s=a*s+1
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b7(a){var t,s=this.b
if(s<3)return 0
t=this.c
s=a*s+2
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b6(a){var t,s=this.b
if(s<4)return 0
t=this.c
s=a*s+3
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]}}
A.dz.prototype={
L(){return new A.dz(new Int8Array(A.v(this.c)),this.a,this.b)},
gE(){return B.E},
gC(){return 127},
ba(a,b,c,d){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){p=a+2
s=B.b.h(d)
if(!(p<r))return A.a(t,p)
t[p]=s}}},
b1(a,b,c,d,e){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){s=a+2
q=B.b.h(d)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>3){p=a+3
s=B.b.h(e)
if(!(p<r))return A.a(t,p)
t[p]=s}}}},
aN(a,b){var t,s=this.b
if(b<s){t=this.c
s=a*s+b
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]}else s=0
return s},
b9(a){var t
a*=this.b
t=this.c
if(!(a>=0&&a<t.length))return A.a(t,a)
return t[a]},
b8(a){var t,s=this.b
if(s<2)return 0
t=this.c
s=a*s+1
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b7(a){var t,s=this.b
if(s<3)return 0
t=this.c
s=a*s+2
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b6(a){var t,s=this.b
if(s<4)return 0
t=this.c
s=a*s+3
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]}}
A.dA.prototype={
L(){return new A.dA(new Uint16Array(A.v(this.c)),this.a,this.b)},
gE(){return B.k},
gC(){return 65535},
ba(a,b,c,d){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){p=a+2
s=B.b.h(d)
if(!(p<r))return A.a(t,p)
t[p]=s}}},
b1(a,b,c,d,e){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){s=a+2
q=B.b.h(d)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>3){p=a+3
s=B.b.h(e)
if(!(p<r))return A.a(t,p)
t[p]=s}}}},
aN(a,b){var t,s=this.b
if(b<s){t=this.c
s=a*s+b
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]}else s=0
return s},
b9(a){var t
a*=this.b
t=this.c
if(!(a>=0&&a<t.length))return A.a(t,a)
return t[a]},
b8(a){var t,s=this.b
if(s<2)return 0
t=this.c
s=a*s+1
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b7(a){var t,s=this.b
if(s<3)return 0
t=this.c
s=a*s+2
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b6(a){var t,s=this.b
if(s<4)return 0
t=this.c
s=a*s+3
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]}}
A.dB.prototype={
L(){return new A.dB(new Uint32Array(A.v(this.c)),this.a,this.b)},
gE(){return B.D},
gC(){return 4294967295},
ba(a,b,c,d){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){p=a+2
s=B.b.h(d)
if(!(p<r))return A.a(t,p)
t[p]=s}}},
b1(a,b,c,d,e){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){s=a+2
q=B.b.h(d)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>3){p=a+3
s=B.b.h(e)
if(!(p<r))return A.a(t,p)
t[p]=s}}}},
aN(a,b){var t,s=this.b
if(b<s){t=this.c
s=a*s+b
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]}else s=0
return s},
b9(a){var t
a*=this.b
t=this.c
if(!(a>=0&&a<t.length))return A.a(t,a)
return t[a]},
b8(a){var t,s=this.b
if(s<2)return 0
t=this.c
s=a*s+1
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b7(a){var t,s=this.b
if(s<3)return 0
t=this.c
s=a*s+2
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
b6(a){var t,s=this.b
if(s<4)return 0
t=this.c
s=a*s+3
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]}}
A.b9.prototype={
L(){return A.m7(this)},
gE(){return B.h},
gC(){return 255},
ba(a,b,c,d){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){p=a+2
s=B.b.h(d)
if(!(p<r))return A.a(t,p)
t[p]=s}}},
b1(a,b,c,d,e){var t,s,r,q,p=this.b
a*=p
t=this.c
s=B.b.h(b)
t.$flags&2&&A.b(t)
r=t.length
if(!(a>=0&&a<r))return A.a(t,a)
t[a]=s
if(p>1){s=a+1
q=B.b.h(c)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>2){s=a+2
q=B.b.h(d)
if(!(s<r))return A.a(t,s)
t[s]=q
if(p>3){p=a+3
s=B.b.h(e)
if(!(p<r))return A.a(t,p)
t[p]=s}}}},
aN(a,b){var t,s=this.b
if(b<s){t=this.c
s=a*s+b
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]}else s=0
return s},
b9(a){var t,s
a*=this.b
t=this.c
s=t.length
if(a>=s)return 0
if(!(a>=0))return A.a(t,a)
return t[a]},
b8(a){var t,s,r=this.b
if(r<2)return 0
a*=r
r=this.c
t=r.length
if(a>=t)return 0
s=a+1
if(!(s>=0&&s<t))return A.a(r,s)
return r[s]},
b7(a){var t,s,r=this.b
if(r<3)return 0
a*=r
r=this.c
t=r.length
if(a>=t)return 0
s=a+2
if(!(s>=0&&s<t))return A.a(r,s)
return r[s]},
b6(a){var t,s,r=this.b
if(r<4)return 255
a*=r
r=this.c
t=r.length
if(a>=t)return 0
s=a+3
if(!(s>=0&&s<t))return A.a(r,s)
return r[s]}}
A.bO.prototype={
L(){var t=this
return new A.bO(t.a,t.b,t.c,t.d)},
gE(){return B.A},
gl(a){return this.d.c},
gT(){return null},
gC(){return 1},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r=this
r.a=a
r.b=b
t=r.d
s=t.c
r.c=b*t.a*s+a*s},
gV(){return this},
H(){var t,s=this,r=s.d
if(++s.a===r.a){s.a=0
if(++s.b===r.b)return!1}t=s.c+r.c
s.c=t
return t<r.d.length},
k(a,b){var t,s=this.d
if(b<s.c){s=s.d
t=this.c+b
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=$.P
s=s!=null?s:A.T()
if(!(t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
i(a,b,c){var t,s,r=this.d
if(b<r.c){r=r.d
t=this.c+b
s=A.C(c)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gJ(){return this.gm()},
sJ(a){this.sm(a)},
gm(){var t,s=this.d
if(s.c>0){s=s.d
t=this.c
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=$.P
s=s!=null?s:A.T()
if(!(t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
sm(a){var t,s,r=this.d
if(r.c>0){r=r.d
t=this.c
s=A.C(a)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gq(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=$.P
t=t!=null?t:A.T()
if(!(s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>1){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=$.P
t=t!=null?t:A.T()
if(!(s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
sq(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=A.C(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>1){s=s.d
r=this.c+1
t=A.C(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gt(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=$.P
t=t!=null?t:A.T()
if(!(s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>2){t=t.d
s=this.c+2
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=$.P
t=t!=null?t:A.T()
if(!(s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
st(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=A.C(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>2){s=s.d
r=this.c+2
t=A.C(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gn(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=$.P
t=t!=null?t:A.T()
if(!(s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>3){t=t.d
s=this.c+3
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=$.P
t=t!=null?t:A.T()
if(!(s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=1
return t},
sn(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c+1
t=A.C(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>3){s=s.d
r=this.c+3
t=A.C(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gY(){return this.gm()/1},
sY(a){this.sm(a)},
gZ(){return this.gq()/1},
sZ(a){this.sq(a)},
ga2(){return this.gt()/1},
sa2(a){this.st(a)},
gS(){return this.gn()/1},
sS(a){this.sn(a)},
ga8(){return this.d.c===2?this.gm():A.R(this)},
aD(a){var t=this
if(t.d.c>0){t.sm(a.gm())
t.sq(a.gq())
t.st(a.gt())
t.sn(a.gn())}},
ar(a,b,c){var t,s,r,q=this,p=q.d,o=p.c
if(o>0){p=p.d
t=q.c
s=A.C(a)
p.$flags&2&&A.b(p)
r=p.length
if(!(t>=0&&t<r))return A.a(p,t)
p[t]=s
if(o>2){o=q.c+1
t=A.C(b)
if(!(o>=0&&o<r))return A.a(p,o)
p[o]=t
t=q.c+2
o=A.C(c)
if(!(t>=0&&t<r))return A.a(p,t)
p[t]=o}}},
ab(a,b,c,d){var t,s,r,q=this,p=q.d,o=p.c
if(o>0){p=p.d
t=q.c
s=A.C(a)
p.$flags&2&&A.b(p)
r=p.length
if(!(t>=0&&t<r))return A.a(p,t)
p[t]=s
if(o===2){o=q.c+1
t=A.C(d)
if(!(o>=0&&o<r))return A.a(p,o)
p[o]=t}else if(o>2){t=q.c+1
s=A.C(b)
if(!(t>=0&&t<r))return A.a(p,t)
p[t]=s
s=q.c+2
t=A.C(c)
if(!(s>=0&&s<r))return A.a(p,s)
p[s]=t
if(o>3){o=q.c+3
t=A.C(d)
if(!(o>=0&&o<r))return A.a(p,o)
p[o]=t}}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q,p,o=this
if(b==null)return!1
if(b instanceof A.bO){t=A.p(o,A.k(o).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){t=J.Z(b)
s=o.d
r=s.c
if(t.gl(b)!==r)return!1
s=s.d
q=o.c
p=s.length
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,0))return!1
if(r>1){q=o.c+1
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,1))return!1
if(r>2){q=o.c+2
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,2))return!1
if(r>3){r=o.c+3
if(!(r>=0&&r<p))return A.a(s,r)
if(s[r]!==t.k(b,3))return!1}}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.d}}
A.bP.prototype={
L(){var t=this
return new A.bP(t.a,t.b,t.c,t.d)},
gl(a){return this.d.c},
gT(){return null},
gC(){return 1},
gE(){return B.x},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r=this
r.a=a
r.b=b
t=r.d
s=t.c
r.c=b*t.a*s+a*s},
gV(){return this},
H(){var t,s=this,r=s.d
if(++s.a===r.a){s.a=0
if(++s.b===r.b)return!1}t=s.c+r.c
s.c=t
return t<r.d.length},
k(a,b){var t,s=this.d
if(b<s.c){s=s.d
t=this.c+b
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
i(a,b,c){var t,s=this.d
if(b<s.c){s=s.d
t=this.c+b
s.$flags&2&&A.b(s)
if(!(t>=0&&t<s.length))return A.a(s,t)
s[t]=c}},
gJ(){return this.gm()},
sJ(a){this.sm(a)},
gm(){var t,s=this.d
if(s.c>0){s=s.d
t=this.c
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
sm(a){var t,s=this.d
if(s.c>0){s=s.d
t=this.c
s.$flags&2&&A.b(s)
if(!(t>=0&&t<s.length))return A.a(s,t)
s[t]=a}},
gq(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>1){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
sq(a){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}else if(s>1){t=t.d
s=this.c+1
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}},
gt(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>2){t=t.d
s=this.c+2
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
st(a){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}else if(s>2){t=t.d
s=this.c+2
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}},
gn(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>3){t=t.d
s=this.c+3
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=1
return t},
sn(a){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c+1
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}else if(s>3){t=t.d
s=this.c+3
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}},
gY(){return this.gm()/1},
sY(a){this.sm(a)},
gZ(){return this.gq()/1},
sZ(a){this.sq(a)},
ga2(){return this.gt()/1},
sa2(a){this.st(a)},
gS(){return this.gn()/1},
sS(a){this.sn(a)},
ga8(){return this.d.c===2?this.gm():A.R(this)},
aD(a){var t=this
t.sm(a.gm())
t.sq(a.gq())
t.st(a.gt())
t.sn(a.gn())},
ar(a,b,c){var t,s=this.d,r=s.d,q=this.c
r.$flags&2&&A.b(r)
t=r.length
if(!(q>=0&&q<t))return A.a(r,q)
r[q]=a
if(s.c>2){s=q+1
if(!(s<t))return A.a(r,s)
r[s]=b
q+=2
if(!(q<t))return A.a(r,q)
r[q]=c}},
ab(a,b,c,d){var t,s,r=this.d,q=r.d,p=this.c
q.$flags&2&&A.b(q)
t=q.length
if(!(p>=0&&p<t))return A.a(q,p)
q[p]=a
r=r.c
if(r===2){r=p+1
if(!(r<t))return A.a(q,r)
q[r]=d}else if(r>2){s=p+1
if(!(s<t))return A.a(q,s)
q[s]=b
s=p+2
if(!(s<t))return A.a(q,s)
q[s]=c
if(r>3){r=p+3
if(!(r<t))return A.a(q,r)
q[r]=d}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q,p,o=this
if(b==null)return!1
if(b instanceof A.bP){t=A.p(o,A.k(o).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){t=J.Z(b)
s=o.d
r=s.c
if(t.gl(b)!==r)return!1
s=s.d
q=o.c
p=s.length
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,0))return!1
if(r>1){q=o.c+1
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,1))return!1
if(r>2){q=o.c+2
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,2))return!1
if(r>3){r=o.c+3
if(!(r>=0&&r<p))return A.a(s,r)
if(s[r]!==t.k(b,3))return!1}}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.d}}
A.bQ.prototype={
L(){var t=this
return new A.bQ(t.a,t.b,t.c,t.d)},
gl(a){return this.d.c},
gT(){return null},
gC(){return 1},
gE(){return B.y},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r=this
r.a=a
r.b=b
t=r.d
s=t.c
r.c=b*t.a*s+a*s},
gV(){return this},
H(){var t,s=this,r=s.d
if(++s.a===r.a){s.a=0
if(++s.b===r.b)return!1}t=s.c+r.c
s.c=t
return t<r.d.length},
k(a,b){var t,s=this.d
if(b<s.c){s=s.d
t=this.c+b
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
i(a,b,c){var t,s=this.d
if(b<s.c){s=s.d
t=this.c+b
s.$flags&2&&A.b(s)
if(!(t>=0&&t<s.length))return A.a(s,t)
s[t]=c}},
gJ(){return this.gm()},
sJ(a){this.sm(a)},
gm(){var t,s=this.d
if(s.c>0){s=s.d
t=this.c
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
sm(a){var t,s=this.d
if(s.c>0){s=s.d
t=this.c
s.$flags&2&&A.b(s)
if(!(t>=0&&t<s.length))return A.a(s,t)
s[t]=a}},
gq(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>1){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
sq(a){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}else if(s>1){t=t.d
s=this.c+1
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}},
gt(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>2){t=t.d
s=this.c+2
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
st(a){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}else if(s>2){t=t.d
s=this.c+2
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}},
gn(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>3){t=t.d
s=this.c+3
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=1
return t},
sn(a){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c+1
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}else if(s>3){t=t.d
s=this.c+3
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=a}},
gY(){return this.gm()/1},
sY(a){this.sm(a)},
gZ(){return this.gq()/1},
sZ(a){this.sq(a)},
ga2(){return this.gt()/1},
sa2(a){this.st(a)},
gS(){return this.gn()/1},
sS(a){this.sn(a)},
ga8(){return this.d.c===2?this.gm():A.R(this)},
aD(a){var t=this
t.sm(a.gm())
t.sq(a.gq())
t.st(a.gt())
t.sn(a.gn())},
ar(a,b,c){var t,s=this.d,r=s.d,q=this.c
r.$flags&2&&A.b(r)
t=r.length
if(!(q>=0&&q<t))return A.a(r,q)
r[q]=a
if(s.c>2){s=q+1
if(!(s<t))return A.a(r,s)
r[s]=b
q+=2
if(!(q<t))return A.a(r,q)
r[q]=c}},
ab(a,b,c,d){var t,s,r=this.d,q=r.d,p=this.c
q.$flags&2&&A.b(q)
t=q.length
if(!(p>=0&&p<t))return A.a(q,p)
q[p]=a
r=r.c
if(r===2){r=p+1
if(!(r<t))return A.a(q,r)
q[r]=d}else if(r>2){s=p+1
if(!(s<t))return A.a(q,s)
q[s]=b
s=p+2
if(!(s<t))return A.a(q,s)
q[s]=c
if(r>3){r=p+3
if(!(r<t))return A.a(q,r)
q[r]=d}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q,p,o=this
if(b==null)return!1
if(b instanceof A.bQ){t=A.p(o,A.k(o).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){t=J.Z(b)
s=o.d
r=s.c
if(t.gl(b)!==r)return!1
s=s.d
q=o.c
p=s.length
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,0))return!1
if(r>1){q=o.c+1
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,1))return!1
if(r>2){q=o.c+2
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,2))return!1
if(r>3){r=o.c+3
if(!(r>=0&&r<p))return A.a(s,r)
if(s[r]!==t.k(b,3))return!1}}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.d}}
A.bR.prototype={
L(){var t=this
return new A.bR(t.a,t.b,t.c,t.d)},
gl(a){return this.d.c},
gT(){return null},
gC(){return 32767},
gE(){return B.F},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r=this
r.a=a
r.b=b
t=r.d
s=t.c
r.c=b*t.a*s+a*s},
gV(){return this},
H(){var t,s=this,r=s.d
if(++s.a===r.a){s.a=0
if(++s.b===r.b)return!1}t=s.c+r.c
s.c=t
return t<r.d.length},
k(a,b){var t,s=this.d
if(b<s.c){s=s.d
t=this.c+b
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
i(a,b,c){var t,s,r=this.d
if(b<r.c){r=r.d
t=this.c+b
s=B.b.h(c)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gJ(){return this.gm()},
sJ(a){this.sm(a)},
gm(){var t,s=this.d
if(s.c>0){s=s.d
t=this.c
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
sm(a){var t,s,r=this.d
if(r.c>0){r=r.d
t=this.c
s=B.b.h(a)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gq(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>1){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
sq(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>1){s=s.d
r=this.c+1
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gt(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>2){t=t.d
s=this.c+2
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
st(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>2){s=s.d
r=this.c+2
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gn(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>3){t=t.d
s=this.c+3
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=32767
return t},
sn(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c+1
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>3){s=s.d
r=this.c+3
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gY(){return this.gm()/32767},
sY(a){this.sm(a*32767)},
gZ(){return this.gq()/32767},
sZ(a){this.sq(a*32767)},
ga2(){return this.gt()/32767},
sa2(a){this.st(a*32767)},
gS(){return this.gn()/32767},
sS(a){this.sn(a*32767)},
ga8(){return this.d.c===2?this.gm():A.R(this)},
aD(a){var t=this
t.sm(a.gm())
t.sq(a.gq())
t.st(a.gt())
t.sn(a.gn())},
ar(a,b,c){var t,s,r,q=this.d,p=q.c
if(p>0){q=q.d
t=this.c
s=B.a.h(a)
q.$flags&2&&A.b(q)
r=q.length
if(!(t>=0&&t<r))return A.a(q,t)
q[t]=s
if(p>2){p=t+1
s=B.a.h(b)
if(!(p<r))return A.a(q,p)
q[p]=s
t+=2
s=B.a.h(c)
if(!(t<r))return A.a(q,t)
q[t]=s}}},
ab(a,b,c,d){var t,s,r,q,p=this.d,o=p.c
if(o>0){p=p.d
t=this.c
s=B.b.h(a)
p.$flags&2&&A.b(p)
r=p.length
if(!(t>=0&&t<r))return A.a(p,t)
p[t]=s
if(o===2){o=t+1
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}else if(o>2){s=t+1
q=B.b.h(b)
if(!(s<r))return A.a(p,s)
p[s]=q
q=t+2
s=B.b.h(c)
if(!(q<r))return A.a(p,q)
p[q]=s
if(o>3){o=t+3
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q,p,o=this
if(b==null)return!1
if(b instanceof A.bR){t=A.p(o,A.k(o).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){t=J.Z(b)
s=o.d
r=s.c
if(t.gl(b)!==r)return!1
s=s.d
q=o.c
p=s.length
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,0))return!1
if(r>1){q=o.c+1
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,1))return!1
if(r>2){q=o.c+2
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,2))return!1
if(r>3){r=o.c+3
if(!(r>=0&&r<p))return A.a(s,r)
if(s[r]!==t.k(b,3))return!1}}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.d}}
A.bS.prototype={
L(){var t=this
return new A.bS(t.a,t.b,t.c,t.d)},
gl(a){return this.d.c},
gT(){return null},
gC(){return 2147483647},
gE(){return B.G},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r=this
r.a=a
r.b=b
t=r.d
s=t.c
r.c=b*t.a*s+a*s},
gV(){return this},
H(){var t,s=this,r=s.d
if(++s.a===r.a){s.a=0
if(++s.b===r.b)return!1}t=s.c+r.c
s.c=t
return t<r.d.length},
k(a,b){var t,s=this.d
if(b<s.c){s=s.d
t=this.c+b
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
i(a,b,c){var t,s,r=this.d
if(b<r.c){r=r.d
t=this.c+b
s=B.b.h(c)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gJ(){return this.gm()},
sJ(a){this.sm(a)},
gm(){var t,s=this.d
if(s.c>0){s=s.d
t=this.c
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
sm(a){var t,s,r=this.d
if(r.c>0){r=r.d
t=this.c
s=B.b.h(a)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gq(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>1){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
sq(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>1){s=s.d
r=this.c+1
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gt(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>2){t=t.d
s=this.c+2
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
st(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>2){s=s.d
r=this.c+2
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gn(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>3){t=t.d
s=this.c+3
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=2147483647
return t},
sn(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c+1
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>3){s=s.d
r=this.c+3
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gY(){return this.gm()/2147483647},
sY(a){this.sm(a*2147483647)},
gZ(){return this.gq()/2147483647},
sZ(a){this.sq(a*2147483647)},
ga2(){return this.gt()/2147483647},
sa2(a){this.st(a*2147483647)},
gS(){return this.gn()/2147483647},
sS(a){this.sn(a*2147483647)},
ga8(){return this.d.c===2?this.gm():A.R(this)},
aD(a){var t=this
t.sm(a.gm())
t.sq(a.gq())
t.st(a.gt())
t.sn(a.gn())},
ar(a,b,c){var t,s,r,q=this.d,p=q.c
if(p>0){q=q.d
t=this.c
s=B.a.h(a)
q.$flags&2&&A.b(q)
r=q.length
if(!(t>=0&&t<r))return A.a(q,t)
q[t]=s
if(p>2){p=t+1
s=B.a.h(b)
if(!(p<r))return A.a(q,p)
q[p]=s
t+=2
s=B.a.h(c)
if(!(t<r))return A.a(q,t)
q[t]=s}}},
ab(a,b,c,d){var t,s,r,q,p=this.d,o=p.c
if(o>0){p=p.d
t=this.c
s=B.b.h(a)
p.$flags&2&&A.b(p)
r=p.length
if(!(t>=0&&t<r))return A.a(p,t)
p[t]=s
if(o===2){o=t+1
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}else if(o>2){s=t+1
q=B.b.h(b)
if(!(s<r))return A.a(p,s)
p[s]=q
q=t+2
s=B.b.h(c)
if(!(q<r))return A.a(p,q)
p[q]=s
if(o>3){o=t+3
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q,p,o=this
if(b==null)return!1
if(b instanceof A.bS){t=A.p(o,A.k(o).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){t=J.Z(b)
s=o.d
r=s.c
if(t.gl(b)!==r)return!1
s=s.d
q=o.c
p=s.length
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,0))return!1
if(r>1){q=o.c+1
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,1))return!1
if(r>2){q=o.c+2
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,2))return!1
if(r>3){r=o.c+3
if(!(r>=0&&r<p))return A.a(s,r)
if(s[r]!==t.k(b,3))return!1}}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.d}}
A.bT.prototype={
L(){var t=this
return new A.bT(t.a,t.b,t.c,t.d)},
gl(a){return this.d.c},
gT(){return null},
gC(){return 127},
gE(){return B.E},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r=this
r.a=a
r.b=b
t=r.d
s=t.c
r.c=b*t.a*s+a*s},
gV(){return this},
H(){var t,s=this,r=s.d
if(++s.a===r.a){s.a=0
if(++s.b===r.b)return!1}t=s.c+r.c
s.c=t
return t<r.d.length},
k(a,b){var t,s=this.d
if(b<s.c){s=s.d
t=this.c+b
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
i(a,b,c){var t,s,r=this.d
if(b<r.c){r=r.d
t=this.c+b
s=B.b.h(c)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gJ(){return this.gm()},
sJ(a){this.sm(a)},
gm(){var t,s=this.d
if(s.c>0){s=s.d
t=this.c
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
sm(a){var t,s,r=this.d
if(r.c>0){r=r.d
t=this.c
s=B.b.h(a)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gq(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>1){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
sq(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>1){s=s.d
r=this.c+1
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gt(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>2){t=t.d
s=this.c+2
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
st(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>2){s=s.d
r=this.c+2
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gn(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>3){t=t.d
s=this.c+3
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=127
return t},
sn(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c+1
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>3){s=s.d
r=this.c+3
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gY(){return this.gm()/127},
sY(a){this.sm(a*127)},
gZ(){return this.gq()/127},
sZ(a){this.sq(a*127)},
ga2(){return this.gt()/127},
sa2(a){this.st(a*127)},
gS(){return this.gn()/127},
sS(a){this.sn(a*127)},
ga8(){return this.d.c===2?this.gm():A.R(this)},
aD(a){var t=this
t.sm(a.gm())
t.sq(a.gq())
t.st(a.gt())
t.sn(a.gn())},
ar(a,b,c){var t,s,r,q=this.d,p=q.c
if(p>0){q=q.d
t=this.c
s=B.a.h(a)
q.$flags&2&&A.b(q)
r=q.length
if(!(t>=0&&t<r))return A.a(q,t)
q[t]=s
if(p>2){p=t+1
s=B.a.h(b)
if(!(p<r))return A.a(q,p)
q[p]=s
t+=2
s=B.a.h(c)
if(!(t<r))return A.a(q,t)
q[t]=s}}},
ab(a,b,c,d){var t,s,r,q,p=this.d,o=p.c
if(o>0){p=p.d
t=this.c
s=B.b.h(a)
p.$flags&2&&A.b(p)
r=p.length
if(!(t>=0&&t<r))return A.a(p,t)
p[t]=s
if(o===2){o=t+1
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}else if(o>2){s=t+1
q=B.b.h(b)
if(!(s<r))return A.a(p,s)
p[s]=q
q=t+2
s=B.b.h(c)
if(!(q<r))return A.a(p,q)
p[q]=s
if(o>3){o=t+3
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q,p,o=this
if(b==null)return!1
if(b instanceof A.bT){t=A.p(o,A.k(o).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){t=J.Z(b)
s=o.d
r=s.c
if(t.gl(b)!==r)return!1
s=s.d
q=o.c
p=s.length
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,0))return!1
if(r>1){q=o.c+1
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,1))return!1
if(r>2){q=o.c+2
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,2))return!1
if(r>3){r=o.c+3
if(!(r>=0&&r<p))return A.a(s,r)
if(s[r]!==t.k(b,3))return!1}}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.d}}
A.bU.prototype={
L(){var t=this
return new A.bU(t.a,t.b,t.c,t.d,t.e,t.f)},
gl(a){var t=this.f,s=t.f
s=s==null?null:s.b
return s==null?t.c:s},
gT(){return this.f.f},
gC(){return this.f.gC()},
gE(){return B.v},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r=this
r.a=a
r.b=b
t=r.f
s=b*t.e
r.e=s
t=a*t.c
r.c=s+B.a.j(t,3)
r.d=t&7},
gV(){return this},
H(){var t,s=this,r=++s.a,q=s.f
if(r===q.a){s.a=0
r=++s.b
s.d=0;++s.c
s.e=s.e+q.e
return r<q.b}t=q.c
if(q.f!=null||t===1){if(++s.d>7){s.d=0;++s.c}}else{r*=t
s.d=r&7
s.c=s.e+B.a.j(r,3)}r=s.c
q=q.d
q===$&&A.c()
return r<q.byteLength},
cN(a){var t,s,r=this.c,q=7-(this.d+a)
if(q<0){q+=8;++r}t=this.f.d
t===$&&A.c()
s=t.length
if(r>=s)return 0
if(!(r>=0))return A.a(t,r)
return B.a.aj(t[r],q)&1},
aH(a){var t=this.f,s=t.f
if(s==null)t=t.c>a?this.cN(a):0
else t=s.aN(this.cN(0),a)
return t},
ae(a,b){var t,s,r,q,p,o,n=this.f
if(a>=n.c)return
t=this.c
s=7-(this.d+a)
if(s<0){++t
s+=8}r=n.d
r===$&&A.c()
if(!(t>=0&&t<r.length))return A.a(r,t)
q=r[t]
p=B.a.G(B.b.h(b),0,1)
if(!(s>=0&&s<8))return A.a(B.aN,s)
o=B.aN[s]
r=B.a.a9(p,s)
n=n.d
n.$flags&2&&A.b(n)
if(!(t<n.length))return A.a(n,t)
n[t]=(q&o|r)>>>0},
k(a,b){return this.aH(b)},
i(a,b,c){return this.ae(b,c)},
gJ(){return this.cN(0)},
sJ(a){this.ae(0,a)},
gm(){return this.aH(0)},
sm(a){this.ae(0,a)},
gq(){return this.f.c===2?this.aH(0):this.aH(1)},
sq(a){this.ae(this.f.c===2?0:1,a)},
gt(){return this.f.c===2?this.aH(0):this.aH(2)},
st(a){this.ae(this.f.c===2?0:2,a)},
gn(){var t=this.f,s=t.f==null
if(s&&t.c===2)t=this.aH(1)
else t=s&&t.c<4?t.gC():this.aH(3)
return t},
sn(a){this.ae(this.f.c===2?1:3,a)},
gY(){return this.aH(0)/this.f.gC()},
sY(a){this.ae(0,a*this.f.gC())},
gZ(){return this.gq()/this.f.gC()},
sZ(a){var t=this.f,s=t.gC()
t=t.c===2?0:1
this.ae(t,a*s)},
ga2(){return this.gt()/this.f.gC()},
sa2(a){var t=this.f,s=t.gC()
t=t.c===2?0:2
this.ae(t,a*s)},
gS(){return this.gn()/this.f.gC()},
sS(a){var t=this.f,s=t.gC()
t=t.c===2?1:3
this.ae(t,a*s)},
ga8(){return this.f.c===2?this.aH(0):A.R(this)},
aD(a){var t,s,r=this
r.ae(0,a.gm())
t=a.gq()
s=r.f.c===2
r.ae(s?0:1,t)
t=a.gt()
r.ae(s?0:2,t)
t=a.gn()
r.ae(s?1:3,t)},
ar(a,b,c){var t=this,s=t.f.c
if(s>0){t.ae(0,a)
if(s>2){t.ae(1,b)
t.ae(2,c)}}},
ab(a,b,c,d){var t=this,s=t.f.c
if(s>0){t.ae(0,a)
if(s===2)t.ae(1,d)
else if(s>2){t.ae(1,b)
t.ae(2,c)
if(s>3)t.ae(3,d)}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q=this
if(b==null)return!1
if(b instanceof A.bU){t=A.p(q,A.k(q).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){t=q.f
s=t.f
r=s!=null?s.b:t.c
t=J.Z(b)
if(t.gl(b)!==r)return!1
if(q.aH(0)!==t.k(b,0))return!1
if(r>1){if(q.aH(1)!==t.k(b,1))return!1
if(r>2){if(q.aH(2)!==t.k(b,2))return!1
if(r>3)if(q.aH(3)!==t.k(b,3))return!1}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.f}}
A.bV.prototype={
L(){var t=this
return new A.bV(t.a,t.b,t.c,t.d)},
gl(a){var t=this.d,s=t.e
s=s==null?null:s.b
return s==null?t.c:s},
gT(){return this.d.e},
gC(){return this.d.gC()},
gE(){return B.k},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r=this
r.a=a
r.b=b
t=r.d
s=t.c
r.c=b*t.a*s+a*s},
gV(){return this},
H(){var t,s=this,r=s.d
if(++s.a===r.a){s.a=0
if(++s.b===r.b)return!1}t=s.c
t+=r.e==null?r.c:1
s.c=t
return t<r.d.length},
b_(a){var t,s=this.d,r=s.e
if(r!=null){s=s.d
t=this.c
if(!(t>=0&&t<s.length))return A.a(s,t)
t=r.aN(s[t],a)
s=t}else if(a<s.c){s=s.d
r=this.c+a
if(!(r>=0&&r<s.length))return A.a(s,r)
r=s[r]
s=r}else s=0
return s},
k(a,b){return this.b_(b)},
i(a,b,c){var t,s,r=this.d
if(b<r.c){r=r.d
t=this.c+b
s=B.b.h(c)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gJ(){return this.gm()},
sJ(a){this.sm(a)},
gm(){var t,s=this.d,r=s.e
if(r==null)if(s.c>0){s=s.d
r=this.c
if(!(r>=0&&r<s.length))return A.a(s,r)
r=s[r]
s=r}else s=0
else{s=s.d
t=this.c
if(!(t>=0&&t<s.length))return A.a(s,t)
t=r.b9(s[t])
s=t}return s},
sm(a){var t,s,r=this.d
if(r.c>0){r=r.d
t=this.c
s=B.b.h(a)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gq(){var t,s=this,r=s.d,q=r.e
if(q==null){q=r.c
if(q===2){r=r.d
q=s.c
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else if(q>1){r=r.d
q=s.c+1
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else r=0}else{r=r.d
t=s.c
if(!(t>=0&&t<r.length))return A.a(r,t)
t=q.b8(r[t])
r=t}return r},
sq(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>1){s=s.d
r=this.c+1
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gt(){var t,s=this,r=s.d,q=r.e
if(q==null){q=r.c
if(q===2){r=r.d
q=s.c
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else if(q>2){r=r.d
q=s.c+2
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else r=0}else{r=r.d
t=s.c
if(!(t>=0&&t<r.length))return A.a(r,t)
t=q.b7(r[t])
r=t}return r},
st(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>2){s=s.d
r=this.c+2
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gn(){var t,s=this,r=s.d,q=r.e
if(q==null){q=r.c
if(q===2){r=r.d
q=s.c+1
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else if(q>3){r=r.d
q=s.c+3
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else r=r.gC()}else{r=r.d
t=s.c
if(!(t>=0&&t<r.length))return A.a(r,t)
t=q.b6(r[t])
r=t}return r},
sn(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c+1
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>3){s=s.d
r=this.c+3
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gY(){return this.gm()/this.d.gC()},
sY(a){this.sm(a*this.d.gC())},
gZ(){return this.gq()/this.d.gC()},
sZ(a){this.sq(a*this.d.gC())},
ga2(){return this.gt()/this.d.gC()},
sa2(a){this.st(a*this.d.gC())},
gS(){return this.gn()/this.d.gC()},
sS(a){this.sn(a*this.d.gC())},
ga8(){return this.d.c===2?this.gm():A.R(this)},
aD(a){var t=this
t.sm(a.gm())
t.sq(a.gq())
t.st(a.gt())
t.sn(a.gn())},
ar(a,b,c){var t,s,r,q=this.d,p=q.c
if(p>0){q=q.d
t=this.c
s=B.a.h(a)
q.$flags&2&&A.b(q)
r=q.length
if(!(t>=0&&t<r))return A.a(q,t)
q[t]=s
if(p>2){p=t+1
s=B.a.h(b)
if(!(p<r))return A.a(q,p)
q[p]=s
t+=2
s=B.a.h(c)
if(!(t<r))return A.a(q,t)
q[t]=s}}},
ab(a,b,c,d){var t,s,r,q,p=this.d,o=p.c
if(o>0){p=p.d
t=this.c
s=B.b.h(a)
p.$flags&2&&A.b(p)
r=p.length
if(!(t>=0&&t<r))return A.a(p,t)
p[t]=s
if(o===2){o=t+1
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}else if(o>2){s=t+1
q=B.b.h(b)
if(!(s<r))return A.a(p,s)
p[s]=q
q=t+2
s=B.b.h(c)
if(!(q<r))return A.a(p,q)
p[q]=s
if(o>3){o=t+3
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q=this
if(b==null)return!1
if(b instanceof A.bV){t=A.p(q,A.k(q).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){t=q.d
s=t.e
r=s!=null?s.b:t.c
t=J.Z(b)
if(t.gl(b)!==r)return!1
if(q.b_(0)!==t.k(b,0))return!1
if(r>1){if(q.b_(1)!==t.k(b,1))return!1
if(r>2){if(q.b_(2)!==t.k(b,2))return!1
if(r>3)if(q.b_(3)!==t.k(b,3))return!1}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.d}}
A.bW.prototype={
L(){var t=this
return new A.bW(t.a,t.b,t.c,t.d,t.e,t.f)},
gl(a){var t=this.f,s=t.f
s=s==null?null:s.b
return s==null?t.c:s},
gT(){return this.f.f},
gC(){return this.f.gC()},
gE(){return B.w},
ged(){var t=this.f
return t.f!=null?2:t.c<<1>>>0},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r,q=this
q.a=a
q.b=b
t=q.ged()
s=b*q.f.e
q.e=s
r=a*t
q.c=s+B.a.j(r,3)
q.d=r&7},
gV(){return this},
H(){var t=this,s=++t.a,r=t.f
if(s===r.a){t.a=0
s=++t.b
t.d=0;++t.c
t.e=t.e+r.e
return s<r.b}if(r.f!=null||r.c===1){if((t.d+=2)>7){t.d=0;++t.c}}else{s*=t.ged()
t.d=s&7
t.c=t.e+B.a.j(s,3)}s=t.c
r=r.d
r===$&&A.c()
return s<r.length},
cO(a){var t,s=this.c,r=6-(this.d+(a<<1>>>0))
if(r<0){r+=8;++s}t=this.f.d
t===$&&A.c()
if(!(s>=0&&s<t.length))return A.a(t,s)
return B.a.aj(t[s],r)&3},
aI(a){var t=this.f,s=t.f
if(s==null)t=t.c>a?this.cO(a):0
else t=s.aN(this.cO(0),a)
return t},
af(a,b){var t,s,r,q,p,o,n=this.f
if(a>=n.c)return
t=this.c
s=6-(this.d+(a<<1>>>0))
if(s<0){++t
s+=8}r=n.d
r===$&&A.c()
if(!(t>=0&&t<r.length))return A.a(r,t)
q=r[t]
p=B.a.G(B.b.h(b),0,3)
r=B.a.j(s,1)
if(!(r<4))return A.a(B.ay,r)
o=B.ay[r]
r=B.a.a9(p,s)
n=n.d
n.$flags&2&&A.b(n)
if(!(t<n.length))return A.a(n,t)
n[t]=(q&o|r)>>>0},
k(a,b){return this.aI(b)},
i(a,b,c){return this.af(b,c)},
gJ(){return this.cO(0)},
sJ(a){this.af(0,a)},
gm(){return this.aI(0)},
sm(a){this.af(0,a)},
gq(){return this.f.c===2?this.aI(0):this.aI(1)},
sq(a){this.af(this.f.c===2?0:1,a)},
gt(){return this.f.c===2?this.aI(0):this.aI(2)},
st(a){this.af(this.f.c===2?0:2,a)},
gn(){var t=this.f,s=t.f==null
if(s&&t.c===2)t=this.aI(1)
else t=s&&t.c<4?t.gC():this.aI(3)
return t},
sn(a){this.af(this.f.c===2?1:3,a)},
gY(){return this.aI(0)/this.f.gC()},
sY(a){this.af(0,a*this.f.gC())},
gZ(){return this.gq()/this.f.gC()},
sZ(a){var t=this.f,s=t.gC()
t=t.c===2?0:1
this.af(t,a*s)},
ga2(){return this.gt()/this.f.gC()},
sa2(a){var t=this.f,s=t.gC()
t=t.c===2?0:2
this.af(t,a*s)},
gS(){return this.gn()/this.f.gC()},
sS(a){var t=this.f,s=t.gC()
t=t.c===2?1:3
this.af(t,a*s)},
ga8(){return this.f.c===2?this.aI(0):A.R(this)},
aD(a){var t,s,r=this
r.af(0,a.gm())
t=a.gq()
s=r.f.c===2
r.af(s?0:1,t)
t=a.gt()
r.af(s?0:2,t)
t=a.gn()
r.af(s?1:3,t)},
ar(a,b,c){var t=this,s=t.f.c
if(s>0){t.af(0,a)
if(s>2){t.af(1,b)
t.af(2,c)}}},
ab(a,b,c,d){var t=this,s=t.f.c
if(s>0){t.af(0,a)
if(s===2)t.af(1,d)
else if(s>2){t.af(1,b)
t.af(2,c)
if(s>3)t.af(3,d)}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q=this
if(b==null)return!1
if(b instanceof A.bW){t=A.p(q,A.k(q).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){t=q.f
s=t.f
r=s!=null?s.b:t.c
t=J.Z(b)
if(t.gl(b)!==r)return!1
if(q.aI(0)!==t.k(b,0))return!1
if(r>1){if(q.aI(1)!==t.k(b,1))return!1
if(r>2){if(q.aI(2)!==t.k(b,2))return!1
if(r>3)if(q.aI(3)!==t.k(b,3))return!1}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.f}}
A.bX.prototype={
L(){var t=this
return new A.bX(t.a,t.b,t.c,t.d)},
gl(a){return this.d.c},
gT(){return null},
gC(){return 4294967295},
gE(){return B.D},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r=this
r.a=a
r.b=b
t=r.d
s=t.c
r.c=b*t.a*s+a*s},
gV(){return this},
H(){var t,s=this,r=s.d
if(++s.a===r.a){s.a=0
if(++s.b===r.b)return!1}t=s.c+r.c
s.c=t
return t<r.d.length},
k(a,b){var t,s=this.d
if(b<s.c){s=s.d
t=this.c+b
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
i(a,b,c){var t,s,r=this.d
if(b<r.c){r=r.d
t=this.c+b
s=B.b.h(c)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gJ(){return this.gm()},
sJ(a){this.sm(a)},
gm(){var t,s=this.d
if(s.c>0){s=s.d
t=this.c
if(!(t>=0&&t<s.length))return A.a(s,t)
t=s[t]
s=t}else s=0
return s},
sm(a){var t,s,r=this.d
if(r.c>0){r=r.d
t=this.c
s=B.b.h(a)
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gq(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>1){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
sq(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>1){s=s.d
r=this.c+1
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gt(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>2){t=t.d
s=this.c+2
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=0
return t},
st(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>2){s=s.d
r=this.c+2
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gn(){var t=this.d,s=t.c
if(s===2){t=t.d
s=this.c+1
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else if(s>3){t=t.d
s=this.c+3
if(!(s>=0&&s<t.length))return A.a(t,s)
s=t[s]
t=s}else t=4294967295
return t},
sn(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c+1
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>3){s=s.d
r=this.c+3
t=B.b.h(a)
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gY(){return this.gm()/4294967295},
sY(a){this.sm(a*4294967295)},
gZ(){return this.gq()/4294967295},
sZ(a){this.sq(a*4294967295)},
ga2(){return this.gt()/4294967295},
sa2(a){this.st(a*4294967295)},
gS(){return this.gn()/4294967295},
sS(a){this.sn(a*4294967295)},
ga8(){return this.d.c===2?this.gm():A.R(this)},
aD(a){var t=this
t.sm(a.gm())
t.sq(a.gq())
t.st(a.gt())
t.sn(a.gn())},
ar(a,b,c){var t,s,r,q=this.d,p=q.c
if(p>0){q=q.d
t=this.c
s=B.a.h(a)
q.$flags&2&&A.b(q)
r=q.length
if(!(t>=0&&t<r))return A.a(q,t)
q[t]=s
if(p>2){p=t+1
s=B.a.h(b)
if(!(p<r))return A.a(q,p)
q[p]=s
t+=2
s=B.a.h(c)
if(!(t<r))return A.a(q,t)
q[t]=s}}},
ab(a,b,c,d){var t,s,r,q,p=this.d,o=p.c
if(o>0){p=p.d
t=this.c
s=B.b.h(a)
p.$flags&2&&A.b(p)
r=p.length
if(!(t>=0&&t<r))return A.a(p,t)
p[t]=s
if(o===2){o=t+1
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}else if(o>2){s=t+1
q=B.b.h(b)
if(!(s<r))return A.a(p,s)
p[s]=q
q=t+2
s=B.b.h(c)
if(!(q<r))return A.a(p,q)
p[q]=s
if(o>3){o=t+3
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q,p,o=this
if(b==null)return!1
if(b instanceof A.bX){t=A.p(o,A.k(o).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){t=J.Z(b)
s=o.d
r=s.c
if(t.gl(b)!==r)return!1
s=s.d
q=o.c
p=s.length
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,0))return!1
if(r>1){q=o.c+1
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,1))return!1
if(r>2){q=o.c+2
if(!(q>=0&&q<p))return A.a(s,q)
if(s[q]!==t.k(b,2))return!1
if(r>3){r=o.c+3
if(!(r>=0&&r<p))return A.a(s,r)
if(s[r]!==t.k(b,3))return!1}}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.d}}
A.bY.prototype={
L(){var t=this
return new A.bY(t.a,t.b,t.c,t.d,t.e)},
gl(a){var t=this.e,s=t.f
s=s==null?null:s.b
return s==null?t.c:s},
gT(){return this.e.f},
gC(){return this.e.gC()},
gE(){return B.z},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r,q=this
q.a=a
q.b=b
t=q.e
s=t.c*4
r=t.e
if(s===4)t=b*r+B.a.j(a,1)
else if(s===8)t=b*t.a+a
else{t=b*r
t=s===16?t+(a<<1>>>0):t+B.a.j(a*s,3)}q.c=t
t=a*s
q.d=s>7?t&4:t&7},
gV(){return this},
H(){var t,s,r,q=this,p=q.e
if(++q.a===p.a){q.a=0
t=++q.b
q.d=0
q.c=t*p.e
return t<p.b}s=p.c
t=p.f!=null||s===1
r=q.d
if(t){t=r+4
q.d=t
if(t>7){q.d=0;++q.c}}else{t=q.d=r+(s<<2>>>0)
while(t>7){t-=8
q.d=t;++q.c}}t=q.c
p=p.d
p===$&&A.c()
return t<p.length},
cJ(a){var t,s=this.c,r=4-(this.d+(a<<2>>>0))
if(r<0){r+=8;++s}t=this.e.d
t===$&&A.c()
if(!(s>=0&&s<t.length))return A.a(t,s)
return B.a.aj(t[s],r)&15},
aJ(a){var t=this.e,s=t.f
if(s==null)t=t.c>a?this.cJ(a):0
else t=s.aN(this.cJ(0),a)
return t},
ag(a,b){var t,s,r,q,p,o,n=this.e
if(a>=n.c)return
t=this.c
s=4-(this.d+(a<<2>>>0))
if(s<0){s+=8;++t}r=n.d
r===$&&A.c()
if(!(t>=0&&t<r.length))return A.a(r,t)
q=r[t]
p=B.a.G(B.b.h(b),0,15)
o=s===4?15:240
r=B.a.a9(p,s)
n=n.d
n.$flags&2&&A.b(n)
if(!(t<n.length))return A.a(n,t)
n[t]=(q&o|r)>>>0},
k(a,b){return this.aJ(b)},
i(a,b,c){return this.ag(b,c)},
gJ(){return this.cJ(0)},
sJ(a){this.ag(0,a)},
gm(){return this.aJ(0)},
sm(a){this.ag(0,a)},
gq(){return this.e.c===2?this.aJ(0):this.aJ(1)},
sq(a){this.ag(this.e.c===2?0:1,a)},
gt(){return this.e.c===2?this.aJ(0):this.aJ(2)},
st(a){this.ag(this.e.c===2?0:2,a)},
gn(){var t=this.e,s=t.f==null
if(s&&t.c===2)t=this.aJ(1)
else t=s&&t.c<4?t.gC():this.aJ(3)
return t},
sn(a){this.ag(this.e.c===2?1:3,a)},
gY(){return this.aJ(0)/this.e.gC()},
sY(a){this.ag(0,a*this.e.gC())},
gZ(){return this.gq()/this.e.gC()},
sZ(a){var t=this.e,s=t.gC()
t=t.c===2?0:1
this.ag(t,a*s)},
ga2(){return this.gt()/this.e.gC()},
sa2(a){var t=this.e,s=t.gC()
t=t.c===2?0:2
this.ag(t,a*s)},
gS(){return this.gn()/this.e.gC()},
sS(a){var t=this.e,s=t.gC()
t=t.c===2?1:3
this.ag(t,a*s)},
ga8(){return this.e.c===2?this.aJ(0):A.R(this)},
aD(a){var t,s,r=this
r.ag(0,a.gm())
t=a.gq()
s=r.e.c===2
r.ag(s?0:1,t)
t=a.gt()
r.ag(s?0:2,t)
t=a.gn()
r.ag(s?1:3,t)},
ar(a,b,c){var t=this,s=t.e.c
if(s>0){t.ag(0,a)
if(s>2){t.ag(1,b)
t.ag(2,c)}}},
ab(a,b,c,d){var t=this,s=t.e.c
if(s>0){t.ag(0,a)
if(s===2)t.ag(1,d)
else if(s>2){t.ag(1,b)
t.ag(2,c)
if(s>3)t.ag(3,d)}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q=this
if(b==null)return!1
if(b instanceof A.bY){t=A.p(q,A.k(q).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){r=q.e.c
t=J.Z(b)
if(t.gl(b)!==r)return!1
if(q.aJ(0)!==t.k(b,0))return!1
if(r>1){if(q.aJ(1)!==t.k(b,1))return!1
if(r>2){if(q.aJ(2)!==t.k(b,2))return!1
if(r>3)if(q.aJ(3)!==t.k(b,3))return!1}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.e}}
A.bZ.prototype={
L(){var t=this
return new A.bZ(t.a,t.b,t.c,t.d)},
gl(a){var t=this.d,s=t.e
s=s==null?null:s.b
return s==null?t.c:s},
gT(){return this.d.e},
gC(){return this.d.gC()},
gE(){return B.h},
gaL(){return this.a},
gaM(){return this.b},
a_(a,b){var t,s,r=this
r.a=a
r.b=b
t=r.d
s=t.c
r.c=b*t.a*s+a*s},
gV(){return this},
H(){var t,s=this,r=s.d
if(++s.a===r.a){s.a=0
if(++s.b===r.b)return!1}t=s.c
t+=r.e==null?r.c:1
s.c=t
return t<r.d.length},
b_(a){var t,s=this.d,r=s.e
if(r!=null){s=s.d
t=this.c
if(!(t>=0&&t<s.length))return A.a(s,t)
t=r.aN(s[t],a)
s=t}else if(a<s.c){s=s.d
r=this.c+a
if(!(r>=0&&r<s.length))return A.a(s,r)
r=s[r]
s=r}else s=0
return s},
k(a,b){return this.b_(b)},
i(a,b,c){var t,s,r=this.d
if(b<r.c){r=r.d
t=this.c+b
s=B.b.h(B.b.G(c,0,255))
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gJ(){var t=this.d.d,s=this.c
if(!(s>=0&&s<t.length))return A.a(t,s)
return t[s]},
sJ(a){var t=this.d.d,s=this.c,r=B.b.h(B.b.G(a,0,255))
t.$flags&2&&A.b(t)
if(!(s>=0&&s<t.length))return A.a(t,s)
t[s]=r},
gm(){var t,s=this.d,r=s.e
if(r==null)if(s.c>0){s=s.d
r=this.c
if(!(r>=0&&r<s.length))return A.a(s,r)
r=s[r]
s=r}else s=0
else{s=s.d
t=this.c
if(!(t>=0&&t<s.length))return A.a(s,t)
t=r.b9(s[t])
s=t}return s},
sm(a){var t,s,r=this.d
if(r.c>0){r=r.d
t=this.c
s=B.b.h(B.b.G(a,0,255))
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=s}},
gq(){var t,s=this,r=s.d,q=r.e
if(q==null){q=r.c
if(q===2){r=r.d
q=s.c
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else if(q>1){r=r.d
q=s.c+1
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else r=0}else{r=r.d
t=s.c
if(!(t>=0&&t<r.length))return A.a(r,t)
t=q.b8(r[t])
r=t}return r},
sq(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(B.b.G(a,0,255))
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>1){s=s.d
r=this.c+1
t=B.b.h(B.b.G(a,0,255))
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gt(){var t,s=this,r=s.d,q=r.e
if(q==null){q=r.c
if(q===2){r=r.d
q=s.c
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else if(q>2){r=r.d
q=s.c+2
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else r=0}else{r=r.d
t=s.c
if(!(t>=0&&t<r.length))return A.a(r,t)
t=q.b7(r[t])
r=t}return r},
st(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c
t=B.b.h(B.b.G(a,0,255))
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>2){s=s.d
r=this.c+2
t=B.b.h(B.b.G(a,0,255))
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gn(){var t,s=this,r=s.d,q=r.e
if(q==null){q=r.c
if(q===2){r=r.d
q=s.c+1
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else if(q>3){r=r.d
q=s.c+3
if(!(q>=0&&q<r.length))return A.a(r,q)
q=r[q]
r=q}else r=255}else{r=r.d
t=s.c
if(!(t>=0&&t<r.length))return A.a(r,t)
t=q.b6(r[t])
r=t}return r},
sn(a){var t,s=this.d,r=s.c
if(r===2){s=s.d
r=this.c+1
t=B.b.h(B.b.G(a,0,255))
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}else if(r>3){s=s.d
r=this.c+3
t=B.b.h(B.b.G(a,0,255))
s.$flags&2&&A.b(s)
if(!(r>=0&&r<s.length))return A.a(s,r)
s[r]=t}},
gY(){return this.gm()/this.d.gC()},
sY(a){this.sm(a*this.d.gC())},
gZ(){return this.gq()/this.d.gC()},
sZ(a){this.sq(a*this.d.gC())},
ga2(){return this.gt()/this.d.gC()},
sa2(a){this.st(a*this.d.gC())},
gS(){return this.gn()/this.d.gC()},
sS(a){this.sn(a*this.d.gC())},
ga8(){return this.d.c===2?this.gm():A.R(this)},
aD(a){var t=this
if(t.d.e!=null)t.sJ(a.gJ())
else{t.sm(a.gm())
t.sq(a.gq())
t.st(a.gt())
t.sn(a.gn())}},
ar(a,b,c){var t,s,r,q=this.d,p=q.c
if(p>0){q=q.d
t=this.c
s=B.a.h(a)
q.$flags&2&&A.b(q)
r=q.length
if(!(t>=0&&t<r))return A.a(q,t)
q[t]=s
if(p>2){p=t+1
s=B.a.h(b)
if(!(p<r))return A.a(q,p)
q[p]=s
t+=2
s=B.a.h(c)
if(!(t<r))return A.a(q,t)
q[t]=s}}},
ab(a,b,c,d){var t,s,r,q,p=this.d,o=p.c
if(o>0){p=p.d
t=this.c
s=B.b.h(a)
p.$flags&2&&A.b(p)
r=p.length
if(!(t>=0&&t<r))return A.a(p,t)
p[t]=s
if(o===2){o=t+1
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}else if(o>2){s=t+1
q=B.b.h(b)
if(!(s<r))return A.a(p,s)
p[s]=q
q=t+2
s=B.b.h(c)
if(!(q<r))return A.a(p,q)
p[q]=s
if(o>3){o=t+3
t=B.b.h(d)
if(!(o<r))return A.a(p,o)
p[o]=t}}}},
gI(a){return new A.I(this)},
U(a,b){var t,s,r,q=this
if(b==null)return!1
if(b instanceof A.bZ){t=A.p(q,A.k(q).p("d.E"))
t=A.j(t)
s=A.p(b,A.k(b).p("d.E"))
return t===A.j(s)}if(u.L.b(b)){t=q.d
s=t.e
r=s!=null?s.b:t.c
t=J.Z(b)
if(t.gl(b)!==r)return!1
if(q.b_(0)!==t.k(b,0))return!1
if(r>1){if(q.b_(1)!==t.k(b,1))return!1
if(r>2){if(q.b_(2)!==t.k(b,2))return!1
if(r>3)if(q.b_(3)!==t.k(b,3))return!1}}return!0}return!1},
gD(a){var t=A.p(this,A.k(this).p("d.E"))
return A.j(t)},
aw(a){return A.ag(this,null,a,null,null)},
$iy:1,
$it:1,
$in:1,
gaP(){return this.d}}
A.J.prototype={
L(){return new A.J()},
gaP(){return $.kM()},
gaL(){return 0},
gaM(){return 0},
gl(a){return 0},
gC(){return 0},
gE(){return B.h},
gT(){return null},
k(a,b){return 0},
i(a,b,c){},
gJ(){return 0},
sJ(a){},
gm(){return 0},
sm(a){},
gq(){return 0},
sq(a){},
gt(){return 0},
st(a){},
gn(){return 0},
sn(a){},
gY(){return 0},
sY(a){},
gZ(){return 0},
sZ(a){},
ga2(){return 0},
sa2(a){},
gS(){return 0},
sS(a){},
ga8(){return 0},
aD(a){},
ar(a,b,c){},
ab(a,b,c,d){},
gV(){return this},
H(){return!1},
U(a,b){if(b==null)return!1
return b instanceof A.J},
gD(a){return 0},
gI(a){return new A.I(this)},
aw(a){return this},
$iy:1,
$it:1,
$in:1}
A.hX.prototype={
f_(a,b){var t=this,s=a.a.gak(),r=t.b,q=(a.gN()-1)*r,p=(a.gP()-1)*s,o=t.e
switch(b){case 2:o!==$&&A.w()
t.e=q
t.f!==$&&A.w()
t.f=-r
t.r!==$&&A.w()
t.r=s
break
case 3:o!==$&&A.w()
t.e=p+q
t.f!==$&&A.w()
t.f=-r
t.r!==$&&A.w()
t.r=-s
break
case 4:o!==$&&A.w()
t.e=p
t.f!==$&&A.w()
t.f=r
t.r!==$&&A.w()
t.r=-s
break
case 5:o!==$&&A.w()
t.e=0
t.f!==$&&A.w()
t.f=s
t.r!==$&&A.w()
t.r=r
break
case 6:o!==$&&A.w()
t.e=p
t.f!==$&&A.w()
t.f=-s
t.r!==$&&A.w()
t.r=r
break
case 7:o!==$&&A.w()
t.e=p+q
t.f!==$&&A.w()
t.f=-s
t.r!==$&&A.w()
t.r=-r
break
case 8:o!==$&&A.w()
t.e=q
t.f!==$&&A.w()
t.f=s
t.r!==$&&A.w()
t.r=-r
break
default:o!==$&&A.w()
t.e=0
t.f!==$&&A.w()
t.f=r
t.r!==$&&A.w()
t.r=s
break}}}
A.i5.prototype={
$1(a){return A.kr(u.cc.a(a),this.a.a)},
$S:22}
A.fG.prototype={
ad(){return"FlipDirection."+this.b}}
A.fp.prototype={}
A.ex.prototype={
B(a){return"ImageException: "+this.a}}
A.a4.prototype={
gl(a){return this.c-this.d},
i(a,b,c){J.a7(this.a,this.d+b,c)
return c},
bP(a,b,c,d){var t=this.a,s=J.bf(t),r=this.d+a
if(c instanceof A.a4)s.a0(t,r,r+b,c.a,c.d+d)
else s.a0(t,r,r+b,u.L.a(c),d)},
co(a,b,c){return this.bP(a,b,c,0)},
i2(a,b,c){var t=this.a,s=this.d+a
J.cH(t,s,s+b,c)},
cA(a,b,c){var t=this,s=c!=null?t.b+c:t.d
return A.z(t.a,t.e,a,s+b)},
aG(a){return this.cA(a,0,null)},
bG(a,b){return this.cA(a,0,b)},
cz(a,b){return this.cA(a,b,null)},
F(){return J.e(this.a,this.d++)},
ah(a){var t=this.aG(a)
this.d=this.d+(t.c-t.d)
return t},
aX(a){var t,s,r,q,p,o=this
if(a==null){t=A.m([],u.t)
for(s=o.c;r=o.d,r<s;){q=o.a
o.d=r+1
p=J.e(q,r)
if(p===0)return A.cu(t,0,null)
B.c.R(t,p)}throw A.h(A.x("EOF reached without finding string terminator (length: "+A.B(a)+")"))}return A.cu(o.ah(a).X(),0,null)},
i9(){return this.aX(null)},
ep(a){var t,s,r,q,p=this,o=A.m([],u.t)
for(t=p.c;s=p.d,s<t;){r=p.a
p.d=s+1
q=J.e(r,s)
B.c.R(o,q)
if(q===10||o.length>=a)return A.cu(o,0,null)}return A.cu(o,0,null)},
ia(){return this.ep(256)},
ib(){var t,s,r,q,p=this,o=A.m([],u.t)
for(t=p.c;s=p.d,s<t;){r=p.a
p.d=s+1
q=J.e(r,s)
if(q===0){u.L.a(o)
return new A.fr(!0).ds(o,0,null,!0)}B.c.R(o,q)}return B.bG.hL(o,!0)},
M(){var t=this,s=J.e(t.a,t.d++)&255,r=J.e(t.a,t.d++)&255
if(t.e)return s<<8|r
return r<<8|s},
b5(){var t=this,s=J.e(t.a,t.d++)&255,r=J.e(t.a,t.d++)&255,q=J.e(t.a,t.d++)&255
if(t.e)return q|r<<8|s<<16
return s|r<<8|q<<16},
A(){var t=this,s=J.e(t.a,t.d++)&255,r=J.e(t.a,t.d++)&255,q=J.e(t.a,t.d++)&255,p=J.e(t.a,t.d++)&255
if(t.e)return(s<<24|r<<16|q<<8|p)>>>0
return(p<<24|q<<16|r<<8|s)>>>0},
i7(){return A.oT(this.ic())},
ic(){var t=this,s=J.e(t.a,t.d++)&255,r=J.e(t.a,t.d++)&255,q=J.e(t.a,t.d++)&255,p=J.e(t.a,t.d++)&255,o=J.e(t.a,t.d++)&255,n=J.e(t.a,t.d++)&255,m=J.e(t.a,t.d++)&255,l=J.e(t.a,t.d++)&255
if(t.e)return(B.a.O(s,56)|B.a.O(r,48)|B.a.O(q,40)|B.a.O(p,32)|o<<24|n<<16|m<<8|l)>>>0
return(B.a.O(l,56)|B.a.O(m,48)|B.a.O(n,40)|B.a.O(o,32)|p<<24|q<<16|r<<8|s)>>>0},
ih(a,b){var t,s=this,r=b==null?s.c-s.d-a:b,q=s.a
if(u.p.b(q))return J.a8(B.e.gu(q),q.byteOffset+s.d+a,r)
t=s.d+a
t=new Uint8Array(A.v(J.lf(q,t,t+r)))
return t},
X(){return this.ih(0,null)},
cq(){var t=this.a
if(u.p.b(t))return J.ea(B.e.gu(t),t.byteOffset+this.d,null)
return J.ea(B.e.gu(this.X()),0,null)},
su(a,b){this.a=u.L.a(b)}}
A.hc.prototype={
v(a){var t,s=this,r=s.a
if(r===s.c.length)s.dB(r+1)
r=s.c
t=s.a++
r.$flags&2&&A.b(r)
if(!(t>=0&&t<r.length))return A.a(r,t)
r[t]=a&255},
aZ(a){var t,s,r,q=this
u.L.a(a)
t=J.b0(a)
s=q.a+t
if(s>q.c.length)q.dB(s)
s=q.c
r=q.a
B.e.aq(s,r,r+t,a)
q.a+=t},
an(a){var t=this
if(t.b){t.v(B.a.j(a,8)&255)
t.v(a&255)
return}t.v(a&255)
t.v(B.a.j(a,8)&255)},
aQ(a){var t=this
if(t.b){t.v(B.a.j(a,24)&255)
t.v(B.a.j(a,16)&255)
t.v(B.a.j(a,8)&255)
t.v(a&255)
return}t.v(a&255)
t.v(B.a.j(a,8)&255)
t.v(B.a.j(a,16)&255)
t.v(B.a.j(a,24)&255)},
io(a){var t,s,r=this,q=new Float32Array(1)
q[0]=a
t=J.a8(B.L.gu(q),0,null)
if(r.b){if(3>=t.length)return A.a(t,3)
r.v(t[3])
r.v(t[2])
r.v(t[1])
r.v(t[0])
return}s=t.length
if(0>=s)return A.a(t,0)
r.v(t[0])
if(1>=s)return A.a(t,1)
r.v(t[1])
if(2>=s)return A.a(t,2)
r.v(t[2])
if(3>=s)return A.a(t,3)
r.v(t[3])},
ip(a){var t,s,r=this,q=new Float64Array(1)
q[0]=a
t=J.a8(B.a_.gu(q),0,null)
if(r.b){if(7>=t.length)return A.a(t,7)
r.v(t[7])
r.v(t[6])
r.v(t[5])
r.v(t[4])
r.v(t[3])
r.v(t[2])
r.v(t[1])
r.v(t[0])
return}s=t.length
if(0>=s)return A.a(t,0)
r.v(t[0])
if(1>=s)return A.a(t,1)
r.v(t[1])
if(2>=s)return A.a(t,2)
r.v(t[2])
if(3>=s)return A.a(t,3)
r.v(t[3])
if(4>=s)return A.a(t,4)
r.v(t[4])
if(5>=s)return A.a(t,5)
r.v(t[5])
if(6>=s)return A.a(t,6)
r.v(t[6])
if(7>=s)return A.a(t,7)
r.v(t[7])},
dB(a){var t=this.c,s=Math.max(t.length*3,a+8192),r=new Uint8Array(s)
B.e.aq(r,0,this.a,t)
this.c=r},
gl(a){return this.a}}
A.cs.prototype={
h(a){var t=this.b
return t===0?0:B.a.ai(this.a,t)},
U(a,b){if(b==null)return!1
return b instanceof A.cs&&this.a===b.a&&this.b===b.b},
gD(a){return A.m6(this.a,this.b,B.Q,B.Q)},
B(a){return""+this.a+"/"+this.b}}
A.hi.prototype={}
A.ih.prototype={
$1(a){return A.oP(A.aL(a))},
$S:23};(function aliases(){var t=J.b8.prototype
t.eJ=t.B
t=A.D.prototype
t.de=t.a0
t=A.bF.prototype
t.dd=t.ah})();(function installTearOffs(){var t=hunkHelpers._static_1,s=hunkHelpers.installInstanceTearOff,r=hunkHelpers._instance_1u,q=hunkHelpers._instance_2u,p=hunkHelpers.installStaticTearOff
t(A,"or","nM",7)
s(A.U.prototype,"gbe",1,0,null,["$1","$0"],["a4","h"],2,0,0)
s(A.aM.prototype,"gbe",1,0,null,["$1","$0"],["a4","h"],2,0,0)
s(A.bC.prototype,"gbe",1,0,null,["$1","$0"],["a4","h"],2,0,0)
s(A.az.prototype,"gbe",1,0,null,["$1","$0"],["a4","h"],2,0,0)
s(A.by.prototype,"gbe",1,0,null,["$1","$0"],["a4","h"],2,0,0)
s(A.b6.prototype,"gbe",1,0,null,["$1","$0"],["a4","h"],2,0,0)
s(A.bB.prototype,"gbe",1,0,null,["$1","$0"],["a4","h"],2,0,0)
s(A.bz.prototype,"gbe",1,0,null,["$1","$0"],["a4","h"],2,0,0)
s(A.bA.prototype,"gbe",1,0,null,["$1","$0"],["a4","h"],2,0,0)
s(A.cf.prototype,"gbe",1,0,null,["$1","$0"],["a4","h"],2,0,0)
r(A.eH.prototype,"gfd","fe",16)
var o
s(o=A.eL.prototype,"gff",0,3,null,["$3"],["fg"],3,0,0)
s(o,"gfh",0,3,null,["$3"],["fi"],3,0,0)
s(o,"gfj",0,3,null,["$3"],["fk"],3,0,0)
s(o,"gf7",0,3,null,["$3"],["f8"],3,0,0)
s(o,"gf9",0,3,null,["$3"],["fa"],3,0,0)
t(A,"p2","mx",0)
t(A,"oW","mp",0)
t(A,"oU","mn",0)
t(A,"p0","mv",0)
t(A,"p1","mw",0)
t(A,"p_","mu",0)
t(A,"oZ","mt",0)
t(A,"oY","ms",0)
t(A,"p4","mz",0)
t(A,"p3","my",0)
t(A,"oX","mq",0)
t(A,"oV","mo",0)
t(A,"pf","mK",0)
t(A,"pd","mI",0)
t(A,"p5","mA",0)
t(A,"p7","mC",0)
t(A,"p6","mB",0)
t(A,"p8","mD",0)
t(A,"pg","mL",0)
t(A,"pe","mJ",0)
t(A,"p9","mE",0)
t(A,"pa","mF",0)
t(A,"pb","mG",0)
t(A,"pc","mH",0)
q(A.dP.prototype,"gh8","h9",11)
q(A.eC.prototype,"ghS","hT",11)
p(A,"iT",3,null,["$3"],["mM"],1,0)
p(A,"ph",3,null,["$3"],["mN"],1,0)
p(A,"pm",3,null,["$3"],["mS"],1,0)
p(A,"pn",3,null,["$3"],["mT"],1,0)
p(A,"po",3,null,["$3"],["mU"],1,0)
p(A,"pp",3,null,["$3"],["mV"],1,0)
p(A,"pq",3,null,["$3"],["mW"],1,0)
p(A,"pr",3,null,["$3"],["mX"],1,0)
p(A,"ps",3,null,["$3"],["mY"],1,0)
p(A,"pt",3,null,["$3"],["mZ"],1,0)
p(A,"pi",3,null,["$3"],["mO"],1,0)
p(A,"pj",3,null,["$3"],["mP"],1,0)
p(A,"pk",3,null,["$3"],["mQ"],1,0)
p(A,"pl",3,null,["$3"],["mR"],1,0)
p(A,"pv",6,null,["$6"],["n5"],6,0)
p(A,"pw",6,null,["$6"],["n6"],6,0)
p(A,"pu",6,null,["$6"],["n4"],6,0)})();(function inheritance(){var t=hunkHelpers.mixin,s=hunkHelpers.inherit,r=hunkHelpers.inheritMany
s(A.N,null)
r(A.N,[A.ix,J.ez,A.dF,J.cJ,A.hP,A.L,A.D,A.hm,A.d,A.bK,A.dV,A.cS,A.ab,A.aT,A.cO,A.dW,A.bb,A.hq,A.hb,A.b1,A.an,A.h7,A.M,A.a6,A.hQ,A.i0,A.aE,A.fl,A.fq,A.fn,A.dY,A.dZ,A.el,A.aj,A.hO,A.hN,A.hV,A.fr,A.hR,A.eS,A.dG,A.ac,A.dr,A.c0,A.ep,A.fL,A.d6,A.fT,A.bF,A.dt,A.I,A.as,A.fk,A.eo,A.ak,A.U,A.fD,A.fE,A.fJ,A.eq,A.ev,A.ew,A.ei,A.b4,A.h2,A.h3,A.fX,A.b7,A.eH,A.cy,A.fo,A.eJ,A.eK,A.h4,A.eL,A.hS,A.dD,A.eY,A.fm,A.f_,A.f0,A.f1,A.f2,A.f6,A.f7,A.f8,A.f9,A.ht,A.dO,A.hv,A.hC,A.hG,A.hI,A.dN,A.hH,A.hw,A.aV,A.dQ,A.fg,A.dR,A.dS,A.dP,A.fe,A.hE,A.ff,A.hJ,A.dT,A.er,A.es,A.cW,A.cV,A.cX,A.et,A.aX,A.b5,A.au,A.hX,A.ex,A.a4,A.hc,A.cs,A.hi])
r(J.ez,[J.eF,J.db,J.dd,J.co,J.cp,J.dc,J.cn])
r(J.dd,[J.b8,J.u,A.bL,A.dm])
r(J.b8,[J.eW,J.dL,J.aN])
s(J.eE,A.dF)
s(J.fW,J.u)
r(J.dc,[J.da,J.eG])
r(A.L,[A.cq,A.dJ,A.eM,A.fb,A.f3,A.fj,A.de,A.ec,A.aI,A.dM,A.fa,A.ct,A.ej])
s(A.cv,A.D)
s(A.ay,A.cv)
r(A.d,[A.cQ,A.dU,A.bh,A.bi,A.bj,A.bk,A.bl,A.bm,A.bn,A.bo,A.bp,A.bq,A.br,A.bs,A.cN,A.al,A.a3,A.bO,A.bP,A.bQ,A.bR,A.bS,A.bT,A.bU,A.bV,A.bW,A.bX,A.bY,A.bZ,A.J])
r(A.cQ,[A.aO,A.cR,A.bJ,A.h8])
r(A.aO,[A.dH,A.df])
s(A.bv,A.cO)
r(A.bb,[A.cP,A.e3])
s(A.cU,A.cP)
s(A.ds,A.dJ)
r(A.b1,[A.eg,A.eh,A.f5,A.ic,A.ie,A.hh,A.fR,A.fQ,A.i5,A.ih])
r(A.f5,[A.f4,A.cb])
s(A.aA,A.an)
s(A.bI,A.aA)
r(A.eh,[A.id,A.h9,A.ha,A.hW,A.fN,A.fO,A.fP])
r(A.dm,[A.eR,A.a0])
r(A.a0,[A.e_,A.e1])
s(A.e0,A.e_)
s(A.dl,A.e0)
s(A.e2,A.e1)
s(A.ao,A.e2)
r(A.dl,[A.dg,A.dh])
r(A.ao,[A.di,A.dj,A.dk,A.dn,A.dp,A.dq,A.bM])
s(A.e4,A.fj)
s(A.dX,A.e3)
r(A.eg,[A.i2,A.i1,A.h0,A.h_,A.hf,A.he,A.hl,A.hM,A.hL,A.hK])
r(A.el,[A.hY,A.fA,A.fz,A.h5,A.fd])
r(A.aj,[A.cK,A.em,A.eN])
s(A.eO,A.de)
s(A.hU,A.hV)
r(A.em,[A.eP,A.fc])
s(A.h6,A.hY)
r(A.aI,[A.aQ,A.ey])
r(A.hR,[A.d7,A.cz,A.ef,A.fC,A.a9,A.ee,A.a2,A.cd,A.fY,A.cr,A.dC,A.ba,A.aC,A.ad,A.c1,A.X,A.av,A.c2,A.cx,A.eu,A.fI,A.d9,A.fG])
s(A.cI,A.ac)
s(A.fy,A.cI)
r(A.bF,[A.bE,A.cm])
r(A.dt,[A.fi,A.hd])
r(A.bs,[A.cL,A.cM])
s(A.ek,A.cN)
s(A.bt,A.as)
r(A.U,[A.aM,A.bx,A.bC,A.az,A.by,A.b6,A.bB,A.bz,A.bA,A.cg,A.ce,A.ch,A.cf])
r(A.fD,[A.fB,A.fF,A.fK,A.fM,A.eI,A.eX,A.hg,A.hj,A.hk,A.ho,A.hp,A.fh])
r(A.b4,[A.bw,A.cc])
s(A.h1,A.fE)
s(A.eA,A.dD)
s(A.eB,A.eY)
s(A.eC,A.dP)
s(A.eD,A.dT)
s(A.d8,A.aX)
r(A.a3,[A.d_,A.d0,A.d1,A.d2,A.d3,A.d4,A.ci,A.bD,A.cj,A.d5,A.ck,A.cl])
r(A.au,[A.du,A.dv,A.dw,A.dx,A.dy,A.dz,A.dA,A.dB,A.b9])
s(A.fp,A.cm)
t(A.cv,A.aT)
t(A.e_,A.D)
t(A.e0,A.ab)
t(A.e1,A.D)
t(A.e2,A.ab)})()
var v={G:typeof self!="undefined"?self:globalThis,typeUniverse:{eC:new Map(),tR:{},eT:{},tPV:{},sEA:[]},mangledGlobalNames:{i:"int",E:"double",l:"num",G:"String",ar:"bool",dr:"Null",r:"List",N:"Object",aP:"Map",V:"JSObject"},mangledNames:{},types:["~(a4)","i(i,dK,i)","i([i])","~(b7,bG,i)","O?()","al?()","~(i,i,i,i,i,aK)","@(@)","~(N?,N?)","@()","~(G,ak)","~(i,ar)","@(@,G)","@(G)","~(@,@)","~(i,U)","~(i)","ar(G)","aX?()","a4()","l(l,l,l,l)","l(l,l,l,l,l)","ar(al)","G(G)"],interceptorsByTag:null,leafTags:null,arrayRti:Symbol("$ti")}
A.ns(v.typeUniverse,JSON.parse('{"aN":"b8","eW":"b8","dL":"b8","pG":"bL","eF":{"ar":[],"H":[]},"db":{"H":[]},"dd":{"V":[]},"b8":{"V":[]},"u":{"r":["1"],"V":[],"d":["1"],"a5":["1"]},"eE":{"dF":[]},"fW":{"u":["1"],"r":["1"],"V":[],"d":["1"],"a5":["1"]},"cJ":{"y":["1"]},"dc":{"E":[],"l":[]},"da":{"E":[],"i":[],"l":[],"H":[]},"eG":{"E":[],"l":[],"H":[]},"cn":{"G":[],"jF":[],"a5":["@"],"H":[]},"cq":{"L":[]},"ay":{"D":["i"],"aT":["i"],"r":["i"],"d":["i"],"D.E":"i","aT.E":"i"},"cQ":{"d":["1"]},"aO":{"d":["1"]},"dH":{"aO":["1"],"d":["1"],"d.E":"1","aO.E":"1"},"bK":{"y":["1"]},"dU":{"d":["1"],"d.E":"1"},"dV":{"y":["1"]},"cR":{"d":["1"],"d.E":"1"},"cS":{"y":["1"]},"cv":{"D":["1"],"aT":["1"],"r":["1"],"d":["1"]},"cO":{"aP":["1","2"]},"dW":{"y":["1"]},"bv":{"cO":["1","2"],"aP":["1","2"]},"cP":{"bb":["1"],"d":["1"]},"cU":{"cP":["1"],"bb":["1"],"d":["1"]},"ds":{"L":[]},"eM":{"L":[]},"fb":{"L":[]},"b1":{"bu":[]},"eg":{"bu":[]},"eh":{"bu":[]},"f5":{"bu":[]},"f4":{"bu":[]},"cb":{"bu":[]},"f3":{"L":[]},"aA":{"an":["1","2"],"iA":["1","2"],"aP":["1","2"],"an.K":"1","an.V":"2"},"bJ":{"d":["1"],"d.E":"1"},"M":{"y":["1"]},"h8":{"d":["1"],"d.E":"1"},"a6":{"y":["1"]},"bI":{"aA":["1","2"],"an":["1","2"],"iA":["1","2"],"aP":["1","2"],"an.K":"1","an.V":"2"},"bL":{"V":[],"H":[]},"dm":{"V":[]},"eR":{"V":[],"H":[]},"a0":{"am":["1"],"V":[],"a5":["1"]},"dl":{"D":["E"],"a0":["E"],"r":["E"],"am":["E"],"V":[],"a5":["E"],"d":["E"],"ab":["E"]},"ao":{"D":["i"],"a0":["i"],"r":["i"],"am":["i"],"V":[],"a5":["i"],"d":["i"],"ab":["i"]},"dg":{"fH":[],"D":["E"],"a0":["E"],"r":["E"],"am":["E"],"V":[],"a5":["E"],"d":["E"],"ab":["E"],"H":[],"D.E":"E"},"dh":{"iq":[],"D":["E"],"a0":["E"],"r":["E"],"am":["E"],"V":[],"a5":["E"],"d":["E"],"ab":["E"],"H":[],"D.E":"E"},"di":{"ao":[],"bG":[],"D":["i"],"a0":["i"],"r":["i"],"am":["i"],"V":[],"a5":["i"],"d":["i"],"ab":["i"],"H":[],"D.E":"i"},"dj":{"ao":[],"iu":[],"D":["i"],"a0":["i"],"r":["i"],"am":["i"],"V":[],"a5":["i"],"d":["i"],"ab":["i"],"H":[],"D.E":"i"},"dk":{"ao":[],"iv":[],"D":["i"],"a0":["i"],"r":["i"],"am":["i"],"V":[],"a5":["i"],"d":["i"],"ab":["i"],"H":[],"D.E":"i"},"dn":{"ao":[],"hs":[],"D":["i"],"a0":["i"],"r":["i"],"am":["i"],"V":[],"a5":["i"],"d":["i"],"ab":["i"],"H":[],"D.E":"i"},"dp":{"ao":[],"dK":[],"D":["i"],"a0":["i"],"r":["i"],"am":["i"],"V":[],"a5":["i"],"d":["i"],"ab":["i"],"H":[],"D.E":"i"},"dq":{"ao":[],"D":["i"],"a0":["i"],"r":["i"],"am":["i"],"V":[],"a5":["i"],"d":["i"],"ab":["i"],"H":[],"D.E":"i"},"bM":{"ao":[],"aK":[],"D":["i"],"a0":["i"],"r":["i"],"am":["i"],"V":[],"a5":["i"],"d":["i"],"ab":["i"],"H":[],"D.E":"i"},"fj":{"L":[]},"e4":{"L":[]},"dX":{"bb":["1"],"d":["1"]},"dY":{"y":["1"]},"D":{"r":["1"],"d":["1"]},"an":{"aP":["1","2"]},"df":{"md":["1"],"aO":["1"],"d":["1"],"d.E":"1","aO.E":"1"},"dZ":{"y":["1"]},"bb":{"d":["1"]},"e3":{"bb":["1"],"d":["1"]},"cK":{"aj":["r<i>","G"],"aj.S":"r<i>"},"em":{"aj":["G","r<i>"]},"de":{"L":[]},"eO":{"L":[]},"eN":{"aj":["N?","G"],"aj.S":"N?"},"eP":{"aj":["G","r<i>"],"aj.S":"G"},"fc":{"aj":["G","r<i>"],"aj.S":"G"},"E":{"l":[]},"i":{"l":[]},"r":{"d":["1"]},"G":{"jF":[]},"ec":{"L":[]},"dJ":{"L":[]},"aI":{"L":[]},"aQ":{"L":[]},"ey":{"aQ":[],"L":[]},"dM":{"L":[]},"fa":{"L":[]},"ct":{"L":[]},"ej":{"L":[]},"eS":{"L":[]},"dG":{"L":[]},"c0":{"mh":[]},"d6":{"lm":[]},"bE":{"bF":[]},"fi":{"dt":[]},"cm":{"bF":[]},"hd":{"dt":[]},"I":{"y":["l"]},"bh":{"t":[],"d":["l"],"d.E":"l"},"bi":{"t":[],"d":["l"],"d.E":"l"},"bj":{"t":[],"d":["l"],"d.E":"l"},"bk":{"t":[],"d":["l"],"d.E":"l"},"bl":{"t":[],"d":["l"],"d.E":"l"},"bm":{"t":[],"d":["l"],"d.E":"l"},"bn":{"t":[],"d":["l"],"d.E":"l"},"bo":{"t":[],"d":["l"],"d.E":"l"},"bp":{"t":[],"d":["l"],"d.E":"l"},"bq":{"t":[],"d":["l"],"d.E":"l"},"br":{"t":[],"d":["l"],"d.E":"l"},"bs":{"t":[],"d":["l"],"d.E":"l"},"cL":{"t":[],"d":["l"],"d.E":"l"},"cM":{"t":[],"d":["l"],"d.E":"l"},"cN":{"t":[],"d":["l"],"d.E":"l"},"ek":{"t":[],"d":["l"],"d.E":"l"},"bt":{"as":[]},"aM":{"U":[]},"bx":{"U":[]},"bC":{"U":[]},"az":{"U":[]},"by":{"U":[]},"b6":{"U":[]},"bB":{"U":[]},"bz":{"U":[]},"bA":{"U":[]},"cg":{"U":[]},"ce":{"U":[]},"ch":{"U":[]},"cf":{"U":[]},"eq":{"O":[]},"ev":{"O":[]},"bw":{"b4":[]},"cc":{"b4":[]},"eK":{"O":[]},"eA":{"dD":[]},"eY":{"O":[]},"eB":{"O":[]},"f_":{"O":[]},"f0":{"O":[]},"f1":{"O":[]},"f2":{"O":[]},"f6":{"O":[]},"f9":{"O":[]},"eD":{"dT":[]},"aX":{"O":[]},"d8":{"aX":[],"O":[]},"al":{"d":["n"],"d.E":"n"},"a3":{"d":["n"]},"d_":{"a3":[],"d":["n"],"d.E":"n"},"d0":{"a3":[],"d":["n"],"d.E":"n"},"d1":{"a3":[],"d":["n"],"d.E":"n"},"d2":{"a3":[],"d":["n"],"d.E":"n"},"d3":{"a3":[],"d":["n"],"d.E":"n"},"d4":{"a3":[],"d":["n"],"d.E":"n"},"ci":{"a3":[],"d":["n"],"d.E":"n"},"bD":{"a3":[],"d":["n"],"d.E":"n"},"cj":{"a3":[],"d":["n"],"d.E":"n"},"d5":{"a3":[],"d":["n"],"d.E":"n"},"ck":{"a3":[],"d":["n"],"d.E":"n"},"cl":{"a3":[],"d":["n"],"d.E":"n"},"du":{"au":[]},"dv":{"au":[]},"dw":{"au":[]},"dx":{"au":[]},"dy":{"au":[]},"dz":{"au":[]},"dA":{"au":[]},"dB":{"au":[]},"b9":{"au":[]},"bO":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"bP":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"bQ":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"bR":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"bS":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"bT":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"bU":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"bV":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"bW":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"bX":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"bY":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"bZ":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"J":{"n":[],"t":[],"d":["l"],"y":["n"],"d.E":"l"},"fp":{"bF":[]},"iv":{"r":["i"],"d":["i"]},"aK":{"r":["i"],"d":["i"]},"mk":{"r":["i"],"d":["i"]},"bG":{"r":["i"],"d":["i"]},"hs":{"r":["i"],"d":["i"]},"iu":{"r":["i"],"d":["i"]},"dK":{"r":["i"],"d":["i"]},"fH":{"r":["E"],"d":["E"]},"iq":{"r":["E"],"d":["E"]},"n":{"t":[],"y":["n"],"d":["l"]}}'))
A.nr(v.typeUniverse,JSON.parse('{"cQ":1,"cv":1,"a0":1,"e3":1,"el":2}'))
var u=(function rtii(){var t=A.W
return{W:t("cK"),G:t("t"),k:t("L"),v:t("fH"),Z:t("bu"),f:t("cV"),x:t("er"),ak:t("es"),fa:t("cW"),gx:t("ew"),P:t("ak"),r:t("U"),cc:t("al"),I:t("a3"),Q:t("bD"),dQ:t("bG"),l:t("d<E>"),hf:t("d<@>"),Y:t("d<i>"),eB:t("u<ei>"),b:t("u<pC>"),A:t("u<cV>"),g:t("u<al>"),b7:t("u<b7>"),M:t("u<r<r<r<i>>>>"),o:t("u<r<r<i>>>"),cJ:t("u<r<aK>>"),S:t("u<r<i>>"),d:t("u<dD>"),cE:t("u<pJ>"),s:t("u<G>"),aU:t("u<f8>"),h:t("u<aK>"),ao:t("u<aV>"),F:t("u<ff>"),J:t("u<dT>"),gn:t("u<fk>"),e8:t("u<cy>"),cO:t("u<@>"),t:t("u<i>"),f8:t("u<eJ?>"),cA:t("u<l>"),z:t("u<~(a4)>"),e:t("a5<@>"),T:t("db"),m:t("V"),O:t("aN"),ez:t("am<@>"),c:t("b7"),ha:t("df<G>"),gS:t("r<r<aV>>"),B:t("r<dN>"),e6:t("r<aV>"),eQ:t("r<dQ>"),db:t("r<dR>"),R:t("r<dS>"),j:t("r<@>"),L:t("r<i>"),C:t("r<b4?>"),by:t("r<aK?>"),ck:t("aP<G,G>"),eO:t("aP<@,@>"),bc:t("ao"),gu:t("a0<@>"),bm:t("bM"),a:t("dr"),K:t("N"),dv:t("n"),fh:t("pI"),b8:t("aQ"),i:t("cs"),gT:t("pK"),N:t("G"),cV:t("f7"),dm:t("H"),p:t("aK"),bI:t("dL"),dd:t("dN"),fD:t("aV"),ai:t("dQ"),w:t("dR"),dE:t("dS"),U:t("dU<G>"),y:t("ar"),bB:t("ar(G)"),V:t("E"),cp:t("@"),q:t("i"),_:t("O?"),eH:t("jg<dr>?"),fe:t("b4?"),H:t("al?"),bC:t("bG?"),an:t("V?"),eg:t("r<i>?"),eA:t("r<b4?>?"),di:t("r<i?>?"),cZ:t("aP<G,G>?"),X:t("N?"),u:t("G?"),D:t("aK?"),eW:t("dO?"),dP:t("fg?"),g2:t("aX?"),br:t("fn?"),fQ:t("ar?"),cD:t("E?"),h6:t("i?"),cg:t("l?"),bJ:t("~(i)?"),e7:t("~(i,ar)?"),n:t("l"),E:t("~(b7,bG,i)"),d6:t("~(i,ar)")}})();(function constants(){var t=hunkHelpers.makeConstList
B.bU=J.ez.prototype
B.c=J.u.prototype
B.a=J.da.prototype
B.b=J.dc.prototype
B.l=J.cn.prototype
B.bW=J.aN.prototype
B.bX=J.dd.prototype
B.L=A.dg.prototype
B.a_=A.dh.prototype
B.a0=A.di.prototype
B.M=A.dj.prototype
B.a9=A.dk.prototype
B.N=A.dn.prototype
B.n=A.dp.prototype
B.e=A.bM.prototype
B.bi=J.eW.prototype
B.ac=J.dL.prototype
B.af=new A.ee(0,"direct")
B.bv=new A.ee(1,"alpha")
B.P=new A.ef(0,"littleEndian")
B.ag=new A.ef(1,"bigEndian")
B.bx=new A.fA()
B.ah=new A.cK()
B.bw=new A.fz()
B.by=new A.cS(A.W("cS<0&>"))
B.ai=function getTagFallback(o) {
  var s = Object.prototype.toString.call(o);
  return s.substring(8, s.length - 1);
}
B.bz=function() {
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
B.bE=function(getTagFallback) {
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
B.bA=function(hooks) {
  if (typeof dartExperimentalFixupGetTag != "function") return hooks;
  hooks.getTag = dartExperimentalFixupGetTag(hooks.getTag);
}
B.bD=function(hooks) {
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
B.bC=function(hooks) {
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
B.bB=function(hooks) {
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
B.aj=function(hooks) { return hooks; }

B.ak=new A.eN()
B.al=new A.eP()
B.bF=new A.eS()
B.Q=new A.hm()
B.bG=new A.fc()
B.R=new A.fm()
B.bH=new A.fo()
B.am=new A.fC(4,"luminance")
B.C=new A.ek(4294967295)
B.bI=new A.fG(2,"both")
B.bJ=new A.ac("",null,null)
B.bK=new A.ac("Invalid Huffman code length",null,null)
B.bL=new A.ac("Choose a photo up to 2 MB.",null,null)
B.an=new A.ac("This photo could not be processed.",null,null)
B.bM=new A.ac("Incomplete Huffman table",null,null)
B.bN=new A.ac("This photo could not be processed within 2 MB.",null,null)
B.bO=new A.ac("Oversubscribed Huffman table",null,null)
B.bP=new A.ac("Choose a JPEG, PNG or WebP photo.",null,null)
B.v=new A.a9(0,"uint1")
B.w=new A.a9(1,"uint2")
B.x=new A.a9(10,"float32")
B.y=new A.a9(11,"float64")
B.z=new A.a9(2,"uint4")
B.h=new A.a9(3,"uint8")
B.k=new A.a9(4,"uint16")
B.D=new A.a9(5,"uint32")
B.E=new A.a9(6,"int8")
B.F=new A.a9(7,"int16")
B.G=new A.a9(8,"int32")
B.A=new A.a9(9,"float16")
B.H=new A.fI(2,"sequence")
B.I=new A.eu(0,"none")
B.bQ=new A.eu(1,"deflate")
B.ao=new A.cd(2,"cur")
B.d=new A.a2(0,"none")
B.ap=new A.a2(1,"byte")
B.aq=new A.a2(10,"sRational")
B.ar=new A.a2(11,"single")
B.as=new A.a2(12,"double")
B.at=new A.a2(13,"ifd")
B.i=new A.a2(2,"ascii")
B.f=new A.a2(3,"short")
B.j=new A.a2(4,"long")
B.o=new A.a2(5,"rational")
B.au=new A.a2(6,"sByte")
B.t=new A.a2(7,"undefined")
B.av=new A.a2(8,"sShort")
B.aw=new A.a2(9,"sLong")
B.S=new A.d7(0,"gzip")
B.u=new A.d7(1,"zlib")
B.bT=new A.d7(2,"raw")
B.q=new A.d9(0,"nearest")
B.bV=new A.d9(1,"linear")
B.ax=new A.d9(3,"average")
B.T=new A.fY(0,"yuv444")
B.bY=new A.h5(null)
B.bZ=new A.h6(!1)
B.U=t([0,2,8],u.t)
B.bR=new A.cd(0,"invalid")
B.bS=new A.cd(1,"ico")
B.c0=t([B.bR,B.bS,B.ao],A.W("u<cd>"))
B.ay=t([252,243,207,63],u.t)
B.i9=new A.cr(0,"none")
B.ia=new A.cr(1,"background")
B.ib=new A.cr(2,"previous")
B.az=t([B.i9,B.ia,B.ib],A.W("u<cr>"))
B.aA=t([0,0,2,1,3,3,2,4,3,5,5,4,4,0,0,1,125],u.t)
B.aB=t([2,3,7],u.t)
B.ck=t([3,3,11],u.t)
B.a7=t([128,128,128,128,128,128,128,128,128,128,128],u.t)
B.aE=t([B.a7,B.a7,B.a7],u.S)
B.cX=t([253,136,254,255,228,219,128,128,128,128,128],u.t)
B.dP=t([189,129,242,255,227,213,255,219,128,128,128],u.t)
B.dU=t([106,126,227,252,214,209,255,255,128,128,128],u.t)
B.ff=t([B.cX,B.dP,B.dU],u.S)
B.fm=t([1,98,248,255,236,226,255,255,128,128,128],u.t)
B.co=t([181,133,238,254,221,234,255,154,128,128,128],u.t)
B.cm=t([78,134,202,247,198,180,255,219,128,128,128],u.t)
B.fK=t([B.fm,B.co,B.cm],u.S)
B.cS=t([1,185,249,255,243,255,128,128,128,128,128],u.t)
B.fj=t([184,150,247,255,236,224,128,128,128,128,128],u.t)
B.hy=t([77,110,216,255,236,230,128,128,128,128,128],u.t)
B.eM=t([B.cS,B.fj,B.hy],u.S)
B.eU=t([1,101,251,255,241,255,128,128,128,128,128],u.t)
B.cV=t([170,139,241,252,236,209,255,255,128,128,128],u.t)
B.f_=t([37,116,196,243,228,255,255,255,128,128,128],u.t)
B.cG=t([B.eU,B.cV,B.f_],u.S)
B.e5=t([1,204,254,255,245,255,128,128,128,128,128],u.t)
B.hM=t([207,160,250,255,238,128,128,128,128,128,128],u.t)
B.hL=t([102,103,231,255,211,171,128,128,128,128,128],u.t)
B.df=t([B.e5,B.hM,B.hL],u.S)
B.cA=t([1,152,252,255,240,255,128,128,128,128,128],u.t)
B.hR=t([177,135,243,255,234,225,128,128,128,128,128],u.t)
B.eH=t([80,129,211,255,194,224,128,128,128,128,128],u.t)
B.fe=t([B.cA,B.hR,B.eH],u.S)
B.aI=t([1,1,255,128,128,128,128,128,128,128,128],u.t)
B.fB=t([246,1,255,128,128,128,128,128,128,128,128],u.t)
B.es=t([255,128,128,128,128,128,128,128,128,128,128],u.t)
B.i_=t([B.aI,B.fB,B.es],u.S)
B.d9=t([B.aE,B.ff,B.fK,B.eM,B.cG,B.df,B.fe,B.i_],u.o)
B.hA=t([198,35,237,223,193,187,162,160,145,155,62],u.t)
B.cW=t([131,45,198,221,172,176,220,157,252,221,1],u.t)
B.hz=t([68,47,146,208,149,167,221,162,255,223,128],u.t)
B.ee=t([B.hA,B.cW,B.hz],u.S)
B.fL=t([1,149,241,255,221,224,255,255,128,128,128],u.t)
B.h_=t([184,141,234,253,222,220,255,199,128,128,128],u.t)
B.eo=t([81,99,181,242,176,190,249,202,255,255,128],u.t)
B.hm=t([B.fL,B.h_,B.eo],u.S)
B.hd=t([1,129,232,253,214,197,242,196,255,255,128],u.t)
B.hJ=t([99,121,210,250,201,198,255,202,128,128,128],u.t)
B.fg=t([23,91,163,242,170,187,247,210,255,255,128],u.t)
B.eu=t([B.hd,B.hJ,B.fg],u.S)
B.dv=t([1,200,246,255,234,255,128,128,128,128,128],u.t)
B.ha=t([109,178,241,255,231,245,255,255,128,128,128],u.t)
B.cd=t([44,130,201,253,205,192,255,255,128,128,128],u.t)
B.hq=t([B.dv,B.ha,B.cd],u.S)
B.cu=t([1,132,239,251,219,209,255,165,128,128,128],u.t)
B.c1=t([94,136,225,251,218,190,255,255,128,128,128],u.t)
B.hf=t([22,100,174,245,186,161,255,199,128,128,128],u.t)
B.eS=t([B.cu,B.c1,B.hf],u.S)
B.fZ=t([1,182,249,255,232,235,128,128,128,128,128],u.t)
B.f8=t([124,143,241,255,227,234,128,128,128,128,128],u.t)
B.dM=t([35,77,181,251,193,211,255,205,128,128,128],u.t)
B.dW=t([B.fZ,B.f8,B.dM],u.S)
B.i0=t([1,157,247,255,236,231,255,255,128,128,128],u.t)
B.d8=t([121,141,235,255,225,227,255,255,128,128,128],u.t)
B.hb=t([45,99,188,251,195,217,255,224,128,128,128],u.t)
B.cF=t([B.i0,B.d8,B.hb],u.S)
B.c2=t([1,1,251,255,213,255,128,128,128,128,128],u.t)
B.cf=t([203,1,248,255,255,128,128,128,128,128,128],u.t)
B.h0=t([137,1,177,255,224,255,128,128,128,128,128],u.t)
B.cB=t([B.c2,B.cf,B.h0],u.S)
B.fS=t([B.ee,B.hm,B.eu,B.hq,B.eS,B.dW,B.cF,B.cB],u.o)
B.dj=t([253,9,248,251,207,208,255,192,128,128,128],u.t)
B.fC=t([175,13,224,243,193,185,249,198,255,255,128],u.t)
B.hZ=t([73,17,171,221,161,179,236,167,255,234,128],u.t)
B.fu=t([B.dj,B.fC,B.hZ],u.S)
B.fP=t([1,95,247,253,212,183,255,255,128,128,128],u.t)
B.eA=t([239,90,244,250,211,209,255,255,128,128,128],u.t)
B.hx=t([155,77,195,248,188,195,255,255,128,128,128],u.t)
B.fY=t([B.fP,B.eA,B.hx],u.S)
B.e7=t([1,24,239,251,218,219,255,205,128,128,128],u.t)
B.fE=t([201,51,219,255,196,186,128,128,128,128,128],u.t)
B.ez=t([69,46,190,239,201,218,255,228,128,128,128],u.t)
B.fN=t([B.e7,B.fE,B.ez],u.S)
B.dS=t([1,191,251,255,255,128,128,128,128,128,128],u.t)
B.eY=t([223,165,249,255,213,255,128,128,128,128,128],u.t)
B.fl=t([141,124,248,255,255,128,128,128,128,128,128],u.t)
B.hc=t([B.dS,B.eY,B.fl],u.S)
B.eg=t([1,16,248,255,255,128,128,128,128,128,128],u.t)
B.d6=t([190,36,230,255,236,255,128,128,128,128,128],u.t)
B.cY=t([149,1,255,128,128,128,128,128,128,128,128],u.t)
B.cv=t([B.eg,B.d6,B.cY],u.S)
B.fi=t([1,226,255,128,128,128,128,128,128,128,128],u.t)
B.fx=t([247,192,255,128,128,128,128,128,128,128,128],u.t)
B.hw=t([240,128,255,128,128,128,128,128,128,128,128],u.t)
B.ch=t([B.fi,B.fx,B.hw],u.S)
B.hp=t([1,134,252,255,255,128,128,128,128,128,128],u.t)
B.f7=t([213,62,250,255,255,128,128,128,128,128,128],u.t)
B.hP=t([55,93,255,128,128,128,128,128,128,128,128],u.t)
B.fh=t([B.hp,B.f7,B.hP],u.S)
B.cO=t([B.fu,B.fY,B.fN,B.hc,B.cv,B.ch,B.fh,B.aE],u.o)
B.f9=t([202,24,213,235,186,191,220,160,240,175,255],u.t)
B.cU=t([126,38,182,232,169,184,228,174,255,187,128],u.t)
B.cx=t([61,46,138,219,151,178,240,170,255,216,128],u.t)
B.fW=t([B.f9,B.cU,B.cx],u.S)
B.eG=t([1,112,230,250,199,191,247,159,255,255,128],u.t)
B.cE=t([166,109,228,252,211,215,255,174,128,128,128],u.t)
B.eW=t([39,77,162,232,172,180,245,178,255,255,128],u.t)
B.fU=t([B.eG,B.cE,B.eW],u.S)
B.eI=t([1,52,220,246,198,199,249,220,255,255,128],u.t)
B.dd=t([124,74,191,243,183,193,250,221,255,255,128],u.t)
B.dL=t([24,71,130,219,154,170,243,182,255,255,128],u.t)
B.fT=t([B.eI,B.dd,B.dL],u.S)
B.dJ=t([1,182,225,249,219,240,255,224,128,128,128],u.t)
B.hO=t([149,150,226,252,216,205,255,171,128,128,128],u.t)
B.i4=t([28,108,170,242,183,194,254,223,255,255,128],u.t)
B.hH=t([B.dJ,B.hO,B.i4],u.S)
B.i5=t([1,81,230,252,204,203,255,192,128,128,128],u.t)
B.h7=t([123,102,209,247,188,196,255,233,128,128,128],u.t)
B.hu=t([20,95,153,243,164,173,255,203,128,128,128],u.t)
B.h8=t([B.i5,B.h7,B.hu],u.S)
B.el=t([1,222,248,255,216,213,128,128,128,128,128],u.t)
B.f6=t([168,175,246,252,235,205,255,255,128,128,128],u.t)
B.dO=t([47,116,215,255,211,212,255,255,128,128,128],u.t)
B.d2=t([B.el,B.f6,B.dO],u.S)
B.ek=t([1,121,236,253,212,214,255,255,128,128,128],u.t)
B.eJ=t([141,84,213,252,201,202,255,219,128,128,128],u.t)
B.fs=t([42,80,160,240,162,185,255,205,128,128,128],u.t)
B.dY=t([B.ek,B.eJ,B.fs],u.S)
B.hV=t([244,1,255,128,128,128,128,128,128,128,128],u.t)
B.c_=t([238,1,255,128,128,128,128,128,128,128,128],u.t)
B.fy=t([B.aI,B.hV,B.c_],u.S)
B.cb=t([B.fW,B.fU,B.fT,B.hH,B.h8,B.d2,B.dY,B.fy],u.o)
B.cw=t([B.d9,B.fS,B.cO,B.cb],u.M)
B.aC=t([63,207,243,252],u.t)
B.cL=t([17,18,24,47,99,99,99,99,18,21,26,66,99,99,99,99,24,26,56,99,99,99,99,99,47,66,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99,99],u.t)
B.V=t([0,1,2,3,4,5,6,7,8,9,10,11],u.t)
B.cZ=t([8,16],u.t)
B.c8=t([173,148,140],u.t)
B.c9=t([176,155,140,135],u.t)
B.c7=t([180,157,141,134,130],u.t)
B.ce=t([254,254,243,230,196,177,153,140,133,130,129],u.t)
B.aD=t([B.c8,B.c9,B.c7,B.ce],u.S)
B.aF=t([1,1.387039845,1.306562965,1.175875602,1,0.785694958,0.5411961,0.275899379],A.W("u<E>"))
B.aG=t([1,2,3,0,4,17,5,18,33,49,65,6,19,81,97,7,34,113,20,50,129,145,161,8,35,66,177,193,21,82,209,240,36,51,98,114,130,9,10,22,23,24,25,26,37,38,39,40,41,42,52,53,54,55,56,57,58,67,68,69,70,71,72,73,74,83,84,85,86,87,88,89,90,99,100,101,102,103,104,105,106,115,116,117,118,119,120,121,122,131,132,133,134,135,136,137,138,146,147,148,149,150,151,152,153,154,162,163,164,165,166,167,168,169,170,178,179,180,181,182,183,184,185,186,194,195,196,197,198,199,200,201,202,210,211,212,213,214,215,216,217,218,225,226,227,228,229,230,231,232,233,234,241,242,243,244,245,246,247,248,249,250],u.t)
B.m=t([0,1,1,2,4,8,1,1,2,4,8,4,8,4],u.t)
B.aH=t([2954,2956,2958,2962,2970,2986,3018,3082,3212,3468,3980,5004],u.t)
B.aJ=t([280,256,256,256,40],u.t)
B.J=t([0,1,5,6,14,15,27,28,2,4,7,13,16,26,29,42,3,8,12,17,25,30,41,43,9,11,18,24,31,40,44,53,10,19,23,32,39,45,52,54,20,22,33,38,46,51,55,60,21,34,37,47,50,56,59,61,35,36,48,49,57,58,62,63],u.t)
B.a4=t([4,5,6,7,8,9,10,10,11,12,13,14,15,16,17,17,18,19,20,20,21,21,22,22,23,23,24,25,25,26,27,28,29,30,31,32,33,34,35,36,37,37,38,39,40,41,42,43,44,45,46,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,76,77,78,79,80,81,82,83,84,85,86,87,88,89,91,93,95,96,98,100,101,102,104,106,108,110,112,114,116,118,122,124,126,128,130,132,134,136,138,140,143,145,148,151,154,157],u.t)
B.aK=t([24,7,23,25,40,6,39,41,22,26,38,42,56,5,55,57,21,27,54,58,37,43,72,4,71,73,20,28,53,59,70,74,36,44,88,69,75,52,60,3,87,89,19,29,86,90,35,45,68,76,85,91,51,61,104,2,103,105,18,30,102,106,34,46,84,92,67,77,101,107,50,62,120,1,119,121,83,93,17,31,100,108,66,78,118,122,33,47,117,123,49,63,99,109,82,94,0,116,124,65,79,16,32,98,110,48,115,125,81,95,64,114,126,97,111,80,113,127,96,112],u.t)
B.a5=t([4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,60,62,64,66,68,70,72,74,76,78,80,82,84,86,88,90,92,94,96,98,100,102,104,106,108,110,112,114,116,119,122,125,128,131,134,137,140,143,146,149,152,155,158,161,164,167,170,173,177,181,185,189,193,197,201,205,209,213,217,221,225,229,234,239,245,249,254,259,264,269,274,279,284],u.t)
B.aL=t([0,0,2,1,2,4,4,3,4,7,5,4,4,0,1,2,119],u.t)
B.aM=t([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],u.t)
B.aN=t([254,253,251,247,239,223,191,127],u.t)
B.a6=t([A.p9(),A.p1(),A.pg(),A.pe(),A.pb(),A.pa(),A.pc()],u.z)
B.bp=new A.X(0,"whiteIsZero")
B.iK=new A.X(1,"blackIsZero")
B.iR=new A.X(2,"rgb")
B.bq=new A.X(3,"palette")
B.iS=new A.X(4,"transparencyMask")
B.iT=new A.X(5,"cmyk")
B.iU=new A.X(6,"yCbCr")
B.iV=new A.X(7,"reserved7")
B.iW=new A.X(8,"cieLab")
B.iX=new A.X(9,"iccLab")
B.iL=new A.X(10,"ituLab")
B.iM=new A.X(11,"logL")
B.iN=new A.X(12,"logLuv")
B.iO=new A.X(13,"colorFilterArray")
B.iP=new A.X(14,"linearRaw")
B.iQ=new A.X(15,"depth")
B.ab=new A.X(16,"unknown")
B.aP=t([B.bp,B.iK,B.iR,B.bq,B.iS,B.iT,B.iU,B.iV,B.iW,B.iX,B.iL,B.iM,B.iN,B.iO,B.iP,B.iQ,B.ab],A.W("u<X>"))
B.aR=t([0,0,3,1,1,1,1,1,1,1,1,1,0,0,0,0,0],u.t)
B.i7=new A.dC(0,"source")
B.i8=new A.dC(1,"over")
B.aS=t([B.i7,B.i8],A.W("u<dC>"))
B.iA=new A.c1(0,"invalid")
B.bm=new A.c1(1,"uint")
B.iB=new A.c1(2,"int")
B.iC=new A.c1(3,"float")
B.aT=t([B.iA,B.bm,B.iB,B.iC],A.W("u<c1>"))
B.aU=t([17,18,0,1,2,3,4,5,16,6,7,8,9,10,11,12,13,14,15],u.t)
B.W=t([-0.0,1,-1,2,-2,3,4,6,-3,5,-4,-5,-6,7,-7,8,-8,-9],u.t)
B.aV=t([B.d,B.ap,B.i,B.f,B.j,B.o,B.au,B.t,B.av,B.aw,B.aq,B.ar,B.as,B.at],A.W("u<a2>"))
B.aW=t([0,1,4,8,5,2,3,6,9,12,13,10,7,11,14,15],u.t)
B.fp=t([231,120,48,89,115,113,120,152,112],u.t)
B.cc=t([152,179,64,126,170,118,46,70,95],u.t)
B.ey=t([175,69,143,80,85,82,72,155,103],u.t)
B.cr=t([56,58,10,171,218,189,17,13,152],u.t)
B.eV=t([114,26,17,163,44,195,21,10,173],u.t)
B.f5=t([121,24,80,195,26,62,44,64,85],u.t)
B.eR=t([144,71,10,38,171,213,144,34,26],u.t)
B.hh=t([170,46,55,19,136,160,33,206,71],u.t)
B.dw=t([63,20,8,114,114,208,12,9,226],u.t)
B.e6=t([81,40,11,96,182,84,29,16,36],u.t)
B.c3=t([B.fp,B.cc,B.ey,B.cr,B.eV,B.f5,B.eR,B.hh,B.dw,B.e6],u.S)
B.d5=t([134,183,89,137,98,101,106,165,148],u.t)
B.h2=t([72,187,100,130,157,111,32,75,80],u.t)
B.fc=t([66,102,167,99,74,62,40,234,128],u.t)
B.cg=t([41,53,9,178,241,141,26,8,107],u.t)
B.e2=t([74,43,26,146,73,166,49,23,157],u.t)
B.dE=t([65,38,105,160,51,52,31,115,128],u.t)
B.dH=t([104,79,12,27,217,255,87,17,7],u.t)
B.ew=t([87,68,71,44,114,51,15,186,23],u.t)
B.fV=t([47,41,14,110,182,183,21,17,194],u.t)
B.fA=t([66,45,25,102,197,189,23,18,22],u.t)
B.hv=t([B.d5,B.h2,B.fc,B.cg,B.e2,B.dE,B.dH,B.ew,B.fV,B.fA],u.S)
B.fo=t([88,88,147,150,42,46,45,196,205],u.t)
B.eX=t([43,97,183,117,85,38,35,179,61],u.t)
B.dN=t([39,53,200,87,26,21,43,232,171],u.t)
B.er=t([56,34,51,104,114,102,29,93,77],u.t)
B.eN=t([39,28,85,171,58,165,90,98,64],u.t)
B.dA=t([34,22,116,206,23,34,43,166,73],u.t)
B.c4=t([107,54,32,26,51,1,81,43,31],u.t)
B.hk=t([68,25,106,22,64,171,36,225,114],u.t)
B.d4=t([34,19,21,102,132,188,16,76,124],u.t)
B.hE=t([62,18,78,95,85,57,50,48,51],u.t)
B.dh=t([B.fo,B.eX,B.dN,B.er,B.eN,B.dA,B.c4,B.hk,B.d4,B.hE],u.S)
B.eK=t([193,101,35,159,215,111,89,46,111],u.t)
B.cN=t([60,148,31,172,219,228,21,18,111],u.t)
B.ct=t([112,113,77,85,179,255,38,120,114],u.t)
B.hB=t([40,42,1,196,245,209,10,25,109],u.t)
B.ei=t([88,43,29,140,166,213,37,43,154],u.t)
B.dC=t([61,63,30,155,67,45,68,1,209],u.t)
B.dT=t([100,80,8,43,154,1,51,26,71],u.t)
B.cj=t([142,78,78,16,255,128,34,197,171],u.t)
B.eF=t([41,40,5,102,211,183,4,1,221],u.t)
B.dn=t([51,50,17,168,209,192,23,25,82],u.t)
B.dg=t([B.eK,B.cN,B.ct,B.hB,B.ei,B.dC,B.dT,B.cj,B.eF,B.dn],u.S)
B.dK=t([138,31,36,171,27,166,38,44,229],u.t)
B.de=t([67,87,58,169,82,115,26,59,179],u.t)
B.fJ=t([63,59,90,180,59,166,93,73,154],u.t)
B.hs=t([40,40,21,116,143,209,34,39,175],u.t)
B.cl=t([47,15,16,183,34,223,49,45,183],u.t)
B.cT=t([46,17,33,183,6,98,15,32,183],u.t)
B.i6=t([57,46,22,24,128,1,54,17,37],u.t)
B.dV=t([65,32,73,115,28,128,23,128,205],u.t)
B.fb=t([40,3,9,115,51,192,18,6,223],u.t)
B.e0=t([87,37,9,115,59,77,64,21,47],u.t)
B.eE=t([B.dK,B.de,B.fJ,B.hs,B.cl,B.cT,B.i6,B.dV,B.fb,B.e0],u.S)
B.hU=t([104,55,44,218,9,54,53,130,226],u.t)
B.cD=t([64,90,70,205,40,41,23,26,57],u.t)
B.fI=t([54,57,112,184,5,41,38,166,213],u.t)
B.dB=t([30,34,26,133,152,116,10,32,134],u.t)
B.fv=t([39,19,53,221,26,114,32,73,255],u.t)
B.dl=t([31,9,65,234,2,15,1,118,73],u.t)
B.eD=t([75,32,12,51,192,255,160,43,51],u.t)
B.dD=t([88,31,35,67,102,85,55,186,85],u.t)
B.eb=t([56,21,23,111,59,205,45,37,192],u.t)
B.ec=t([55,38,70,124,73,102,1,34,98],u.t)
B.hY=t([B.hU,B.cD,B.fI,B.dB,B.fv,B.dl,B.eD,B.dD,B.eb,B.ec],u.S)
B.ea=t([125,98,42,88,104,85,117,175,82],u.t)
B.dG=t([95,84,53,89,128,100,113,101,45],u.t)
B.f0=t([75,79,123,47,51,128,81,171,1],u.t)
B.cC=t([57,17,5,71,102,57,53,41,49],u.t)
B.fD=t([38,33,13,121,57,73,26,1,85],u.t)
B.hN=t([41,10,67,138,77,110,90,47,114],u.t)
B.eB=t([115,21,2,10,102,255,166,23,6],u.t)
B.d7=t([101,29,16,10,85,128,101,196,26],u.t)
B.dR=t([57,18,10,102,102,213,34,20,43],u.t)
B.eh=t([117,20,15,36,163,128,68,1,26],u.t)
B.ev=t([B.ea,B.dG,B.f0,B.cC,B.fD,B.hN,B.eB,B.d7,B.dR,B.eh],u.S)
B.dZ=t([102,61,71,37,34,53,31,243,192],u.t)
B.hK=t([69,60,71,38,73,119,28,222,37],u.t)
B.e1=t([68,45,128,34,1,47,11,245,171],u.t)
B.c6=t([62,17,19,70,146,85,55,62,70],u.t)
B.i2=t([37,43,37,154,100,163,85,160,1],u.t)
B.hI=t([63,9,92,136,28,64,32,201,85],u.t)
B.h5=t([75,15,9,9,64,255,184,119,16],u.t)
B.dc=t([86,6,28,5,64,255,25,248,1],u.t)
B.fz=t([56,8,17,132,137,255,55,116,128],u.t)
B.cy=t([58,15,20,82,135,57,26,121,40],u.t)
B.eQ=t([B.dZ,B.hK,B.e1,B.c6,B.i2,B.hI,B.h5,B.dc,B.fz,B.cy],u.S)
B.f3=t([164,50,31,137,154,133,25,35,218],u.t)
B.db=t([51,103,44,131,131,123,31,6,158],u.t)
B.hG=t([86,40,64,135,148,224,45,183,128],u.t)
B.ex=t([22,26,17,131,240,154,14,1,209],u.t)
B.cQ=t([45,16,21,91,64,222,7,1,197],u.t)
B.ht=t([56,21,39,155,60,138,23,102,213],u.t)
B.hX=t([83,12,13,54,192,255,68,47,28],u.t)
B.fd=t([85,26,85,85,128,128,32,146,171],u.t)
B.et=t([18,11,7,63,144,171,4,4,246],u.t)
B.di=t([35,27,10,146,174,171,12,26,128],u.t)
B.em=t([B.f3,B.db,B.hG,B.ex,B.cQ,B.ht,B.hX,B.fd,B.et,B.di],u.S)
B.fR=t([190,80,35,99,180,80,126,54,45],u.t)
B.hg=t([85,126,47,87,176,51,41,20,32],u.t)
B.fF=t([101,75,128,139,118,146,116,128,85],u.t)
B.h1=t([56,41,15,176,236,85,37,9,62],u.t)
B.cz=t([71,30,17,119,118,255,17,18,138],u.t)
B.eP=t([101,38,60,138,55,70,43,26,142],u.t)
B.ep=t([146,36,19,30,171,255,97,27,20],u.t)
B.fn=t([138,45,61,62,219,1,81,188,64],u.t)
B.hC=t([32,41,20,117,151,142,20,21,163],u.t)
B.hi=t([112,19,12,61,195,128,48,4,24],u.t)
B.fM=t([B.fR,B.hg,B.fF,B.h1,B.cz,B.eP,B.ep,B.fn,B.hC,B.hi],u.S)
B.aX=t([B.c3,B.hv,B.dh,B.dg,B.eE,B.hY,B.ev,B.eQ,B.em,B.fM],u.o)
B.aa=new A.ad(0,"none")
B.bk=new A.ad(1,"palette")
B.it=new A.ad(2,"rgb")
B.iu=new A.ad(3,"gray")
B.iv=new A.ad(4,"reserved4")
B.iw=new A.ad(5,"reserved5")
B.ix=new A.ad(6,"reserved6")
B.iy=new A.ad(7,"reserved7")
B.iz=new A.ad(8,"reserved8")
B.bl=new A.ad(9,"paletteRle")
B.ir=new A.ad(10,"rgbRle")
B.is=new A.ad(11,"grayRle")
B.aY=t([B.aa,B.bk,B.it,B.iu,B.iv,B.iw,B.ix,B.iy,B.iz,B.bl,B.ir,B.is],A.W("u<ad>"))
B.aZ=t([0,1,2,3,17,4,5,33,49,6,18,65,81,7,97,113,19,34,50,129,8,20,66,145,161,177,193,9,35,51,82,240,21,98,114,209,10,22,36,52,225,37,241,23,24,25,26,38,39,40,41,42,53,54,55,56,57,58,67,68,69,70,71,72,73,74,83,84,85,86,87,88,89,90,99,100,101,102,103,104,105,106,115,116,117,118,119,120,121,122,130,131,132,133,134,135,136,137,138,146,147,148,149,150,151,152,153,154,162,163,164,165,166,167,168,169,170,178,179,180,181,182,183,184,185,186,194,195,196,197,198,199,200,201,202,210,211,212,213,214,215,216,217,218,226,227,228,229,230,231,232,233,234,242,243,244,245,246,247,248,249,250],u.t)
B.eZ=t([0,1,1,1,0],u.t)
B.b_=t([A.oU(),A.p0(),A.p2(),A.oW(),A.oZ(),A.p4(),A.oY(),A.p3(),A.oV(),A.oX()],u.z)
B.fk=t([16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99],u.t)
B.b0=t([127,127,191,127,159,191,223,127,143,159,175,191,207,223,239,127,135,143,151,159,167,175,183,191,199,207,215,223,231,239,247,127,131,135,139,143,147,151,155,159,163,167,171,175,179,183,187,191,195,199,203,207,211,215,219,223,227,231,235,239,243,247,251,127,129,131,133,135,137,139,141,143,145,147,149,151,153,155,157,159,161,163,165,167,169,171,173,175,177,179,181,183,185,187,189,191,193,195,197,199,201,203,205,207,209,211,213,215,217,219,221,223,225,227,229,231,233,235,237,239,241,243,245,247,249,251,253,127],u.t)
B.X=t([7,6,6,5,5,5,5,4,4,4,4,4,4,4,4,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],u.t)
B.fG=t([5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5],u.t)
B.Z=t([0,1,2,3,6,4,5,6,6,6,6,6,6,6,6,7,0],u.t)
B.ic=new A.ba(0,"none")
B.id=new A.ba(1,"sub")
B.ie=new A.ba(2,"up")
B.ig=new A.ba(3,"average")
B.ih=new A.ba(4,"paeth")
B.b1=t([B.ic,B.id,B.ie,B.ig,B.ih],A.W("u<ba>"))
B.r=t([0,1996959894,3993919788,2567524794,124634137,1886057615,3915621685,2657392035,249268274,2044508324,3772115230,2547177864,162941995,2125561021,3887607047,2428444049,498536548,1789927666,4089016648,2227061214,450548861,1843258603,4107580753,2211677639,325883990,1684777152,4251122042,2321926636,335633487,1661365465,4195302755,2366115317,997073096,1281953886,3579855332,2724688242,1006888145,1258607687,3524101629,2768942443,901097722,1119000684,3686517206,2898065728,853044451,1172266101,3705015759,2882616665,651767980,1373503546,3369554304,3218104598,565507253,1454621731,3485111705,3099436303,671266974,1594198024,3322730930,2970347812,795835527,1483230225,3244367275,3060149565,1994146192,31158534,2563907772,4023717930,1907459465,112637215,2680153253,3904427059,2013776290,251722036,2517215374,3775830040,2137656763,141376813,2439277719,3865271297,1802195444,476864866,2238001368,4066508878,1812370925,453092731,2181625025,4111451223,1706088902,314042704,2344532202,4240017532,1658658271,366619977,2362670323,4224994405,1303535960,984961486,2747007092,3569037538,1256170817,1037604311,2765210733,3554079995,1131014506,879679996,2909243462,3663771856,1141124467,855842277,2852801631,3708648649,1342533948,654459306,3188396048,3373015174,1466479909,544179635,3110523913,3462522015,1591671054,702138776,2966460450,3352799412,1504918807,783551873,3082640443,3233442989,3988292384,2596254646,62317068,1957810842,3939845945,2647816111,81470997,1943803523,3814918930,2489596804,225274430,2053790376,3826175755,2466906013,167816743,2097651377,4027552580,2265490386,503444072,1762050814,4150417245,2154129355,426522225,1852507879,4275313526,2312317920,282753626,1742555852,4189708143,2394877945,397917763,1622183637,3604390888,2714866558,953729732,1340076626,3518719985,2797360999,1068828381,1219638859,3624741850,2936675148,906185462,1090812512,3747672003,2825379669,829329135,1181335161,3412177804,3160834842,628085408,1382605366,3423369109,3138078467,570562233,1426400815,3317316542,2998733608,733239954,1555261956,3268935591,3050360625,752459403,1541320221,2607071920,3965973030,1969922972,40735498,2617837225,3943577151,1913087877,83908371,2512341634,3803740692,2075208622,213261112,2463272603,3855990285,2094854071,198958881,2262029012,4057260610,1759359992,534414190,2176718541,4139329115,1873836001,414664567,2282248934,4279200368,1711684554,285281116,2405801727,4167216745,1634467795,376229701,2685067896,3608007406,1308918612,956543938,2808555105,3495958263,1231636301,1047427035,2932959818,3654703836,1088359270,936918e3,2847714899,3736837829,1202900863,817233897,3183342108,3401237130,1404277552,615818150,3134207493,3453421203,1423857449,601450431,3009837614,3294710456,1567103746,711928724,3020668471,3272380065,1510334235,755167117],u.t)
B.h6=t([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],u.t)
B.p=t([255,255,255,255,255,255,255,255,255,255,255],u.t)
B.B=t([B.p,B.p,B.p],u.S)
B.eq=t([176,246,255,255,255,255,255,255,255,255,255],u.t)
B.hQ=t([223,241,252,255,255,255,255,255,255,255,255],u.t)
B.d1=t([249,253,253,255,255,255,255,255,255,255,255],u.t)
B.eC=t([B.eq,B.hQ,B.d1],u.S)
B.e8=t([255,244,252,255,255,255,255,255,255,255,255],u.t)
B.dX=t([234,254,254,255,255,255,255,255,255,255,255],u.t)
B.b5=t([253,255,255,255,255,255,255,255,255,255,255],u.t)
B.da=t([B.e8,B.dX,B.b5],u.S)
B.hF=t([255,246,254,255,255,255,255,255,255,255,255],u.t)
B.fw=t([239,253,254,255,255,255,255,255,255,255,255],u.t)
B.b2=t([254,255,254,255,255,255,255,255,255,255,255],u.t)
B.h3=t([B.hF,B.fw,B.b2],u.S)
B.aO=t([255,248,254,255,255,255,255,255,255,255,255],u.t)
B.ds=t([251,255,254,255,255,255,255,255,255,255,255],u.t)
B.f4=t([B.aO,B.ds,B.p],u.S)
B.a3=t([255,253,254,255,255,255,255,255,255,255,255],u.t)
B.f2=t([251,254,254,255,255,255,255,255,255,255,255],u.t)
B.dz=t([B.a3,B.f2,B.b2],u.S)
B.cp=t([255,254,253,255,254,255,255,255,255,255,255],u.t)
B.e4=t([250,255,254,255,254,255,255,255,255,255,255],u.t)
B.Y=t([254,255,255,255,255,255,255,255,255,255,255],u.t)
B.ej=t([B.cp,B.e4,B.Y],u.S)
B.dQ=t([B.B,B.eC,B.da,B.h3,B.f4,B.dz,B.ej,B.B],u.o)
B.ca=t([217,255,255,255,255,255,255,255,255,255,255],u.t)
B.en=t([225,252,241,253,255,255,254,255,255,255,255],u.t)
B.fH=t([234,250,241,250,253,255,253,254,255,255,255],u.t)
B.hj=t([B.ca,B.en,B.fH],u.S)
B.a8=t([255,254,255,255,255,255,255,255,255,255,255],u.t)
B.d3=t([223,254,254,255,255,255,255,255,255,255,255],u.t)
B.cR=t([238,253,254,254,255,255,255,255,255,255,255],u.t)
B.ft=t([B.a8,B.d3,B.cR],u.S)
B.e_=t([249,254,255,255,255,255,255,255,255,255,255],u.t)
B.hD=t([B.aO,B.e_,B.p],u.S)
B.hl=t([255,253,255,255,255,255,255,255,255,255,255],u.t)
B.f1=t([247,254,255,255,255,255,255,255,255,255,255],u.t)
B.eT=t([B.hl,B.f1,B.p],u.S)
B.cM=t([252,255,255,255,255,255,255,255,255,255,255],u.t)
B.ci=t([B.a3,B.cM,B.p],u.S)
B.b7=t([255,254,254,255,255,255,255,255,255,255,255],u.t)
B.cP=t([B.b7,B.b5,B.p],u.S)
B.fr=t([255,254,253,255,255,255,255,255,255,255,255],u.t)
B.aQ=t([250,255,255,255,255,255,255,255,255,255,255],u.t)
B.cK=t([B.fr,B.aQ,B.Y],u.S)
B.cs=t([B.hj,B.ft,B.hD,B.eT,B.ci,B.cP,B.cK,B.B],u.o)
B.fO=t([186,251,250,255,255,255,255,255,255,255,255],u.t)
B.dp=t([234,251,244,254,255,255,255,255,255,255,255],u.t)
B.h4=t([251,251,243,253,254,255,254,255,255,255,255],u.t)
B.dx=t([B.fO,B.dp,B.h4],u.S)
B.du=t([236,253,254,255,255,255,255,255,255,255,255],u.t)
B.fq=t([251,253,253,254,254,255,255,255,255,255,255],u.t)
B.ed=t([B.a3,B.du,B.fq],u.S)
B.fQ=t([254,254,254,255,255,255,255,255,255,255,255],u.t)
B.dq=t([B.b7,B.fQ,B.p],u.S)
B.h9=t([254,254,255,255,255,255,255,255,255,255,255],u.t)
B.dt=t([B.a8,B.h9,B.Y],u.S)
B.b8=t([B.p,B.Y,B.p],u.S)
B.cq=t([B.dx,B.ed,B.dq,B.dt,B.b8,B.B,B.B,B.B],u.o)
B.e3=t([248,255,255,255,255,255,255,255,255,255,255],u.t)
B.dF=t([250,254,252,254,255,255,255,255,255,255,255],u.t)
B.dm=t([248,254,249,253,255,255,255,255,255,255,255],u.t)
B.ef=t([B.e3,B.dF,B.dm],u.S)
B.cn=t([255,253,253,255,255,255,255,255,255,255,255],u.t)
B.ho=t([246,253,253,255,255,255,255,255,255,255,255],u.t)
B.dy=t([252,254,251,254,254,255,255,255,255,255,255],u.t)
B.hn=t([B.cn,B.ho,B.dy],u.S)
B.i1=t([255,254,252,255,255,255,255,255,255,255,255],u.t)
B.dk=t([248,254,253,255,255,255,255,255,255,255,255],u.t)
B.cJ=t([253,255,254,254,255,255,255,255,255,255,255],u.t)
B.fa=t([B.i1,B.dk,B.cJ],u.S)
B.hW=t([255,251,254,255,255,255,255,255,255,255,255],u.t)
B.eL=t([245,251,254,255,255,255,255,255,255,255,255],u.t)
B.eO=t([253,253,254,255,255,255,255,255,255,255,255],u.t)
B.d_=t([B.hW,B.eL,B.eO],u.S)
B.d0=t([255,251,253,255,255,255,255,255,255,255,255],u.t)
B.e9=t([252,253,254,255,255,255,255,255,255,255,255],u.t)
B.fX=t([B.d0,B.e9,B.a8],u.S)
B.cH=t([255,252,255,255,255,255,255,255,255,255,255],u.t)
B.hT=t([249,255,254,255,255,255,255,255,255,255,255],u.t)
B.dI=t([255,255,254,255,255,255,255,255,255,255,255],u.t)
B.c5=t([B.cH,B.hT,B.dI],u.S)
B.i3=t([255,255,253,255,255,255,255,255,255,255,255],u.t)
B.dr=t([B.i3,B.aQ,B.p],u.S)
B.cI=t([B.ef,B.hn,B.fa,B.d_,B.fX,B.c5,B.dr,B.b8],u.o)
B.he=t([B.dQ,B.cs,B.cq,B.cI],u.M)
B.b3=t([137,80,78,71,13,10,26,10],u.t)
B.K=t([0,1,3,7,15,31,63,127,255,511,1023,2047,4095,8191,16383,32767,65535,131071,262143,524287,1048575,2097151,4194303,8388607,16777215,33554431,67108863,134217727,268435455,536870911,1073741823,2147483647,4294967295],u.t)
B.b4=t([3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],u.t)
B.hr=t([1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],u.t)
B.br=new A.c2(0,"predictor")
B.jb=new A.c2(1,"crossColor")
B.jc=new A.c2(2,"subtractGreen")
B.bs=new A.c2(3,"colorIndexing")
B.b6=t([B.br,B.jb,B.jc,B.bs],A.W("u<c2>"))
B.b9=t([73,67,67,95,80,82,79,70,73,76,69,0],u.t)
B.ba=t([A.p5(),A.p_(),A.pf(),A.pd(),A.p7(),A.p6(),A.p8()],u.z)
B.bb=t([0,4,8,12,128,132,136,140,256,260,264,268,384,388,392,396],u.t)
B.bc=t([null,A.pv(),A.pw(),A.pu()],A.W("u<~(i,i,i,i,i,aK)?>"))
B.hS=t([8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,8,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,7,8,8,8,8,8,8,8,8],u.t)
B.ii=new A.aC(0,"bitmap")
B.ij=new A.aC(1,"grayscale")
B.ik=new A.aC(2,"indexed")
B.il=new A.aC(3,"rgb")
B.im=new A.aC(4,"cmyk")
B.io=new A.aC(5,"multiChannel")
B.ip=new A.aC(6,"duoTone")
B.iq=new A.aC(7,"lab")
B.bd=t([B.ii,B.ij,B.ik,B.il,B.im,B.io,B.ip,B.iq],A.W("u<aC>"))
B.be=t([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0],u.t)
B.bf=t([0,0,1,5,1,1,1,1,1,1,0,0,0,0,0,0,0],u.t)
B.bg=new A.bv([34665,"exif",40965,"interop",34853,"gps"],A.W("bv<i,G>"))
B.bh=new A.bv([B.v,1,B.w,3,B.z,15,B.h,255,B.k,65535,B.D,4294967295,B.E,127,B.F,32767,B.G,2147483647,B.A,1,B.x,1,B.y,1],A.W("bv<a9,i>"))
B.bj=new A.cU([B.A,B.x,B.y],A.W("cU<a9>"))
B.bn=new A.av(0,"bilevel")
B.iD=new A.av(1,"gray4bit")
B.iE=new A.av(2,"gray")
B.iF=new A.av(3,"grayAlpha")
B.iG=new A.av(4,"palette")
B.bo=new A.av(5,"rgb")
B.iH=new A.av(6,"rgba")
B.iI=new A.av(7,"yCbCrSub")
B.O=new A.av(8,"generic")
B.iJ=new A.av(9,"invalid")
B.iY=A.aH("py")
B.iZ=A.aH("pz")
B.j_=A.aH("fH")
B.j0=A.aH("iq")
B.j1=A.aH("bG")
B.j2=A.aH("iu")
B.j3=A.aH("iv")
B.j4=A.aH("N")
B.j5=A.aH("hs")
B.j6=A.aH("dK")
B.j7=A.aH("mk")
B.j8=A.aH("aK")
B.j9=new A.fd(!1)
B.ja=new A.fd(!0)
B.a1=new A.cx(0,"undefined")
B.ad=new A.cx(1,"lossy")
B.a2=new A.cx(2,"lossless")
B.bt=new A.cx(3,"animated")
B.ae=new A.cz(0,"header")
B.jd=new A.cz(1,"blocks")
B.je=new A.cz(2,"trailer")
B.bu=new A.cz(3,"done")})();(function staticFields(){$.hT=null
$.aq=A.m([],A.W("u<N>"))
$.jP=null
$.j9=null
$.j8=null
$.kz=null
$.kq=null
$.kE=null
$.i8=null
$.ig=null
$.iP=null
$.kp=null
$.iK=null
$.jY=!1
$.n_=A.m([A.iT(),A.ph(),A.pm(),A.pn(),A.po(),A.pp(),A.pq(),A.pr(),A.ps(),A.pt(),A.pi(),A.pj(),A.pk(),A.pl(),A.iT(),A.iT()],A.W("u<i(i,dK,i)>"))
$.P=null
$.jf=A.nb()})();(function lazyInitializers(){var t=hunkHelpers.lazyFinal,s=hunkHelpers.lazy
t($,"pB","kJ",()=>A.ia("_$dart_dartClosure"))
t($,"pA","iU",()=>A.ia("_$dart_dartClosure_dartJSInterop"))
t($,"q1","kZ",()=>A.bN(0))
t($,"ql","l8",()=>A.m([new J.eE()],A.W("u<dF>")))
t($,"pL","kN",()=>A.aS(A.hr({
toString:function(){return"$receiver$"}})))
t($,"pM","kO",()=>A.aS(A.hr({$method$:null,
toString:function(){return"$receiver$"}})))
t($,"pN","kP",()=>A.aS(A.hr(null)))
t($,"pO","kQ",()=>A.aS(function(){var $argumentsExpr$="$arguments$"
try{null.$method$($argumentsExpr$)}catch(r){return r.message}}()))
t($,"pR","kT",()=>A.aS(A.hr(void 0)))
t($,"pS","kU",()=>A.aS(function(){var $argumentsExpr$="$arguments$"
try{(void 0).$method$($argumentsExpr$)}catch(r){return r.message}}()))
t($,"pQ","kS",()=>A.aS(A.jT(null)))
t($,"pP","kR",()=>A.aS(function(){try{null.$method$}catch(r){return r.message}}()))
t($,"pU","kW",()=>A.aS(A.jT(void 0)))
t($,"pT","kV",()=>A.aS(function(){try{(void 0).$method$}catch(r){return r.message}}()))
t($,"q4","l1",()=>A.bN(4096))
t($,"q2","l_",()=>new A.i2().$0())
t($,"q3","l0",()=>new A.i1().$0())
t($,"q0","kY",()=>A.lZ(A.m([-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-2,-1,-2,-2,-2,-2,-2,62,-2,62,-2,63,52,53,54,55,56,57,58,59,60,61,-2,-2,-2,-1,-2,-2,-2,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,-2,-2,-2,-2,63,-2,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,-2,-2,-2,-2,-2],u.t)))
t($,"q_","kX",()=>A.bN(0))
t($,"qj","fw",()=>A.iS(B.j4))
t($,"pE","kL",()=>A.is(B.hS,!1))
t($,"pD","kK",()=>A.is(B.fG,!1))
t($,"qn","j3",()=>{var r=null,q="ISOSpeed"
return A.iB([11,A.f("ProcessingSoftware",B.i,r),254,A.f("SubfileType",B.j,1),255,A.f("OldSubfileType",B.j,1),256,A.f("ImageWidth",B.j,1),257,A.f("ImageLength",B.j,1),258,A.f("BitsPerSample",B.f,1),259,A.f("Compression",B.f,1),262,A.f("PhotometricInterpretation",B.f,1),263,A.f("Thresholding",B.f,1),264,A.f("CellWidth",B.f,1),265,A.f("CellLength",B.f,1),266,A.f("FillOrder",B.f,1),269,A.f("DocumentName",B.i,r),270,A.f("ImageDescription",B.i,r),271,A.f("Make",B.i,r),272,A.f("Model",B.i,r),273,A.f("StripOffsets",B.j,r),274,A.f("Orientation",B.f,1),277,A.f("SamplesPerPixel",B.f,1),278,A.f("RowsPerStrip",B.j,1),279,A.f("StripByteCounts",B.j,1),280,A.f("MinSampleValue",B.f,1),281,A.f("MaxSampleValue",B.f,1),282,A.f("XResolution",B.o,1),283,A.f("YResolution",B.o,1),284,A.f("PlanarConfiguration",B.f,1),285,A.f("PageName",B.i,r),286,A.f("XPosition",B.o,1),287,A.f("YPosition",B.o,1),290,A.f("GrayResponseUnit",B.f,1),291,A.f("GrayResponseCurve",B.d,r),292,A.f("T4Options",B.d,r),293,A.f("T6Options",B.d,r),296,A.f("ResolutionUnit",B.f,1),297,A.f("PageNumber",B.f,2),300,A.f("ColorResponseUnit",B.d,r),301,A.f("TransferFunction",B.f,768),305,A.f("Software",B.i,r),306,A.f("DateTime",B.i,r),315,A.f("Artist",B.i,r),316,A.f("HostComputer",B.i,r),317,A.f("Predictor",B.f,1),318,A.f("WhitePoint",B.o,2),319,A.f("PrimaryChromaticities",B.o,6),320,A.f("ColorMap",B.f,r),321,A.f("HalftoneHints",B.f,2),322,A.f("TileWidth",B.j,1),323,A.f("TileLength",B.j,1),324,A.f("TileOffsets",B.j,r),325,A.f("TileByteCounts",B.d,r),326,A.f("BadFaxLines",B.d,r),327,A.f("CleanFaxData",B.d,r),328,A.f("ConsecutiveBadFaxLines",B.d,r),332,A.f("InkSet",B.d,r),333,A.f("InkNames",B.d,r),334,A.f("NumberofInks",B.d,r),336,A.f("DotRange",B.d,r),337,A.f("TargetPrinter",B.i,r),338,A.f("ExtraSamples",B.d,r),339,A.f("SampleFormat",B.f,1),340,A.f("SMinSampleValue",B.d,r),341,A.f("SMaxSampleValue",B.d,r),342,A.f("TransferRange",B.d,r),343,A.f("ClipPath",B.d,r),512,A.f("JPEGProc",B.d,r),513,A.f("JPEGInterchangeFormat",B.d,r),514,A.f("JPEGInterchangeFormatLength",B.d,r),529,A.f("YCbCrCoefficients",B.o,3),530,A.f("YCbCrSubSampling",B.f,1),531,A.f("YCbCrPositioning",B.f,1),532,A.f("ReferenceBlackWhite",B.o,6),700,A.f("ApplicationNotes",B.f,1),18246,A.f("Rating",B.f,1),33421,A.f("CFARepeatPatternDim",B.d,r),33422,A.f("CFAPattern",B.d,r),33423,A.f("BatteryLevel",B.d,r),33432,A.f("Copyright",B.i,r),33434,A.f("ExposureTime",B.o,1),33437,A.f("FNumber",B.o,r),33723,A.f("IPTC-NAA",B.j,1),34665,A.f("ExifOffset",B.d,r),34675,A.f("InterColorProfile",B.d,r),34850,A.f("ExposureProgram",B.f,1),34852,A.f("SpectralSensitivity",B.i,r),34853,A.f("GPSOffset",B.d,r),34855,A.f(q,B.j,1),34856,A.f("OECF",B.d,r),34864,A.f("SensitivityType",B.f,1),34866,A.f("RecommendedExposureIndex",B.j,1),34867,A.f(q,B.j,1),36864,A.f("ExifVersion",B.t,r),36867,A.f("DateTimeOriginal",B.i,r),36868,A.f("DateTimeDigitized",B.i,r),36880,A.f("OffsetTime",B.i,r),36881,A.f("OffsetTimeOriginal",B.i,r),36882,A.f("OffsetTimeDigitized",B.i,r),37121,A.f("ComponentsConfiguration",B.t,r),37122,A.f("CompressedBitsPerPixel",B.d,r),37377,A.f("ShutterSpeedValue",B.d,r),37378,A.f("ApertureValue",B.d,r),37379,A.f("BrightnessValue",B.d,r),37380,A.f("ExposureBiasValue",B.d,r),37381,A.f("MaxApertureValue",B.d,r),37382,A.f("SubjectDistance",B.d,r),37383,A.f("MeteringMode",B.d,r),37384,A.f("LightSource",B.d,r),37385,A.f("Flash",B.d,r),37386,A.f("FocalLength",B.d,r),37396,A.f("SubjectArea",B.d,r),37500,A.f("MakerNote",B.t,r),37510,A.f("UserComment",B.t,r),37520,A.f("SubSecTime",B.d,r),37521,A.f("SubSecTimeOriginal",B.d,r),37522,A.f("SubSecTimeDigitized",B.d,r),40091,A.f("XPTitle",B.d,r),40092,A.f("XPComment",B.d,r),40093,A.f("XPAuthor",B.d,r),40094,A.f("XPKeywords",B.d,r),40095,A.f("XPSubject",B.d,r),40960,A.f("FlashPixVersion",B.d,r),40961,A.f("ColorSpace",B.f,1),40962,A.f("ExifImageWidth",B.f,1),40963,A.f("ExifImageLength",B.f,1),40964,A.f("RelatedSoundFile",B.d,r),40965,A.f("InteroperabilityOffset",B.d,r),41483,A.f("FlashEnergy",B.d,r),41484,A.f("SpatialFrequencyResponse",B.d,r),41486,A.f("FocalPlaneXResolution",B.d,r),41487,A.f("FocalPlaneYResolution",B.d,r),41488,A.f("FocalPlaneResolutionUnit",B.d,r),41492,A.f("SubjectLocation",B.d,r),41493,A.f("ExposureIndex",B.d,r),41495,A.f("SensingMethod",B.d,r),41728,A.f("FileSource",B.d,r),41729,A.f("SceneType",B.d,r),41730,A.f("CVAPattern",B.d,r),41985,A.f("CustomRendered",B.d,r),41986,A.f("ExposureMode",B.d,r),41987,A.f("WhiteBalance",B.d,r),41988,A.f("DigitalZoomRatio",B.d,r),41989,A.f("FocalLengthIn35mmFilm",B.d,r),41990,A.f("SceneCaptureType",B.d,r),41991,A.f("GainControl",B.d,r),41992,A.f("Contrast",B.d,r),41993,A.f("Saturation",B.d,r),41994,A.f("Sharpness",B.d,r),41995,A.f("DeviceSettingDescription",B.d,r),41996,A.f("SubjectDistanceRange",B.d,r),42016,A.f("ImageUniqueID",B.d,r),42032,A.f("CameraOwnerName",B.i,r),42033,A.f("BodySerialNumber",B.i,r),42034,A.f("LensSpecification",B.d,r),42035,A.f("LensMake",B.i,r),42036,A.f("LensModel",B.i,r),42037,A.f("LensSerialNumber",B.i,r),42240,A.f("Gamma",B.o,1),50341,A.f("PrintIM",B.d,r),59932,A.f("Padding",B.d,r),59933,A.f("OffsetSchema",B.d,r),65e3,A.f("OwnerName",B.i,r),65001,A.f("SerialNumber",B.i,r)],u.q,A.W("eo"))})
t($,"qk","l7",()=>new A.ep(new WeakMap(),A.W("ep<hs>")))
t($,"qi","j2",()=>{var r,q=A.bN(768),p=J.bH(256,u.q)
for(r=0;r<256;++r)p[r]=r
B.e.aq(q,256,512,p)
B.e.ao(q,512,768,255)
return q})
t($,"pF","fu",()=>A.m4(A.m([0,1,8,16,9,2,3,10,17,24,32,25,18,11,4,5,12,19,26,33,40,48,41,34,27,20,13,6,7,14,21,28,35,42,49,56,57,50,43,36,29,22,15,23,30,37,44,51,58,59,52,45,38,31,39,46,53,60,61,54,47,55,62,63,63,63,63,63,63,63,63,63,63,63,63,63,63,63,63,63],u.t)))
s($,"pV","iV",()=>A.bN(511))
s($,"pW","iW",()=>A.bN(511))
s($,"pY","iX",()=>A.jD(2041))
s($,"pZ","iY",()=>A.jD(225))
s($,"pX","ij",()=>A.bN(766))
t($,"pH","kM",()=>A.jr(0,0,0))
t($,"qg","j1",()=>A.bN(1))
t($,"qh","l6",()=>A.lG(B.e.gu($.j1()),0,null))
t($,"q9","j_",()=>A.m0(1))
t($,"qa","l3",()=>J.l9(B.N.gu($.j_()),0,null))
t($,"qb","cG",()=>A.m2(1))
t($,"qd","il",()=>J.la(B.n.gu($.cG()),0,null))
t($,"qc","l4",()=>A.lx(B.n.gu($.cG())))
t($,"q7","fv",()=>A.lX(1))
t($,"q8","ik",()=>A.jU(B.M.gu($.fv()),0))
t($,"q5","iZ",()=>A.lU(1))
t($,"q6","l2",()=>A.jU(B.L.gu($.iZ()),0))
t($,"qe","j0",()=>A.mj(1))
t($,"qf","l5",()=>{var r=$.j0()
return A.ly(r.gu(r))})})();(function nativeSupport(){!function(){var t=function(a){var n={}
n[a]=1
return Object.keys(hunkHelpers.convertToFastObject(n))[0]}
v.getIsolateTag=function(a){return t("___dart_"+a+v.isolateTag)}
var s="___dart_isolate_tags_"
var r=Object[s]||(Object[s]=Object.create(null))
var q="_ZxYxX"
for(var p=0;;p++){var o=t(q+"_"+p+"_")
if(!(o in r)){r[o]=1
v.isolateTag=o
break}}v.dispatchPropertyName=v.getIsolateTag("dispatch_record")}()
hunkHelpers.setOrUpdateInterceptorsByTag({ArrayBuffer:A.bL,SharedArrayBuffer:A.bL,ArrayBufferView:A.dm,DataView:A.eR,Float32Array:A.dg,Float64Array:A.dh,Int16Array:A.di,Int32Array:A.dj,Int8Array:A.dk,Uint16Array:A.dn,Uint32Array:A.dp,Uint8ClampedArray:A.dq,CanvasPixelArray:A.dq,Uint8Array:A.bM})
hunkHelpers.setOrUpdateLeafTags({ArrayBuffer:true,SharedArrayBuffer:true,ArrayBufferView:false,DataView:true,Float32Array:true,Float64Array:true,Int16Array:true,Int32Array:true,Int8Array:true,Uint16Array:true,Uint32Array:true,Uint8ClampedArray:true,CanvasPixelArray:true,Uint8Array:false})
A.a0.$nativeSuperclassTag="ArrayBufferView"
A.e_.$nativeSuperclassTag="ArrayBufferView"
A.e0.$nativeSuperclassTag="ArrayBufferView"
A.dl.$nativeSuperclassTag="ArrayBufferView"
A.e1.$nativeSuperclassTag="ArrayBufferView"
A.e2.$nativeSuperclassTag="ArrayBufferView"
A.ao.$nativeSuperclassTag="ArrayBufferView"})()
Function.prototype.$1=function(a){return this(a)}
Function.prototype.$2=function(a,b){return this(a,b)}
Function.prototype.$0=function(){return this()}
Function.prototype.$3=function(a,b,c){return this(a,b,c)}
Function.prototype.$6=function(a,b,c,d,e,f){return this(a,b,c,d,e,f)}
Function.prototype.$5=function(a,b,c,d,e){return this(a,b,c,d,e)}
Function.prototype.$4=function(a,b,c,d){return this(a,b,c,d)}
convertAllToFastObject(w)
convertToFastObject($);(function(a){if(typeof document==="undefined"){a(null)
return}if(typeof document.currentScript!="undefined"){a(document.currentScript)
return}var t=document.scripts
function onLoad(b){for(var r=0;r<t.length;++r){t[r].removeEventListener("load",onLoad,false)}a(b.target)}for(var s=0;s<t.length;++s){t[s].addEventListener("load",onLoad,false)}})(function(a){v.currentScript=a
var t=A.oK
if(typeof dartMainRunner==="function"){dartMainRunner(t,[])}else{t([])}})})()