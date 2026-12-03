export const CATEGORIES = [
  'All software',
  'Developer tools',
  'Design',
  'Productivity',
  'AI & ML',
  'Utilities',
];

export const PLATFORMS = ['Windows', 'macOS', 'Linux', 'Other'];

export const CURATED_PROJECTS = [
  {
    id: 1,
    name: 'supabase',
    full_name: 'supabase/supabase',
    description: 'The open-source Firebase alternative. Postgres, Auth, Storage, and Edge Functions built in the open.',
    stargazers_count: 82500,
    language: 'TypeScript',
    html_url: 'https://github.com/supabase/supabase',
    topics: ['Developer tools', 'Database'],
    license: { spdx_id: 'Apache-2.0' },
  },
  {
    id: 2,
    name: 'excalidraw',
    full_name: 'excalidraw/excalidraw',
    description: 'A virtual whiteboard for sketching hand-drawn like diagrams. Ideas, without friction.',
    stargazers_count: 93400,
    language: 'TypeScript',
    html_url: 'https://github.com/excalidraw/excalidraw',
    topics: ['Design', 'Productivity'],
    license: { spdx_id: 'MIT' },
  },
  {
    id: 3,
    name: 'ollama',
    full_name: 'ollama/ollama',
    description: 'Get up and running with large language models locally. Your machine, your models, your rules.',
    stargazers_count: 121000,
    language: 'Go',
    html_url: 'https://github.com/ollama/ollama',
    topics: ['AI & ML', 'Developer tools'],
    license: { spdx_id: 'MIT' },
  },
  {
    id: 4,
    name: 'localsend',
    full_name: 'localsend/localsend',
    description: 'Share files effortlessly to nearby devices over local Wi-Fi without cloud uploads or accounts.',
    stargazers_count: 58400,
    language: 'Dart',
    html_url: 'https://github.com/localsend/localsend',
    topics: ['Utilities', 'Productivity'],
    license: { spdx_id: 'MIT' },
  },
  {
    id: 5,
    name: 'zed',
    full_name: 'zed-industries/zed',
    description: 'High-performance, multiplayer code editor engineered in Rust for instant responsiveness.',
    stargazers_count: 56200,
    language: 'Rust',
    html_url: 'https://github.com/zed-industries/zed',
    topics: ['Developer tools'],
    license: { spdx_id: 'GPL-3.0' },
  },
  {
    id: 6,
    name: 'AppFlowy',
    full_name: 'AppFlowy-IO/AppFlowy',
    description: 'Bring projects, wikis, and teams together in an open workspace where you control your data.',
    stargazers_count: 60800,
    language: 'Dart',
    html_url: 'https://github.com/AppFlowy-IO/AppFlowy',
    topics: ['Productivity'],
    license: { spdx_id: 'AGPL-3.0' },
  },
  {
    id: 7,
    name: 'godot',
    full_name: 'godotengine/godot',
    description: 'Cross-platform 2D and 3D game engine owned completely by its community.',
    stargazers_count: 95100,
    language: 'C++',
    html_url: 'https://github.com/godotengine/godot',
    topics: ['Design', 'Developer tools'],
    license: { spdx_id: 'MIT' },
  },
  {
    id: 8,
    name: 'shadcn-ui',
    full_name: 'shadcn-ui/ui',
    description: 'Accessible, customizable UI primitives you copy directly into your own codebase.',
    stargazers_count: 84200,
    language: 'TypeScript',
    html_url: 'https://github.com/shadcn-ui/ui',
    topics: ['Design', 'Developer tools'],
    license: { spdx_id: 'MIT' },
  },
];

export const LEGAL_COPY = {
  terms: [
    [
      'An independent open-source directory',
      'Axero helps you discover software hosted on GitHub. Projects belong to their respective creators and contributors. A listing does not imply affiliation, endorsement, or a security audit.',
    ],
    [
      'Official GitHub releases & licenses',
      'Download links come directly from each project’s latest published GitHub Release via GitHub’s public API. Operating systems are inferred from published filenames; always confirm architecture and compatibility with the publisher before installing.',
    ],
    [
      'Use with care',
      'Repository metadata may be cached briefly in memory or rate-limited by GitHub. Review source code, checksums, and each project’s license before running software on your machine.',
    ],
  ],
  privacy: [
    [
      'What stays on your device',
      'Your Workbench bookmarks are stored solely in your browser’s localStorage under axero-saved. Nothing is uploaded to an Axero database or account.',
    ],
    [
      'Direct third-party requests',
      'Search queries, repository statistics, and release files are requested directly from GitHub’s public API (api.github.com), and fonts load from Google Fonts. Those providers process standard technical request metadata under their own privacy policies.',
    ],
    [
      'Zero tracking or accounts',
      'Axero requires no login and includes no behavioral ad trackers or third-party analytics scripts. You can clear all saved Workbench items on this page at any time.',
    ],
  ],
};

const repoCache = new Map();
const releaseCache = new Map();

export function detectUserOS() {
  const ua = navigator.userAgent || '';
  if (/win/i.test(ua)) return 'Windows';
  if (/mac/i.test(ua)) return 'macOS';
  if (/linux|x11/i.test(ua)) return 'Linux';
  return 'All';
}

export function classifyAssetPlatform(name = '') {
  const n = name.toLowerCase();
  if (/\.(exe|msi|msix|msixbundle)$/.test(n) || /windows|win32|win64|[._-]win[._-]/.test(n)) {
    return 'Windows';
  }
  if (/\.(dmg|pkg)$/.test(n) || /darwin|macos|osx|mac[._-]/.test(n)) {
    return 'macOS';
  }
  if (/\.(appimage|deb|rpm|flatpak|snap)$/.test(n) || /linux/.test(n)) {
    return 'Linux';
  }
  return 'Other';
}

export function formatStars(n = 0) {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(n);
}

export function formatBytes(bytes = 0) {
  if (!bytes) return 'Size unknown';
  const mb = bytes / 1048576;
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Generates bespoke, deterministic geometric SVG artwork for every project.
 */
export function createProjectArtSVG(repo) {
  const name = (repo?.name || 'tool').toLowerCase();
  const seed = hashSeed(repo?.full_name || name);
  const accents = ['#1F5EFF', '#E84A27', '#178052', '#111E2E'];
  const c1 = accents[seed % accents.length];
  const c2 = accents[(seed + 1) % accents.length];

  if (name.includes('supabase')) {
    return `<svg viewBox="0 0 80 80" class="repo-art-svg" aria-hidden="true">
      <circle cx="40" cy="40" r="32" fill="none" stroke="#111E2E" stroke-opacity="0.14" stroke-width="1.5"/>
      <path d="M44 10 18 44h21l-4 26 27-35H41Z" fill="#178052" stroke="#111E2E" stroke-width="2" stroke-linejoin="round"/>
    </svg>`;
  }

  if (name.includes('excalidraw')) {
    return `<svg viewBox="0 0 80 80" class="repo-art-svg" aria-hidden="true">
      <rect x="14" y="14" width="52" height="52" rx="14" fill="none" stroke="#1F5EFF" stroke-width="2.5" transform="rotate(-6 40 40)"/>
      <path d="M24 50c7-18 14-24 31-20" fill="none" stroke="#E84A27" stroke-width="3" stroke-linecap="round"/>
      <circle cx="24" cy="50" r="4" fill="#111E2E"/>
      <circle cx="55" cy="30" r="4" fill="#1F5EFF"/>
    </svg>`;
  }

  if (name === 'ollama') {
    return `<svg viewBox="0 0 80 80" class="repo-art-svg" aria-hidden="true">
      <circle cx="40" cy="40" r="24" fill="none" stroke="#111E2E" stroke-width="2.5"/>
      <circle cx="40" cy="40" r="13" fill="none" stroke="#E84A27" stroke-width="2.5" stroke-dasharray="6 4"/>
      <circle cx="33" cy="22" r="3.5" fill="#1F5EFF"/>
      <circle cx="47" cy="22" r="3.5" fill="#1F5EFF"/>
      <circle cx="40" cy="40" r="4" fill="#111E2E"/>
    </svg>`;
  }

  if (name.includes('localsend')) {
    return `<svg viewBox="0 0 80 80" class="repo-art-svg" aria-hidden="true">
      <circle cx="40" cy="40" r="28" fill="none" stroke="#178052" stroke-width="2" stroke-dasharray="4 5"/>
      <circle cx="40" cy="40" r="17" fill="none" stroke="#1F5EFF" stroke-width="2.5"/>
      <path d="m40 27 11 13-11 13-11-13Z" fill="#E84A27"/>
    </svg>`;
  }

  if (name.includes('shadcn')) {
    return `<svg viewBox="0 0 80 80" class="repo-art-svg" aria-hidden="true">
      <line x1="56" y1="20" x2="24" y2="52" stroke="#111E2E" stroke-width="5" stroke-linecap="round"/>
      <line x1="60" y1="36" x2="38" y2="58" stroke="#1F5EFF" stroke-width="5" stroke-linecap="round"/>
      <circle cx="24" cy="24" r="5" fill="#E84A27"/>
    </svg>`;
  }

  // Deterministic procedural artwork for any GitHub repository
  const shapeType = seed % 3;
  const rot = (seed % 7) * 12;
  const rInner = 10 + (seed % 9);

  if (shapeType === 0) {
    return `<svg viewBox="0 0 80 80" class="repo-art-svg" aria-hidden="true">
      <rect x="16" y="16" width="48" height="48" rx="14" fill="none" stroke="${c1}" stroke-width="2.2" transform="rotate(${rot} 40 40)"/>
      <circle cx="40" cy="40" r="${rInner}" fill="${c2}" fill-opacity="0.22" stroke="${c2}" stroke-width="2.2"/>
      <circle cx="40" cy="40" r="4" fill="#111E2E"/>
    </svg>`;
  }

  if (shapeType === 1) {
    return `<svg viewBox="0 0 80 80" class="repo-art-svg" aria-hidden="true">
      <polygon points="40,12 66,58 14,58" fill="none" stroke="${c1}" stroke-width="2.4" stroke-linejoin="round" transform="rotate(${rot} 40 40)"/>
      <circle cx="40" cy="40" r="${rInner}" fill="none" stroke="${c2}" stroke-width="2.2" stroke-dasharray="5 4"/>
      <circle cx="40" cy="40" r="3.5" fill="${c1}"/>
    </svg>`;
  }

  return `<svg viewBox="0 0 80 80" class="repo-art-svg" aria-hidden="true">
    <circle cx="33" cy="40" r="18" fill="none" stroke="${c1}" stroke-width="2.3"/>
    <circle cx="47" cy="40" r="18" fill="none" stroke="${c2}" stroke-width="2.3"/>
    <rect x="35" y="35" width="10" height="10" rx="3" fill="#111E2E" transform="rotate(45 40 40)"/>
  </svg>`;
}

export async function fetchRepo(fullName, signal) {
  if (repoCache.has(fullName)) {
    return repoCache.get(fullName);
  }
  const res = await fetch(`https://api.github.com/repos/${fullName}`, { signal });
  if (!res.ok) throw new Error(`GitHub status ${res.status}`);
  const data = await res.json();
  repoCache.set(fullName, data);
  return data;
}

export async function searchGitHubRepos(query, signal) {
  const clean = query.trim();
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(
    `${clean} archived:false stars:>100`
  )}&sort=stars&per_page=12`;

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`GitHub search status ${res.status}`);
  const data = await res.json();
  for (const item of data.items || []) {
    repoCache.set(item.full_name, item);
  }
  return data;
}

export async function fetchLatestRelease(fullName, signal) {
  if (releaseCache.has(fullName)) {
    return releaseCache.get(fullName);
  }
  const res = await fetch(`https://api.github.com/repos/${fullName}/releases/latest`, { signal });
  if (res.status === 404) {
    const emptyResult = { status: 'empty', release: null, assets: [] };
    releaseCache.set(fullName, emptyResult);
    return emptyResult;
  }
  if (!res.ok) throw new Error(`GitHub release status ${res.status}`);
  const release = await res.json();
  const assets = (release.assets || []).filter(
    (a) => !/\.(sha256|sha512|sig|asc|blockmap)$|checksums|sha256sum/i.test(a.name)
  );
  const result = { status: 'ready', release, assets };
  releaseCache.set(fullName, result);
  return result;
}
