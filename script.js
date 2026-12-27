const SCENARIOS = {
  interview: {
    modeChip: "Job interview",
    them: "Tell me about a time a project didn't go as planned and what you changed afterward.",
    you: "Sure. Last term our class project kept timing out before the demo...",
    sayCue:
      "\"Our demo kept timing out. I found the slow database calls, cached them, and wrote a checklist so it never slipped again.\"",
    cameraCue:
      "From the code on screen: getStudentSchedule() asks the database once per course. One joined query fixes it, and the page loads in well under a second."
  },
  viva: {
    modeChip: "Viva practice",
    them: "Why did you choose interviews over a survey for this study?",
    you: "Mainly because I needed the reasons behind the answers...",
    sayCue:
      "\"With 14 people, depth mattered more than reach. Interviews let me ask follow-up questions a survey never could.\"",
    cameraCue:
      "From slide 7: your sample was 14 students from two schools. Say that up front, then explain why it was enough."
  },
  class: {
    modeChip: "Lecture or class",
    them: "Look at the recurrence relation on this slide. What happens to the branching factor at depth k?",
    you: "Let me double-check the substitution step...",
    sayCue:
      "\"At depth k there are 2^k subproblems, each of size n / 2^k, so the work per level stays O(n) across log n levels.\"",
    cameraCue:
      "From the slide: T(n) = 2T(n/2) + cn works out to O(n log n). Each level does n work, and there are log n levels."
  },
  meeting: {
    modeChip: "General meeting",
    them: "Can we ship the new sign-up page this week, or is testing still open?",
    you: "Testing is nearly done. Two items left on the list...",
    sayCue:
      "\"Testing is done on both browsers, so we can ship Thursday and collect feedback next week.\"",
    cameraCue:
      "From the checklist on screen: two items left. Check the error message wording and the mobile layout."
  }
};

const MODES = {
  job: {
    title: "Job interview",
    tone: "Short and easy to say out loud",
    badge: "Uses your CV and About me",
    simThem: "“Tell me about a time a project went wrong. What did you change?”",
    simCue: "“Our demo kept timing out. I found the slow database calls, cached them, and wrote a checklist so it never slipped again.”",
    desc: "Lines built from your background, your projects and the role, so they sound like you.",
    tip: "Tip: Paste your best CV points into About me and add the job post before the call."
  },
  viva: {
    title: "Viva practice",
    tone: "Practice for defending your choices",
    badge: "For practising your thesis defence",
    simThem: "“Why did you choose interviews over a survey for this study?”",
    simCue: "“With 14 people, depth mattered more than reach. Interviews let me ask follow-ups a survey never could.”",
    desc: "Practise your defence with your thesis notes, methods and key terms at hand. Hear the hard follow-ups before the real day.",
    tip: "Tip: Add your abstract or slide notes to the mode, then open Rehearse for practice questions."
  },
  lecture: {
    title: "Lecture or class",
    tone: "Clear, step by step",
    badge: "Live help with slides",
    simThem: "“Notice how the recurrence branches at depth k. What happens to the total work per level?”",
    simCue: "“At depth k there are 2^k pieces, each of size n / 2^k, so every level still does about n work.”",
    desc: "Keep up with hard terms, follow the steps on shared slides, and get a line when the teacher asks you.",
    tip: "Tip: Press Screenshot when a hard formula or chart is on screen."
  },
  general: {
    title: "General meeting",
    tone: "Calm, with clear next steps",
    badge: "Notes and next steps",
    simThem: "“Can we lock the Friday release today, or wait on testing?”",
    simCue: "“Testing is done, so we can lock it today and gather feedback next week.”",
    desc: "Follows both sides of everyday team calls, gives you a line when you are put on the spot, and writes the notes and next steps after.",
    tip: "Tip: Press Start at the beginning and End afterward. Your notes are saved on your computer."
  },
  sales: {
    title: "Sales or client call",
    tone: "Sticks to your facts",
    badge: "Your product notes at hand",
    simThem: "“Does the starter plan include setup help, or is that extra?”",
    simCue: "“Setup help is included for the first month. After that it is an add-on, and I can send the price sheet today.”",
    desc: "Keeps your product sheet, prices and limits in reach, so your numbers stay right on the spot.",
    tip: "Tip: Add a short FAQ or price sheet so your lines stick to what you really offer."
  }
};

let promoElapsed = 0;
let promoPlaying = true;
let promoInView = true;

(function initHeroPromoPlayer() {
  const player = document.getElementById("heroPromoPlayer");
  const stage = document.getElementById("promoStage");
  if (!player || !stage) return;

  const DURATION = 24000;
  const SCENE_ENDS = [4500, 9500, 15000, 19500, 24000];

  const scenes = Array.from(player.querySelectorAll(".promo-scene"));

  const s1Wave = document.getElementById("promoS1Wave");
  const s1Timer = document.getElementById("promoS1Timer");
  const s1Quote = document.getElementById("promoS1Quote");
  const s2WaveYou = document.getElementById("promoS2WaveYou");
  const s2WaveThem = document.getElementById("promoS2WaveThem");
  const s2Line1 = document.getElementById("promoS2Line1");
  const s2Line2 = document.getElementById("promoS2Line2");
  const s2KeyBar = document.getElementById("promoS2KeyBar");
  const s3CueStream = document.getElementById("promoS3CueStream");
  const s3KeyBar = document.getElementById("promoS3KeyBar");
  const s4Shutter = document.getElementById("promoS4Shutter");
  const s4CueStream = document.getElementById("promoS4CueStream");
  const s4KeyBar = document.getElementById("promoS4KeyBar");

  const Q_WORDS = "“Tell me about a time a project went wrong. What did you change?”".split(" ");
  const S3_WORDS = "“The simple version failed in testing, so I picked the one that held up, then wrote down why so the team could check it.”".split(" ");
  const S4_WORDS = "From the slide: sign-ups doubled after the March change. Lead with that number, then explain why.".split(" ");

  function makeBars(el, count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const b = document.createElement("span");
      b.className = "wb";
      el.appendChild(b);
      arr.push(b);
    }
    return arr;
  }

  function makeWordSpans(el, words) {
    return words.map((w, idx) => {
      const sp = document.createElement("span");
      sp.className = "promo-cw";
      sp.textContent = idx < words.length - 1 ? w + " " : w;
      el.appendChild(sp);
      return sp;
    });
  }

  const s1Bars = s1Wave ? makeBars(s1Wave, 10) : [];
  const s2YouBars = s2WaveYou ? makeBars(s2WaveYou, 12) : [];
  const s2ThemBars = s2WaveThem ? makeBars(s2WaveThem, 12) : [];
  const s3Spans = s3CueStream ? makeWordSpans(s3CueStream, S3_WORDS) : [];
  const s4Spans = s4CueStream ? makeWordSpans(s4CueStream, S4_WORDS) : [];

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function paintWave(bars, ms, energy, offset) {
    const p = ms * 0.011;
    for (let i = 0; i < bars.length; i++) {
      const h = 4 + energy * (6 + 8 * Math.abs(Math.sin(p + i * 0.7 + offset) * Math.cos(p * 0.45 + i)));
      bars[i].style.height = h.toFixed(1) + "px";
    }
  }

  function paintSpoken(spans, prog) {
    const activeIdx = Math.floor(clamp01(prog) * spans.length);
    for (let i = 0; i < spans.length; i++) {
      spans[i].classList.toggle("is-spoken", i < activeIdx);
      spans[i].classList.toggle("is-active", i === activeIdx && prog > 0 && prog < 1);
    }
  }

  function setSceneForTime(ms) {
    let idx = SCENE_ENDS.findIndex((end) => ms < end);
    if (idx === -1) idx = scenes.length - 1;
    scenes.forEach((s, i) => s.classList.toggle("is-active", i === idx));

    if (s1Timer) s1Timer.textContent = "00:" + String(12 + Math.floor(ms / 1000)).padStart(2, "0");
    paintWave(s1Bars, ms, ms < 4200 ? 1.0 : 0.35, 0);
    if (s1Quote) {
      const qCount = Math.floor(clamp01((ms - 250) / 3400) * Q_WORDS.length);
      s1Quote.innerHTML = Q_WORDS.slice(0, qCount).join(" ") + (ms < 4300 ? '<span class="promo-caret"></span>' : "");
    }

    paintWave(s2ThemBars, ms, ms >= 4500 && ms < 7200 ? 1.0 : 0.35, 0.4);
    paintWave(s2YouBars, ms, ms >= 6400 && ms < 9500 ? 1.0 : 0.3, 1.9);
    const showLine1 = ms >= 4750;
    const showLine2 = ms >= 6550;
    if (s2Line1) {
      s2Line1.style.opacity = showLine1 ? "1" : "0.18";
      s2Line1.style.transform = showLine1 ? "translateY(0)" : "translateY(4px)";
    }
    if (s2Line2) {
      s2Line2.style.opacity = showLine2 ? "1" : "0.18";
      s2Line2.style.transform = showLine2 ? "translateY(0)" : "translateY(4px)";
    }
    if (s2KeyBar) s2KeyBar.classList.toggle("is-dip", ms >= 4650 && ms <= 5350);

    paintSpoken(s3Spans, clamp01((ms - 9800) / 4800));
    if (s3KeyBar) s3KeyBar.classList.toggle("is-dip", ms >= 9650 && ms <= 10350);

    if (s4Shutter) {
      if (ms >= 15050 && ms <= 15550) {
        s4Shutter.style.opacity = (Math.sin(((ms - 15050) / 500) * Math.PI) * 0.85).toFixed(3);
      } else {
        s4Shutter.style.opacity = "0";
      }
    }
    paintSpoken(s4Spans, clamp01((ms - 15450) / 3750));
    if (s4KeyBar) s4KeyBar.classList.toggle("is-dip", ms >= 15150 && ms <= 15850);
  }

  let lastTs = performance.now();
  function tick(now) {
    const dt = now - lastTs;
    lastTs = now;
    if (promoPlaying && promoInView && !document.hidden) {
      promoElapsed = (promoElapsed + dt) % DURATION;
      setSceneForTime(promoElapsed);
    }
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          promoInView = entry.isIntersecting;
        });
      },
      { threshold: 0.15 }
    );
    obs.observe(player);
  }

  setSceneForTime(0);
  requestAnimationFrame(tick);
})();

const modeTitle = document.getElementById("modeTitle");
const modeTone = document.getElementById("modeTone");
const modeBadge = document.getElementById("modeBadge");
const modeSimQuestion = document.getElementById("modeSimQuestion");
const modeSimCue = document.getElementById("modeSimCue");
const modeDetail = document.getElementById("modeDetail");
const modeDesc = document.getElementById("modeDesc");
const modeTip = document.getElementById("modeTip");

document.querySelectorAll(".mode-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".mode-pill").forEach((p) => {
      p.classList.remove("is-active");
      p.setAttribute("aria-selected", "false");
    });
    pill.classList.add("is-active");
    pill.setAttribute("aria-selected", "true");

    const mode = MODES[pill.dataset.mode];
    if (!mode) return;
    if (modeDetail) {
      modeDetail.classList.remove("is-switching");
      void modeDetail.offsetWidth;
      modeDetail.classList.add("is-switching");
    }
    if (modeTone) modeTone.textContent = mode.tone;
    if (modeTitle) modeTitle.textContent = mode.title;
    if (modeBadge) modeBadge.textContent = mode.badge;
    if (modeSimQuestion) modeSimQuestion.textContent = mode.simThem;
    if (modeSimCue) modeSimCue.textContent = mode.simCue;
    if (modeDesc) modeDesc.textContent = mode.desc;
    if (modeTip) modeTip.innerHTML = `<strong>${mode.tip.split(":")[0]}:</strong>${mode.tip.split(":").slice(1).join(":")}`;
  });
});

// Hero promo player initializes above; Modes section below handles #modeTitle/#modePill.

/* Dynamic Transparent Navbar + Scroll Progress + Active Section + Shockwave Theme Transition */
const siteHeader = document.getElementById("siteHeader");
const navItems = Array.from(document.querySelectorAll(".nav-item"));
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const mobileMenu = document.getElementById("mobileMenu");
const themeToggle = document.getElementById("themeToggle");
const themeShockwave = document.getElementById("themeShockwave");

if ("IntersectionObserver" in window && navItems.length > 0) {
  const sections = navItems.map((item) => document.getElementById(item.dataset.section)).filter(Boolean);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeId = entry.target.id;
        navItems.forEach((item) => {
          item.classList.toggle("is-active", item.dataset.section === activeId);
        });
      });
    },
    {
      rootMargin: "-28% 0px -55% 0px",
      threshold: 0.05
    }
  );

  sections.forEach((sec) => observer.observe(sec));
}

if (mobileMenuBtn && mobileMenu) {
  mobileMenuBtn.addEventListener("click", () => {
    const isOpen = mobileMenuBtn.getAttribute("aria-expanded") === "true";
    mobileMenuBtn.setAttribute("aria-expanded", String(!isOpen));
    mobileMenu.hidden = isOpen;
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenuBtn.setAttribute("aria-expanded", "false");
      mobileMenu.hidden = true;
    });
  });
}

let themeTransitionTimer = null;
const savedTheme = localStorage.getItem("sunwit-theme");
if (savedTheme === "light" || savedTheme === "dark") {
  document.documentElement.setAttribute("data-theme", savedTheme);
} else {
  // No choice saved: follow the computer's setting, so every [data-theme] rule applies.
  const sysDark = window.matchMedia("(prefers-color-scheme: dark)");
  const followSystem = () => {
    if (!localStorage.getItem("sunwit-theme")) {
      document.documentElement.setAttribute("data-theme", sysDark.matches ? "dark" : "light");
    }
  };
  followSystem();
  sysDark.addEventListener("change", followSystem);
}

function getNextTheme() {
  const currentAttr = document.documentElement.getAttribute("data-theme");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDarkNow = currentAttr ? currentAttr === "dark" : systemDark;
  return isDarkNow ? "light" : "dark";
}

function applyThemeChoice(nextTheme) {
  document.documentElement.setAttribute("data-theme", nextTheme);
  localStorage.setItem("sunwit-theme", nextTheme);
}

function playShockwaveRing(originX, originY, maxRadius) {
  if (!themeShockwave || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  themeShockwave.style.left = `${originX}px`;
  themeShockwave.style.top = `${originY}px`;
  themeShockwave.getAnimations().forEach((a) => a.cancel());
  themeShockwave.animate(
    [
      { opacity: 0.9, transform: "translate(-50%, -50%) scale(0)" },
      { opacity: 0.45, offset: 0.55 },
      { opacity: 0, transform: `translate(-50%, -50%) scale(${Math.ceil(maxRadius / 12)})` }
    ],
    {
      duration: 950,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)"
    }
  );
}

function toggleThemeWithShockwave(event) {
  const trigger = event.currentTarget;
  const rect = trigger.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height / 2;
  const maxRadius = Math.hypot(
    Math.max(originX, window.innerWidth - originX),
    Math.max(originY, window.innerHeight - originY)
  );
  const nextTheme = getNextTheme();
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  playShockwaveRing(originX, originY, maxRadius);

  if (typeof document.startViewTransition === "function" && !prefersReduced) {
    try {
      const transition = document.startViewTransition(() => {
        applyThemeChoice(nextTheme);
      });
      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${originX}px ${originY}px)`,
              `circle(${Math.ceil(maxRadius)}px at ${originX}px ${originY}px)`
            ]
          },
          {
            duration: 950,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)"
          }
        );
      }).catch(() => {});
      return;
    } catch (_) {
      // Fall through to synchronized CSS transition fallback
    }
  }

  const root = document.documentElement;
  root.classList.add("theme-transitioning");
  window.clearTimeout(themeTransitionTimer);
  requestAnimationFrame(() => applyThemeChoice(nextTheme));
  themeTransitionTimer = window.setTimeout(() => {
    root.classList.remove("theme-transitioning");
  }, 940);
}

if (themeToggle) {
  themeToggle.addEventListener("click", toggleThemeWithShockwave);
}

/* Dual-Track Alternating Speech-Cadence Waveform + Word-Following Cue Card (#how-it-works) */
(function initHowItWorksBento() {
  const waveThem = document.getElementById("waveThem");
  const waveYou = document.getElementById("waveYou");
  const turnPill = document.getElementById("turnPill");
  const turnLabel = document.getElementById("turnLabel");
  const bentoSayBtn = document.getElementById("bentoSayBtn");
  const bentoCamBtn = document.getElementById("bentoCamBtn");
  const bentoModeChip = document.getElementById("bentoModeChip");
  const bentoScreenBadge = document.getElementById("bentoScreenBadge");
  const bentoCueWords = document.getElementById("bentoCueWords");

  if (!waveThem || !waveYou || !bentoCueWords) return;

  const BAR_COUNT = 38;
  const BAR_STEP_PX = 9; // 4px bar + 5px gap
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function buildTrack(container, cls) {
    const rail = document.createElement("div");
    rail.className = "wave-rail";
    const bars = [];
    for (let i = 0; i < BAR_COUNT; i++) {
      const bar = document.createElement("span");
      bar.className = `wave-bar ${cls}`;
      rail.appendChild(bar);
      bars.push(bar);
    }
    container.appendChild(rail);
    return { rail, bars, heights: new Array(BAR_COUNT).fill(0.14) };
  }

  const themTrack = buildTrack(waveThem, "wave-them-bar");
  const youTrack = buildTrack(waveYou, "wave-you-bar");

  let shiftPx = 0;
  let sampleClock = 0;
  let lastTurn = "";

  function sampleSpeechAmplitude(t, speakerOffset) {
    // Alternates natural speaking turns (~4.5s Them, ~4.5s You) with realistic pauses between bursts
    const cycle = ((t + speakerOffset) % 9.2);
    if (cycle > 4.2) return 0.12; // quiet pause while the other person speaks
    const syllable = Math.abs(Math.sin(t * 7.4 + speakerOffset) * Math.cos(t * 3.1 + speakerOffset * 0.7));
    return Math.min(1, 0.22 + syllable * 0.78);
  }

  function renderBars(track, activeColor) {
    for (let i = 0; i < BAR_COUNT; i++) {
      const amp = track.heights[i];
      const px = Math.round(4 + amp * 28);
      const alpha = (0.28 + amp * 0.68).toFixed(2);
      const bar = track.bars[i];
      bar.style.height = `${px}px`;
      bar.style.background = activeColor.replace("ALPHA", alpha);
    }
  }

  if (prefersReduced) {
    for (let i = 0; i < BAR_COUNT; i++) {
      themTrack.heights[i] = i > 10 && i < 28 ? 0.45 + Math.sin(i) * 0.25 : 0.14;
      youTrack.heights[i] = i < 10 || i > 29 ? 0.42 + Math.cos(i) * 0.2 : 0.14;
    }
    renderBars(themTrack, "rgba(143, 208, 255, ALPHA)");
    renderBars(youTrack, "rgba(255, 240, 216, ALPHA)");
  } else {
    let lastTime = performance.now();
    function tickWaveform(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!document.hidden) {
        shiftPx += dt * 36;

        while (shiftPx >= BAR_STEP_PX) {
          shiftPx -= BAR_STEP_PX;
          sampleClock += 0.22;
          themTrack.heights.shift();
          themTrack.heights.push(sampleSpeechAmplitude(sampleClock, 0));
          youTrack.heights.shift();
          youTrack.heights.push(sampleSpeechAmplitude(sampleClock, 4.6));
        }

        themTrack.rail.style.transform = `translateX(${-shiftPx.toFixed(2)}px)`;
        youTrack.rail.style.transform = `translateX(${-shiftPx.toFixed(2)}px)`;
        renderBars(themTrack, "rgba(143, 208, 255, ALPHA)");
        renderBars(youTrack, "rgba(255, 240, 216, ALPHA)");

        const isYouSpeaking = (sampleClock % 9.2) > 4.6;
        const turnKey = isYouSpeaking ? "you" : "them";
        if (turnKey !== lastTurn && turnPill && turnLabel) {
          lastTurn = turnKey;
          turnPill.classList.toggle("is-you", isYouSpeaking);
          turnLabel.textContent = isYouSpeaking ? "You · mic" : "Them · call audio";
        }
      }
      requestAnimationFrame(tickWaveform);
    }
    requestAnimationFrame(tickWaveform);
  }

  // Word-following Cue Card & Camera mode toggle
  const CUE_MODES = {
    say: {
      chip: "What to say",
      showScreen: false,
      text: "“I would start with the people who use it every day, test with five of them, and fix what they trip on first.”"
    },
    camera: {
      chip: "From your screenshot",
      showScreen: true,
      text: "From the diagram on screen: the order service talks to payments twice. Point that out, then suggest one call."
    }
  };

  let wordSpans = [];
  let wordIdx = 0;

  function renderCueMode(modeKey) {
    const cfg = CUE_MODES[modeKey];
    if (bentoModeChip) bentoModeChip.textContent = cfg.chip;
    if (bentoScreenBadge) bentoScreenBadge.hidden = !cfg.showScreen;

    bentoCueWords.innerHTML = "";
    wordSpans = cfg.text.split(" ").map((word, idx, arr) => {
      const span = document.createElement("span");
      span.className = "cue-word";
      span.textContent = idx < arr.length - 1 ? `${word} ` : word;
      bentoCueWords.appendChild(span);
      return span;
    });
    wordIdx = prefersReduced ? wordSpans.length : 0;
    updateWordHighlight();
  }

  function updateWordHighlight() {
    wordSpans.forEach((span, idx) => {
      span.classList.toggle("is-spoken", idx < wordIdx);
      span.classList.toggle("is-current", idx === wordIdx);
    });
  }

  if (bentoSayBtn && bentoCamBtn) {
    bentoSayBtn.addEventListener("click", () => {
      bentoSayBtn.classList.add("is-active");
      bentoSayBtn.setAttribute("aria-selected", "true");
      bentoCamBtn.classList.remove("is-active");
      bentoCamBtn.setAttribute("aria-selected", "false");
      renderCueMode("say");
    });

    bentoCamBtn.addEventListener("click", () => {
      bentoCamBtn.classList.add("is-active");
      bentoCamBtn.setAttribute("aria-selected", "true");
      bentoSayBtn.classList.remove("is-active");
      bentoSayBtn.setAttribute("aria-selected", "false");
      renderCueMode("camera");
    });
  }

  renderCueMode("say");

  if (!prefersReduced) {
    window.setInterval(() => {
      if (document.hidden || wordSpans.length === 0) return;
      wordIdx = (wordIdx + 1) % (wordSpans.length + 4);
      updateWordHighlight();
    }, 260);
  }
})();


(function initPrivacyKeyArt() {
  const art = document.getElementById("privacyKeyArt");
  const cmdKey = document.getElementById("key3dCmd");
  const retKey = document.getElementById("key3dRet");
  const status = document.getElementById("keyArtStatus");
  if (!art || !cmdKey || !retKey || !status) return;

  let resetTimer = null;

  function triggerKey(btn, msg) {
    btn.classList.add("is-pressed");
    art.classList.add("is-fired");
    status.textContent = msg;
    window.setTimeout(() => btn.classList.remove("is-pressed"), 220);

    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(() => {
      art.classList.remove("is-fired");
      status.textContent = "Click a key. Nothing sent yet.";
    }, 2400);
  }

  cmdKey.addEventListener("click", () => {
    triggerKey(cmdKey, "Bar shown. Nothing sent.");
  });

  retKey.addEventListener("click", () => {
    triggerKey(retKey, "You pressed Say. Recent text sent, no audio.");
  });
})();


(function initPrivacyInteractives() {
  // Card 2: Draggable Screen-Share Split Slider
  const splitStage = document.getElementById("shareSplitStage");
  if (splitStage) {
    let dragging = false;
    const setSplit = (clientX) => {
      const rect = splitStage.getBoundingClientRect();
      const pct = Math.min(88, Math.max(12, ((clientX - rect.left) / rect.width) * 100));
      splitStage.style.setProperty("--split", pct.toFixed(1) + "%");
    };

    splitStage.addEventListener("pointerdown", (e) => {
      dragging = true;
      setSplit(e.clientX);
      if (splitStage.setPointerCapture) splitStage.setPointerCapture(e.pointerId);
    });
    splitStage.addEventListener("pointermove", (e) => {
      if (dragging) setSplit(e.clientX);
    });
    splitStage.addEventListener("pointerup", () => { dragging = false; });
    splitStage.addEventListener("pointercancel", () => { dragging = false; });
  }

  // Card 3: Corner-Snap Mini Window Demo
  const cornerStage = document.getElementById("cornerStage");
  const miniWin = document.getElementById("miniFloatWin");
  if (cornerStage && miniWin) {
    const btns = Array.from(cornerStage.querySelectorAll(".corner-btn"));
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const pos = btn.dataset.pos || "tl";
        miniWin.className = "mini-float-win is-" + pos;
        btns.forEach((b) => b.classList.toggle("is-active", b === btn));
      });
    });
  }
})();


(function initFeaturesBento() {
  const bento = document.getElementById("featBento");
  if (!bento) return;

  // Cursor spotlight tracking across bento cards
  bento.querySelectorAll(".feat-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - rect.left).toFixed(0) + "px");
      card.style.setProperty("--my", (e.clientY - rect.top).toFixed(0) + "px");
    });
  });

  // Tile 1: Build dancing wave bars
  const buildMiniWave = (id, delays) => {
    const el = document.getElementById(id);
    if (!el) return;
    delays.forEach((d) => {
      const bar = document.createElement("i");
      bar.style.animationDelay = d + "s";
      el.appendChild(bar);
    });
  };
  buildMiniWave("featWaveYou", [0, 0.2, 0.4, 0.15, 0.35, 0.55]);
  buildMiniWave("featWaveThem", [0.3, 0.1, 0.45, 0.25, 0.5, 0.05]);

  // Tile 2: Say ripple + rotating cue reply
  const sayBtn = document.getElementById("featSayTrigger");
  const sayRipple = document.getElementById("featSayRipple");
  const sayOutput = document.getElementById("featSayOutput");
  const SAY_LINES = [
    "“Fair point. The first plan was cheaper, but it broke at 500 users. This one held up.”",
    "“I led the redesign and cut sign-up from six steps to three.”",
    "“Good question. Can I take a second to check the number?”"
  ];
  let sayIdx = 0;
  if (sayBtn && sayRipple && sayOutput) {
    sayBtn.addEventListener("click", () => {
      sayRipple.classList.remove("is-pop");
      void sayRipple.offsetWidth;
      sayRipple.classList.add("is-pop");
      sayIdx = (sayIdx + 1) % SAY_LINES.length;
      sayOutput.style.opacity = "0.25";
      window.setTimeout(() => {
        sayOutput.textContent = SAY_LINES[sayIdx];
        sayOutput.style.opacity = "1";
      }, 140);
    });
  }

  // Typing tools + after-call tiles: pill switchers, each scoped to its own card
  const ASK_MAP = {
    recap: "<strong>/recap:</strong> “So far we've covered my role in the redesign and how it cut sign-up steps.”",
    next: "<strong>/next:</strong> “Would it help if I walked you through the numbers?”",
    clarify: "<strong>/clarify:</strong> “Just to check, do you mean the first launch or the redesign?”",
    notes: "<strong>Notes:</strong> They liked the redesign. Next round is a design task, due Friday.",
    todos: "<strong>To-dos:</strong> Send the results slide. Book the design task for Friday.",
    email: "<strong>Follow-up email:</strong> “Thanks for today. Here's the results slide we talked about.”"
  };
  bento.querySelectorAll(".feat-ask-vis").forEach((vis) => {
    const box = vis.querySelector(".feat-ask-box");
    const pills = vis.querySelectorAll(".feat-ask-pill");
    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        pills.forEach((p) => {
          p.classList.toggle("is-active", p === pill);
          p.setAttribute("aria-pressed", String(p === pill));
        });
        if (box && ASK_MAP[pill.dataset.ask]) box.innerHTML = ASK_MAP[pill.dataset.ask];
      });
    });
  });

  // Tile 4: Camera shutter flash + laser scan
  const camBtn = document.getElementById("featCamBtn");
  const camFlash = document.getElementById("featCamFlash");
  const camLaser = document.getElementById("featCamLaser");
  const camNote = document.getElementById("featCamNote");
  if (camBtn && camFlash && camLaser && camNote) {
    camBtn.addEventListener("click", () => {
      camFlash.classList.remove("is-flash");
      camLaser.classList.remove("is-scan");
      void camFlash.offsetWidth;
      camFlash.classList.add("is-flash");
      camLaser.classList.add("is-scan");
      camNote.textContent = "Slide_04.png added. Your line uses what\u2019s on screen.";
    });
  }

  // Tile 5: Private mode toggle
  const privWin = document.getElementById("featPrivWindow");
  const privBtn = document.getElementById("featPrivToggle");
  const privLbl = document.getElementById("featPrivLabel");
  const privSt = document.getElementById("featPrivStatus");
  if (privWin && privBtn && privLbl && privSt) {
    privBtn.addEventListener("click", () => {
      const isOn = privWin.classList.toggle("is-private");
      privBtn.setAttribute("aria-pressed", String(isOn));
      privLbl.textContent = isOn ? "Private on" : "Private off";
      privSt.textContent = isOn
        ? "Kept out of your screen share in most call apps"
        : "Shows on your screen share. Turn it back on any time.";
    });
  }

  // Still to cover: tap a chip to mark the point as said
  bento.querySelectorAll(".fcov-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const said = chip.classList.toggle("is-said");
      chip.setAttribute("aria-pressed", String(said));
    });
  });

  // Rehearse: second try shows the win
  const rehBtn = document.getElementById("featRehBtn");
  const rehFb = document.getElementById("featRehFeedback");
  if (rehBtn && rehFb) {
    const FIRST = "You covered your project and your role. Add what changed because of you.";
    const SECOND = "This time you covered all 3. That one's ready for the real call.";
    rehBtn.addEventListener("click", () => {
      const again = rehFb.textContent === SECOND;
      rehFb.style.opacity = "0.25";
      window.setTimeout(() => {
        rehFb.textContent = again ? FIRST : SECOND;
        rehBtn.textContent = again ? "Try again" : "Start over";
        rehFb.style.opacity = "1";
      }, 140);
    });
  }
})();

// Sunwit waitlist: posts to the licence server, which stores it for the admin "Waiting list" tab.
(function initWaitlist() {
  const API = "https://sunday-meeting-licence.sunday-meeting-licence.workers.dev/v1/waitlist";
  const form = document.getElementById("waitlistForm");
  if (!form) return;
  const msg = document.getElementById("wlStatus");
  const email = document.getElementById("wlEmail");
  const fix = document.getElementById("wlFix");
  const btn = document.getElementById("wlSubmit");
  const LABEL = "Save my spot";
  const say = (text, isError) => {
    msg.textContent = text;
    msg.classList.toggle("is-error", Boolean(isError));
  };

  // Pick the visitor's own computer to start with
  if (/Windows/i.test(navigator.userAgent)) {
    const win = form.querySelector('input[name="platform"][value="win"]');
    if (win) win.checked = true;
  }

  // Catch common typos in the email domain and offer the fix
  const TYPOS = { "gmial.com": "gmail.com", "gamil.com": "gmail.com", "gmai.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com", "hotmial.com": "hotmail.com", "hotmail.co": "hotmail.com", "outlok.com": "outlook.com", "yaho.com": "yahoo.com", "yahoo.co": "yahoo.com", "icloud.co": "icloud.com" };
  function checkTypo() {
    const v = email.value.trim();
    const at = v.lastIndexOf("@");
    const domain = at > 0 ? v.slice(at + 1).toLowerCase() : "";
    const better = TYPOS[domain];
    if (!better) { fix.hidden = true; fix.textContent = ""; return; }
    const fixed = v.slice(0, at + 1) + better;
    fix.textContent = "Did you mean ";
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = fixed;
    b.addEventListener("click", () => { email.value = fixed; fix.hidden = true; email.focus(); });
    fix.appendChild(b);
    fix.appendChild(document.createTextNode("?"));
    fix.hidden = false;
  }
  email.addEventListener("blur", checkTypo);
  email.addEventListener("input", () => { email.removeAttribute("aria-invalid"); if (!fix.hidden) checkTypo(); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const data = {
      email: String(f.get("email") || "").trim(),
      use: f.get("use") || "other",
      platform: f.get("platform") || "other",
      website: f.get("website") || ""
    };
    if (!data.email) {
      email.setAttribute("aria-invalid", "true");
      say("Add your email so we can send your code.", true);
      email.focus();
      return;
    }
    if (!data.email.includes("@")) {
      email.setAttribute("aria-invalid", "true");
      say("That email is missing the @. Try name@gmail.com.", true);
      email.focus();
      return;
    }
    if (!/^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(data.email)) {
      email.setAttribute("aria-invalid", "true");
      say("That email is missing a part after the @, like gmail.com.", true);
      email.focus();
      return;
    }
    btn.disabled = true;
    btn.textContent = "Saving your spot…";
    say("");
    try {
      const r = await fetch(API, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data)
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) {
        form.classList.add("done");
        say("You're on the list. When your spot opens, we'll email your code for the free trial.");
      } else {
        say(d.message || "That didn't go through. Try again in a minute.", true);
      }
    } catch (err) {
      say("We couldn't reach our server. Check your internet, then press Save my spot again.", true);
    } finally {
      btn.disabled = false;
      btn.textContent = LABEL;
    }
  });
})();

// Features: pick one from the list, its demo shows in the stage.
(function initFeatureShow() {
  const show = document.querySelector(".feat-show");
  if (!show) return;
  const items = Array.from(show.querySelectorAll(".fs-item"));
  const pick = (item) => {
    items.forEach((it) => {
      const on = it === item;
      it.classList.toggle("is-active", on);
      it.setAttribute("aria-selected", on ? "true" : "false");
      const panel = document.getElementById(it.getAttribute("aria-controls"));
      if (panel) panel.classList.toggle("is-active", on);
    });
  };
  items.forEach((it, i) => {
    it.addEventListener("click", () => pick(it));
    it.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      const next = items[(i + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length];
      next.focus(); pick(next);
    });
  });
})();
