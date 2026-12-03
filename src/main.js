import { STUDIO_STEPS } from './github.js';
import {
  bindMagneticPills,
  initNavDynamics,
  initPinnedCanvasScroll,
  initScrollChoreography,
  populateVistaRidgesAndImages,
  prefersReducedMotion,
} from './motion.js';
import {
  createAxeroModal,
  createStudioController,
  initHeroChat,
  initQuotesSection,
  renderLogosMarquee,
  renderStatsSection,
  renderWayHeading,
  initReleasePlayer,
} from './ui.js';

const STORAGE_IDS = 'axero-saved';
const STORAGE_META = 'axero-saved-repos';

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // Ignore storage quota / private browsing errors
  }
}

const state = {
  savedIds: readJSON(STORAGE_IDS, []),
  savedMeta: readJSON(STORAGE_META, {}),
};

function syncSavedCount() {
  const badge = document.getElementById('nav-saved-count');
  if (badge) {
    badge.textContent = String(state.savedIds.length).padStart(2, '0');
  }
}

function toggleSave(repo) {
  const exists = state.savedIds.includes(repo.full_name);
  if (exists) {
    state.savedIds = state.savedIds.filter((id) => id !== repo.full_name);
    delete state.savedMeta[repo.full_name];
  } else {
    state.savedIds = [...state.savedIds, repo.full_name];
    state.savedMeta[repo.full_name] = repo;
  }
  writeJSON(STORAGE_IDS, state.savedIds);
  writeJSON(STORAGE_META, state.savedMeta);
  syncSavedCount();
}

function smoothScrollToSection(hash) {
  if (!hash || !hash.startsWith('#')) return;
  const key = hash.slice(1);
  const el = document.querySelector(`[data-sec="${key}"]`);
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

function boot() {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  syncSavedCount();
  populateVistaRidgesAndImages();
  renderWayHeading();
  renderStatsSection();
  initQuotesSection();
  initNavDynamics();

  const modal = createAxeroModal(state, toggleSave);

  renderLogosMarquee((fullName) => modal.openRepo(fullName));
  initHeroChat((fullName) => modal.openRepo(fullName));
  initReleasePlayer(() => modal.openRepo('localsend/localsend'));

  const studioCtrl = createStudioController(
    (fullName) => modal.openRepo(fullName),
    () => modal.openLibrary()
  );
  const pinCtrl = initPinnedCanvasScroll(STUDIO_STEPS.length, (idx) => {
    studioCtrl.setActiveStep(idx);
  });
  studioCtrl.setJumpHandler((idx) => pinCtrl.jumpToStep(idx));

  const rootEl = document.getElementById('cnl-root');
  initScrollChoreography(rootEl);
  bindMagneticPills(rootEl);

  // Navigation scrolling & mobile sheet
  const sheet = document.getElementById('cnl-mobile-sheet');
  const burger = document.getElementById('nav-burger-btn');
  const sheetClose = document.getElementById('sheet-close-btn');

  function closeSheet() {
    if (sheet) sheet.hidden = true;
    burger?.setAttribute('aria-expanded', 'false');
  }

  burger?.addEventListener('click', () => {
    if (sheet) sheet.hidden = false;
    burger.setAttribute('aria-expanded', 'true');
  });
  sheetClose?.addEventListener('click', closeSheet);

  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      closeSheet();
      smoothScrollToSection(link.getAttribute('data-nav'));
    });
  });

  // Modal Triggers
  document.getElementById('nav-action-btn')?.addEventListener('click', () => modal.openLibrary());
  document.getElementById('hero-primary-btn')?.addEventListener('click', () => modal.openLibrary());
  document.getElementById('cta-open-modal-btn')?.addEventListener('click', () => modal.openLibrary());
  document.getElementById('footer-open-lib')?.addEventListener('click', () => modal.openLibrary());
  document.getElementById('sheet-action-btn')?.addEventListener('click', () => {
    closeSheet();
    modal.openLibrary();
  });

  document.getElementById('nav-saved-btn')?.addEventListener('click', () => modal.openSaved());
  document.getElementById('footer-saved-btn')?.addEventListener('click', () => modal.openSaved());
  document.getElementById('sheet-saved-btn')?.addEventListener('click', () => {
    closeSheet();
    modal.openSaved();
  });

  document.getElementById('footer-terms-btn')?.addEventListener('click', () => modal.openLegal('terms'));
  document.getElementById('bottom-terms-btn')?.addEventListener('click', () => modal.openLegal('terms'));
  document.getElementById('footer-privacy-btn')?.addEventListener('click', () => modal.openLegal('privacy'));
  document.getElementById('bottom-privacy-btn')?.addEventListener('click', () => modal.openLegal('privacy'));

  document.querySelectorAll('[data-quick-cat]').forEach((btn) => {
    btn.addEventListener('click', () => modal.openLibrary('', btn.dataset.quickCat));
  });

  // Night-sky CTA search form
  const ctaForm = document.getElementById('cta-search-form');
  const ctaInput = document.getElementById('cnl-cta-query');
  ctaForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = ctaInput?.value.trim() || '';
    if (!val) {
      ctaForm.classList.add('is-error');
      setTimeout(() => ctaForm.classList.remove('is-error'), 450);
      return;
    }
    modal.openLibrary(val);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
