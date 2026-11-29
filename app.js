// Sunday AI home page: the particle sculpture, the bar preview and the waitlist form.
(() => {
  "use strict";
  const API = "https://sunday-meeting-licence.sunday-meeting-licence.workers.dev/v1/waitlist";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);

  // ───────────────────────── 1. The sculpture ─────────────────────────
  // One cloud of points that takes four shapes as the page scrolls:
  // a sun, two voices as waves, a cue card, and an eclipse ring.
  const canvas = $("sky");
  const small = innerWidth < 900;
  const N = small ? 9000 : 20000;
  let gl = null;
  try { gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" }); } catch (e) {}

  let seedN = 7;
  const rnd = () => { seedN = (seedN * 16807) % 2147483647; return (seedN - 1) / 2147483646; };
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 2;

  function shapes() {
    const sun = new Float32Array(N * 3), wave = new Float32Array(N * 3), card = new Float32Array(N * 3), ring = new Float32Array(N * 3), seed = new Float32Array(N);
    const golden = Math.PI * (3 - Math.sqrt(5)), RAYS = 30;
    const dirs = []; for (let k = 0; k < RAYS; k++) { const y = 1 - ((k + 0.5) / RAYS) * 2, r = Math.sqrt(1 - y * y), th = golden * k; dirs.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
    const seg = (x0, x1) => x0 + rnd() * (x1 - x0);
    // the edge of a box: [cx, cy, half width, half height]
    const edge = (cx, cy, hw, hh) => { const t = rnd() * 4, sd = Math.floor(t), f = (t - sd) * 2 - 1; return sd === 0 ? [cx + f * hw, cy + hh] : sd === 1 ? [cx + hw, cy + f * hh] : sd === 2 ? [cx + f * hw, cy - hh] : [cx - hw, cy + f * hh]; };
    for (let i = 0; i < N; i++) {
      const j = i * 3; seed[i] = rnd();

      // 0. The sun: a bright shell, a hot core, and distinct rays.
      { const q = rnd();
        if (q < 0.6) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i, k = 0.985 + rnd() * 0.03; sun[j] = Math.cos(th) * r * k; sun[j + 1] = y * k; sun[j + 2] = Math.sin(th) * r * k; }
        else if (q < 0.7) { const a = rnd() * 6.283, b = Math.acos(rnd() * 2 - 1), r = Math.pow(rnd(), 0.6) * 0.6; sun[j] = Math.sin(b) * Math.cos(a) * r; sun[j + 1] = Math.cos(b) * r; sun[j + 2] = Math.sin(b) * Math.sin(a) * r; }
        else { const d = dirs[Math.floor(rnd() * RAYS)], u = Math.pow(rnd(), 1.5), len = 1.1 + u * 0.95, thin = (1 - u) * 0.05; sun[j] = d[0] * len + gauss() * thin; sun[j + 1] = d[1] * len + gauss() * thin; sun[j + 2] = d[2] * len + gauss() * thin; } }

      // 1. Two voices: each is a row of sound bars on the left that becomes lines of text on the right.
      //    z carries the position along a bar (-1..1); z = 5 marks a point that is already text.
      { const lane = i % 2 ? 1 : -1, q = rnd(), base = lane * 0.62;
        if (q < 0.6) { const b = Math.floor(rnd() * 34); wave[j] = -2.5 + b * 0.085 + (rnd() - 0.5) * 0.03; wave[j + 1] = base; wave[j + 2] = rnd() * 2 - 1; }
        else if (q < 0.67) { wave[j] = Math.round(seg(0.5, 1.0) / 0.1) * 0.1; wave[j + 1] = base + gauss() * 0.008; wave[j + 2] = 5; }   // the dotted link between sound and text
        else { const row = rnd() < 0.6 ? 0 : 1; let x; do { x = seg(1.15, row ? 2.05 : 2.5); } while (((x * 2.6 + row * 0.4) % 1) < 0.16); wave[j] = x; wave[j + 1] = base + (row ? -0.12 : 0.1) + gauss() * 0.012; wave[j + 2] = 5; } }

      // 2. The bar: its frame, a header row, the line that was heard, the answer box with text, and the two keys.
      { const q = rnd(); let p;
        if (q < 0.18) p = edge(0, 0, 1.6, 1.0);
        else if (q < 0.215) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.055; p = [-1.38 + Math.cos(a) * r, 0.78 + Math.sin(a) * r]; }   // the listening dot
        else if (q < 0.29) { const k = Math.floor(rnd() * 4), r0 = [[-1.2, -0.82], [-0.68, -0.34], [-0.2, 0.14], [1.02, 1.38]][k]; p = [seg(r0[0], r0[1]), 0.78 + gauss() * 0.012]; }
        else if (q < 0.37) p = [seg(-1.38, 0.95), 0.5 + gauss() * 0.012];   // what they said
        else if (q < 0.55) p = edge(0, -0.24, 1.38, 0.54);   // the "what to say" box
        else if (q < 0.585) p = [seg(-1.24, -0.74), 0.15 + gauss() * 0.01];
        else if (q < 0.87) { const row = Math.floor(rnd() * 3), len = [1, 0.9, 0.5][row]; p = [-1.24 + rnd() * 2.48 * len, -0.08 - row * 0.24 + gauss() * 0.016]; }
        else { const side = rnd() < 0.5 ? -1 : 1, cx = side * 0.52; p = rnd() < 0.72 ? edge(cx, -1.44, 0.42, 0.2) : [cx + seg(-0.22, 0.22), -1.44 + gauss() * 0.012]; }   // Control and Return
        card[j] = p[0]; card[j + 1] = p[1] + 0.2; card[j + 2] = gauss() * 0.012; }

      // 3. Hidden: an eye with a line through it.
      { const q = rnd(); let p, z = gauss() * 0.02;
        if (q < 0.34) { const x = (rnd() * 2 - 1) * 1.62, lid = 0.8 * Math.pow(1 - (x / 1.62) * (x / 1.62), 0.85); p = [x, (rnd() < 0.5 ? 1 : -1) * lid + gauss() * 0.012]; }
        else if (q < 0.5) { const a = rnd() * 6.283, r = 0.47 + gauss() * 0.012; p = [Math.cos(a) * r, Math.sin(a) * r]; }
        else if (q < 0.58) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 0.17; p = [Math.cos(a) * r, Math.sin(a) * r]; }
        else if (q < 0.9) { const t = rnd() * 2 - 1; p = [t * 1.42 + gauss() * 0.014, t * 1.1 + gauss() * 0.014]; z = 0.08; }   // the line through it
        else { const a = rnd() * 6.283, r = 1.9 + Math.pow(rnd(), 1.6) * 0.8; p = [Math.cos(a) * r, Math.sin(a) * r * 0.62]; z = gauss() * 0.12; }
        ring[j] = p[0]; ring[j + 1] = p[1]; ring[j + 2] = z; }
    }
    return { sun, wave, card, ring, seed };
  }

  const VS = `
  attribute vec3 aSun, aWave, aCard, aRing; attribute float aSeed;
  uniform float uT, uP, uPx, uAspect, uScale; uniform vec2 uOff, uMouse;
  varying float vA; varying vec3 vC;
  mat2 rot(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
  vec3 sunP(){ vec3 p=aSun; float r=length(p); p*=1.0+0.045*sin(uT*1.1+aSeed*30.0+p.y*5.0)*step(1.05,r)+0.02*sin(uT*0.9+p.x*6.0+p.z*5.0); p.xz=rot(uT*0.12)*p.xz; p.xy=rot(0.25)*p.xy; return p; }
  vec3 waveP(){ vec3 p=aWave; float lane=sign(p.y); if(p.z>2.0){ p.z=0.0; } else { float t=p.z; float h=0.05+0.4*abs(sin(p.x*2.6+uT*2.4*lane+lane)*cos(p.x*1.1-uT*1.3)); p.y=lane*0.62+t*h; p.z=0.0; } p.xz=rot(-0.3)*p.xz; return p; }
  vec3 cardP(){ vec3 p=aCard; p.z+=sin(uT*0.8+p.x*1.5)*0.03; p.xz=rot(0.42+sin(uT*0.4)*0.07)*p.xz; p.yz=rot(-0.18)*p.yz; p.y+=sin(uT*0.7)*0.04; return p; }
  vec3 ringP(){ vec3 p=aRing; p.y*=1.0+0.03*sin(uT*1.2); p.xz=rot(-0.32+sin(uT*0.4)*0.08)*p.xz; p.yz=rot(0.12)*p.yz; return p; }
  vec3 pick(float i){ if(i<0.5) return sunP(); if(i<1.5) return waveP(); if(i<2.5) return cardP(); if(i<3.5) return ringP(); return sunP()*0.82; }
  void main(){
    float f=clamp(uP,0.0,4.0), i=floor(f), t=fract(f); t=t*t*(3.0-2.0*t);
    vec3 a=pick(i), b=pick(min(i+1.0,4.0));
    vec3 p=mix(a,b,t);
    float burst=sin(t*3.14159);
    vec3 dir=normalize(vec3(sin(aSeed*91.7),cos(aSeed*57.3),sin(aSeed*23.1+1.0)));
    p+=dir*burst*(0.25+aSeed*0.9);
    p.xz=rot(uMouse.x*0.22)*p.xz; p.yz=rot(-uMouse.y*0.16)*p.yz;
    p*=uScale; p.xy+=uOff;
    float z=p.z-4.4, fl=2.15;
    gl_Position=vec4(p.x*fl/uAspect, p.y*fl, 0.0, -z);
    float sz=mix(1.3,3.6,pow(aSeed,3.0));
    gl_PointSize=uPx*sz*4.4/(-z);
    float heat=clamp(0.5+p.y*0.25+aSeed*0.35,0.0,1.0);
    vec3 ember=vec3(1.0,0.36,0.17), amber=vec3(1.0,0.66,0.26), cream=vec3(1.0,0.91,0.74);
    vC=mix(mix(ember,amber,heat),cream,pow(aSeed,5.0));
    float cool=smoothstep(2.4,3.0,f)*(1.0-smoothstep(3.3,3.9,f));
    float voices=1.0-clamp(abs(f-1.0),0.0,1.0);
    vC=mix(vC,vec3(1.0,0.95,0.86),voices*step(aWave.y,0.0)*0.85);
    vC=mix(vC,vec3(0.98,0.92,0.82),cool*0.55);
    vA=(0.42+0.55*aSeed)*(1.0-burst*0.35)*smoothstep(-7.5,-2.2,z);
  }`;
  const FS = `
  precision mediump float; varying float vA; varying vec3 vC;
  void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.05,d)*vA; gl_FragColor=vec4(vC*a,a); }`;

  let prog, U = {}, stageNow = 0, stageTo = 0, dimNow = 1, dimTo = 1, mouse = [0, 0], mouseTo = [0, 0], t0 = performance.now(), seen = true;
  function startGL() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const S = shapes();
    const attr = (name, data, size) => { const loc = gl.getAttribLocation(prog, name); if (loc < 0) return; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); };
    attr("aSun", S.sun, 3); attr("aWave", S.wave, 3); attr("aCard", S.card, 3); attr("aRing", S.ring, 3); attr("aSeed", S.seed, 1);
    for (const n of ["uT", "uP", "uPx", "uAspect", "uScale", "uOff", "uMouse"]) U[n] = gl.getUniformLocation(prog, n);
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
  }
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    return dpr;
  }
  // Where the sculpture sits for each shape: [x, y, scale]. On a phone it stays centred, above the text.
  const wide = () => innerWidth >= 900;
  const place = (s) => wide()
    ? [[1.08, 0.1, 0.9], [1.12, 0.0, 0.5], [-0.95, 0.0, 0.7], [1.08, 0.0, 0.66], [0.0, -0.05, 1.25]][s]
    : [[0.0, 0.84, 0.4], [0.0, 0.66, 0.3], [0.0, 0.72, 0.38], [0.0, 0.68, 0.42], [0.0, 0.0, 0.8]][s];
  const lerp = (a, b, t) => a + (b - a) * t;

  function frame(now) {
    if (!seen) return void requestAnimationFrame(frame);
    const dpr = size(), aspect = canvas.width / canvas.height;
    stageNow += (stageTo - stageNow) * (calm ? 1 : 0.075);
    dimNow += (dimTo - dimNow) * (calm ? 1 : 0.1); canvas.style.opacity = dimNow.toFixed(3);
    mouse[0] += (mouseTo[0] - mouse[0]) * 0.06; mouse[1] += (mouseTo[1] - mouse[1]) * 0.06;
    const i = Math.min(3, Math.floor(stageNow)), f = stageNow - i, e = f * f * (3 - 2 * f), A = place(i), B = place(i + 1);
    const ax = wide() ? aspect / 1.78 : 1;   // keep the side placement inside narrow windows
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(U.uT, calm ? 12 : (now - t0) / 1000); gl.uniform1f(U.uP, stageNow); gl.uniform1f(U.uPx, dpr * (wide() ? 1 : 0.8)); gl.uniform1f(U.uAspect, aspect);
    gl.uniform1f(U.uScale, lerp(A[2], B[2], e)); gl.uniform2f(U.uOff, lerp(A[0], B[0], e) * Math.min(1.25, ax), lerp(A[1], B[1], e)); gl.uniform2f(U.uMouse, mouse[0], mouse[1]);
    gl.drawArrays(gl.POINTS, 0, N);
    name(Math.round(stageNow));
    requestAnimationFrame(frame);
  }

  // The small caption that says what the sun has become, and why.
  const NAMES = [["Sunday", "light to see by"], ["Two voices", "sound becoming text"], ["The bar", "one key, then the words"], ["Hidden", "on your screen, not theirs"], ["Sunday", "back to you"]];
  const legend = $("legend"); let named = 0, swapping = 0;
  function name(i) {
    if (i === named || !legend) return; named = i; legend.classList.add("swap"); clearTimeout(swapping);
    swapping = setTimeout(() => { $("legendT").textContent = NAMES[named][0]; $("legendS").textContent = NAMES[named][1]; legend.classList.remove("swap"); }, calm ? 0 : 300);
  }

  // Which shape belongs to the part of the page in view.
  const staged = [...document.querySelectorAll("[data-stage]")];
  function readStage() {
    const mid = scrollY + innerHeight * 0.5; let prev = null;
    for (const el of staged) {
      const r = el.getBoundingClientRect(), c = r.top + scrollY + Math.min(r.height, innerHeight) * 0.5, s = +el.dataset.stage, d = +(el.dataset.dim || 1);
      if (mid <= c) { const k = prev ? Math.max(0, Math.min(1, (mid - prev.c) / Math.max(1, c - prev.c))) : 1; stageTo = prev ? lerp(prev.s, s, k) : s; dimTo = prev ? lerp(prev.d, d, k) : d; return; }
      prev = { c, s, d };
    }
    stageTo = prev ? prev.s : 0; dimTo = prev ? prev.d : 1;
  }

  if (gl) {
    try {
      startGL(); readStage(); stageNow = stageTo;
      addEventListener("scroll", readStage, { passive: true }); addEventListener("resize", readStage);
      addEventListener("pointermove", (e) => { mouseTo = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1]; }, { passive: true });
      document.addEventListener("visibilitychange", () => { seen = !document.hidden; });
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); document.body.classList.add("nogl"); canvas.style.display = "none"; });
      requestAnimationFrame(frame);
    } catch (e) { gl = null; }
  }
  if (!gl) { document.body.classList.add("nogl"); canvas.style.display = "none"; if (legend) legend.hidden = true; }

  // ───────────────────────── 2. The bar preview ─────────────────────────
  const SCENES = {
    interview: { q: "Tell me about a time a project didn't go as planned.", a: "Our weekly report took six hours by hand, and it was late twice in one month. I wrote a script to build it, and it now takes forty minutes." },
    viva: { q: "Why did you normalise the schema to third normal form?", a: "So each fact is stored once. When a user changes their name, I update one row, and nothing else can drift out of step." },
    class: { q: "So the standard error shrinks as the sample grows. Everyone following?", a: "Standard error is the spread of the sample mean. It's the standard deviation divided by the square root of the sample size." },
    meeting: { q: "Can you have the migration plan ready by Thursday?", a: "Thursday works for the plan. I'll need read access to the staging database by tomorrow to hit it." },
  };
  const qEl = $("q"), aEl = $("a"), tabs = [...document.querySelectorAll(".tabs button")];
  let run = 0, current = "interview";
  function play(k) {
    current = k; const mine = ++run, sc = SCENES[k];
    tabs.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k)));
    qEl.textContent = "“" + sc.q + "”"; aEl.classList.remove("done");
    if (calm) { aEl.textContent = sc.a; aEl.classList.add("done"); return; }
    aEl.textContent = ""; let i = 0;
    const step = () => { if (mine !== run) return; i += 1 + (Math.random() < 0.3 ? 1 : 0); aEl.textContent = sc.a.slice(0, i); if (i < sc.a.length) setTimeout(step, 16 + Math.random() * 26); else aEl.classList.add("done"); };
    setTimeout(step, 520);
  }
  tabs.forEach((b) => b.addEventListener("click", () => play(b.dataset.k)));
  $("again").addEventListener("click", () => play(current));
  play("interview");
  let secs = 14; const clock = $("clock");
  if (!calm) setInterval(() => { secs++; clock.textContent = String(Math.floor(secs / 60)).padStart(2, "0") + ":" + String(secs % 60).padStart(2, "0"); }, 1000);

  // ───────────────────────── 3. Tilt and reveal ─────────────────────────
  if (!calm && matchMedia("(hover: hover)").matches) {
    for (const el of document.querySelectorAll(".tilt")) {
      const strong = el.classList.contains("bar") ? 9 : 7;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--ry", ((x - 0.5) * strong * 2).toFixed(2) + "deg"); el.style.setProperty("--rx", ((0.5 - y) * strong * 1.4).toFixed(2) + "deg");
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
      el.addEventListener("pointerleave", () => { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); });
    }
  }
  // Smooth scrolling (Lenis) and scroll-driven motion (GSAP). Both are optional: if either
  // fails to load, the page falls back to plain scrolling and simple fade-ins.
  const G = window.gsap, ST = window.ScrollTrigger, hasMotion = !calm && G && ST;
  let lenis = null;
  if (!calm && window.Lenis) {
    try {
      lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
      document.documentElement.style.scrollBehavior = "auto";
      if (hasMotion) { lenis.on("scroll", ST.update); G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
      else { const tick = (t) => { lenis.raf(t); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
      for (const a of document.querySelectorAll('a[href^="#"]')) a.addEventListener("click", (e) => { const to = document.querySelector(a.getAttribute("href")); if (!to) return; e.preventDefault(); lenis.scrollTo(to, { offset: a.getAttribute("href") === "#top" ? 0 : -40, duration: 1.4 }); history.replaceState(null, "", a.getAttribute("href")); });
    } catch (e) { lenis = null; }
  }
  if (hasMotion) {
    G.registerPlugin(ST); document.documentElement.classList.add("gsap");
    // Headings rise word by word out of a mask.
    const words = (node) => { for (const c of [...node.childNodes]) { if (c.nodeType === 3) { const f = document.createDocumentFragment(); for (const part of c.textContent.split(/(\s+)/)) { if (!part) continue; if (/^\s+$/.test(part)) { f.appendChild(document.createTextNode(" ")); continue; } const o = document.createElement("span"); o.className = "w"; const n = document.createElement("span"); n.textContent = part; o.appendChild(n); f.appendChild(o); } c.replaceWith(f); } else if (c.nodeType === 1) words(c); } };
    for (const h of document.querySelectorAll("main h2")) { h.setAttribute("aria-label", h.textContent.replace(/\s+/g, " ").trim()); words(h); h.classList.remove("reveal"); G.from(h.querySelectorAll(".w > span"), { yPercent: 115, rotate: 4, duration: 1.05, ease: "power4.out", stagger: 0.045, scrollTrigger: { trigger: h, start: "top 86%", once: true } }); }
    for (const el of document.querySelectorAll(".reveal")) {
      const group = el.closest(".deck, .cols"), order = group ? [...group.children].indexOf(el) : 0;
      G.from(el, { autoAlpha: 0, y: 44, duration: 1.0, ease: "power3.out", delay: (order % 3) * 0.09, clearProps: "transform,opacity,visibility", scrollTrigger: { trigger: group || el, start: "top 84%", once: true } });
    }
    // The bar drifts and settles as the hero scrolls away; text in each beat slides slightly against the sculpture.
    G.to(".stagebox", { yPercent: -16, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 0.6 } });
    G.to(".hero h1", { yPercent: -10, opacity: 0.25, ease: "none", scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: 0.6 } });
    for (const c of document.querySelectorAll(".beat .copy")) G.fromTo(c, { y: 60 }, { y: -60, ease: "none", scrollTrigger: { trigger: c.closest(".beat"), start: "top bottom", end: "bottom top", scrub: 0.8 } });
    // The header tucks away on the way down and returns on the way up.
    const top = document.querySelector(".top");
    ST.create({ start: 200, end: "max", onUpdate: (self) => top.classList.toggle("away", self.direction === 1 && self.scroll() > 400) });
    addEventListener("load", () => ST.refresh());
  } else {
    const shown = new IntersectionObserver((list) => { for (const it of list) if (it.isIntersecting) { it.target.classList.add("in"); shown.unobserve(it.target); } }, { threshold: 0.14 });
    document.querySelectorAll(".reveal").forEach((el, i) => { if (el.closest(".deck, .cols")) el.style.setProperty("--d", (i % 3) * 0.09 + "s"); shown.observe(el); });
  }

  // ───────────────────────── 4. The waitlist ─────────────────────────
  const form = $("wl"), msg = $("msg"), send = $("send"), email = $("email");
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); msg.textContent = ""; email.classList.remove("bad");
    const data = Object.fromEntries(new FormData(form)); data.email = String(data.email || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(data.email)) { email.classList.add("bad"); msg.textContent = "That email address does not look right."; email.focus(); return; }
    send.disabled = true; const label = send.innerHTML; send.textContent = "Adding you…";
    try {
      const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      const d = await r.json().catch(() => ({}));
      if (!d.ok) throw new Error(d.message || "That did not go through. Try again in a minute.");
      form.hidden = true; form.style.display = "none"; $("done").hidden = false; $("done").scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
    } catch (err) {
      msg.textContent = err instanceof TypeError ? "Could not reach the server. Check your connection and try again." : err.message;
      send.disabled = false; send.innerHTML = label;
    }
  });
})();
