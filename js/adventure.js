/* ==========================================================================
   adventure.js — the "descent" engine.
     • renders content (Render) and grows plants (Flora)
     • sky colour, sun, mountains, light rays & forest parallax vs. scroll
     • HUD altimeter + clickable stations + field log narrator
     • screen boot-up reveals, eye tracking & blinking, butterflies
     • particle canvas: leaves, pollen, fireflies (they rush upward as you
       scroll down, which sells the feeling of climbing down)
   Tuning knobs live in CONFIG just below.
   ========================================================================== */

(function () {
  "use strict";

  const CONFIG = {
    robotHeightMeters: 120,          // altimeter reads this at the top, 0 at base camp
    // Sky gradient keyframes: p = scroll progress 0 → 1
    sky: [
      { p: 0.00, top: "#f2cf9c", bot: "#a9c8d7" },   // dawn above the clouds
      { p: 0.12, top: "#c9dccf", bot: "#9cc0a6" },   // breaking through the canopy
      { p: 0.38, top: "#7ea676", bot: "#456f50" },   // sunlit mid-forest
      { p: 0.68, top: "#2d4a36", bot: "#1a2e21" },   // understory
      { p: 1.00, top: "#121e15", bot: "#070d09" }    // forest floor at dusk
    ],
    particles: { desktop: 54, mobile: 26 },
    forestFadeIn: [0.05, 0.17],      // forest layers fade in between these p values
    raysPeak: 0.36,                  // where god-rays are strongest
    fieldLogTypeMs: 16
  };

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = () => innerWidth < 760;
  const root = document.documentElement;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(",")})`; };

  /* ======================= 0. BOOT ======================= */
  window.Render.renderAll();
  window.Flora.grow();

  /* ======================= 1. WORLD TEXTURES ======================= */
  function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

  function mountainsSVG() {
    const ridge = (y0, amp, col, seed) => {
      const r = rnd(seed); let d = `M0 600 L0 ${y0}`;
      for (let x = 0; x <= 1600; x += 40) d += ` L${x} ${(y0 - r() * amp - Math.sin(x / 210 + seed) * amp * 0.6).toFixed(0)}`;
      return `<path d="${d} L1600 600Z" fill="${col}"/>`;
    };
    const s = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 600' preserveAspectRatio='xMidYMax slice'>${ridge(300, 120, "#9fb6c2", 3)}${ridge(380, 90, "#7f9cab", 7)}${ridge(450, 70, "#5f8290", 11)}${ridge(520, 40, "#4b6d6e", 17)}</svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(s)}")`;
  }

  function forestSVG(kind) {
    const r = rnd({ far: 5, mid: 9, near: 13 }[kind]);
    const W = 1600, H = 1000;
    let o = "";
    const col = { far: "#4d6f58", mid: "#22382a", near: "#0b140d" }[kind];
    const zones = kind === "near" ? [[-60, 130], [1470, 1660]] : kind === "mid" ? [[-40, 300], [1300, 1640]] : [[0, 420], [1180, 1600]];
    const count = kind === "near" ? 6 : kind === "mid" ? 9 : 14;
    zones.forEach(([a, b]) => {
      for (let i = 0; i < count; i++) {
        const x = a + r() * (b - a), y = r() * H, s = kind === "near" ? 2.4 + r() : kind === "mid" ? 1.1 + r() * 0.8 : 0.6 + r() * 0.5;
        if (kind === "near") {
          // big leaf clusters
          for (let k = 0; k < 7; k++) {
            const ang = r() * 360, L = 60 * s;
            o += `<path d="M0 0 Q ${L / 2} ${-L / 4} ${L} 0 Q ${L / 2} ${L / 4} 0 0Z" fill="${col}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${ang.toFixed(0)})"/>`;
          }
        } else {
          // trunk + canopy blobs, wrapping vertically so tiles repeat seamlessly
          [y, y - H, y + H].forEach((yy) => {
            o += `<rect x="${(x - 7 * s).toFixed(0)}" y="${(yy - 40 * s).toFixed(0)}" width="${(14 * s).toFixed(0)}" height="${(380 * s).toFixed(0)}" fill="${col}"/>`;
            for (let k = 0; k < 5; k++) o += `<circle cx="${(x + (r() - 0.5) * 120 * s).toFixed(0)}" cy="${(yy + (r() - 0.5) * 90 * s).toFixed(0)}" r="${((40 + r() * 40) * s).toFixed(0)}" fill="${col}"/>`;
          });
        }
      }
    });
    const s = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='none'>${o}</svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(s)}")`;
  }

  const layers = [...document.querySelectorAll(".world .layer")];
  document.querySelector(".mountains").style.backgroundImage = mountainsSVG();
  layers.filter((l) => l.classList.contains("forest")).forEach((l) => {
    const kind = l.classList.contains("forest-far") ? "far" : l.classList.contains("forest-mid") ? "mid" : "near";
    l.style.backgroundImage = forestSVG(kind);
  });
  function sizeLayers() {
    const tileH = innerWidth * (1000 / 1600);
    layers.forEach((l) => { if (l.classList.contains("forest")) { l.style.height = `${innerHeight + tileH * 2}px`; l._tile = tileH; } });
  }

  /* ======================= 2. HUD / STATIONS ======================= */
  const stations = [...document.querySelectorAll("[data-station-id]")];
  const stopsEl = document.querySelector(".alt-stops");
  stopsEl.innerHTML = stations.map((s) => `<li data-for="${s.dataset.stationId}"><button type="button" aria-label="Go to ${s.dataset.station}"><span>${s.dataset.station}</span></button></li>`).join("");
  const stopItems = [...stopsEl.children];
  stopItems.forEach((li, i) => li.querySelector("button").addEventListener("click", () => {
    window.scrollTo({ top: stations[i].getBoundingClientRect().top + scrollY - 60, behavior: reduceMotion ? "auto" : "smooth" });
  }));
  // Public helpers (used by guide.js): jump to a station by index or id
  function goTo(target) {
    const i = typeof target === "number" ? target : stations.findIndex((s) => s.dataset.stationId === target);
    const st = stations[Math.max(0, Math.min(stations.length - 1, i))];
    if (!st) return;
    const top = i <= 0 ? 0 : st.getBoundingClientRect().top + scrollY - innerHeight * 0.3;   // lands just above the 45% station probe
    window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
  }
  window.Descent = { goTo, stationIds: stations.map((s) => s.dataset.stationId) };
  let stationTops = [];
  function measureStations() {
    const max = Math.max(1, root.scrollHeight - innerHeight);
    stationTops = stations.map((s) => s.getBoundingClientRect().top + scrollY);
    stopItems.forEach((li, i) => { li.style.top = `${clamp((stationTops[i] - innerHeight * 0.3) / max, 0, 1) * 100}%`; });
  }

  const altValue = document.querySelector(".alt-value");
  const altStation = document.querySelector(".alt-station");
  const climber = document.querySelector(".alt-climber");
  const hud = document.querySelector(".hud");
  const logBox = document.querySelector(".field-log");
  const logText = document.querySelector(".fl-text");
  let activeId = null, typeTimer = null, hideTimer = null;

  function setStation(id) {
    if (id === activeId) return;
    activeId = id;
    stopItems.forEach((li) => li.classList.toggle("is-active", li.dataset.for === id));
    const st = stations.find((s) => s.dataset.stationId === id);
    if (st) altStation.textContent = st.dataset.station.split("·")[0].trim();
    const index = stations.indexOf(st);
    document.dispatchEvent(new CustomEvent("station:change", { detail: { id, index, total: stations.length, label: st ? st.dataset.station : id } }));
    const msg = (window.SITE.fieldLog || {})[id];
    if (!msg) return;
    clearInterval(typeTimer); clearTimeout(hideTimer);
    logBox.classList.remove("is-hidden");
    if (reduceMotion) { logText.textContent = msg; return; }
    let i = 0;
    logText.innerHTML = '<span class="caret"></span>';
    typeTimer = setInterval(() => {
      i += 2;
      logText.innerHTML = msg.slice(0, i).replace(/[<>&]/g, "") + '<span class="caret"></span>';
      if (i >= msg.length) { clearInterval(typeTimer); if (isMobile()) hideTimer = setTimeout(() => logBox.classList.add("is-hidden"), 4500); }
    }, CONFIG.fieldLogTypeMs * 2);
  }

  /* ======================= 3. SCROLL → WORLD ======================= */
  let lastY = scrollY, ticking = false, scrollVel = 0;
  function sampleSky(p) {
    const k = CONFIG.sky;
    for (let i = 0; i < k.length - 1; i++) {
      if (p <= k[i + 1].p) { const t = (p - k[i].p) / (k[i + 1].p - k[i].p); return [mix(k[i].top, k[i + 1].top, t), mix(k[i].bot, k[i + 1].bot, t)]; }
    }
    return [k[k.length - 1].top, k[k.length - 1].bot];
  }
  function update() {
    ticking = false;
    const y = scrollY;
    const max = Math.max(1, root.scrollHeight - innerHeight);
    const p = clamp(y / max, 0, 1);
    scrollVel = y - lastY; lastY = y;

    const [top, bot] = sampleSky(p);
    root.style.setProperty("--sky-top", top);
    root.style.setProperty("--sky-bot", bot);
    root.style.setProperty("--sun-o", clamp(1 - p / 0.2, 0, 1).toFixed(3));
    root.style.setProperty("--mountain-o", clamp(1 - (p - 0.04) / 0.16, 0, 1).toFixed(3));
    const [f0, f1] = CONFIG.forestFadeIn;
    root.style.setProperty("--forest-o", clamp((p - f0) / (f1 - f0), 0, 1).toFixed(3));
    root.style.setProperty("--rays-o", clamp(1 - Math.abs(p - CONFIG.raysPeak) / 0.22, 0, 1).toFixed(3));
    hud.classList.toggle("hud--dark", p < 0.1);

    layers.forEach((l) => {
      const rate = +l.dataset.rate;
      if (l._tile) l.style.transform = `translate3d(0, ${-((y * rate) % l._tile)}px, 0)`;
      else l.style.transform = `translate3d(0, ${-(y * Math.abs(rate) * 2)}px, 0)`;
    });

    altValue.textContent = (CONFIG.robotHeightMeters * (1 - p)).toFixed(1);
    climber.style.top = `${p * 100}%`;

    let cur = stations[0].dataset.stationId;
    const probe = y + innerHeight * 0.45;
    stationTops.forEach((t, i) => { if (t <= probe) cur = stations[i].dataset.stationId; });
    setStation(cur);
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", () => { sizeLayers(); measureStations(); resizeCanvas(); update(); });

  /* ======================= 4. SCREEN BOOT-UP ======================= */
  function fillBars(scope) {
    scope.querySelectorAll(".fill[data-w]").forEach((f) => (f.style.width = f.dataset.w + "%"));
    scope.querySelectorAll(".year-chart i[data-h]").forEach((b) => (b.style.height = b.dataset.h + "%"));
  }
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("is-on");
    setTimeout(() => fillBars(e.target), 350);
    io.unobserve(e.target);
  }), { threshold: 0, rootMargin: "0px 0px -18% 0px" });
  document.querySelectorAll(".screen").forEach((s) => io.observe(s));
  document.addEventListener("layout:changed", () => requestAnimationFrame(() => { measureStations(); update(); }));
  document.addEventListener("repos:updated", () => {
    requestAnimationFrame(() => { document.querySelectorAll(".screen.is-on").forEach(fillBars); measureStations(); });
  });

  // occasional flicker, like an old CRT losing voltage
  if (!reduceMotion) setInterval(() => {
    const on = [...document.querySelectorAll(".screen.is-on")];
    const s = on[Math.floor(Math.random() * on.length)];
    if (!s) return;
    s.animate([{ filter: "brightness(1)" }, { filter: "brightness(.55)" }, { filter: "brightness(1.25)" }, { filter: "brightness(1)" }], { duration: 260 });
  }, 3800);

  /* ======================= 5. EYES ======================= */
  const pupils = [...document.querySelectorAll(".pupil")];
  const eyes = [...document.querySelectorAll(".eye")];
  let lastPointer = 0;
  function look(x, y) {
    pupils.forEach((p) => {
      const r = p.parentElement.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1, m = Math.min(r.width * 0.2, d / 12);
      p.style.setProperty("--ex", `${(dx / d) * m}px`);
      p.style.setProperty("--ey", `${(dy / d) * m}px`);
    });
  }
  addEventListener("pointermove", (e) => { lastPointer = performance.now(); look(e.clientX, e.clientY); }, { passive: true });
  if (!reduceMotion) {
    setInterval(() => {   // idle wander
      if (performance.now() - lastPointer < 3000) return;
      look(Math.random() * innerWidth, Math.random() * innerHeight * 0.8);
    }, 1800);
    (function blink() {
      setTimeout(() => { eyes.forEach((e) => e.classList.add("blink")); setTimeout(() => eyes.forEach((e) => e.classList.remove("blink")), 140); blink(); }, 2600 + Math.random() * 4200);
    })();
  }

  /* ======================= 6. BUTTERFLIES ======================= */
  const flies = [...document.querySelectorAll('.flora[data-kind="butterfly"]')].map((el, i) => ({ el, seed: i * 1.7 + 0.3, vis: false }));
  const flyIO = new IntersectionObserver((es) => es.forEach((e) => { const f = flies.find((x) => x.el === e.target); if (f) f.vis = e.isIntersecting; }), { rootMargin: "100px" });
  flies.forEach((f) => flyIO.observe(f.el));

  /* ======================= 7. PARTICLES ======================= */
  const cv = document.querySelector(".particles");
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  function resizeCanvas() {
    DPR = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  const parts = [];
  const LEAF_COLS = ["#6a9a3a", "#86b548", "#a7cd5f", "#c9a54a", "#c7783a"];
  function spawn(p, anywhere) {
    const r = Math.random();
    let type = "pollen";
    if (p > 0.6 && r < 0.55) type = "firefly";
    else if (p > 0.05 && p < 0.85 && r < 0.5) type = "leaf";
    return {
      type,
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : (type === "leaf" ? -20 : H + 10),
      vx: (Math.random() - 0.5) * 0.4,
      vy: type === "leaf" ? 0.4 + Math.random() * 0.6 : -(0.1 + Math.random() * 0.25),
      s: type === "leaf" ? 5 + Math.random() * 6 : type === "firefly" ? 1.6 + Math.random() * 1.6 : 0.8 + Math.random() * 1.4,
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.05,
      ph: Math.random() * 6.28,
      col: LEAF_COLS[Math.floor(Math.random() * LEAF_COLS.length)]
    };
  }
  let t0 = performance.now();
  function frame(now) {
    const dt = Math.min(50, now - t0) / 16.67; t0 = now;
    const max = Math.max(1, root.scrollHeight - innerHeight);
    const p = clamp(scrollY / max, 0, 1);
    const target = reduceMotion ? 0 : (isMobile() ? CONFIG.particles.mobile : CONFIG.particles.desktop);
    while (parts.length < target) parts.push(spawn(p, true));
    if (parts.length > target) parts.length = target;

    ctx.clearRect(0, 0, W, H);
    const lift = scrollVel * 0.35;           // particles rush up as you descend
    scrollVel *= 0.9;
    for (let i = 0; i < parts.length; i++) {
      const q = parts[i];
      q.ph += 0.03 * dt;
      q.x += (q.vx + Math.sin(q.ph) * (q.type === "leaf" ? 0.8 : 0.25)) * dt;
      q.y += q.vy * dt - lift;
      q.rot += q.vr * dt;
      if (q.y < -40 || q.y > H + 40 || q.x < -40 || q.x > W + 40) { parts[i] = spawn(p, false); if (lift > 0.5) parts[i].y = H + 20; continue; }
      if (q.type === "leaf") {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.scale(1, Math.abs(Math.sin(q.ph)) * 0.7 + 0.3);
        ctx.fillStyle = q.col; ctx.beginPath();
        ctx.moveTo(-q.s, 0); ctx.quadraticCurveTo(0, -q.s * 0.6, q.s, 0); ctx.quadraticCurveTo(0, q.s * 0.6, -q.s, 0); ctx.fill();
        ctx.restore();
      } else if (q.type === "firefly") {
        const a = 0.35 + 0.65 * Math.abs(Math.sin(q.ph * 1.6));
        const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.s * 7);
        g.addColorStop(0, `rgba(230,255,140,${a})`); g.addColorStop(1, "rgba(230,255,140,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, q.s * 7, 0, 6.28); ctx.fill();
      } else {
        ctx.fillStyle = p < 0.15 ? "rgba(255,255,255,.7)" : "rgba(255,246,200,.55)";
        ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, 6.28); ctx.fill();
      }
    }

    if (!reduceMotion) flies.forEach((f) => {
      if (!f.vis) return;
      const t = now / 1000 + f.seed * 10;
      const x = Math.sin(t * 0.7) * 60 + Math.sin(t * 1.9) * 18;
      const y = Math.cos(t * 0.9) * 34 + Math.sin(t * 2.3) * 10;
      const dx = Math.cos(t * 0.7) * 42 + Math.cos(t * 1.9) * 34;
      f.el.style.transform = `translate(${x}px, ${y}px) rotate(${clamp(dx, -40, 40) * 0.5}deg)`;
    });
    requestAnimationFrame(frame);
  }

  /* ======================= GO ======================= */
  sizeLayers(); resizeCanvas(); measureStations(); update();
  requestAnimationFrame(frame);
  // fonts and late layout shift station positions: re-measure a few times
  if (document.fonts) document.fonts.ready.then(() => { measureStations(); update(); });
  addEventListener("load", () => { measureStations(); update(); });
})();
