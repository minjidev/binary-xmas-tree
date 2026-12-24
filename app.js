(function(){
'use strict';
var DEFAULT_MSG='Merry Christmas';
var state={msg:'',theme:'ember',to:'',from:'',lang:'ko'};
var STR={
  ko:{home:'처음 화면으로',skip:'건너뛰기',lookSay:'메리 크리스마스',look1:'편지를 쓰면',look2:'트리가 돼요',lead1:'편지를 쓰면 트리가 돼요.',lead2:'별을 누르면 다시 편지가 되고요.',touch:'소리를 켜고 화면을 터치해 보세요 ♪',star:'★ 별을 눌러보세요',bulb:'전구를 눌러보세요',letter:'아래 편지의 글자를 눌러보세요',
      send:'트리 편지 쓰기 →',reply:'답장하기 →',open:'★ 메시지 열어보기',save:'이미지로 저장하기',
      pv:'받는 사람 화면 미리보기 중',ksTip:'이미지를 길게 눌러 사진에 저장하세요',pvBack:'돌아가기 ↩',bad:'링크가 올바르지 않아요. 보낸 사람에게 링크를 다시 받아 주세요.',priv:'링크를 가진 사람은 누구나 이 편지를 읽을 수 있어요.',lost:'화면이 멈췄다면 페이지를 새로고침해 주세요.',forYou:'당신에게 도착한 트리',toPh:'받는 사람',fromPh:'보내는 사람',
      close:'닫기',lvOpen:'편지 다시 보기',lvTree:'트리 보기',settings:'설정',langRow:'언어',musicRow:'음악',preview:'미리보기',copy:'링크 복사하기',share:'크리스마스 카드 보내기',copied:'복사 완료 ✓',
      manual:'링크를 길게 눌러 복사한 뒤 카톡·DM에 붙여넣으세요.',toNeed:'적어 주세요',fromNeed:'적어 주세요',other:'EN'},
  en:{home:'Back to the start',skip:'Skip',lookSay:'Merry Christmas',look1:'Write a letter,',look2:'and it becomes a tree.',lead1:'Your letter becomes a tree.',lead2:'Tap the star, and it is a letter again.',touch:'Sound on, then tap anywhere ♪',star:'★ Tap the star',bulb:'Tap a bulb',letter:'Tap a letter in the note below',
      send:'Make a card →',reply:'Reply →',open:'★ Open the message',save:'Save as image',
      pv:'Previewing what they will see',ksTip:'Press and hold the image to save it to Photos',pvBack:'Back ↩',bad:'This link is not valid. Ask the sender for the link again.',priv:'Anyone who has the link can read this letter.',lost:'If the picture froze, please reload the page.',forYou:'A tree for you',toPh:'Their name',fromPh:'Your name',
      close:'Close',lvOpen:'Read the letter again',lvTree:'Back to the tree',settings:'Settings',langRow:'Language',musicRow:'Music',preview:'Preview',copy:'Copy link',share:'Send the Christmas card',copied:'Copied ✓',
      manual:'Press and hold the link to copy it, then paste it into a chat.',toNeed:'Required',fromNeed:'Required',other:'한국어'}
};
/* /en/ is the same page with an English head, for search engines. Card links and the address on a saved image always use the main address. */
var EN_PAGE=/\/en\/(index\.html)?$/.test(location.pathname), HOME_PATH=location.pathname.replace(/\/en\/(index\.html)?$/,'/');
function pickLang(saved){ var l=saved; try{ l=l||localStorage.getItem('bt-lang'); }catch(e){} if(l!=='ko'&&l!=='en') l=!EN_PAGE&&/^ko/i.test(navigator.language||'')?'ko':'en'; return l; }
/* The card codec and every check on what arrives in the link live in card.js. */
var MAXLEN=Card.MAXLEN, THEME_KEYS=Card.THEME_KEYS, clip=Card.clip;
var SHARE_BASE=location.origin+HOME_PATH;      /* links always point back at this page: no other destination exists */
function hashNow(){ var h=''; try{ h=String(location.hash||''); }catch(e){} return h; }

/* ---------- analytics (Google Analytics 4) ----------
   Off until GA_ID is filled in. What is sent: the page address WITHOUT its #fragment (that is where the letter lives),
   and the event names below with fixed-vocabulary parameters. Never the message, the names, the link or anything typed. */
var GA_ID='G-7HHMM8DSE2';                                          /* e.g. 'G-XXXXXXXXXX' */
var EVENTS={card_view:1,star_open:1,compose_open:1,card_write:1,card_preview:1,link_share:1,link_invalid:1};
var PARAM_VALUES={role:['visitor','recipient','sender'],method:['share','copy','manual'],lang:['ko','en'],theme:THEME_KEYS};
var gaOn=false, sentOnce={};
function track(name,params,once){
  if(!gaOn||!EVENTS[name]||(once&&sentOnce[name])) return; sentOnce[name]=1;
  var p={}, k; for(k in params) if(PARAM_VALUES[k]&&PARAM_VALUES[k].indexOf(params[k])>=0) p[k]=params[k];   /* allowlisted keys and values only */
  try{ window.gtag('event',name,p); }catch(e){}
}
(function(){
  if(!/^G-[A-Z0-9]{6,14}$/.test(GA_ID)||!/^https:$/.test(location.protocol)) return;
  var utm=[]; try{ new URLSearchParams(location.search).forEach(function(v,k){ if(/^utm_(source|medium|campaign|content)$/.test(k)&&/^[\w.-]{1,40}$/.test(v)) utm.push(k+'='+v); }); }catch(e){}
  var page=location.origin+location.pathname+(utm.length?'?'+utm.join('&'):'');
  window.dataLayer=window.dataLayer||[]; window.gtag=function(){ window.dataLayer.push(arguments); };
  window.gtag('js',new Date());
  window.gtag('config',GA_ID,{page_location:page,page_title:'Binary Christmas Tree',allow_google_signals:false,allow_ad_personalization_signals:false});
  var sc=document.createElement('script'); sc.async=true; sc.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID; document.head.appendChild(sc); gaOn=true;
})();
/* Cloudflare Web Analytics: page visits only, no events. The site token is public (it is in Cloudflare's own snippet); empty it to turn this off.
   Checked 2026-12-23 with a fake letter in the address: its script sends the page address without the ? and # parts.
   spa:false so that a changed #fragment is not counted as another visit. */
var CF_TOKEN='974591d32e5b4c228da78107f0db5e01';
(function(){
  if(!/^[0-9a-f]{32}$/.test(CF_TOKEN)||!/^https:$/.test(location.protocol)) return;
  var sc=document.createElement('script'); sc.type='module'; sc.src='https://static.cloudflareinsights.com/beacon.min.js'; sc.setAttribute('data-cf-beacon',JSON.stringify({token:CF_TOKEN,spa:false})); document.head.appendChild(sc);
})();

var THEMES={
  evergreen:{a:'#2f7d57',b:'#b9dcae',g:'#f1d08a',o:['#e2574c','#f1d08a','#fff1d6'],s:'#fbeccb',snow:'#dbe9d8'},
  candle:   {a:'#a8927a',b:'#fff3df',g:'#ffcf8a',o:['#ffb86b','#fff6e6','#ffd9a8'],s:'#fff8e8',snow:'#f3ece0'},
  crimson:  {a:'#a52c2c',b:'#f2937a',g:'#f6d79a',o:['#ffd9a0','#ff6a4a','#fff0dc'],s:'#ffe9c4',snow:'#f0dcd4'},
  ember:    {a:'#b0623a',b:'#e8c08a',g:'#f2e4c0',o:['#d8604e',  '#e6c688','#f2ece0'],s:'#f8ecd0',snow:'#ecdcc4'}
};

/* If WebGL or the 3D library is unavailable, the card must still open: a light 2D tree that delivers the message. */
/* Flat 2D binary tree for devices without WebGL. Returns paint(ctx, W, H, dpr, theme, text); the message's bits light the garland cells. */
function flatTree(){
  var cells=[], ROWS=24, text=null, hintEl=document.getElementById('hint'), hintBottom=0; for(var r=0;r<ROWS;r++){ var n=1+Math.round(r*1.15); for(var q=0;q<n;q++) cells.push({r:r,q:q,n:n,b:Math.random()<0.5?0:1,a:0.3+Math.random()*0.6,g:(q+r*2)%6===0}); }
  return function(c,W,H,dpr,T,msg){
    if(msg!==text){ text=msg; var bits=[], eb=new TextEncoder().encode(msg), i, y, gi=0; for(i=0;i<eb.length;i++) for(y=7;y>=0;y--) bits.push((eb[i]>>y)&1);
      if(bits.length) cells.forEach(function(ce){ if(ce.g) ce.b=bits[gi++%bits.length]; }); }
    c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,W,H);
    /* keep the star below the hint line; the reserved space only grows, so the tree doesn't jump when the hint clears */
    if(hintEl&&hintEl.textContent) hintBottom=Math.max(hintBottom,hintEl.getBoundingClientRect().bottom);
    var sc=H/(window.innerHeight||H), bt=document.querySelector('.bottom').getBoundingClientRect().top*sc, top=Math.max(Math.min(H*0.12,70),hintBottom?hintBottom*sc+12:0), fs=Math.max(9,Math.min((bt-top-40)/(ROWS+2),W/(ROWS*1.15+4)/0.62));
    c.textAlign='center'; c.textBaseline='middle'; c.font='700 '+(fs*1.9)+'px sans-serif'; c.fillStyle=T.s; c.shadowColor=T.s; c.shadowBlur=18; c.fillText('★',W/2,top+fs); c.shadowBlur=0;
    c.font='700 '+fs+'px ui-monospace,Menlo,Consolas,monospace';
    cells.forEach(function(ce){ if(!ce.g&&Math.random()<0.04) ce.b^=1; c.globalAlpha=ce.g?0.95:ce.a*(0.6+0.4*Math.random()); c.fillStyle=ce.g?T.g:(ce.r%2?T.b:T.a);
      c.fillText(ce.b,W/2+(ce.q-(ce.n-1)/2)*fs*0.62,top+fs*2.6+ce.r*fs); }); c.globalAlpha=1; };
}

/* three.js itself failed to load: a reading-only page (no composer, music or keepsake; those live in start()). */
function liteMode(){
  var cv0=document.getElementById('stage'), cv=cv0.cloneNode(false), c=null; cv0.parentNode.replaceChild(cv,cv0); try{ c=cv.getContext('2d'); }catch(e){}
  document.body.classList.remove('boot'); document.body.classList.add('lite'); var LS=STR[pickLang()];
  var got=Card.readCard(hashNow()), card=got.status==='ok'?got.card:null;
  var T=THEMES[card?card.theme:'ember']; document.body.setAttribute('data-theme',card?card.theme:'ember');
  var titleEl=document.getElementById('title'), hint=document.getElementById('hint'), toLine=document.getElementById('toLine'), fromLine=document.getElementById('fromLine'), openBtn=document.getElementById('openBtn');
  var text=card?card.msg:DEFAULT_MSG, paint=flatTree();
  function draw(){ if(!c) return; var dpr=Math.min(window.devicePixelRatio||1,2), W=window.innerWidth, H=window.innerHeight; if(cv.width!==Math.round(W*dpr)){ cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); }
    paint(c,W,H,dpr,T,text); }
  draw(); setInterval(draw,450); window.addEventListener('resize',draw);
  function open(){ if(!card||document.body.classList.contains('opened')) return; document.body.classList.remove('locked'); document.body.classList.add('opened');
    titleEl.textContent=card.msg.replace(/\s*\n\s*/g,' '); titleEl.className=(/^[\x20-\x7e]+$/.test(titleEl.textContent)?'':'kr '); fitTitleScroll(); hint.textContent=''; track('star_open',{role:'recipient'},true); }
  if(card){ document.body.classList.add('locked'); toLine.textContent=card.to?'To. '+card.to:LS.forYou; fromLine.textContent=card.from?'From. '+card.from:''; openBtn.textContent=LS.open;
    titleEl.textContent=''; titleEl.className='';
    hint.textContent=''; openBtn.addEventListener('click',open); cv.addEventListener('click',open); }
  else hint.textContent=got.status==='bad'?LS.bad:'';
  if(card) track('card_view',{role:'recipient'},true);
}

function start(){
  state.lang=pickLang();
  function T(k){ return STR[state.lang==='en'?'en':'ko'][k]; }
  var canvas=document.getElementById('stage');
  var MOBILE0=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
  if(!window.THREE){ liteMode(); return; }
  var renderer, flat=false;
  try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:false,alpha:true,powerPreference:MOBILE0?'default':'high-performance'});}
  catch(e){   /* no WebGL: keep every feature, swap only the 3D picture for the flat tree */
    var cv1=canvas.cloneNode(false); canvas.parentNode.replaceChild(cv1,canvas); canvas=cv1;
    renderer=flatRenderer(canvas); flat=true;
    if(!renderer){ liteMode(); return; }
    document.body.classList.add('flat');
  }
  /* Stands in for THREE.WebGLRenderer (only these five members are used). Repaints on resize, otherwise at the lite page's 450 ms flicker. */
  function flatRenderer(cv){
    var c=null; try{ c=cv.getContext('2d'); }catch(e){} if(!c) return null;
    var paint=flatTree(), dpr=1, w=1, h=1, last=0, dirty=true;
    return { domElement:cv, setClearColor:function(){}, setPixelRatio:function(p){ dpr=p; },
      setSize:function(W,H){ w=W; h=H; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); dirty=true; },
      render:function(){ var now=performance.now(); if(!dirty&&now-last<450) return; dirty=false; last=now;
        paint(c,w,h,dpr,THEMES[state.theme]||THEMES.ember,card?card.msg:DEFAULT_MSG); } };
  }
  var glLost=false, glLostAt=0, glWarned=false;
  canvas.addEventListener('webglcontextlost',function(e){ e.preventDefault(); glLost=true; glLostAt=performance.now(); },false);
  canvas.addEventListener('webglcontextrestored',function(){ glLost=false; glWarned=false; try{ drawAtlas(); if(typeof starTex!=='undefined'&&starTex) starTex.needsUpdate=true; if(typeof sharpTex!=='undefined'&&sharpTex) sharpTex.needsUpdate=true; resize(); }catch(e){} },false);
  renderer.setClearColor(0x000000,0);
  var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;

  var scene=new THREE.Scene();
  var camera=new THREE.PerspectiveCamera(38,1,0.1,60);
  var group=new THREE.Group(); scene.add(group);

  /* ---------- glyph atlas: [0][1][glow] ---------- */
  var atlasCanvas=document.createElement('canvas'); atlasCanvas.width=384; atlasCanvas.height=128;
  var atlas=new THREE.CanvasTexture(atlasCanvas);
  atlas.minFilter=THREE.LinearFilter; atlas.magFilter=THREE.LinearFilter; atlas.generateMipmaps=false;
  function drawAtlas(){
    var c=atlasCanvas.getContext('2d');
    c.globalCompositeOperation='source-over'; c.fillStyle='#000'; c.fillRect(0,0,384,128);
    c.textAlign='center'; c.textBaseline='middle'; c.font='700 78px "JetBrains Mono",ui-monospace,Menlo,Consolas,monospace';
    for(var i=0;i<2;i++){
      c.save(); c.beginPath(); c.rect(i*128+2,2,124,124); c.clip();
      c.globalCompositeOperation='lighter';
      c.shadowColor='#fff'; c.shadowBlur=12; c.fillStyle='rgba(255,255,255,.16)'; c.fillText(String(i),i*128+64,68);
      c.shadowBlur=2; c.fillStyle='#fff'; c.fillText(String(i),i*128+64,68);
      c.restore();
    }
    var g=c.createRadialGradient(320,64,0,320,64,60);
    g.addColorStop(0,'#fff'); g.addColorStop(.16,'rgba(255,255,255,.85)'); g.addColorStop(.4,'rgba(255,255,255,.22)'); g.addColorStop(1,'rgba(255,255,255,0)');
    c.globalCompositeOperation='source-over'; c.fillStyle=g; c.fillRect(258,2,124,124);
    atlas.needsUpdate=true;
  }
  drawAtlas();
  if(document.fonts&&document.fonts.load){document.fonts.load('700 78px "JetBrains Mono"').then(drawAtlas).catch(function(){});}

  /* ---------- geometry ---------- */
  var H=3.6, R=1.3, Y0=-H/2;
  var MOBILE=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||window.innerWidth<600;
  var LOW=MOBILE&&((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3);
  var N_FOL=LOW?2800:(MOBILE?4000:5200), N_GAR=LOW?440:(MOBILE?600:760), N_ORN=LOW?80:120, N_LIT=LOW?150:(MOBILE?240:320), N_GND=LOW?420:(MOBILE?600:900), N_TRK=LOW?70:110, N_STAR=LOW?110:170;
  var N=N_FOL+N_GAR+N_ORN+N_LIT+N_GND+N_TRK+N_STAR;
  var pos=new Float32Array(N*3), posT=new Float32Array(N*3), sca=new Float32Array(N*3), rnd=new Float32Array(N*4), fix=new Float32Array(N), pal=new Float32Array(N);
  var seed=1; function rand(){seed=(seed*1664525+1013904223)>>>0; return seed/4294967296;}
  var P={tiers:6,depth:0.24,R:1.3,tp:0.92,arms:0,twist:0,turns:6.5,dir:1,nG:1,star:{pts:5,inner:0.42}};
  var ornPos=[], ornN=0, garShown=0;
  var STAR_Y=Y0+H+0.24;
  var k=0, GAR0=N_FOL, HMAX=0.93, built=false, geomUntil=-1, i,h,a,r;
  for(i=0;i<N;i++){ var u0=Math.random()*2-1,t0=Math.random()*6.2832,r0=2.3+Math.random()*2.2,s0=Math.sqrt(1-u0*u0);
    sca[i*3]=r0*s0*Math.cos(t0); sca[i*3+1]=r0*u0*0.8+0.2; sca[i*3+2]=r0*s0*Math.sin(t0); }
  function put(x,y,z,size,kind,fixed,p,phase){
    posT[k*3]=x;posT[k*3+1]=y;posT[k*3+2]=z;
    rnd[k*4]=(phase===undefined?rand():phase);rnd[k*4+1]=size;rnd[k*4+2]=rand();rnd[k*4+3]=kind;
    fix[k]=fixed;pal[k]=p;k++;
  }
  /* A fixed skeleton of drooping boughs, so every sentence grows on the same well-shaped fir: layers, gaps between branches, bright tips. */
  var TIERS=12, boughs=[], tierW=[], swag=[], bpt=[0,0,0];
  (function(){ var s0=97531; function r0(){ s0=(s0*1664525+1013904223)>>>0; return s0/4294967296; }
    var acc=0, j;
    for(j=0;j<TIERS;j++){ var f=j/(TIERS-1), hj=0.03+0.9*Math.pow(f,0.97), K=Math.round(10-6*f), off=r0()*6.2832, list=[];
      for(var b=0;b<K;b++) list.push({a:off+6.2832*b/K+(r0()-0.5)*0.44,lf:0.78+0.36*r0(),droop:0.14+0.22*r0(),lift:0.02+0.1*r0()});
      boughs.push({h:hj,list:list}); acc+=Math.pow(1-hj,0.9)*K; tierW.push(acc); }
    for(j=0;j<TIERS;j++) tierW[j]/=acc;
    var th=0; while(th<8*6.2832){ var st=6.2832/6.1*(0.62+0.76*r0()); swag.push({a0:th,a1:th+st,sag:0.05+0.12*r0()}); th+=st; } })();
  function tierR(j){ return P.R*Math.pow(1-boughs[j].h,0.9); }
  function boughPoint(j,b,t){ var bg=boughs[j].list[b], Rj=tierR(j)*bg.lf, r=t*Rj; bpt[0]=Math.cos(bg.a)*r; bpt[1]=Y0+boughs[j].h*H+(bg.lift*t-bg.droop*t*t)*Rj*1.15; bpt[2]=Math.sin(bg.a)*r; return bg; }
  function pickTier(u){ var j=0; while(j<TIERS-1&&tierW[j]<u) j++; return j; }
  function leaf(hide){ var r1=rand(),r2=rand(),r3=rand(),r4=rand(),r5=rand(),r6=rand(),r7=rand(), x,y,z,tip;
    if(r1<0.4){ var hh=1-Math.sqrt(r2); hh=Math.min(hh*0.99,0.985); var aa=r3*6.2832, tier=(hh*TIERS)%1, rr=P.R*Math.pow(1-hh,0.9)*(0.8+0.2*(1-tier))*(0.25+0.72*Math.pow(r4,0.5)); x=Math.cos(aa)*rr; y=Y0+hh*H; z=Math.sin(aa)*rr; tip=0.1+0.3*r5*r4; }
    else if(r1<0.44){ var h2=0.925+0.07*r2, a2=r3*6.2832, r9=P.R*Math.pow(1-h2,0.9)*(0.3+0.7*r4)+0.008; x=Math.cos(a2)*r9; y=Y0+h2*H; z=Math.sin(a2)*r9; tip=0.45+0.55*r5; }
    else{ var j=pickTier(r2), K=boughs[j].list.length, b=Math.min(K-1,Math.floor(r3*K)), t=Math.pow(r4,0.55), bg=boughPoint(j,b,t), Rj=tierR(j);
      var w=(r5-0.5)*2*(0.05+0.24*t)*Rj*(0.6+0.4*bg.lf);
      x=bpt[0]-Math.sin(bg.a)*w; z=bpt[2]+Math.cos(bg.a)*w; y=bpt[1]+(r6-0.5)*0.15-0.07*r6*t; tip=t*t*(1-Math.abs(r5-0.5)*0.8); }
    put(x,y,z,hide?0:0.07+r7*0.045,0,-1,Math.max(0,tip)); }
  var ornPos=[], ornN=0, garShown=0;
  function buildTree(text,instant){
    var cs=Array.from(text), n=cs.length, enc=new TextEncoder(), B=enc.encode(text).length*8, t=Math.min(1,Math.sqrt(B/1100)), j, q;
    seed=20261225;                                   /* same dice every time: only the sentence changes the tree */
    P.R=1.3+0.14*t;                                  /* bounded: a three-letter note is never thin, a long letter never bloated */
    var words=text.split(/\s+/).filter(Boolean).length||1; P.star.pts=4+(words%5); P.star.inner=0.42;
    k=0;
    var nf=Math.round(N_FOL*(0.86+0.14*t));
    for(i=0;i<N_FOL;i++) leaf(i>=nf);
    /* garland: the sentence's bits in order, draped from bough to bough in uneven swags instead of a perfect spiral */
    garShown=N_GAR; if(typeof uni!=='undefined'&&uni) uni.uGarN.value=garShown;
    var turns=4.2+2.2*t, M=1500, px=[],py=[],pz=[],cum=[0],L=0, si=0;
    for(j=0;j<=M;j++){ var u0=j/M, th=turns*6.2832*u0, hh=0.045+(HMAX-0.045)*u0; while(si<swag.length-1&&th>swag[si].a1) si++;
      var su=(th-swag[si].a0)/(swag[si].a1-swag[si].a0), dip=4*su*(1-su), rr=(P.R*Math.pow(1-hh,0.9)*0.97+0.03)*(1-0.07*dip);
      px.push(Math.cos(th)*rr); py.push(Y0+hh*H+0.02-swag[si].sag*dip*(0.45+0.9*(1-hh))); pz.push(Math.sin(th)*rr);
      if(j){ L+=Math.hypot(px[j]-px[j-1],py[j]-py[j-1],pz[j]-pz[j-1]); cum.push(L); } }
    var seg=1;
    garShown=Math.min(N_GAR,Math.floor(L/0.066)); if(typeof uni!=='undefined'&&uni) uni.uGarN.value=garShown;
    for(q=0;q<garShown;q++){ var d=L*(q+0.5)/garShown; while(seg<M&&cum[seg]<d) seg++; var f=(d-cum[seg-1])/Math.max(1e-6,cum[seg]-cum[seg-1]);
      put(px[seg-1]+(px[seg]-px[seg-1])*f,py[seg-1]+(py[seg]-py[seg-1])*f,pz[seg-1]+(pz[seg]-pz[seg-1])*f,0.1,1,0,0,q); }
    for(i=garShown;i<N_GAR;i++) leaf(true);
    /* bulbs: one per letter, hung near the tips of boughs, climbing loosely in reading order */
    ornN=Math.min(n,N_ORN); ornPos.length=0;
    for(i=0;i<N_ORN;i++){ var ra=rand(), rb=rand();
      if(i<ornN){ var bb=enc.encode(cs[i]), bsum=0; for(j=0;j<bb.length;j++) bsum+=bb[j];
        var tj=Math.min(TIERS-1,Math.floor(((i+0.15+0.7*rb)/ornN)*TIERS)), K=boughs[tj].list.length; boughPoint(tj,Math.min(K-1,Math.floor(ra*K)),ornN>40?0.55+0.45*rb:0.9+0.1*rb);
        var ox=bpt[0], oy=bpt[1]-0.07, oz=bpt[2];
        put(ox,oy,oz,/\S/.test(cs[i])?0.17+(bsum%5)*0.022:0,2,-1,bsum%3,i); ornPos.push([ox,oy,oz]); }
      else put(0,Y0,0,0,2,-1,0,2000+i); }
    for(i=0;i<N_LIT;i++){ var la=rand(), lb=rand(), lc=rand(), ld=rand(), lj=pickTier(la), lK=boughs[lj].list.length; boughPoint(lj,Math.min(lK-1,Math.floor(lb*lK)),0.5+0.5*lc);
      put(bpt[0]+(ld-0.5)*0.12,bpt[1]-0.03,bpt[2]+(lc-0.5)*0.12,0.06+ld*0.085,2,-1,(i%3),1000+la); }
    for(i=0;i<N_GND;i++){ var ring=Math.floor(rand()*9); r=0.45+ring*0.29+rand()*0.03; a=rand()*6.2832;
      put(Math.cos(a)*r,Y0-0.42,Math.sin(a)*r,0.07,3,-1,0,r); }
    for(i=0;i<N_TRK;i++){ a=rand()*6.2832; r=0.1+rand()*0.04; put(Math.cos(a)*r,Y0-0.42+rand()*0.46,Math.sin(a)*r,0.06,0,-1,2); }
    /* the star is cut from the same cloth as the tree: a faceted star of 0s and 1s */
    var sn=P.star.pts, Ro=0.34, Ri=Ro*P.star.inner, vx=[], vy=[], no=Math.round(N_STAR*0.55), e, f2;
    for(j=0;j<2*sn;j++){ a=Math.PI/2+j*Math.PI/sn; r=j%2?Ri:Ro; vx.push(Math.cos(a)*r); vy.push(Math.sin(a)*r); }
    for(i=0;i<N_STAR;i++){ var sx,sy,sz;
      if(i<no){ var tt=i/no*2*sn; e=Math.floor(tt); f2=tt-e; var e2=(e+1)%(2*sn); sx=vx[e]+(vx[e2]-vx[e])*f2; sy=vy[e]+(vy[e2]-vy[e])*f2; sz=(rand()-0.5)*0.02; }
      else{ e=Math.floor(rand()*2*sn); var e3=(e+1)%(2*sn), u1=rand(), u2=rand(); if(u1+u2>1){ u1=1-u1; u2=1-u2; }
        sx=vx[e]*u1+vx[e3]*u2; sy=vy[e]*u1+vy[e3]*u2; sz=(rand()<0.5?-1:1)*(1-Math.hypot(sx,sy)/Ro)*0.13; }
      put(sx,STAR_Y+sy,sz,i<no?0.082:0.066,4,-1,i<no?0:1); }
    rndAttr.needsUpdate=true; palAttr.needsUpdate=true;
    if(instant||!built){ pos.set(posT); posAttr.needsUpdate=true; built=true; geomUntil=-1; } else geomUntil=uni.uTime.value+1.8;
    drawStar();
  }

  var geo=new THREE.BufferGeometry();
  var posAttr=new THREE.BufferAttribute(pos,3); geo.setAttribute('position',posAttr);
  var scaAttr=new THREE.BufferAttribute(sca,3); geo.setAttribute('aScatter',scaAttr);
  var rndAttr=new THREE.BufferAttribute(rnd,4); geo.setAttribute('aRand',rndAttr);
  var fixAttr=new THREE.BufferAttribute(fix,1); geo.setAttribute('aFixed',fixAttr);
  var palAttr=new THREE.BufferAttribute(pal,1); geo.setAttribute('aPal',palAttr);
  var bit2=new Float32Array(N); for(i=0;i<N;i++) bit2[i]=-1; var bit2Attr=new THREE.BufferAttribute(bit2,1); geo.setAttribute('aBit2',bit2Attr);
  var mid=new Float32Array(N*3), aux=new Float32Array(N*2), midAttr=new THREE.BufferAttribute(mid,3), auxAttr=new THREE.BufferAttribute(aux,2); geo.setAttribute('aMid',midAttr); geo.setAttribute('aAux',auxAttr);

  function col(hex){return new THREE.Color(hex);}
  var T0=THEMES[state.theme];
  var uni={
    uTime:{value:0},uMorph:{value:1},uPx:{value:1000},uDist:{value:8},uAspect:{value:1},uHover:{value:0},
    uMouse:{value:new THREE.Vector2(9,9)},
    uPulse:{value:[new THREE.Vector4(0,0,0,-99),new THREE.Vector4(0,0,0,-99),new THREE.Vector4(0,0,0,-99)]},
    uColA:{value:col(T0.a)},uColB:{value:col(T0.b)},uColG:{value:col(T0.g)},
    uO0:{value:col(T0.o[0])},uO1:{value:col(T0.o[1])},uO2:{value:col(T0.o[2])},
    uColS:{value:col(T0.s)},uStarK:{value:0},uStarY:{value:STAR_Y},
    uH:{value:H},uText:{value:0},uTextDim:{value:0},uWell:{value:new THREE.Vector4(0,0,0,0)},
    uNotes:{value:[new THREE.Vector2(0,-99),new THREE.Vector2(0,-99),new THREE.Vector2(0,-99),new THREE.Vector2(0,-99)]},uMsgBits:{value:120},uHi:{value:new THREE.Vector2(0,8)},uHiChar:{value:-9},uBuild:{value:1},uLookOn:{value:0},uLit:{value:Array.apply(null,Array(16)).map(function(){ return new THREE.Vector4(0,-99,0,0); })},uGarN:{value:120},uGarPulse:{value:-1},uRevOn:{value:0},uRevT:{value:0},uCalm:{value:0},uStarLit:{value:0.25},uFocus:{value:0},uAtlas:{value:atlas}
  };
  var VS=[
  'attribute vec3 aScatter; attribute vec4 aRand; attribute float aFixed; attribute float aPal; attribute float aBit2; attribute vec3 aMid; attribute vec2 aAux;',
  'uniform float uTime,uMorph,uPx,uDist,uAspect,uHover,uH,uMsgBits,uText,uTextDim; uniform vec2 uMouse,uHi; uniform float uHiChar,uBuild,uGarN,uStarLit,uFocus,uGarPulse,uRevOn,uRevT,uCalm; uniform vec4 uPulse[3]; uniform vec4 uWell; uniform vec4 uLit[16]; uniform float uLookOn; uniform vec2 uNotes[4];',
  'uniform vec3 uColA,uColB,uColG,uO0,uO1,uO2,uColS; uniform float uStarK,uStarY;',
  'varying vec3 vCol; varying float vAlpha; varying float vCell;',
  'float hash(float n){return fract(sin(n)*43758.5453);}',
  'void main(){',
  '  float kind=aRand.w; bool gar=kind>0.5&&kind<1.5; bool orn=kind>1.5&&kind<2.5; bool star=kind>3.5; bool gnd=kind>2.5&&!star;',
  '  float ph=gar?hash(aRand.x*0.731):(orn?fract(aRand.x*0.618034):aRand.x);',
  '  vec3 p=position;',
  '  if(star){ float ra=uTime*0.5; float rc=cos(ra),rs=sin(ra); p=vec3(p.x*rc-p.z*rs,p.y,p.x*rs+p.z*rc); p.y=uStarY+(p.y-uStarY)*(1.0+uStarK); p.xz*=1.0+uStarK; }',
  '  if(!star) p.xz*=1.0+0.018*sin(uTime*1.2+p.y*2.6);',
  '  float key=gar?clamp(aRand.x/max(uGarN,1.0),0.0,1.0):clamp(position.y/uH+0.5,0.0,1.0); key=mix(key,ph,0.14);',
  '  float m=uBuild>0.5?clamp(uMorph*1.8-(1.0-key)*0.8,0.0,1.0):clamp(uMorph*1.7-ph*0.7,0.0,1.0); m=m*m*(3.0-2.0*m); if(gnd) m*=1.0-uText; if(star) m=0.0;',
  '  float sa=(uTime*0.07+m*1.2)*(1.0-uText); float cs=cos(sa),sn=sin(sa);',
  '  vec3 sc=vec3(aScatter.x*cs-aScatter.z*sn,aScatter.y+mix(0.12,0.012,uText)*sin(uTime*0.6+ph*6.283),aScatter.x*sn+aScatter.z*cs);',
  '  float lead=0.0, ra=0.0, rb=0.0; bool rev=uRevOn>0.5&&!gnd&&!star;',
  '  if(rev){ if(lead>0.5){ ra=smoothstep(1.4,2.6,uRevT); rb=smoothstep(3.7,4.7,uRevT); m=rb; } else { float st=1.0+3.4*(1.0-pow(1.0-aAux.x,2.0)); m=smoothstep(st,st+1.8,uRevT); } }',
  '  if(rev&&lead>0.5) p=mix(mix(p,aMid,ra),sc,rb); else p=mix(p,sc,m);',
  '  if(uBuild>0.5&&!gnd&&!star){ float sw=m*(1.0-m)*3.2; float c2=cos(sw),s2=sin(sw); p=vec3(p.x*c2-p.z*s2,p.y+m*(1.0-m)*0.35,p.x*s2+p.z*c2); }',
  '  float boost=0.0; float wl=0.0;',
  '  if(uWell.w>0.001&&!gnd&&!star){ vec3 dw=uWell.xyz-p; float dl=length(dw); wl=uWell.w*exp(-dl*dl*0.42);',
  '    float wa=uTime*(1.6+aRand.z*2.6)+ph*6.283; float wr=0.22+0.5*sqrt(aRand.z);',
  '    vec3 orb=uWell.xyz+wr*vec3(cos(wa),sin(wa*1.3+ph*3.0)*0.75,sin(wa)); p=mix(p,orb,wl*0.94); }',
  '  for(int i=0;i<3;i++){ float age=uTime-uPulse[i].w; if(age>0.0&&age<5.0){ vec3 d=p-uPulse[i].xyz; float dist=length(d)+1e-4;',
  '    float w=exp(-pow((dist-age*1.7)*3.2,2.0))*exp(-age*0.8); p+=(d/dist)*w*0.22; boost+=w; } }',
  '  vec4 mv=modelViewMatrix*vec4(p,1.0); vec4 clip=projectionMatrix*mv;',
  '  vec2 dm=clip.xy/clip.w-uMouse; dm.x*=uAspect; float md=length(dm)+1e-5;',
  '  float hover=exp(-md*md*30.0)*uHover;',
  '  clip.xy+=vec2(dm.x/uAspect,dm.y)*hover*0.085*clip.w;',
  '  gl_Position=clip;',
  '  float ex=clamp(hover*0.3+boost,0.0,1.0);',
  '  float tick=floor(uTime*mix(0.35+aRand.z*1.1,14.0,clamp(boost,0.0,1.0))+ph*17.0);',
  '  float bit=step(0.5,hash(aRand.z*91.7+tick*12.9898));',
  '  if(aFixed>-0.5) bit=aFixed;',
  '  if(aBit2>-0.5&&m>0.5) bit=aBit2;',
  '  float tw=0.5+0.5*sin(uTime*(1.2+aRand.z*2.4)+ph*6.283);',
  '  float hy=clamp((position.y/uH)+0.5,0.0,1.0);',
  '  vec3 c; float al; float size=aRand.y;',
  '  if(gar){',
  '    float run=0.5+0.5*sin(aRand.x*0.22-uTime*2.4);',
  '    float mi=mod(aRand.x,uMsgBits); float hi=step(uHi.x-0.5,mi)*step(mi,uHi.x+uHi.y-0.5)*(1.0-uCalm);',
  '    float gk=aRand.x/max(uGarN,1.0); float sweep=exp(-pow((gk-uGarPulse)/0.055,2.0));',
  '    c=mix(uColG,vec3(1.0),clamp(hi*0.6+sweep*0.5,0.0,1.0)); al=(0.42+0.2*bit+0.16*run+1.1*sweep)*(1.0+hi*0.9)*(1.0-0.72*uFocus*(1.0-hi)); size*=1.0+hi*0.22+hi*uFocus*0.25+sweep*0.3; vCell=bit;',
  '  }else if(orn){',
  '    c=aPal<0.5?uO0:(aPal<1.5?uO1:uO2); al=(aRand.y>0.15?0.3+0.14*tw:0.11+0.42*tw*tw)*(1.0-0.6*uFocus); vCell=2.0; if(abs(aRand.x-uHiChar)<0.5){ al*=2.3/(1.0-0.6*uFocus); size*=1.5; c=mix(c,vec3(1.0),0.45); }',
  '  }else if(star){',
  '    c=mix(uColS,vec3(1.0),aPal<0.5?0.22:0.05+0.3*tw); al=(aPal<0.5?0.95:0.3+0.55*tw)*uStarLit; vCell=aPal<0.5?1.0:bit;',
  '  }else if(gnd){',
  '    float rp=0.5+0.5*sin(aRand.x*9.0-uTime*1.6);',
  '    c=mix(uColA,uColB,rp*0.6); al=(0.1+0.5*rp)*smoothstep(3.2,0.5,aRand.x); vCell=bit;',
  '  }else{',
  '    float tipK=min(aPal,1.0); c=mix(uColA,uColB,clamp(pow(hy,1.3)*0.4+tipK*0.55+tw*0.18,0.0,1.0)); al=(0.2+0.5*tw)*(0.55+0.95*tipK)*(aPal>1.5?0.5:1.0)*(1.0-0.7*uFocus); size*=0.98+0.26*tipK; vCell=bit;',
  '  }',
  '  float nb=0.0; for(int j=0;j<4;j++){ float na=uTime-uNotes[j].y; if(na>0.0&&na<2.0){ float dy=(position.y-uNotes[j].x)/0.15; nb+=exp(-dy*dy)*exp(-na*3.2); } }',
  '  nb*=(gnd?0.0:1.0)*(1.0-m)*(1.0-uCalm); c=mix(c,uColG,clamp(nb*0.55,0.0,0.6)); al*=1.0+nb*1.5; size*=1.0+nb*0.22;',
  '  al*=mix(1.0,0.11,step(aBit2,-1.5)*m)*mix(1.0,1.35,step(-0.5,aBit2)*m);',
  '  float tm=m*uText; size*=mix(1.0,orn?0.0:0.68,tm)*(1.0-0.22*uTextDim*tm); if(orn) al*=1.0-tm; else al*=mix(1.0,1.7,tm)*(1.0-0.9*uTextDim*tm);',
  '  al*=1.0-wl*0.72; size*=1.0-wl*0.25;',
  '  c=mix(c,vec3(1.0),clamp(ex*0.5,0.0,1.0)); al*=1.0+ex*0.9; size*=1.0+hover*0.16+boost*1.3;',
  '  float fog=clamp(1.0-((-mv.z)-uDist)*0.5,0.1,1.25);',
  '  vCol=c; vAlpha=al*fog*mix(1.0,0.6,m);',
  '  if(rev){ if(lead>0.5){ float gl=smoothstep(0.25,1.2,uRevT)*(1.0-rb); vCol=mix(vCol,mix(uColG,vec3(1.0),0.45),gl); vAlpha*=1.0+2.4*gl; size*=1.0+0.75*ra*(1.0-rb)+0.3*gl; } else vAlpha*=1.0-0.55*smoothstep(0.3,1.4,uRevT)*(1.0-m); }',
  '  if(gnd) vAlpha*=1.0-0.85*uCalm;',
  '  if(aRand.y<0.001) vAlpha=0.0;',
  '  if(uLookOn>0.5){ float lk=0.0, ed=0.0; for(int li=0;li<16;li++){ float ld=distance(p,uLit[li].xyz), lr=uLit[li].w; lk=max(lk,1.0-smoothstep(lr*0.62,lr+0.001,ld)); ed=max(ed,smoothstep(lr*0.5,lr*0.8,ld)*(1.0-smoothstep(lr*0.8,lr+0.001,ld))); } vAlpha*=mix(0.17,1.0,lk)+ed*0.5; }',      /* first look: lit only near where a letter has landed */
  '  gl_PointSize=max(size*uPx/(-mv.z),1.0);',
  '}'].join('\n');
  var FS=[
  'precision mediump float; uniform sampler2D uAtlas; varying vec3 vCol; varying float vAlpha; varying float vCell;',
  'void main(){ vec2 uv=vec2((clamp(gl_PointCoord.x,0.02,0.98)+vCell)/3.0,1.0-gl_PointCoord.y);',
  '  float t=texture2D(uAtlas,uv).r; if(t<0.012) discard; gl_FragColor=vec4(vCol,t*vAlpha); }'].join('\n');
  function glowBlend(m){ m.blending=THREE.AdditiveBlending; return m; }
  var mat=glowBlend(new THREE.ShaderMaterial({uniforms:uni,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,depthTest:false}));
  var points=new THREE.Points(geo,mat); points.frustumCulled=false; group.add(points);

  /* ---------- binary snow ---------- */
  var NS=LOW?420:(MOBILE?680:1100), sp=new Float32Array(NS*3), sr=new Float32Array(NS*3);
  for(i=0;i<NS;i++){ a=rand()*6.2832; r=0.4+Math.sqrt(rand())*4.6; sp[i*3]=Math.cos(a)*r; sp[i*3+1]=rand()*8; sp[i*3+2]=Math.sin(a)*r;
    sr[i*3]=rand(); sr[i*3+1]=0.035+rand()*0.05; sr[i*3+2]=rand(); }
  var sgeo=new THREE.BufferGeometry();
  sgeo.setAttribute('position',new THREE.BufferAttribute(sp,3)); sgeo.setAttribute('aR',new THREE.BufferAttribute(sr,3));
  var suni={uCalm:uni.uCalm,uTime:uni.uTime,uPx:uni.uPx,uDist:uni.uDist,uAtlas:uni.uAtlas,uCol:{value:col(T0.snow)}};
  var smat=new THREE.ShaderMaterial({uniforms:suni,transparent:true,depthWrite:false,depthTest:false,
    vertexShader:[
    'attribute vec3 aR; uniform float uTime,uPx,uDist,uCalm; varying float vA; varying float vCell;',
    'void main(){ vec3 p=position; p.y=mod(p.y-uTime*(0.16+aR.x*0.3),8.0)-3.4;',
    '  p.x+=sin(uTime*0.5+aR.z*40.0)*0.22; p.z+=cos(uTime*0.4+aR.x*40.0)*0.22;',
    '  vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv;',
    '  vCell=step(0.5,fract(sin(aR.z*91.7+floor(uTime*0.8+aR.x*9.0)*12.9898)*43758.5453));',
    '  float edge=smoothstep(-3.4,-2.4,p.y)*smoothstep(4.6,3.2,p.y);',
    '  vA=(0.16+0.4*aR.z)*edge*clamp(1.0-((-mv.z)-uDist)*0.2,0.15,1.2)*(1.0-0.55*uCalm);',
    '  gl_PointSize=max(aR.y*uPx/(-mv.z),1.0); }'].join('\n'),
    fragmentShader:[
    'precision mediump float; uniform sampler2D uAtlas; uniform vec3 uCol; varying float vA; varying float vCell;',
    'void main(){ vec2 uv=vec2((clamp(gl_PointCoord.x,0.02,0.98)+vCell)/3.0,1.0-gl_PointCoord.y);',
    '  float t=texture2D(uAtlas,uv).r; if(t<0.012) discard; gl_FragColor=vec4(uCol,t*vA); }'].join('\n')});
  glowBlend(smat);
  var snow=new THREE.Points(sgeo,smat); snow.frustumCulled=false; group.add(snow);

  /* ---------- star ---------- */
  var sc2=document.createElement('canvas'); sc2.width=sc2.height=256;
  function drawStar(){ var c=sc2.getContext('2d'); c.globalCompositeOperation='source-over'; c.clearRect(0,0,256,256); c.globalCompositeOperation='lighter';
    var g=c.createRadialGradient(128,128,0,128,128,120); g.addColorStop(0,'rgba(255,255,255,.42)'); g.addColorStop(.2,'rgba(255,255,255,.16)'); g.addColorStop(.55,'rgba(255,255,255,.04)'); g.addColorStop(1,'rgba(255,255,255,0)');
    c.fillStyle=g; c.fillRect(0,0,256,256);
    function beam(len,w,rot){ c.save(); c.translate(128,128); c.rotate(rot); var gg=c.createLinearGradient(0,-len,0,len);
      gg.addColorStop(0,'rgba(255,255,255,0)'); gg.addColorStop(.5,'rgba(255,255,255,.55)'); gg.addColorStop(1,'rgba(255,255,255,0)');
      c.fillStyle=gg; c.beginPath(); c.moveTo(0,-len); c.quadraticCurveTo(w,0,0,len); c.quadraticCurveTo(-w,0,0,-len); c.fill(); c.restore(); }
    beam(126,2.2,0); beam(96,2.0,Math.PI/2);
    if(typeof starTex!=='undefined'&&starTex) starTex.needsUpdate=true; }
  drawStar();
  var starTex=new THREE.CanvasTexture(sc2);
  var starMat=glowBlend(new THREE.SpriteMaterial({map:starTex,color:col(T0.s),depthWrite:false,depthTest:false,transparent:true}));
  var star=new THREE.Sprite(starMat); star.position.set(0,STAR_Y,0); group.add(star);

  /* ---------- message → garland bits ---------- */
  function plainOf(str){ var t=clip(str,MAXLEN+8).replace(/\s*\n\s*/g,' ').replace(/\s+/g,' ').trim(); return t||DEFAULT_MSG; }
  /* lines for display: the writer's own breaks win; otherwise balance the words so no line is left dangling */
  function msgLines(str,maxc){
    var raw=(str&&str.trim())?clip(str.trim(),MAXLEN+8):DEFAULT_MSG, out=[];
    function chunk(w){ var cs=Array.from(w), n=Math.ceil(cs.length/maxc), per=Math.ceil(cs.length/n), o=[]; for(var x=0;x<cs.length;x+=per) o.push(cs.slice(x,x+per).join('')); return o; }
    function balance(line){
      var words=[]; line.split(/\s+/).forEach(function(w){ if(!w) return; if(Array.from(w).length>maxc) words=words.concat(chunk(w)); else words.push(w); });
      if(!words.length) return [];
      var lens=words.map(function(w){return Array.from(w).length;}), total=lens.reduce(function(a,b){return a+b;},0)+words.length-1;
      var L=Math.min(words.length,Math.max(1,Math.ceil(total/maxc))), best=null, bestCost=1e9;
      for(;L<=words.length;L++){ best=null; bestCost=1e9;
        /* rest[z]: width of words z.. with their spaces; prunes splits whose remaining words can't fit in the lines left (was exponential on many short words) */
        var rest=[]; rest[words.length]=0; for(var z=words.length-1;z>=0;z--) rest[z]=rest[z+1]+lens[z]+1;
        (function rec(i,left,cur,acc){ if(left===1){ var w=-1; for(var x=i;x<words.length;x++) w+=lens[x]+1; var a2=acc.concat([w]); if(Math.max.apply(null,a2)>maxc) return;
            var cost=Math.max.apply(null,a2)*10-Math.min.apply(null,a2); if(cost<bestCost){ bestCost=cost; best=cur.concat([words.slice(i).join(' ')]); } return; }
          var w2=-1; for(var j=i;j<=words.length-left;j++){ w2+=lens[j]+1; if(w2>maxc) break; if(rest[j+1]<=(left-1)*(maxc+1)) rec(j+1,left-1,cur.concat([words.slice(i,j+1).join(' ')]),acc.concat([w2])); } })(0,L,[],[]);
        if(best) break; }
      return best||words;
    }
    if(raw.indexOf('\n')>=0) raw.split('\n').forEach(function(l){ l=l.trim(); if(l) out=out.concat(Array.from(l).length>maxc?balance(l):[l]); else if(out.length&&out[out.length-1]!=='') out.push(''); });
    else{ var sents=(raw.match(/[^.!?…~]+[.!?…~]*["'”’)\]]*\s*/g)||[raw]).map(function(x){return x.trim();}).filter(Boolean);
      if(sents.length>1&&Array.from(raw).length>14) sents.forEach(function(sn,ix){ if(ix) out.push(''); out=out.concat(balance(sn)); });
      else out=balance(raw); }
    /* '' marks a paragraph gap; drop gaps before text when the letter is long */
    var tl=out.filter(Boolean).length; if(tl+out.length>18||tl>9) out=out.filter(Boolean);
    while(out.length&&out[out.length-1]==='') out.pop();
    return out;
  }
  var chars=[],charBits=[],decodeIdx=0,decodeAt=0, decodeEl=document.getElementById('decode');
  var textBox=null;
  function setMessage(str,defer){
    var text=plainOf(str);
    var enc=new TextEncoder(), bits=[]; chars=[]; charBits=[];
    Array.from(text).forEach(function(ch){ var b=enc.encode(ch), s=bits.length;
      for(var x=0;x<b.length;x++) for(var y=7;y>=0;y--) bits.push((b[x]>>y)&1);
      chars.push(ch); charBits.push([s,bits.length-s]); });
    function lay(){ for(var q=0;q<N_GAR;q++){ var gid=GAR0+q, gk=rnd[gid*4+3]; fix[gid]=(gk>0.5&&gk<1.5)?bits[rnd[gid*4]%bits.length]:-1; } fixAttr.needsUpdate=true; }
    buildTree(text,uni.uTime.value<3); lay(); warmFont(text); schedulePrewarm(); uni.uMsgBits.value=bits.length; msgBits=bits; decodeIdx=0; decodeAt=0; if(typeof renderTitle==='function') renderTitle();
  }
  var msgBits=[];
  var demoLeft=0;
  function stepDecode(forced){
    if(!chars.length) return;
    for(var sk=0;sk<chars.length&&!/\S/.test(chars[decodeIdx]);sk++) decodeIdx=(decodeIdx+1)%chars.length;
    var cb=charBits[decodeIdx], s=cb[0], n=cb[1]; uni.uHi.value.set(s,n); var show=!locked&&(forced||demoLeft>0); uni.uHiChar.value=show?decodeIdx:-9; if(typeof titleHi==='function') titleHi(show?decodeIdx:-1); if(demoLeft>0&&!forced) demoLeft--;
    var out=''; for(var q=0;q<n;q++){ out+=msgBits[s+q]; if(q%8===7&&q<n-1) out+=' '; }
    var ch=locked?'?':chars[decodeIdx];
    decodeEl.textContent=''; decodeEl.appendChild(document.createTextNode(out+' → '));
    var sp2=document.createElement('span'); sp2.className='ch'; sp2.textContent=ch; decodeEl.appendChild(sp2);
    decodeIdx=(decodeIdx+1)%chars.length;
  }

  /* ---------- bits → letters ---------- */
  var textOn=false;
  var LETTER_FONT='"Diphylleia","Nanum Myeongjo","AppleMyungjo","Noto Serif KR","Batang",serif';
  /* The font comes in slices, so new characters can bring in a new one. One that lands while the letter is forming is applied
     when it has settled: otherwise the letter would stay in the fallback face. */
  var fontLate=false;
  function warmFont(text){ if(!document.fonts||!document.fonts.load) return; try{ document.fonts.load('400 40px "Diphylleia"',text).then(function(){ fontGen++; if(typeof fitTitleScroll==='function') fitTitleScroll(); if(mode===1&&revOn) fontLate=true; else if(mode===1) buildText(); else schedulePrewarm(); },function(){}); }catch(e){} }
  /* The costly half of buildText (laying out the lines, rasterising them, reading the pixels back) depends only on the
     message, the orientation and which fonts are loaded, so it is cached and done ahead of time, not on the star tap.
     The read-back canvas is created with willReadFrequently: a GPU canvas stalls on getImageData, badly so on phones. */
  var rasterKey='', raster=null, fontGen=0, rasterCanvas=null, rasterCtx=null, sharpKey='', glowWarm=0, prewarmT=0;
  function textRaster(){
    /* Phones: lines are as long as the screen allows at a reading size, so a sentence is not chopped every two or three words.
       The size eases from ~30px for a short note to ~21px for a full letter; line length follows from it and the screen width. */
    var portrait=W<Hh*0.8, cps=Array.from(plainOf(state.msg)), nch=cps.length, nNarrow=cps.filter(function(ch){ return /[\x20-\x7e]/.test(ch); }).length,
      cwF=nch?(nNarrow*0.5+(nch-nNarrow)*1.0)/nch:0.5, latinMsg=cwF<0.7,      /* average width per character in em: Latin ~0.5, Hangul and emoji ~1; an emoji no longer turns an English letter into short Korean-width lines */
      tpx=Math.max(23,Math.min(Math.max(24,Math.min(W*0.075,40)),31-Math.max(0,nch-16)*0.07)),
      maxc=portrait?Math.max(latinMsg?14:7,Math.floor(Math.min(W,520)*0.86/(tpx*cwF))):Math.max(14,Math.ceil(nch/5)),
      key=state.msg+'\u0000'+portrait+'\u0000'+fontGen+'\u0000'+maxc;
    if(raster&&key===rasterKey) return raster;
    var lines=msgLines(state.msg,maxc);
    var cw=portrait?1200:1440,chh=portrait?1500:840;
    if(!rasterCanvas){ rasterCanvas=document.createElement('canvas'); try{ rasterCtx=rasterCanvas.getContext('2d',{willReadFrequently:true}); }catch(e){} if(!rasterCtx) rasterCtx=rasterCanvas.getContext('2d'); }
    if(rasterCanvas.width!==cw||rasterCanvas.height!==chh){ rasterCanvas.width=cw; rasterCanvas.height=chh; } else rasterCtx.clearRect(0,0,cw,chh);
    var c=rasterCtx;
    var raw=(state.msg&&state.msg.trim())?state.msg:DEFAULT_MSG, latin=/^[\x20-\x7e\n]+$/.test(raw);
    var fam=LETTER_FONT, sty='400 ', lh=latin?1.3:1.62, trk=latin?0.035:0.05, fs=300, GAP=0.55;
    var nText=lines.filter(Boolean).length, nGap=lines.length-nText, rows=nText+nGap*GAP;
    function setFont(ctx,px){ ctx.font=sty+px+'px '+fam; try{ ctx.letterSpacing=(px*trk).toFixed(2)+'px'; }catch(e){} }
    setFont(c,fs); var mw=1; lines.forEach(function(l){ if(l) mw=Math.max(mw,c.measureText(l).width); });
    fs=Math.max(30,Math.floor(Math.min(fs*(cw-110)/mw,(chh-80)/(rows*lh),portrait?(latin?340:185):(latin?310:170))));
    var ys=[], yy=chh/2-(rows*fs*lh)/2+fs*lh/2; lines.forEach(function(l){ if(l){ ys.push(yy); yy+=fs*lh; } else { ys.push(-1); yy+=fs*lh*GAP; } });
    function paint(ctx,scale){ ctx.setTransform(scale,0,0,scale,0,0); setFont(ctx,fs); ctx.textAlign='center'; ctx.textBaseline='middle';
      lines.forEach(function(l,li){ if(l) ctx.fillText(l,cw/2,ys[li]); }); ctx.setTransform(1,0,0,1,0,0); }
    function paintAll(ctx,scale){ ctx.globalCompositeOperation='source-over'; ctx.fillStyle='#fff'; paint(ctx,scale); }
    paintAll(c,1);
    var d=c.getImageData(0,0,cw,chh).data, pts=[];
    for(var y=0;y<chh;y+=3) for(var x=(y/3|0)%2;x<cw;x+=3) if(d[(y*cw+x)*4+3]>64){ pts.push(x,y); }
    raster={tpx:tpx,cw:cw,chh:chh,fs:fs,pts:pts,n:pts.length/2,textYs:ys.filter(function(v){return v>=0;}),paintAll:paintAll,key:key}; rasterKey=key; return raster;
  }
  function paintSharp(R){ if(sharpKey===R.key) return;
    if(sharpCanvas.width!==Math.round(R.cw*TS)||sharpCanvas.height!==Math.round(R.chh*TS)){ sharpCanvas.width=Math.round(R.cw*TS); sharpCanvas.height=Math.round(R.chh*TS); }
    var s2=sharpCanvas.getContext('2d'); s2.clearRect(0,0,sharpCanvas.width,sharpCanvas.height); R.paintAll(s2,TS); sharpTex.needsUpdate=true; sharpKey=R.key; }
  /* in idle time: raster + sharp layer, then draw the (fully transparent) text layer for a couple of frames so its shader
     compiles and its texture uploads now rather than in the middle of the reveal */
  function idle(fn){ if(window.requestIdleCallback) requestIdleCallback(fn,{timeout:1500}); else setTimeout(fn,0); }
  /* after the tree has grown (not during the intro), and in two slices so neither is a long freeze */
  function prewarmText(){ if(mode===1) return; if(uni.uTime.value<3.5||look){ schedulePrewarm(); return; }
    try{ var R=textRaster(); if(R.n) idle(function(){ if(mode===1) return; try{ paintSharp(R); glowWarm=2; }catch(e){} }); }catch(e){} }
  function schedulePrewarm(){ clearTimeout(prewarmT); prewarmT=setTimeout(function(){ idle(prewarmText); },600); }
  function buildText(){
    var R=textRaster(), cw=R.cw, chh=R.chh, pts=R.pts, n=R.n, textYs=R.textYs, fpts=[];
    if(!n) return false;
    var fitPx=!flat&&(W<Hh||(card&&Hh<500));      /* phones, turned sideways too: placed to the pixel between From / To and the button */
    if(fitPx) layoutCam(true);      /* the pixel placement below needs the camera's aim for the block as it is now; it is then held (see layoutCam) */
    var dist=baseDistT*zoom, vis=2*dist*Math.tan(camera.fov*Math.PI/360)*(W/Hh), TW=Math.min(6.4,vis*0.9), cy=lookYT+0.12, ids=[];
    /* The letter is set at a reading size, not blown up to fill the screen: a short message used to come out several
       times larger than a long one. capPx is the tallest the type may be on screen, in CSS px; long messages still shrink to fit. */
    var capPx=(W<Hh&&!flat)?R.tpx:Math.max(24,Math.min(W*0.075,40)), capTW=capPx*cw/R.fs*(2*dist*Math.tan(camera.fov*Math.PI/360))/Hh;
    if(!fitPx){ var visH=3.75; if(TW*chh/cw>visH) TW=visH*cw/chh; TW=Math.min(TW,capTW); cy=-0.18; }
    /* Fit the painted letters, not the transparent canvas around them, into the space above the bottom card. */
    textBox=null;
    if(fitPx){ var minX=cw,maxX=0; for(var px=0;px<pts.length;px+=2){ minX=Math.min(minX,pts[px]); maxX=Math.max(maxX,pts[px]); }
      TW=Math.min(vis*0.86*cw/Math.max(1,maxX-minX),vis*2,capTW);
      var tnT=Math.tan(camera.fov*Math.PI/360), zc=Math.cos(0.1)*dist, yc=Math.sin(0.1)*dist-0.1, aL=lookYT-yc,
        topE=Math.max(Math.min(Hh*0.12,56)+(previewing?36:0)+16,namesReserve()), botE=letterFloor(),
        up=(chh/2-pts[1])/cw, dn=(pts[n*2-1]-chh/2)/cw, fit=Math.max(60,botE-topE)/((up+dn)*TW*Hh/(2*dist*tnT));
      if(fit<1) TW*=fit;
      var blockH=(up+dn)*TW*Hh/(2*dist*tnT), tPx=Math.max(topE,Math.min(botE-blockH,(Hh-blockH)/2)), kT=tnT*(1-2*tPx/Hh), yb;
      cy=yc+zc*(aL+kT*zc)/(zc-kT*aL)-up*TW; yb=cy-dn*TW;
      textBox={top:tPx,bottom:Hh/2*(1-zc*(yb-lookYT)/(((yb-yc)*aL+zc*zc)*tnT))}; }
    var f0=0; while(f0<chars.length-1&&!/\S/.test(chars[f0])) f0++; var ls=charBits[f0][0], ll=charBits[f0][1], rowSp=Math.min(0.13,vis*0.78/(ll+Math.floor(ll/8)*0.4)), rowW=(ll-1+Math.floor((ll-1)/8)*0.4)*rowSp;
    for(var q=0;q<N;q++){ bit2[q]=-1; aux[q*2]=0; aux[q*2+1]=0; var kd=rnd[q*4+3]; if(kd>2.5) continue;
      if(kd>1.5||rnd[q*4+1]<0.001){ sca[q*3]=posT[q*3]; sca[q*3+1]=posT[q*3+1]; sca[q*3+2]=posT[q*3+2]; continue; }
      if(kd>0.5&&rnd[q*4]>=ls&&rnd[q*4]<ls+ll&&fpts.length){ var bi2=rnd[q*4]-ls, fi=(Math.floor(Math.random()*(fpts.length/2)))*2;
        aux[q*2+1]=1; mid[q*3]=(bi2+Math.floor(bi2/8)*0.4)*rowSp-rowW/2; mid[q*3+1]=cy; mid[q*3+2]=0.35;
        sca[q*3]=(fpts[fi]-cw/2)/cw*TW; sca[q*3+1]=cy-(fpts[fi+1]-chh/2)/cw*TW; sca[q*3+2]=0.02; continue; }
      ids.push(q); }
    for(var s3=ids.length-1;s3>0;s3--){ var r3=Math.floor(Math.random()*(s3+1)), t3=ids[s3]; ids[s3]=ids[r3]; ids[r3]=t3; }
    /* spread the bits evenly over the strokes, and remember each one's place in reading order */
    for(var j=0;j<ids.length;j++){ var id=ids[j], si=Math.min(n-1,Math.floor((j+Math.random())*n/ids.length))*2, sx=pts[si], sy=pts[si+1], li2=0;
      for(var k4=1;k4<textYs.length;k4++) if(Math.abs(textYs[k4]-sy)<Math.abs(textYs[li2]-sy)) li2=k4;
      aux[id*2]=Math.min(1,(li2+sx/cw)/textYs.length);
      sca[id*3]=(sx+Math.random()-0.5-cw/2)/cw*TW; sca[id*3+1]=cy-(sy+Math.random()-0.5-chh/2)/cw*TW; sca[id*3+2]=(Math.random()-0.5)*0.05; }
    midAttr.needsUpdate=true; auxAttr.needsUpdate=true;
    scaAttr.needsUpdate=true; bit2Attr.needsUpdate=true; layoutKind=1;
    paintSharp(R); glowMesh.scale.set(TW,TW*chh/cw,1); glowMesh.position.set(0,cy,-0.02); return true;
  }

  /* the readable layer: crisp lettering with a warm halo, lit left to right once the bits have settled, with the bits glittering on top */
  var WHITE=new THREE.Color(0xffffff), IVORY=new THREE.Color(0xf3ebdd), TS=(LOW||MOBILE)?1:1.5, textReveal=0;
  var sharpCanvas=document.createElement('canvas'); sharpCanvas.width=16; sharpCanvas.height=16;
  var sharpTex=new THREE.CanvasTexture(sharpCanvas); sharpTex.minFilter=THREE.LinearFilter; sharpTex.generateMipmaps=false;
  var glowMat=new THREE.ShaderMaterial({
    uniforms:{tS:{value:sharpTex},uInk:{value:new THREE.Color(0xf3ebdd)},uFirst:{value:new THREE.Vector4(0,0,0,0)},uFirstOn:{value:0},uOp:{value:0},uReveal:{value:0},uTime:uni.uTime},
    vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:[
      'precision mediump float; uniform sampler2D tS; uniform vec3 uInk; uniform vec4 uFirst; uniform float uOp,uReveal,uTime,uFirstOn; varying vec2 vUv;',
      'void main(){ vec4 s=texture2D(tS,vUv);',
      '  float rev=smoothstep(0.0,0.2,uReveal*1.25-vUv.x);',
      '  float sheen=exp(-pow((vUv.x+vUv.y*0.25-(fract(uTime*0.08)*2.4-0.7))*5.0,2.0));',
      '  float inF=smoothstep(0.75,0.35,s.b);',
      '  float a=s.a*max(rev*uOp,inF*uFirstOn);',
      '  float sat=max(s.r,max(s.g,s.b))-min(s.r,min(s.g,s.b));',
      '  vec3 col=mix(uInk*(0.92+0.18*sheen),s.rgb,smoothstep(0.08,0.25,sat));',
      '  gl_FragColor=vec4(col*a,a); }'].join('\n'),
    transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide,
    blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
  var glowMesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),glowMat); glowMesh.visible=false; glowMesh.renderOrder=-1; group.add(glowMesh);
  var layoutKind=0, pv=new THREE.Vector3();
  function showCode(){}
  var titleEl=document.getElementById('title'), grownEl=document.getElementById('grown'), readingOn=false;
  function countsText(p){ p=p===undefined?1:p; var n=Math.round(chars.length*p), b=Math.round(msgBits.length*p); return L()==='ko'?(n+'글자 · '+b+'비트'):(n+(n===1?' letter · ':' letters · ')+b+' bits'); }
  var titleSpans=[], titleOn=null, unmasking=false;
  function titleHi(ix){ if(titleOn) titleOn.classList.remove('on'); titleOn=(ix>=0&&titleSpans[ix])||null; if(titleOn) titleOn.classList.add('on'); }
  function renderTitle(){
    var plain=chars.join(''), n=chars.length, latin=/^[\x20-\x7e]+$/.test(plain);
    if(typeof clearFlights==='function') clearFlights();
    titleEl.textContent=''; titleSpans=[]; titleOn=null;
    var hide=locked||unmasking;      /* before the card opens the title stays empty (hidden by h1:empty) */
    var brAt={}, rawLs=(state.msg||'').split('\n').map(function(l){return Array.from(clip(l,200).replace(/\s+/g,' ').trim()).length;}).filter(function(v){return v>0;}), acc2=-1;
    for(var bl=0;bl<rawLs.length-1;bl++){ acc2+=rawLs[bl]+1; brAt[acc2]=1; }
    if(!hide) chars.forEach(function(ch,ix){ if(!/\S/.test(ch)){ titleEl.appendChild(brAt[ix]&&!card?document.createElement('br'):document.createTextNode(' ')); titleSpans.push(null); return; }
      var sp=document.createElement('span'); sp.className='c'; sp.textContent=ch; sp.setAttribute('data-i',ix); sp.style.setProperty('--d',((ix*0.11)%6).toFixed(2)+'s'); titleEl.appendChild(sp); titleSpans.push(sp); });
    titleEl.className=latin||hide?'':'kr '; fitTitleScroll();
    var mine=!card&&!!(state.msg&&state.msg.trim()); document.body.classList.toggle('mine',mine); if(!mine&&!card&&document.body.classList.contains('lv')) setView(0);
    grownEl.textContent=countsText();
  }
  /* a title taller than its box scrolls: let touches reach it (letters still react to a tap, not to a scroll drag) */
  function fitTitleScroll(){ titleEl.classList.remove('scroll'); titleEl.classList.toggle('scroll',titleEl.scrollHeight>titleEl.clientHeight+10); titleEl.scrollTop=0; }
  window.addEventListener('resize',function(){ fitTitleScroll(); }); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fitTitleScroll);
  function titleAt(e){ var t=document.elementFromPoint(e.clientX,e.clientY); if(!t||!t.getAttribute||t.parentNode!==titleEl) return -1; var ix=t.getAttribute('data-i'); return ix===null?-1:+ix; }
  titleEl.addEventListener('click',function(e){ if(locked||mode!==0||card) return; firstGesture(); var ix=titleAt(e); if(ix<0) return; selectChar(ix); });
  /* tap a bulb: its letter, and its bits light up along the garland */
  var focusIdx=-1, focusStart=0, focusUntil=0, flights=[], liftIdx=-1, liftGi=-1, liftUntil=0;
  var flyEl=document.getElementById('fly'), liftEl=document.getElementById('lift');
  function scr(x,y,z,out){ pv.set(x,y,z).applyMatrix4(group.matrixWorld).project(camera); out[0]=(pv.x+1)/2*W; out[1]=(1-pv.y)/2*Hh; return out; }
  function garXY(gq,out){ var gx=(GAR0+gq)*3; return scr(posT[gx],posT[gx+1],posT[gx+2],out); }
  /* a letter is chosen (from the sentence, or from the tree): it glows, the tree dims, and its own bits light up */
  function selectChar(ix,fromTree,gi){
    if(ix<0||ix>=chars.length||!/\S/.test(chars[ix])||locked||unmasking) return false;
    if(!fromTree&&!letterTapped){ letterTapped=true; document.body.classList.add('knows'); }
    bulbTapped=true; tipAt=0; demoLeft=0; focusIdx=ix; focusStart=uni.uTime.value; focusUntil=focusStart+3.2; decodeIdx=ix; stepDecode(true); decodeAt=focusUntil;
    if(actx&&musicOn) bell(charNote(chars[ix]).m,actx.currentTime+0.01,0.1,1.6);
    if(fromTree){ liftIdx=ix; liftGi=gi===undefined?-1:gi; liftUntil=focusStart+2.4; liftEl.textContent=chars[ix]; }
    else startFly(ix);
    return true;
  }
  /* The letter thins to a ghost and its bits leave as one thread of light: in order, along one shared curve, each melting into the
     garland where the tree keeps that very bit. The garland answers with a glow and the letter inks back in. Nothing flies back. */
  /* shared with the first look: easings, glyphs drawn once as small glowing pictures, and a point that can slide along the garland */
  function ss(a,b,x){ x=Math.max(0,Math.min(1,(x-a)/(b-a))); return x*x*(3-2*x); }
  function ease3(u){ return u<0.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2; }
  function glyph(ch,font,px,pad,fill,glow,blur,dp){ var c=document.createElement('canvas'), s=Math.ceil((px+pad*2)*dp); c.width=c.height=s; var x=c.getContext('2d'); x.textAlign='center'; x.textBaseline='middle'; x.font=font; x.setTransform(dp,0,0,dp,0,0); var m=(px+pad*2)/2;
    x.shadowColor=glow; x.shadowBlur=blur*dp; x.fillStyle=fill; x.fillText(ch,m,m); x.shadowBlur=2*dp; x.fillText(ch,m,m); return c; }
  var bitSpr=null, glowSpr=null;
  function bitSprite(b){ if(!bitSpr) bitSpr=[0,1].map(function(v){ return glyph(String(v),'700 28px "JetBrains Mono",ui-monospace,Menlo,monospace',28,10,'#fff1d6','rgba(255,186,96,.8)',6,2); }); return bitSpr[b]; }
  function glowSprite(){ if(!glowSpr){ var c=document.createElement('canvas'); c.width=c.height=128; var x=c.getContext('2d'), g=x.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(255,232,186,.95)'); g.addColorStop(0.22,'rgba(255,200,124,.34)'); g.addColorStop(1,'rgba(255,180,90,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); glowSpr=c; } return glowSpr; }
  /* a point between two neighbours on the garland, so light can slide along it */
  function garAt(f,out){ var i=Math.max(0,Math.min(garShown-2,Math.floor(f))), k=Math.max(0,Math.min(1,f-i)); garXY(i,out); var x=out[0], y=out[1]; garXY(i+1,out); out[0]=x+(out[0]-x)*k; out[1]=y+(out[1]-y)*k; return out; }
  var letterTapped=false, soloAt=0, flyC=null, flyX=null, flyDirty=false;
  /* until someone taps a letter, one sets off on its own every so often: the invitation is the thing itself */
  function tickSolo(time){ if(look||letterTapped||locked||unmasking||building||mode!==0||pending!==null||!sheet.hidden||flights.length||reduced||titleEl.offsetWidth<2) { soloAt=Math.max(soloAt,time+2.5); return; }
    if(time<soloAt) return; soloAt=time+7.5; var live=[]; for(var a=0;a<titleSpans.length;a++) if(titleSpans[a]) live.push(a); if(!live.length) return;
    var ix=live[Math.floor(Math.random()*live.length)]; startFly(ix); if(actx&&musicOn) bell(charNote(chars[ix]).m,actx.currentTime+0.01,0.035,1.4); }
  function flyReady(){ if(!flyC){ flyC=document.createElement('canvas'); flyC.setAttribute('aria-hidden','true'); flyEl.appendChild(flyC); flyX=flyC.getContext('2d'); }
    var dp=Math.min(window.devicePixelRatio||1,2), w=Math.round(W*dp), h=Math.round(Hh*dp); if(flyC.width!==w||flyC.height!==h){ flyC.width=w; flyC.height=h; } return dp; }
  function startFly(ix){
    var sp=titleSpans[ix]; if(!sp||titleEl.offsetWidth<2) return;      /* a hidden title (opened card, screen-reader only) has no real box */
    for(var a=0;a<flights.length;a++) if(flights[a].ix===ix) return;          /* already out: let it finish */
    var cb=charBits[ix], n=Math.min(cb[1],24), parts=[], laps=Math.max(1,Math.floor(garShown/msgBits.length)), best=1e9, g0=cb[0];
    for(var p=0;p<laps;p++){ var g=p*msgBits.length+cb[0]; if(g+cb[1]>garShown) break; var o=(GAR0+g)*3, Z=posT[o+2]*Math.cos(rotY)-posT[o]*Math.sin(rotY), c=(Z<0.15?9:0)+Math.random(); if(c<best){ best=c; g0=g; } }      /* a lap of the garland that faces us */
    for(var q=0;q<n;q++){ var k=Math.floor(q*cb[1]/n); parts.push({b:msgBits[cb[0]+k],gi:Math.min(garShown-1,g0+k),ox:0.22+0.56*Math.random(),oy:0.25+0.5*Math.random(),d:q/n*0.55,w:Math.random()-0.5}); }
    flights.push({ix:ix,sp:sp,start:uni.uTime.value,parts:parts,side:Math.random()<0.5?-1:1,lit:false});
  }
  function endFlight(fl){ if(fl.sp) fl.sp.style.opacity=''; }
  function clearFlights(){ for(var a=0;a<flights.length;a++) endFlight(flights[a]); flights=[]; if(flyX){ flyX.setTransform(1,0,0,1,0,0); flyX.clearRect(0,0,flyC.width,flyC.height); } }
  var xy=[0,0];
  function tickFocus(time,dt){ tickSolo(time);
    var on=time<focusUntil&&mode===0&&pending===null&&focusIdx>=0&&focusIdx<chars.length;
    uni.uFocus.value+=((on?1:0)-uni.uFocus.value)*Math.min(1,dt*5);
    if(flights.length||flyDirty){ var dp=flyReady(), c=flyX; c.setTransform(dp,0,0,dp,0,0); c.clearRect(0,0,W,Hh); c.globalCompositeOperation='lighter'; flyDirty=flights.length>0; group.updateMatrixWorld(); }
    for(var a=flights.length-1;a>=0;a--){ var fl=flights[a], ft=time-fl.start;
      if(ft>3.3||mode!==0||!fl.sp||!fl.sp.parentNode){ endFlight(fl); flights.splice(a,1); continue; }
      var r=fl.sp.getBoundingClientRect(); fl.sp.style.opacity=(1-0.82*ss(0,0.4,ft)+0.82*ss(2.25,3.15,ft)).toFixed(2);
      if(!fl.lit&&ft>1.3){ fl.lit=true; decodeIdx=fl.ix; uni.uHi.value.set(charBits[fl.ix][0],charBits[fl.ix][1]); decodeAt=Math.max(decodeAt,time+1.8); }      /* the garland lights the bits that just arrived */
      /* the thread itself: a hair of light between the last bit and the first */
      var P=fl.parts, mid=P[P.length>>1], hx=r.left+r.width/2, hy=r.top+r.height/2; garXY(mid.gi,xy);
      var tx=xy[0]-hx, ty=xy[1]-hy, tl=Math.sqrt(tx*tx+ty*ty)||1, bn=fl.side*Math.min(80,tl*0.2), e1=ease3(Math.max(0,Math.min(1,(ft-0.15)/1.5))), e0=ease3(Math.max(0,Math.min(1,(ft-0.15-P[P.length-1].d)/1.5)));
      if(e1>0.01&&e0<0.99){ var pts=[], kk; for(kk=0;kk<=18;kk++){ var ee=e0+(e1-e0)*kk/18, bw=Math.sin(Math.PI*ee)*bn; pts.push(hx+tx*ee-ty/tl*bw, hy+ty*ee+tx/tl*bw); }
        var gr=c.createLinearGradient(pts[0],pts[1],pts[36],pts[37]); gr.addColorStop(0,'rgba(255,214,150,0)'); gr.addColorStop(0.7,'rgba(255,226,176,.42)'); gr.addColorStop(1,'rgba(255,244,220,.75)');
        c.globalAlpha=ss(0.15,0.5,ft)*(1-ss(0.9,1,e0+0.0001)); c.strokeStyle=gr; c.lineWidth=1.1; c.lineCap='round'; c.beginPath(); c.moveTo(pts[0],pts[1]); for(kk=1;kk<=18;kk++) c.lineTo(pts[kk*2],pts[kk*2+1]); c.stroke(); }
      for(var f=0;f<fl.parts.length;f++){ var o=fl.parts[f], go=Math.max(0,Math.min(1,(ft-0.15-o.d)/1.5)), born=ss(0,0.3,ft-o.d*0.35); if(born<=0||go>=1) continue;
        var sx=r.left+r.width*o.ox, sy=r.top+r.height*o.oy; garXY(o.gi,xy); var dx=xy[0]-sx, dy=xy[1]-sy, len=Math.sqrt(dx*dx+dy*dy)||1, nx=-dy/len, ny=dx/len, bend=fl.side*Math.min(80,len*0.2);
        for(var tr=go>0?2:0;tr>=0;tr--){ var e=ease3(Math.max(0,go-tr*0.035)), bow=Math.sin(Math.PI*e), off=(bend+o.w*10)*bow, x=sx+dx*e+nx*off, y=sy+dy*e+ny*off, S=(15-5*e)*48/28, A=born*(1-ss(0.86,1,go));
          if(!tr){ c.globalAlpha=A*0.3; c.drawImage(glowSprite(),x-13,y-13,26,26); }
          c.globalAlpha=A*(tr?0.28/tr:1); c.drawImage(bitSprite(o.b),x-S/2,y-S/2,S,S); }
        if(go>0.8){ var GS=34; c.globalAlpha=0.3*ss(0.8,0.97,go); c.drawImage(glowSprite(),xy[0]-GS/2,xy[1]-GS/2,GS,GS); } } }
    /* from the tree: the letter itself surfaces above the bits that were touched, with no box around it */
    if(time<liftUntil&&mode===0&&liftIdx>=0){ group.updateMatrixWorld();
      if(liftGi>=0&&liftGi<garShown) garXY(liftGi,xy); else if(liftIdx<ornN) scr(ornPos[liftIdx][0],ornPos[liftIdx][1],ornPos[liftIdx][2],xy); else { xy[0]=W/2; xy[1]=Hh*0.4; }
      var la=time-(liftUntil-2.4); liftEl.style.transform='translate('+xy[0].toFixed(1)+'px,'+(xy[1]-26-Math.min(1,la/0.8)*22).toFixed(1)+'px) translate(-50%,-100%)'; liftEl.style.opacity=liftUntil-time<0.6?0:1; }
    else liftEl.style.opacity=0;
  }
  function L(){ return state.lang==='en'?'en':'ko'; }

  /* ---------- modes: 0 tree · 1 letters · 2 binary tree ---------- */
  var mode=0, pending=null, mdBtns=document.querySelectorAll('.md');
  function markMode(m){ for(var b=0;b<mdBtns.length;b++) mdBtns[b].setAttribute('aria-pressed',+mdBtns[b].getAttribute('data-m')===m?'true':'false'); }
  function enterMode(m){
    if(m===0){ mode=0; return; }
    if(m!==1||!buildText()){ mode=0; markMode(0); return; }
    building=false; demoLeft=0; titleHi(-1); uni.uHiChar.value=-9; revOn=true; revT=0; fontLate=false; firstBell=false; revScale=revealHold?1:1.7; uni.uRevOn.value=1; uni.uRevT.value=0;
    uni.uText.value=1; morphT=1; mode=m; tiltT=0.1; reassembleAt=m===1?uni.uTime.value+REV_TOTAL/revScale+(revealHold?Math.min(7,3.5+chars.length*0.04):Math.min(12,5.5+chars.length*0.07)):0; revealHold=false; decodeIdx=0; decodeAt=uni.uTime.value+1.6;
    arp([72,79,84],0.24,0.07);
  }
  function goMode(m){
    if(uni.uTime.value<3) return; var cur=pending!==null?pending:mode; if(m===cur) return;
    markMode(m);
    if(mode===0&&pending===null&&uni.uMorph.value<0.06){ enterMode(m); return; }
    revOn=false; uni.uRevOn.value=0; finishReveal();
    pending=m; morphT=0; reassembleAt=0; mode=0; if(m===0){ building=true; buildDur=3.4; titleHi(-1); }
  }
  for(i=0;i<mdBtns.length;i++) mdBtns[i].addEventListener('click',function(){ firstGesture(); goMode(+this.getAttribute('data-m')); });

  /* ---------- music box (Web Audio, public-domain carols) ---------- */
  var AC=window.AudioContext||window.webkitAudioContext, actx=null, master=null, wet=null, musicOn=false, noteQ=[], tempoMul=1, spinE=0, noteN=0, starKick=0;
  var sndBtn=document.getElementById('snd');
  var SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  function midi(n){ return 12*(parseInt(n.charAt(n.length-1),10)+1)+SEMI[n.charAt(0)]; }
  function mkSong(bpm,beats,mel,chords){
    var ev=[], b=0;
    mel.split(/\s+/).forEach(function(tok){ if(!tok) return; var pr=tok.split(':'), d=parseFloat(pr[1]); if(pr[0]!=='R') ev.push({b:b,m:midi(pr[0])+12,d:d,k:0}); b+=d; });
    var bars=chords.split(/\s+/).filter(Boolean);
    bars.forEach(function(ch,bi){ var per=ch.split(','); for(var j=0;j<beats;j++){ var r=36+SEMI[(per[j]||per[per.length-1])]+12;
      var pat=beats===3?[r-12,r+7,r+12]:[r-12,r+7,r+12,r+7]; ev.push({b:bi*beats+j,m:pat[j],d:1,k:1,down:j===0}); } });
    ev.sort(function(x,y){return x.b-y.b||y.k-x.k;});
    return {bpm:bpm,ev:ev,len:bars.length*beats};
  }
  var songs=[
    mkSong(92,3,
      'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 '+
      'A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 '+
      'D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:3',
      'C C C C G G C C F F C C F F C C G G C C C G C C'),
    mkSong(138,3,
      'R:2 G4:1 C5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:1 A4:1 D5:1 D5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 G4:1 '+
      'E5:1 E5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:2 G4:1 '+
      'C5:1 C5:1 C5:1 B4:2 B4:1 C5:1 B4:1 A4:1 G4:2 D5:1 E5:1 D5:1 C5:1 G5:1 G4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:3',
      'C C F D G E A F,G,G C C G A G C G F,G,G C'),
    mkSong(168,4,
      'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 '+
      'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 G4:1 G4:1 F4:1 D4:1 C4:4',
      'C C C C F C D G C C C C F C G C'),
    mkSong(112,3,   /* The First Noel (저 들 밖에 한밤중에): verse twice, then the Nowell refrain */
      'R:2 E4:.5 D4:.5 C4:1.5 D4:.5 E4:.5 F4:.5 G4:2 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:2 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:1 A4:1 B4:1 C5:1 G4:1 F4:1 E4:2 E4:.5 D4:.5 '+
      'C4:1.5 D4:.5 E4:.5 F4:.5 G4:2 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:2 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:1 A4:1 B4:1 C5:1 G4:1 F4:1 E4:2 E4:.5 D4:.5 '+
      'C4:1.5 D4:.5 E4:.5 F4:.5 G4:2 C5:.5 B4:.5 A4:2 A4:1 G4:3 C5:1 B4:1 A4:1 G4:1 A4:1 B4:1 C5:1 G4:1 F4:1 E4:3',
      'C C C F C F G C,C,G C C C F C F G C,C,G C C E F C F G C,C,G C')
  ];
  songs[2].ev.forEach(function(e){ if(e.k===0) e.m+=12; });
  var si=0, ei=0, nextT=0;
  function mtof(m){return 440*Math.pow(2,(m-69)/12);}
  function initAudio(){
    if(actx||!AC) return;
    try{ actx=new AC(); }catch(e){ actx=null; return; }
    master=actx.createGain(); master.gain.value=0;
    var comp=actx.createDynamicsCompressor(); master.connect(comp); comp.connect(actx.destination);
    var dl=actx.createDelay(1); dl.delayTime.value=0.31; var fb=actx.createGain(); fb.gain.value=0.4;
    var lp=actx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=2600; wet=actx.createGain(); wet.gain.value=0.3;
    wet.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(master);
    setInterval(sched,40);
  }
  var voices=0, MAX_VOICES=40;                      /* a hard ceiling on simultaneous oscillators, however fast someone taps */
  function tone(type,f,t,vel,dur,send){
    if(voices>=MAX_VOICES||document.hidden) return; voices++;
    var o=actx.createOscillator(), g=actx.createGain(); o.type=type; o.frequency.value=f;
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vel,t+0.008); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g); g.connect(master); if(send) g.connect(wet); o.onended=function(){ voices=Math.max(0,voices-1); try{ g.disconnect(); }catch(e){} }; o.start(t); o.stop(t+dur+0.05);
  }
  function bell(m,t,vel,dur){ var f=mtof(m); tone('sine',f,t,vel,dur,true); tone('sine',f*4.0,t,vel*0.16,0.3,false); tone('sine',f*2.0,t,vel*0.12,dur*0.5,false); }
  function sched(){ if(document.hidden) return;
    if(!actx||!musicOn||actx.state!=='running') return;
    var now=actx.currentTime; if(nextT<now) nextT=now+0.1;
    var guard=0;
    while(nextT<now+0.25&&guard++<64){
      var S=songs[si], e=S.ev[ei];
      if(e.k===0) bell(e.m,nextT,0.2,Math.min(2.6,0.9+e.d*0.6)); else tone('triangle',mtof(e.m),nextT,e.down?0.085:0.05,1.0,true);
      noteQ.push({t:nextT,m:e.m,k:e.k,down:e.down});
      ei++; var nb=ei<S.ev.length?S.ev[ei].b:S.len+2;
      nextT+=(nb-e.b)*60/(S.bpm*tempoMul);
      if(ei>=S.ev.length){ ei=0; si=(si+1)%songs.length; }
    }
  }
  function setMusic(on){
    musicOn=on; if(on){ initAudio(); if(!actx){ musicOn=false; } else { resumeAudio(); master.gain.setTargetAtTime(0.55,actx.currentTime,0.25); } }
    else if(actx){ master.gain.setTargetAtTime(0,actx.currentTime,0.12); }
    sndBtn.setAttribute('aria-pressed',musicOn?'true':'false'); sndBtn.textContent=musicOn?'♪ ON':'♪ OFF';
  }
  var autoTried=false;
  function firstGesture(){ if(autoTried) return; autoTried=true; setMusic(true); }
  /* touch pointerdown doesn't count as a user activation, so the context can stay suspended: retry on pointerup/click/touchend */
  function resumeAudio(){ if(!actx||actx.state==='running') return; try{ var rp=actx.resume(); if(rp&&rp.catch) rp.catch(function(){}); }catch(e){} }
  /* Music is on by default, and a browser lets it start only on a gesture: so the first tap or key ANYWHERE starts it, the header
     icons and the settings menu included (opening settings first used to leave it off, with the switch reading OFF). */
  ['pointerup','click','touchend','keydown'].forEach(function(ev){ document.addEventListener(ev,function(e){ if(ev==='keydown'&&(e.metaKey||e.ctrlKey||e.altKey||/^(Tab|Shift|Control|Alt|Meta|Escape)$/.test(e.key))) return; firstGesture(); if(musicOn) resumeAudio(); },true); });
  sndBtn.addEventListener('click',function(){ autoTried=true; setMusic(!musicOn); });
  var PENT=[72,74,76,79,81,84,86,88,91,93,96];
  function ring(h,vel){ if(!actx||!musicOn) return; var ix=Math.max(0,Math.min(PENT.length-1,Math.floor(h*PENT.length))); bell(PENT[ix],actx.currentTime+0.01,vel||0.22,2.4); }
  function charNote(ch){ var b=new TextEncoder().encode(ch), sum=0; for(var x=0;x<b.length;x++) sum+=b[x]; return {m:PENT[sum%PENT.length],long:((sum>>1)&1)===0}; }
  function arp(notes,gap,vel){ if(!actx||!musicOn) return; var t=actx.currentTime+0.01; notes.forEach(function(m,ix){ bell(m,t+ix*gap,vel||0.07,2.4); }); }

  /* ---------- theme ---------- */
  var target={};
  function setTheme(name,instant){
    var T=THEMES[name]; if(!T) return; state.theme=name; document.body.setAttribute('data-theme',name);
    target={uColA:col(T.a),uColB:col(T.b),uColG:col(T.g),uO0:col(T.o[0]),uO1:col(T.o[1]),uO2:col(T.o[2]),uColS:col(T.s),star:col(T.s),snow:col(T.snow)};
    var btns=document.querySelectorAll('.sw'); for(var b=0;b<btns.length;b++) btns[b].setAttribute('aria-pressed',btns[b].getAttribute('data-t')===name?'true':'false');
    if(instant) lerpTheme(1);
  }
  function lerpTheme(f){ ['uColA','uColB','uColG','uO0','uO1','uO2','uColS'].forEach(function(n){uni[n].value.lerp(target[n],f);});
    starMat.color.lerp(target.star,f); suni.uCol.value.lerp(target.snow,f); }

  /* ---------- sizing ---------- */
  var W=1,Hh=1,zoom=1,baseDist=8,lookY=-0.5,dprScale=1,slowAcc=0,slowN=0,slowRun=0,tryStep=0,tryFrom=1,tryAvg=0,tryLow=0,keptAvg=0,sheetK=0,sheetD=8,sheetLY=-0.5,cardFormEl=document.getElementById('cardForm');
  /* Phones draw at their own resolution (up to 3x): the digits are about 10px tall and turn to mush when stretched. */
  /* ?stat in the address shows the frame rate and drawing size in a corner, for checking on a real phone */
  var statEl=null; if(/[?&]stat\b/.test(location.search)){ statEl=document.createElement('div'); statEl.id='stat'; document.body.appendChild(statEl); }
  function dprCap(){ return Math.min(window.devicePixelRatio||1,MOBILE&&!flat?3:2); }
  function setDpr(){ var dpr=Math.max(0.75,dprCap()*dprScale); renderer.setPixelRatio(dpr); renderer.setSize(W,Hh,false); uni.uPx.value=Hh*dpr*0.5/Math.tan(camera.fov*Math.PI/360); }
  /* A slow frame rate is not proof of a slow GPU: Low Power Mode and some in-app browsers hold every page at 30fps.
     So when frames are slow, the lowest resolution (1.5x) is tried for under a second to learn how short a frame can get here.
     The sharpest of full, 2x and 1.5x that stays within 6% of that is kept: sharp where the limit is the cap, smooth where it is the GPU. */
  function tuneDpr(avg){
    var low=Math.min(1,1.5/dprCap()), mid=Math.min(1,2/dprCap());
    if(tryStep===1){ tryLow=avg;
      if(tryAvg<=avg*1.06){ tryStep=0; dprScale=tryFrom; keptAvg=tryAvg; }
      else if(mid>low+0.01&&mid<tryFrom-0.01){ tryStep=2; dprScale=mid; }
      else { tryStep=0; keptAvg=avg; }
      setDpr(); return; }
    if(tryStep===2){ tryStep=0; keptAvg=avg; if(avg>tryLow*1.06){ dprScale=low; keptAvg=tryLow; setDpr(); } return; }
    if(avg<=0.025||(keptAvg&&avg<keptAvg*1.3)||dprScale<=low+0.001){ slowRun=0; return; }
    if(++slowRun<2) return;      /* one slow stretch can be a hiccup */
    slowRun=0; tryStep=1; tryFrom=dprScale; tryAvg=avg; dprScale=low; setDpr();
  }
  function resize(){
    var ow=W, oh=Hh; W=window.innerWidth||1; Hh=window.innerHeight||1;
    setDpr();
    camera.aspect=W/Hh; camera.updateProjectionMatrix();
    uni.uAspect.value=W/Hh;
    layoutCam(true);
    if(mode===1&&(textBox||W<Hh)&&(W!==ow||Hh!==oh)) buildText();      /* the text was placed in pixels: place it again for the new screen */
  }
  var toLineEl=document.getElementById('toLine');
  var hintOn=false, baseDistT=8, lookYT=-0.5, camInit=false, camHold=false, bottomEl=document.querySelector('.bottom');
  var headEl=document.querySelector('.top>div');      /* the brand and countdown: the star must stay below them */
  var fromLineEl=document.getElementById('fromLine');
  /* opened card: From and To sit under the header (fixed, see index.html). Their resting place, without the tip's nudge (offsetTop ignores transforms) */
  /* Where From / To will end once the card is open. The letter is placed before they move up there, so this follows the CSS
     (--nt, the 28px step and the pill height on .bottom>.tofrom) instead of measuring; keep the two in step. */
  var safeProbe=document.createElement('div'); safeProbe.style.cssText='position:fixed;top:0;left:0;width:0;visibility:hidden;pointer-events:none;height:calc(max(18px,env(safe-area-inset-top) + 10px))'; document.body.appendChild(safeProbe);
  function namesReserve(){ var short=W>=Hh&&Hh<500, k=card?(toLineEl.textContent?1:0)+(fromLineEl.textContent?1:0):0; return k?Math.max(namesBottom(),safeProbe.offsetHeight+54+(previewing?36:0)+(short?-14:(k-1)*28+26)+30+14):0; }      /* 26: the first-time tip nudges the names down that far */
  /* the lowest the letter may reach. A card's bottom block still holds the To line and hints at this point; once open only the button is left */
  function letterFloor(){ var r=bottomEl.getBoundingClientRect(); return card?Math.max(r.top-36,r.bottom-parseFloat(getComputedStyle(bottomEl).paddingBottom)-48-26):r.top-36; }
  function namesBottom(){ if(getComputedStyle(toLineEl).position!=='fixed') return 0; var b=0; [toLineEl,fromLineEl].forEach(function(el){ if(el.textContent) b=Math.max(b,el.offsetTop+el.offsetHeight); }); return b?b+14:0; }
  var BASE_Y=Y0-0.6;      /* where the ground ring's front edge lands on screen, in tree units (measured) */
  function layoutCam(force){
    if(camHold&&camInit) return;      /* opening a card: the tree turns into the letter at the framing it already has, no zoom. ponytail: a resize while the letter is up waits for the tree to return */
    if(!force&&mode===1&&textBox) return;      /* a phone showing the message: the text was placed for this aim, so keep it until the tree returns or the screen changes */
    var bp=bottomEl.getBoundingClientRect(), headB=Math.max(headEl?headEl.getBoundingClientRect().bottom+14:0,namesBottom()), topPx=Math.max(headB,(hintOn?Math.max(Math.min(Hh*0.22,92),hintEl?hintEl.getBoundingClientRect().bottom+44:92):Math.min(Hh*0.12,56))+(previewing?36:0)), botPx=Math.max(0,Hh-bp.top-((W<Hh&&!toLineEl.textContent)?40:2)), freeH=Math.max(120,Hh-topPx-botPx);
    var tn=Math.tan(camera.fov*Math.PI/360), d=Math.max((card&&!locked?4.75:4.6)*Hh/(freeH*2*tn),3.15/(0.98*2*tn*(W/Hh)));
    baseDistT=d; lookYT=0.02+((topPx+freeH/2)-Hh/2)*(2*d*tn)/Hh;
    /* portrait: the tree sits low, its base just above the bottom block; spare room goes above the star, not under the base */
    if(W<Hh){ var yb=bp.top-14; d=Math.max(d,(STAR_Y+0.45-BASE_Y)*Hh/(Math.max(120,yb-topPx)*2*tn)); baseDistT=d; lookYT=BASE_Y+(yb-Hh/2)*(2*d*tn)/Hh; }
    if(!camInit){ camInit=true; baseDist=baseDistT; lookY=lookYT; }
  }
  /* The drawing buffer follows the window on the very next frame, so the tree is redrawn at the new size while the
     window is still being dragged (it used to wait and the old picture was stretched). The camera then eases to its place. */
  var rzDirty=false; function kbdOpen(){ var ae=document.activeElement; return MOBILE&&ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'); }
  window.addEventListener('resize',function(){ var ae=document.activeElement; if(MOBILE&&ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA')) return; rzDirty=true; });
  document.addEventListener('focusout',function(){ if(MOBILE) setTimeout(function(){ var ae=document.activeElement; if(!(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'))) rzDirty=true; },350); });
  window.addEventListener('orientationchange',function(){ setTimeout(function(){ rzDirty=true; },300); });
  resize();
  if(window.ResizeObserver){ try{ new ResizeObserver(function(){ layoutCam(); }).observe(bottomEl); }catch(e){} }

  /* ---------- interaction ---------- */
  var holdTimer=null,wellOn=false,wellT=0,lastPt={x:0,y:0};
  var rotY=0.4,velY=0,tilt=0.1,tiltT=0.1,dragging=false,ptrs={},moved=0,downT=0,pinch0=0,zoom0=1,hoverT=0,morphT=0,pulseN=0,reassembleAt=0,lastMove=0;
  var v3=new THREE.Vector3(), rc=new THREE.Raycaster(), ndc=new THREE.Vector2();
  var mouseT=new THREE.Vector2(9,9);
  function setMouse(e){ mouseT.set(e.clientX/W*2-1,-(e.clientY/Hh*2-1)); if(uni.uHover.value<0.02) uni.uMouse.value.copy(mouseT); }
  function keys(){return Object.keys(ptrs);}
  function localFromScreen(x,y,out){
    ndc.set(x/W*2-1,-(y/Hh*2-1)); rc.setFromCamera(ndc,camera);
    var o=rc.ray.origin,d=rc.ray.direction, den=d.x*d.x+d.z*d.z, t=den>1e-6?-(o.x*d.x+o.z*d.z)/den:baseDist;
    t=Math.max(2,Math.min(30,t-0.5));
    out.copy(d).multiplyScalar(t).add(o); out.y=Math.max(Y0-0.5,Math.min(Y0+H+0.3,out.y));
    group.updateMatrixWorld(); group.worldToLocal(out); return out;
  }
  function setWell(x,y){ localFromScreen(x,y,v3); uni.uWell.value.x=v3.x; uni.uWell.value.y=v3.y; uni.uWell.value.z=v3.z; }
  canvas.addEventListener('contextmenu',function(e){e.preventDefault();});
  canvas.addEventListener('pointerdown',function(e){
    firstGesture();
    try{canvas.setPointerCapture(e.pointerId);}catch(x){}
    ptrs[e.pointerId]={x:e.clientX,y:e.clientY}; var kk=keys();
    if(kk.length===1){dragging=true;moved=0;downT=performance.now();canvas.classList.add('drag');
      lastPt.x=e.clientX; lastPt.y=e.clientY; clearTimeout(holdTimer);
      holdTimer=setTimeout(function(){ if(dragging&&moved<8&&keys().length===1&&morphT<0.5&&uni.uTime.value>3){ wellOn=true; wellT=1; setWell(lastPt.x,lastPt.y); } },380);}
    else clearTimeout(holdTimer);
    if(kk.length===2){var p=ptrs[kk[0]],q=ptrs[kk[1]];pinch0=Math.hypot(p.x-q.x,p.y-q.y);zoom0=zoom;moved=99;}
    setMouse(e); hoverT=1;
  });
  canvas.addEventListener('pointermove',function(e){
    setMouse(e); hoverT=1; lastMove=performance.now();
    var p=ptrs[e.pointerId]; if(!p) return; var kk=keys();
    lastPt.x=e.clientX; lastPt.y=e.clientY;
    if(wellOn){ setWell(e.clientX,e.clientY); p.x=e.clientX; p.y=e.clientY; return; }
    if(kk.length===1&&dragging){ var dx=e.clientX-p.x,dy=e.clientY-p.y; moved+=Math.abs(dx)+Math.abs(dy);
      velY=dx*0.006; rotY+=velY; tiltT=Math.max(-0.25,Math.min(0.55,tiltT+dy*0.004)); }
    p.x=e.clientX;p.y=e.clientY;
    if(kk.length===2){var a2=ptrs[kk[0]],b2=ptrs[kk[1]],d=Math.hypot(a2.x-b2.x,a2.y-b2.y); if(pinch0>0) zoom=Math.max(0.6,Math.min(1.9,zoom0*pinch0/d));}
  });
  function up(e){
    var was=ptrs[e.pointerId]; delete ptrs[e.pointerId];
    clearTimeout(holdTimer);
    if(!keys().length){ dragging=false; canvas.classList.remove('drag');
      if(wellOn){ wellOn=false; wellT=0; velY=0; v3.set(uni.uWell.value.x,uni.uWell.value.y,uni.uWell.value.z); pulseAt(v3); arp([72,79,84,88],0.09,0.08); try{ if(navigator.vibrate) navigator.vibrate(10); }catch(x){} }
      else if(was&&moved<8&&performance.now()-downT<450) tap(e);
      if(e.pointerType!=='mouse') hoverT=0; }
  }
  canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',function(e){clearTimeout(holdTimer);wellOn=false;wellT=0;delete ptrs[e.pointerId]; if(!keys().length){dragging=false;canvas.classList.remove('drag');hoverT=0;}});
  canvas.addEventListener('pointerleave',function(e){ if(e.pointerType==='mouse'&&!dragging) hoverT=0; });
  canvas.addEventListener('wheel',function(e){ e.preventDefault(); zoom=Math.max(0.6,Math.min(1.9,zoom*Math.exp(e.deltaY*0.0012))); },{passive:false});

  function toggleScatter(){ if(locked){ if(uni.uTime.value>=3) reveal(); return; } if(!card) track('star_open',{role:'visitor'},true); starTapped=true; tipAt=0; var cur=pending!==null?pending:mode; goMode(cur===0?1:0); }
  function pulseAt(local){ var pv=uni.uPulse.value[pulseN%3]; pv.set(local.x,local.y,local.z,uni.uTime.value); pulseN++; }
  function tap(e){
    if(flat){ toggleScatter(); return; }   /* the flat tree has no 3D star to hit-test: any tap acts as the star */
    star.getWorldPosition(v3); v3.project(camera);
    var sx=(v3.x+1)/2*W, sy=(1-v3.y)/2*Hh;
    if(Math.hypot(sx-e.clientX,sy-e.clientY)<(locked?80:Math.max(40,W*0.05))){ toggleScatter(); pulseAt(star.position); return; }
    if(!locked&&mode===0&&ornN){ group.updateMatrixWorld(); var bi=-1, bd=30;
      for(var oi=0;oi<ornN;oi++){ pv.set(ornPos[oi][0],ornPos[oi][1],ornPos[oi][2]).applyMatrix4(group.matrixWorld); var dz=pv.z; pv.project(camera);
        var dd=Math.hypot((pv.x+1)/2*W-e.clientX,(1-pv.y)/2*Hh-e.clientY)+(dz<0?10:0); if(dd<bd&&/\S/.test(chars[oi])){ bd=dd; bi=oi; } }
      if(bi>=0&&selectChar(bi,true)) return;
      var gi=-1, gd=20;
      for(var gq=0;gq<garShown;gq+=1){ var gx=(GAR0+gq)*3; pv.set(posT[gx],posT[gx+1],posT[gx+2]).applyMatrix4(group.matrixWorld); var gz=pv.z; if(gz<-0.15) continue; pv.project(camera);
        var g2=Math.hypot((pv.x+1)/2*W-e.clientX,(1-pv.y)/2*Hh-e.clientY); if(g2<gd){ gd=g2; gi=gq; } }
      if(gi>=0){ var gHit=gi; gi=gi%Math.max(1,msgBits.length); for(var ci=0;ci<charBits.length;ci++){ if(gi>=charBits[ci][0]&&gi<charBits[ci][0]+charBits[ci][1]){ if(selectChar(ci,true,gHit)) return; break; } } } }
    localFromScreen(e.clientX,e.clientY,v3); pulseAt(v3); ring((v3.y-Y0)/H,0.24);
  }
  canvas.addEventListener('keydown',function(e){
    if(e.key==='ArrowLeft'){velY=-0.05;} else if(e.key==='ArrowRight'){velY=0.05;}
    else if(e.key===' '||e.key==='Enter'){e.preventDefault();toggleScatter();}
  });
  canvas.tabIndex=0;

  var input=document.getElementById('msg'); input.value=state.msg;
  input.addEventListener('pointerdown',firstGesture);
  input.addEventListener('input',function(){ state.msg=input.value; setMessage(state.msg); if(mode===1){ buildText(); reassembleAt=uni.uTime.value+6.5; } v3.set(0,Y0+H*0.4,0); pulseAt(v3); });
  var sws=document.querySelectorAll('.sw');
  for(i=0;i<sws.length;i++) sws[i].addEventListener('click',function(){ setTheme(this.getAttribute('data-t')); v3.set(0,Y0+H*0.45,0); pulseAt(v3); });

  setTheme(state.theme,true); setMessage(state.msg);

  /* ---------- send as a card: the message travels in the link ---------- */
  var locked=false, revealHold=false, hintEl=document.getElementById('hint'), previewing=false, pvEl=document.getElementById('pv'), sendMode='send',
      toLine=document.getElementById('toLine'), fromLine=document.getElementById('fromLine'), sendBtn=document.getElementById('sendBtn'),
      sheet=document.getElementById('sheet'), fTo=document.getElementById('f-to'), fFrom=document.getElementById('f-from'), fMsg=document.getElementById('f-msg'),
      fLink=document.getElementById('f-link'), linkBox=document.getElementById('linkBox'), fNote=document.getElementById('f-note'), card=null, viaCard=false;   /* viaCard: this page was opened from someone's card link (a preview does not count) */
  var badEl=document.getElementById('bad');
  function showBad(){ badEl.textContent=T('bad'); badEl.hidden=false; track('link_invalid',{},true);
    try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){} }      /* drop the broken fragment so it is not passed on */
  badEl.addEventListener('click',function(){ badEl.hidden=true; });
  function readHash(){ var r=Card.readCard(hashNow()); if(r.status==='ok'){ badEl.hidden=true; if(typeof endLook==='function'&&look) endLook(); applyCard(r.card); viaCard=true; track('card_view',{role:'recipient'},true); } else if(r.status==='bad') showBad(); }
  function applyCard(c){
    card=c; locked=true; state.msg=c.msg; input.value=''; setMessage(c.msg); setTheme(c.theme,true);
    setView(0);
    document.body.classList.add('locked'); document.body.classList.remove('opened'); renderTitle();
    toLine.textContent=c.to?'To. '+c.to:T('forYou'); fromLine.textContent=c.from?'From. '+c.from:'';
    setHint('');
    if(mode!==0||pending!==null){ pending=0; morphT=0; reassembleAt=0; mode=0; markMode(0); }
  }
  function reveal(){
    if(!previewing) track('star_open',{role:'recipient'},true);
    camHold=true; locked=false; unmasking=true; document.body.classList.remove('locked'); document.body.classList.add('revealing'); setHint('');
    renderTitle(); tipAt=0; starTapped=true; sendMode='reply'; sendBtn.textContent=T(sendMode); revealHold=true; input.value=state.msg;
    v3.copy(star.position); pulseAt(v3); goMode(1); if(mode!==1&&pending!==1) camHold=false; buzz([12,40,18]);
  }
  function finishReveal(){ if(!unmasking) return; unmasking=false; document.body.classList.remove('revealing'); renderTitle(); if(card){ document.body.classList.add('opened'); showLvTip(); } }
  /* the first card opened in this page load: a short tip under the letter icon, then it fades. Remembered in memory only */
  var lvTipped=false, lvTip=document.getElementById('lvTip');
  function showLvTip(){ if(lvTipped) return; lvTipped=true;
    setTimeout(function(){ if(!document.body.classList.contains('opened')&&!document.body.classList.contains('mine')) return; lvTip.style.left=''; lvTip.style.removeProperty('--cx'); var t=lvTip.getBoundingClientRect(), over=Math.max(0,t.right-(W-8)); if(over){ lvTip.style.left=-over+'px'; lvTip.style.setProperty('--cx',(14+over)+'px'); t=lvTip.getBoundingClientRect(); } lvTip.classList.add('show'); var f=fromLineEl.textContent?fromLineEl:toLineEl, r=f.getBoundingClientRect(); if(t.left<r.right&&r.left<t.right&&t.bottom>r.top) document.body.classList.add('tipon'); },700);
    setTimeout(function(){ lvTip.classList.remove('show'); document.body.classList.remove('tipon'); },4700); }
  function endCard(){ setView(0); camHold=false; card=null; locked=false; unmasking=false; renderTitle(); document.body.classList.remove('locked','opened','revealing'); toLine.textContent=''; fromLine.textContent=''; sendMode='send'; sendBtn.textContent=T('send'); tipAt=0; }
  /* after opening: tree or letter. The letter is read in place over the dimmed tree, never drawn a second time */
  var homeEl=document.getElementById('home');
  var lvBtn=document.getElementById('lvBtn'), letterView=document.getElementById('letterView');
  function lvLabel(){ var on=document.body.classList.contains('lv'); lvBtn.setAttribute('aria-label',T(on?'lvTree':'lvOpen')); lvBtn.title=T(on?'lvTree':'lvOpen'); }
  function setView(v){
    if(v){ letterView.style.bottom=Math.round(Hh-bottomEl.getBoundingClientRect().top+8)+'px'; document.getElementById('lvTo').textContent=card?toLine.textContent:(state.to?'To. '+state.to:''); document.getElementById('lvFrom').textContent=card?fromLine.textContent:(state.from?'From. '+state.from:''); document.getElementById('lvText').textContent=state.msg; }
    document.body.classList.toggle('lv',!!v);
    lvLabel();
  }
  lvBtn.addEventListener('click',function(){ lvTip.classList.remove('show'); document.body.classList.remove('tipon'); setView(document.body.classList.contains('lv')?0:1); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!e.isComposing&&document.body.classList.contains('lv')) setView(0); });
  function setMsgLive(v){ input.value=v; state.msg=v; setMessage(v); if(mode===1){ buildText(); reassembleAt=uni.uTime.value+6.5; } }
  function cardData(){ return {to:fTo.value,from:fFrom.value,msg:Card.clean(fMsg.value,true).trim()?fMsg.value:DEFAULT_MSG,theme:state.theme}; }
  function cardName(){ return Card.encodeCard(cardData()); }
  function openSheet(){
    if(previewing){ exitPreview(); return; }
    track('compose_open',{role:card?'recipient':'visitor'},true);
    if(card){ var replyTo=card.from; endCard(); if(!state.to) state.to=replyTo; setMsgLive('',true); if(mode!==0) goMode(0); }
    fTo.value=state.to; fFrom.value=state.from; fMsg.value=state.msg; sheetMeta();
    linkBox.hidden=true; fNote.textContent=''; sheet.hidden=false; document.body.classList.add('composing');
    if(window.matchMedia&&matchMedia('(hover:hover)').matches){ try{(fTo.value?(fFrom.value?fMsg:fFrom):fTo).focus();}catch(e){} }
  }
  function closeSheet(){ if(document.body.classList.contains('mine')&&!previewing) setTimeout(showLvTip,600); sheet.hidden=true; document.body.classList.remove('kbd','composing'); try{ if(document.activeElement&&document.activeElement.blur) document.activeElement.blur(); }catch(e){} }
  /* Is the on-screen keyboard up? A field in the sheet has focus and the visible height is well below what it was without one. */
  var baseVH=0;
  function kbdState(){
    var ae=document.activeElement, inF=!sheet.hidden&&ae&&sheet.contains(ae)&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA')&&!ae.readOnly;
    var h=window.visualViewport?window.visualViewport.height:window.innerHeight;
    if(!inF) baseVH=h;
    document.body.classList.toggle('kbd',!!(inF&&baseVH&&h<baseVH-120));
  }
  if(window.visualViewport){ var vv=window.visualViewport, fitSheet=function(){ sheet.style.top=vv.offsetTop+'px'; sheet.style.bottom='auto'; sheet.style.height=vv.height+'px'; kbdState(); };
    vv.addEventListener('resize',fitSheet); vv.addEventListener('scroll',fitSheet); fitSheet(); }
  else window.addEventListener('resize',kbdState);
  document.addEventListener('focusin',kbdState); document.addEventListener('focusout',function(){ setTimeout(kbdState,60); });
  window.addEventListener('orientationchange',function(){ baseVH=0; setTimeout(kbdState,400); });
  function buzz(ms){ try{ if(navigator.vibrate) navigator.vibrate(ms); }catch(e){} }
  function refreshLink(){ state.to=fTo.value.trim(); state.from=fFrom.value.trim(); if(!linkBox.hidden){ fLink.value=SHARE_BASE+'#'+cardName(); fNote.textContent=''; } }
  sendBtn.addEventListener('click',function(){ firstGesture(); if(previewing&&!locked){ exitPreview(); return; } openSheet(); });   /* in a preview the recipient's button only leads back to the sheet */
  document.getElementById('openBtn').addEventListener('click',function(){ firstGesture(); if(locked&&uni.uTime.value>=3) reveal(); });
  document.getElementById('sheetClose').addEventListener('click',closeSheet);
  sheet.addEventListener('pointerdown',function(e){ if(e.target===sheet) closeSheet(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!e.isComposing&&!sheet.hidden) closeSheet(); });
  var fBits=document.getElementById('f-bits'), fCount=document.getElementById('f-count');
  function sheetMeta(){ var v=fMsg.value, n=Array.from(v).length, t=''; if(v.trim()){ var bb=new TextEncoder().encode(plainOf(v)); for(var x=0;x<bb.length;x++){ var o=bb[x].toString(2); while(o.length<8) o='0'+o; t+=o+' '; } }
    fBits.textContent=t; fCount.textContent=n+' / '+MAXLEN; fMsg.rows=Math.min(5,Math.max(1,v.split('\n').length,Math.ceil(n/16))); }
  var lastLen=0;
  function scrub(el,multi,max){ if(el.__ime) return; var v=el.value, w=clip(Card.clean(v,multi),max); if(w!==v){ var at=el.selectionStart; el.value=w; try{ el.setSelectionRange(Math.min(at,w.length),Math.min(at,w.length)); }catch(e){} } }
  [[fTo,false,Card.NAMELEN],[fFrom,false,Card.NAMELEN],[fMsg,true,MAXLEN]].forEach(function(a){ var el=a[0];
    el.addEventListener('compositionstart',function(){ el.__ime=true; }); el.addEventListener('compositionend',function(){ el.__ime=false; scrub(el,a[1],a[2]); });
    el.addEventListener('input',function(){ scrub(el,a[1],a[2]); }); el.addEventListener('blur',function(){ el.__ime=false; scrub(el,a[1],a[2]); }); });
  fMsg.addEventListener('change',function(){ if(Card.clean(fMsg.value,true).trim()) track('card_write',{role:'sender'},true); });
  fMsg.addEventListener('input',function(e){
    if(!e.isComposing){ var ls=fMsg.value.split('\n'); if(ls.length>8) fMsg.value=ls.slice(0,7).concat(ls.slice(7).join(' ')).join('\n'); }
    sheetMeta(); setMsgLive(fMsg.value); refreshLink();
    var cs=Array.from(fMsg.value), lc=cs[cs.length-1]; if(cs.length>lastLen&&lc&&/\S/.test(lc)&&actx&&musicOn) bell(charNote(lc).m,actx.currentTime+0.01,0.06,1.2); lastLen=cs.length; });
  fTo.addEventListener('input',refreshLink); fFrom.addEventListener('input',refreshLink);
  /* both names need at least one visible character before a card can be previewed or sent */
  function nameOk(el){ return /[^\s\u200b-\u200d\u2060\u00ad\u034f\u115f\u1160\u3164\ufe0f]/.test(Card.clean(el.value,false)); }
  var fNeed=document.getElementById('f-need');   /* the same hint, spoken: a placeholder alone is not always read out */
  function needNames(){ var miss=null; [[fTo,'toNeed','toPh'],[fFrom,'fromNeed','fromPh']].forEach(function(a){ var ok=nameOk(a[0]); a[0].setAttribute('aria-invalid',ok?'false':'true'); a[0].placeholder=T(ok?a[2]:a[1]); if(!ok){ a[0].value=''; if(!miss) miss=a[0]; } });
    fNeed.textContent=miss?(miss===fTo?'TO':'FROM')+': '+T('toNeed'):''; if(miss){ try{ miss.focus(); }catch(e){} return true; } return false; }
  [[fTo,'toPh'],[fFrom,'fromPh']].forEach(function(a){ a[0].addEventListener('input',function(){ if(a[0].getAttribute('aria-invalid')==='true'&&nameOk(a[0])){ a[0].setAttribute('aria-invalid','false'); a[0].placeholder=T(a[1]); } }); });
  fTo.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){ e.preventDefault(); fMsg.focus(); } });
  fFrom.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){ e.preventDefault(); fFrom.blur(); } });
  var EXTERNAL=true, makeBtn=document.getElementById('makeLink'), saveBtn=document.getElementById('saveBtn');
  function makeKeepsake(){
    var KW=1080, KH=1920, out=document.createElement('canvas'); out.width=KW; out.height=KH; var c=out.getContext('2d');
    /* The picture is what the screen shows: the tree in tree mode, the letter in letter mode, never both.
       A recipient who has not opened the card yet can only save the tree, so the message cannot leak through the image. */
    var cs=getComputedStyle(document.body), tint=cs.getPropertyValue('--tint').trim()||'#0f5a3c', ink=cs.getPropertyValue('--ink').trim()||'#eaf6ee', acc=cs.getPropertyValue('--acc').trim()||'#ffd98a';
    c.fillStyle='#04070a'; c.fillRect(0,0,KW,KH);
    var g=c.createRadialGradient(KW/2,800,0,KW/2,800,900); g.addColorStop(0,tint); g.addColorStop(1,'rgba(4,7,10,0)'); c.globalAlpha=0.6; c.fillStyle=g; c.fillRect(0,0,KW,KH); c.globalAlpha=1;
    function drawTree(){
      /* render the tree itself at story size, then put the live view back */
      var keepM=uni.uMorph.value, keepH=uni.uHover.value, keepW=uni.uWell.value.w, tn=Math.tan(camera.fov*Math.PI/360), d=4.98*KH/(1380*2*tn);
      renderer.setPixelRatio(1); renderer.setSize(KW,KH,false); camera.aspect=KW/KH; camera.updateProjectionMatrix();
      camera.position.set(0,Math.sin(0.1)*d-0.1,Math.cos(0.1)*d); camera.lookAt(0,0.02+(1010-KH/2)*(2*d*tn)/KH,0);
      uni.uPx.value=KH*0.5/tn; uni.uAspect.value=KW/KH; uni.uDist.value=d; uni.uMorph.value=0; uni.uHover.value=0; uni.uWell.value.w=0;
      var kn=[],kp=[],khi=uni.uHi.value.y; for(var z=0;z<4;z++){ kn.push(uni.uNotes.value[z].y); uni.uNotes.value[z].y=-99; } for(z=0;z<3;z++){ kp.push(uni.uPulse.value[z].w); uni.uPulse.value[z].w=-99; } uni.uHi.value.y=0;
      var kgv=glowMesh.visible; glowMesh.visible=false;
      renderer.setClearColor(0x000000,1); renderer.render(scene,camera); glowMesh.visible=kgv; c.globalCompositeOperation='lighter'; c.drawImage(renderer.domElement,0,0,KW,KH); c.globalCompositeOperation='source-over'; renderer.setClearColor(0x000000,0);
      for(z=0;z<4;z++) uni.uNotes.value[z].y=kn[z]; for(z=0;z<3;z++) uni.uPulse.value[z].w=kp[z]; uni.uHi.value.y=khi;
      uni.uMorph.value=keepM; uni.uHover.value=keepH; uni.uWell.value.w=keepW; resize();
    }
    var to=card?card.to:state.to, from=card?card.from:state.from, mono='"JetBrains Mono",ui-monospace,Menlo,monospace', kr=LETTER_FONT;
    c.textAlign='center'; c.textBaseline='alphabetic';
    function spaced(t,y,px,color,ls,font){ c.font='400 '+px+'px '+(font||mono+','+kr); c.fillStyle=color; try{ c.letterSpacing=ls+'px'; }catch(e){} c.fillText(t,KW/2,y); try{ c.letterSpacing='0px'; }catch(e){} }
    var letter=(mode===1||document.body.classList.contains('lv'))&&!locked, R=null;      /* the letter shown by the star or by the letter icon */
    if(letter){ try{ R=textRaster(); }catch(e){ R=null; } if(!R||!R.n) letter=false; }
    if(letter){
      /* the same lines, breaks and type as on screen, drawn crisp: ivory text, colour emoji keep their colours */
      var x0=R.cw,x1=0,y0=R.chh,y1=0; for(var p=0;p<R.pts.length;p+=2){ var px=R.pts[p],py=R.pts[p+1]; if(px<x0)x0=px; if(px>x1)x1=px; if(py<y0)y0=py; if(py>y1)y1=py; }
      x0=Math.max(0,x0-R.fs*0.3); x1=Math.min(R.cw,x1+R.fs*0.3); y0=Math.max(0,y0-R.fs*0.4); y1=Math.min(R.chh,y1+R.fs*0.4);
      var bw=x1-x0, bh=y1-y0, sc=Math.min(880/bw,1180/bh,(R.textYs.length>1?118:150)/R.fs), dw=bw*sc, dh=bh*sc, dy=Math.max(400,980-dh/2);
      var S=1.5, full=document.createElement('canvas'); full.width=Math.round(R.cw*S); full.height=Math.round(R.chh*S); R.paintAll(full.getContext('2d'),S);
      var ink2=document.createElement('canvas'); ink2.width=Math.ceil(bw*S); ink2.height=Math.ceil(bh*S); var t3=ink2.getContext('2d');      /* only the lettered area: phones run out of canvas memory fast */
      t3.drawImage(full,x0*S,y0*S,bw*S,bh*S,0,0,ink2.width,ink2.height); full.width=full.height=0;
      var mask=document.createElement('canvas'); mask.width=ink2.width; mask.height=ink2.height; mask.getContext('2d').drawImage(ink2,0,0);
      t3.globalCompositeOperation='multiply'; t3.fillStyle=ink; t3.fillRect(0,0,ink2.width,ink2.height); t3.globalCompositeOperation='destination-in'; t3.drawImage(mask,0,0); mask.width=mask.height=0;
      c.shadowColor=acc; c.shadowBlur=26; c.drawImage(ink2,(KW-dw)/2,dy,dw,dh); c.shadowBlur=0; ink2.width=ink2.height=0;
    } else drawTree();
    /* From / To at the top, as on the card */
    if(from) spaced('From. '+from,to?150:190,40,acc,2,kr);
    if(to) spaced('To. '+to,from?222:190,40,acc,2,kr);
    var bs=''; for(var q=0;q<Math.min(40,msgBits.length);q++){ bs+=msgBits[q]; if(q%8===7) bs+=' '; }
    c.globalAlpha=0.5; var by=1830; spaced(bs.trim()+(msgBits.length>40?' …':''),by,24,ink,2);
    if(EXTERNAL) spaced(location.host+HOME_PATH.replace(/\/(index\.html)?$/,''),by+42,22,ink,3); c.globalAlpha=1;
    return out;
  }
  window.__keepsake=makeKeepsake;
  if(EXTERNAL) saveBtn.hidden=false;
  saveBtn.addEventListener('click',function(){
    if(glLost) return;
    var cv; try{ cv=makeKeepsake(); }catch(e){ return; }
    if(VIEW_TO_SAVE){ ksImg.src=cv.toDataURL('image/png'); ksImg.alt=T('save'); ksEl.setAttribute('aria-label',T('save')); ksTip.textContent=T('ksTip'); ksClose.textContent=T('close'); ksEl.hidden=false; return; }
    cv.toBlob(function(b){ if(!b) return;   /* Android / desktop: straight to Downloads, no share sheet */
      var a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='binary-tree.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); },4000); },'image/png');
  });
  /* iPhone/iPad can't save to Photos from a page without a sheet, and in-app browsers often block downloads: show the image to long-press instead */
  var VIEW_TO_SAVE=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||/KAKAOTALK|Instagram|FBAN|FBAV|Line\/|NAVER|DaumApps/i.test(navigator.userAgent);
  var ksEl=document.getElementById('ks'), ksImg=document.getElementById('ksImg'), ksTip=document.getElementById('ksTip'), ksClose=document.getElementById('ksClose');
  function closeKs(){ ksEl.hidden=true; ksImg.removeAttribute('src'); saveBtn.focus(); }
  ksClose.addEventListener('click',closeKs);
  ksEl.addEventListener('click',function(e){ if(e.target===ksEl) closeKs(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!ksEl.hidden) closeKs(); });

  document.getElementById('cardForm').addEventListener('submit',function(e){
    e.preventDefault(); if(needNames()) return; state.to=fTo.value.trim(); state.from=fFrom.value.trim();
    scrub(fTo,false,Card.NAMELEN); scrub(fFrom,false,Card.NAMELEN); scrub(fMsg,true,MAXLEN);
    if(Card.clean(fMsg.value,true).trim()) track('card_write',{role:'sender'},true);
    (navigator.share?shareCard:copyCard)(makeBtn,sendLabel);
  });
  /* The card's link straight to the clipboard, for browsers without a share sheet. If the browser refuses, the sheet
     shows the link to copy by hand. */
  function sendLabel(){ return T(navigator.share?'share':'copy'); }
  function copyCard(btn,label){
    var name=cardName(); if(!name) return; var url=SHARE_BASE+'#'+name; fLink.value=url;
    function done(){ track('link_share',{role:viaCard?'recipient':'visitor',method:'copy',theme:state.theme,lang:L()}); btn.textContent=T('copied'); setTimeout(function(){ btn.textContent=label(); },2200); }
    function manual(){ if(previewing) exitPreview(); track('link_share',{role:viaCard?'recipient':'visitor',method:'manual',theme:state.theme,lang:L()}); linkBox.hidden=false; fNote.textContent=T('manual'); try{ fLink.focus(); fLink.select(); }catch(x){} }
    try{ navigator.clipboard.writeText(url).then(done,manual); }catch(x){ manual(); }
  }
  /* Where the system share sheet exists the send button opens it with the link alone: the link preview already carries the words.
     The page cannot know what was picked in the sheet (a chat, "copy", or nothing), so it never says "sent". The link is also
     put on the clipboard in the same tap, and the button reports only that, and only when it worked. */
  function shareCard(btn,label){
    var name=cardName(); if(!name) return; var url=SHARE_BASE+'#'+name, copied=null;
    try{ copied=navigator.clipboard.writeText(url).then(function(){ return true; },function(){ return false; }); }catch(x){}
    function closed(){ if(copied) copied.then(function(ok){ if(!ok) return; btn.textContent=T('copied'); setTimeout(function(){ btn.textContent=label(); },2200); }); }
    try{ navigator.share({url:url}).then(function(){ track('link_share',{role:viaCard?'recipient':'visitor',method:'share',theme:state.theme,lang:L()}); closed(); },function(e){ if(e&&e.name==='AbortError') closed(); else copyCard(btn,label); }); }catch(x){ copyCard(btn,label); }
  }
  /* preview exactly what the recipient will see */
  var pvBtn=document.getElementById('pvBtn');
  pvBtn.addEventListener('click',function(){
    if(needNames()) return; state.to=fTo.value.trim(); state.from=fFrom.value.trim(); var c=Card.decodeCard(cardName()); if(!c) return; track('card_preview',{role:'sender'},true);
    draft={to:fTo.value,from:fFrom.value,msg:fMsg.value}; previewing=true; closeSheet(); pvEl.hidden=false; document.body.classList.add('pv'); layoutCam(); if(mode!==0) goMode(0); applyCard(c);
  });
  var draft=null;
  function exitPreview(){
    previewing=false; pvEl.hidden=true; document.body.classList.remove('pv'); layoutCam(); endCard(); if(mode!==0||pending!==null) goMode(0);
    if(draft){ fTo.value=draft.to; fFrom.value=draft.from; fMsg.value=draft.msg; state.to=draft.to.trim(); state.from=draft.from.trim(); }
    pvBtn.classList.remove('solid'); makeBtn.classList.add('solid'); setMsgLive(fMsg.value); sheetMeta(); linkBox.hidden=true; sheet.hidden=false; document.body.classList.add('composing');
  }
  pvEl.addEventListener('click',exitPreview);
  /* rotating one-line tips */
  var tipAt=0, starTapped=false, bulbTapped=false, cueEl=document.getElementById('cue'), cueTxt=cueEl.querySelector('span');
  function setHint(t){ if(hintEl.textContent===t) return; if(hintOn!==!!t){ hintOn=!!t; document.body.classList.toggle('hinting',hintOn); layoutCam(); } hintEl.classList.add('swap'); setTimeout(function(){ hintEl.textContent=t; hintEl.classList.remove('swap'); layoutCam(); },hintEl.textContent?450:0); }
  function tickTips(time){ if(locked||time<tipAt) return; tipAt=time+1.2;
    if(card){ setHint(''); return; }
    if(!sheet.hidden){ setHint(''); return; }
    if(!autoTried) setHint(T('touch'));
    else if(look) setHint('');      /* the other tips point at things the first look is still covering */
    else if(mode===0&&!letterTapped&&!document.body.classList.contains('mine')&&(starTapped||Math.floor(time/8)%2===1)) setHint(T('letter'));
    else if(mode===0&&!starTapped) setHint(T('star'));
    else if(mode===0&&starTapped&&!bulbTapped&&uni.uMorph.value<0.05) setHint(T('bulb'));
    else setHint(''); }
  var cardSws=document.querySelectorAll('#sheet .sw'); for(var cw=0;cw<cardSws.length;cw++) cardSws[cw].addEventListener('click',function(){ refreshLink(); });
  document.addEventListener('visibilitychange',function(){ if(!actx) return; try{ if(document.hidden) actx.suspend(); else if(musicOn) actx.resume(); }catch(e){} });
  fLink.addEventListener('focus',function(){ try{fLink.select();}catch(e){} });
  window.addEventListener('hashchange',readHash);
  readHash();

  var brandEl=document.querySelector('.top b'), brandTaps=0, brandT=0;
  if(brandEl) brandEl.addEventListener('click',function(){ var n=performance.now(); brandTaps=n-brandT<600?brandTaps+1:1; brandT=n; if(brandTaps>=3){ brandTaps=0; document.body.classList.toggle('dev'); } });

  /* ---------- language ---------- */
  var pvTxt=document.getElementById('pvTxt'), pvBack=document.getElementById('pvBack'), privEl=document.getElementById('f-priv');
  var langBtn=document.getElementById('lang');
  /* settings: language and music live in a small panel under the gear */
  var setBtn=document.getElementById('setBtn'), setMenu=document.getElementById('setMenu');
  function setMenuOpen(on,refocus){ setMenu.hidden=!on; setBtn.setAttribute('aria-expanded',String(on)); if(!on&&refocus) setBtn.focus(); }
  setBtn.addEventListener('click',function(){ setMenuOpen(setMenu.hidden); });
  document.addEventListener('pointerdown',function(e){ if(!setMenu.hidden&&!setMenu.contains(e.target)&&!setBtn.contains(e.target)) setMenuOpen(false); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!e.isComposing&&!setMenu.hidden) setMenuOpen(false,true); });
  [langBtn,sndBtn].forEach(function(b){ b.addEventListener('click',function(){ setMenuOpen(false,true); }); });
  function applyLang(){
    document.documentElement.lang=L(); document.getElementById('skip').textContent=T('skip'); ['lead1','lead2'].forEach(function(k){ document.getElementById(k).textContent=T(k); }); langBtn.textContent=T('other');
    sendBtn.textContent=T(sendMode); document.getElementById('openBtn').textContent=T('open'); saveBtn.setAttribute('aria-label',T('save')); saveBtn.title=T('save'); pvTxt.textContent=T('pv')+' '; pvBack.textContent=T('pvBack'); privEl.textContent=T('priv'); if(!badEl.hidden) badEl.textContent=T('bad');
    fTo.placeholder=T(fTo.getAttribute('aria-invalid')==='true'?'toNeed':'toPh'); fFrom.placeholder=T(fFrom.getAttribute('aria-invalid')==='true'?'fromNeed':'fromPh');
    document.getElementById('sheetClose').textContent=T('close'); lvLabel(); lvTip.textContent=T('lvOpen'); setBtn.setAttribute('aria-label',T('settings')); homeEl.setAttribute('aria-label',T('home')); homeEl.title=T('home'); setBtn.title=T('settings'); document.getElementById('langRow').textContent=T('langRow'); document.getElementById('musicRow').textContent=T('musicRow'); pvBtn.textContent=T('preview'); makeBtn.textContent=sendLabel();
    if(card&&locked){ if(!card.to) toLine.textContent=T('forYou'); setHint(''); } else if(card&&!card.to&&toLine.textContent) toLine.textContent=T('forYou');
    tipAt=0; renderTitle();
  }
  langBtn.addEventListener('click',function(){ state.lang=L()==='ko'?'en':'ko'; try{ localStorage.setItem('bt-lang',state.lang); }catch(e){} applyLang(); });
  applyLang();

  /* ---------- light behind the tree: a warm core, a pool on the ground, soft bokeh drifting in the dark ---------- */
  var bkEl=document.getElementById('bk'), coreEl=bkEl.querySelector('.core'), poolEl=bkEl.querySelector('.pool'), bokeh=[], bv=new THREE.Vector3();
  (function(){ var nB=LOW?9:(MOBILE?14:20); for(var q=0;q<nB;q++){ var el=document.createElement('i'); el.className='bo'; el.style.setProperty('--bc','var(--b'+(1+q%3)+')'); bkEl.appendChild(el);
    bokeh.push({el:el,x:(q%2?1:-1)*(1.7+Math.random()*2.6),z:-3.2+Math.random()*3.4,y:-1.9+Math.random()*4.6,s:0.28+Math.random()*0.55,ph:Math.random()*6.2832}); } })();
  function tickBackdrop(time){
    var tn=Math.tan(camera.fov*Math.PI/360), calm=1-0.8*Math.max(calmK,building?uni.uMorph.value:0);
    function place(el,x,y,z,ww,wh,op){ bv.set(x,y,z); var d=camera.position.distanceTo(bv); bv.project(camera); if(bv.z>1||d<1.5){ el.style.opacity=0; return; }
      var ppu=Hh/(2*tn*d); el.style.transform='translate('+((bv.x+1)/2*W).toFixed(1)+'px,'+((1-bv.y)/2*Hh).toFixed(1)+'px) scale('+(ww*ppu/100).toFixed(3)+','+(wh*ppu/100).toFixed(3)+')'; el.style.opacity=op.toFixed(3); }
    place(coreEl,0,0.2,0,3.4,4.8,calm); place(poolEl,0,Y0-0.42,0,5.4,5.4*Math.max(0.13,Math.sin(tilt)*1.25+0.09),0.9*calm+0.1);
    for(var q=0;q<bokeh.length;q++){ var b=bokeh[q]; place(b.el,b.x+0.12*Math.sin(time*0.13+b.ph),b.y+0.16*Math.sin(time*0.2+b.ph*1.7),b.z,b.s,b.s,0.5+0.5*Math.sin(time*0.45+b.ph)); }
  }

  /* ---------- binary countdown to Christmas ---------- */
  var cdEl=document.getElementById('cd'), cdbEl=document.getElementById('cdb'), cdLast=-1;
  function bin(n,w){ var t=n.toString(2); while(t.length<w) t='0'+t; return t; }
  function tickCountdown(){
    var now=new Date(), sec=Math.floor(now.getTime()/1000); if(sec===cdLast) return; cdLast=sec;
    var y=now.getFullYear(), x=new Date(y,11,25);
    if(now.getMonth()===11&&now.getDate()===25){ cdEl.textContent='xmas = 1 (true)'; return; }
    if(now>x) x=new Date(y+1,11,25);
    /* D-n counts calendar days, the way people say it: the 24th is D-1 from its first minute to its last. The clock beside it counts the time left. */
    var d=Math.floor((x-now)/1000), dd=Math.round((x-new Date(y,now.getMonth(),now.getDate()))/86400000), hh=Math.floor(d%86400/3600), mm=Math.floor(d%3600/60), ss=d%60;
    cdEl.textContent='xmas d-'+dd; cdbEl.textContent=' · '+bin(hh,5)+':'+bin(mm,6)+':'+bin(ss,6);
  }

  /* ---------- first look: a greeting is written, its letters glide into the dim tree, and the tree lights up from where each lands ----------
     Seen from afar the digits read as light, so a newcomer never learns that the tree is made of what was written. Once per browser,
     on the start screen only (never before a letter: it would give the message away), a greeting is typed under a tree whose lights
     are low. Its letters go in one by one; where each lands it unspools into its own bits along the garland and the light spreads
     from there. Two short captions say it in words. The button or Escape skips it; a tap on the screen only starts the music. */
  var lookGlow=1, look=false, lookReady=false, lookT=0, lookC=null, lookX=null, lookL=[], skipBtn=document.getElementById('skip'), capEl=document.getElementById('cap'), capNow='', TL={};
  function lookLayout(){
    var dp=Math.min(window.devicePixelRatio||1,2); lookC.width=Math.round(W*dp); lookC.height=Math.round(Hh*dp); lookC.__w=W; lookC.__h=Hh; lookC.__d=dp; lookL=[];
    var str=chars.join(''), latin=/^[\x20-\x7e]+$/.test(str), cs=getComputedStyle(titleEl), fam=latin?cs.fontFamily:'"Diphylleia","Nanum Myeongjo","AppleMyungjo",serif', sty=latin&&cs.fontStyle==='italic'?'italic ':'', fs=Math.min(W*0.13,60), x=lookX, box=document.querySelector('.bottom').getBoundingClientRect();
    function font(){ return sty+'400 '+fs+'px '+fam; }
    x.setTransform(1,0,0,1,0,0); x.font=font(); var sp=fs*(latin?0.01:0.08), tot=x.measureText(str).width+sp*(chars.length-1);
    if(tot>W*0.86){ fs*=W*0.86/tot; sp=fs*(latin?0.01:0.08); x.font=font(); tot=x.measureText(str).width+sp*(chars.length-1); }
    var y=Math.min(Hh-120,box.top+fs*0.55), left=W/2-tot/2, pre='', k=0, vis=chars.filter(function(c){ return /\S/.test(c); }).length;
    chars.forEach(function(ch,ix){ var a=x.measureText(pre).width+sp*ix; pre+=ch; var b=x.measureText(pre).width+sp*ix; if(!/\S/.test(ch)) return;
      lookL.push({c:glyph(ch,font(),fs,fs*0.5,'#fff3de','rgba(255,196,120,.7)',14,dp),s:fs*2,x:left+(a+b)/2,r:left+b,y:y,i:k++,ix:ix,n:charBits[ix][1],bit:charBits[ix][0]}); });
    /* where each letter lands: a front-facing stretch of garland that already holds this very letter's bits; first letters low, last ones near the top */
    var laps=Math.floor(garShown/msgBits.length), yLo=1e9, yHi=-1e9, q; for(q=0;q<garShown;q++){ var gy=posT[(GAR0+q)*3+1]; yLo=Math.min(yLo,gy); yHi=Math.max(yHi,gy); }
    lookL.forEach(function(l){ var f=vis>1?l.i/(vis-1):1, wy=yLo+(yHi-yLo)*(0.14+0.6*f), side=l.i%2?1:-1, best=1e9; l.gi=0;
      for(var p=0;p<laps;p++){ var g=p*msgBits.length+l.bit+(l.n>>1); if(g>=garShown) break; var o=(GAR0+g)*3, X=posT[o]*Math.cos(rotY)+posT[o+2]*Math.sin(rotY), Z=posT[o+2]*Math.cos(rotY)-posT[o]*Math.sin(rotY), c=Math.abs(posT[o+1]-wy)*1.1+Math.abs(X-side*(0.25+(1-f)*0.45))*1.5+(Z<0.12?4:0); if(c<best){ best=c; l.gi=g; } }
      l.p=[posT[(GAR0+l.gi)*3],posT[(GAR0+l.gi)*3+1],posT[(GAR0+l.gi)*3+2]]; l.a=[]; var m=Math.min(l.n,16); for(var z=0;z<m;z++) l.a.push({b:msgBits[l.bit+Math.floor(z*l.n/m)],to:(z-(m-1)/2)*2.6,d:Math.abs(z-(m-1)/2)/m*0.25}); });
    var type=latin?0.075:0.15, gap=Math.min(latin?0.2:0.34,1.75/Math.max(1,vis-1)); TL={type:type,typed:0.35+type*chars.length,gap:gap,dur:1.0}; TL.fly=TL.typed+0.45; TL.land=TL.fly+gap*(vis-1)+TL.dur; TL.end=TL.land+1.4;
    capEl.style.top=(y+fs*0.85)+'px'; bitSprite(0);
  }
  function setCap(t){ if(t===capNow) return; capNow=t; capEl.classList.remove('on'); setTimeout(function(){ if(capNow===t&&t){ capEl.textContent=t; capEl.classList.add('on'); } },t&&capEl.textContent?260:20); }
  function lookSeen(){ try{ return localStorage.getItem('bt-seen')==='1'; }catch(e){ return false; } }
  function lookKey(e){ if(e.key==='Escape'&&!e.isComposing) endLook(); }
  function startLook(){
    if(card||reduced||flat||!badEl.hidden||lookSeen()) return;
    setMessage(T('lookSay'));
    look=true; lookGlow=0.3; lookReady=false; lookT=0; building=false; uni.uMorph.value=0; starLit=0.05; uni.uLookOn.value=1; for(var i=0;i<16;i++) uni.uLit.value[i].set(0,-99,0,0);
    document.body.classList.add('looking'); skipBtn.hidden=false; capEl.textContent='';
    lookC=document.createElement('canvas'); lookC.id='look'; lookC.setAttribute('aria-hidden','true'); document.body.appendChild(lookC); lookX=lookC.getContext('2d');
    /* a tap on the screen is how the music starts (see firstGesture), so it must not end this: only the button and Escape skip */
    skipBtn.addEventListener('click',function(){ endLook(); }); document.addEventListener('keydown',lookKey);
    function go(){ if(look&&!lookReady){ lookLayout(); lookReady=true; } }
    /* wait for the faces, but not for long */
    try{ Promise.all([document.fonts.load('400 40px "Diphylleia"',T('lookSay')+T('look1')+T('look2')),document.fonts.load('400 40px '+getComputedStyle(titleEl).fontFamily,T('lookSay')),document.fonts.load('700 28px "JetBrains Mono"','01')]).then(go,go); }catch(e){ go(); } setTimeout(go,1200);
  }
  /* at its end or when skipped: the star lights, what is still dark fills with light, and the tree goes back to holding the page's own words */
  function endLook(){ if(!look) return; look=false; try{ localStorage.setItem('bt-seen','1'); }catch(e){} document.removeEventListener('keydown',lookKey); document.body.classList.remove('looking'); skipBtn.hidden=true; setCap('');
    ignite(); setMessage(state.msg||'');
    var c=lookC; c.style.pointerEvents='none'; c.style.opacity=0; setTimeout(function(){ if(c.parentNode) c.parentNode.removeChild(c); },600); }
  /* after it: light fills what is still dark, from the middle out, and the tree is the ordinary tree again */
  function tickLookOff(dt){ var u=uni.uLit.value[15]; if(u.y<-50) u.set(0,0,0,0.5); u.w+=dt*6; if(u.w>9) uni.uLookOn.value=0; }
  var lxy=[0,0];
  function tickLook(dt){
    if(!lookReady) return; if(lookC.__w!==W) lookLayout();
    lookT+=dt; var t=lookT, dp=lookC.__d, c=lookX, n=lookL.length; if(t>=TL.end){ endLook(); return; }
    setCap(t<0.2?'':t<TL.fly+TL.gap*(n-1)*0.55+0.3?T('look1'):T('look2')); if(t>TL.land) skipBtn.hidden=true;
    c.setTransform(dp,0,0,dp,0,0); c.clearRect(0,0,W,Hh); group.updateMatrixWorld(); camera.updateMatrixWorld();
    if(t<TL.fly-0.05){ var li=-1; lookL.forEach(function(l){ if(t>0.35+TL.type*l.ix) li=l.i; }); var cx=li<0?lookL[0].x-lookL[0].s*0.27:lookL[li].r+3; c.globalAlpha=(t<TL.typed||Math.sin(t*9)>0?0.8:0.15)*(1-ss(TL.fly-0.25,TL.fly-0.05,t)); c.fillStyle='#ffe2ac'; c.fillRect(cx,lookL[0].y-lookL[0].s*0.23,1.5,lookL[0].s*0.44); }
    lookL.forEach(function(l){ var a=ss(0.35+TL.type*l.ix,0.35+TL.type*l.ix+0.22,t); if(a<=0) return; var f0=TL.fly+TL.gap*l.i, u=Math.max(0,Math.min(1,(t-f0)/TL.dur)), w=t-(f0+TL.dur);
      garXY(l.gi,lxy); var gx=lxy[0], gy=lxy[1], mx=l.x+(gx-l.x)*0.08, my=l.y+(gy-l.y)*0.8, al=a*(1-ss(-0.06,0.2,w));
      if(al>0.01) for(var tr=u>0&&u<1?2:0;tr>=0;tr--){ var e=ease3(Math.max(0,u-tr*0.045)), x=(1-e)*(1-e)*l.x+2*e*(1-e)*mx+e*e*gx, y=(1-e)*(1-e)*l.y+2*e*(1-e)*my+e*e*gy+(u>0?0:(1-a)*6), k=1+0.1*Math.sin(Math.min(1,u*2)*3.1416)-0.34*e, S=l.s*k;
        c.globalCompositeOperation='source-over'; c.globalAlpha=al*(tr?0.2/tr:1); c.drawImage(l.c,x-S/2,y-S/2,S,S); }
      if(w>-0.04){ var g=uni.uLit.value[l.i], last=l.i===n-1, R=last?6.5:1.15; g.set(l.p[0],l.p[1],l.p[2],0.12+R*(1-Math.pow(1-Math.min(1,Math.max(0,w)/(last?1.5:1.1)),2.2)));
        c.globalCompositeOperation='lighter'; var ga=0.6*ss(-0.04,0.06,w)*(1-ss(0.05,0.75,w)); if(ga>0.01){ var GS=74+50*ss(0,0.75,w); c.globalAlpha=ga; c.drawImage(glowSprite(),gx-GS/2,gy-GS/2,GS,GS); }
        l.a.forEach(function(d){ var al2=ss(d.d,d.d+0.12,w)*(1-ss(0.5,1.0,w)); if(al2<0.01) return; var h=1-Math.pow(1-Math.min(1,Math.max(0,w-d.d)/0.75),3); garAt(l.gi+d.to*h,lxy); var S=(12-4*h)*48/28; c.globalAlpha=al2*0.95; c.drawImage(bitSprite(d.b),lxy[0]-S/2,lxy[1]-S/2,S,S); }); } });
    c.globalAlpha=1; c.globalCompositeOperation='source-over';
  }

  /* ---------- loop ---------- */
  var garP=2, barN=0;
  var grownHide=0;
  var revOn=false, revT=0, revScale=1, REV_TOTAL=6.6, calmK=0, firstBell=false;
  var t0=performance.now(), last=t0, time=0, building=true, buildDur=2.8, starLit=0.25;
  function ignite(){ starLit=1; starKick=1.7; v3.copy(star.position); pulseAt(v3); arp([79,84,88,91],0.1,0.07); grownEl.textContent=countsText(); if(!locked) demoLeft=Math.min(chars.length,22); decodeIdx=0; decodeAt=time+0.9; }
  function frame(now){
    var rawDt=(now-last)/1000, dt=Math.min(0.05,rawDt); last=now; time+=dt;
    if(rawDt<0.5&&time>3.5){ slowAcc+=rawDt; if(++slowN>=(tryStep?22:50)||slowAcc>1.5){ if(statEl) statEl.textContent=Math.round(slowN/slowAcc)+' fps · '+canvas.width+'×'+canvas.height+' · '+(canvas.width/W).toFixed(2)+'x'; tuneDpr(slowAcc/slowN); slowAcc=0; slowN=0; } }
    if(rzDirty||((window.innerWidth||1)!==W||(window.innerHeight||1)!==Hh)&&!kbdOpen()){ rzDirty=false; resize(); }
    sheetK+=((sheet.hidden?0:1)-sheetK)*Math.min(1,dt*4);
    baseDist+=(baseDistT-baseDist)*Math.min(1,dt*5); lookY+=(lookYT-lookY)*Math.min(1,dt*5);
    if(window.__t!==undefined){ time=window.__t; dt=1/30; }
    uni.uTime.value=time;
    if(reassembleAt&&time>reassembleAt){ reassembleAt=0; goMode(0); }
    if(pending!==null&&uni.uMorph.value<0.04){ var pm=pending; pending=null; enterMode(pm); }
    if(revOn){ revT+=dt*revScale; uni.uRevT.value=revT; uni.uMorph.value=Math.min(0.995,revT/REV_TOTAL);
      if(!firstBell&&revT>4.4){ firstBell=true; if(actx&&musicOn) bell(84,actx.currentTime+0.01,0.09,2.2); }
      if(revT>=REV_TOTAL){ revOn=false; uni.uRevOn.value=0; uni.uMorph.value=1; finishReveal(); if(fontLate){ fontLate=false; buildText(); } } }
    else if(building){ grownHide=time+3.2; if(!grownEl.classList.contains('show')) grownEl.classList.add('show'); uni.uMorph.value=Math.max(0,uni.uMorph.value-dt/buildDur); var cp=countsText(1-uni.uMorph.value); if(grownEl.textContent!==cp) grownEl.textContent=cp;
      if(uni.uMorph.value<=0){ building=false; ignite(); } }
    else uni.uMorph.value+=(morphT-uni.uMorph.value)*Math.min(1,dt*1.1);
    uni.uBuild.value=building?1:0;
    starLit+=(((mode===1||pending===1||revOn)?0:(look?(lookReady&&lookT>TL.land+0.3?1:0.05):building?0.25:1))-starLit)*Math.min(1,dt*3); uni.uStarLit.value=starLit; starMat.opacity=0.15*Math.min(1,starLit*4)+0.85*starLit;      /* the letter: the star goes out (it sat on From/To), and comes back as the tree regrows */
    calmK+=(((mode===1||pending===1)?1:0)-calmK)*Math.min(1,dt*1.6); uni.uCalm.value=calmK;
    if(morphT>0.5&&!dragging){ var tg=Math.round(rotY/6.283185)*6.283185; rotY+=(tg-rotY)*Math.min(1,dt*1.5); velY=0; }
    else if(!dragging){ rotY+=velY+(reduced?0.02:0.16)*dt; velY*=0.94; }
    else velY*=0.85;
    spinE+=(Math.abs(velY)-spinE)*Math.min(1,dt*5); tempoMul=1+Math.min(1.3,spinE*16);
    uni.uWell.value.w+=(wellT-uni.uWell.value.w)*Math.min(1,dt*(wellT?3.2:12));
    if(actx){ var an=actx.currentTime; while(noteQ.length&&noteQ[0].t<=an){ var ne=noteQ.shift();
      if(ne.k===0){ var nh=Math.max(0.04,Math.min(0.97,(ne.m-58)/34)); uni.uNotes.value[noteN%4].set(Y0+nh*H,time); noteN++; }
      else if(ne.down){ starKick=1; barN++; if(barN%2===0&&garP>1.05) garP=-0.08; } } }
    if(!(actx&&musicOn)&&garP>1.9) garP=-0.08;
    garP+=dt/2.6; uni.uGarPulse.value=building||mode!==0?-1:garP;
    starKick*=Math.pow(0.02,dt);
    tilt+=(tiltT-tilt)*Math.min(1,dt*6);
    group.rotation.y=rotY;
    if(performance.now()-lastMove>2500&&!dragging) hoverT=0;
    uni.uHover.value+=(hoverT-uni.uHover.value)*Math.min(1,dt*2.6); uni.uMouse.value.lerp(mouseT,Math.min(1,dt*7));
    /* Sheet open on a phone: fit the whole tree into what is left above the letter (and above the keyboard, since the
       sheet follows the visual viewport), instead of sliding it down behind them. Wide screens keep the old nudge. */
    /* iOS pushes the page up when the keyboard opens (visualViewport.offsetTop > 0): what is visible then starts at that
       offset, not at the top of the canvas, and the header has scrolled away, so the space is measured from there. */
    var dist, lookAtY;
    if(W<Hh&&sheetK>0.001){
      if(!sheet.hidden){ var cvH=canvas.clientHeight||Hh, vTop=window.visualViewport?window.visualViewport.offsetTop:0, topPx=vTop>1?vTop+14:Math.min(cvH*0.13,62), freeH=Math.max(110,cardFormEl.getBoundingClientRect().top-topPx-10), tn2=Math.tan(camera.fov*Math.PI/360);
        sheetD=Math.max(4.98*cvH/(freeH*2*tn2),3.15/(0.95*2*tn2*(W/Hh))); sheetLY=0.02+((topPx+freeH/2)-cvH/2)*(2*sheetD*tn2)/cvH; }
      dist=(baseDist+(sheetD-baseDist)*sheetK)*zoom; lookAtY=lookY+(sheetLY-lookY)*sheetK;
    } else { dist=baseDist*zoom*(1+sheetK*0.3); lookAtY=lookY-sheetK*0.9; }
    uni.uDist.value=dist;
    var cy=Math.sin(tilt)*dist, cz=Math.cos(tilt)*dist;
    camera.position.set(0,cy-0.1,cz); camera.lookAt(0,lookAtY,0);
    uni.uStarK.value=0.04*Math.sin(time*2.1)+starKick*0.16+(locked?0.12*(0.5+0.5*Math.sin(time*4.2)):0);
    var sPulse=1.25+0.08*Math.sin(time*2.1)+starKick*0.2+(locked?0.16*(0.5+0.5*Math.sin(time*4.2)):0); star.scale.set(sPulse,sPulse,1); starMat.rotation=0;
    lerpTheme(Math.min(1,dt*3));
    if(time>decodeAt&&!building&&!look){ stepDecode(); decodeAt=time+(demoLeft>0?0.34:0.75); }
    if(geomUntil>0){ var gf=time>=geomUntil?1:Math.min(1,dt*4.2); for(var gi2=0;gi2<N*3;gi2++) pos[gi2]+=(posT[gi2]-pos[gi2])*gf; posAttr.needsUpdate=true; if(gf===1) geomUntil=-1; }
    var cueOn=time>3.2&&mode===0&&pending===null&&sheet.hidden&&!dragging&&(locked||(autoTried&&!starTapped));
    if(cueOn){ star.getWorldPosition(pv); pv.project(camera); cueEl.style.transform='translate('+((pv.x+1)/2*W).toFixed(1)+'px,'+((1-pv.y)/2*Hh).toFixed(1)+'px)';  }
    cueEl.style.opacity=cueOn?1:0;
    var tOp=layoutKind===1?Math.max(0,Math.min(1,(uni.uMorph.value-0.9)/0.09)):0;
    glowMat.uniforms.uFirstOn.value=0;
    uni.uTextDim.value+=(tOp-uni.uTextDim.value)*Math.min(1,dt*1.5);
    if(tOp>0.5) textReveal=Math.min(1,textReveal+dt/2.0); else if(uni.uTextDim.value<0.03) textReveal=0;
    glowMat.uniforms.uOp.value=uni.uTextDim.value; glowMat.uniforms.uReveal.value=textReveal; glowMesh.visible=glowWarm>0||uni.uTextDim.value>0.004||glowMat.uniforms.uFirstOn.value>0.004; if(glowWarm>0) glowWarm--;
    glowMat.uniforms.uInk.value.copy(uni.uColB.value).lerp(IVORY,0.88);
    tickFocus(time,dt);
    if(!building&&time>grownHide&&grownEl.classList.contains('show')) grownEl.classList.remove('show');
    if((mode===1)!==readingOn){ readingOn=mode===1; document.body.classList.toggle('reading',readingOn); if(!readingOn){ if(camHold){ camHold=false; layoutCam(); } else if(textBox) layoutCam(); } }
    tickBackdrop(time); if(look||lookGlow<0.999){ lookGlow+=((look&&!(lookReady&&lookT>TL.land)?0.3:1)-lookGlow)*Math.min(1,dt*2.2); bkEl.style.opacity=lookGlow<0.999?lookGlow.toFixed(3):''; }
    tickCountdown(); tickTips(time);
    if(look) tickLook(dt); else if(uni.uLookOn.value>0) tickLookOff(dt);
    if(!glLost) renderer.render(scene,camera);
    else if(!glWarned&&now-glLostAt>4000){ glWarned=true; setHint(T('lost')); }
    looping=!window.__manual&&!document.hidden; if(looping) requestAnimationFrame(frame);
  }
  var looping=true;
  document.addEventListener('visibilitychange',function(){ if(!document.hidden&&!looping&&!window.__manual){ looping=true; last=performance.now(); requestAnimationFrame(frame); } });
  window.__frame=frame;
  startLook(); document.body.classList.remove('boot');
  requestAnimationFrame(frame);
}

start();
})();
