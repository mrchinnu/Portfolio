/* ==========================================================================
   flora.js — procedural plants & animals (pure SVG, no image files).

   HOW IT WORKS
   Any element like:
       <div class="flora" data-kind="vine" data-len="240" data-seed="7"
            style="left:10%; top:0; width:50px"></div>
   gets an SVG drawn into it when the page loads.

   Kinds (see README → "Flora & fauna"):
     plants : moss, vine, fern, tree, roots, flowers, mushrooms, grass, hand
     animals: owl, deer, nest, snail, rabbit, frog, butterfly, birds
   Common attributes: data-seed (any number → a different but repeatable
   shape), data-flip="1" (mirror horizontally), data-scale.
   ========================================================================== */

(function () {
  "use strict";

  /* ---- tiny seeded RNG so the same seed always draws the same plant ---- */
  function rng(seed) {
    let a = (seed >>> 0) || 1;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const between = (r, a, b) => a + r() * (b - a);
  let uid = 0;
  const id = (p) => `${p}${++uid}`;

  const LEAF = ["#4f7a2e", "#6a9a3a", "#86b548", "#a7cd5f", "#3b5f25"];
  const MOSS = ["#3e612a", "#5b8536", "#77a043", "#94bd52", "#b3cf63"];
  const PETAL = ["#f6d04d", "#f39ab4", "#fff1dc", "#b8a0f2", "#ff9a62", "#ffffff"];

  const svg = (vb, inner, extra = "") =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${extra}>${inner}</svg>`;

  const leafPath = (x, y, len, w, ang, fill) =>
    `<path d="M0 0 Q ${len * 0.5} ${-w} ${len} 0 Q ${len * 0.5} ${w} 0 0Z" fill="${fill}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"/>`;

  /* =============================== PLANTS ================================ */

  // Moss: a lumpy cushion that sits on top edges. Mount needs width + height.
  function moss(el) {
    const r = rng(+el.dataset.seed || 1);
    const W = 400, H = 60;
    let out = "";
    for (let layer = 0; layer < 3; layer++) {
      let d = `M0 ${H}`;
      let x = 0;
      const base = 18 + layer * 9;
      d += ` L0 ${base + between(r, 0, 8)}`;
      while (x < W) {
        const step = between(r, 16, 38);
        const nx = Math.min(W, x + step);
        const peak = base - between(r, 4, 16 - layer * 3);
        d += ` Q ${(x + nx) / 2} ${peak} ${nx} ${base + between(r, -2, 6)}`;
        x = nx;
      }
      // underside with drips
      d += ` L${W} ${H * 0.72}`;
      x = W;
      while (x > 0) {
        const step = between(r, 20, 46);
        const nx = Math.max(0, x - step);
        const drip = r() < 0.25 ? H : H * between(r, 0.62, 0.82);
        d += ` Q ${(x + nx) / 2} ${drip} ${nx} ${H * between(r, 0.6, 0.75)}`;
        x = nx;
      }
      d += "Z";
      out += `<path d="${d}" fill="${MOSS[layer + 1]}" opacity="${layer === 0 ? 1 : 0.95}"/>`;
    }
    for (let i = 0; i < 40; i++) {
      out += `<circle cx="${between(r, 4, W - 4).toFixed(1)}" cy="${between(r, 14, 34).toFixed(1)}" r="${between(r, 1, 3).toFixed(1)}" fill="${pick(r, ["#c9e07a", "#d8ea95", "#9cc456"])}"/>`;
    }
    return svg(`0 0 ${W} ${H}`, out, 'preserveAspectRatio="none"');
  }

  // Vine: hangs downward from its mount point. data-len = length in viewBox units.
  function vine(el) {
    const r = rng(+el.dataset.seed || 2);
    const len = +el.dataset.len || 200;
    const W = 60;
    const phase = r() * 6;
    let d = `M30 0`;
    const pts = [];
    for (let y = 0; y <= len; y += 8) {
      const x = 30 + Math.sin(y / 34 + phase) * 9 * Math.min(1, y / 60);
      pts.push([x, y]);
      d += ` L${x.toFixed(1)} ${y}`;
    }
    let leaves = "";
    pts.forEach(([x, y], i) => {
      if (i % 3 !== 1) return;
      const side = (i / 3) % 2 < 1 ? 1 : -1;
      const size = between(r, 9, 15) * (1 - (y / len) * 0.4);
      leaves += leafPath(x, y, size, size * 0.45, side > 0 ? between(r, 15, 60) : between(r, 120, 165), pick(r, LEAF));
    });
    const tip = pts[pts.length - 1];
    if (r() < 0.6) leaves += flowerAt(tip[0], tip[1] + 4, 4, pick(r, PETAL), r);
    return svg(`0 0 ${W} ${len + 12}`, `<path d="${d}" stroke="#3b5a24" stroke-width="2.4" fill="none" stroke-linecap="round"/>${leaves}`);
  }

  function flowerAt(cx, cy, rad, color, r) {
    let o = "";
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2 + r() * 0.3;
      o += `<ellipse cx="${(cx + Math.cos(a) * rad).toFixed(1)}" cy="${(cy + Math.sin(a) * rad).toFixed(1)}" rx="${rad * 0.75}" ry="${rad * 0.5}" transform="rotate(${(a * 57.3).toFixed(0)} ${(cx + Math.cos(a) * rad).toFixed(1)} ${(cy + Math.sin(a) * rad).toFixed(1)})" fill="${color}"/>`;
    }
    return o + `<circle cx="${cx}" cy="${cy}" r="${rad * 0.45}" fill="#e2902a"/>`;
  }

  // Fern: fronds radiating from a base at the bottom centre.
  function fern(el) {
    const r = rng(+el.dataset.seed || 3);
    let out = "";
    const fronds = 7;
    for (let f = 0; f < fronds; f++) {
      const ang = -75 + (150 / (fronds - 1)) * f + between(r, -6, 6);
      const L = between(r, 62, 92) * (1 - Math.abs(ang) / 260);
      const rad = (ang - 90) * Math.PI / 180;
      const ex = 60 + Math.cos(rad) * L, ey = 100 + Math.sin(rad) * L;
      const cx = 60 + Math.cos(rad) * L * 0.5 + (ang > 0 ? 10 : -10), cy = 100 + Math.sin(rad) * L * 0.5 - 8;
      const col = pick(r, LEAF);
      out += `<path d="M60 100 Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" stroke="${col}" stroke-width="1.6" fill="none"/>`;
      for (let t = 0.12; t < 0.98; t += 0.075) {
        const x = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * cx + t * t * ex;
        const y = (1 - t) * (1 - t) * 100 + 2 * (1 - t) * t * cy + t * t * ey;
        const dx = 2 * (1 - t) * (cx - 60) + 2 * t * (ex - cx);
        const dy = 2 * (1 - t) * (cy - 100) + 2 * t * (ey - cy);
        const a = Math.atan2(dy, dx) * 57.3;
        const s = 11 * (1 - t * 0.75);
        out += leafPath(x, y, s, s * 0.32, a - 65, col) + leafPath(x, y, s, s * 0.32, a + 65, col);
      }
    }
    return svg("0 0 120 100", out);
  }

  // Tree growing out of the robot's head. Canopy sways (.canopy in CSS).
  function tree(el) {
    const r = rng(+el.dataset.seed || 4);
    const g = id("bark");
    let trunk = `<defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#2b1a10"/><stop offset=".45" stop-color="#6b4528"/><stop offset="1" stop-color="#24150c"/></linearGradient></defs>`;
    trunk += `<path d="M196 400 C 200 330 186 280 204 220 C 210 196 206 180 214 160 L 230 160 C 232 190 238 210 236 240 C 232 290 246 340 250 400 Z" fill="url(#${g})"/>`;
    trunk += `<path d="M212 230 C 180 210 150 200 118 168" stroke="#4a2f1b" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    trunk += `<path d="M232 210 C 262 190 292 182 322 150" stroke="#4a2f1b" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    trunk += `<path d="M222 180 C 224 150 214 120 220 90" stroke="#4a2f1b" stroke-width="9" fill="none" stroke-linecap="round"/>`;
    // roots spreading over the skull
    trunk += `<path d="M198 392 C 160 396 120 396 70 404 M250 392 C 290 394 330 398 380 404 M206 396 C 186 402 170 404 150 410 M244 396 C 268 402 286 404 304 410" stroke="#3b2414" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    let canopy = "";
    const blobs = [];
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 1;
      blobs.push([220 + Math.cos(a) * d * 160, 130 + Math.sin(a) * d * 90, between(r, 34, 62)]);
    }
    blobs.sort((p, q) => q[1] - p[1]);
    const tones = ["#2f4d22", "#3e6329", "#557d33", "#6f9a3d", "#8db84c"];
    for (let layer = 0; layer < 3; layer++) {
      blobs.forEach(([x, y, s], i) => {
        if (i % 3 !== layer) return;
        canopy += `<circle cx="${(x + layer * -6).toFixed(1)}" cy="${(y - layer * 10).toFixed(1)}" r="${(s * (1 - layer * 0.18)).toFixed(1)}" fill="${tones[layer + (i % 2)]}"/>`;
      });
    }
    for (let i = 0; i < 26; i++) {
      canopy += `<circle cx="${between(r, 90, 330).toFixed(1)}" cy="${between(r, 50, 190).toFixed(1)}" r="${between(r, 6, 16).toFixed(1)}" fill="${pick(r, ["#a3cc5c", "#b9db6f", "#8db84c"])}" opacity=".8"/>`;
    }
    for (let i = 0; i < 6; i++) canopy += flowerAt(between(r, 110, 330), between(r, 70, 200), 4, pick(r, ["#ffd3e0", "#fff5e6", "#ffcf6a"]), r);
    return svg("0 0 440 412", `${trunk}<g class="canopy">${canopy}</g>`);
  }

  function roots(el) {
    const r = rng(+el.dataset.seed || 5);
    const len = +el.dataset.len || 160;
    let out = "";
    for (let i = 0; i < 4; i++) {
      const x0 = 20 + i * 16 + between(r, -4, 4);
      const L = len * between(r, 0.5, 1);
      out += `<path d="M${x0} 0 C ${x0 + between(r, -20, 20)} ${L * 0.3}, ${x0 + between(r, -24, 24)} ${L * 0.7}, ${x0 + between(r, -10, 10)} ${L}" stroke="#3b2414" stroke-width="${(5 - i * 0.8).toFixed(1)}" fill="none" stroke-linecap="round"/>`;
    }
    return svg(`0 0 90 ${len}`, out);
  }

  function flowers(el) {
    const r = rng(+el.dataset.seed || 6);
    const n = +el.dataset.count || 5;
    let out = "";
    for (let i = 0; i < n; i++) {
      const x = 10 + (100 / Math.max(1, n - 1)) * i + between(r, -5, 5);
      const h = between(r, 16, 38);
      out += `<path d="M${x.toFixed(1)} 50 Q ${(x + between(r, -6, 6)).toFixed(1)} ${50 - h / 2} ${x.toFixed(1)} ${50 - h}" stroke="#4f7a2e" stroke-width="1.6" fill="none"/>`;
      out += leafPath(x, 50 - h * 0.35, 8, 3, between(r, -30, -10), "#6a9a3a");
      out += flowerAt(x, 50 - h, between(r, 3.5, 5.5), pick(r, PETAL), r);
    }
    return svg("0 0 120 52", out);
  }

  function mushrooms(el) {
    const r = rng(+el.dataset.seed || 7);
    const n = +el.dataset.count || 4;
    let out = "";
    for (let i = 0; i < n; i++) {
      const x = 12 + (96 / Math.max(1, n - 1)) * i + between(r, -4, 4);
      const h = between(r, 14, 34), w = between(r, 14, 26);
      const cap = pick(r, ["#c2412d", "#d9622b", "#9c5a33", "#e0a04a"]);
      out += `<path d="M${x - 3} 60 Q ${x - 2} ${60 - h / 2} ${x - 2.5} ${60 - h} L ${x + 2.5} ${60 - h} Q ${x + 2} ${60 - h / 2} ${x + 3} 60Z" fill="#efe1c4"/>`;
      out += `<path d="M${x - w / 2} ${60 - h} Q ${x} ${60 - h - w * 0.8} ${x + w / 2} ${60 - h} Z" fill="${cap}"/>`;
      if (cap === "#c2412d" || r() < 0.4) for (let s = 0; s < 3; s++) out += `<circle cx="${(x + between(r, -w / 3, w / 3)).toFixed(1)}" cy="${(60 - h - between(r, 2, w * 0.3)).toFixed(1)}" r="1.4" fill="#fff6e6"/>`;
    }
    return svg("0 0 120 62", out);
  }

  function grass(el) {
    const r = rng(+el.dataset.seed || 8);
    let out = "";
    for (let i = 0; i < 220; i++) {
      const x = between(r, 0, 400), h = between(r, 10, 38), lean = between(r, -8, 8);
      out += `<path d="M${(x - 1.4).toFixed(1)} 40 Q ${(x + lean / 2).toFixed(1)} ${40 - h / 2} ${(x + lean).toFixed(1)} ${(40 - h).toFixed(1)} Q ${(x + lean / 2 + 1).toFixed(1)} ${40 - h / 2} ${(x + 1.4).toFixed(1)} 40Z" fill="${pick(r, LEAF)}"/>`;
    }
    return svg("0 0 400 40", out, 'preserveAspectRatio="none" style="height:40px;width:100%"');
  }

  // Robot hand (rusty palm + curled fingers) with moss and a sprouting plant.
  function hand(el) {
    const g = id("rh");
    const defs = `<defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#3a1a0b"/><stop offset=".4" stop-color="#a9552a"/><stop offset=".6" stop-color="#7d3c1d"/><stop offset="1" stop-color="#2e140a"/></linearGradient></defs>`;
    let o = `<rect x="50" y="4" width="100" height="78" rx="26" fill="url(#${g})"/>`;
    const fingers = [[56, 120], [80, 138], [104, 136], [128, 116]];
    fingers.forEach(([x, h], i) => {
      o += `<rect x="${x}" y="64" width="20" height="${h - 60}" rx="10" fill="url(#${g})"/>`;
      o += `<rect x="${x}" y="${64 + (h - 60) * 0.48}" width="20" height="5" fill="#1d0c05" opacity=".6"/>`;
      o += `<circle cx="${x + 10}" cy="68" r="7" fill="#5a2812" stroke="#2a1006" stroke-width="2"/>`;
    });
    o += `<rect x="138" y="20" width="22" height="64" rx="11" transform="rotate(-24 149 52)" fill="url(#${g})"/>`;
    o += `<path d="M52 20 Q 74 6 96 16 Q 120 4 148 18 L 148 30 Q 120 22 98 28 Q 74 20 52 32Z" fill="#6f9a3d"/>`;
    o += `<g transform="translate(90 152)">${fernMini()}</g>`;
    const flip = el.dataset.flip ? 'style="transform:scaleX(-1)"' : "";
    return svg("0 0 200 190", defs + o, flip);
  }
  function fernMini() {
    let o = "";
    for (let i = 0; i < 5; i++) {
      const a = -60 + i * 30;
      o += `<path d="M10 30 Q ${10 + a / 3} 14 ${10 + a / 2} ${-4 + Math.abs(a) / 6}" stroke="#77a043" stroke-width="2" fill="none"/>`;
    }
    return o;
  }

  /* =============================== ANIMALS =============================== */

  function owl() {
    return svg("0 0 60 74", `
      <path d="M14 6 L20 18 L40 18 L46 6 L44 22 Q 56 34 52 52 Q 48 72 30 72 Q 12 72 8 52 Q 4 34 16 22Z" fill="#6b4a2e"/>
      <path d="M18 40 Q 30 34 42 40 Q 44 62 30 66 Q 16 62 18 40Z" fill="#c9a476"/>
      <path d="M22 46 l3 3 M30 44 l3 3 M37 47 l3 3 M24 54 l3 3 M33 53 l3 3" stroke="#8a6440" stroke-width="1.4"/>
      <g class="owl-eye"><circle cx="21" cy="29" r="8" fill="#f8d24a"/><circle cx="21" cy="29" r="3.6" fill="#1a0f06"/></g>
      <g class="owl-eye"><circle cx="39" cy="29" r="8" fill="#f8d24a"/><circle cx="39" cy="29" r="3.6" fill="#1a0f06"/></g>
      <path d="M27 35 L33 35 L30 41Z" fill="#e2902a"/>
      <path d="M22 72 l-3 3 M26 72 l0 3 M34 72 l0 3 M38 72 l3 3" stroke="#e2902a" stroke-width="2"/>`);
  }

  function deer(el) {
    const flip = el.dataset.flip ? 'style="transform:scaleX(-1)"' : "";
    return svg("0 0 120 112", `
      <g fill="#2b2118">
        <path d="M24 56 Q 28 41 54 43 L 80 43 Q 91 41 95 31 L 98 19 Q 100 12 106 13 L 112 16 Q 115 19 110 22 L 104 23 Q 102 35 98 47 Q 95 59 87 63 L 40 65 Q 27 65 24 56Z"/>
        <rect x="31" y="60" width="4.2" height="44" rx="2"/><rect x="41" y="61" width="4.2" height="43" rx="2"/>
        <rect x="78" y="60" width="4.2" height="44" rx="2"/><rect x="87" y="58" width="4.2" height="46" rx="2"/>
        <path d="M24 53 q-7 -3 -5 4 q3 2 6 -1z"/>
        <path d="M100 15 l-7 -6 l3 10z"/>
      </g>
      <path d="M104 13 q-1 -10 -8 -15 M100 5 l-6 -2 M107 12 q5 -9 3 -16 M108 4 l6 -3" stroke="#2b2118" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M50 46 q8 -2 14 1" stroke="#5a4634" stroke-width="1" fill="none" opacity=".7"/>`, flip);
  }

  function nest() {
    return svg("0 0 70 42", `
      <path d="M8 26 Q 35 14 62 26" stroke="#5a3a1e" stroke-width="3" fill="none"/>
      <circle cx="40" cy="15" r="8" fill="#6d8fb5"/><circle cx="43" cy="13" r="1.6" fill="#111"/><path d="M48 15 l6 -1 l-6 3z" fill="#e2902a"/>
      <circle cx="28" cy="20" r="4.5" fill="#cfe3f2"/>
      <path d="M4 26 Q 35 50 66 26 Q 64 36 35 40 Q 6 36 4 26Z" fill="#7a5530"/>
      <path d="M8 29 Q 35 40 62 29 M10 33 Q 35 44 60 33 M14 27 l10 9 M30 28 l-6 10 M44 28 l8 9 M56 28 l-8 9" stroke="#4a2f17" stroke-width="1.4" fill="none"/>`);
  }

  function snail(el) {
    const flip = el.dataset.flip ? 'style="transform:scaleX(-1)"' : "";
    return svg("0 0 60 34", `
      <path d="M4 30 Q 18 24 44 26 Q 54 26 56 18 L 58 10 M52 12 L 50 4" stroke="#b5a07a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M4 31 Q 30 25 56 22 Q 56 31 44 32 Z" fill="#c9b48c"/>
      <circle cx="26" cy="18" r="12" fill="#a4632e"/>
      <path d="M26 18 m-8 0 a8 8 0 1 1 8 8 a5 5 0 1 1 -4 -5 a2.5 2.5 0 1 1 2 2" stroke="#f0c48a" stroke-width="1.8" fill="none"/>`, flip);
  }

  function rabbit() {
    return svg("0 0 70 64", `
      <g fill="#8a7462">
        <ellipse cx="30" cy="44" rx="20" ry="16"/>
        <circle cx="50" cy="32" r="10"/>
        <g class="rabbit-ear"><ellipse cx="47" cy="12" rx="3.6" ry="13" transform="rotate(-10 47 12)"/></g>
        <g class="rabbit-ear"><ellipse cx="54" cy="13" rx="3.4" ry="12" transform="rotate(12 54 13)"/></g>
        <ellipse cx="44" cy="58" rx="9" ry="4"/>
      </g>
      <circle cx="12" cy="42" r="5" fill="#efe6da"/>
      <circle cx="53" cy="30" r="1.8" fill="#1a1008"/>
      <circle cx="59" cy="34" r="1.3" fill="#d48a8a"/>`);
  }

  function frog() {
    return svg("0 0 56 44", `
      <ellipse cx="28" cy="30" rx="20" ry="12" fill="#5f9a3a"/>
      <circle cx="18" cy="16" r="7" fill="#5f9a3a"/><circle cx="38" cy="16" r="7" fill="#5f9a3a"/>
      <circle cx="18" cy="15" r="4" fill="#f2e7a0"/><circle cx="38" cy="15" r="4" fill="#f2e7a0"/>
      <rect x="16.5" y="13" width="3" height="4" rx="1.4" fill="#111"/><rect x="36.5" y="13" width="3" height="4" rx="1.4" fill="#111"/>
      <path d="M16 28 Q 28 34 40 28" stroke="#2f5420" stroke-width="1.6" fill="none"/>
      <ellipse class="frog-throat" cx="28" cy="33" rx="7" ry="3.5" fill="#c9df8a"/>
      <path d="M8 38 q-6 4 -2 6 h10 M48 38 q6 4 2 6 h-10" fill="#4e8530"/>`);
  }

  function butterfly(el) {
    const c = el.dataset.color || "#ffb347";
    return svg("0 0 34 28", `
      <g class="wing wing-l"><path d="M17 14 Q 4 0 2 8 Q 0 16 10 16 Q 2 22 8 26 Q 14 26 17 16Z" fill="${c}"/><circle cx="8" cy="9" r="2" fill="#2b1a10" opacity=".55"/></g>
      <g class="wing wing-r"><path d="M17 14 Q 30 0 32 8 Q 34 16 24 16 Q 32 22 26 26 Q 20 26 17 16Z" fill="${c}"/><circle cx="26" cy="9" r="2" fill="#2b1a10" opacity=".55"/></g>
      <rect x="16" y="9" width="2" height="12" rx="1" fill="#2b1a10"/>
      <path d="M17 9 q-2 -5 -5 -6 M17 9 q2 -5 5 -6" stroke="#2b1a10" stroke-width=".8" fill="none"/>`);
  }

  function birds(el) {
    const r = rng(+el.dataset.seed || 9);
    const n = +el.dataset.count || 4;
    let out = "";
    for (let i = 0; i < n; i++) {
      const top = between(r, 0, 120), dur = between(r, 26, 44), delay = -between(r, 0, dur);
      const sc = between(r, 0.6, 1.1);
      out += `<div class="bird" style="top:${top.toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s;transform-origin:left;scale:${sc.toFixed(2)}">
        <svg viewBox="0 0 34 14"><path class="bw" d="M1 10 Q 9 1 17 10" stroke="#3a2416" stroke-width="2.2" fill="none" stroke-linecap="round"/><path class="bw" d="M17 10 Q 25 1 33 10" stroke="#3a2416" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg></div>`;
    }
    return out;
  }

  const KINDS = { moss, vine, fern, tree, roots, flowers, mushrooms, grass, hand, owl, deer, nest, snail, rabbit, frog, butterfly, birds };

  function grow(root = document) {
    root.querySelectorAll(".flora[data-kind]").forEach((el) => {
      const fn = KINDS[el.dataset.kind];
      if (!fn) { console.warn("[flora] unknown kind:", el.dataset.kind); return; }
      el.innerHTML = fn(el);
      el.setAttribute("aria-hidden", "true");
      if (el.dataset.flip && !["deer", "snail", "hand"].includes(el.dataset.kind)) el.firstElementChild.style.transform = "scaleX(-1)";
      if (el.dataset.scale) el.style.transform = `scale(${el.dataset.scale})`;
    });
  }

  window.Flora = { grow, kinds: Object.keys(KINDS) };
})();
