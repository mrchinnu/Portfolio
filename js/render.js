/* ==========================================================================
   render.js — turns window.SITE (data.js) into HTML inside the robot's
   screens. One function per screen, so each part can be edited alone.
   ========================================================================== */

(function () {
  "use strict";
  const S = window.SITE;
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), S);

  // GitHub-style language colours (add more if you add languages)
  const LANG_COLORS = {
    Python: "#3572A5", JavaScript: "#f1e05a", HTML: "#e34c26", CSS: "#563d7c", PHP: "#4F5D95",
    Java: "#b07219", C: "#8a8a8a", "C++": "#f34b7d", TypeScript: "#3178c6", Shell: "#89e051", Other: "#7c8a6a"
  };

  /* ---------- simple bindings: data-bind="person.name" / data-href ---------- */
  function bindings() {
    document.querySelectorAll("[data-bind]").forEach((el) => {
      const v = get(el.dataset.bind);
      if (el.classList.contains("ticker-track")) {
        const line = v.map((t) => `<span>${esc(t)}</span>`).join("");
        el.innerHTML = line + line;           // doubled for a seamless loop
      } else if (Array.isArray(v)) {
        el.innerHTML = v.map((t) => `<span>${esc(t)}</span>`).join("");
      } else {
        el.textContent = v ?? "";
      }
    });
    document.querySelectorAll("[data-href]").forEach((el) => { el.href = get(el.dataset.href) || "#"; });
  }

  /* ---------- 01 About (collar) ---------- */
  function about() {
    const a = S.about;
    $("#screen-about .about-body").innerHTML = `
      <div>${a.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
      <div class="stats">${a.stats.map((s) => `<div class="stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join("")}</div>`;
  }

  /* ---------- 02 Projects (chest browser) ---------- */
  function projects() {
    const root = $("#screen-projects");
    $(".url", root).innerHTML = `https://${esc(S.links.githubUser)}.github.io/<b>projects</b>`;
    const counts = S.projects.reduce((m, p) => ((m[p.category] = (m[p.category] || 0) + 1), m), {});
    const filters = $(".filters", root);
    filters.innerHTML = Object.entries(S.projectFilters).map(([key, label], i) =>
      `<button role="tab" data-filter="${key}" aria-selected="${i === 0}">${esc(label)}<small>${key === "all" ? S.projects.length : counts[key] || 0}</small></button>`).join("");

    const sorted = [...S.projects].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    const grid = $(".project-grid", root);
    grid.innerHTML = sorted.map(card).join("");
    const initial = S.projectsInitial || sorted.length;
    const more = document.createElement("button");
    more.className = "more-btn";
    grid.after(more);
    let filter = "all", expanded = false;

    function apply() {
      root.querySelectorAll(".card").forEach((c, i) => {
        const match = filter === "all" || c.dataset.cat === filter;
        c.hidden = !match || (filter === "all" && !expanded && i >= initial);
      });
      more.hidden = filter !== "all" || sorted.length <= initial;
      more.textContent = expanded ? "Show fewer ↑" : `Show all ${sorted.length} projects ↓`;
      document.dispatchEvent(new CustomEvent("layout:changed"));
    }
    filters.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b === btn));
      filter = btn.dataset.filter;
      apply();
    });
    more.addEventListener("click", () => { expanded = !expanded; apply(); });
    apply();
  }
  function card(p) {
    const metrics = p.metrics ? `<div class="metrics">${p.metrics.map((m) => `<div class="metric"><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join("")}</div>` : "";
    const links = (p.links || []).map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("");
    return `
      <article class="card${p.featured ? " featured" : ""}" data-cat="${esc(p.category)}">
        ${p.featured ? `<span class="feat-flag">FEATURED</span>` : ""}
        <div class="card-top"><h3>${esc(p.title)}</h3><span class="year">${esc(p.year)}</span></div>
        <span class="cat">${esc(S.projectFilters[p.category] || p.category)}</span>
        <p>${esc(p.blurb)}</p>
        ${metrics}
        ${p.points?.length ? `<ul class="bullets">${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
        <div class="tags">${(p.tags || []).map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
        ${links ? `<div class="links">${links}</div>` : ""}
      </article>`;
  }

  /* ---------- Arms: Skills ---------- */
  function skills() {
    [["left", "#screen-skills-left", "02a"], ["right", "#screen-skills-right", "02b"]].forEach(([side, sel, n]) => {
      const s = S.skills[side];
      $(sel).innerHTML = `
        <header class="screen-head"><span class="screen-id">${n}</span><h2>${esc(s.title)}</h2></header>
        ${s.groups.map((g) => `<div class="skill-group"><h4>${esc(g.name)}</h4><ul>${g.items.map((i) => `<li class="chip">${esc(i)}</li>`).join("")}</ul></div>`).join("")}`;
    });
  }

  /* ---------- 03 Hackathons (core) ---------- */
  function hackathons() {
    $(".reactor-count").textContent = S.hackathons.items.length;
    // newest first; any "Winner" result gets the amber highlight automatically
    const items = [...S.hackathons.items].sort((x, y) => parseInt(y.when) - parseInt(x.when));
    $("#screen-hackathons .timeline").innerHTML = items.map((h) => `
      <li class="${h.highlight || /winner/i.test(h.result) ? "win" : ""}">
        <div class="tl-meta"><span>${esc(h.when)}</span><span class="badge">${esc(h.result)}</span></div>
        <h3>${esc(h.name)}</h3>
        <p class="tl-project">${esc(h.project)}</p>
        <p>${esc(h.text)}</p>
      </li>`).join("");
  }

  /* ---------- Belt: Achievements (medals) ---------- */
  const ICONS = {
    trophy: '<path d="M-9 -9 h18 v6 a9 9 0 0 1 -18 0z M-9 -6 h-5 a5 5 0 0 0 5 7 M9 -6 h5 a5 5 0 0 1 -5 7 M-2 6 h4 v4 h5 v3 h-14 v-3 h5z"/>',
    cap: '<path d="M-15 -3 L0 -10 L15 -3 L0 4Z M-9 0 v6 q9 5 18 0 v-6 L0 4Z M13 -2 v9"/>',
    star: '<path d="M0 -13 L3.8 -4 L13 -4 L5.6 2 L8.4 11 L0 5.6 L-8.4 11 L-5.6 2 L-13 -4 L-3.8 -4Z"/>',
    bolt: '<path d="M3 -14 L-8 2 L-1 2 L-4 14 L8 -3 L1 -3Z"/>',
    rocket: '<path d="M0 -14 q8 6 6 18 h-12 q-2 -12 6 -18z M-6 2 l-5 7 l6 -1z M6 2 l5 7 l-6 -1z M-3 6 l3 8 l3 -8z"/><circle cx="0" cy="-3" r="2.6" fill="#7a4d1d"/>',
    book: '<path d="M-13 -9 q7 -3 13 1 q6 -4 13 -1 v18 q-7 -3 -13 1 q-6 -4 -13 -1z M0 -8 v18" />'
  };
  function achievements() {
    $(".medals").style.setProperty("--medals", S.achievements.length);
    $(".medals").innerHTML = S.achievements.map((a, i) => {
      const g = `mg${i}`;
      return `<li class="medal">
        <svg viewBox="-30 -46 60 76" aria-hidden="true">
          <defs><radialGradient id="${g}" cx=".35" cy=".3"><stop offset="0" stop-color="#ffe7b0"/><stop offset=".55" stop-color="#c88a3a"/><stop offset="1" stop-color="#6b3f14"/></radialGradient></defs>
          <path d="M-12 -46 L-4 -16 L4 -16 L12 -46Z" fill="${i % 2 ? "#3d6e5f" : "#8a2f1e"}"/><path d="M-4 -46 L0 -16 L4 -46Z" fill="#e8d3b0" opacity=".6"/>
          <circle r="22" fill="url(#${g})" stroke="#4a2a0c" stroke-width="2"/><circle r="17" fill="none" stroke="#7a4d1d" stroke-width="1.2" stroke-dasharray="2 2"/>
          <g fill="#5a3410" stroke="#5a3410" stroke-width="1.2" stroke-linejoin="round">${ICONS[a.icon] || ICONS.star}</g>
        </svg>
        <b>${esc(a.title)}</b><span>${esc(a.text)}</span></li>`;
    }).join("");
  }

  /* ---------- 04 Experience (hips) ---------- */
  function experience() {
    $("#screen-experience .exp-list").innerHTML = S.experience.map((e) => `
      <div class="exp"><h3>${esc(e.role)}</h3><p class="org">${esc(e.org)}</p><p class="when">${esc(e.when)}</p>
      <ul class="bullets">${e.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>`).join("");
  }

  /* ---------- Education (thighs + left knee) ---------- */
  function education() {
    S.education.forEach((e, i) => {
      const el = document.querySelector(`.screen[data-slot="${e.slot}"]`);
      if (!el) return;
      el.classList.add("edu");
      el.innerHTML = `
        <header class="screen-head"><span class="screen-id">ED-${i + 1}</span><h2>${esc(e.degree)}</h2></header>
        <p class="when">${esc(e.when)}</p>
        <p class="school">${esc(e.school)}</p>
        <span class="grade">${esc(e.grade)}</span>
        ${e.points?.length ? `<ul class="bullets">${e.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}`;
    });
  }

  /* ---------- Right knee: Currently ---------- */
  function now() {
    $("#screen-now").innerHTML = `<header class="screen-head"><span class="screen-id">NOW</span><h2>Currently</h2></header>
      <ul class="bullets">${S.now.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>`;
  }

  /* ---------- Shins: GitHub terminal + stats ---------- */
  function github(repos, source) {
    const user = S.links.githubUser;
    const hide = new Set(S.github.hide || []);
    const list = repos.filter((r) => !hide.has(r.name)).sort((a, b) => b.year - a.year);

    $("#screen-repos").innerHTML = `
      <div class="term-bar"><span>~/${esc(user)}</span><span>${list.length} repos</span></div>
      <div class="term-body">
        <header class="screen-head"><span class="screen-id">06</span><h2>GitHub</h2></header>
        <p class="term-cmd">$ <b>gh repo list ${esc(user)} --sort pushed</b></p>
        <div class="repo-list">${list.map((r) => `
          <div class="repo">
            <a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)}${r.fork ? " <span class='muted'>(fork)</span>" : ""}</a>
            <span class="rmeta"><i class="lang-dot" style="background:${LANG_COLORS[r.lang] || LANG_COLORS.Other}"></i>${esc(r.lang || "—")} · ${esc(r.year)}</span>
            ${r.desc ? `<span class="rdesc">${esc(r.desc)}</span>` : ""}
          </div>`).join("")}</div>
      </div>`;

    // stats
    const langs = {};
    list.forEach((r) => { const l = r.lang || "Other"; langs[l] = (langs[l] || 0) + 1; });
    const top = Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const years = {};
    list.forEach((r) => { years[r.year] = (years[r.year] || 0) + 1; });
    const yKeys = Object.keys(years).sort();
    const yMax = Math.max(...Object.values(years));
    const langCount = Object.keys(langs).length;

    $("#screen-gh-stats").innerHTML = `
      <header class="screen-head"><span class="screen-id">07</span><h2>Telemetry</h2></header>
      <div class="gh-total"><div><b>${list.length}</b><span>public repos</span></div><div><b>${langCount}</b><span>languages</span></div><div><b>${yKeys[0] || "—"}</b><span>first push</span></div></div>
      <p class="sub-h">Languages</p>
      <div class="lang-bars">${top.map(([l, n]) => `
        <div class="lang-bar"><span>${esc(l)}</span><span class="track"><span class="fill" data-w="${(n / list.length) * 100}" style="background:${LANG_COLORS[l] || LANG_COLORS.Other}"></span></span><span>${n}</span></div>`).join("")}</div>
      <p class="sub-h">Repos by last push</p>
      <div class="year-chart">${yKeys.map((y) => `<div><span>${years[y]}</span><i data-h="${(years[y] / yMax) * 100}"></i></div>`).join("")}</div>
      <div class="year-labels">${yKeys.map((y) => `<span>'${String(y).slice(2)}</span>`).join("")}</div>
      <p style="margin-top:16px"><a href="${esc(S.links.github)}" target="_blank" rel="noopener">Open github.com/${esc(user)} ↗</a></p>`;
  }

  async function loadRepos() {
    github(S.github.repos, "static");
    if (!S.github.liveFetch) return;
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      const res = await fetch(`https://api.github.com/users/${S.links.githubUser}/repos?per_page=100&sort=pushed`, { signal: ctrl.signal });
      clearTimeout(t);
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      const repos = data.map((r) => {
        const known = S.github.repos.find((x) => x.name === r.name) || {};
        return {
          name: r.name, lang: r.language || known.lang || "Other", year: new Date(r.pushed_at).getFullYear(),
          desc: r.description || known.desc || "", url: r.html_url, fork: r.fork
        };
      });
      // keep collaborator repos from the static list that live under other owners
      S.github.repos.filter((x) => !x.url.includes(`/${S.links.githubUser}/`)).forEach((x) => repos.push(x));
      github(repos, "live");
      document.dispatchEvent(new CustomEvent("repos:updated"));
    } catch (e) { /* sandboxed preview or offline: keep the static list */ }
  }

  /* ---------- 05 Contact (base camp) ---------- */
  function contact() {
    const L = S.links;
    const rows = [];
    rows.push(["GitHub", `<a href="${esc(L.github)}" target="_blank" rel="noopener">${esc(L.github.replace("https://", ""))}</a>`]);
    if (L.email) rows.push(["Email", `<span>${esc(L.email)}</span><button class="copy-btn" data-copy="${esc(L.email)}">copy</button>`]);
    if (L.linkedin) rows.push(["LinkedIn", `<a href="${esc(L.linkedin)}" target="_blank" rel="noopener">${esc(L.linkedin.replace(/^https?:\/\/(www\.)?/, ""))}</a>`]);
    if (L.cv) rows.push(["CV", `<a href="${esc(L.cv)}" target="_blank" rel="noopener">Download CV ↗</a>`]);
    rows.push(["Based in", esc(L.based)]);
    if (S.guide) rows.push(["Message", `<button class="msg-btn" type="button">Send a message with ${esc(S.guide.name)} the robot ✉</button>`]);
    $("#screen-contact .contact-body").innerHTML = rows.map(([k, v]) => `<div class="contact-row"><span class="k">${k}</span><span class="v">${v}</span></div>`).join("");
    document.addEventListener("click", (e) => {
      if (e.target.closest(".msg-btn")) document.dispatchEvent(new CustomEvent("guide:contact"));
    });
    document.addEventListener("click", async (e) => {
      const b = e.target.closest(".copy-btn");
      if (!b) return;
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "copied"; }
      catch { b.textContent = "select & copy"; }
      setTimeout(() => (b.textContent = "copy"), 1800);
    });
  }

  function renderAll() {
    bindings(); about(); projects(); skills(); hackathons(); achievements();
    experience(); education(); now(); contact(); loadRepos();
  }

  window.Render = { renderAll };
})();
