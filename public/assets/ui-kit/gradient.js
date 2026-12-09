/* ─────────────────────────────────────────────────────────────────────────────
   (In the kit since 2026-12-07, from the A1 landing's assets/radial-gradient.js — the tiles' living grounds, section.css TILES.)
   RADIAL GRADIENT (2026-11-22, Michael) — a radial gradient that lives, as a card's ground: its
   colours run out of the centre (there and back, so no seam), a slow noise bends the rings, the
   whole thing breathes, a hair of grain keeps the bands from stepping.

   Tuned on `public/radial-gradient.html`, the bench: same arithmetic, a panel on it (L), and
   «Copy settings» there writes the object this file takes. Numbers change on the bench and
   travel here.

     <canvas class="fig-wave" data-gradient></canvas>                ← mounts itself
     <canvas class="fig-wave" data-gradient='{"speed":0.1}'></canvas> ← or with the bench's JSON

   LOOKS (2026-11-23, Michael: «presets — not only the radial one: noise, northern lights, uneven vertical
   gradients, something abstract and futuristic; grain over all»). `mode` picks the look; the colours are
   always the stops (3–4 natural ones in a preset, up to 8):
     0 radial   the rings out of the centre (the original — every setting above as it was)
     1 aurora   northern lights: curtains of light swaying over a dark sky, streaked upward (stop 0 = the sky)
     2 bands    an uneven vertical gradient: the stops bottom → top, their borders bent by slow noise
     3 flow     liquid marble: noise warped by noise, the colours folding into each other
     4 mesh     a four-corner gradient (stops 0, ⅓, ⅔, 1 → bottom-left, bottom-right, top-left, top-right), bent
     5 fluted   a glow seen through fluted glass (Michael's reference, 2026-11-23): one soft glow (stop 0 its centre, the
                last stop the ground), the frame cut into vertical strips, each strip magnifying its own slice
                (`strips` how many, `lens` how much each magnifies, `bend` how round each flute is, `flute` 0 vertical
                strips · 1 horizontal · 2 square glass blocks; `cx`/`cy`/`stretch`/`scale` place and size the glow)
   For 1–4: `drift` the speed of the motion, `nscale` the size of the shapes, `warp` how much they bend,
   `contrast` how hard the colours meet. `grain` and `vignette` work in every look.
   The presets live on the bench (public/radial-gradient.html); «Copy settings» there writes the JSON.

   Pauses off screen and while the tab is hidden. Reduced motion: one still frame.
   No WebGL: the canvas stays empty and the card's own ground shows.
   ───────────────────────────────────────────────────────────────────────────── */
(function (global) {
  'use strict';
  var MAXS = 8;
  var DEFAULTS = {
    speed: 0.08, scale: 1.20, mirror: true, soft: 1.00,
    wobble: 0.06, wfreq: 1.60, wspeed: 0.12, breathe: 0.04, bspeed: 0.25,
    cx: 0.50, cy: 0.50, stretch: 1.00, grain: 0.025, vignette: 0.00, dpr: 1.5,
    mode: 0, drift: 0.5, nscale: 1.4, warp: 1.0, contrast: 1.0, strips: 4, lens: 2.2, bend: 0.0, flute: 0,
    stops: [{ c: '#ffffff', p: 0 }, { c: '#d5e3ed', p: 0.35 }, { c: '#5f7ba8', p: 0.7 }, { c: '#141414', p: 1 }]
  };
  var VERT = 'attribute vec2 aPos; varying vec2 vUv; void main(){ vUv = aPos * .5 + .5; gl_Position = vec4(aPos, 0., 1.); }';
  var FRAG = [
    'precision highp float;',
    'const int MAXS = ' + MAXS + ';',
    'varying vec2 vUv;',
    'uniform vec2 uRes, uC;',
    'uniform float uTime, uSpeed, uScale, uMirror, uSoft, uWob, uWf, uWs, uBr, uBs, uStretch, uGrain, uVig;',
    'uniform int uMode; uniform float uDrift, uNs, uWarp, uCon, uStrips, uLens, uBend, uFlute;',
    'float lensAt (float u, float n) { float w = 1. / n, s0 = floor(u * n) * w, f = fract(u * n) - .5; return s0 + w * .5 + (f + uBend * f * f * f * 4.) * w * uLens; }',
    'uniform vec3 uCol[MAXS];',
    'uniform float uPos[MAXS];',
    'uniform int uN;',
    'float hash (vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
    'float vnoise (vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }',
    'float fbm (vec2 p) { float v = 0., a = .5; mat2 r = mat2(.8, .6, -.6, .8);',
    '  for (int i = 0; i < 5; i++) { v += a * vnoise(p); p = r * p * 2.02 + 17.; a *= .5; } return v; }',
    'float con (float t) { return clamp((t - .5) * uCon + .5, 0., 1.); }',
    'vec3 ramp (float t) {',
    '  vec3 col = uCol[0];',
    '  for (int i = 1; i < MAXS; i++) {',
    '    if (i >= uN) break;',
    '    float a = uPos[i - 1], b = uPos[i];',
    '    float k = clamp((t - a) / max(b - a, 1e-4), 0., 1.);',
    '    k = mix(step(.5, k), k * k * (3. - 2. * k), uSoft);',
    '    col = mix(col, uCol[i], t >= a ? k : 0.);',
    '  }',
    '  return col;',
    '}',
    'void main () {',
    '  float asp = uRes.x / uRes.y;',
    '  vec2 p = (vUv - uC) * vec2(asp / uStretch, 1.);',
    '  float n = vnoise(p * uWf + vec2(uTime * uWs, -uTime * uWs * .7)) - .5;',
    '  float n2 = vnoise(p * uWf * 2.1 - vec2(uTime * uWs * .6, uTime * uWs)) - .5;',
    '  float r = length(p) * (1. + uBr * sin(uTime * uBs * 6.2831853));',
    '  r += (n + .5 * n2) * uWob;',
    '  float far = length(max(uC, 1. - uC) * vec2(asp / uStretch, 1.));',
    '  float t = r / far * uScale - uTime * uSpeed;',
    '  t = mix(fract(t), 1. - abs(fract(t * .5) * 2. - 1.), uMirror);',
    '  vec3 col = ramp(t);',
    /* the other looks: their own field, the same stops */
    '  float T = uTime * uDrift;',
    '  vec2 q = vec2((vUv.x - .5) * asp, vUv.y - .5) * uNs;',
    '  if (uMode == 1) {',
    '    col = mix(ramp(0.), ramp(.22), smoothstep(0., 1., vUv.y) * .8);',
    '    for (int k = 0; k < 3; k++) { float fk = float(k);',
    '      float h = fbm(vec2(q.x * .55 + fk * 3.1 + T * .08, T * .12 + fk));',
    '      float y = .45 + fk * .1 + (h - .5) * .55 * uWarp;',
    '      float band = exp(-pow((vUv.y - y) * (9. - fk * 2.), 2.));',
    '      float up = smoothstep(y - .02, y + .06, vUv.y) * (1. - smoothstep(y + .04, y + .32, vUv.y));',
    '      float streak = fbm(vec2(q.x * 6. + fk * 9., vUv.y * 1.5 - T * .35));',
    '      float along = smoothstep(.22, .6, fbm(vec2(q.x * .45 + T * .05, fk * 5.3)));',   /* the curtain thins out and breaks along its length */
    '      float a = pow(clamp((band * .85 + up * .6) * (.3 + 1.2 * streak) * along, 0., 1.), 1. / max(uCon, .2));',
    '      col += ramp(.5 + .5 * clamp((vUv.y - y) * 2.5 + .35 + streak * .2, 0., 1.)) * a * (1. - fk * .25); }',
    '  } else if (uMode == 2) {',
    '    float n = fbm(vec2(q.x * .7, q.y * .35) + vec2(T * .06, -T * .1));',
    '    float m = fbm(vec2(q.x * 2.4, q.y * .2) - T * .04);',
    '    col = ramp(con(vUv.y + (n - .5) * .6 * uWarp + (m - .5) * .12 * uWarp));',
    '  } else if (uMode == 3) {',
    '    vec2 a = vec2(fbm(q + vec2(0., T * .08)), fbm(q + vec2(5.2, 1.3) - T * .06));',
    '    vec2 b = vec2(fbm(q + 3. * uWarp * a + vec2(1.7, 9.2) + T * .04), fbm(q + 3. * uWarp * a + vec2(8.3, 2.8) - T * .05));',
    '    col = ramp(con(fbm(q + 3. * uWarp * b) * 1.15 - .05 + length(a) * .12));',
    '  } else if (uMode == 5) {',
    '    float N = max(uStrips, 1.), Ny = max(1., floor(N / asp + .5));',
    '    vec2 g = vUv;',   /* each flute shows a wider slice of the glow, centred on itself; bend rounds it like real glass */
    '    if (uFlute < .5 || uFlute > 1.5) g.x = lensAt(vUv.x, N);',
    '    if (uFlute > .5) g.y = lensAt(vUv.y, uFlute > 1.5 ? Ny : N);',
    '    vec2 c = uC + vec2(sin(T * .35), cos(T * .27)) * .03;',
    '    vec2 d = (g - c) * vec2(asp / uStretch, 1.);',
    '    float nn = vnoise(d * 2. + T * .2) - .5;',
    '    col = ramp(con(length(d) * uScale + nn * uWob));',
    '  } else if (uMode == 4) {',
    '    vec2 w = clamp(vUv + (vec2(fbm(q * .8 + T * .08), fbm(q * .8 + 7. - T * .07)) - .5) * .5 * uWarp, 0., 1.);',
    '    vec3 lo = mix(ramp(0.), ramp(.3333), smoothstep(0., 1., w.x)), hi = mix(ramp(.6667), ramp(1.), smoothstep(0., 1., w.x));',
    '    col = mix(lo, hi, smoothstep(0., 1., con(w.y)));',
    '  }',
    '  col *= 1. - uVig * smoothstep(.3, 1.2, length((vUv - .5) * vec2(asp, 1.)));',
    '  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.7) - .5) * uGrain;',
    '  gl_FragColor = vec4(clamp(col, 0., 1.), 1.);',
    '}'
  ].join('\n');

  function hex (h) { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var v = parseInt(h, 16); return [(v >> 16 & 255) / 255, (v >> 8 & 255) / 255, (v & 255) / 255]; }

  function mount (cv, opts) {
    var S = JSON.parse(JSON.stringify(DEFAULTS)); for (var k in (opts || {})) S[k] = opts[k];
    var gl = cv.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return null;
    var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o; };
    var pr = gl.createProgram();
    try { gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); } catch (e) { return null; }
    gl.linkProgram(pr); gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'aPos'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {};
    ['uRes', 'uC', 'uTime', 'uSpeed', 'uScale', 'uMirror', 'uSoft', 'uWob', 'uWf', 'uWs', 'uBr', 'uBs', 'uStretch', 'uGrain', 'uVig', 'uCol', 'uPos', 'uN', 'uMode', 'uDrift', 'uNs', 'uWarp', 'uCon', 'uStrips', 'uLens', 'uBend', 'uFlute']
      .forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    function push () {
      var st = S.stops.slice().sort(function (a, b) { return a.p - b.p; }).slice(0, MAXS);
      var cols = new Float32Array(MAXS * 3), pos = new Float32Array(MAXS);
      for (var i = 0; i < MAXS; i++) { var s = st[Math.min(i, st.length - 1)]; cols.set(hex(s.c), i * 3); pos[i] = s.p; }
      gl.uniform3fv(U.uCol, cols); gl.uniform1fv(U.uPos, pos); gl.uniform1i(U.uN, st.length);
      gl.uniform2f(U.uC, S.cx, 1 - S.cy);
      [['uSpeed', 'speed'], ['uScale', 'scale'], ['uSoft', 'soft'], ['uWob', 'wobble'], ['uWf', 'wfreq'], ['uWs', 'wspeed'],
       ['uBr', 'breathe'], ['uBs', 'bspeed'], ['uStretch', 'stretch'], ['uGrain', 'grain'], ['uVig', 'vignette'],
       ['uDrift', 'drift'], ['uNs', 'nscale'], ['uWarp', 'warp'], ['uCon', 'contrast'], ['uStrips', 'strips'], ['uLens', 'lens'], ['uBend', 'bend'], ['uFlute', 'flute']]
        .forEach(function (k) { gl.uniform1f(U[k[0]], +S[k[1]]); });
      gl.uniform1f(U.uMirror, S.mirror ? 1 : 0); gl.uniform1i(U.uMode, S.mode | 0);
    }
    var W = 0, H = 0;
    function fit () {
      var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false;
      var r = Math.min(global.devicePixelRatio || 1, S.dpr), bw = Math.round(w * r), bh = Math.round(h * r);
      if (bw !== W || bh !== H) { W = cv.width = bw; H = cv.height = bh; gl.viewport(0, 0, bw, bh); gl.uniform2f(U.uRes, bw, bh); }
      return true;
    }
    push();
    var still = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var t = 3, last = 0, on = false, running = false;
    function draw () { if (fit()) { gl.uniform1f(U.uTime, t); gl.drawArrays(gl.TRIANGLES, 0, 3); } }
    function frame (now) { if (document.documentElement.hasAttribute('data-lite')) { running = false; still = true; draw(); return; }
      if (!on || document.hidden || still) { running = false; return; }
      t += Math.min((now - last) / 1000, 0.1); last = now; draw();
      requestAnimationFrame(frame);
    }
    function kick () { if (!still && document.documentElement.hasAttribute('data-lite')) { still = true; running = false; } if (still) { draw(); return; } if (on && !running && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
    new IntersectionObserver(function (es) { on = es[es.length - 1].isIntersecting; kick(); }).observe(cv);
    addEventListener('akv:lite', kick);
    document.addEventListener('visibilitychange', kick);
    new ResizeObserver(function () { if (still) draw(); }).observe(cv);
    return {
      set: function (k, v) { S[k] = v; push(); if (still) draw(); },
      setAll: function (o) { for (var k in S) if (!(k in o)) S[k] = JSON.parse(JSON.stringify(DEFAULTS[k])); for (var j in o) S[j] = o[j]; push(); if (still) draw(); },
      settings: S
    };
  }

  function auto (root) {
    [].forEach.call((root || document).querySelectorAll('canvas[data-gradient]:not([data-gradient-on])'), function (el) {
      el.setAttribute('data-gradient-on', '');
      var raw = el.getAttribute('data-gradient'), o = {};
      if (raw) { try { o = JSON.parse(raw); } catch (e) {} }
      el.__rg = mount(el, o);
    });
  }
  /* ── PRESETS (2026-11-23) ── colours from nature, dark → light along the stops. The bench (radial-gradient.html) and
     the page's panel (tune-panel.js, key S) both offer them. */
  function st (a) { var n = a.length - 1; return a.map(function (c, i) { return { c: c, p: +(i / n).toFixed(2) }; }); }
  var PRESETS = [
    { name: 'Олива · радіальний', o: { mode: 0, stops: st(['#cbd1b2', '#78845a', '#394229', '#1b2014']), speed: .06, scale: 1.1, wobble: .08, grain: .04, vignette: .15 } },
    { name: 'Світанок',           o: { mode: 0, cy: .85, stops: st(['#f8d9b8', '#e29578', '#3d5a80', '#14213d']), speed: .05, scale: .9, wobble: .1, grain: .04 } },
    { name: 'Північне сяйво',     o: { mode: 1, stops: st(['#040a12', '#0c2a33', '#2ec4a0', '#8e7cff']), drift: .6, nscale: 1.6, warp: 1, contrast: 1.1, grain: .05, vignette: .35 } },
    { name: 'Сяйво · зелене',     o: { mode: 1, stops: st(['#03080a', '#0b2420', '#3be08f', '#c6f7a8']), drift: .5, nscale: 1.4, warp: .9, contrast: 1.05, grain: .05, vignette: .35 } },
    { name: 'Ранковий туман',     o: { mode: 2, stops: st(['#1c2b24', '#4e6b5c', '#a9bfb0', '#eef2ec']), drift: .35, nscale: 1.2, warp: .9, contrast: .95, grain: .035 } },
    { name: 'Денне небо',         o: { mode: 2, stops: st(['#5e8fc4', '#9cc3e6', '#d6e8f5', '#f7fafc']), drift: .3, nscale: 1.1, warp: .8, contrast: .95, grain: .03 } },
    { name: 'Льодовик',           o: { mode: 2, stops: st(['#0b1d2a', '#2c5f7c', '#8fc3d9', '#eaf6fa']), drift: .3, nscale: 1.3, warp: 1, grain: .035, vignette: .15 } },
    { name: 'Захід у пустелі',    o: { mode: 3, stops: st(['#2a0f0b', '#8e3b1f', '#e07a3a', '#f8cb8b']), drift: .3, nscale: .7, warp: .65, contrast: 1.4, grain: .05, vignette: .25 } },
    { name: 'Глибина океану',     o: { mode: 3, stops: st(['#020e18', '#073449', '#167d8c', '#a3dcd6']), drift: .3, nscale: .75, warp: .7, contrast: 1.5, grain: .045, vignette: .3 } },
    { name: 'Графіт',             o: { mode: 3, stops: st(['#0b0c0c', '#1e2121', '#3e4444', '#8a9191']), drift: .25, nscale: .8, warp: .6, contrast: 1.4, grain: .06, vignette: .35 } },
    { name: 'Скло · захід',       o: { mode: 5, flute: 0, stops: [{ c: '#ef1306', p: 0 }, { c: '#f2380a', p: .32 }, { c: '#f59a16', p: .6 }, { c: '#f4e9d4', p: .86 }, { c: '#f4e9d4', p: 1 }], cx: 1, cy: .5, stretch: 4, scale: 1.6, strips: 4, lens: 1.7, bend: .15, wobble: .03, drift: .4, contrast: 1, grain: .07 } },
    { name: 'Скло · море',        o: { mode: 5, flute: 1, stops: [{ c: '#0e5f86', p: 0 }, { c: '#2a8fb5', p: .3 }, { c: '#8fcfe0', p: .6 }, { c: '#eef4f2', p: .88 }, { c: '#eef4f2', p: 1 }], cx: .5, cy: .2, stretch: 1.2, scale: 1.3, strips: 6, lens: 1.5, bend: .3, wobble: .03, drift: .35, contrast: 1, grain: .06 } },
    { name: 'Скляні блоки',       o: { mode: 5, flute: 2, stops: [{ c: '#2c3420', p: 0 }, { c: '#56623a', p: .3 }, { c: '#a3ad7f', p: .6 }, { c: '#ecebe0', p: .9 }, { c: '#ecebe0', p: 1 }], cx: .6, cy: .45, stretch: 1.3, scale: 1.4, strips: 6, lens: 1.5, bend: .4, wobble: .03, drift: .35, contrast: 1, grain: .06 } },
    { name: 'Скло · сутінки',     o: { mode: 5, flute: 0, stops: [{ c: '#f2c7a5', p: 0 }, { c: '#c77d8f', p: .3 }, { c: '#3e3a6e', p: .65 }, { c: '#1a1633', p: 1 }], cx: .3, cy: .7, stretch: 1.6, scale: 1.1, strips: 9, lens: 1.4, bend: .5, wobble: .04, drift: .35, contrast: 1, grain: .06 } },
    { name: 'Мох і камінь',       o: { mode: 4, stops: st(['#1e2620', '#5c6b55', '#9aa592', '#e3e6dd']), drift: .35, nscale: 1.2, warp: .9, grain: .045, vignette: .15 } },
    { name: 'Сутінки',            o: { mode: 4, stops: st(['#1a1633', '#3e3a6e', '#c77d8f', '#f2c7a5']), drift: .4, nscale: 1.2, warp: 1, grain: .045, vignette: .25 } }
  ];

  global.RadialGradient = { mount: mount, auto: auto, DEFAULTS: DEFAULTS, PRESETS: PRESETS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { auto(); }); else auto();
})(window);
