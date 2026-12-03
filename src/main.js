import {
  CURATED_PROJECTS,
  detectUserOS,
  fetchLatestRelease,
  fetchRepo,
  searchGitHubRepos,
} from './github.js';
import { initLivingMotion } from './motion.js';
import {
  closeXRayDrawer,
  openXRayDrawer,
  renderBrowseView,
  renderHomeView,
  renderLegalView,
  renderSavedView,
  renderSoftwareDetailView,
  renderWorkbenchDock,
} from './ui.js';

const STORAGE_IDS_KEY = 'axero-saved';
const STORAGE_META_KEY = 'axero-saved-meta';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage may be disabled in private browsing
  }
}

const state = {
  route: window.location.hash.slice(1) || '/',
  curated: [...CURATED_PROJECTS],
  spotlightList: CURATED_PROJECTS.slice(0, 4),
  spotlightIndex: 0,
  osLens: detectUserOS(),
  category: 'All software',
  query: '',
  sort: 'Curated',
  listView: false,
  remoteRepos: null,
  statusMessage: 'Curated picks · Live GitHub stats refresh automatically',
  savedIds: readStorage(STORAGE_IDS_KEY, []),
  savedMeta: readStorage(STORAGE_META_KEY, {}),
  detailRepo: null,
  detailPlatform: null,
  detailError: false,
  detailRelease: { status: 'loading', release: null, assets: [] },
};

let searchTimer = null;
let searchAbort = null;
let detailAbort = null;
let xrayAbort = null;

function syncHeaderControls() {
  const path = state.route.split('?')[0];
  document.querySelectorAll('.nav-pill[data-route]').forEach((link) => {
    const active = link.dataset.route === path;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  document.querySelectorAll('.os-chip[data-os]').forEach((chip) => {
    const active = chip.dataset.os === state.osLens;
    chip.classList.toggle('is-active', active);
    chip.setAttribute('aria-pressed', String(active));
  });

  renderWorkbenchDock(state);
}

function getVisibleRepos() {
  const base = state.remoteRepos || state.curated;
  let filtered = base.filter((repo) => {
    const matchesCat =
      state.category === 'All software' ||
      repo.topics?.some((t) => {
        const tl = t.toLowerCase();
        return (
          tl === state.category.toLowerCase() ||
          (state.category === 'AI & ML' && tl.includes('machine-learning')) ||
          (state.category === 'Developer tools' && tl.includes('developer'))
        );
      });

    const matchesQuery =
      Boolean(state.remoteRepos) ||
      `${repo.name} ${repo.description || ''} ${repo.language || ''}`
        .toLowerCase()
        .includes(state.query.toLowerCase());

    return matchesCat && matchesQuery;
  });

  if (state.sort === 'Most starred') {
    filtered = [...filtered].sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));
  } else if (state.sort === 'Name A–Z') {
    filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  }
  return filtered;
}

function getSavedRepos() {
  return state.savedIds
    .map(
      (fullName) =>
        state.curated.find((r) => r.full_name === fullName) ||
        state.remoteRepos?.find((r) => r.full_name === fullName) ||
        state.savedMeta[fullName]
    )
    .filter(Boolean);
}

const handlers = {
  getVisibleRepos,
  getSavedRepos,

  onCycleSpotlight() {
    state.spotlightIndex = (state.spotlightIndex + 1) % state.spotlightList.length;
    renderCurrentRoute();
  },

  onSelectSpotlight(index) {
    state.spotlightIndex = index;
    renderCurrentRoute();
  },

  onToggleSave(repo) {
    const exists = state.savedIds.includes(repo.full_name);
    if (exists) {
      state.savedIds = state.savedIds.filter((id) => id !== repo.full_name);
    } else {
      state.savedIds = [...state.savedIds, repo.full_name];
      state.savedMeta[repo.full_name] = repo;
    }
    writeStorage(STORAGE_IDS_KEY, state.savedIds);
    writeStorage(STORAGE_META_KEY, state.savedMeta);
    syncHeaderControls();
    renderCurrentRoute();
  },

  onClearSaved() {
    state.savedIds = [];
    state.savedMeta = {};
    writeStorage(STORAGE_IDS_KEY, []);
    writeStorage(STORAGE_META_KEY, {});
    syncHeaderControls();
    renderCurrentRoute();
  },

  onOpenXRay(fullName) {
    if (xrayAbort) xrayAbort.abort();
    xrayAbort = new AbortController();
    openXRayDrawer(fullName, state, xrayAbort.signal);
  },

  onSearchChange(nextQuery) {
    state.query = nextQuery;
    clearTimeout(searchTimer);
    if (searchAbort) searchAbort.abort();

    if (!nextQuery.trim()) {
      state.remoteRepos = null;
      state.statusMessage = 'Curated picks · Live GitHub stats refresh automatically';
      renderCurrentRoute();
      return;
    }

    state.statusMessage = 'Searching GitHub Public API…';
    const statusEl = document.getElementById('browse-status-text');
    if (statusEl) statusEl.textContent = state.statusMessage;

    searchTimer = setTimeout(async () => {
      searchAbort = new AbortController();
      try {
        const data = await searchGitHubRepos(nextQuery, searchAbort.signal);
        state.remoteRepos = data.items || [];
        state.statusMessage = `${(data.total_count || 0).toLocaleString()} repositories found on GitHub`;
      } catch (err) {
        if (err.name === 'AbortError') return;
        state.remoteRepos = null;
        state.statusMessage = 'GitHub rate-limited or offline · Showing matching curated picks';
      }
      renderCurrentRoute();
    }, 450);
  },

  onCategoryChange(cat) {
    state.category = cat;
    renderCurrentRoute();
  },

  onSortChange(nextSort) {
    state.sort = nextSort;
    renderCurrentRoute();
  },

  onToggleLayout(isList) {
    state.listView = isList;
    renderCurrentRoute();
  },

  onResetFilters() {
    state.category = 'All software';
    state.query = '';
    state.remoteRepos = null;
    state.statusMessage = 'Curated picks · Live GitHub stats refresh automatically';
    renderCurrentRoute();
  },

  onSwitchDetailOS(os) {
    state.detailPlatform = os;
    renderCurrentRoute();
  },

  onRetryRelease() {
    if (state.detailRepo) {
      loadSoftwareRoute(state.detailRepo.full_name, true);
    }
  },
};

async function loadSoftwareRoute(fullName, forceReleaseRetry = false) {
  const root = document.getElementById('view-root');
  if (!root) return;

  if (detailAbort) detailAbort.abort();
  detailAbort = new AbortController();

  const localFallback =
    state.curated.find((r) => r.full_name === fullName) ||
    state.remoteRepos?.find((r) => r.full_name === fullName) ||
    state.savedMeta[fullName] ||
    null;

  state.detailRepo = localFallback;
  state.detailError = false;
  state.detailRelease = { status: 'loading', release: null, assets: [] };
  renderSoftwareDetailView(root, state, state.detailRepo, state.detailRelease, handlers);

  try {
    const [repoData, releaseData] = await Promise.all([
      fetchRepo(fullName, detailAbort.signal),
      fetchLatestRelease(fullName, detailAbort.signal),
    ]);
    state.detailRepo = repoData;
    state.detailRelease = releaseData;
    document.title = `${repoData.name} — Axero`;
    renderSoftwareDetailView(root, state, state.detailRepo, state.detailRelease, handlers);
  } catch (err) {
    if (err.name === 'AbortError') return;
    if (!state.detailRepo) state.detailError = true;
    state.detailRelease = forceReleaseRetry
      ? { status: 'error', release: null, assets: [] }
      : { status: 'error', release: null, assets: [] };
    renderSoftwareDetailView(root, state, state.detailRepo, state.detailRelease, handlers);
  }
}

function renderCurrentRoute() {
  const root = document.getElementById('view-root');
  if (!root) return;

  const path = state.route.split('?')[0];
  syncHeaderControls();

  if (path.startsWith('/software/')) {
    const fullName = decodeURIComponent(path.slice('/software/'.length));
    if (state.detailRepo?.full_name === fullName && state.detailRelease.status !== 'loading') {
      renderSoftwareDetailView(root, state, state.detailRepo, state.detailRelease, handlers);
    } else {
      loadSoftwareRoute(fullName);
    }
    return;
  }

  if (path === '/browse') {
    document.title = 'Discover open-source software — Axero';
    renderBrowseView(root, state, handlers);
    return;
  }

  if (path === '/saved') {
    document.title = 'Saved Workbench — Axero';
    renderSavedView(root, state, handlers);
    return;
  }

  if (path === '/terms' || path === '/privacy') {
    document.title = `${path === '/terms' ? 'Terms of use' : 'Privacy policy'} — Axero`;
    renderLegalView(root, path.slice(1), state.savedIds.length, handlers);
    return;
  }

  document.title = 'Axero — Open-source software, without closed doors';
  renderHomeView(root, state, handlers);
}

async function refreshHeroSpotlightStats() {
  try {
    const fresh = await fetchRepo('supabase/supabase');
    state.spotlightList = state.spotlightList.map((item) =>
      item.full_name === fresh.full_name ? { ...item, ...fresh, topics: item.topics } : item
    );
    state.curated = state.curated.map((item) =>
      item.full_name === fresh.full_name ? { ...item, ...fresh, topics: item.topics } : item
    );
    if ((state.route.split('?')[0] || '/') === '/') {
      renderCurrentRoute();
    }
  } catch {
    // Keep curated fallback silently if rate-limited
  }
}

function boot() {
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  document.querySelectorAll('.os-chip[data-os]').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.osLens = chip.dataset.os;
      if (state.osLens !== 'All') {
        state.detailPlatform = state.osLens;
      }
      syncHeaderControls();
      renderCurrentRoute();
    });
  });

  document.getElementById('dock-open-btn')?.addEventListener('click', () => {
    window.location.hash = '/saved';
  });

  document.getElementById('xray-close-btn')?.addEventListener('click', closeXRayDrawer);
  document.getElementById('xray-backdrop')?.addEventListener('click', closeXRayDrawer);
  document.getElementById('xray-drawer')?.addEventListener('click', (e) => {
    if (e.target.closest('[data-close-on-nav]')) closeXRayDrawer();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeXRayDrawer();
  });

  window.addEventListener('hashchange', () => {
    closeXRayDrawer();
    state.route = window.location.hash.slice(1) || '/';
    window.scrollTo({ top: 0, behavior: 'auto' });
    renderCurrentRoute();
  });

  renderCurrentRoute();
  initLivingMotion();
  refreshHeroSpotlightStats();
}

boot();
