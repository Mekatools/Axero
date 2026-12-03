import {
  CATEGORIES,
  CURATED_PROJECTS,
  LEGAL_COPY,
  PLATFORMS,
  classifyAssetPlatform,
  createProjectArtSVG,
  fetchLatestRelease,
  formatBytes,
  formatStars,
} from './github.js';
import { animateViewEntrance, bindTiltSurface } from './motion.js';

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

function iconSVG(name) {
  const map = {
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    up: '<path d="M7 17 17 7M7 7h10v10"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    xray: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01"/>',
  };
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${map[name] || map.arrow}</svg>`;
}

export function renderPrismSpotlight(state, mountEl, handlers) {
  if (!mountEl) return;
  const repo = state.spotlightList[state.spotlightIndex] || CURATED_PROJECTS[0];
  const isSaved = state.savedIds.includes(repo.full_name);

  mountEl.innerHTML = `
    <div class="prism-deck">
      <article class="prism-card">
        <div class="prism-top">
          <span class="mono-tag">Spotlight Specimen</span>
          <span class="prism-pill-live">${iconSVG('star')} ${escapeHTML(formatStars(repo.stargazers_count))}</span>
        </div>

        <div class="prism-art-stage">
          <div class="prism-halo"></div>
          <div class="prism-halo-alt"></div>
          <div class="prism-emblem-box">
            ${createProjectArtSVG(repo)}
          </div>
        </div>

        <div class="prism-meta">
          <h2>${escapeHTML(repo.name)}</h2>
          <p>${escapeHTML(repo.description || 'Community-built open-source software hosted on GitHub.')}</p>
        </div>

        <div class="prism-actions">
          <a href="#/software/${encodeURIComponent(repo.full_name).replace(/%2F/g, '/')}" class="btn-atelier-dark">
            ${iconSVG('download')}
            <span>Inspect releases</span>
          </a>
          <button type="button" class="btn-atelier-ghost" data-xray="${escapeHTML(repo.full_name)}">
            ${iconSVG('xray')}
            <span>Quick X-Ray</span>
          </button>
          <button
            type="button"
            class="bookmark-btn ${isSaved ? 'is-saved' : ''}"
            data-save="${escapeHTML(repo.full_name)}"
            aria-label="${isSaved ? 'Remove from Workbench' : 'Save to Workbench'}"
            aria-pressed="${isSaved}"
          >
            ${iconSVG('bookmark')}
          </button>
        </div>

        <div class="prism-footer-row">
          <span>By <strong>${escapeHTML(repo.full_name.split('/')[0])}</strong></span>
          <span class="mono-tag">${escapeHTML(repo.language || 'Open source')} · ${escapeHTML(repo.license?.spdx_id || 'OSS')}</span>
        </div>
      </article>

      <div class="prism-dots">
        <span class="mono-tag">Tilt &amp; cycle spotlight</span>
        <div class="prism-dot-list" role="tablist" aria-label="Spotlight tools">
          ${state.spotlightList
            .map(
              (item, idx) => `
            <button
              type="button"
              class="prism-dot ${idx === state.spotlightIndex ? 'is-active' : ''}"
              data-spotlight-dot="${idx}"
              aria-label="Show ${escapeHTML(item.name)}"
              aria-selected="${idx === state.spotlightIndex}"
            ></button>`
            )
            .join('')}
        </div>
      </div>
    </div>
  `;

  bindTiltSurface(mountEl.querySelector('.prism-card'));
  mountEl.querySelectorAll('[data-spotlight-dot]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onSelectSpotlight(Number(btn.dataset.spotlightDot)));
  });
  mountEl.querySelectorAll('[data-xray]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onOpenXRay(btn.dataset.xray));
  });
  mountEl.querySelectorAll('[data-save]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onToggleSave(repo));
  });
}

function renderRepoCardHTML(repo, state) {
  const isSaved = state.savedIds.includes(repo.full_name);
  const owner = repo.full_name.split('/')[0];
  const primaryTopic =
    repo.topics?.find((t) => CATEGORIES.includes(t)) || repo.language || 'Open source';
  const safePath = `#/software/${repo.full_name
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;

  return `
    <article class="repo-card">
      <div class="repo-card-top">
        <div class="repo-emblem-wrap">
          ${createProjectArtSVG(repo)}
        </div>
        <button
          type="button"
          class="bookmark-btn ${isSaved ? 'is-saved' : ''}"
          data-save="${escapeHTML(repo.full_name)}"
          aria-label="${isSaved ? 'Unsave' : 'Save'} ${escapeHTML(repo.name)}"
          aria-pressed="${isSaved}"
        >
          ${iconSVG('bookmark')}
        </button>
      </div>

      <div class="repo-card-body">
        <a href="${safePath}" class="repo-title-link">
          <span>${escapeHTML(repo.name)}</span>
          ${iconSVG('up')}
        </a>
        <p class="repo-owner">By ${escapeHTML(owner)} · ${escapeHTML(repo.license?.spdx_id || 'Open license')}</p>
        <p class="repo-desc">${escapeHTML(repo.description || 'An open-source project built by the GitHub community.')}</p>
      </div>

      <div class="repo-card-actions">
        <button type="button" class="btn-card-xray" data-xray="${escapeHTML(repo.full_name)}">
          ${iconSVG('xray')}
          <span>X-Ray ${state.osLens !== 'All' ? `(${escapeHTML(state.osLens)})` : 'Releases'}</span>
        </button>
        <a href="${safePath}" class="btn-card-open">
          <span>Details</span>
          ${iconSVG('arrow')}
        </a>
      </div>

      <div class="repo-card-foot">
        <span class="topic-chip">${escapeHTML(primaryTopic)}</span>
        <span class="star-stat">${iconSVG('star')} ${escapeHTML(formatStars(repo.stargazers_count))}</span>
      </div>
    </article>
  `;
}

function bindCardEvents(root, repoList, handlers) {
  root.querySelectorAll('.repo-card').forEach((card) => bindTiltSurface(card));

  root.querySelectorAll('[data-xray]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onOpenXRay(btn.dataset.xray));
  });

  root.querySelectorAll('[data-save]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fullName = btn.dataset.save;
      const found = repoList.find((r) => r.full_name === fullName);
      if (found) handlers.onToggleSave(found);
    });
  });
}

export function renderHomeView(root, state, handlers) {
  const preview = state.curated.slice(0, 6);
  root.innerHTML = `
    <section class="hero-stage" aria-labelledby="hero-heading">
      <div class="hero-grid">
        <div class="hero-editorial">
          <div class="studio-kicker">
            <span class="pulse-beacon" aria-hidden="true"></span>
            <span>Independently built. Open to everyone.</span>
          </div>

          <h1 id="hero-heading" class="hero-title" data-text="Great software. No closed doors.">
            <span class="title-line">Great software.</span>
            <span class="title-line title-italic">No closed doors.</span>
          </h1>

          <p class="hero-lead">
            A living open-source marketplace powered directly by GitHub. Explore creator-owned tools, inspect live builds for your machine, and download straight from the source.
          </p>

          <div class="hero-cta-row">
            <a href="#/browse" class="btn-atelier-primary">
              <span>Enter the archive</span>
              ${iconSVG('arrow')}
            </a>
            <button type="button" class="btn-atelier-ghost" id="hero-shuffle-btn">
              <span>Cycle spotlight</span>
            </button>
          </div>

          <div class="hero-trust">
            <div class="monogram-stack" aria-hidden="true">
              <span>SU</span><span>EX</span><span>OL</span><span>LS</span>
            </div>
            <p>Active OS Lens: <strong>${escapeHTML(state.osLens)}</strong> · Live metadata from GitHub Public API.</p>
          </div>
        </div>

        <div class="hero-prism-column" id="hero-spotlight-mount"></div>
      </div>
    </section>

    <section class="atelier-band" aria-labelledby="curated-band-heading">
      <div class="band-header">
        <div>
          <p class="mono-tag">Atelier Selections</p>
          <h2 id="curated-band-heading" class="band-title">Tools crafted in the open.</h2>
        </div>
        <a href="#/browse" class="btn-atelier-ghost">
          <span>Search all GitHub tools</span>
          ${iconSVG('up')}
        </a>
      </div>

      <div class="repo-grid">
        ${preview.map((repo) => renderRepoCardHTML(repo, state)).join('')}
      </div>
    </section>
  `;

  renderPrismSpotlight(state, root.querySelector('#hero-spotlight-mount'), handlers);
  root.querySelector('#hero-shuffle-btn')?.addEventListener('click', handlers.onCycleSpotlight);
  bindCardEvents(root, preview, handlers);
  animateViewEntrance(root);
}

export function renderBrowseView(root, state, handlers) {
  const visible = handlers.getVisibleRepos();

  root.innerHTML = `
    <section class="browse-shell" aria-labelledby="browse-heading">
      <div class="search-row">
        <div>
          <p class="mono-tag">The Open-Source Index</p>
          <h1 id="browse-heading" class="band-title">
            Discover software <span class="mono-tag">(${String(visible.length).padStart(2, '0')})</span>
          </h1>
        </div>

        <label class="search-box">
          ${iconSVG('search')}
          <input
            type="search"
            id="archive-search-input"
            value="${escapeHTML(state.query)}"
            placeholder="Search any repository on GitHub…"
            aria-label="Search GitHub open-source software"
          />
        </label>
      </div>

      <div class="filter-bar">
        <div class="category-pills" role="group" aria-label="Filter by category">
          ${CATEGORIES.map(
            (cat) => `
            <button
              type="button"
              class="cat-pill ${state.category === cat ? 'is-active' : ''}"
              data-category="${escapeHTML(cat)}"
              aria-pressed="${state.category === cat}"
            >${escapeHTML(cat)}</button>`
          ).join('')}
        </div>

        <div class="view-controls">
          <select class="sort-select" id="sort-select" aria-label="Sort software">
            ${['Curated', 'Most starred', 'Name A–Z']
              .map(
                (opt) =>
                  `<option value="${opt}" ${state.sort === opt ? 'selected' : ''}>${opt}</option>`
              )
              .join('')}
          </select>

          <div class="layout-toggle" role="group" aria-label="View layout">
            <button
              type="button"
              class="layout-btn ${!state.listView ? 'is-active' : ''}"
              data-layout="grid"
              aria-label="Grid view"
              aria-pressed="${!state.listView}"
            >${iconSVG('grid')}</button>
            <button
              type="button"
              class="layout-btn ${state.listView ? 'is-active' : ''}"
              data-layout="list"
              aria-label="List view"
              aria-pressed="${state.listView}"
            >${iconSVG('list')}</button>
          </div>
        </div>
      </div>

      <div class="repo-grid ${state.listView ? 'is-list' : ''}" id="browse-results-grid">
        ${
          visible.length
            ? visible.map((repo) => renderRepoCardHTML(repo, state)).join('')
            : `<div class="empty-state">
                <h3>A little too undiscovered.</h3>
                <p>Try another keyword or clear your category filter to explore more open-source tools.</p>
                <button type="button" class="btn-atelier-dark" id="reset-filters-btn">Reset filters</button>
              </div>`
        }
      </div>

      <div class="status-bar">
        <span role="status" id="browse-status-text">${escapeHTML(state.statusMessage)}</span>
        <span>OS Lens: ${escapeHTML(state.osLens)} · Powered by GitHub Public API</span>
      </div>
    </section>
  `;

  const searchInput = root.querySelector('#archive-search-input');
  searchInput?.addEventListener('input', (e) => handlers.onSearchChange(e.target.value));

  root.querySelectorAll('[data-category]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onCategoryChange(btn.dataset.category));
  });

  root.querySelector('#sort-select')?.addEventListener('change', (e) => {
    handlers.onSortChange(e.target.value);
  });

  root.querySelectorAll('[data-layout]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onToggleLayout(btn.dataset.layout === 'list'));
  });

  root.querySelector('#reset-filters-btn')?.addEventListener('click', handlers.onResetFilters);
  bindCardEvents(root, visible, handlers);
  animateViewEntrance(root);
}

export function renderSavedView(root, state, handlers) {
  const savedRepos = handlers.getSavedRepos();

  root.innerHTML = `
    <section class="browse-shell" aria-labelledby="saved-heading">
      <div class="search-row">
        <div>
          <p class="mono-tag">Your Stack Mat</p>
          <h1 id="saved-heading" class="band-title">
            Saved Workbench <span class="mono-tag">(${String(savedRepos.length).padStart(2, '0')})</span>
          </h1>
        </div>
        ${
          savedRepos.length
            ? `<button type="button" class="btn-atelier-ghost" id="clear-saved-btn">Clear Workbench</button>`
            : `<a href="#/browse" class="btn-atelier-primary">Discover tools</a>`
        }
      </div>

      ${
        savedRepos.length
          ? `<div class="workbench-matrix">
              ${savedRepos.map((repo) => renderRepoCardHTML(repo, state)).join('')}
            </div>`
          : `<div class="empty-state" style="margin-top:28px;">
              <h3>Your Workbench mat is clear.</h3>
              <p>Tap the bookmark icon on any project to pin tools here for side-by-side comparison and fast OS downloads.</p>
              <a href="#/browse" class="btn-atelier-dark">Explore the index</a>
            </div>`
      }
    </section>
  `;

  root.querySelector('#clear-saved-btn')?.addEventListener('click', handlers.onClearSaved);
  bindCardEvents(root, savedRepos, handlers);
  animateViewEntrance(root);
}

export function renderSoftwareDetailView(root, state, repo, releaseState, handlers) {
  if (!repo) {
    root.innerHTML = `
      <section class="browse-shell">
        <a href="#/browse" class="btn-atelier-ghost">← Back to archive</a>
        <div class="empty-state" style="margin-top:28px;">
          <h1>${state.detailError ? 'Project unavailable right now.' : 'Loading repository…'}</h1>
          <p>${
            state.detailError
              ? 'Check the repository slug or try again when GitHub’s public API is reachable.'
              : 'Fetching live project metadata and official releases from GitHub.'
          }</p>
        </div>
      </section>
    `;
    return;
  }

  const isSaved = state.savedIds.includes(repo.full_name);
  const owner = repo.full_name.split('/')[0];
  const activeOS =
    state.detailPlatform ||
    (state.osLens !== 'All' ? state.osLens : 'Windows');

  const assets = releaseState.assets || [];
  const filteredAssets = assets.filter((a) => classifyAssetPlatform(a.name) === activeOS);

  root.innerHTML = `
    <section class="browse-shell" aria-labelledby="software-detail-title">
      <a href="#/browse" class="btn-atelier-ghost">← Back to archive</a>

      <div class="detail-grid">
        <aside class="detail-aside">
          <div class="detail-emblem-large">
            ${createProjectArtSVG(repo)}
          </div>
          <p class="mono-tag" style="margin-top:16px;">${escapeHTML(repo.full_name)}</p>
          <h1 id="software-detail-title" class="detail-title">${escapeHTML(repo.name)}</h1>
          <p class="repo-owner">Created by <a href="${safeHttpsUrl(`https://github.com/${owner}`)}" target="_blank" rel="noreferrer" style="text-decoration:underline;">${escapeHTML(owner)}</a></p>
          <p class="repo-desc">${escapeHTML(repo.description || 'Community-maintained open-source repository on GitHub.')}</p>

          <div class="detail-stats">
            <div>
              <p class="detail-stat-label">Stars</p>
              <p class="detail-stat-value">${escapeHTML(formatStars(repo.stargazers_count))}</p>
            </div>
            <div>
              <p class="detail-stat-label">Language</p>
              <p class="detail-stat-value">${escapeHTML(repo.language || 'Mixed')}</p>
            </div>
            <div>
              <p class="detail-stat-label">License</p>
              <p class="detail-stat-value">${escapeHTML(repo.license?.spdx_id || 'See repo')}</p>
            </div>
          </div>

          <div class="prism-actions" style="margin-top:0;">
            <a href="${safeHttpsUrl(repo.html_url)}" target="_blank" rel="noreferrer" class="btn-atelier-ghost">
              <span>View source</span>
              ${iconSVG('up')}
            </a>
            <button
              type="button"
              class="btn-atelier-dark"
              id="detail-save-btn"
              aria-pressed="${isSaved}"
            >
              ${iconSVG('bookmark')}
              <span>${isSaved ? 'Saved on Workbench' : 'Save to Workbench'}</span>
            </button>
          </div>
        </aside>

        <section class="release-panel" aria-labelledby="release-heading">
          <div class="prism-top">
            <div>
              <p class="mono-tag">Straight from the creators</p>
              <h2 id="release-heading" class="band-title" style="font-size:2rem;">Choose your download.</h2>
            </div>
            ${
              releaseState.release?.tag_name
                ? `<span class="topic-chip">${escapeHTML(releaseState.release.tag_name)}</span>`
                : ''
            }
          </div>

          <div class="os-tabs" role="tablist" aria-label="Release operating system">
            ${PLATFORMS.map((os) => {
              const count = assets.filter((a) => classifyAssetPlatform(a.name) === os).length;
              return `
                <button
                  type="button"
                  role="tab"
                  aria-selected="${activeOS === os}"
                  class="os-tab-btn ${activeOS === os ? 'is-active' : ''}"
                  data-release-os="${os}"
                >
                  <span>${os}</span>
                  <span class="mono-tag" style="color:inherit;">${count}</span>
                </button>`;
            }).join('')}
          </div>

          <div id="release-assets-list" aria-live="polite">
            ${
              releaseState.status === 'loading'
                ? `<p class="repo-desc">Checking latest stable GitHub release…</p>`
                : releaseState.status === 'error'
                ? `<div class="empty-state">
                    <h3>Release files couldn’t be loaded.</h3>
                    <p>GitHub’s public API may be temporarily rate-limited. No download files were guessed.</p>
                    <button type="button" class="btn-atelier-dark" id="retry-release-btn">Try again</button>
                  </div>`
                : releaseState.status === 'empty'
                ? `<div class="empty-state">
                    <h3>No published binary release.</h3>
                    <p>This project may be a web framework, library, or CLI tool installed via source or package manager.</p>
                  </div>`
                : filteredAssets.length === 0
                ? `<div class="empty-state">
                    <h3>No ${escapeHTML(activeOS)} installers in this release.</h3>
                    <p>Try switching OS tabs above or inspect all release notes on GitHub.</p>
                  </div>`
                : filteredAssets
                    .map(
                      (asset) => `
                  <div class="asset-row">
                    <div>
                      <p class="asset-name">${escapeHTML(asset.name)}</p>
                      <p class="asset-meta">${escapeHTML(formatBytes(asset.size))} · ${escapeHTML(activeOS)} · Official GitHub asset</p>
                    </div>
                    <a
                      href="${safeHttpsUrl(asset.browser_download_url, repo.html_url)}"
                      class="download-trigger"
                      data-download-asset="${escapeHTML(asset.name)}"
                    >
                      ${iconSVG('download')}
                      <span>Download</span>
                    </a>
                  </div>`
                    )
                    .join('')
            }
          </div>

          <div id="seal-feedback-slot"></div>

          <div class="status-bar">
            <a href="${safeHttpsUrl(releaseState.release?.html_url || `${repo.html_url}/releases`)}" target="_blank" rel="noreferrer" style="text-decoration:underline;">
              All releases &amp; notes on GitHub ↗
            </a>
            <span>Axero verifies origin via github.com</span>
          </div>
        </section>
      </div>
    </section>
  `;

  root.querySelector('#detail-save-btn')?.addEventListener('click', () => handlers.onToggleSave(repo));
  root.querySelector('#retry-release-btn')?.addEventListener('click', handlers.onRetryRelease);
  root.querySelectorAll('[data-release-os]').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onSwitchDetailOS(btn.dataset.releaseOs));
  });
  root.querySelectorAll('[data-download-asset]').forEach((link) => {
    link.addEventListener('click', () => {
      const slot = root.querySelector('#seal-feedback-slot');
      if (!slot) return;
      slot.innerHTML = `
        <div class="seal-toast" role="status">
          <div>
            <strong>Downloading ${escapeHTML(link.dataset.downloadAsset)}</strong>
            <p class="mono-tag" style="margin-top:4px;">Fetched directly from ${escapeHTML(owner)} on GitHub</p>
          </div>
          <span class="seal-stamp-badge">Direct From Source</span>
        </div>
      `;
    });
  });

  animateViewEntrance(root);
}

export function renderLegalView(root, tab, savedCount, handlers) {
  const activeTab = tab === 'privacy' ? 'privacy' : 'terms';
  const blocks = LEGAL_COPY[activeTab];

  root.innerHTML = `
    <section class="legal-shell" aria-labelledby="legal-heading">
      <p class="mono-tag">Clarity First</p>
      <h1 id="legal-heading" class="band-title">${activeTab === 'terms' ? 'Terms of use.' : 'Privacy policy.'}</h1>

      <div class="os-tabs">
        <a href="#/terms" class="os-tab-btn ${activeTab === 'terms' ? 'is-active' : ''}">Terms of use</a>
        <a href="#/privacy" class="os-tab-btn ${activeTab === 'privacy' ? 'is-active' : ''}">Privacy policy</a>
      </div>

      <div class="legal-card">
        ${blocks
          .map(
            ([title, copy]) => `
          <div class="legal-block">
            <h3>${escapeHTML(title)}</h3>
            <p>${escapeHTML(copy)}</p>
          </div>`
          )
          .join('')}

        ${
          activeTab === 'privacy'
            ? `<div class="legal-block" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
                <span>${savedCount} saved project${savedCount === 1 ? '' : 's'} stored locally in this browser.</span>
                <button type="button" class="btn-atelier-ghost" id="privacy-clear-saved">Clear saved Workbench</button>
              </div>`
            : ''
        }
      </div>
    </section>
  `;

  root.querySelector('#privacy-clear-saved')?.addEventListener('click', handlers.onClearSaved);
  animateViewEntrance(root);
}

export function renderWorkbenchDock(state) {
  const dock = document.getElementById('workbench-dock');
  const tokensEl = document.getElementById('dock-tokens');
  const countPill = document.getElementById('dock-count-pill');
  const headerBadge = document.getElementById('header-saved-count');

  if (headerBadge) {
    headerBadge.textContent = String(state.savedIds.length).padStart(2, '0');
  }
  if (!dock || !tokensEl || !countPill) return;

  if (state.savedIds.length === 0 || state.route === '/saved') {
    dock.hidden = true;
    return;
  }

  dock.hidden = false;
  countPill.textContent = String(state.savedIds.length);
  tokensEl.innerHTML = state.savedIds
    .slice(0, 4)
    .map((fullName) => {
      const short = fullName.split('/')[1] || fullName;
      return `<span class="dock-token" title="${escapeHTML(fullName)}">${escapeHTML(short.slice(0, 2).toUpperCase())}</span>`;
    })
    .join('');
}

export async function openXRayDrawer(fullName, state, signal) {
  const backdrop = document.getElementById('xray-backdrop');
  const drawer = document.getElementById('xray-drawer');
  const titleEl = document.getElementById('xray-title');
  const bodyEl = document.getElementById('xray-body');
  if (!backdrop || !drawer || !titleEl || !bodyEl) return;

  backdrop.hidden = false;
  drawer.hidden = false;
  titleEl.textContent = fullName;
  bodyEl.innerHTML = `<p class="repo-desc">Scanning latest GitHub release assets for ${escapeHTML(fullName)}…</p>`;

  try {
    const releaseInfo = await fetchLatestRelease(fullName, signal);
    const targetOS = state.osLens === 'All' ? null : state.osLens;
    const assets = releaseInfo.assets || [];
    const matching = targetOS
      ? assets.filter((a) => classifyAssetPlatform(a.name) === targetOS)
      : assets;

    const fullPageHref = `#/software/${fullName.split('/').map(encodeURIComponent).join('/')}`;

    if (releaseInfo.status === 'empty') {
      bodyEl.innerHTML = `
        <div class="empty-state">
          <h3>No published binary release.</h3>
          <p>This repository distributes via source or package manager rather than desktop installers.</p>
          <a href="${fullPageHref}" class="btn-atelier-dark" data-close-on-nav>Open full software sheet</a>
        </div>
      `;
    } else {
      bodyEl.innerHTML = `
        <div class="prism-top" style="margin-bottom:16px;">
          <span class="topic-chip">${escapeHTML(releaseInfo.release?.tag_name || 'Latest')}</span>
          <span class="mono-tag">${targetOS ? `Filtered: ${escapeHTML(targetOS)}` : 'All platforms'}</span>
        </div>
        ${
          matching.length
            ? matching
                .slice(0, 6)
                .map(
                  (asset) => `
              <div class="asset-row">
                <div>
                  <p class="asset-name">${escapeHTML(asset.name)}</p>
                  <p class="asset-meta">${escapeHTML(formatBytes(asset.size))} · ${escapeHTML(classifyAssetPlatform(asset.name))}</p>
                </div>
                <a href="${safeHttpsUrl(asset.browser_download_url)}" class="download-trigger">
                  ${iconSVG('download')}
                  <span>Get</span>
                </a>
              </div>`
                )
                .join('')
            : `<p class="repo-desc">No direct ${escapeHTML(targetOS || '')} builds found in this release. Inspect all platforms on the software page.</p>`
        }
        <div style="margin-top:24px;">
          <a href="${fullPageHref}" class="btn-atelier-primary" data-close-on-nav>Open full Release Matrix</a>
        </div>
      `;
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
    bodyEl.innerHTML = `
      <div class="empty-state">
        <h3>Couldn’t reach GitHub releases.</h3>
        <p>GitHub’s public API may be temporarily rate-limited. Open the full software sheet or visit GitHub directly.</p>
        <a href="#/software/${fullName.split('/').map(encodeURIComponent).join('/')}" class="btn-atelier-dark" data-close-on-nav>Open software sheet</a>
      </div>
    `;
  }
}

export function closeXRayDrawer() {
  const backdrop = document.getElementById('xray-backdrop');
  const drawer = document.getElementById('xray-drawer');
  if (backdrop) backdrop.hidden = true;
  if (drawer) drawer.hidden = true;
}
