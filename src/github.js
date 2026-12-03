export const CATEGORIES = [
  'All software',
  'Developer tools',
  'Design',
  'Productivity',
  'AI & ML',
  'Database',
];

export const PLATFORMS = ['Windows', 'macOS', 'Linux', 'Other'];

export const CURATED_PROJECTS = [
  {
    id: 1,
    name: 'supabase',
    full_name: 'supabase/supabase',
    description: 'The open-source Firebase alternative. Postgres, Auth, Storage, and Edge Functions.',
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
    description: 'Share files to nearby devices over local Wi-Fi without cloud uploads or accounts.',
    stargazers_count: 58400,
    language: 'Dart',
    html_url: 'https://github.com/localsend/localsend',
    topics: ['Productivity'],
    license: { spdx_id: 'MIT' },
  },
  {
    id: 5,
    name: 'zed',
    full_name: 'zed-industries/zed',
    description: 'High-performance, multiplayer code editor engineered in Rust for instant speed.',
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
    description: 'Bring projects, wikis, and teams together in an open workspace where you own your data.',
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
    name: 'shadcn/ui',
    full_name: 'shadcn-ui/ui',
    description: 'Accessible, customizable components you copy directly into your own codebase.',
    stargazers_count: 84200,
    language: 'TypeScript',
    html_url: 'https://github.com/shadcn-ui/ui',
    topics: ['Design', 'Developer tools'],
    license: { spdx_id: 'MIT' },
  },
];

export const AXERO_SCENARIOS = [
  {
    label: 'Backend',
    alert: 'Need an open-source backend without vendor lock-in.',
    reply: 'Supabase gives you Postgres, Auth, Storage, and Edge Functions with zero closed doors.',
    replyLink: { label: 'Inspect releases', repo: 'supabase/supabase' },
    voice: '82.5k stars · Apache-2.0 · Official builds ready',
  },
  {
    label: 'Design',
    alert: 'Looking for a fast whiteboard that keeps every sketch private.',
    reply: 'Excalidraw works locally in your browser with hand-drawn clarity and zero forced accounts.',
    replyLink: { label: 'Inspect releases', repo: 'excalidraw/excalidraw' },
    voice: '93.4k stars · MIT · Zero cloud lock-in',
  },
  {
    label: 'Local AI',
    alert: 'Want to run large language models privately on my own hardware.',
    reply: 'Ollama packages open models into native installers for macOS, Linux, and Windows.',
    replyLink: { label: 'Inspect releases', repo: 'ollama/ollama' },
    voice: '121k stars · MIT · Official installers ready',
  },
];

export const AXERO_LOGOS = [
  { name: 'Supabase', fullName: 'supabase/supabase', style: 'script', color: '#178052' },
  { name: 'Excalidraw', fullName: 'excalidraw/excalidraw', style: 'badge', color: '#2a6ee0' },
  { name: 'ollama', fullName: 'ollama/ollama', style: 'heavy', color: '#151515' },
  { name: 'localsend', fullName: 'localsend/localsend', style: 'round', color: '#e4572e' },
  { name: 'Zed', fullName: 'zed-industries/zed', style: 'mono', color: '#0f5f8a' },
  { name: 'AppFlowy', fullName: 'AppFlowy-IO/AppFlowy', style: 'serif', color: '#6b2bd9' },
];

export const STUDIO_STEPS = [
  {
    title: 'Search GitHub live',
    panel: 'create',
    text: 'Choose a software category or search any repository directly through GitHub’s public API.',
  },
  {
    title: 'Filter licenses & builds',
    panel: 'policies',
    text: 'Toggle OSI license preferences, exclude archived repos, and prioritize native desktop installers.',
  },
  {
    title: 'Scan official releases',
    panel: 'simulate',
    text: 'Check live release tags, file sizes, and platform compatibility across Windows, macOS, and Linux.',
  },
  {
    title: 'Download & save your stack',
    panel: 'deploy',
    text: 'Fetch publisher-signed installers directly from github.com and keep your favorite tools saved locally.',
  },
];

export const RELEASE_WALKTHROUGH = {
  caller: 'LocalSend',
  topic: 'localsend/localsend · GitHub Release',
  memory: ['MIT License · 58.4k stars', 'Zero accounts or tracking'],
  outcome: 'Official v1 release verified · Ready for Windows, macOS & Linux',
  lines: [
    {
      who: 'caller',
      mood: -0.45,
      text: 'I need to send large files between my phone and laptop without uploading to someone else’s cloud.',
    },
    {
      who: 'agent',
      mood: -0.1,
      memory: 'Local Wi-Fi · End-to-end TLS',
      text: 'LocalSend transfers files straight across your local Wi-Fi network with encrypted peer discovery.',
    },
    {
      who: 'caller',
      mood: 0.15,
      text: 'Does it work across Windows, macOS, and Linux without forcing a login?',
    },
    {
      who: 'agent',
      mood: 0.55,
      memory: 'Native .exe, .dmg & .AppImage',
      text: 'Yes. Every platform gets a native build published straight from the open-source repository.',
    },
    {
      who: 'caller',
      mood: 0.88,
      text: 'No subscriptions, clean code, and direct download. Exactly how software should feel.',
    },
  ],
};

export const AXERO_STATS = [
  { value: 0, from: 702, clock: true, label: 'Account sign-ups required', note: 'Typical SaaS onboarding 11:42' },
  { value: 100, suffix: '%', label: 'Direct from GitHub creators' },
  { value: 41, label: 'Languages & tool ecosystems' },
  { value: 1.2, decimals: 1, suffix: 'M+', label: 'Open-source repos indexed on GitHub' },
];

export const AXERO_QUOTES = [
  {
    quote: 'Good software shouldn’t disappear behind paywalls or forced accounts. When the code is open, builders keep control.',
    name: 'Priya Raman',
    role: 'Staff Infrastructure Engineer',
    company: 'Open Commons Lab',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=72&w=200',
  },
  {
    quote: 'Finding the actual installer inside a GitHub release page used to confuse everyone on our team. Now it takes one click.',
    name: 'Daniel Okafor',
    role: 'Design Systems Lead',
    company: 'Northbeam Studio',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=72&w=200',
  },
  {
    quote: 'We replaced four closed SaaS subscriptions with community-owned tools we can inspect, trust, and host ourselves.',
    name: 'Lena Marsh',
    role: 'Principal Architect',
    company: 'Fernhill Systems',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=72&w=200',
  },
];

export const LEGAL_COPY = {
  terms: [
    [
      'An independent open-source directory',
      'Axero helps you discover software hosted on GitHub. Projects belong to their respective creators and contributors. A listing does not imply affiliation, endorsement, or a security audit.',
    ],
    [
      'Downloads and licenses',
      'Downloads come directly from each project’s latest stable GitHub release. Operating systems are inferred from file names; always confirm architecture and compatibility with the publisher before installing.',
    ],
    [
      'Use with care',
      'Repository metadata may be rate-limited by GitHub. Review source code, checksums, and each project’s license before running third-party software.',
    ],
  ],
  privacy: [
    [
      'What stays on your device',
      'Saved project identifiers and snapshots are stored locally in your browser’s localStorage under axero-saved and axero-saved-repos. Nothing is synced to an Axero server.',
    ],
    [
      'Direct requests to GitHub',
      'Search queries, repository statistics, and release files are requested straight from GitHub’s public API (api.github.com), and fonts load from Google Fonts.',
    ],
    [
      'No account required',
      'Axero requires no login and includes zero tracking scripts or ad analytics. You can clear your saved tools on this device at any time.',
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
  return 'Windows';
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
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n);
}

export function formatBytes(bytes = 0) {
  if (!bytes) return 'Size unknown';
  const mb = bytes / 1048576;
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export async function fetchRepo(fullName, signal) {
  if (repoCache.has(fullName)) return repoCache.get(fullName);
  const res = await fetch(`https://api.github.com/repos/${fullName}`, { signal });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const data = await res.json();
  repoCache.set(fullName, data);
  return data;
}

export async function searchGitHubRepos(query, category = 'All software', sortBy = 'stars', signal) {
  const topicMap = {
    'Developer tools': 'developer-tools',
    Design: 'design',
    Productivity: 'productivity',
    'AI & ML': 'machine-learning',
    Database: 'database',
  };
  const qualifier = category !== 'All software' && topicMap[category] ? ` topic:${topicMap[category]}` : '';
  const q = `${query.trim()}${qualifier} archived:false stars:>100`.trim();
  const sortParam = sortBy === 'updated' ? 'updated' : 'stars';
  const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=${sortParam}&per_page=12`;

  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`GitHub search ${res.status}`);
  const data = await res.json();
  for (const item of data.items || []) {
    repoCache.set(item.full_name, item);
  }
  return data;
}

export async function fetchLatestRelease(fullName, signal) {
  if (releaseCache.has(fullName)) return releaseCache.get(fullName);
  const res = await fetch(`https://api.github.com/repos/${fullName}/releases/latest`, { signal });
  if (res.status === 404) {
    const empty = { status: 'empty', release: null, assets: [] };
    releaseCache.set(fullName, empty);
    return empty;
  }
  if (!res.ok) throw new Error(`GitHub release ${res.status}`);
  const release = await res.json();
  const assets = (release.assets || []).filter(
    (a) => !/\.(sha256|sha512|sig|asc|blockmap)$|checksums|sha256sum/i.test(a.name)
  );
  const result = { status: 'ready', release, assets };
  releaseCache.set(fullName, result);
  return result;
}
