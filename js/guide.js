/* ==========================================================================
   guide.js — "Ganesh", the brand-new tour-guide robot.

   WHAT HE DOES
   • Flies a route around the giant: each station has an anchor (a body
     part) in ROUTE below. As you scroll deeper he follows that anchor,
     with spring physics, tilting into turns and firing his thruster
     harder when he climbs.
   • Explains each station (text in SITE.guide.stops), points at it and
     scans it with an eye-beam.
   • Reacts: click = quip + spin, double-click = barrel roll, drag him
     anywhere (he flies back), hover = heart eyes, cursor nearby = wave,
     idle for a while = falls asleep.
   • Asks visitors if they want to connect, then takes a message and
     emails it to you (Web3Forms if SITE.mail.web3formsKey is set,
     otherwise it opens the visitor's own email app via mailto:).

   On phones (< 760px) he docks at the bottom instead of flying around.
   Load order: after data.js, before adventure.js.
   ========================================================================== */

(function () {
  "use strict";
  const S = window.SITE;
  const G = S.guide;
  if (!G) return;
  const C = G.connect || {};
  const R = G.reactions || {};
  const M = S.mail || {};

    /* ---------- the flight route ----------
     at:   the body part he flies BESIDE at each station
     side: which side of it he prefers ("left" or "right")
     dy:   move him up (negative) or down (positive) in px                 */
  const ROUTE = {
    head:   { at: ".skull",  side: "right", dy: -20 },
    neck:   { at: ".collar", side: "left",  dy: -100 },
    chest:  { at: ".torso",  side: "right", dy: 0 },
    core:   { at: ".torso",  side: "left",  dy: 0 },
    belt:   { at: ".belt",   side: "right", dy: 0 },
    hips:   { at: ".hips",   side: "left",  dy: 0 },
    thighs: { at: ".legs",   side: "right", dy: 0 },
    knees:  { at: ".legs",   side: "left",  dy: 0 },
    shins:  { at: ".legs",   side: "right", dy: 0 },
    base:   { at: ".camp",   side: "left",  dy: -60 }
  };
  const PHYS = { k: 0.045, damping: 0.82, maxSpeed: 38 };   // spring feel
  const BW = 112, BH = 136;                                  // robot box size (px)
  const BUBBLE_W = 300;
  const HUD_SAFE_X = 190;                                    // keep clear of the altimeter

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (arr) => (Array.isArray(arr) ? arr[Math.floor(Math.random() * arr.length)] : arr);
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  /* ======================= ROBOT SVG ======================= */
  const ROBOT_SVG = `
  <svg class="gr" viewBox="0 0 140 170" aria-hidden="true">
    <defs>
      <linearGradient id="grShell" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e3eef1"/><stop offset="1" stop-color="#b9ccd3"/>
      </linearGradient>
      <linearGradient id="grTeal" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4fe0cc"/><stop offset="1" stop-color="#1b9a8a"/>
      </linearGradient>
      <radialGradient id="grFlame" cx=".5" cy=".2" r=".8">
        <stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#7ff3ff"/><stop offset="1" stop-color="rgba(60,200,255,0)"/>
      </radialGradient>
    </defs>
    <ellipse class="gr-shadow" cx="70" cy="166" rx="30" ry="4" fill="rgba(0,0,0,.22)"/>
    <g class="gr-body">
      <path d="M58 128 L82 128 L77 140 L63 140Z" fill="#8fa6ae"/>
      <g class="gr-flame-wrap"><ellipse class="gr-flame" cx="70" cy="150" rx="8" ry="14" fill="url(#grFlame)"/></g>

      <g class="gr-arm gr-arm-l">
        <rect x="18" y="92" width="26" height="11" rx="5.5" fill="url(#grShell)" stroke="#9db3bb" stroke-width="1"/>
        <circle cx="16" cy="97.5" r="7" fill="url(#grTeal)"/>
      </g>
      <g class="gr-arm gr-arm-r">
        <rect x="96" y="92" width="26" height="11" rx="5.5" fill="url(#grShell)" stroke="#9db3bb" stroke-width="1"/>
        <circle cx="124" cy="97.5" r="7" fill="url(#grTeal)"/>
      </g>

      <rect x="40" y="82" width="60" height="50" rx="22" fill="url(#grShell)" stroke="#9db3bb" stroke-width="1.2"/>
      <rect x="52" y="94" width="36" height="20" rx="6" fill="#0e1d26"/>
      <text x="70" y="107.5" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="7.5" font-weight="600" fill="#5ff2e6" letter-spacing=".5">GM-02</text>
      <circle class="gr-led" cx="70" cy="122" r="3" fill="#ffb44a"/>

      <!-- envelope he carries when delivering a message -->
      <g class="gr-mail">
        <rect x="50" y="104" width="40" height="27" rx="3" fill="#fffdf6" stroke="#c9a46a" stroke-width="1.5"/>
        <path d="M50 106 L70 120 L90 106" fill="none" stroke="#c9a46a" stroke-width="1.5"/>
        <circle cx="70" cy="122" r="3.2" fill="#e2552f"/>
      </g>

      <rect x="62" y="74" width="16" height="10" rx="3" fill="#9db3bb"/>

      <g class="gr-head">
        <line x1="70" y1="10" x2="70" y2="22" stroke="#9db3bb" stroke-width="3" stroke-linecap="round"/>
        <circle class="gr-bulb" cx="70" cy="8" r="5" fill="#ffb44a"/>
        <circle cx="22" cy="48" r="9" fill="url(#grTeal)"/>
        <circle cx="118" cy="48" r="9" fill="url(#grTeal)"/>
        <rect x="24" y="20" width="92" height="58" rx="26" fill="url(#grShell)" stroke="#9db3bb" stroke-width="1.2"/>
        <rect x="34" y="30" width="72" height="38" rx="17" fill="#0e1d26"/>
        <g class="gr-eyes">
          <g class="eyes eyes-normal">
            <rect class="gr-eye" x="48" y="40" width="11" height="15" rx="5.5" fill="#5ff2e6"/>
            <rect class="gr-eye" x="81" y="40" width="11" height="15" rx="5.5" fill="#5ff2e6"/>
          </g>
          <g class="eyes eyes-happy" fill="none" stroke="#5ff2e6" stroke-width="4" stroke-linecap="round">
            <path d="M46 50 Q53.5 39 61 50"/><path d="M79 50 Q86.5 39 94 50"/>
          </g>
          <g class="eyes eyes-surprised" fill="none" stroke="#5ff2e6" stroke-width="3.5">
            <circle cx="53.5" cy="47.5" r="7"/><circle cx="86.5" cy="47.5" r="7"/>
          </g>
          <g class="eyes eyes-love" fill="#ff7aa8">
            <path d="M53.5 55 l-7.5 -7.5 a4.3 4.3 0 0 1 7.5 -5 a4.3 4.3 0 0 1 7.5 5z"/>
            <path d="M86.5 55 l-7.5 -7.5 a4.3 4.3 0 0 1 7.5 -5 a4.3 4.3 0 0 1 7.5 5z"/>
          </g>
          <g class="eyes eyes-sleepy" fill="none" stroke="#5ff2e6" stroke-width="3.5" stroke-linecap="round">
            <path d="M47 49 h13"/><path d="M80 49 h13"/>
          </g>
        </g>
        <rect class="gr-mouth" x="63" y="58" width="14" height="4" rx="2" fill="#5ff2e6"/>
        <path class="gr-smile" d="M61 57 Q70 66 79 57" fill="none" stroke="#5ff2e6" stroke-width="3" stroke-linecap="round"/>
        <circle class="gr-cheek" cx="42" cy="58" r="3.4" fill="#ff8fa8"/>
        <circle class="gr-cheek" cx="98" cy="58" r="3.4" fill="#ff8fa8"/>
        <path d="M34 36 Q 40 28 50 28" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none" stroke-linecap="round"/>
      </g>
    </g>
  </svg>`;

  /* ======================= MARKUP ======================= */
  const el = document.createElement("aside");
  el.className = "guide side-left";
  el.setAttribute("aria-label", `${G.name}, your tour guide`);
  el.innerHTML = `
    <div class="g-box">
      <div class="g-scan" aria-hidden="true"></div>
      <div class="g-rig">
        <button class="g-bot" type="button" aria-label="Talk to ${esc(G.name)} (you can drag me around)">${ROBOT_SVG}</button>
      </div>
      <span class="g-ping" aria-hidden="true"></span>
      <div class="g-shout" aria-hidden="true"></div>
      <div class="g-fx" aria-hidden="true"></div>
      <button class="g-dots" type="button" aria-label="Show ${esc(G.name)}'s message"><i></i><i></i><i></i></button>
    </div>

    <div class="g-bubble" data-view="tour">
      <div class="g-top">
        <span class="g-name" title="${esc(G.role)}">${esc(G.name)}</span>
        <span class="g-count"></span>
        <button class="g-ico g-mailbtn" type="button" title="Send Ganesh a message" aria-label="Send Ganesh a message">✉</button>
        <button class="g-ico g-min" type="button" title="Hide" aria-label="Hide the guide">–</button>
      </div>

      <section class="v v-tour" role="status" aria-live="polite">
        <h3 class="g-title"></h3>
        <p class="g-text"></p>
        <div class="g-nav">
          <button class="g-btn g-ghost g-prev" type="button">◀ Back</button>
          <button class="g-btn g-next" type="button">Next stop ▶</button>
        </div>
      </section>

      <section class="v v-ask" aria-live="polite">
        <h3 class="g-title">${esc(C.askTitle)}</h3>
        <p class="g-text">${esc(C.askText)}</p>
        <div class="g-nav">
          <button class="g-btn g-ghost g-no" type="button">${esc(C.no)}</button>
          <button class="g-btn g-yes" type="button">${esc(C.yes)} ✉</button>
        </div>
      </section>

      <section class="v v-form">
        <h3 class="g-title">${esc(C.formTitle)}</h3>
        <p class="g-sub">${esc(C.formText)}</p>
        <form class="g-form" novalidate>
          <label>Your name<input name="name" type="text" autocomplete="name" maxlength="80" required></label>
          <label>Your email<input name="email" type="email" autocomplete="email" maxlength="120" required></label>
          <label>Message<textarea name="message" rows="3" maxlength="2000" required></textarea></label>
          <input class="g-hp" name="botcheck" type="checkbox" tabindex="-1" autocomplete="off" aria-hidden="true">
          <p class="g-status" role="alert"></p>
          <div class="g-nav">
            <button class="g-btn g-ghost g-cancel" type="button">Cancel</button>
            <button class="g-btn g-send" type="submit">Send ✉</button>
          </div>
        </form>
      </section>

      <section class="v v-done" aria-live="polite">
        <h3 class="g-title"></h3>
        <p class="g-text"></p>
        <p class="g-addr"></p>
        <div class="g-nav"><button class="g-btn g-back" type="button">Continue the tour ▶</button></div>
      </section>
    </div>`;
  document.body.appendChild(el);
  document.body.classList.add("has-guide", "guide-open");

  const $ = (s) => el.querySelector(s);
  const bubble = $(".g-bubble"), rig = $(".g-rig"), bot = $(".g-bot"), scan = $(".g-scan");
  const tour = { title: $(".v-tour .g-title"), text: $(".v-tour .g-text"), count: $(".g-count"), prev: $(".g-prev"), next: $(".g-next") };
  const form = $(".g-form"), statusEl = $(".g-status");
  const eyes = $(".gr-eyes");

  /* ======================= STATE ======================= */
  let current = { id: null, index: 0, total: 1 };
  let view = "tour";
  let hidden = null;               // null | "auto" | "user"
  let typer = null, autoHideT = null, shoutT = null, moodT = null;
  let docked = innerWidth < 760;
  const pos = { x: innerWidth + 120, y: innerHeight * 0.7 };
  const vel = { x: 0, y: 0 };
  let tilt = 0;
  let override = null;              // forced target, e.g. while delivering mail
  let anchorPt = null;              // where he is pointing/scanning
  let lookUntil = 0;
  let dragging = false, dragStart = null, justDragged = false, lastDrag = null;
  let lastPointer = { x: 0, y: 0, t: 0 };
  let lastActivity = performance.now();
  let asleep = false, askPending = false;
  let side = "left";
  const asked = () => store.get("guide-asked") === "1";
  const sent = () => store.get("guide-sent") === "1";

  /* ======================= VIEWS & SPEECH ======================= */
  function setView(v) {
    view = v;
    bubble.dataset.view = v;
    clearTimeout(autoHideT);
    if (v !== "tour") show();
  }
  function show() {
    hidden = null;
    el.classList.remove("is-hidden", "has-news");
    document.body.classList.add("guide-open");
  }
  function hide(reason) {
    hidden = reason;
    el.classList.add("is-hidden");
    document.body.classList.remove("guide-open");
    clearTimeout(autoHideT);
  }
  function typeInto(node, str, done) {
    clearInterval(typer);
    if (reduceMotion) { node.textContent = str; el.classList.remove("talking"); done && done(); return; }
    let i = 0;
    node.textContent = "";
    el.classList.add("talking");
    typer = setInterval(() => {
      i += 2;
      node.textContent = str.slice(0, i);
      if (i >= str.length) { clearInterval(typer); el.classList.remove("talking"); done && done(); }
    }, 22);
  }
  function gesture(name) {
    el.classList.remove("wave", "point-l", "point-r", "hop");
    void el.offsetWidth;
    name.split(" ").forEach((n) => n && el.classList.add(n));
  }
  function setMood(m, ms = 1800) {
    el.classList.remove("mood-happy", "mood-surprised", "mood-love", "mood-sleepy");
    clearTimeout(moodT);
    if (m) {
      el.classList.add("mood-" + m);
      if (ms) moodT = setTimeout(() => el.classList.remove("mood-" + m), ms);
    }
  }
  function shout(text, ms = 2200) {
    const s = $(".g-shout");
    s.textContent = text;
    s.classList.add("on");
    clearTimeout(shoutT);
    shoutT = setTimeout(() => s.classList.remove("on"), ms);
  }
  function burst(char, n = 5, cls = "") {
    if (reduceMotion) return;
    const fx = $(".g-fx");
    for (let i = 0; i < n; i++) {
      const p = document.createElement("span");
      p.className = "g-particle " + cls;
      p.textContent = char;
      p.style.setProperty("--dx", `${(Math.random() - 0.5) * 90}px`);
      p.style.animationDelay = `${i * 90}ms`;
      fx.appendChild(p);
      setTimeout(() => p.remove(), 1600 + i * 90);
    }
  }

  function updateNav() {
    const { index, total } = current;
    tour.count.textContent = `Stop ${index + 1} / ${total}`;
    tour.prev.disabled = index <= 0;
    tour.next.textContent = index >= total - 1 ? "Climb back up ↑" : "Next stop ▶";
  }

  function sayStop(gestureName) {
    const stop = G.stops[current.id];
    if (!stop) return;
    setView("tour");
    show();
    tour.title.textContent = stop.title;
    gesture(gestureName || "hop " + pointSide());
    typeInto(tour.text, stop.text, scheduleAfterReading);
  }
  function scheduleAfterReading() {
    clearTimeout(autoHideT);
    const len = tour.text.textContent.length;
    // At base camp, or when an ask is pending, offer to connect after reading time
    const wantsAsk = !sent() && (askPending || current.id === "base");
    const wait = wantsAsk ? 4500 + len * 25 : 9000 + len * 35;
    autoHideT = setTimeout(() => {
      if (view !== "tour" || dragging) return;
      if (wantsAsk) { ask(); return; }
      if (!bubble.matches(":hover") && !bubble.contains(document.activeElement)) hide("auto");
    }, wait);
  }

  /* ======================= CONNECT FLOW ======================= */
  function ask() {
    askPending = false;
    store.set("guide-asked", "1");
    setView("ask");
    gesture("wave hop");
    setMood("happy", 2400);
    typeInto($(".v-ask .g-text"), C.askText);
  }
  function openForm() {
    store.set("guide-asked", "1");
    askPending = false;
    setView("form");
    gesture("hop");
    setMood("happy", 1500);
    statusEl.textContent = "";
    setTimeout(() => form.elements.name.focus({ preventScroll: true }), 60);
  }
  function backToTour() {
    setView("tour");
    sayStop("hop");
  }
  function showDone(kind, email) {
    setView("done");
    const t = { sent: [C.sentTitle, C.sentText], mailto: [C.mailtoTitle, C.mailtoText], error: [C.errorTitle, C.errorText] }[kind];
    $(".v-done .g-title").textContent = t[0];
    typeInto($(".v-done .g-text"), (t[1] || "").replace("{email}", email || "you"));
    const addr = M.to || S.links.email || "";
    $(".g-addr").innerHTML = kind === "sent" || !addr ? "" :
      `<span>${esc(addr)}</span> <button class="g-ico g-copy" type="button" data-copy="${esc(addr)}">copy</button>`;
    setMood(kind === "error" ? "surprised" : "happy", 3000);
    gesture(kind === "error" ? "hop" : "wave hop");
    if (kind === "sent") burst("✦", 7, "spark");
  }

  async function submitForm(e) {
    e.preventDefault();
    const f = form.elements;
    const name = f.name.value.trim(), email = f.email.value.trim(), message = f.message.value.trim();
    if (!name) { statusEl.textContent = "What's your name?"; f.name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { statusEl.textContent = "That email doesn't look right."; f.email.focus(); return; }
    if (message.length < 5) { statusEl.textContent = "Add a few more words to the message."; f.message.focus(); return; }
    if (f.botcheck.checked) { showDone("sent", email); return; }     // spam bot: pretend

    const subject = (M.subject || "Portfolio message from {name}").replace("{name}", name);
    const to = M.to || S.links.email;

    if (!M.web3formsKey) {
      // No form service: open the visitor's mail app (must run inside the click)
      const body = `${message}\n\n— ${name} (${email})\nSent from the portfolio tour guide`;
      const url = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      try { window.location.href = url; } catch (err) {}
      showDone("mailto", email);
      return;
    }

    statusEl.textContent = "Packing your message…";
    $(".g-send").disabled = true;
    el.classList.add("carrying");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: M.web3formsKey, subject, from_name: `${name} via portfolio`, name, email, replyto: email, message })
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) throw new Error(json.message || res.status);
      store.set("guide-sent", "1");
      form.reset();
      await deliveryFlight();
      showDone("sent", email);
    } catch (err) {
      el.classList.remove("carrying");
      showDone("error", email);
    } finally {
      $(".g-send").disabled = false;
    }
  }
  // fly off the top of the screen with the envelope, then come back
  function deliveryFlight() {
    return new Promise((resolve) => {
      el.classList.add("away");
      shout("Delivering! 🚀", 1400);
      override = { x: innerWidth + 160, y: -180 };
      setTimeout(() => {
        el.classList.remove("carrying");
        override = null;
        pos.x = innerWidth + 140; pos.y = innerHeight * 0.4;
        setTimeout(() => { el.classList.remove("away"); resolve(); }, docked ? 200 : 900);
      }, docked ? 900 : 1500);
    });
  }

  /* ======================= EVENTS ======================= */
  let first = true;
  document.addEventListener("station:change", (e) => {
    current = e.detail;
    updateNav();
    if (!asked() && current.index >= (G.askAfterStop ?? 3)) askPending = true;
    anchorPt = null;
    lookUntil = performance.now() + 2600;
    if (asleep) wake();
    if (view === "form") return;                       // never interrupt someone typing
    if (hidden === "user") { el.classList.add("has-news"); return; }
    const go = () => { sayStop(); setTimeout(scanAnchor, docked ? 0 : 750); };
    if (first) { first = false; setTimeout(() => { sayStop("wave hop"); }, 1100); }
    else go();
  });
  if (G.askAfterSeconds) setTimeout(() => { if (!asked()) askPending = true; }, G.askAfterSeconds * 1000);

  tour.prev.addEventListener("click", () => window.Descent && window.Descent.goTo(current.index - 1));
  tour.next.addEventListener("click", () => {
    if (!window.Descent) return;
    window.Descent.goTo(current.index >= current.total - 1 ? 0 : current.index + 1);
  });
  $(".g-min").addEventListener("click", () => hide("user"));
  $(".g-dots").addEventListener("click", () => sayStop("hop"));
  $(".g-mailbtn").addEventListener("click", openForm);
  $(".g-yes").addEventListener("click", openForm);
  $(".g-no").addEventListener("click", () => { shout("No problem! 👍"); backToTour(); });
  $(".g-cancel").addEventListener("click", backToTour);
  $(".g-back").addEventListener("click", backToTour);
  form.addEventListener("submit", submitForm);
  document.addEventListener("guide:contact", openForm);       // e.g. button on base camp
  el.addEventListener("click", async (e) => {
    const b = e.target.closest(".g-copy");
    if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "copied!"; }
    catch (err) { b.textContent = "select & copy"; }
  });
  bubble.addEventListener("pointerleave", () => { if (view === "tour" && !hidden) scheduleAfterReading(); });
  bubble.addEventListener("pointerenter", () => clearTimeout(autoHideT));

  /* ---- clicking, double-clicking, dragging, petting the robot ---- */
  const quips = G.quips || [];
  let q = Math.floor(Math.random() * Math.max(1, quips.length));
  bot.addEventListener("click", () => {
    if (justDragged) { justDragged = false; return; }
    if (hidden) { sayStop("wave hop"); return; }
    if (view !== "tour") { gesture("hop"); return; }
    if (!quips.length) return;
    q = (q + 1) % quips.length;
    tour.title.textContent = `${G.name} says…`;
    gesture("wave spin");
    setMood("happy", 2000);
    typeInto(tour.text, quips[q]);
    clearTimeout(autoHideT);
    autoHideT = setTimeout(() => sayStop("hop"), 6500);
  });
  bot.addEventListener("dblclick", () => {
    gesture("roll");
    setMood("happy", 1600);
    shout(pick(R.roll) || "Wheee!");
    burst("✦", 4, "spark");
  });

  bot.addEventListener("pointerdown", (e) => {
    if (docked || e.button !== 0) return;
    dragStart = { x: e.clientX, y: e.clientY, ox: pos.x - e.clientX, oy: pos.y - e.clientY };
    bot.setPointerCapture(e.pointerId);
  });
  bot.addEventListener("pointermove", (e) => {
    if (!dragStart) return;
    if (!dragging && Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 6) {
      dragging = true;
      el.classList.add("dragging");
      setMood("surprised", 0);
      shout(pick(R.drag) || "Whoa!", 1800);
    }
    if (dragging) {
      const nx = e.clientX + dragStart.ox, ny = e.clientY + dragStart.oy;
      vel.x = nx - pos.x; vel.y = ny - pos.y;
      pos.x = nx; pos.y = ny;
      lastDrag = performance.now();
    }
  });
  const endDrag = () => {
    if (dragging) {
      justDragged = true;
      setTimeout(() => (justDragged = false), 50);
      el.classList.remove("dragging");
      setMood("happy", 1800);
      shout(pick(R.drop) || "Phew!", 2000);
      vel.x *= 0.6; vel.y *= 0.6;                 // a little fling, then spring home
    }
    dragging = false;
    dragStart = null;
  };
  bot.addEventListener("pointerup", endDrag);
  bot.addEventListener("pointercancel", endDrag);

  let petT = null;
  bot.addEventListener("pointerenter", () => {
    clearTimeout(petT);
    petT = setTimeout(() => {
      if (dragging) return;
      setMood("love", 2200);
      burst("♥", 5, "heart");
      shout(pick(R.pet) || "Aww!", 1800);
    }, 1300);
  });
  bot.addEventListener("pointerleave", () => clearTimeout(petT));

  addEventListener("pointermove", (e) => {
    lastPointer = { x: e.clientX, y: e.clientY, t: performance.now() };
    activity();
  }, { passive: true });
  addEventListener("scroll", activity, { passive: true });
  addEventListener("keydown", activity);
  addEventListener("resize", () => { docked = innerWidth < 760; });

  /* ---- idle life: look around, spin, wave at the cursor, fall asleep ---- */
  function activity() {
    lastActivity = performance.now();
    if (asleep) wake();
  }
  function wake() {
    asleep = false;
    setMood("surprised", 700);
    gesture("hop");
  }
  if (!reduceMotion) setInterval(() => {
    const now = performance.now();
    const idleFor = now - lastActivity;
    if (dragging || override || el.classList.contains("talking")) return;
    if (idleFor > 30000 && !asleep) {
      asleep = true;
      setMood("sleepy", 0);
      shout(R.sleep || "Zzz…", 3000);
      return;
    }
    if (asleep) { burst("z", 2, "zz"); return; }
    const r = Math.random();
    const near = now - lastPointer.t < 4000 && Math.hypot(lastPointer.x - pos.x, lastPointer.y - pos.y) < 200;
    if (near && r < 0.5) gesture("wave");
    else if (r < 0.25) gesture("spin");
    else if (r < 0.5) { lookUntil = now + 1400; anchorPt = { x: pos.x + (Math.random() < 0.5 ? -300 : 300), y: pos.y + (Math.random() - 0.5) * 200 }; }
    else if (r < 0.62) { el.classList.add("beep"); setTimeout(() => el.classList.remove("beep"), 900); }
  }, 4200);

  (function blink() {
    if (reduceMotion) return;
    setTimeout(() => {
      if (!el.matches(".mood-sleepy, .mood-love, .mood-happy")) {
        el.classList.add("blink");
        setTimeout(() => el.classList.remove("blink"), 150);
      }
      blink();
    }, 2200 + Math.random() * 3500);
  })();

  /* ======================= FLIGHT ======================= */
  function anchorFor(id) {
    const r = ROUTE[id];
    const node = r && document.querySelector(r.at);
    if (!node) return null;
    const b = node.getBoundingClientRect();
    const x = r.edge === "right" ? b.right : r.edge === "left" ? b.left : b.left + b.width / 2;
    return { x, y: b.top + b.height / 2, dx: r.dx, dy: r.dy };
  }
  function targetPos() {
    const W = innerWidth, H = innerHeight;
    if (override) return override;
    const r = ROUTE[current.id];
    const node = r && document.querySelector(r.at);
    if (!node) return { x: W - BW / 2 - 10, y: H * 0.5 };

    const b = node.getBoundingClientRect();
    const t = performance.now() / 1000;
    const GAP = 20;                                         // space between him and the giant
    const LEFT_LIMIT = 150;                                 // keep clear of the altimeter
    const out = (Math.sin(t * 0.7) + 1) * 14;               // drifts 0–28px outward, never inward
    const wobbleY = Math.sin(t * 0.45) * 50 + Math.sin(t * 1.3) * 12;

    // a spot just outside each side of the body part
    const rightX = b.right + GAP + BW / 2 + out;
    const leftX  = b.left  - GAP - BW / 2 - out;
    const rightFits = rightX + BW / 2 <= W - 4;
    const leftFits  = leftX  - BW / 2 >= LEFT_LIMIT;

    let x;
    if (r.side === "left" && leftFits) x = leftX;
    else if (r.side === "right" && rightFits) x = rightX;
    else if (rightFits) x = rightX;
    else if (leftFits) x = leftX;
    else x = W - BW / 2 - 4;                               // no room: squeeze against the screen edge

    // middle of the part that is visible on screen right now
    const visTop = Math.max(b.top, 0), visBottom = Math.min(b.bottom, H);
    const y = (visTop + visBottom) / 2 + (r.dy || 0) + wobbleY;

    return {
      x: clamp(x, BW / 2 + 4, W - BW / 2 - 4),
      y: clamp(y, H * 0.2, H * 0.8)
    };
  }
  function pointSide() {
    const a = anchorFor(current.id);
    if (!a || docked) return "point-l";
    return a.x < targetPos().x ? "point-l" : "point-r";
  }
  function scanAnchor() {
    if (docked || reduceMotion) return;
    const a = anchorFor(current.id);
    if (!a) return;
    const ex = pos.x, ey = pos.y - BH * 0.22;
    const tx = clamp(a.x, 0, innerWidth), ty = clamp(a.y, 0, innerHeight);
    anchorPt = { x: tx, y: ty };
    lookUntil = performance.now() + 1800;
    const ang = Math.atan2(ty - ey, tx - ex) * 180 / Math.PI;
    const len = clamp(Math.hypot(tx - ex, ty - ey), 80, 320);
    scan.style.setProperty("--len", `${len}px`);
    scan.style.setProperty("--ang", `${ang}deg`);
    scan.classList.remove("on"); void scan.offsetWidth; scan.classList.add("on");
  }

  let t0 = performance.now();
  function frame(now) {
    const dt = Math.min(48, now - t0) / 16.67;
    t0 = now;
    const W = innerWidth, H = innerHeight;
    el.classList.toggle("docked", docked);

    if (!docked) {
      if (!dragging) {
        const t = targetPos();
        if (reduceMotion) { pos.x = t.x; pos.y = t.y; vel.x = vel.y = 0; }
        else {
          vel.x += (t.x - pos.x) * PHYS.k * dt;
          vel.y += (t.y - pos.y) * PHYS.k * dt;
          const d = Math.pow(PHYS.damping, dt);
          vel.x *= d; vel.y *= d;
          const sp = Math.hypot(vel.x, vel.y);
          if (sp > PHYS.maxSpeed) { vel.x *= PHYS.maxSpeed / sp; vel.y *= PHYS.maxSpeed / sp; }
          pos.x += vel.x * dt; pos.y += vel.y * dt;
        }
      } else if (now - (lastDrag || 0) > 80) { vel.x *= 0.8; vel.y *= 0.8; }

      tilt += (clamp(vel.x * 1.5, -28, 28) - tilt) * 0.18;
      el.style.transform = `translate3d(${(pos.x - BW / 2).toFixed(1)}px, ${(pos.y - BH / 2).toFixed(1)}px, 0)`;
      rig.style.transform = `rotate(${tilt.toFixed(2)}deg)`;
      el.style.setProperty("--flame", clamp(1 + -vel.y * 0.07 + Math.abs(vel.x) * 0.02, 0.55, 2.3).toFixed(2));

      // bubble: pick the side with room, keep it on screen, aim the tail at him
      const left = pos.x - BW / 2, right = pos.x + BW / 2;
      if (left - BUBBLE_W - 14 < 8) side = "right";
      else if (right + BUBBLE_W + 14 > W - 8) side = "left";
      else if (pos.x > W / 2 + 60) side = "left";
      else if (pos.x < W / 2 - 60) side = "right";
      el.classList.toggle("side-left", side === "left");
      el.classList.toggle("side-right", side === "right");
      const bh = bubble.offsetHeight || 200;
      const top = clamp(pos.y - bh * 0.55, 12, H - bh - 12);
      bubble.style.top = `${(top - (pos.y - BH / 2)).toFixed(0)}px`;
      bubble.style.setProperty("--tail", `${clamp(pos.y - top - 14, 18, bh - 30).toFixed(0)}px`);
    } else {
      el.style.transform = "";
      rig.style.transform = "";
      bubble.style.top = "";
      el.style.setProperty("--flame", 1);
    }

    // eyes: at the thing he's explaining, else the cursor, else where he's flying
    let lx, ly;
    if (anchorPt && now < lookUntil) { lx = anchorPt.x - pos.x; ly = anchorPt.y - pos.y; }
    else if (now - lastPointer.t < 3000) { lx = lastPointer.x - (docked ? W - 50 : pos.x); ly = lastPointer.y - (docked ? H - 60 : pos.y); }
    else { lx = vel.x * 10; ly = vel.y * 10 + 1; }
    const d = Math.hypot(lx, ly) || 1;
    eyes.style.transform = `translate(${((lx / d) * 4).toFixed(2)}px, ${((ly / d) * 3).toFixed(2)}px)`;

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
