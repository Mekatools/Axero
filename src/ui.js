import {
  AXERO_LOGOS,
  AXERO_QUOTES,
  AXERO_SCENARIOS,
  AXERO_STATS,
  CATEGORIES,
  CURATED_PROJECTS,
  LEGAL_COPY,
  PLATFORMS,
  RELEASE_WALKTHROUGH,
  STUDIO_STEPS,
  classifyAssetPlatform,
  detectUserOS,
  fetchLatestRelease,
  fetchRepo,
  formatBytes,
  formatStars,
  searchGitHubRepos,
} from './github.js';
import {
  animatePanelMorph,
  initStatsCountAnimation,
  prefersReducedMotion,
} from './motion.js';

export function escapeHTML(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHttpsUrl(url, fallback = 'https://github.com') {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' ? parsed.href : fallback;
  } catch {
    return fallback;
  }
}

function splitWords(t = '') {
  return String(t).split(/\s+/).filter(Boolean);
}

function clamp(v, a, b) {
  return Math.min(b, Math.max(a, v));
}

export function formatClock(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function initials(name = '') {
  const p = splitWords(name);
  if (!p.length) return '?';
  return ((p[0][0] || '') + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
}

const ICONS = {
  chat: '<path d="M4 5h16v11H9l-5 4z" />',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />',
  multi: '<rect x="3" y="8" width="12" height="12" rx="2" /><path d="M9 4h9a2 2 0 0 1 2 2v9" />',
  doc: '<path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" />',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z" />',
  check: '<path d="m5 12 5 5 9-10" />',
  x: '<path d="M6 6l12 12M18 6 6 18" />',
  play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />',
  restart: '<path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" />',
  sound: '<path d="M4 9v6h4l5 4V5L8 9z" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />',
  mute: '<path d="M4 9v6h4l5 4V5L8 9z" /><path d="m17 9 5 6M22 9l-5 6" />',
  memory: '<path d="M12 3a6 6 0 0 0-6 6c0 2.4 1.3 3.8 2.5 5 .8.8 1.5 1.7 1.5 3h4c0-1.3.7-2.2 1.5-3 1.2-1.2 2.5-2.6 2.5-5a6 6 0 0 0-6-6z" /><path d="M10 21h4" />',
  user: '<circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" />',
  globe: '<circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2" /><path d="M12 18h.01" />',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />',
};

function iconSVG(name, size = 16, stroke = 1.7) {
  return `<svg class="cnl-svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.doc}</svg>`;
}

/* ---------------- Hero Morphing Conversation ---------------- */
export function initHeroChat(onInspectRepo) {
  const wrap = document.getElementById('hero-chat');
  const alertBox = document.getElementById('hero-alert-box');
  const alertText = document.getElementById('hero-alert-text');
  const agentBox = document.getElementById('hero-agent-box');
  const typing = document.getElementById('hero-typing');
  const agentBody = document.getElementById('hero-agent-body');
  const replyText = document.getElementById('hero-reply-text');
  const replyLink = document.getElementById('hero-reply-link');
  const voiceBox = document.getElementById('hero-voice-box');
  const voiceText = document.getElementById('hero-voice-text');
  const scenesEl = document.getElementById('hero-scenes');
  const liveCountEl = document.getElementById('hero-live-count');

  if (!wrap || !alertBox || !agentBox || !voiceBox || !scenesEl) return;

  let index = 0;
  let hovered = false;
  let visible = true;
  let tl = null;
  let liveCount = 1284;
  const reduced = prefersReducedMotion();

  function wordsHTML(text) {
    return splitWords(text)
      .map((w) => `<span data-w="">${escapeHTML(w)}</span>`)
      .join(' ');
  }

  function renderScenes() {
    scenesEl.innerHTML = AXERO_SCENARIOS.map(
      (sc, k) => `
      <button type="button" class="cnl-scene" aria-pressed="${k === index}" data-scene="${k}">
        ${escapeHTML(sc.label)}
        <i aria-hidden="true"></i>
      </button>`
    ).join('');

    scenesEl.querySelectorAll('[data-scene]').forEach((btn) => {
      btn.addEventListener('click', () => {
        index = Number(btn.dataset.scene);
        playScenario();
      });
    });
  }

  function playScenario() {
    const s = AXERO_SCENARIOS[index % AXERO_SCENARIOS.length];
    alertText.textContent = s.alert;
    replyText.innerHTML = wordsHTML(s.reply);
    voiceText.innerHTML = wordsHTML(s.voice);
    replyLink.textContent = s.replyLink.label;
    replyLink.onclick = () => onInspectRepo(s.replyLink.repo);
    renderScenes();

    if (tl) tl.kill();

    if (reduced || !window.gsap) {
      wrap.style.setProperty('--cnl-cp', '1');
      return;
    }

    const gsap = window.gsap;
    gsap.set([agentBox, voiceBox], { clearProps: 'width,height' });
    const aw = agentBox.offsetWidth;
    const ah = agentBox.offsetHeight;
    const vw = voiceBox.offsetWidth;
    const vh = voiceBox.offsetHeight;

    tl = gsap.timeline({
      onUpdate: () => wrap.style.setProperty('--cnl-cp', String(tl.progress())),
      onComplete: () => {
        index = (index + 1) % AXERO_SCENARIOS.length;
        playScenario();
      },
    });

    tl.set([alertBox, agentBox, voiceBox, agentBody], { autoAlpha: 0 });
    tl.set(typing, { autoAlpha: 1 });
    tl.fromTo(
      alertBox,
      { y: 26, scale: 0.92, filter: 'blur(10px)' },
      { autoAlpha: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.85, ease: 'expo.out' },
      0.25
    );
    tl.fromTo(
      agentBox,
      { width: 64, height: 40, y: 18, scale: 0.86 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(1.7)' },
      1.2
    );
    tl.to(typing, { autoAlpha: 0, duration: 0.2 }, 2.6);
    tl.to(agentBox, { width: aw, height: ah, duration: 0.85, ease: 'expo.inOut' }, 2.55);
    tl.set(agentBody, { autoAlpha: 1 }, 2.95);
    tl.fromTo(
      agentBody.querySelectorAll('[data-w],[data-link]'),
      { autoAlpha: 0, y: 6 },
      { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.024, ease: 'power2.out' },
      2.95
    );
    tl.fromTo(
      voiceBox,
      { width: vh, y: 16, scale: 0.9 },
      { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.6)' },
      4.35
    );
    tl.to(voiceBox, { width: vw, duration: 0.8, ease: 'expo.inOut' }, 4.7);
    tl.fromTo(
      voiceBox.querySelectorAll('[data-w]'),
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.18, stagger: 0.07 },
      5.05
    );
    tl.add(() => {
      gsap.set([agentBox, voiceBox], { clearProps: 'width,height' });
    }, 5.6);
    tl.to({}, { duration: 3.6 });
    tl.to([alertBox, agentBox, voiceBox], {
      autoAlpha: 0,
      y: -18,
      filter: 'blur(8px)',
      duration: 0.5,
      stagger: 0.07,
      ease: 'power2.in',
    });

    if (hovered || !visible) tl.pause();
  }

  function syncPlayback() {
    if (!tl) return;
    if (hovered || !visible) tl.pause();
    else tl.resume();
  }

  wrap.addEventListener('pointerenter', () => {
    hovered = true;
    syncPlayback();
  });
  wrap.addEventListener('pointerleave', () => {
    hovered = false;
    syncPlayback();
  });
  wrap.addEventListener('focusin', () => {
    hovered = true;
    syncPlayback();
  });
  wrap.addEventListener('focusout', () => {
    hovered = false;
    syncPlayback();
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }, { threshold: 0.15 });
    io.observe(wrap);
  }

  if (!reduced && liveCountEl) {
    setInterval(() => {
      if (!visible || document.hidden) return;
      liveCount = Math.max(1000, liveCount + Math.round(Math.random() * 15 - 4));
      liveCountEl.textContent = liveCount.toLocaleString('en-US');
    }, 1400);
  }

  playScenario();
}

/* ---------------- Logos Marquee ---------------- */
function wordmarkHTML(logo) {
  const c = logo.color || 'currentColor';
  switch (logo.style) {
    case 'script':
      return `<span class="cnl-wm cnl-wm-script" style="color:${c}">${escapeHTML(logo.name)}<svg class="cnl-svg" width="74" height="10" viewBox="0 0 74 10" aria-hidden="true"><path d="M2 7c18-5 44-7 70-3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></span>`;
    case 'badge':
      return `<span class="cnl-wm cnl-wm-badge" style="color:${c}"><i style="background:${c}"><svg class="cnl-svg" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 11 11 3M7 11l4-4" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg></i>${escapeHTML(logo.name.toUpperCase())}</span>`;
    case 'heavy':
      return `<span class="cnl-wm cnl-wm-heavy" style="color:${c}">${escapeHTML(logo.name)}</span>`;
    case 'round':
      return `<span class="cnl-wm cnl-wm-round" style="color:${c}">${escapeHTML(logo.name)}</span>`;
    case 'mono':
      return `<span class="cnl-wm cnl-wm-mono" style="color:${c}"><svg class="cnl-svg" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1 19 10 10 19 1 10z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 6v8M6 10h8" stroke="currentColor" stroke-width="2"/></svg>${escapeHTML(logo.name.toUpperCase())}</span>`;
    default:
      return `<span class="cnl-wm cnl-wm-serif" style="color:${c}">${escapeHTML(logo.name)}</span>`;
  }
}

export function renderLogosMarquee(onSelectRepo) {
  const track = document.getElementById('logos-track');
  if (!track) return;
  const doubled = AXERO_LOGOS.concat(AXERO_LOGOS);
  track.innerHTML = doubled
    .map(
      (logo, idx) => `
      <li class="cnl-logo" ${idx >= AXERO_LOGOS.length ? 'aria-hidden="true"' : ''} title="${escapeHTML(logo.name)}">
        <button type="button" data-logo-repo="${escapeHTML(logo.fullName)}" tabindex="${idx >= AXERO_LOGOS.length ? -1 : 0}">
          ${wordmarkHTML(logo)}
        </button>
      </li>`
    )
    .join('');

  track.querySelectorAll('[data-logo-repo]').forEach((btn) => {
    btn.addEventListener('click', () => onSelectRepo(btn.dataset.logoRepo));
  });
}

/* ---------------- Way Word-Scrub Heading ---------------- */
export function renderWayHeading() {
  const el = document.getElementById('way-heading');
  if (!el) return;
  const lines = ['Built for builders', 'who own their tools'];
  el.innerHTML = lines
    .map(
      (line) =>
        `<span>${splitWords(line)
          .map((w) => `<span data-word="">${escapeHTML(w)}</span>`)
          .join(' ')}</span>`
    )
    .join('');
}

/* ---------------- Axero Studio (4-Step Morphing Card) ---------------- */
function mulberry32(seed) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function simulateScan(count, { seed, langs, rules, minStars }) {
  const rnd = mulberry32(seed);
  const pool = langs.length ? langs : ['TypeScript'];
  const apps = ['Installer (.exe / .dmg)', 'AppImage / Deb', 'CLI Binary', 'Source Archive', 'Container'];
  const handoffBase = 0.03 + (clamp(minStars, 0, 100) / 100) * 0.08;
  const flagBase = Math.max(0.005, 0.05 - clamp(rules, 0, 4) * 0.01);

  const calls = [];
  let resolved = 0;
  let handoff = 0;
  let flagged = 0;

  for (let i = 0; i < count; i++) {
    const lang = pool[Math.floor(rnd() * pool.length)];
    const kind = apps[Math.floor(rnd() * apps.length)];
    const r = rnd();
    let outcome = 'resolved';
    if (r < flagBase) outcome = 'flagged';
    else if (r < flagBase + handoffBase) outcome = 'handoff';
    if (outcome === 'resolved') resolved++;
    else if (outcome === 'handoff') handoff++;
    else flagged++;
    calls.push({ id: i + 1, lang, kind, outcome, ms: Math.round(180 + rnd() * 340) });
  }
  return { calls, resolved, handoff, flagged };
}

export function createStudioController(onOpenRepo, onOpenLibrary) {
  const stepsEl = document.getElementById('canvas-steps');
  const titleEl = document.getElementById('studio-app-title');
  const stepEl = document.getElementById('studio-app-step');
  const bodyEl = document.getElementById('studio-app-body');

  const studio = {
    active: 0,
    mode: 0,
    query: '',
    repos: CURATED_PROJECTS.slice(0, 3),
    rules: [
      { id: 'osi', title: 'Verified OSI licenses only', text: 'MIT, Apache-2.0, GPL, or AGPL.', on: true },
      { id: 'bin', title: 'Prefer published installers', text: 'Highlight .exe, .dmg, and .AppImage.', on: true },
      { id: 'arch', title: 'Exclude archived repositories', text: 'Hide unmaintained projects.', on: true },
      { id: 'arm', title: 'Include ARM64 & Apple Silicon', text: 'Match modern chips cleanly.', on: false },
    ],
    minStars: 45,
    langs: ['TypeScript', 'Rust', 'Go'],
    scan: { state: 'idle', done: 0, runs: 0, result: null },
    osChannels: [
      { id: 'win', label: 'Windows', detail: '.exe · .msi installers', icon: 'phone', on: true },
      { id: 'mac', label: 'macOS', detail: '.dmg · .pkg universal', icon: 'globe', on: true },
      { id: 'lin', label: 'Linux', detail: '.AppImage · .deb · .rpm', icon: 'multi', on: false },
      { id: 'src', label: 'Source Code', detail: 'github.com repository', icon: 'doc', on: true },
    ],
    verifyStep: 0,
  };

  let jumpFn = (idx) => {
    studio.active = idx;
    renderSteps();
    renderPanel(true);
  };
  let scanRaf = null;
  let verifyTimer = null;

  function renderSteps() {
    if (!stepsEl) return;
    stepsEl.innerHTML = STUDIO_STEPS.map(
      (st, k) => `
      <li class="${k === studio.active ? 'is-on' : ''}">
        <span class="cnl-step-bar" aria-hidden="true"><i></i></span>
        <button type="button" class="cnl-step-btn" aria-expanded="${k === studio.active}" data-studio-step="${k}">
          <span class="cnl-step-num">${String(k + 1).padStart(2, '0')}</span>
          ${escapeHTML(st.title)}
        </button>
        <div class="cnl-step-body">
          <div><p>${escapeHTML(st.text)}</p></div>
        </div>
      </li>`
    ).join('');

    stepsEl.querySelectorAll('[data-studio-step]').forEach((btn) => {
      btn.addEventListener('click', () => jumpFn(Number(btn.dataset.studioStep)));
    });
  }

  function renderPanel(withMorph = false) {
    if (!bodyEl || !titleEl || !stepEl) return;
    const prevHeight = withMorph ? bodyEl.offsetHeight : 0;
    const step = STUDIO_STEPS[studio.active] || STUDIO_STEPS[0];
    const heads = {
      create: 'Search GitHub',
      policies: 'Filter rules',
      simulate: 'Release scanner',
      deploy: 'Fetch builds',
    };

    titleEl.textContent = heads[step.panel];
    stepEl.textContent = `${studio.active + 1}/${STUDIO_STEPS.length}`;

    if (step.panel === 'create') {
      const tabs = [
        { label: 'Dev Tools', icon: 'multi', cat: 'Developer tools' },
        { label: 'Design', icon: 'chat', cat: 'Design' },
        { label: 'AI & ML', icon: 'mic', cat: 'AI & ML' },
      ];
      bodyEl.innerHTML = `
        <div class="cnl-seg" role="tablist" aria-label="Category" style="--cnl-i:${studio.mode}" data-st="">
          ${tabs
            .map(
              (tb, k) => `
            <button type="button" role="tab" aria-selected="${k === studio.mode}" data-studio-tab="${k}">
              ${iconSVG(tb.icon, 13)}
              ${escapeHTML(tb.label)}
            </button>`
            )
            .join('')}
        </div>
        <div class="cnl-lbl" data-st="">
          <b>Live GitHub lookup</b>
          <span>Search open-source tools or pick a category</span>
        </div>
        <form id="studio-search-form" style="margin-top:10px;display:flex;gap:6px;" data-st="">
          <label class="cnl-field" style="flex:1">
            <span class="cnl-sr">Search GitHub</span>
            <input id="studio-search-input" type="text" value="${escapeHTML(studio.query)}" placeholder="Search GitHub (e.g. zed, ollama)…" />
          </label>
          <button type="submit" class="cnl-pill" style="height:40px;">Go</button>
        </form>
        <ul class="cnl-files" data-st="" aria-live="polite">
          ${studio.repos
            .slice(0, 3)
            .map(
              (r) => `
            <li class="cnl-file">
              <span aria-hidden="true">${iconSVG('doc', 13)}</span>
              <span class="cnl-file-name">
                <b>${escapeHTML(r.name)}</b>
                <span>${escapeHTML(formatStars(r.stargazers_count))} stars · ${escapeHTML(r.language || 'OSS')}</span>
              </span>
              <button type="button" class="cnl-sample" style="margin:0" data-studio-repo="${escapeHTML(r.full_name)}">Open</button>
            </li>`
            )
            .join('')}
        </ul>
        <button type="button" class="cnl-sample" id="studio-open-all" data-st="">Browse full GitHub library →</button>
      `;

      bodyEl.querySelectorAll('[data-studio-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          studio.mode = Number(btn.dataset.studioTab);
          const cat = tabs[studio.mode].cat;
          studio.repos = CURATED_PROJECTS.filter((p) => p.topics?.includes(cat)).slice(0, 3);
          renderPanel(false);
        });
      });

      bodyEl.querySelector('#studio-search-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const val = bodyEl.querySelector('#studio-search-input')?.value.trim() || '';
        studio.query = val;
        if (!val) {
          studio.repos = CURATED_PROJECTS.slice(0, 3);
          renderPanel(false);
          return;
        }
        try {
          const data = await searchGitHubRepos(val, 'All software', 'stars');
          studio.repos = (data.items || []).slice(0, 3);
        } catch {
          studio.repos = CURATED_PROJECTS.filter((p) =>
            `${p.name} ${p.description}`.toLowerCase().includes(val.toLowerCase())
          ).slice(0, 3);
        }
        renderPanel(false);
      });

      bodyEl.querySelectorAll('[data-studio-repo]').forEach((btn) => {
        btn.addEventListener('click', () => onOpenRepo(btn.dataset.studioRepo));
      });
      bodyEl.querySelector('#studio-open-all')?.addEventListener('click', () => onOpenLibrary());
    } else if (step.panel === 'policies') {
      const sensText =
        studio.minStars < 34 ? 'All projects (100+ stars)' : studio.minStars < 67 ? 'Balanced (1k+ stars)' : 'Proven (10k+ stars)';
      bodyEl.innerHTML = `
        ${studio.rules
          .map(
            (r) => `
          <div class="cnl-row" data-st="">
            <div>
              <b>${escapeHTML(r.title)}</b>
              <span>${escapeHTML(r.text)}</span>
            </div>
            <button type="button" class="cnl-switch" role="switch" aria-checked="${r.on}" aria-label="${escapeHTML(r.title)}" data-rule-id="${r.id}"></button>
          </div>`
          )
          .join('')}
        <div class="cnl-range" data-st="">
          <div class="cnl-range-top">
            <b>Popularity threshold</b>
            <span>${sensText}</span>
          </div>
          <input id="studio-star-range" type="range" min="0" max="100" value="${studio.minStars}" aria-label="Popularity threshold" />
        </div>
        <p class="cnl-rule" data-st="">
          ${studio.rules.filter((r) => r.on).length} of ${studio.rules.length} filters active. <em>Only verified GitHub origins</em> are surfaced in downloads.
        </p>
      `;

      bodyEl.querySelectorAll('[data-rule-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = studio.rules.find((r) => r.id === btn.dataset.ruleId);
          if (target) target.on = !target.on;
          renderPanel(false);
        });
      });
      bodyEl.querySelector('#studio-star-range')?.addEventListener('input', (e) => {
        studio.minStars = Number(e.target.value);
        renderPanel(false);
      });
    } else if (step.panel === 'simulate') {
      const allLangs = ['TypeScript', 'Rust', 'Go', 'Dart', 'Python'];
      const r = studio.scan.result;
      const done = Math.min(500, Math.floor(studio.scan.done));
      const slice = r ? r.calls.slice(0, done) : [];
      const resolved = slice.filter((c) => c.outcome === 'resolved').length;
      const handoff = slice.filter((c) => c.outcome === 'handoff').length;
      const flagged = slice.filter((c) => c.outcome === 'flagged').length;
      const feed = slice.slice(Math.max(0, done - 4), done).reverse();

      bodyEl.innerHTML = `
        <div class="cnl-lbl" data-st="" style="margin-top:0">
          <b>Language ecosystems</b>
          <span>Pick stacks to scan release availability</span>
        </div>
        <div class="cnl-chips" data-st="">
          ${allLangs
            .map(
              (l) => `
            <button type="button" class="cnl-chip" aria-pressed="${studio.langs.includes(l)}" data-lang="${l}">${l}</button>`
            )
            .join('')}
        </div>
        <button type="button" class="cnl-run" id="studio-run-scan" ${studio.scan.state === 'running' ? 'disabled' : ''} data-st="">
          ${iconSVG('bolt', 14)}
          ${studio.scan.state === 'running' ? 'Scanning releases…' : studio.scan.state === 'done' ? 'Scan again' : 'Scan 500 releases'}
        </button>
        <div data-st="">
          <div class="cnl-sim-top">
            <span>Releases checked</span>
            <b>${done}<span style="font-size:12px;color:var(--cnl-card-mute)"> / 500</span></b>
          </div>
          <div class="cnl-sim-bar"><i style="transform:scaleX(${done / 500})"></i></div>
          <div class="cnl-tiles">
            <div class="cnl-tile"><b>${done ? `${((resolved / done) * 100).toFixed(1)}%` : '–'}</b><span>Installers</span></div>
            <div class="cnl-tile"><b>${handoff}</b><span>Cross-OS</span></div>
            <div class="cnl-tile"><b>${flagged}</b><span>Source only</span></div>
          </div>
        </div>
        <ul class="cnl-feed" data-st="" aria-live="off">
          ${feed
            .map(
              (c) => `
            <li>
              <code>#${String(c.id).padStart(3, '0')}</code>
              <span>${escapeHTML(c.lang)} · ${escapeHTML(c.kind)}</span>
              <em class="cnl-tag" data-o="${c.outcome}">${c.outcome === 'resolved' ? 'ready' : c.outcome === 'handoff' ? 'multi-os' : 'source'}</em>
              <code>${(c.ms / 1000).toFixed(1)}s</code>
            </li>`
            )
            .join('')}
        </ul>
      `;

      bodyEl.querySelectorAll('[data-lang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const l = btn.dataset.lang;
          studio.langs = studio.langs.includes(l)
            ? studio.langs.filter((x) => x !== l)
            : [...studio.langs, l];
          renderPanel(false);
        });
      });

      bodyEl.querySelector('#studio-run-scan')?.addEventListener('click', () => {
        studio.scan.runs += 1;
        studio.scan.result = simulateScan(500, {
          seed: 7 + studio.scan.runs * 101,
          langs: studio.langs,
          rules: studio.rules.filter((x) => x.on).length,
          minStars: studio.minStars,
        });
        studio.scan.done = 0;
        studio.scan.state = 'running';

        if (prefersReducedMotion()) {
          studio.scan.done = 500;
          studio.scan.state = 'done';
          renderPanel(false);
          return;
        }

        if (scanRaf) cancelAnimationFrame(scanRaf);
        let last = performance.now();
        const tick = (now) => {
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          studio.scan.done = Math.min(500, studio.scan.done + dt * 225);
          if (studio.scan.done >= 500) {
            studio.scan.state = 'done';
            renderPanel(false);
            return;
          }
          renderPanel(false);
          scanRaf = requestAnimationFrame(tick);
        };
        scanRaf = requestAnimationFrame(tick);
      });
    } else {
      const anyOn = studio.osChannels.some((c) => c.on);
      const checks = [
        'Connecting to api.github.com',
        'Matching OS installer extensions',
        'Filtering checksum & signature noise',
        'Ready for direct creator download',
      ];
      bodyEl.innerHTML = `
        ${studio.osChannels
          .map(
            (c) => `
          <div class="cnl-row" data-st="">
            <div class="cnl-row-ico">
              <i aria-hidden="true">${iconSVG(c.icon, 14)}</i>
              <div>
                <b>${escapeHTML(c.label)}</b>
                <span>${escapeHTML(c.detail)}</span>
              </div>
            </div>
            <button type="button" class="cnl-switch" role="switch" aria-checked="${c.on}" aria-label="${escapeHTML(c.label)}" ${studio.verifyStep > 0 && studio.verifyStep < 5 ? 'disabled' : ''} data-channel-id="${c.id}"></button>
          </div>`
          )
          .join('')}
        ${
          studio.verifyStep === 0
            ? `<button type="button" class="cnl-run" id="studio-verify-btn" ${anyOn ? '' : 'disabled'} data-st="">
                ${iconSVG('bolt', 14)}
                ${anyOn ? `Verify ${studio.osChannels.filter((c) => c.on).length} target platforms` : 'Pick a platform'}
              </button>`
            : `<ul class="cnl-checks" aria-live="polite" data-st="">
                ${checks
                  .map(
                    (c, k) => `
                  <li class="${studio.verifyStep > k + 1 ? 'is-done' : studio.verifyStep === k + 1 ? 'is-busy' : ''}">
                    <i aria-hidden="true">${studio.verifyStep > k + 1 ? iconSVG('check', 11, 2.6) : ''}</i>
                    ${escapeHTML(c)}
                  </li>`
                  )
                  .join('')}
              </ul>`
        }
        ${
          studio.verifyStep >= 5
            ? `<div class="cnl-golive" role="status">
                <b>Live · direct from github.com</b>
                <button type="button" id="studio-open-downloads">Open library</button>
              </div>`
            : ''
        }
      `;

      bodyEl.querySelectorAll('[data-channel-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ch = studio.osChannels.find((c) => c.id === btn.dataset.channelId);
          if (ch) ch.on = !ch.on;
          renderPanel(false);
        });
      });

      bodyEl.querySelector('#studio-verify-btn')?.addEventListener('click', () => {
        studio.verifyStep = 1;
        renderPanel(false);
        clearTimeout(verifyTimer);
        const advance = () => {
          studio.verifyStep += 1;
          renderPanel(false);
          if (studio.verifyStep < 5) {
            verifyTimer = setTimeout(advance, prefersReducedMotion() ? 0 : 650);
          }
        };
        verifyTimer = setTimeout(advance, prefersReducedMotion() ? 0 : 650);
      });

      bodyEl.querySelector('#studio-open-downloads')?.addEventListener('click', () => onOpenLibrary());
    }

    if (withMorph) animatePanelMorph(bodyEl, prevHeight);
  }

  renderSteps();
  renderPanel(false);

  return {
    setJumpHandler(fn) {
      jumpFn = fn;
    },
    setActiveStep(idx) {
      if (studio.active === idx) return;
      studio.active = idx;
      renderSteps();
      renderPanel(true);
    },
  };
}

/* ---------------- Interactive Release Walkthrough Player ---------------- */
function callTimeline(lines, wps = 2.7, gap = 0.6) {
  let t = 0.4;
  const marks = lines.map((l) => {
    const d = Math.max(1.4, splitWords(l.text).length / wps);
    const m = { start: t, end: t + d };
    t += d + gap;
    return m;
  });
  return { marks, total: t };
}

function lineAt(marks, t) {
  let idx = -1;
  for (let i = 0; i < marks.length; i++) if (marks[i].start <= t) idx = i;
  return idx;
}

function moodAt(lines, marks, t) {
  if (!lines.length) return 0;
  if (t <= marks[0].start) return lines[0].mood;
  for (let i = 0; i < marks.length - 1; i++) {
    if (t < marks[i + 1].start) {
      const k = clamp((t - marks[i].start) / (marks[i + 1].start - marks[i].start), 0, 1);
      const e = k * k * (3 - 2 * k);
      return lines[i].mood + (lines[i + 1].mood - lines[i].mood) * e;
    }
  }
  return lines[lines.length - 1].mood;
}

function sentimentPath(lines, marks, total, t, w, h, samples = 60) {
  let d = '';
  let x = 0;
  let y = h / 2;
  const upto = clamp(t, 0, total);
  for (let k = 0; k <= samples; k++) {
    const tt = Math.min((k / samples) * total, upto);
    const v = moodAt(lines, marks, tt);
    x = (tt / total) * w;
    y = h / 2 - v * (h / 2 - 5);
    d += `${k ? ' L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
    if (tt >= upto) break;
  }
  return { d, x, y };
}

export function initReleasePlayer(onInspectLocalSend) {
  const box = document.getElementById('release-player-box');
  if (!box) return;

  const data = RELEASE_WALKTHROUGH;
  const { marks, total } = callTimeline(data.lines);
  const reduced = prefersReducedMotion();
  const BARS = 54;

  let t = 0;
  let playing = false;
  let started = false;
  let raf = null;
  let lastNow = 0;

  box.innerHTML = `
    <div class="cnl-player" role="group" aria-label="Release walkthrough for ${escapeHTML(data.caller)}">
      <div class="cnl-player-head">
        <span class="cnl-avatar">${initials(data.caller)}</span>
        <div class="cnl-player-who">
          <b>${escapeHTML(data.caller)}</b>
          <span>${escapeHTML(data.topic)}</span>
        </div>
        <span class="cnl-clock" id="rp-clock">0:00</span>
      </div>
      <div class="cnl-wave" id="rp-wave" aria-hidden="true">
        ${Array.from({ length: BARS }, () => '<i></i>').join('')}
      </div>
      <div class="cnl-tx" aria-live="polite">
        <div class="cnl-tx-track" id="rp-track">
          ${data.lines
            .map(
              (l, k) => `
            <div class="cnl-tx-line" data-line-idx="${k}" data-who="${l.who}">
              <small>${l.who === 'agent' ? 'Axero' : 'Builder'}</small>
              <p>${splitWords(l.text)
                .map((w) => `<span>${escapeHTML(w)}</span>`)
                .join(' ')}</p>
            </div>`
            )
            .join('')}
        </div>
      </div>
      <div class="cnl-controls">
        <button type="button" class="cnl-play" id="rp-play-btn" aria-label="Play walkthrough">${iconSVG('play', 15)}</button>
        <input type="range" class="cnl-scrub" id="rp-scrub" min="0" max="${Math.round(total * 10)}" value="0" aria-label="Seek walkthrough" />
        <span class="cnl-time" id="rp-time">0:00 / ${formatClock(total)}</span>
      </div>
      <div id="rp-outcome-slot"></div>
    </div>

    <aside class="cnl-mem" aria-label="Repository provenance">
      <h4>Provenance</h4>
      <ul class="cnl-mem-list" id="rp-mem-list"></ul>
      <h4>Confidence</h4>
      <div class="cnl-mood">
        <b id="rp-mood-label">Checking</b>
        <span id="rp-mood-val">0.00</span>
      </div>
      <svg class="cnl-spark" width="238" height="64" viewBox="0 0 238 64" aria-hidden="true">
        <line x1="0" y1="32" x2="238" y2="32" stroke="currentColor" stroke-opacity="0.15" stroke-dasharray="2 4" />
        <path id="rp-spark-path" d="M0 32" fill="none" stroke="var(--cnl-agent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
        <circle id="rp-spark-dot" cx="0" cy="32" r="4" fill="var(--cnl-card)" stroke="var(--cnl-agent)" stroke-width="2" />
      </svg>
    </aside>
  `;

  const waveEl = box.querySelector('#rp-wave');
  const trackEl = box.querySelector('#rp-track');
  const clockEl = box.querySelector('#rp-clock');
  const timeEl = box.querySelector('#rp-time');
  const scrubEl = box.querySelector('#rp-scrub');
  const playBtn = box.querySelector('#rp-play-btn');
  const memEl = box.querySelector('#rp-mem-list');
  const moodLabelEl = box.querySelector('#rp-mood-label');
  const moodValEl = box.querySelector('#rp-mood-val');
  const sparkPathEl = box.querySelector('#rp-spark-path');
  const sparkDotEl = box.querySelector('#rp-spark-dot');
  const outcomeSlot = box.querySelector('#rp-outcome-slot');

  let prevIdx = -2;

  function draw() {
    const idx = lineAt(marks, t);
    const ended = t >= total - 0.01;
    const talking = idx >= 0 && t < marks[idx].end;

    clockEl.textContent = formatClock(t);
    clockEl.classList.toggle('is-live', playing);
    timeEl.textContent = `${formatClock(t)} / ${formatClock(total)}`;
    scrubEl.value = String(Math.round(t * 10));
    playBtn.innerHTML = iconSVG(playing ? 'pause' : ended ? 'restart' : 'play', 15, ended && !playing ? 2.2 : 1.7);

    waveEl.dataset.who = talking ? data.lines[idx].who : '';
    const bars = waveEl.children;
    for (let k = 0; k < bars.length; k++) {
      const env = Math.sin((k / (bars.length - 1)) * Math.PI) * 0.7 + 0.3;
      const a = talking
        ? Math.abs(Math.sin(k * 0.73 + t * 9.1) * Math.sin(k * 0.21 + t * 4.7)) * env * 0.92 + 0.08
        : 0.06 + 0.03 * Math.sin(k + t * 2);
      bars[k].style.transform = `scaleY(${a.toFixed(3)})`;
    }

    Array.from(trackEl.children).forEach((row, k) => {
      row.classList.toggle('is-past', k < idx);
      row.classList.toggle('is-next', k > idx);
      const local = k === idx ? (t - marks[k].start) / (marks[k].end - marks[k].start) : k < idx ? 1 : 0;
      const spans = row.querySelectorAll('p span');
      const litCount = clamp(Math.ceil(spans.length * clamp(local, 0, 1)), 0, spans.length);
      spans.forEach((sp, j) => sp.classList.toggle('is-lit', j < litCount));
    });

    if (idx !== prevIdx) {
      prevIdx = idx;
      const activeLine = trackEl.children[Math.max(0, idx)];
      const y = activeLine ? Math.max(0, activeLine.offsetTop - 26) : 0;
      if (reduced || !window.gsap) trackEl.style.transform = `translateY(-${y}px)`;
      else window.gsap.to(trackEl, { y: -y, duration: 0.7, ease: 'expo.out' });

      const knownCount = data.memory.length;
      const memItems = data.memory.concat(
        data.lines.slice(0, idx + 1).filter((l) => l.memory).map((l) => l.memory)
      );
      memEl.innerHTML = memItems
        .map(
          (m, k) => `
        <li class="${k >= knownCount ? 'is-new' : ''}">
          ${iconSVG(k >= knownCount ? 'memory' : 'user', 13)}
          ${escapeHTML(m)}
        </li>`
        )
        .join('');
    }

    const mood = moodAt(data.lines, marks, t);
    moodLabelEl.textContent = mood < -0.2 ? 'Checking' : mood < 0.3 ? 'Verified' : 'Ready';
    moodValEl.textContent = `${mood > 0 ? '+' : ''}${mood.toFixed(2)}`;
    const spark = sentimentPath(data.lines, marks, total, t, 238, 64);
    sparkPathEl.setAttribute('d', spark.d);
    sparkDotEl.setAttribute('cx', spark.x.toFixed(1));
    sparkDotEl.setAttribute('cy', spark.y.toFixed(1));

    if (ended && !outcomeSlot.innerHTML) {
      outcomeSlot.innerHTML = `
        <p class="cnl-outcome" role="status">
          <span style="display:inline-flex;align-items:center;gap:8px;">${iconSVG('check', 14, 2.2)} ${escapeHTML(data.outcome)}</span>
          <button type="button" id="rp-get-localsend" style="text-decoration:underline;font-weight:600;">Get files</button>
        </p>
      `;
      outcomeSlot.querySelector('#rp-get-localsend')?.addEventListener('click', onInspectLocalSend);
    } else if (!ended && outcomeSlot.innerHTML) {
      outcomeSlot.innerHTML = '';
    }
  }

  function loop(now) {
    if (!playing) return;
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    t += dt;
    if (t >= total) {
      t = total;
      playing = false;
      draw();
      return;
    }
    draw();
    raf = requestAnimationFrame(loop);
  }

  playBtn.addEventListener('click', () => {
    if (!playing && t >= total - 0.01) t = 0;
    started = true;
    playing = !playing;
    if (playing) {
      lastNow = performance.now();
      raf = requestAnimationFrame(loop);
    } else if (raf) {
      cancelAnimationFrame(raf);
    }
    draw();
  });

  scrubEl.addEventListener('input', (e) => {
    t = Number(e.target.value) / 10;
    draw();
  });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started && !reduced) {
        started = true;
        playing = true;
        lastNow = performance.now();
        raf = requestAnimationFrame(loop);
      } else if (!entry.isIntersecting && playing) {
        playing = false;
        if (raf) cancelAnimationFrame(raf);
        draw();
      }
    }, { threshold: 0.35 });
    io.observe(box);
  }

  draw();
}

/* ---------------- Stats & Quotes ---------------- */
export function renderStatsSection() {
  const grid = document.getElementById('stats-grid');
  if (!grid) return;
  const fmt = (s, v) =>
    s.clock ? formatClock(v) : `${s.prefix || ''}${v.toLocaleString('en-US', { minimumFractionDigits: s.decimals || 0, maximumFractionDigits: s.decimals || 0 })}${s.suffix || ''}`;

  grid.innerHTML = AXERO_STATS.map(
    (s) => `
    <div class="cnl-stat" data-reveal="">
      <small>${escapeHTML(s.note || '')}</small>
      <b data-num="">${escapeHTML(fmt(s, s.value))}</b>
      <span>${escapeHTML(s.label)}</span>
    </div>`
  ).join('');

  initStatsCountAnimation(grid, AXERO_STATS, formatClock, (v, d) =>
    v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
  );
}

export function initQuotesSection() {
  const sec = document.getElementById('quotes-sec');
  if (!sec) return;
  let active = 0;

  function drawQuote() {
    const q = AXERO_QUOTES[active];
    sec.innerHTML = `
      <figure>
        <p class="cnl-kicker" data-reveal="">From the community</p>
        <blockquote class="cnl-quote" data-reveal="">
          ${splitWords(q.quote)
            .map((w, k) => `<span style="animation-delay:${k * 22}ms">${escapeHTML(w)}</span>`)
            .join(' ')}
        </blockquote>
        <figcaption class="cnl-cite">
          <b>${escapeHTML(q.name)}</b> · ${escapeHTML(q.role)}, ${escapeHTML(q.company)}
        </figcaption>
      </figure>
      <div class="cnl-people" data-reveal="">
        ${AXERO_QUOTES.map(
          (p, k) => `
          <button type="button" class="cnl-person" aria-current="${k === active}" data-quote-idx="${k}">
            <span class="cnl-avatar">${initials(p.name)}<img src="${escapeHTML(p.avatar)}" alt="" loading="lazy" /></span>
            <span>
              <b>${escapeHTML(p.name)}</b>
              <span>${escapeHTML(p.company)}</span>
            </span>
            <i aria-hidden="true"></i>
          </button>`
        ).join('')}
      </div>
    `;

    sec.querySelectorAll('[data-quote-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        active = Number(btn.dataset.quoteIdx);
        drawQuote();
      });
    });

    const bar = sec.querySelector('.cnl-person[aria-current="true"] i');
    bar?.addEventListener('animationend', () => {
      active = (active + 1) % AXERO_QUOTES.length;
      drawQuote();
    });
  }

  drawQuote();
}

/* ---------------- Modal Dialog (GitHub Search + OS Downloads + Saved + Legal) ---------------- */
export function createAxeroModal(state, onSaveChange) {
  const backdrop = document.getElementById('cnl-dialog');
  const content = document.getElementById('cnl-dialog-content');
  const closeBtn = document.getElementById('cnl-dialog-close');
  if (!backdrop || !content) return { openLibrary: () => {}, openRepo: () => {}, openSaved: () => {}, openLegal: () => {} };

  let mode = 'library'; // 'library' | 'detail' | 'saved' | 'legal'
  let category = 'All software';
  let query = '';
  let results = [...CURATED_PROJECTS];
  let status = 'Curated selection · Search any repository on GitHub';
  let activeRepo = null;
  let releaseState = { status: 'loading', release: null, assets: [] };
  let activeOS = detectUserOS();
  let legalTab = 'terms';
  let searchTimer = null;
  let abortCtrl = null;

  function openBackdrop() {
    backdrop.hidden = false;
  }

  function closeBackdrop() {
    if (abortCtrl) abortCtrl.abort();
    backdrop.hidden = true;
  }

  closeBtn?.addEventListener('click', closeBackdrop);
  backdrop.addEventListener('mousedown', (e) => {
    if (e.target === backdrop) closeBackdrop();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !backdrop.hidden) closeBackdrop();
  });

  function isSaved(fullName) {
    return state.savedIds.includes(fullName);
  }

  function render() {
    if (mode === 'detail' && activeRepo) {
      const owner = activeRepo.full_name.split('/')[0];
      const assets = releaseState.assets || [];
      const files = assets.filter((a) => classifyAssetPlatform(a.name) === activeOS);

      content.innerHTML = `
        <button type="button" class="cnl-sample" id="dlg-back-lib" style="margin:0 0 12px;">← Back to library</button>
        <h2 id="cnl-dlg-t">${escapeHTML(activeRepo.name)}</h2>
        <p>${escapeHTML(activeRepo.description || 'Open-source repository hosted on GitHub.')}</p>
        <div class="cnl-tiles" style="margin-top:14px;">
          <div class="cnl-tile"><b>${escapeHTML(formatStars(activeRepo.stargazers_count))}</b><span>Stars</span></div>
          <div class="cnl-tile"><b>${escapeHTML(activeRepo.language || 'Mixed')}</b><span>Language</span></div>
          <div class="cnl-tile"><b>${escapeHTML(activeRepo.license?.spdx_id || 'See repo')}</b><span>License</span></div>
        </div>
        <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
          <a href="${safeHttpsUrl(activeRepo.html_url)}" target="_blank" rel="noreferrer" class="cnl-chip" style="display:inline-flex;align-items:center;">View on GitHub ↗</a>
          <button type="button" class="cnl-chip" id="dlg-toggle-save" aria-pressed="${isSaved(activeRepo.full_name)}">
            ${isSaved(activeRepo.full_name) ? 'Saved ✓' : 'Save to Workbench'}
          </button>
        </div>

        <div class="cnl-lbl">
          <b>Official Release Assets ${releaseState.release?.tag_name ? `· ${escapeHTML(releaseState.release.tag_name)}` : ''}</b>
          <span>Choose your operating system</span>
        </div>

        <div class="cnl-vol" role="tablist" style="margin-top:10px;">
          ${PLATFORMS.map((os) => {
            const count = assets.filter((a) => classifyAssetPlatform(a.name) === os).length;
            return `<button type="button" role="tab" aria-checked="${activeOS === os}" data-dlg-os="${os}">${os} (${count})</button>`;
          }).join('')}
        </div>

        <ul class="cnl-files" style="margin-top:12px;">
          ${
            releaseState.status === 'loading'
              ? `<li class="cnl-file"><span>…</span><span class="cnl-file-name"><b>Checking latest GitHub release…</b><span>api.github.com</span></span></li>`
              : releaseState.status === 'error'
              ? `<li class="cnl-file"><span>!</span><span class="cnl-file-name"><b>Could not reach GitHub releases</b><span>Try again or open GitHub directly.</span></span></li>`
              : releaseState.status === 'empty'
              ? `<li class="cnl-file"><span>i</span><span class="cnl-file-name"><b>No binary release published</b><span>Install via source or package manager on GitHub.</span></span></li>`
              : files.length === 0
              ? `<li class="cnl-file"><span>i</span><span class="cnl-file-name"><b>No ${escapeHTML(activeOS)} installers found</b><span>Try another OS tab above.</span></span></li>`
              : files
                  .map(
                    (a) => `
                  <li class="cnl-file">
                    <span aria-hidden="true">${iconSVG('download', 13)}</span>
                    <span class="cnl-file-name">
                      <b>${escapeHTML(a.name)}</b>
                      <span>${escapeHTML(formatBytes(a.size))} · Official GitHub asset</span>
                    </span>
                    <a href="${safeHttpsUrl(a.browser_download_url, activeRepo.html_url)}" class="cnl-pill" style="height:30px;padding:0 12px;font-size:12px;">Get</a>
                  </li>`
                  )
                  .join('')
          }
        </ul>
        <p style="margin-top:12px;font-size:11.5px;color:var(--cnl-card-mute);">Published directly by ${escapeHTML(owner)} on github.com.</p>
      `;

      content.querySelector('#dlg-back-lib')?.addEventListener('click', () => {
        mode = 'library';
        render();
      });
      content.querySelector('#dlg-toggle-save')?.addEventListener('click', () => {
        onSaveChange(activeRepo);
        render();
      });
      content.querySelectorAll('[data-dlg-os]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeOS = btn.dataset.dlgOs;
          render();
        });
      });
      return;
    }

    if (mode === 'legal') {
      const blocks = LEGAL_COPY[legalTab];
      content.innerHTML = `
        <h2 id="cnl-dlg-t">${legalTab === 'terms' ? 'Terms of use' : 'Privacy policy'}</h2>
        <div class="cnl-chips" style="margin-top:12px;">
          <button type="button" class="cnl-chip" aria-pressed="${legalTab === 'terms'}" data-legal="terms">Terms of use</button>
          <button type="button" class="cnl-chip" aria-pressed="${legalTab === 'privacy'}" data-legal="privacy">Privacy policy</button>
        </div>
        <div style="margin-top:16px;display:grid;gap:14px;">
          ${blocks
            .map(
              ([title, body]) => `
            <div>
              <b style="font-size:13px;">${escapeHTML(title)}</b>
              <p style="margin-top:4px;font-size:12.5px;line-height:1.6;color:var(--cnl-card-mute);">${escapeHTML(body)}</p>
            </div>`
            )
            .join('')}
        </div>
      `;
      content.querySelectorAll('[data-legal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          legalTab = btn.dataset.legal;
          render();
        });
      });
      return;
    }

    const list =
      mode === 'saved'
        ? state.savedIds
            .map(
              (id) =>
                CURATED_PROJECTS.find((p) => p.full_name === id) ||
                state.savedMeta[id]
            )
            .filter(Boolean)
        : results.filter(
            (r) =>
              category === 'All software' ||
              r.topics?.some((t) => t.toLowerCase() === category.toLowerCase()) ||
              Boolean(query.trim())
          );

    content.innerHTML = `
      <h2 id="cnl-dlg-t">${mode === 'saved' ? 'Saved Workbench' : 'Find open-source software'}</h2>
      <p>${mode === 'saved' ? 'Your bookmarked repositories stored locally in this browser.' : 'Browse curated picks or search any public repository on GitHub.'}</p>

      ${
        mode === 'library'
          ? `<form id="dlg-search-form" style="margin-top:14px;">
              <label class="cnl-field">
                <span class="cnl-sr">Search GitHub</span>
                <input id="dlg-search-input" type="search" value="${escapeHTML(query)}" placeholder="Search GitHub (e.g. ollama, blender, obsidian)…" />
              </label>
            </form>
            <div class="cnl-chips">
              ${CATEGORIES.map(
                (cat) => `<button type="button" class="cnl-chip" aria-pressed="${category === cat}" data-dlg-cat="${escapeHTML(cat)}">${escapeHTML(cat)}</button>`
              ).join('')}
            </div>`
          : ''
      }

      <ul class="cnl-files" style="margin-top:14px;">
        ${
          list.length
            ? list
                .map(
                  (repo) => `
              <li class="cnl-file" style="grid-template-columns:1fr auto auto;">
                <span class="cnl-file-name">
                  <b>${escapeHTML(repo.name)} <small style="font-weight:400;color:var(--cnl-card-mute)">by ${escapeHTML(repo.full_name.split('/')[0])}</small></b>
                  <span>${escapeHTML(formatStars(repo.stargazers_count))} stars · ${escapeHTML(repo.language || 'OSS')} · ${escapeHTML(repo.license?.spdx_id || 'Open')}</span>
                </span>
                <button type="button" class="cnl-chip" aria-pressed="${isSaved(repo.full_name)}" data-dlg-save="${escapeHTML(repo.full_name)}">
                  ${isSaved(repo.full_name) ? 'Saved' : 'Save'}
                </button>
                <button type="button" class="cnl-pill" style="height:30px;padding:0 12px;font-size:12px;" data-dlg-open="${escapeHTML(repo.full_name)}">Releases</button>
              </li>`
                )
                .join('')
            : `<li class="cnl-file"><span>i</span><span class="cnl-file-name"><b>${mode === 'saved' ? 'No saved tools yet' : 'No matching repositories'}</b><span>${mode === 'saved' ? 'Save tools from the library to keep them here.' : 'Try another search keyword.'}</span></span></li>`
        }
      </ul>
      <p style="margin-top:12px;font-size:11.5px;color:var(--cnl-card-mute);">${escapeHTML(mode === 'saved' ? `${list.length} saved locally` : status)}</p>
    `;

    const inputEl = content.querySelector('#dlg-search-input');
    if (inputEl) {
      inputEl.addEventListener('input', (e) => {
        query = e.target.value;
        clearTimeout(searchTimer);
        if (!query.trim()) {
          results = [...CURATED_PROJECTS];
          status = 'Curated selection · Search any repository on GitHub';
          render();
          return;
        }
        status = 'Searching GitHub…';
        searchTimer = setTimeout(() => runGitHubSearch(query), 450);
      });
      content.querySelector('#dlg-search-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        clearTimeout(searchTimer);
        if (query.trim()) runGitHubSearch(query);
      });
    }

    content.querySelectorAll('[data-dlg-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        category = btn.dataset.dlgCat;
        if (query.trim()) runGitHubSearch(query);
        else render();
      });
    });

    content.querySelectorAll('[data-dlg-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const repo = list.find((r) => r.full_name === btn.dataset.dlgSave);
        if (repo) {
          onSaveChange(repo);
          render();
        }
      });
    });

    content.querySelectorAll('[data-dlg-open]').forEach((btn) => {
      btn.addEventListener('click', () => openRepo(btn.dataset.dlgOpen));
    });
  }

  async function runGitHubSearch(q) {
    if (abortCtrl) abortCtrl.abort();
    abortCtrl = new AbortController();
    try {
      const data = await searchGitHubRepos(q, category, 'stars', abortCtrl.signal);
      results = data.items || [];
      status = `${(data.total_count || 0).toLocaleString()} repositories found on GitHub`;
      render();
    } catch (err) {
      if (err.name === 'AbortError') return;
      results = CURATED_PROJECTS.filter((p) =>
        `${p.name} ${p.description}`.toLowerCase().includes(q.toLowerCase())
      );
      status = 'GitHub rate-limited · Showing matching curated picks';
      render();
    }
  }

  async function openRepo(fullName) {
    mode = 'detail';
    openBackdrop();
    if (abortCtrl) abortCtrl.abort();
    abortCtrl = new AbortController();

    activeRepo =
      CURATED_PROJECTS.find((p) => p.full_name === fullName) ||
      results.find((p) => p.full_name === fullName) ||
      state.savedMeta[fullName] || {
        name: fullName.split('/')[1] || fullName,
        full_name: fullName,
        description: 'Fetching repository details from GitHub…',
        stargazers_count: 0,
        language: 'Loading',
        html_url: `https://github.com/${fullName}`,
      };
    releaseState = { status: 'loading', release: null, assets: [] };
    render();

    try {
      const [repoData, relData] = await Promise.all([
        fetchRepo(fullName, abortCtrl.signal),
        fetchLatestRelease(fullName, abortCtrl.signal),
      ]);
      activeRepo = repoData;
      releaseState = relData;
      render();
    } catch (err) {
      if (err.name === 'AbortError') return;
      releaseState = { status: 'error', release: null, assets: [] };
      render();
    }
  }

  return {
    openLibrary(initialQuery = '', initialCategory = 'All software') {
      mode = 'library';
      category = initialCategory;
      query = initialQuery;
      openBackdrop();
      if (query.trim()) {
        if (query.includes('/') && !query.includes(' ')) {
          openRepo(query.trim());
          return;
        }
        runGitHubSearch(query);
      } else {
        results = [...CURATED_PROJECTS];
        status = 'Curated selection · Search any repository on GitHub';
        render();
      }
    },
    openRepo,
    openSaved() {
      mode = 'saved';
      openBackdrop();
      render();
    },
    openLegal(tab = 'terms') {
      mode = 'legal';
      legalTab = tab;
      openBackdrop();
      render();
    },
  };
}
