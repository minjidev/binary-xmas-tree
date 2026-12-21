/* Card codec: the message travels in the URL fragment, so everything read from it is untrusted input.
   Pure functions, no DOM. Loaded by the page as a classic script and by tests/card.test.js through require(). */
(function(root){
'use strict';
var MAXLEN=120, NAMELEN=20;   /* raising a limit keeps every old link valid; lowering one would break them */
var THEME_KEYS=['evergreen','candle','crimson','ember'];      /* the index is stored in links: keep the order */
var SEP='\u001f';
var MAX_BYTES=(NAMELEN*2+MAXLEN)*4+4;                          /* worst case: every code point is 4 bytes, 3 separators, 1 theme digit */
var MAX_HASH=2+MAX_BYTES*2;                                    /* prefix + hex, the longer of the two encodings */

/* C0 controls (the field separator among them), DEL, C1 controls, ALM/LRM/RLM, line/paragraph separators,
   bidi embedding/override/isolate marks, BOM and the interlinear annotation marks. ZWJ and variation selectors stay: emoji need them. */
var BAD_ONE=/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u061c\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069\ufeff\ufff9-\ufffb]/;
var BAD_ALL=/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u061c\u200e\u200f\u2028\u2029\u202a-\u202e\u2066-\u2069\ufeff\ufff9-\ufffb]/g;
var LONE=/[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/;

function nfc(s){ try{ return s.normalize('NFC'); }catch(e){ return s; } }
function wellFormed(s){ return !LONE.test(s); }
function fixSurrogates(s){ var o='', i, c, d;
  for(i=0;i<s.length;i++){ c=s.charCodeAt(i);
    if(c>=0xd800&&c<=0xdbff){ d=s.charCodeAt(i+1); if(d>=0xdc00&&d<=0xdfff){ o+=s.charAt(i)+s.charAt(i+1); i++; } }
    else if(c<0xdc00||c>0xdfff) o+=s.charAt(i); }
  return o; }

/* What the writer typed or pasted: drop characters that may not be stored. A name is one line; a message keeps its line breaks. */
function clean(str,multiline){
  str=String(str==null?'':str); if(str.length>4096) str=str.slice(0,4096);
  str=fixSurrogates(str.replace(/\r\n?/g,'\n').replace(BAD_ALL,''));
  if(!multiline) str=str.replace(/\n/g,' ');
  return nfc(str);
}
function cpLen(s){ var n=0, i, c; for(i=0;i<s.length;i++){ c=s.charCodeAt(i); if(c<0xdc00||c>0xdfff) n++; } return n; }

/* Cut to at most n code points without splitting a character the reader sees as one: a Hangul syllable, an emoji with its modifiers. */
function clip(str,n){
  str=nfc(String(str==null?'':str)); if(cpLen(str)<=n) return str;
  var out='', used=0, parts=null, i, k;
  try{ if(typeof Intl!=='undefined'&&Intl.Segmenter){ parts=[]; var it=new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(str)[Symbol.iterator](), s; while(!(s=it.next()).done){ parts.push(s.value.segment); if(parts.length>n+1) break; } } }catch(e){ parts=null; }
  if(!parts){ parts=[]; var cps=Array.from(str);                 /* no segmenter: glue joiners, selectors, modifiers and combining marks to what precedes them */
    for(i=0;i<cps.length&&parts.length<=n+1;i++){ var ch=cps[i], prev=parts.length?parts[parts.length-1]:'';
      if(parts.length&&(/^[\u200d\ufe0e\ufe0f\u0300-\u036f\u20e3]$/.test(ch)||/^\ud83c[\udffb-\udfff]$/.test(ch)||/\u200d$/.test(prev))) parts[parts.length-1]+=ch; else parts.push(ch); } }
  for(i=0;i<parts.length;i++){ k=cpLen(parts[i]); if(used+k>n) break; out+=parts[i]; used+=k; }
  return out;
}

function fromHex(hx){ var b=new Uint8Array(hx.length/2), x; for(x=0;x<b.length;x++) b[x]=parseInt(hx.substr(x*2,2),16); return b; }
function fromB64(s){ var bin=atob(s.replace(/-/g,'+').replace(/_/g,'/')), b=new Uint8Array(bin.length), x; for(x=0;x<bin.length;x++) b[x]=bin.charCodeAt(x); return b; }

/* -> {status:'none'}            no card in the address
      {status:'ok', card:{...}}  a card that passed every check
      {status:'bad'}             something that claims to be a card and is not: show the error notice */
function readCard(hash){
  if(typeof hash!=='string') return {status:'none'};
  if(hash.length>MAX_HASH+1) return {status:'bad'};                            /* first of all: before any slicing, decoding or allocation */
  if(hash.charAt(0)==='#') hash=hash.slice(1);
  if(!hash) return {status:'none'};
  if(hash.length>MAX_HASH) return {status:'bad'};
  var kind=hash.slice(0,2), body=hash.slice(2), bytes;
  if(kind!=='c-'&&kind!=='b-') return {status:'none'};                         /* some other anchor: not ours, ignore */
  try{
    if(kind==='c-'){ if(!body||body.length%2||!/^[0-9a-f]+$/.test(body)) return {status:'bad'}; bytes=fromHex(body); }
    else{ if(!body||body.length%4===1||!/^[A-Za-z0-9_-]+$/.test(body)) return {status:'bad'}; bytes=fromB64(body); }
    if(!bytes.length||bytes.length>MAX_BYTES) return {status:'bad'};
    var text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);            /* throws on malformed UTF-8 */
    var f=text.split(SEP); if(f.length!==4) return {status:'bad'};
    if(!/^[0-3]$/.test(f[3])) return {status:'bad'};
    if(BAD_ONE.test(f[0])||BAD_ONE.test(f[1])||BAD_ONE.test(f[2])||/\n/.test(f[0])||/\n/.test(f[1])) return {status:'bad'};
    var to=nfc(f[0]), from=nfc(f[1]), msg=nfc(f[2]);
    if(cpLen(to)>NAMELEN||cpLen(from)>NAMELEN||cpLen(msg)>MAXLEN||!msg.trim()) return {status:'bad'};
    return {status:'ok',card:{to:to,from:from,msg:msg,theme:THEME_KEYS[+f[3]]}};
  }catch(e){ return {status:'bad'}; }
}
function decodeCard(hash){ var r=readCard(hash); return r.status==='ok'?r.card:null; }

/* -> 'b-…' or '' when there is nothing valid to send */
function encodeCard(c){
  var to=clip(clean(c&&c.to,false).trim(),NAMELEN).trim(), from=clip(clean(c&&c.from,false).trim(),NAMELEN).trim(), msg=clip(clean(c&&c.msg,true).trim(),MAXLEN).trim();
  var ti=THEME_KEYS.indexOf(c&&c.theme); if(ti<0||!msg) return '';
  var b=new TextEncoder().encode([to,from,msg,ti].join(SEP)), o='', x;
  for(x=0;x<b.length;x++) o+=String.fromCharCode(b[x]);
  return 'b-'+btoa(o).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
/* the older hex form, kept so tests can prove old links still open */
function encodeCardHex(c){ var ti=THEME_KEYS.indexOf(c.theme), b=new TextEncoder().encode([c.to,c.from,c.msg,ti].join(SEP)), o='', x; for(x=0;x<b.length;x++) o+=(b[x]<16?'0':'')+b[x].toString(16); return 'c-'+o; }

var api={MAXLEN:MAXLEN,NAMELEN:NAMELEN,THEME_KEYS:THEME_KEYS,MAX_HASH:MAX_HASH,MAX_BYTES:MAX_BYTES,clean:clean,clip:clip,cpLen:cpLen,wellFormed:wellFormed,readCard:readCard,decodeCard:decodeCard,encodeCard:encodeCard,encodeCardHex:encodeCardHex};
if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.Card=api;
})(typeof self!=='undefined'?self:this);
