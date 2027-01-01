// Sunwit site. No libraries, no tracking, nothing saved in the browser.
document.documentElement.classList.add("js");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The top bar gets a dark backing once the page has scrolled, so it reads over every colour.
(function () {
  const nav = document.getElementById("nav");
  if (!nav) return;
  const set = () => nav.classList.toggle("is-stuck", window.scrollY > 24);
  set();
  window.addEventListener("scroll", set, { passive: true });
})();

// Sections ease in once, the first time they are seen.
(function () {
  const els = document.querySelectorAll(".reveal");
  if (calm || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
  const io = new IntersectionObserver((hits) => {
    let n = 0;
    hits.forEach((h) => {
      if (!h.isIntersecting) return;
      const el = h.target, d = n++ * 90;
      el.style.transitionDelay = d + "ms"; el.classList.add("is-in"); io.unobserve(el);
      setTimeout(() => { el.style.transitionDelay = ""; el.classList.add("is-done"); }, 1300 + d);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });
  els.forEach((e) => io.observe(e));
})();

// The opening moment plays once: the question rises in word by word, three seconds tick, the line arrives in the bar.
// Every word is laid out before it shows, so nothing jumps to a new line while it plays.
(function () {
  const q = document.getElementById("heroQ"), a = document.getElementById("heroA");
  const them = document.getElementById("heroThem"), say = document.getElementById("heroSay");
  const acts = document.querySelector("#heroBar .bar-actions"), dots = document.querySelector("#heroPause .dots");
  const pause = document.getElementById("heroPause");
  if (!q || !a || !them || !say || !acts || calm) return;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const split = (el) => {
    const words = el.textContent.trim().split(/\s+/), out = [];
    el.textContent = "";
    words.forEach((word, i) => {
      const w = document.createElement("span"); w.className = "w";
      const s = document.createElement("span"); s.textContent = word;
      w.appendChild(s); el.appendChild(w); out.push(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return out;
  };
  q.classList.add("hero-words"); a.classList.add("hero-words", "hero-fade");
  const qWords = split(q), aWords = split(a);
  [them, say, acts, pause].forEach((e) => e && e.classList.add("is-waiting"));
  (async () => {
    await wait(350);
    for (const s of qWords) { s.classList.add("on"); await wait(120); }
    await wait(250);
    if (pause) pause.classList.remove("is-waiting");
    them.classList.remove("is-waiting");
    if (dots) dots.classList.add("is-ticking");
    await wait(1000);
    say.classList.remove("is-waiting");
    await wait(200);
    for (const s of aWords) { s.classList.add("on"); await wait(55); }
    await wait(150);
    acts.classList.remove("is-waiting");
  })();
})();

// Real lines: pick a moment, then change the line the way the app's buttons do.
(function () {
  const LINES = {
    meeting: { q: "Why did the launch slip by a month?", base: "We found a data bug in testing and chose to fix it first.", short: "A data bug. We fixed it before launch.", detail: "We found a data bug in testing. Fixing it took three weeks, and the new date is March 4.", example: "Think of it like a recall. Better before launch than after." },
    interview: { q: "Tell me about a time a project went wrong.", base: "Our demo kept timing out. I found the slow database calls and fixed them.", short: "Our demo timed out. I fixed the slow calls.", detail: "Our demo kept timing out. I found the slow database calls, cached them, and wrote a checklist so it never slipped again.", example: "Another time, I shipped two weeks late. Now I set a halfway check." },
    sales: { q: "Your price is higher than the others.", base: "It is. Here is what the extra covers.", short: "Yes, and it includes setup.", detail: "It is higher. That covers setup, training and a named contact, which the others charge for.", example: "One client paid less elsewhere, then paid again for setup." },
    viva: { q: "Why did you choose this method?", base: "It fit my data best. Two others broke on it.", short: "It fit my data best.", detail: "My data was small and uneven. This method handles that, and the two others I tried did not.", example: "For example, the first method failed on the 2019 sample." },
    class: { q: "Can someone explain what this term means?", base: "It means the change you get from one more unit.", short: "The change from one more unit.", detail: "It means the change you get from one more unit. Slide 12 shows it as the slope of the curve.", example: "Like the extra cost of making one more cup of coffee." }
  };
  const qEl = document.getElementById("lineQ"), aEl = document.getElementById("lineA");
  const tabs = Array.from(document.querySelectorAll(".lines-tabs .tab"));
  const keys = Array.from(document.querySelectorAll(".tweaks .key"));
  if (!qEl || !aEl || !tabs.length) return;
  let k = "meeting", v = "base";
  const quote = (s) => "\u201C" + s + "\u201D";
  const show = (fade) => {
    const put = () => { qEl.textContent = quote(LINES[k].q); aEl.textContent = quote(LINES[k][v]); aEl.classList.remove("is-swapping"); };
    if (fade && !calm) { aEl.classList.add("is-swapping"); setTimeout(put, 180); } else put();
    tabs.forEach((t) => { const on = t.dataset.k === k; t.classList.toggle("is-on", on); t.setAttribute("aria-selected", on ? "true" : "false"); });
    keys.forEach((b) => { const on = b.dataset.v === v; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { k = t.dataset.k; v = "base"; show(true); });
    t.addEventListener("keydown", (e) => {
      const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus(); next.click();
    });
  });
  keys.forEach((b) => b.addEventListener("click", () => { v = b.dataset.v; show(true); }));
  show(false);
})();

// Waitlist: posts to the licence server, which stores it for the admin "Waiting list" tab.
(function () {
  const API = "https://sunday-meeting-licence.sunday-meeting-licence.workers.dev/v1/waitlist";
  const form = document.getElementById("waitlistForm");
  if (!form) return;
  const msg = document.getElementById("wlStatus"), email = document.getElementById("wlEmail");
  const fix = document.getElementById("wlFix"), btn = document.getElementById("wlSubmit");
  const LABEL = "Save my spot";
  const say = (text, isError) => { msg.textContent = text; msg.classList.toggle("is-error", Boolean(isError)); };

  if (/Windows/i.test(navigator.userAgent)) {
    const win = form.querySelector('input[name="platform"][value="win"]');
    if (win) win.checked = true;
  }

  const TYPOS = { "gmial.com": "gmail.com", "gamil.com": "gmail.com", "gmai.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com", "hotmial.com": "hotmail.com", "hotmail.co": "hotmail.com", "outlok.com": "outlook.com", "yaho.com": "yahoo.com", "yahoo.co": "yahoo.com", "icloud.co": "icloud.com" };
  function checkTypo() {
    const val = email.value.trim(), at = val.lastIndexOf("@");
    const better = TYPOS[at > 0 ? val.slice(at + 1).toLowerCase() : ""];
    if (!better) { fix.hidden = true; fix.textContent = ""; return; }
    const fixed = val.slice(0, at + 1) + better;
    fix.textContent = "Did you mean ";
    const b = document.createElement("button");
    b.type = "button"; b.textContent = fixed;
    b.addEventListener("click", () => { email.value = fixed; fix.hidden = true; email.focus(); });
    fix.appendChild(b); fix.appendChild(document.createTextNode("?"));
    fix.hidden = false;
  }
  email.addEventListener("blur", checkTypo);
  email.addEventListener("input", () => { email.removeAttribute("aria-invalid"); if (!fix.hidden) checkTypo(); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const data = { email: String(f.get("email") || "").trim(), use: f.get("use") || "other", platform: f.get("platform") || "other", website: f.get("website") || "" };
    const bad = (text) => { email.setAttribute("aria-invalid", "true"); say(text, true); email.focus(); };
    if (!data.email) return bad("Add your email so we can send your code.");
    if (!data.email.includes("@")) return bad("That email is missing the @. Try name@gmail.com.");
    if (!/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(data.email)) return bad("That email is missing a part after the @, like gmail.com.");
    btn.disabled = true; btn.textContent = "Saving your spot…"; say("");
    try {
      const r = await fetch(API, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) { form.classList.add("done"); say("You're on the list. When your spot opens, we'll email your code for the free trial."); }
      else say(d.message || "That didn't go through. Try again in a minute.", true);
    } catch (err) {
      say("We couldn't reach our server. Check your internet, then press Save my spot again.", true);
    } finally { btn.disabled = false; btn.textContent = LABEL; }
  });
})();

// Headlines rise in word by word. Screen readers get the plain sentence.
(function () {
  if (calm) return;
  document.querySelectorAll("h1.promise, main h2").forEach((h) => {
    const label = h.textContent.replace(/\s+/g, " ").trim();
    let i = 0;
    Array.from(h.childNodes).forEach((node) => {
      if (node.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part.trim()) { if (part) frag.appendChild(document.createTextNode(" ")); return; }
        const w = document.createElement("span"); w.className = "w"; w.setAttribute("aria-hidden", "true");
        const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--i", i++);
        w.appendChild(s); frag.appendChild(w);
      });
      h.replaceChild(frag, node);
    });
    h.setAttribute("aria-label", label);
  });
})();

// The sun follows the scroll: it climbs at dawn, sinks at dusk, and a thin line across the top shows how far down the day you are.
(function () {
  if (calm) return;
  const root = document.documentElement, dawn = document.querySelector(".dawn"), lines = document.querySelector(".day-lines");
  const clamp = (v) => Math.max(0, Math.min(1, v));
  let queued = false;
  const paint = () => {
    queued = false;
    const vh = window.innerHeight, max = root.scrollHeight - vh;
    root.style.setProperty("--p", max > 0 ? clamp(window.scrollY / max).toFixed(4) : "0");
    if (dawn) root.style.setProperty("--rise", clamp(window.scrollY / dawn.offsetHeight).toFixed(4));
    if (lines) root.style.setProperty("--set", clamp((vh - lines.getBoundingClientRect().bottom) / vh + 0.35).toFixed(4));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  paint();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
})();

// Assisted scrolling, strict: the page only ever rests on a fixed list of stops.
// One scroll, swipe or key press moves exactly one stop. Tall sections get extra stops so nothing is skipped.
(function () {
  const NAV = 68;
  const MAIN = [[".dawn", 0], [".day:not(.day-lines)", 68], [".day-lines h2", 112], [".dusk h2", 112], ["#privacy h2", 112], ["#faq", 112], [".closing", 96]];
  const EXTRA = ".lines, .tile, .half, .qa, .closing form, footer";
  let raf = 0, gliding = false, home = 0, idle = 0, touching = false, lastT = 0, lastAbs = 0, endT = 0, stepT = 0, low = 0;
  const maxY = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  // offsetTop ignores the reveal animations' transforms, so stops do not shift while things fade in
  const absTop = (el) => { let y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; };
  const topOf = (el, off) => Math.max(0, Math.min(maxY(), Math.round(absTop(el) - off)));
  const stops = () => {
    const vh = window.innerHeight, max = maxY(), step = Math.max(200, vh - NAV - 60);
    const mains = [];
    MAIN.forEach(([s, off]) => { const el = document.querySelector(s); if (el) mains.push(topOf(el, off)); });
    mains.push(max);
    mains.sort((a, b) => a - b);
    const cands = Array.from(document.querySelectorAll(window.innerWidth <= 720 ? EXTRA + ", .bubble-say" : EXTRA)).map((el) => topOf(el, NAV + 16)).sort((a, b) => a - b);
    const out = [];
    mains.forEach((b, i) => {
      let cur = i ? mains[i - 1] : 0;
      if (!i && b > 0) out.push(0);
      // on a phone an extra stop is never a short hop from its neighbours: when what is left is only a little more than one
      // screen, it is split in half instead of leaving a sliver for the last step
      const phone = window.innerWidth <= 720, gap = phone ? Math.max(80, Math.round(vh * 0.3)) : 80;
      while (b - cur > (cur === (i ? mains[i - 1] : 0) ? vh - 24 : step)) {
        const fit = cands.filter((c) => (phone ? c >= cur + gap : c > cur + 80) && c <= cur + step && (phone ? b - c >= gap : c < b - 80));
        const next = fit.length ? fit[fit.length - 1] : phone && b - cur <= step + gap ? Math.round(cur + (b - cur) / 2) : cur + step;
        if (!phone && b - next < 80) break;
        out.push(next); cur = next;
      }
      out.push(b);
    });
    return out.filter((v, i) => !i || v - out[i - 1] > 40);
  };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; gliding = false; endT = performance.now(); };
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const go = (to) => {
    stop(); home = to;
    const from = window.scrollY, dist = to - from;
    if (Math.abs(dist) < 2) return;
    if (calm) { window.scrollTo({ top: to, behavior: "instant" }); return; }
    const time = Math.min(600, 380 + Math.abs(dist) * 0.25), t0 = performance.now();
    gliding = true;
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / time);
      window.scrollTo({ top: from + dist * ease(t), behavior: "instant" });
      if (t < 1) raf = requestAnimationFrame(tick); else stop();
    };
    raf = requestAnimationFrame(tick);
  };
  const move = (dir) => {
    const s = stops(), y = gliding ? home : window.scrollY;
    const to = dir > 0 ? s.find((v) => v > y + 8) : s.slice().reverse().find((v) => v < y - 8);
    if (to !== undefined) go(to);
  };
  // anything that is not a wheel or key (finger swipe, scrollbar, a menu link): settle on a stop as soon as it ends
  const settle = () => {
    if (touching || gliding) return;
    const s = stops(), y = window.scrollY;
    if (s.some((v) => Math.abs(v - y) <= 8)) { home = s.find((v) => Math.abs(v - y) <= 8); return; }
    let to;
    if (Math.abs(y - home) < 40) to = home;
    else if (y > home) to = s.find((v) => v >= y);
    else to = s.slice().reverse().find((v) => v <= y);
    go(to === undefined ? s[s.length - 1] : to);
  };
  window.addEventListener("wheel", (e) => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const now = performance.now(), abs = Math.abs(e.deltaY), gap = now - lastT;
    // a trackpad keeps sending "coasting" events for a second or more after the fingers lift; those must not count as a new scroll.
    // new scroll = a clear pause, a sharp speed-up after the last move has finished, or the next click of a real mouse wheel
    const settled = !gliding && now - endT > 60;
    low = gap > 160 ? abs : Math.min(low, abs);
    const mouse = e.deltaMode !== 0 || (e.wheelDeltaY && e.wheelDeltaY % 120 === 0 && abs >= 100);
    const fresh = gap > 160 || (settled && now - stepT > 550 && abs > low * 2 + 14) || (settled && mouse);
    lastT = now; lastAbs = abs;
    if (gliding || abs < 4 || !fresh) return;
    stepT = now; low = abs;
    move(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  window.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const el = document.activeElement, tag = el && el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (el && el.isContentEditable)) return;
    if (el && el.closest && el.closest('[role="tablist"]') && e.key !== "PageDown" && e.key !== "PageUp") return;
    const k = e.key;
    if (k === " " && (tag === "BUTTON" || tag === "A")) return;
    let dir = 0;
    if (k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey)) dir = 1;
    else if (k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey)) dir = -1;
    else if (k === "Home") { e.preventDefault(); go(0); return; }
    else if (k === "End") { e.preventDefault(); go(maxY()); return; }
    if (!dir) return;
    e.preventDefault(); move(dir);
  });
  // a menu link always lands on the stop nearest its section, so repeat clicks cannot end in two places
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1), el = id ? document.getElementById(id) : null;
    if (id && !el) return;
    e.preventDefault();
    clearTimeout(idle);
    const want = el && id !== "top" ? topOf(el, 36) : 0;
    const to = stops().reduce((best, v) => (Math.abs(v - want) < Math.abs(best - want) ? v : best));
    if (history.replaceState) history.replaceState(null, "", id ? "#" + id : location.pathname + location.search);
    go(to);
  });
  window.addEventListener("scroll", () => { if (gliding) return; clearTimeout(idle); idle = setTimeout(settle, 130); }, { passive: true });
  window.addEventListener("touchstart", () => { touching = true; stop(); clearTimeout(idle); }, { passive: true });
  ["touchend", "touchcancel"].forEach((ev) => window.addEventListener(ev, () => { touching = false; clearTimeout(idle); idle = setTimeout(settle, 160); }, { passive: true }));
  window.addEventListener("resize", () => { clearTimeout(idle); idle = setTimeout(settle, 200); });
  window.addEventListener("load", () => setTimeout(settle, 60));
})();

// Before / during / after: one compact picker instead of six stacked panels. Without scripts the six panels still show in full.
(function () {
  const box = document.querySelector(".dusk .tiles");
  if (!box) return;
  const tiles = Array.from(box.querySelectorAll(".tile"));
  const list = document.createElement("div");
  list.className = "feat-list"; list.setAttribute("role", "tablist"); list.setAttribute("aria-label", "What Sunwit does");
  const tabs = tiles.map((tile, i) => {
    const phase = tile.querySelector(".label").textContent.replace(" the call", ""), title = tile.querySelector("h3").textContent;
    const b = document.createElement("button");
    b.type = "button"; b.className = "feat-tab"; b.id = "feat-tab-" + i; b.setAttribute("role", "tab");
    b.innerHTML = "<span></span><b></b>"; b.firstChild.textContent = phase; b.lastChild.textContent = title.replace(/\.$/, "");
    tile.id = "feat-panel-" + i; tile.setAttribute("role", "tabpanel"); tile.setAttribute("aria-labelledby", b.id); b.setAttribute("aria-controls", tile.id);
    tile.classList.add("is-in", "is-done"); tile.style.transitionDelay = "";
    list.appendChild(b);
    return b;
  });
  const pick = (n, focus) => {
    tabs.forEach((b, i) => { const on = i === n; b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; tiles[i].classList.toggle("is-on", on); tiles[i].hidden = !on; });
    if (focus) tabs[n].focus();
  };
  tabs.forEach((b, i) => {
    b.addEventListener("click", () => pick(i));
    b.addEventListener("keydown", (e) => {
      const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault(); pick((i + step + tabs.length) % tabs.length, true);
    });
  });
  box.insertBefore(list, box.firstChild);
  box.classList.add("feat");
  pick(1);
})();

// On a phone the pickers are one row you swipe sideways: a picked chip slides fully into its row.
document.addEventListener("click", (e) => {
  const chip = e.target.closest && e.target.closest(".lines-tabs .tab, .feat-list .feat-tab");
  const row = chip && chip.parentElement;
  if (!row || row.scrollWidth <= row.clientWidth + 1) return;
  const left = chip.offsetLeft - row.offsetLeft - 18, over = chip.offsetLeft - row.offsetLeft + chip.offsetWidth + 52 - row.clientWidth;
  const to = row.scrollLeft > left ? left : row.scrollLeft < over ? over : row.scrollLeft;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  row.scrollTo({ left: Math.max(0, to), behavior: still ? "auto" : "smooth" });
});
