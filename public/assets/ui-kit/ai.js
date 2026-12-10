/* ═══ AI — AQUA, the AI assistant (2026-12-08, from the A1 landing «THE WATER BLOB AND THE CHAT»; ai.css) ═══
   KitAI.init({ t, lang, logo, url, answer, links, cards, form, call, messengers, questions, dev }) builds the drop and the chat:
     t          the page's translate function (the labels: «Ask AQUA», «Akvantis AI assistant», «Send» …)
     logo       the AQUA wordmark's address, over the talk
     url        where the questions go (POST { lang, messages } → { answer, cards, contacts }; the A1 landing's src/chat.js), or
     answer     function (q, messages) → { answer, cards, contacts } (or a promise of it) — a page with no server (the kit's preview)
     links      the addresses an answer may link to (a RegExp; markdown [words](address)); others stay words
     cards      { ID: [a selector in the order form, where the card goes] } — the cards an answer names, drawn from the form's own items
     form       that form (the page's first form.order-form)
     call, messengers   the phone link and the messenger links shown when AQUA does not know (copied)
     questions  the starter questions, in the page's words (translated by t)
     dev        the drop's panel of numbers on D (a local copy)
   The option: html.no-ai — no AI (ai.css); A shows and hides the drop for the visit. */
/* ── (the A1 landing's notes, kept) THE WATER BLOB AND THE CHAT — AQUA, the AI assistant's name (2026-11-25 20:37) (2026-11-25, Michael: «in the phone's place a 3D animated water blob that opens a chat»; then «the
   chat looks futuristic, as if you talk to an AI — teach it to answer everything that is on the site; no phone and messengers in it;
   the blob in it») ── a desktop's bottom right corner. The blob: a liquid-glass drop drawn by a small WebGL shader (BLOB below), the
   same drop in the chat's head, alive while it thinks. The chat asks api/chat (src/chat.js: the page's own text, Claude when the
   worker has a key, else the best matching passage). D opens the blob's panel on a local copy (window.AKV_DEV). Ukraine only for now. */
(function () {
  /* the drop's still picture beside this file (ai-drop.webp), read while the script loads (2026-12-10) */
  var HERE = (document.currentScript && document.currentScript.src) || '', STILL_PIC = HERE ? new URL('ai-drop.webp', HERE).href : '';
  /* NO AI ON THE LIVE SITE YET (2026-11-27 17:37, Michael: «in production switch the AI off for now — only on the local copy») —
     the drop and the chat are built only where AKV_DEV is (localhost, 127.0.0.1, a file); elsewhere html.lp-no-ai, and the bottom
     row closes up without the drop (landing.css «NO AI»). To bring it back: drop this line. */
  /* (back on everywhere 2026-11-27 18:59, Michael: «switch the chatbot on again») — to hide it again: if (!window.AKV_DEV) { document.documentElement.classList.add('lp-no-ai'); return; } */
  var init = function (o) {
  o = o || {}; if (init.done) return; init.done = true;
  var T = o.t || function (s) { return s; };
  var LANG = o.lang || (document.documentElement.lang || 'uk').slice(0, 2);

  /* the look: Michael's numbers (2026-11-25 16:45, from the D panel) */
  /* the default since 20:41: Michael's gel drop — water-clear, a small lobe melted onto it, the thick edge sea-green, a soft
     rainbow at the rim, tiny air bubbles inside; the ring and the pearl stay as looks on the D panel */
  /* Michael's settings, 20:57 / 20:59 (the D panel): a calm clear drop, rippled skin, folds, a strong caustic web, specks */
  /* Michael's settings, 2026-11-27 00:40 (the D panel): less film, clearer, more refraction, a hair of glass, less aqua, solid */
  var DEF = { size: .79, wobble: 0, speed: 3, lobes: 0, drops: 0, ior: 1.54, disp: .4, holo: 0, hue: 0, sat: 0, film: .13,
              clear: .6, edge: .12, spec: 3, shadow: 0, tint: 0, ripple: 1.5, rippleFreq: 29.5, bubbles: 0, caustic: 1.88, glass: .03,
              rainbow: 0, fold: .051, foldFreq: 8.5, milk: 0, ring: 0, dark: .5, aqua: .28, specks: .82, solid: 1 };
  var GLASS_RING = { size: .5, wobble: .02, speed: 1, lobes: 0, drops: 0, ior: 1.45, disp: .3, holo: 0, hue: 0, sat: 0, film: .15,
              clear: .02, edge: .25, spec: 1.6, shadow: .05, tint: 0, ripple: .15, rippleFreq: 8, bubbles: 0, caustic: 0, glass: 1,
              rainbow: 0, fold: .012, foldFreq: 6, milk: 0, ring: 1, dark: .9, aqua: 0, specks: 0 };
  var PEARL = { size: .56, wobble: .02, speed: 1.2, lobes: 0, drops: 0, ior: 1.4, disp: .2, holo: .9, hue: .55, sat: .38, film: .95,
              clear: .3, edge: 0, spec: .8, shadow: .06, tint: .15, ripple: .3, rippleFreq: 10, bubbles: 0, caustic: 0, glass: .3,
              rainbow: .25, fold: .028, foldFreq: 9, milk: .55, ring: 0, dark: 0 };   /* 20:38: ripples, bubbles, the caustic web, see-through */   /* tint: the blue body (16:47, Michael's sphere) */
  var P = Object.assign({}, DEF);
  if (o.dev) { try { Object.assign(P, JSON.parse(localStorage.getItem('akv-blob-3') || '{}')); } catch (e) {} }   /* -2: the ring (20:40) starts clean */

  /* the scroll's state for the drops (see «SMOOTH SCROLL ON A TOUCH SCREEN» in draw): on while the page moves, off 160 ms after */
  var COARSE = matchMedia('(pointer: coarse) and (max-width: 1279px), (hover: none) and (pointer: coarse)').matches, BLOB_SCROLL = { on: false, t: 0 };
  addEventListener('scroll', function () {
    if (!COARSE) return; BLOB_SCROLL.on = true; clearTimeout(BLOB_SCROLL.t);
    BLOB_SCROLL.t = setTimeout(function () { BLOB_SCROLL.on = false; all.forEach(function (a) { a.kick(); }); }, 160);
  }, { passive: true });
  /* BLOB: one drop on a canvas of `px` CSS pixels; .kick() starts it again, .busy(on) makes it stir as while thinking */
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;uniform vec2 R;uniform float t,uSize,uWob,uLobes,uDrops,uIor,uDisp,uHolo,uHue,uSat,uFilm,uClear,uEdge,uSpec,uShadow,uTint,uRip,uRipF,uBub,uCau,uGlass,uRain,uFold,uFoldF,uMilk,uRing,uDark,uAqua,uSpeck,uSolid;',
    /* RIPPLES (2026-11-25 20:38, Michael: «not transparent enough, no details, no ripples»): waves running over the skin — the normal
       tilted by a few travelling sines and one ring spreading from a point, so the light and the highlights break up on it */
    'vec3 ripple(vec3 q,vec3 n){if(uRip<.001)return n;vec3 g=vec3(0.);',
    ' vec3 D0=normalize(vec3(.8,.3,.5)),D1=normalize(vec3(-.4,.9,.2)),D2=normalize(vec3(.2,-.5,.85));',
    ' g+=D0*cos(dot(q,D0)*uRipF+t*2.1);g+=D1*cos(dot(q,D1)*uRipF*1.3-t*1.7)*.8;g+=D2*cos(dot(q,D2)*uRipF*.8+t*2.6)*.6;',
    ' vec3 o=normalize(vec3(-.35,.45,.8));float r=length(q-o*.5);g+=normalize(q-o*.5+1e-4)*sin(r*uRipF*1.6-t*4.)*exp(-r*2.5)*1.4;',
    ' return normalize(n+(g-n*dot(g,n))*uRip*.06);}',
    /* the bubbles inside: little spheres the ray passes, seen as bright rings */
    'float bub(vec3 ro,vec3 rd,vec3 c,float r){vec3 oc=ro-c;float b=dot(oc,rd),h=b*b-dot(oc,oc)+r*r;if(h<0.)return 0.;float x=sqrt(h)/r;return smoothstep(.0,.35,1.-x)*.9+smoothstep(.75,1.,1.-x)*.0;}',
    'float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}',
    'vec3 hsv(float h,float s,float v){vec3 k=clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);return v*mix(vec3(1.),k,s);}',
    'float bump(vec3 n){return uWob*(sin(2.3*n.x+t*.8)*sin(2.*n.y+t*.6)+.7*sin(3.1*n.z-t+n.x*1.7)+.4*sin(4.7*n.y+n.z*2.+t*1.3));}',
    /* FOLDS (20:40, Michael's «universal.» sphere): flowing ridges over the surface, as in a liquid pearl — a sine across a
       warped coordinate, so the lines bend and drift */
    'float fold(vec3 q){if(uFold<.001)return 0.;float w=q.y*uFoldF+sin(q.x*3.1+t*.6)*1.6+sin(q.z*2.3-t*.5)*1.2+t*.9;return uFold*sin(w)*(.6+.4*sin(q.x*2.+t*.3));}',
    /* THE RING (20:40, Michael's third reference: a ring of clear liquid glass): a torus turned to the viewer, its tube wobbling */
    'float ring(vec3 q){float a=.55+.1*sin(t*.3),b=.35;q.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.yz;q.xy=mat2(cos(b),-sin(b),sin(b),cos(b))*q.xy;',
    ' vec2 w=vec2(length(q.xz)-uSize*.78,q.y);float an=atan(q.z,q.x);return length(w)-(uSize*.3+uWob*1.6*sin(an*3.+t)+uWob*sin(an*5.-t*1.3+q.y*6.)+fold(q));}',
    'float map(vec3 q){float m=length(q*vec3(1.,1.04,1.))-(uSize+bump(normalize(q))+fold(q));if(uRing>.5)m=ring(q);',
    ' if(uLobes>.01&&uRing<.5){float k=uLobes;',
    '  m=smin(m,length(q-vec3(.6*uSize+.05*sin(t*.5),.62*uSize+.05*cos(t*.43),.1))-.32*uSize*k,.3*uSize);',
    '  m=smin(m,length(q-vec3(-.62*uSize+.04*cos(t*.37),-.5*uSize+.05*sin(t*.51),.15))-.28*uSize*k,.28*uSize);',
    '  m=smin(m,length(q-vec3(.1*sin(t*.3),-.82*uSize,.3+.04*cos(t*.6)))-.22*uSize*k,.24*uSize);}',
    ' if(uDrops>.5){m=min(m,length(q-vec3(-.7+.03*sin(t*.9),-.5+.04*sin(t*.7),.1))-.06);m=min(m,length(q-vec3(.68,.6+.03*cos(t*.8),0.))-.045);}',
    ' return m;}',
    'vec3 nor(vec3 q){vec2 e=vec2(.0015,0.);return normalize(vec3(map(q+e.xyy)-map(q-e.xyy),map(q+e.yxy)-map(q-e.yxy),map(q+e.yyx)-map(q-e.yyx)));}',
    /* the room: a pale studio (softbox above, warm left, cold right) mixed with a rainbow room (holo) whose hue turns round it */
    'vec3 env(vec3 d){vec3 c=mix(vec3(.72,.73,.76),vec3(.97,.97,.98),smoothstep(-.5,.5,d.y));',
    ' c+=1.4*smoothstep(.2,0.,abs(d.x+.1)-.35)*smoothstep(.15,0.,abs(d.y-.7)-.15);',
    ' c+=vec3(1.,.55,.18)*1.2*exp(-12.*dot(d.xy-vec2(-.75,.15),d.xy-vec2(-.75,.15)));',
    ' c+=vec3(.25,.48,1.)*1.1*exp(-10.*dot(d.xy-vec2(.7,-.05),d.xy-vec2(.7,-.05)));c*=mix(.55,1.,smoothstep(-.8,-.2,d.y));',
    ' float h=atan(d.y,d.x)/6.2832+d.z*.35+uHue+t*.02;vec3 r=hsv(h,uSat,1.)*(.75+.35*d.y)+.25*hsv(h*2.+.3,uSat,1.);',
    ' c*=1.-uDark*(.92*smoothstep(.09,.0,abs(d.y+.08))+.8*smoothstep(.07,.0,abs(d.x-.55+.2*d.y))+.6*smoothstep(.06,.0,abs(d.y-.42+.3*d.x)));',
    ' return mix(c,r,uHolo);}',
    'vec3 thru(vec3 rd,vec3 n,float eta){vec3 r=refract(rd,n,eta);return env(normalize(vec3(-r.x*1.6,-r.y*1.6,r.z)));}',
    'void main(){vec2 uv=(gl_FragCoord.xy-.5*R)/(.5*R.y);vec3 ro=vec3(0.,0.,2.6),rd=normalize(vec3(uv*.95,-2.2));',
    'float d=0.;bool hit=false;for(int i=0;i<90;i++){float h=map(ro+rd*d);if(h<.0008){hit=true;break;}d+=h*.7;if(d>4.)break;}',
    'if(!hit){vec2 s=(uv-vec2(.02,-.82))*vec2(1.,3.4);float sh=exp(-dot(s,s)*4.)*uShadow;gl_FragColor=vec4(vec3(.2,.26,.34)*sh,sh);return;}',
    'vec3 q=ro+rd*d,n=ripple(q,nor(q));float cs=max(dot(n,-rd),0.);float fr=.04+.96*pow(1.-cs,5.);',
    'float e1=1./(uIor-uDisp*.5),e2=1./uIor,e3=1./(uIor+uDisp*.5);',
    /* DISPERSION (20:39, Michael: «red, yellow, green — the light split into colours»): the light through it bent a little
       differently for each colour — seven colours from red to violet, each through its own index — so every bright edge seen
       through the drop gets a rainbow fringe, as in a prism */
    'vec3 rt=vec3(0.),wsum=vec3(0.);for(int i=0;i<7;i++){float f=float(i)/6.;vec3 w=hsv(f*.78,1.,1.);rt+=thru(rd,n,1./(uIor-uDisp*.5+uDisp*f))*w;wsum+=w;}rt/=wsum;',
    'vec3 rl=env(reflect(rd,n));vec3 fl=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+(1.-cs)*1.7+uHue+.1*sin(t*.3)));rl*=mix(vec3(1.),fl*1.25,uFilm);',
    'rt*=mix(vec3(1.),fl*1.1,uFilm*.35);rt*=mix(vec3(1.),vec3(.34,.54,1.)*(1.05+.25*n.y),uTint);rl=mix(rl,rl*vec3(.7,.82,1.),uTint*.6);',
    'float edge=smoothstep(.72,.985,1.-cs)*uEdge;',
    /* and a rainbow band just inside the rim: red, yellow, green running round with the light */
    'float band=smoothstep(.35,.62,1.-cs)*smoothstep(.95,.78,1.-cs);vec3 rain=hsv(fract((1.-cs)*2.2+dot(n,vec3(.3,.5,0.))*.6+t*.03),.95,1.);',
    'vec3 L=normalize(vec3(-.3,.7,.65));float sp=uSpec*(pow(max(dot(reflect(-L,n),-rd),0.),220.)*3.5+pow(max(dot(reflect(-normalize(vec3(.65,.2,.7)),n),-rd),0.),120.)*1.5);',
    /* light gathered inside — a moving web of bright lines (the caustic), and the bubbles */
    'vec3 r2=refract(rd,n,1./uIor);float web=pow(abs(sin(r2.x*13.+t*.9+sin(r2.y*7.-t*.6)*1.5)*sin(r2.y*11.-t*.7+sin(r2.x*9.+t*.5))),6.)*uCau;',
    'float bb=0.;if(uBub>.5){bb+=bub(ro,rd,vec3(-.16+.04*sin(t*.4),-.12+.05*sin(t*.33),.2),.07);bb+=bub(ro,rd,vec3(.18,.2+.04*cos(t*.37),.15),.05);bb+=bub(ro,rd,vec3(.05,-.3,.28),.035);bb+=bub(ro,rd,vec3(.26,-.08,.3),.025);}',
    /* SPECKS (20:41, Michael's gel drop): a dozen tiny air bubbles hanging in it, drifting up slowly — small dark-ringed dots */
    'float sk=0.;if(uSpeck>.01){for(int i=0;i<14;i++){float f=float(i);vec3 p=vec3(fract(sin(f*12.9)*437.)-.5,fract(sin(f*78.2)*917.)-.5,fract(sin(f*39.4)*533.)*.4)*vec3(.75,.75,1.);',
    ' p.y=mod(p.y+t*.015*(1.+fract(f*.37)),.75)-.375;float r=.007+.012*fract(f*.61);sk+=bub(ro,rd,p,r);}sk*=uSpeck;}',
    'vec3 c=rt*(1.-fr)+rl*fr+sp+web*vec3(.85,.95,1.)+bb*vec3(.9,.96,1.)-sk*vec3(.35,.3,.25);c=mix(c,rain,band*uRain);c=mix(c,vec3(.16,.18,.22),edge);',
    /* MILK: a frosted, pearly body — the colours of the film kept, pale, over white */
    'c=mix(c,c*vec3(.62,.93,.9),smoothstep(.25,.85,1.-cs)*uAqua);',
    'vec3 pearl=vec3(.97,.98,1.)*(.92+.08*n.y)+(fl-.5)*.55*uFilm;c=mix(c,pearl+sp*.6,uMilk*(1.-fr*.5));',
    /* see-through (uGlass): the body lets the page show; what is drawn is the rim, the highlights, the lines, the bubbles */
    'float body=uClear+uTint*.12+length(c-vec3(.96))*1.1;float a=clamp(mix(body,uClear*.5+length(c-vec3(.96))*.35,uGlass)+fr*.5+edge*1.2+sp+web*.6+bb*.8+band*uRain*.55+uMilk*.55+sk*.7+smoothstep(.3,.9,1.-cs)*uAqua*.25,0.,1.);',
    /* SOLID (2026-11-25 22:01, Michael: «on dark grounds it looks poor — maybe not see-through? or adapt it to the grounds»): the
       body filled with what it refracts (its own light studio); the corner drop eases into it over a dark ground (ai-drop-dark) */
    'a=mix(a,1.,uSolid);gl_FragColor=vec4(c*a,a);}'
  ].join('\n');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, all = [];
  /* A WEAK DEVICE AND THE FIRST LOAD (2026-12-10, perf: the drop's shader took about a second of a slow phone's main thread at load):
     on a weak device (<html data-lite>) the drop is its picture (ai-drop.webp) and no WebGL starts; elsewhere the shader starts once
     the page has loaded and the main thread is free — a busy or live asked of it before that starts it at once */
  function blob (cv, px, hoverEl) {
    var none = { kick: function () {}, busy: function () {}, live: function () {} };
    if (document.documentElement.hasAttribute('data-lite') && STILL_PIC) { cv.style.background = 'url("' + STILL_PIC + '") center / contain no-repeat'; return none; }
    var real = null;
    var start = function () { if (!real) real = make(cv, px, hoverEl); return real; };
    var later = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(start, { timeout: 2000 }); };
    if (document.readyState === 'complete') later(); else addEventListener('load', later);
    return { kick: function () { if (real) real.kick(); }, busy: function (on) { start().busy(on); }, live: function (on) { start().live(on); } };
  }
  function make (cv, px, hoverEl) {
    var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    var no = { kick: function () {}, busy: function () {}, live: function () {} };   /* live too (2026-12-01: without WebGL — Googlebot, old phones — «R.live is not a function» stopped the rest of the drop's script) */
    if (!gl) { if (STILL_PIC) cv.style.background = 'url("' + STILL_PIC + '") center / contain no-repeat'; else { cv.style.background = 'radial-gradient(circle at 35% 30%, #fff, #cfe6ff 45%, #9fc8f5 70%, transparent 72%)'; cv.style.borderRadius = '50%'; } return no; }
    var sh = function (type, code) { var x = gl.createShader(type); gl.shaderSource(x, code); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && o.dev) console.warn('blob shader:', gl.getShaderInfoLog(x)); return x; };
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return no;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['R', 't', 'uSize', 'uWob', 'uLobes', 'uDrops', 'uIor', 'uDisp', 'uHolo', 'uHue', 'uSat', 'uFilm', 'uClear', 'uEdge', 'uSpec', 'uShadow', 'uTint', 'uRip', 'uRipF', 'uBub', 'uCau', 'uGlass', 'uRain', 'uFold', 'uFoldF', 'uMilk', 'uRing', 'uDark', 'uAqua', 'uSpeck', 'uSolid'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    var raf = 0, hov = 0, hv = 0, think = 0, th = 0, live = 0, sv = -1, tt = Math.random() * 20, last = performance.now(), lastPaint = 0;
    if (hoverEl) { hoverEl.addEventListener('pointerenter', function () { hov = 1; }); hoverEl.addEventListener('pointerleave', function () { hov = 0; }); }
    var draw = function (now) {
      raf = 0;
      /* SMOOTH SCROLL ON A TOUCH SCREEN (2026-11-27, Michael: «on a phone and a tablet the scroll shakes») — on a phone the drop lives
         all the time (its plate), a full-rate shader under the scrolling page: while the page moves it stands still (BLOB_SCROLL
         below wakes it when the scroll stops), and otherwise it is drawn at 30 frames a second on a touch screen */
      if (COARSE && !think && (BLOB_SCROLL.on || now - lastPaint < 32)) { if (!BLOB_SCROLL.on) raf = requestAnimationFrame(draw); return; }
      lastPaint = now;
      var d = Math.min(devicePixelRatio || 1, 2), s = Math.round(px * d); if (cv.width !== s) { cv.width = cv.height = s; gl.viewport(0, 0, s, s); }
      hv += (hov - hv) * .08; th += (think - th) * .06;
      /* STILL UNTIL THE POINTER COMES (2026-11-25 21:44, Michael: «it moves only on hover»): in the corner the drop stands still and
         stirs under the pointer; in the open window it lives, and more while thinking */
      var go = Math.max(hv, live, th);
      var want = Math.max(P.solid || 0, hoverEl && document.body.classList.contains('ai-drop-dark') && !hoverEl.classList.contains('is-open') ? 1 : 0);
      sv = sv < 0 ? want : sv + (want - sv) * .1; var easing = Math.abs(want - sv) > .005;
      tt += Math.min(.1, (now - last) / 1000) * P.speed * go * (1 + th * 2.5); last = now;
      gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.t, still ? 1.3 : tt);
      gl.uniform1f(U.uSize, P.size * (1 + th * .07 * Math.sin(now / 170)));   /* it pulses while AQUA thinks (20:58, Michael) */ gl.uniform1f(U.uWob, (P.wobble + hv * .05) * (1 + th * .6));   /* under the pointer the drop also sways (2026-11-27, Michael: «on hover it must move») */ gl.uniform1f(U.uLobes, P.lobes); gl.uniform1f(U.uDrops, P.drops);
      gl.uniform1f(U.uIor, P.ior); gl.uniform1f(U.uDisp, P.disp); gl.uniform1f(U.uHolo, P.holo); gl.uniform1f(U.uHue, P.hue + th * tt * .02); gl.uniform1f(U.uSat, P.sat);
      gl.uniform1f(U.uFilm, P.film); gl.uniform1f(U.uClear, P.clear); gl.uniform1f(U.uEdge, P.edge); gl.uniform1f(U.uSpec, P.spec); gl.uniform1f(U.uShadow, P.shadow); gl.uniform1f(U.uTint, P.tint || 0); gl.uniform1f(U.uRip, P.ripple); gl.uniform1f(U.uRipF, P.rippleFreq); gl.uniform1f(U.uBub, P.bubbles); gl.uniform1f(U.uCau, P.caustic); gl.uniform1f(U.uGlass, P.glass); gl.uniform1f(U.uRain, P.rainbow); gl.uniform1f(U.uFold, P.fold || 0); gl.uniform1f(U.uFoldF, P.foldFreq || 9); gl.uniform1f(U.uMilk, P.milk || 0); gl.uniform1f(U.uRing, P.ring || 0); gl.uniform1f(U.uDark, P.dark || 0); gl.uniform1f(U.uAqua, P.aqua || 0); gl.uniform1f(U.uSpeck, P.specks || 0); gl.uniform1f(U.uSolid, sv);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!still && !document.hidden && !cv.closest('[hidden]') && (go > .003 || hov || think || live || easing)) raf = requestAnimationFrame(draw);
    };
    var api = { kick: function () { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } }, busy: function (on) { think = on ? 1 : 0; api.kick(); },
      live: function (on) { live = on ? 1 : 0; api.kick(); } };
    if (hoverEl) hoverEl.addEventListener('pointerenter', api.kick);
    all.push(api); api.kick(); return api;
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !still) all.forEach(function (x) { x.kick(); }); });

  /* the corner button */
  var b = document.createElement('button'); b.type = 'button'; b.className = 'ai-drop'; b.setAttribute('aria-label', T('Ask AQUA'));
  b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'ai-chat');
  var cv = document.createElement('canvas'); b.appendChild(cv); document.body.appendChild(b);
  /* a phone (23:24, Michael): the drop in the bottom row, right of the phone; it comes and goes with the row */
  var ROW = matchMedia('(max-width: 1279px), (hover: none) and (pointer: coarse)'), foot = document.querySelector('.islands-row');   /* phone and tablet (23:34) — followed live (2026-11-29 23:22) */
  var dock = null;
  if (foot) { dock = document.createElement('div'); dock.className = 'island-drop'; foot.appendChild(dock); var cb = foot.querySelector('.island-call');
    if (cb) { var aw = function () { dock.classList.toggle('is-away', cb.classList.contains('is-away')); }; aw();
      new MutationObserver(aw).observe(cb, { attributes: true, attributeFilter: ['class'] }); } }
  var corner = blob(cv, 200, b);
  /* up to 1279 the drop in the row's plate, always moving (23:27; not on a touch screen, 2026-11-27 13:14: there it stands still until
     the chat opens); wider in the corner, moving under the pointer only */
  /* while the hero's Buy is on screen the row is out (islands-out): the drop waits in the corner, on its own (23:12, Michael) */
  var place = function () { var row = !!dock && ROW.matches;   /* (2026-12-08) in the row from the first screen: the row is never away for the hero any more */   /* a phone: the drop stays in the row and goes down and up with it, one block (2026-12-03 23:12, Michael: «на мобайле капля сама по себе, боттом сам по себе») */ var to = row ? dock : document.body; if (b.parentNode !== to) to.appendChild(b); corner.live(row && !COARSE); };   /* moved only when it must: a move restarts its intro */
  place(); if (ROW.addEventListener) ROW.addEventListener('change', place);
  /* ai-drop-dark changed: one short easing, then it rests again (nothing runs while nothing changes) */
  var wasDark = null; new MutationObserver(function () { var d = document.body.classList.contains('ai-drop-dark'); if (d !== wasDark) { wasDark = d; corner.kick(); } })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });   /* drawn at the size it grows to in the window (20:52), shown at 104 in the corner */
  /* HIDDEN UNTIL A (2026-11-25 20:36, Michael: «by default no blob; A calls it») — on every site, for showing it; kept for the visit */
  var SK = 'akv-blob-on', shown = false;
  /* ON BY DEFAULT (2026-11-27 09:02, Michael: «the AI assistant live by default»): every visitor sees the drop; A still hides it for the visit */
  shown = true; try { shown = sessionStorage.getItem(SK) !== '0'; } catch (e) {}
  var showBlob = function (on) { shown = on; b.hidden = !on || document.documentElement.classList.contains('no-ai'); if (!on && typeof set === 'function' && !w.hidden) set(false); if (on) corner.kick();
    try { sessionStorage.setItem(SK, on ? '1' : '0'); } catch (e) {} };
  b.hidden = !shown || document.documentElement.classList.contains('no-ai');
  addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || !/^(a|A|ф|Ф)$/.test(e.key)) return;
    var x = e.target; if (x && (x.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName))) return;
    showBlob(!shown);
  });

  /* THE CHAT: the drop at the top, a greeting, a few questions to start with, the talk, a line to ask in */
  var w = document.createElement('div'); w.className = 'ai-chat'; w.id = 'ai-chat'; w.hidden = true; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', T('Ask AQUA'));
  w.innerHTML = '<div class="ai-chat-head"><canvas class="ai-chat-orb" aria-hidden="true"></canvas><div class="ai-chat-who"><b></b><span></span></div>'
    + '<button type="button" class="ai-chat-x"><i data-icon="x" data-size="16"></i></button></div>'
    + '<div class="ai-chat-log" aria-live="polite"></div><div class="ai-chat-chips"></div>'
    + '<form class="ai-chat-in"><input type="text" maxlength="600" autocomplete="off"><button type="submit"><i data-icon="arrow-right" data-size="18"></i></button></form>';
  w.querySelector('.ai-chat-who b').innerHTML = '<img class="ai-chat-logo" src="' + (o.logo || '') + '" alt="AQUA" width="96" height="25">';   /* the wordmark (Figma 2590:25887, 20:50) */
  w.querySelector('.ai-chat-who span').textContent = T('Akvantis AI assistant');
  w.querySelector('.ai-chat-x').setAttribute('aria-label', T('Close'));
  var inp = w.querySelector('.ai-chat-in input'), send = w.querySelector('.ai-chat-in button');
  inp.placeholder = T('Ask about A1…'); inp.setAttribute('aria-label', T('Your question')); send.setAttribute('aria-label', T('Send'));
  var dim = document.createElement('div'); dim.className = 'ai-chat-dim'; dim.setAttribute('aria-hidden', 'true'); document.body.appendChild(dim);   /* the page darkened under the chat (23:30, Michael) */
  document.body.appendChild(w);
  if (window.KitIcons && KitIcons.render) KitIcons.render(w);   /* the kit's icons (the pre-push check: none drawn by hand) */
  var orb = null, log = w.querySelector('.ai-chat-log'), chips = w.querySelector('.ai-chat-chips'), talk = [], waiting = false;
  /* the fade under the head only while the talk is scrolled under it (2026-11-25 22:14, Michael) */
  log.addEventListener('scroll', function () { log.classList.toggle('is-cut', log.scrollTop > 2); }, { passive: true });
  var say = function (who, text) { var m = document.createElement('div'); m.className = 'ai-chat-msg is-' + who; m.textContent = text; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; };
  /* LINKS AND CARDS (2026-11-25, Michael: «useful links right away … photos of the taps and filters»): src/chat.js answers with
     markdown links — only these addresses become links, anything else stays words — and cards: ['K1', 'K3'], drawn from the
     order form's own item (its picture, name and price). A link or a card to a part of this page closes the chat and goes there. */
  var LINK_OK = o.links || /^#[a-z0-9-]+$/;
  var MD = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  var plain = function (a) { return a.replace(MD, '$1'); };
  var away = function (e) { if (e.currentTarget.getAttribute('href').charAt(0) === '#') w.querySelector('.ai-chat-x').click(); };
  var rich = function (el, a) {
    el.textContent = ''; var at = 0; a.replace(MD, function (x, t, u, i) {
      el.appendChild(document.createTextNode(a.slice(at, i))); at = i + x.length;
      if (!LINK_OK.test(u)) { el.appendChild(document.createTextNode(t)); return x; }
      var l = document.createElement('a'); l.href = u; l.textContent = t; if (/^https:/.test(u)) { l.target = '_blank'; l.rel = 'noopener'; }
      l.addEventListener('click', away); el.appendChild(l); return x; });
    el.appendChild(document.createTextNode(a.slice(at)));
  };
  var CARD = o.cards || {};
  var cards = function (ids) {
    var form = o.form || document.querySelector('form.order-form'), row = document.createElement('div'); row.className = 'ai-chat-cards';
    (ids || []).forEach(function (id) {
      var c = CARD[id], it = c && form && form.querySelector(c[0]); if (it) it = it.closest('.choice') || it; if (!it) return;
      var pic = it.querySelector('.choice-pic'), name = it.querySelector(':scope > b, :scope > span > b'), price = it.querySelector('.choice-price');
      var a = document.createElement('a'); a.className = 'ai-chat-card'; a.href = c[1]; a.addEventListener('click', away);
      var img = document.createElement('img'); img.alt = ''; img.loading = 'lazy'; if (pic) img.src = pic.currentSrc || pic.src; a.appendChild(img);
      var b = name ? name.cloneNode(true) : document.createElement('b'); if (!name) b.textContent = id; a.appendChild(b);   /* K1 / K3 are the lockup, as in the form */
      if (price) { var p = price.cloneNode(true); [].forEach.call(p.querySelectorAll('.price-alt, .sr-only'), function (x) { x.remove(); });
        var sp = document.createElement('span'); sp.textContent = p.textContent.trim(); if (sp.textContent) a.appendChild(sp); }
      row.appendChild(a); });
    if (row.children.length) { log.appendChild(row); log.scrollTop = log.scrollHeight; }
  };
  /* WHEN AQUA DOES NOT KNOW (2026-11-25 21:50, Michael): the phone as words and the messengers as their icons under the answer —
     the page's own contact island's (.lp-contact), so its brand marks and numbers stay in one place */
  var contacts = function () {
    var call = o.call, ms = o.messengers || []; if (!call && !ms.length) return;
    var row = document.createElement('div'); row.className = 'ai-chat-contacts';
    if (call) { var t = document.createElement('a'); t.className = 'ai-chat-tel'; t.href = call.getAttribute('href'); t.textContent = call.getAttribute('title') || ''; row.appendChild(t); }
    [].forEach.call(ms, function (m) { var c = m.cloneNode(true); c.removeAttribute('tabindex'); row.appendChild(c); });
    log.appendChild(row); log.scrollTop = log.scrollHeight;
  };
  /* no greeting (20:59, Michael): the drop, AQUA and the line under it say enough; the starter questions below */
  (o.questions || []).map(function (q) { return T(q); }).forEach(function (q) {
    var c = document.createElement('button'); c.type = 'button'; c.textContent = q; c.onclick = function () { ask(q); }; chips.appendChild(c); });
  function ask (q) {
    q = String(q || '').trim(); if (!q || waiting) return;
    /* once the talk starts only the drop and the wordmark stay at the top (20:55, Michael): the line under it and the greeting go */
    if (!w.classList.contains('is-talking')) { w.classList.add('is-talking'); var intro = log.querySelector('.is-intro'); if (intro) intro.remove(); fly(); }   /* the head got shorter: the drop follows */
    chips.hidden = true; say('me', q); talk.push({ role: 'user', content: q }); inp.value = '';
    waiting = true; send.disabled = true; corner.busy(true);
    var dots = say('ai', ''); dots.classList.add('is-typing'); dots.innerHTML = '<i></i><i></i><i></i>';
    /* the answer: the page's own (o.answer — a preview with no server) or its server's (o.url, src/chat.js) */
    (o.answer ? Promise.resolve(o.answer(q, talk.slice(-8))) : fetch(o.url || 'api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: LANG, messages: talk.slice(-8) }) })
      .then(function (r) { return r.status === 429 ? { answer: T('Too many questions in a minute — please try again shortly.') } : r.json(); }))
      .catch(function () { return { answer: T('No connection right now — please try again.') }; })
      .then(function (j) {
        var full = (j && j.answer) || T('No connection right now — please try again.'), a = plain(full);
        dots.classList.remove('is-typing'); dots.textContent = ''; talk.push({ role: 'assistant', content: full });
        /* the answer appears as it is «said» — a few letters a frame; then its links and its cards */
        var i = 0, step = function () { i = Math.min(a.length, i + Math.max(2, Math.round(a.length / 60))); dots.textContent = a.slice(0, i); log.scrollTop = log.scrollHeight;
          if (i < a.length) requestAnimationFrame(step); else { rich(dots, full); cards(j && j.cards); if (j && j.contacts) contacts(); waiting = false; send.disabled = false; corner.busy(false); inp.focus({ preventScroll: true }); } };
        step();
      });
  }
  w.querySelector('.ai-chat-in').addEventListener('submit', function (e) { e.preventDefault(); ask(inp.value); });
  /* THE DROP GOES INTO THE WINDOW (2026-11-25 20:52, Michael: «the window opens over the drop and covers it»): the window takes the
     corner down to the foot, and the corner's own drop flies up into its head, grown — one drop, never covered, never two; closing
     sends it back down. The head keeps an empty place for it (.ai-chat-orb). */
  var orbBox = w.querySelector('.ai-chat-orb'), inT = 0;
  [].forEach.call(w.querySelectorAll('.ai-chat-who, .ai-chat-log, .ai-chat-chips, .ai-chat-in, .ai-chat-x'), function (el, i) { el.style.setProperty('--in', i); });
  var fly = function () {
    if (w.hidden) { b.style.transform = ''; return; }
    /* measured where the window will stand, not mid-way through its own opening (it grows from .9) */
    /* and the drop's own place without its transition — read mid-flight it was the head's (21:44, Michael: «after a while the drop
       goes down while the window is open»: a resize measured it in the head and sent it to the corner) */
    var tr = w.style.transition, tf = w.style.transform, btr = b.style.transition; w.style.transition = 'none'; w.style.transform = 'none';
    b.style.transition = 'none'; var bt = b.style.transform; b.style.transform = 'none'; var a = cv.getBoundingClientRect(), t = orbBox.getBoundingClientRect();   /* the drawing, not the button: on a phone the canvas is twice the button (23:25) */
    b.style.transform = bt; void b.offsetWidth; b.style.transition = btr;
    w.style.transform = tf; void w.offsetWidth; w.style.transition = tr;
    var k = t.width / a.width, dx = (t.left + t.width / 2) - (a.left + a.width / 2), dy = (t.top + t.height / 2) - (a.top + a.height / 2);
    b.style.transform = 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px) scale(' + k.toFixed(3) + ')';
  };
  /* (2026-11-27) on a phone and a tablet the chat covers the bottom row: the drop is lifted out of the row (to the page, fixed where
     it stood) while the chat is open, so it can fly over the sheet into its head; it goes back into its place once it has landed */
  var liftT = 0, ph = null;
  var lift = function (on) {
    if (!dock) return; clearTimeout(liftT);
    if (on && b.parentNode === dock) {
      var r = dock.getBoundingClientRect(); b.style.transition = 'none';
      b.style.left = r.left + 'px'; b.style.top = r.top + 'px'; b.style.width = r.width + 'px'; b.style.height = r.height + 'px';
      if (!ph) { ph = document.createElement('span'); ph.className = 'ai-drop island-drop-ph'; ph.setAttribute('aria-hidden', 'true'); }
      dock.appendChild(ph);   /* a stand-in keeps the row laid out for the drop while it is away (the row's :has rules), so nothing jumps */
      b.classList.add('is-lifted'); document.body.appendChild(b); void b.offsetWidth; b.style.transition = '';
    } else if (!on && b.parentNode !== dock) {
      liftT = setTimeout(function () { b.classList.remove('is-lifted'); ['left', 'top', 'width', 'height', 'transition'].forEach(function (k) { b.style[k] = ''; }); place(); if (ph && ph.parentNode) ph.parentNode.removeChild(ph); }, 600);
    }
  };
  var set = function (on) {
    if (on) lift(true);
    w.hidden = !on; b.setAttribute('aria-expanded', on ? 'true' : 'false'); b.classList.toggle('is-open', on);
    document.body.classList.toggle('ai-chat-on', on);   /* a phone: the row steps away, the page dims (23:30) */
    /* THE ORDER (20:54, Michael): the window opens empty and the drop flies into it; only then does the rest come in, one after
       another (.is-in, landing.css); closing takes the content away at once */
    clearTimeout(inT); w.classList.remove('is-in'); if (on) inT = setTimeout(function () { w.classList.add('is-in'); }, 420);
    fly(); corner.live(on || (!!dock && ROW.matches && !COARSE)); if (!on) lift(false);
    /* (2026-11-27, Michael: «the window grows out of the bottom right corner to its size») — fly() measures the open window with its
       transition off, which made it appear at once; so it is set back to its folded state here and let grow from the corner */
    if (on) { w.style.transition = 'none'; w.style.transform = 'scale(.08)'; w.style.opacity = '0'; void w.offsetWidth;
      w.style.transition = ''; w.style.transform = ''; w.style.opacity = ''; }
    if (on) setTimeout(function () { inp.focus({ preventScroll: true }); }, 60);
  };
  addEventListener('resize', function () { if (!w.hidden) fly(); });
  b.addEventListener('click', function () { set(w.hidden); });
  w.querySelector('.ai-chat-x').addEventListener('click', function () { set(false); b.focus({ preventScroll: true }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !w.hidden) { set(false); b.focus({ preventScroll: true }); } });
  document.addEventListener('pointerdown', function (e) { if (!w.hidden && !w.contains(e.target) && !b.contains(e.target)) set(false); });

  /* THE OPTION: html.no-ai (2026-12-08, Michael: «отдельный класс — включать и отключать AI-ассистента») — the drop hidden (the row's
     plate goes with it: islands.css .island-drop:has(> .ai-drop[hidden])), an open chat closed; back on, as it was */
  new MutationObserver(function () { var off = document.documentElement.classList.contains('no-ai');
    if (off && !w.hidden) set(false); b.hidden = off || !shown; if (!b.hidden) corner.kick(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  /* THE BLOB'S PANEL ON D (a local copy only): every number as a slider, two looks to start from, «Скопіювати» for Claude */
  if (!o.dev) return;
  var kick = function () { all.forEach(function (x) { x.kick(); }); };
  var ROWS = [['size', 'Розмір', .2, .95, .005], ['wobble', 'Хвилі', 0, .12, .001], ['speed', 'Швидкість', 0, 3, .05], ['lobes', 'Виступи', 0, 1, .01],
    ['drops', 'Краплі поруч (0/1)', 0, 1, 1], ['ior', 'Заломлення', 1, 1.8, .005], ['disp', 'Розклад на кольори', 0, .4, .005], ['holo', 'Голограма', 0, 1, .01],
    ['hue', 'Відтінок', 0, 1, .005], ['sat', 'Насиченість', 0, 1, .01], ['film', 'Плівка (переливи)', 0, 1, .01], ['clear', 'Непрозорість', 0, .6, .005],
    ['edge', 'Темний край', 0, 1, .01], ['tint', 'Синій', 0, 1, .01], ['glass', 'Прозорість', 0, 1, .01], ['ripple', 'Брижі', 0, 1.5, .01], ['rippleFreq', 'Частота брижів', 4, 40, .5], ['caustic', 'Світлові лінії', 0, 2, .02], ['bubbles', 'Бульбашки (0/1)', 0, 1, 1], ['rainbow', 'Веселка на краю', 0, 1, .01], ['fold', 'Складки', 0, .06, .001], ['foldFreq', 'Частота складок', 2, 24, .5], ['milk', 'Перламутр (молочність)', 0, 1, .01], ['ring', 'Кільце (0/1)', 0, 1, 1], ['dark', 'Темні смуги студії', 0, 1, .01], ['aqua', 'Морська зелень краю', 0, 1, .01], ['specks', 'Мікробульбашки', 0, 1, .01], ['spec', 'Відблиски', 0, 3, .05], ['shadow', 'Тінь', 0, .4, .005], ['solid', 'Непрозора (суцільна)', 0, 1, .01]];
  var LOOKS = { 'Голограма': { size: .5, wobble: .045, speed: .7, lobes: .55, drops: 0, ior: 1.33, disp: .09, holo: 1, hue: 0, sat: .9, film: .6, clear: .1, edge: .35, spec: 1, shadow: .1 },
    'Базова': Object.assign({}, DEF),
    'Гель-крапля': { size: .54, wobble: .035, speed: .9, lobes: .5, drops: 0, ior: 1.5, disp: .32, holo: 0, hue: 0, sat: 0, film: .25, clear: .03, edge: .18, spec: 1.8, shadow: .06, tint: 0, ripple: .12, rippleFreq: 8, bubbles: 0, caustic: .2, glass: 1, rainbow: .35, fold: 0, foldFreq: 6, milk: 0, ring: 0, dark: .5, aqua: 1, specks: .9 },
    'Скляне кільце': GLASS_RING,
    'Перламутр': PEARL,
    'Жива крапля': { size: .62, wobble: .089, speed: 3, lobes: .55, drops: 1, ior: 1.75, disp: .29, holo: .17, hue: .185, sat: .24, film: .48, clear: .165, edge: 1, spec: 3, shadow: 0, tint: .7, ripple: .5, rippleFreq: 16, bubbles: 1, caustic: .6, glass: .7, rainbow: .55, fold: 0, foldFreq: 9, milk: 0, ring: 0, dark: 0 },
    'Чиста вода': { size: .46, wobble: .03, speed: .6, lobes: .8, drops: 1, ior: 1.33, disp: .07, holo: 0, hue: 0, sat: 0, film: .45, clear: .04, edge: .8, spec: 1, shadow: .1 } };
  var pn = null;
  var save = function () { try { localStorage.setItem('akv-blob-3', JSON.stringify(P)); } catch (e) {} };
  var build = function () {
    pn = document.createElement('div'); pn.className = 'ai-drop-pn';
    pn.innerHTML = '<div class="ai-drop-pn-h"><b>Крапля</b><button type="button" data-x aria-label="Закрити">×</button></div><div class="ai-drop-pn-looks"></div><div class="ai-drop-pn-rows"></div>'
      + '<div class="ai-drop-pn-f"><button type="button" data-copy>Скопіювати</button><button type="button" data-reset>Як було</button></div><p>Зміни зберігаються в цьому браузері. «Скопіювати» — значення, щоб зробити їх стандартними в коді.</p>';
    var looks = pn.querySelector('.ai-drop-pn-looks');
    Object.keys(LOOKS).forEach(function (k) { var x = document.createElement('button'); x.type = 'button'; x.textContent = k;
      x.onclick = function () { Object.assign(P, { ring: 0, dark: 0, milk: 0, fold: 0, aqua: 0, specks: 0, bubbles: 0, caustic: 0, rainbow: 0 }, LOOKS[k]); save(); rows(); kick(); }; looks.appendChild(x); });
    pn.querySelector('[data-x]').onclick = function () { pn.hidden = true; };
    pn.querySelector('[data-reset]').onclick = function () { Object.assign(P, DEF); save(); rows(); kick(); };
    pn.querySelector('[data-copy]').onclick = function () { var t = JSON.stringify(P), me = this, o = me.textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { me.textContent = 'Скопійовано ✓'; setTimeout(function () { me.textContent = o; }, 1300); }, function () { prompt('Налаштування краплі', t); }); };
    document.body.appendChild(pn); rows();
    /* DRAG IT BY ITS HEAD (2026-11-25 20:45, Michael): the panel goes where it is dropped, kept on screen, remembered in this browser */
    var hd = pn.querySelector('.ai-drop-pn-h');
    try { var at = JSON.parse(localStorage.getItem('akv-blob-pn-at') || 'null'); if (at) { pn.style.left = at[0] + 'px'; pn.style.top = at[1] + 'px'; pn.style.right = 'auto'; } } catch (e) {}
    hd.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('button')) return;
      e.preventDefault(); var r = pn.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      hd.setPointerCapture(e.pointerId); pn.classList.add('is-drag');
      var mv = function (ev) { var x = Math.max(0, Math.min(innerWidth - r.width, ev.clientX - dx)), y = Math.max(0, Math.min(innerHeight - 40, ev.clientY - dy));
        pn.style.left = x + 'px'; pn.style.top = y + 'px'; pn.style.right = 'auto'; };
      var up = function () { hd.removeEventListener('pointermove', mv); hd.removeEventListener('pointerup', up); hd.removeEventListener('pointercancel', up); pn.classList.remove('is-drag');
        try { localStorage.setItem('akv-blob-pn-at', JSON.stringify([parseInt(pn.style.left, 10) || 0, parseInt(pn.style.top, 10) || 0])); } catch (e) {} };
      hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', up); hd.addEventListener('pointercancel', up);
    });
  };
  var rows = function () {
    var box = pn.querySelector('.ai-drop-pn-rows'); box.innerHTML = '';
    ROWS.forEach(function (r) {
      var l = document.createElement('label'); l.innerHTML = '<span>' + r[1] + '</span><input type="range" min="' + r[2] + '" max="' + r[3] + '" step="' + r[4] + '"><output></output>';
      var i = l.querySelector('input'), o = l.querySelector('output'); i.value = P[r[0]]; o.textContent = (+P[r[0]]).toFixed(r[4] < .01 ? 3 : 2);
      i.oninput = function () { P[r[0]] = +i.value; o.textContent = (+i.value).toFixed(r[4] < .01 ? 3 : 2); save(); kick(); };
      box.appendChild(l); });
  };
  addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || !/^(d|D|в|В)$/.test(e.key)) return;
    var x = e.target; if (x && (x.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(x.tagName))) return;
    if (!pn) build(); else pn.hidden = !pn.hidden;
  });
  };
  window.KitAI = { init: init };
})();
