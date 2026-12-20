#!/usr/bin/env node
/**
 * Zero-dependency SVG generator for VedisVigourous's GitHub Profile README.
 * Concept: "A LIVE, transparent GitHub profile built out of contribution squares."
 *
 * Usage:
 *   node scripts/generate-profile.mjs [--theme red|red-violet|green]
 *
 * Assets read locally (zero runtime npm packages):
 *   - scripts/portrait-data.json  (56×56 flood-filled portrait extracted from 4.png)
 *   - scripts/stack-icons.json    (authentic Simple Icons inline vector paths)
 *
 * Environment:
 *   GITHUB_TOKEN  Optional. When set (e.g. in GitHub Actions), fetches live
 *                 GraphQL contribution calendar, streaks, stats, languages,
 *                 and featured repository metadata. Falls back gracefully to
 *                 public REST API + seeded snapshot when run offline.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "assets");
const PROJ_DIR = path.join(OUT_DIR, "projects");
const SOCIAL_DIR = path.join(OUT_DIR, "social");
const CERTS_DIR = path.join(OUT_DIR, "certs");

const USERNAME = "VedisVigourous";

// CLI theme switch: --theme red | red-violet | green
const themeArgIdx = process.argv.indexOf("--theme");
const THEME_NAME =
  themeArgIdx !== -1 && process.argv[themeArgIdx + 1]
    ? process.argv[themeArgIdx + 1]
    : process.env.PROFILE_THEME || "red";

const THEMES = {
  red: {
    dark: {
      levels: ["#161b22", "#4a0c13", "#7a111d", "#b81828", "#e5202e", "#ff4552"],
      // 10-step portrait shading (index 0 = deep dark hair/shirt that pops off #0d1117, index 9 = crisp bright highlight)
      portrait: [
        "#260c10", "#3d0e15", "#5a101b", "#7d1422", "#a51829",
        "#cf1f31", "#ef3242", "#ff5967", "#ff8e98", "#ffd4d8",
      ],
      accent: "#ff3b47",
      accentSoft: "#ff6b75",
      secondary: "#ff3b47",
      text: "#e6edf3",
      textSub: "#c9d1d9",
      muted: "#7d8590",
      rule: "#21262d",
      cardBorder: "#262c36",
      pillBg: "#ff3b47",
      pillBgOp: "0.09",
      pillBorder: "#ff3b47",
      pillBorderOp: "0.30",
      tileBg: "#ff3b47",
      tileBgOp: "0.035",
      scanColor: "#ff6b75",
      rim: "#591019",
    },
    light: {
      levels: ["#ebedf0", "#ffd6da", "#ff9ea8", "#f04858", "#d01424", "#8f0d18"],
      // Inverted natural tonal portrait on white: 0 = deep dark hair/shirt, 9 = soft rose-white skin highlight
      portrait: [
        "#24080c", "#420b12", "#620e19", "#851322", "#ab1a2b",
        "#cf2c3c", "#e8505f", "#f5828d", "#fab5bc", "#fce0e3",
      ],
      accent: "#cf222e",
      accentSoft: "#e5202e",
      secondary: "#cf222e",
      text: "#1f2328",
      textSub: "#32383f",
      muted: "#656d76",
      rule: "#d0d7de",
      cardBorder: "#d8dee4",
      pillBg: "#cf222e",
      pillBgOp: "0.06",
      pillBorder: "#cf222e",
      pillBorderOp: "0.26",
      tileBg: "#cf222e",
      tileBgOp: "0.028",
      scanColor: "#cf222e",
      rim: "#e8b4b9",
    },
  },
  "red-violet": {
    dark: {
      levels: ["#161b22", "#4a0c13", "#7a111d", "#b81828", "#e5202e", "#ff4552"],
      portrait: [
        "#1f0b11", "#330c18", "#4d0f22", "#6d1229", "#911630",
        "#b51b34", "#d92236", "#f53b4a", "#ff7484", "#ffc2cf",
      ],
      accent: "#ff3b47",
      accentSoft: "#ff6b75",
      secondary: "#a855f7",
      text: "#e6edf3",
      textSub: "#c9d1d9",
      muted: "#7d8590",
      rule: "#21262d",
      cardBorder: "#262c36",
      pillBg: "#a855f7",
      pillBgOp: "0.10",
      pillBorder: "#ff3b47",
      pillBorderOp: "0.32",
      tileBg: "#a855f7",
      tileBgOp: "0.04",
      scanColor: "#a855f7",
      rim: "#4b1663",
    },
    light: {
      levels: ["#ebedf0", "#ffd6da", "#ff9ea8", "#f04858", "#d01424", "#8f0d18"],
      portrait: [
        "#240812", "#420b1b", "#620e24", "#85132b", "#ab1a32",
        "#cf2c40", "#e85060", "#f5828e", "#fab5be", "#fce0e5",
      ],
      accent: "#cf222e",
      accentSoft: "#e5202e",
      secondary: "#7e22ce",
      text: "#1f2328",
      textSub: "#32383f",
      muted: "#656d76",
      rule: "#d0d7de",
      cardBorder: "#d8dee4",
      pillBg: "#7e22ce",
      pillBgOp: "0.06",
      pillBorder: "#cf222e",
      pillBorderOp: "0.26",
      tileBg: "#7e22ce",
      tileBgOp: "0.03",
      scanColor: "#7e22ce",
      rim: "#d8b4fe",
    },
  },
  green: {
    dark: {
      levels: ["#161b22", "#0e4429", "#006d32", "#1db954", "#2ee60f", "#39ff14"],
      portrait: [
        "#0b1c0e", "#0e2f15", "#0f471c", "#106324", "#14832c",
        "#1ca638", "#27cb44", "#39ea52", "#7dff86", "#c4ffc7",
      ],
      accent: "#39ff14",
      accentSoft: "#7dff5c",
      secondary: "#00f5a0",
      text: "#e6edf3",
      textSub: "#c9d1d9",
      muted: "#7d8590",
      rule: "#21262d",
      cardBorder: "#262c36",
      pillBg: "#39ff14",
      pillBgOp: "0.08",
      pillBorder: "#39ff14",
      pillBorderOp: "0.28",
      tileBg: "#39ff14",
      tileBgOp: "0.035",
      scanColor: "#39ff14",
      rim: "#0e4429",
    },
    light: {
      levels: ["#ebedf0", "#c6f7c2", "#7be874", "#32c23c", "#1b8e24", "#0e5a14"],
      portrait: [
        "#081c0c", "#0c3314", "#124d1d", "#186b28", "#208c34",
        "#2fae44", "#55c967", "#88de94", "#bdeec4", "#e0f7e3",
      ],
      accent: "#1a7f37",
      accentSoft: "#2da44e",
      secondary: "#1a7f37",
      text: "#1f2328",
      textSub: "#32383f",
      muted: "#656d76",
      rule: "#d0d7de",
      cardBorder: "#d8dee4",
      pillBg: "#1a7f37",
      pillBgOp: "0.06",
      pillBorder: "#1a7f37",
      pillBorderOp: "0.26",
      tileBg: "#1a7f37",
      tileBgOp: "0.028",
      scanColor: "#1a7f37",
      rim: "#a2e0ab",
    },
  },
};

const ACTIVE_THEME = THEMES[THEME_NAME] || THEMES.red;
const FONT_MONO = `'JetBrains Mono','Fira Code','Cascadia Code','SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace`;
const FONT_SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif`;

const FEATURED_REPOS = [
  {
    slug: "project-citadel",
    owner: "VedisVigourous",
    repo: "project-citadel",
    title: "project-citadel",
    badge: "Public",
    url: "https://github.com/VedisVigourous/project-citadel",
    desc: [
      "Vadanta OS — an interactive cyberpunk web OS with",
      "custom window manager, canvas FX & GSAP motion.",
    ],
    lang: "JavaScript",
    tags: ["React 19", "Vite", "GSAP"],
    stars: 8,
    forks: 1,
  },
  {
    slug: "dsavation",
    owner: "Technovation-ABES",
    repo: "DSAvation",
    title: "DSAvation",
    badge: "Org",
    url: "https://github.com/Technovation-ABES/DSAvation",
    desc: [
      "Official portal for Technovation ABES — structured",
      "DSA tracks, leaderboards & club event workflows.",
    ],
    lang: "TypeScript",
    tags: ["React", "Tailwind", "Vite"],
    stars: 6,
    forks: 4,
  },
  {
    slug: "gdg-official-website",
    owner: "Developer-Students-Club-ABESEC",
    repo: "GDG-Official-Website",
    title: "GDG-Official-Website",
    badge: "Org",
    url: "https://github.com/Developer-Students-Club-ABESEC/GDG-Official-Website",
    desc: [
      "Core Web Team build for GDG On Campus ABESEC —",
      "events hub, speaker showcases & chapter info.",
    ],
    lang: "TypeScript",
    tags: ["Next/React", "UI", "GDG"],
    stars: 9,
    forks: 5,
  },
  {
    slug: "hackdays-spiker",
    owner: "hobo7676",
    repo: "hackdays-spiker",
    title: "hackdays-spiker",
    badge: "Top 33",
    url: "https://github.com/hobo7676/hackdays-spiker",
    desc: [
      "MLH HackDays browser extension — placed Top 33",
      "out of 120+ competing teams in a live sprint.",
    ],
    lang: "JavaScript",
    tags: ["Extension", "MLH", "Hackathon"],
    stars: 4,
    forks: 2,
  },
  {
    slug: "police-daily-performa",
    owner: "VedisVigourous",
    repo: "Police-Daily-Performa",
    title: "Police-Daily-Performa",
    badge: "Public",
    url: "https://github.com/VedisVigourous/Police-Daily-Performa",
    desc: [
      "Structured daily reporting & record management",
      "system built for fast field entry and accuracy.",
    ],
    lang: "JavaScript",
    tags: ["Web App", "Forms", "Ops"],
    stars: 3,
    forks: 0,
  },
  {
    slug: "code-solutions",
    owner: "VedisVigourous",
    repo: "Code-Solutions",
    title: "Code-Solutions",
    badge: "Public",
    url: "https://github.com/VedisVigourous/Code-Solutions",
    desc: [
      "220+ curated DSA solutions, algorithms & Java",
      "problem-solving notes (3-Star Java, HackerRank).",
    ],
    lang: "Java",
    tags: ["DSA", "Algorithms", "3★"],
    stars: 5,
    forks: 1,
  },
];

// Curated 22 real tools matching Vadanta's exact profile + Creative Studio
const STACK_ORDER = [
  "Java", "Spring", "Postgres", "C++", "Python", "MySQL", "JavaScript", "TypeScript", "React", "Vite", "Tailwind",
  "Docker", "GCP", "Git", "GitHub", "Linux", "IntelliJ", "VS Code", "Premiere", "Photoshop", "After FX", "Figma",
];

// Helpers
const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function fmtCompact(n) {
  if (n >= 1000) {
    const v = n / 1000;
    return v >= 10 ? `${Math.round(v)}k` : `${v.toFixed(1).replace(/\.0$/, "")}k`;
  }
  return String(n);
}

function fmtComma(n) {
  return Number(n).toLocaleString("en-US");
}

function shortDate(iso) {
  const d = new Date(iso + "T00:00:00Z");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

function computeStreaks(days) {
  if (!days.length) return { current: 0, currentRange: "—", longest: 0, longestRange: "—" };
  let longest = 0, longestStart = null, longestEnd = null, run = 0, runStart = null;
  for (const d of days) {
    if (d.count > 0) {
      if (run === 0) runStart = d.date;
      run++;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = d.date;
      }
    } else {
      run = 0;
      runStart = null;
    }
  }
  let endIdx = days.length - 1;
  if (endIdx > 0 && days[endIdx].count === 0) endIdx--;
  let current = 0, currEnd = null, currStart = null;
  for (let i = endIdx; i >= 0; i--) {
    if (days[i].count > 0) {
      if (current === 0) currEnd = days[i].date;
      currStart = days[i].date;
      current++;
    } else break;
  }
  return {
    current,
    currentRange: currStart ? `${shortDate(currStart)} – ${shortDate(currEnd)}` : "No active streak",
    longest,
    longestRange: longestStart ? `${shortDate(longestStart)} – ${shortDate(longestEnd)}` : "—",
  };
}

function makeFallbackCalendar() {
  const rand = seededRand(20261220);
  const days = [];
  const today = new Date("2026-12-20T00:00:00Z");
  for (let i = 363; i >= 0; i--) {
    const dt = new Date(today.getTime() - i * 86400000);
    const iso = dt.toISOString().slice(0, 10);
    const dow = dt.getUTCDay();
    const wave = 0.5 + 0.5 * Math.sin(i / 18);
    const weekendDip = dow === 0 ? 0.65 : 1;
    const recentBoost = i < 20 ? 1 : 0;
    const midSprint = i > 130 && i < 175 ? 1 : 0;
    const r = rand();
    let count = 0;
    if (recentBoost && r > 0.06) count = 2 + Math.floor(rand() * 8);
    else if (midSprint && r > 0.12) count = 3 + Math.floor(rand() * 11);
    else if (r < 0.58 * wave * weekendDip + 0.18) {
      count = r < 0.08 ? 8 + Math.floor(rand() * 9) : 1 + Math.floor(rand() * 6);
    }
    days.push({ date: iso, count });
  }
  return days;
}

function buildFallbackData() {
  const days = makeFallbackCalendar();
  const totalContribs = days.reduce((s, d) => s + d.count, 0);
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  return {
    source: "fallback",
    commits: Math.max(1100, totalContribs),
    prs: 61,
    issues: 0,
    stars: 35,
    repos: 30,
    contributedTo: 37,
    totalContributions: Math.max(1100, totalContribs),
    languages: [
      { name: "JavaScript", pct: 43.7 },
      { name: "Java", pct: 31.8 },
      { name: "TypeScript", pct: 20.5 },
      { name: "CSS/HTML", pct: 2.8 },
      { name: "Other", pct: 1.2 },
    ],
    weeks,
    days,
    streaks: computeStreaks(days),
    projects: FEATURED_REPOS.map((p) => ({ ...p })),
  };
}

async function fetchGitHubData() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
  const data = buildFallbackData();

  if (token) {
    try {
      const query = `
        query($login: String!) {
          user(login: $login) {
            contributionsCollection {
              totalCommitContributions
              restrictedContributionsCount
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays { date contributionCount }
                }
              }
            }
            pullRequests(first: 1) { totalCount }
            issues(first: 1) { totalCount }
            repositoriesContributedTo(first: 1, contributionTypes: [COMMIT, PULL_REQUEST, REPOSITORY]) { totalCount }
            repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) {
              totalCount
              nodes {
                name
                stargazerCount
                forkCount
                primaryLanguage { name }
                languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
                  edges { size node { name } }
                }
              }
            }
          }
        }
      `;
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: {
          Authorization: `bearer ${token}`,
          "Content-Type": "application/json",
          "User-Agent": "VedisVigourous-Profile-Generator",
        },
        body: JSON.stringify({ query, variables: { login: USERNAME } }),
      });

      if (res.ok) {
        const json = await res.json();
        const u = json?.data?.user;
        if (u) {
          const cal = u.contributionsCollection.contributionCalendar;
          const weeks = cal.weeks.map((w) =>
            w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))
          );
          const days = weeks.flat();
          const ownedRepos = u.repositories.nodes || [];
          const stars = ownedRepos.reduce((sum, r) => sum + (r.stargazerCount || 0), 0);

          const langTotals = new Map();
          for (const repo of ownedRepos) {
            for (const edge of repo.languages?.edges || []) {
              const name = edge.node.name;
              if (name === "HTML" || name === "CSS") continue;
              langTotals.set(name, (langTotals.get(name) || 0) + edge.size);
            }
          }
          const totalBytes = [...langTotals.values()].reduce((a, b) => a + b, 0);
          if (totalBytes > 0) {
            const sorted = [...langTotals.entries()].sort((a, b) => b[1] - a[1]);
            const top4 = sorted.slice(0, 4);
            const topSum = top4.reduce((a, [, v]) => a + v, 0);
            const languages = top4.map(([name, size]) => ({
              name,
              pct: +((size / totalBytes) * 100).toFixed(1),
            }));
            const rest = totalBytes - topSum;
            if (rest > 0) languages.push({ name: "Other", pct: +((rest / totalBytes) * 100).toFixed(1) });
            data.languages = languages;
          }

          data.source = "graphql";
          data.commits =
            (u.contributionsCollection.totalCommitContributions || 0) +
            (u.contributionsCollection.restrictedContributionsCount || 0);
          data.totalContributions = cal.totalContributions || data.commits;
          data.prs = u.pullRequests.totalCount ?? data.prs;
          data.issues = u.issues.totalCount ?? data.issues;
          data.stars = stars;
          data.repos = u.repositories.totalCount ?? data.repos;
          data.contributedTo = u.repositoriesContributedTo.totalCount ?? data.contributedTo;
          data.weeks = weeks.slice(-52);
          data.days = days;
          data.streaks = computeStreaks(days);
        }
      }
    } catch (err) {
      console.warn("GraphQL fetch failed:", err.message);
    }
  }

  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "VedisVigourous-Profile-Generator",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  if (data.source === "fallback") {
    try {
      const r = await fetch(`https://api.github.com/users/${USERNAME}`, { headers });
      if (r.ok) {
        const u = await r.json();
        if (typeof u.public_repos === "number") data.repos = u.public_repos;
      }
    } catch {}
  }

  for (const proj of data.projects) {
    try {
      const r = await fetch(`https://api.github.com/repos/${proj.owner}/${proj.repo}`, { headers });
      if (r.ok) {
        const info = await r.json();
        proj.stars = info.stargazers_count ?? proj.stars;
        proj.forks = info.forks_count ?? proj.forks;
        if (info.language) proj.lang = info.language;
      }
    } catch {}
  }

  return data;
}

// Reusable animated hairline divider rule (subtle traveling crimson laser beam!)
function animatedRule(id, x1, x2, y, t, dur = "5.4s", delay = "0s") {
  const len = x2 - x1;
  const beamW = Math.min(140, Math.round(len * 0.24));
  return `
  <defs>
    <linearGradient id="${id}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${t.secondary}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="${id}c"><rect x="${x1}" y="${y - 2}" width="${len}" height="4"/></clipPath>
  </defs>
  <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${t.rule}" stroke-width="1"/>
  <g clip-path="url(#${id}c)">
    <rect x="${x1 - beamW}" y="${y - 0.7}" width="${beamW}" height="1.5" rx="0.7" fill="url(#${id})">
      <animate attributeName="x" from="${x1 - beamW}" to="${x2 + 20}" dur="${dur}" begin="${delay}" repeatCount="indefinite"/>
    </rect>
  </g>`;
}

// ---------------------------------------------------------------------------
// 1. HERO SVG — Sharp 56×56 4.png Portrait + Live Hologram Scan + VADANTA
// ---------------------------------------------------------------------------

function loadPortraitData() {
  const p = path.join(__dirname, "portrait-data.json");
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
}

const PIXEL_FONT = {
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
};

function generateHero(mode, portrait) {
  const t = ACTIVE_THEME[mode];
  const W = 860;
  const H = 266;
  const rand = seededRand(mode === "dark" ? 42 : 77);

  // Sharp 58×58 portrait derived from 1.png (candid coder pose, polygon-cutout silhouette!)
  const pCols = portrait ? portrait.width : 58;
  const pRows = portrait ? portrait.height : 58;
  const pCell = 3.58;
  const pGap = 0.56;
  const pPitch = pCell + pGap; // 4.14px → 58 * 4.14 = 240.1px square!
  const pOx = 10;
  const pOy = 13;
  const pW = pCols * pPitch;
  const pH = pRows * pPitch;

  const NUM_GROUPS = 18;
  const faceBuckets = Array.from({ length: NUM_GROUPS }, () => []);
  const rimSquares = [];
  const wordBuckets = Array.from({ length: NUM_GROUPS }, () => []);

  let styleRules = `
    .mono { font-family: ${FONT_MONO}; }
    .sans { font-family: ${FONT_SANS}; }
    @media (prefers-reduced-motion: reduce) {
      g, circle, rect, text { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
    @keyframes fadeUp {
      0% { opacity: 0; transform: translateY(6px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    .sub-in { opacity: 0; animation: fadeUp 0.5s cubic-bezier(0.16,1,0.3,1) 0.78s forwards; }
    @keyframes blinkDot {
      0%, 48% { opacity: 1; transform: scale(1); }
      52%, 100% { opacity: 0.28; transform: scale(0.85); }
    }
    .pulse-dot { transform-box: fill-box; transform-origin: center; animation: blinkDot 1.6s ease-in-out infinite; }
    @keyframes ringExpand {
      0% { opacity: 0.55; transform: scale(0.9); }
      100% { opacity: 0; transform: scale(2.7); }
    }
    .pulse-ring { transform-box: fill-box; transform-origin: center; animation: ringExpand 2.2s ease-out infinite; }
    @keyframes blinkCur {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    .cur { animation: blinkCur 1.05s steps(1) infinite; }
    @keyframes letterWave {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.62; }
    }
    .lw { animation: letterWave 2.8s ease-in-out infinite; }
    @keyframes emberTwinkle {
      0%, 100% { opacity: 0.9; }
      50% { opacity: 0.22; }
    }
    .em { animation: emberTwinkle 2.4s ease-in-out infinite; }
  `;

  for (let i = 0; i < NUM_GROUPS; i++) {
    const dx = Math.round((rand() - 0.5) * 110);
    const dy = Math.round((rand() - 0.5) * 85);
    const delayF = (i * 0.025).toFixed(3);
    const delayW = (0.14 + i * 0.032).toFixed(3);
    styleRules += `
      @keyframes fb${i} {
        0% { opacity: 0; transform: translate(${dx}px, ${dy}px) scale(0.5); }
        100% { opacity: 1; transform: translate(0, 0) scale(1); }
      }
      .f${i} { animation: fb${i} 0.62s cubic-bezier(0.16,1,0.3,1) ${delayF}s both; }
      @keyframes wb${i} {
        0% { opacity: 0; transform: translate(${Math.round(dx * 0.55)}px, ${Math.round(dy * 0.45)}px) scale(0.4); }
        100% { opacity: 1; transform: translate(0, 0) scale(1); }
      }
      .w${i} { animation: wb${i} 0.58s cubic-bezier(0.16,1,0.3,1) ${delayW}s both; }
    `;
  }

  // Render crisp 56×56 portrait with S-curve tonal mapping for ultra-sharp eyes, brows, nose, beard & hair!
  if (portrait) {
    const isFg = (gx, gy) =>
      gy >= 0 && gy < pRows && gx >= 0 && gx < pCols && portrait.rows[gy][gx] >= 0;

    for (let gy = 0; gy < pRows; gy++) {
      for (let gx = 0; gx < pCols; gx++) {
        const lum = portrait.rows[gy][gx];
        if (lum < 0) continue;

        // Soft bottom fade on last 7 rows so shirt & forearm melt seamlessly into GitHub canvas!
        let fadeOp = 1;
        if (gy >= pRows - 7) {
          fadeOp = ((pRows - gy) / 7.8).toFixed(2);
        }

        // Check outer silhouette edge — gives dark hair/shoulders a subtle crimson rim on dark canvas!
        const isEdge = !isFg(gx - 1, gy) || !isFg(gx + 1, gy) || !isFg(gx, gy - 1);
        // Contrast-enhanced 10-level mapping tailored to 4.png's real histogram (hair ~20-40, beard ~25-55, skin ~130-220)
        let idx;
        if (lum < 22) idx = 0;
        else if (lum < 38) idx = 1;
        else if (lum < 58) idx = 2;
        else if (lum < 88) idx = 3;
        else if (lum < 118) idx = 4;
        else if (lum < 145) idx = 5;
        else if (lum < 168) idx = 6;
        else if (lum < 188) idx = 7;
        else if (lum < 208) idx = 8;
        else idx = 9;

        // Highlight outer rim of hair/head subtly in dark mode so head doesn't sink into #0d1117
        const color = isEdge && idx <= 1 && mode === "dark" && gy < pRows * 0.65 ? t.rim : t.portrait[idx];

        // Keep eye catchlights & bright forehead crisp!
        const x = (pOx + gx * pPitch).toFixed(1);
        const y = (pOy + gy * pPitch).toFixed(1);
        const opAttr = fadeOp < 1 ? ` opacity="${fadeOp}"` : "";
        const gi = Math.min(NUM_GROUPS - 1, Math.floor((gy / pRows) * (NUM_GROUPS - 6) + rand() * 6));
        faceBuckets[gi].push(`<rect x="${x}" y="${y}" width="${pCell}" height="${pCell}" rx="0.85" fill="${color}"${opAttr}/>`);

        if (isEdge && idx >= 1 && gy < pRows * 0.55 && rand() > 0.7) {
          rimSquares.push(
            `<rect x="${x}" y="${y}" width="${pCell}" height="${pCell}" rx="0.85" fill="${t.accent}" opacity="0.22" class="em" style="animation-delay:${(rand() * 2.4).toFixed(2)}s"/>`
          );
        }
      }
    }
  }

  // Subtle floating data-pixel trail between portrait & VADANTA wordmark (living animated embers!)
  const bridge = [];
  for (let i = 0; i < 22; i++) {
    const bx = (pOx + pW + 3 + rand() * 26).toFixed(1);
    const by = (pOy + 18 + rand() * (pH - 42)).toFixed(1);
    const lvl = 1 + Math.floor(rand() * 4);
    const dur = (2.1 + rand() * 2.4).toFixed(2);
    const del = (rand() * 2.2).toFixed(2);
    bridge.push(
      `<rect x="${bx}" y="${by}" width="4.4" height="4.4" rx="1" fill="${t.levels[lvl]}">
        <animate attributeName="opacity" values="0.12;0.82;0.12" dur="${dur}s" begin="${del}s" repeatCount="indefinite"/>
      </rect>`
    );
  }

  // Wordmark: "VADANTA" in 5×7 contribution squares with live wave ripple across letters!
  const word = "VADANTA";
  const wCell = 11.2;
  const wGap = 2.4;
  const wPitch = wCell + wGap;
  const wOx = 290;
  const wOy = 52;

  const letterGroups = [];
  let colCursor = 0;
  for (let li = 0; li < word.length; li++) {
    const glyph = PIXEL_FONT[word[li]];
    const rects = [];
    for (let ry = 0; ry < glyph.length; ry++) {
      for (let rx = 0; rx < glyph[ry].length; rx++) {
        if (glyph[ry][rx] !== "1") continue;
        const grad = (7 - ry) / 7;
        let lvl = grad > 0.72 ? 5 : grad > 0.42 ? 4 : 3;
        if (li === word.length - 1 && ry === 0) lvl = 5;
        const x = (wOx + (colCursor + rx) * wPitch).toFixed(1);
        const y = (wOy + ry * wPitch).toFixed(1);
        const gi = Math.min(
          NUM_GROUPS - 1,
          Math.max(0, Math.floor((li / word.length) * (NUM_GROUPS - 5) + rand() * 5))
        );
        wordBuckets[gi].push(`<rect x="${x}" y="${y}" width="${wCell}" height="${wCell}" rx="2.2" fill="${t.levels[lvl]}"/>`);
        rects.push({ x, y, lvl });
      }
    }
    // Live ember wave sheen layered delicately on top of each letter
    const letterDelay = (li * 0.28).toFixed(2);
    letterGroups.push(
      `<g class="lw" style="animation-delay:${letterDelay}s">${rects
        .filter((_, idx) => idx % 2 === 0)
        .map((r) => `<rect x="${r.x}" y="${r.y}" width="${wCell}" height="${wCell}" rx="2.2" fill="${t.accentSoft}" opacity="0.22"/>`)
        .join("")}</g>`
    );
    colCursor += glyph[0].length + 1;
  }

  // Subtle ghost background pixel scatter behind wordmark
  const ghostStrip = [];
  for (let ry = 0; ry < 7; ry++) {
    for (let rx = 0; rx < 41; rx++) {
      if (rand() < 0.085) {
        const x = (wOx + rx * wPitch).toFixed(1);
        const y = (wOy + ry * wPitch).toFixed(1);
        ghostStrip.push(`<rect x="${x}" y="${y}" width="${wCell}" height="${wCell}" rx="2.2" fill="${t.levels[0]}" opacity="0.5"/>`);
      }
    }
  }

  const faceGroups = faceBuckets
    .map((arr, i) => (arr.length ? `<g class="f${i}">${arr.join("")}</g>` : ""))
    .join("\n  ");

  const wordGroups = wordBuckets
    .map((arr, i) => (arr.length ? `<g class="w${i}">${arr.join("")}</g>` : ""))
    .join("\n    ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>${styleRules}</style>

  <!-- Subtle ghost grid & animated floating embers -->
  <g>${ghostStrip.join("")}</g>
  <g>${bridge.join("")}</g>

  <!-- High-resolution ${pCols}×${pRows} square-mosaic portrait extracted from ${portrait ? esc(portrait.source) : "1.png"} -->
  ${faceGroups}
  <g>${rimSquares.join("")}</g>

  <!-- Assembling Block-Pixel Wordmark: VADANTA -->
  <g>
    ${wordGroups}
    ${letterGroups.join("")}
  </g>

  <!-- Bio, Live Status Beacon & Terminal Cursor -->
  <g class="sub-in">
    <text x="${wOx}" y="182" class="sans" font-size="16" font-weight="600" fill="${t.text}">CS undergrad building Vadanta OS &amp; Java / Spring backends</text>

    <circle cx="${wOx + 5}" cy="206" r="3.5" fill="${t.accent}" class="pulse-ring"/>
    <circle cx="${wOx + 5}" cy="206" r="3.5" fill="${t.accent}" class="pulse-dot"/>
    <text x="${wOx + 16}" y="210" class="mono" font-size="12" fill="${t.muted}">Ghaziabad, India  ·  ABESEC (9.13 CGPA)  ·  GSoC &amp; GSSoC '26</text>

    <text x="${wOx}" y="233" class="mono" font-size="11.5" fill="${t.muted}">$ open </text>
    <text x="${wOx + 51}" y="233" class="mono" font-size="11.5" fill="${t.accent}" font-weight="600">https://vadanta.is-a.dev</text>
    <rect x="${wOx + 225}" y="223" width="6.5" height="11.5" rx="1" fill="${t.accent}" class="cur"/>
    <text x="${wOx + 242}" y="233" class="mono" font-size="11" fill="${t.muted}">//  live &amp; building daily</text>
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 2. ABOUT SVG — git log --graph with traveling crimson commit pulse!
// ---------------------------------------------------------------------------

function generateAbout(mode) {
  const t = ACTIVE_THEME[mode];
  const W = 860;
  const H = 304;

  const commits = [
    { hash: "9c4f2a1", tag: "HEAD -> main", isHead: true, msg: "building Vadanta OS (vadanta.is-a.dev) — React 19, Vite, Tailwind, GSAP & Canvas", time: "now" },
    { hash: "7e1b8d0", tag: "feat/backend", msg: "architecting REST APIs & relational schemas with Java, Spring Boot & PostgreSQL", time: "2026" },
    { hash: "5a90c3e", tag: "chore/dsa", msg: "solved 220+ DSA problems · 3★ Java on HackerRank · daily problem solving", time: "2026" },
    { hash: "4d2e7b9", tag: "role/lead", msg: "Core Web Team @ GDG On Campus ABESEC & Technical Lead @ Technovation", time: "2025" },
    { hash: "3b8a1f4", tag: "cert/cloud", msg: "Oracle AI Certified Associate · 10+ Google Cloud Skill Badges · Deloitte Sim", time: "2025" },
    { hash: "2f6d0c8", tag: "win/hack", msg: "MLH HackDays Top 33 / 120+ teams · targeting GSoC & GSSoC '26", time: "2025" },
    { hash: "1a0c5e2", tag: "init", msg: "CS Undergrad @ ABESEC (9.13 CGPA) · Creative Studio (Pr, Ps, Ae, Figma)", time: "origin" },
  ];

  const startY = 74;
  const rowH = 33;
  const lineEndY = startY + (commits.length - 1) * rowH;

  const rows = commits
    .map((c, i) => {
      const y = startY + i * rowH;
      const delay = (0.12 + i * 0.07).toFixed(2);
      const node = c.isHead
        ? `<circle cx="20" cy="${y - 4}" r="8" fill="${t.accent}" opacity="0.24" class="head-ring"/>
           <circle cx="20" cy="${y - 4}" r="4.5" fill="${t.accent}"/>`
        : `<circle cx="20" cy="${y - 4}" r="3.6" fill="${t.levels[4]}"/>`;
      const tagPart = c.isHead
        ? `<tspan fill="${t.secondary}" font-weight="600">(${esc(c.tag)}) </tspan>`
        : `<tspan fill="${t.muted}">${esc(c.tag)}: </tspan>`;
      return `
      <g class="row" style="animation-delay:${delay}s">
        ${node}
        <text x="42" y="${y}" class="mono" font-size="12" fill="${t.accent}" font-weight="600">${c.hash}</text>
        <text x="108" y="${y}" class="mono" font-size="12" fill="${t.textSub}">${tagPart}${esc(c.msg)}</text>
        <text x="${W - 8}" y="${y}" class="mono" font-size="11" fill="${t.muted}" text-anchor="end">${esc(c.time)}</text>
      </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    .mono { font-family: ${FONT_MONO}; }
    .sans { font-family: ${FONT_SANS}; }
    @media (prefers-reduced-motion: reduce) {
      .row, .rail, .head-ring, .packet { animation: none !important; opacity: 1 !important; transform: none !important; stroke-dashoffset: 0 !important; }
    }
    @keyframes rowIn {
      0% { opacity: 0; transform: translateX(-8px); }
      100% { opacity: 1; transform: translateX(0); }
    }
    .row { opacity: 0; animation: rowIn 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
    @keyframes headPulse {
      0%, 100% { transform: scale(1); opacity: 0.34; }
      50% { transform: scale(1.75); opacity: 0.05; }
    }
    .head-ring { transform-box: fill-box; transform-origin: center; animation: headPulse 2.1s ease-in-out infinite; }
    @keyframes drawLine { from { stroke-dashoffset: 240; } to { stroke-dashoffset: 0; } }
    .rail { stroke-dasharray: 240; animation: drawLine 0.9s ease-out forwards; }
  </style>

  ${animatedRule(`abRule-${mode}`, 0, W, 12, t, "6.2s", "0.4s")}
  <rect x="0" y="29" width="8" height="8" rx="1.5" fill="${t.accent}"/>
  <text x="16" y="38" class="mono" font-size="14" font-weight="700" fill="${t.text}">about</text>
  <text x="74" y="38" class="mono" font-size="12" fill="${t.muted}">git log --graph --oneline</text>

  <!-- Vertical git rail + live traveling signal packet -->
  <line x1="20" y1="${startY - 4}" x2="20" y2="${lineEndY - 4}" stroke="${t.levels[3]}" stroke-width="2" class="rail"/>
  <circle cx="20" cy="${startY - 4}" r="3.2" fill="${t.accentSoft}" class="packet">
    <animate attributeName="cy" values="${startY - 4};${lineEndY - 4};${startY - 4}" dur="5.2s" repeatCount="indefinite"/>
    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" dur="5.2s" repeatCount="indefinite"/>
  </circle>

  ${rows}
</svg>`;
}

// ---------------------------------------------------------------------------
// 3. STACK SVG — Authentic Simple Icons inside themed glass tiles + glow wave
// ---------------------------------------------------------------------------

function loadStackIcons() {
  const p = path.join(__dirname, "stack-icons.json");
  if (!fs.existsSync(p)) return [];
  const all = JSON.parse(fs.readFileSync(p, "utf8"));
  const map = new Map(all.map((i) => [i.label, i]));
  return STACK_ORDER.map((label) => map.get(label)).filter(Boolean);
}

function generateStack(mode, icons) {
  const t = ACTIVE_THEME[mode];
  const W = 860;
  const H = 228;
  const cols = 11;
  const tile = 46;
  const cellW = W / cols;

  const tiles = icons
    .map((item, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const cx = c * cellW + cellW / 2;
      const x = cx - tile / 2;
      const y = 64 + r * 78;
      const popDelay = (0.06 + idx * 0.025).toFixed(3);
      const waveDelay = ((c + r * 2) * 0.22).toFixed(2);
      const iconFill = item.label === "GitHub" ? t.text : t.text;
      const dotColor = item.label === "GitHub" ? t.accent : item.color;
      const glyph = item.d
        ? `<g transform="translate(${(cx - 11.5).toFixed(1)}, ${(y + 11.5).toFixed(1)}) scale(0.96)">
             <path d="${item.d}" fill="${iconFill}"/>
           </g>`
        : `<text x="${cx.toFixed(1)}" y="${y + 28}" class="mono" font-size="12" font-weight="700" fill="${iconFill}" text-anchor="middle">${esc(item.label.slice(0, 2))}</text>`;

      return `
      <g class="tile" style="animation-delay:${popDelay}s">
        <rect x="${x.toFixed(1)}" y="${y}" width="${tile}" height="${tile}" rx="10" fill="${t.tileBg}" fill-opacity="${t.tileBgOp}" stroke="${t.cardBorder}" stroke-width="1"/>
        <!-- Animated breathing crimson border shimmer wave -->
        <rect x="${x.toFixed(1)}" y="${y}" width="${tile}" height="${tile}" rx="10" fill="none" stroke="${t.accent}" stroke-width="1.2" class="tile-glow" style="animation-delay:${waveDelay}s"/>
        <!-- Tiny brand-color contribution-square badge -->
        <rect x="${(x + tile - 9).toFixed(1)}" y="${y + 4.5}" width="5" height="5" rx="1" fill="${dotColor}" fill-opacity="0.95"/>
        ${glyph}
        <text x="${cx.toFixed(1)}" y="${y + tile + 16}" class="mono" font-size="10" fill="${t.muted}" text-anchor="middle">${esc(item.label)}</text>
      </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    .mono { font-family: ${FONT_MONO}; }
    @media (prefers-reduced-motion: reduce) {
      .tile, .tile-glow { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
    @keyframes tilePop {
      0% { opacity: 0; transform: translateY(6px) scale(0.9); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    .tile { opacity: 0; transform-box: fill-box; transform-origin: center; animation: tilePop 0.42s cubic-bezier(0.16,1,0.3,1) forwards; }
    @keyframes glowWave {
      0%, 72%, 100% { opacity: 0.0; }
      85% { opacity: 0.65; }
    }
    .tile-glow { opacity: 0; animation: glowWave 4.6s ease-in-out infinite; }
  </style>

  ${animatedRule(`stRule-${mode}`, 0, W, 12, t, "5.6s", "1.1s")}
  <rect x="0" y="29" width="8" height="8" rx="1.5" fill="${t.accent}"/>
  <text x="16" y="38" class="mono" font-size="14" font-weight="700" fill="${t.text}">stack</text>
  <text x="74" y="38" class="mono" font-size="12" fill="${t.muted}">ls ~/stack | wc -l  <tspan fill="${t.accent}">${icons.length}</tspan></text>
  <text x="${W}" y="38" class="mono" font-size="10.5" fill="${t.muted}" text-anchor="end">backend · frontend · cloud · creative</text>

  ${tiles}
</svg>`;
}

// ---------------------------------------------------------------------------
// 4. STATS + LANGUAGES SVG — Live pulsing square bars + breathing waffle grid
// ---------------------------------------------------------------------------

function generateStatsAndLangs(mode, data) {
  const t = ACTIVE_THEME[mode];
  const W = 860;
  const H = 264;

  const metrics = [
    { label: "commits", value: data.commits, text: fmtCompact(data.commits) },
    { label: "PRs", value: data.prs, text: fmtCompact(data.prs) },
    { label: "issues", value: data.issues, text: fmtCompact(data.issues) },
    { label: "stars", value: data.stars, text: fmtCompact(data.stars) },
    { label: "repos", value: data.repos, text: fmtCompact(data.repos) },
  ];

  const maxVal = Math.max(10, ...metrics.map((m) => m.value));
  const maxBlocks = 12;
  const blockW = 52;
  const blockH = 8.5;
  const blockGap = 3;
  const baseY = 224;

  const bars = metrics
    .map((m, ci) => {
      const bx = 22 + ci * 88;
      let count = 0;
      if (m.value > 0) {
        count = Math.max(
          2,
          Math.min(maxBlocks, Math.round((Math.log10(m.value + 1) / Math.log10(maxVal + 1)) * maxBlocks))
        );
      }
      const squares = [];
      for (let r = 0; r < maxBlocks; r++) {
        const sy = baseY - (r + 1) * (blockH + blockGap);
        if (r < count) {
          const frac = (r + 1) / count;
          const lvl = frac >= 0.88 ? 5 : frac >= 0.6 ? 4 : frac >= 0.32 ? 3 : 2;
          const isCap = r === count - 1;
          const eqDelay = (ci * 0.35 + r * 0.08).toFixed(2);
          squares.push(
            `<rect class="${isCap ? "cap" : "eq"}" style="animation-delay:${eqDelay}s" x="${bx}" y="${sy.toFixed(1)}" width="${blockW}" height="${blockH}" rx="2" fill="${t.levels[lvl]}"/>`
          );
        } else if (m.value === 0 && r === 0) {
          squares.push(`<rect x="${bx}" y="${sy.toFixed(1)}" width="${blockW}" height="${blockH}" rx="2" fill="${t.levels[0]}"/>`);
        }
      }
      const topY = baseY - Math.max(1, count) * (blockH + blockGap) - 8;
      return `
        ${squares.join("")}
        <text x="${bx + blockW / 2}" y="${topY.toFixed(1)}" class="mono" font-size="13.5" font-weight="700" fill="${t.text}" text-anchor="middle">${esc(m.text)}</text>
        <text x="${bx + blockW / 2}" y="${baseY + 18}" class="mono" font-size="11" fill="${t.muted}" text-anchor="middle">${esc(m.label)}</text>
      `;
    })
    .join("");

  const wCols = 10, wRows = 6, totalSq = 60;
  const wOx = 496, wOy = 86, wSize = 18, wGap = 3.5;
  const langs = data.languages.slice(0, 5);
  const langLevels = [5, 4, 3, 2, 1];
  const assignments = [];
  let used = 0;
  langs.forEach((l, i) => {
    const cnt = i === langs.length - 1 ? Math.max(0, totalSq - used) : Math.max(1, Math.round((l.pct / 100) * totalSq));
    for (let k = 0; k < cnt && used < totalSq; k++) {
      assignments.push(langLevels[i] ?? 1);
      used++;
    }
  });
  while (assignments.length < totalSq) assignments.push(0);

  const waffle = [];
  for (let i = 0; i < totalSq; i++) {
    const r = Math.floor(i / wCols);
    const c = i % wCols;
    const x = wOx + c * (wSize + wGap);
    const y = wOy + r * (wSize + wGap);
    const lvl = assignments[i];
    const delay = ((c + r) * 0.14).toFixed(2);
    waffle.push(`<rect class="wf" style="animation-delay:${delay}s" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${wSize}" height="${wSize}" rx="3" fill="${t.levels[lvl]}"/>`);
  }

  const legend = langs
    .map((l, i) => {
      const ly = wOy + 12 + i * 24;
      const lvl = langLevels[i] ?? 1;
      return `
      <rect x="728" y="${ly - 9}" width="10" height="10" rx="2" fill="${t.levels[lvl]}"/>
      <text x="745" y="${ly}" class="mono" font-size="11.5" fill="${t.textSub}">${esc(l.name)}</text>
      <text x="${W - 4}" y="${ly}" class="mono" font-size="11" fill="${t.muted}" text-anchor="end">${l.pct.toFixed(1)}%</text>
    `;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    .mono { font-family: ${FONT_MONO}; }
    @media (prefers-reduced-motion: reduce) {
      .eq, .cap, .wf { animation: none !important; opacity: 1 !important; }
    }
    @keyframes eqBreath {
      0%, 70%, 100% { opacity: 1; }
      85% { opacity: 0.62; }
    }
    .eq { animation: eqBreath 3.4s ease-in-out infinite; }
    @keyframes capGlow {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.45; }
    }
    .cap { animation: capGlow 1.9s ease-in-out infinite; }
    @keyframes wfWave {
      0%, 75%, 100% { opacity: 1; }
      88% { opacity: 0.56; }
    }
    .wf { animation: wfWave 4.8s ease-in-out infinite; }
  </style>

  ${animatedRule(`slL-${mode}`, 0, 462, 12, t, "4.8s", "0.2s")}
  <rect x="0" y="29" width="8" height="8" rx="1.5" fill="${t.accent}"/>
  <text x="16" y="38" class="mono" font-size="14" font-weight="700" fill="${t.text}">stats</text>
  <text x="462" y="38" class="mono" font-size="11" fill="${t.muted}" text-anchor="end">contributed to ${data.contributedTo}</text>

  <line x1="16" y1="${baseY}" x2="454" y2="${baseY}" stroke="${t.rule}" stroke-width="1"/>
  ${bars}

  ${animatedRule(`slR-${mode}`, 496, W, 12, t, "4.8s", "2.1s")}
  <rect x="496" y="29" width="8" height="8" rx="1.5" fill="${t.accent}"/>
  <text x="512" y="38" class="mono" font-size="14" font-weight="700" fill="${t.text}">languages</text>
  <text x="${W}" y="38" class="mono" font-size="11" fill="${t.muted}" text-anchor="end">60-block share</text>

  ${waffle.join("")}
  ${legend}
</svg>`;
}

// ---------------------------------------------------------------------------
// 5. STREAK SVG — 52-week crimson heatmap BUILT LIVE by a CoC-style Builder!
// ---------------------------------------------------------------------------

function buildPixelBuilderSprite(t) {
  // Original cute pixel-art Builder inspired by classic strategy games:
  // golden helmet, warm determined face, dark-crimson tunic + denim overalls,
  // boots, and a swinging hammer arm emitting spark pixels on every strike!
  return `
  <g id="builder-body">
    <!-- Subtle contact shadow -->
    <ellipse cx="0" cy="21" rx="8.5" ry="2.2" fill="#000000" opacity="0.28"/>

    <!-- Tiny bouncing body group -->
    <g>
      <animateTransform attributeName="transform" type="translate" values="0,0; 0,-2; 0,0; 0,-1.5; 0,0" dur="0.55s" repeatCount="indefinite"/>

      <!-- Left/Right Boots -->
      <rect x="-6.5" y="17.5" width="4.5" height="3.2" rx="1" fill="#5c3a21"/>
      <rect x="2" y="17.5" width="4.5" height="3.2" rx="1" fill="#5c3a21"/>

      <!-- Legs / Denim Overalls -->
      <rect x="-6" y="10" width="12" height="8" rx="1.5" fill="#3b5b92"/>
      <!-- Theme crimson shirt / sash -->
      <rect x="-6" y="9" width="12" height="3.2" rx="1" fill="${t.accent}"/>
      <!-- Overall straps + gold buckle -->
      <rect x="-4.5" y="9.5" width="2" height="5" rx="0.6" fill="#3b5b92"/>
      <rect x="2.5" y="9.5" width="2" height="5" rx="0.6" fill="#3b5b92"/>
      <rect x="-1.5" y="12.5" width="3" height="2.2" rx="0.6" fill="#f6c445"/>

      <!-- Left hand -->
      <rect x="-8.5" y="10.5" width="3" height="3.5" rx="1" fill="#f2c29b"/>

      <!-- Head -->
      <rect x="-5.5" y="0.5" width="11" height="9" rx="2.5" fill="#f2c29b"/>
      <!-- Determined pixel eyes + eyebrows -->
      <rect x="-3" y="4" width="2" height="2.2" rx="0.5" fill="#1e1b18"/>
      <rect x="1.5" y="4" width="2" height="2.2" rx="0.5" fill="#1e1b18"/>
      <rect x="-3.4" y="2.8" width="2.8" height="0.9" rx="0.3" fill="#4a2e16"/>
      <rect x="1.1" y="2.8" width="2.8" height="0.9" rx="0.3" fill="#4a2e16"/>
      <!-- Tiny mustache / grin -->
      <rect x="-2.4" y="7.1" width="5.2" height="1.2" rx="0.5" fill="#5e3a1c"/>

      <!-- Iconic golden Builder Helmet -->
      <path d="M-7.5 1.8 C-7.5 -4.2, 7.5 -4.2, 7.5 1.8 Z" fill="#f5b82e" stroke="#9e6d08" stroke-width="0.7"/>
      <rect x="-8.2" y="1" width="16.4" height="2.2" rx="1.1" fill="#d99a16"/>
      <!-- Helmet shine highlight -->
      <rect x="-4.5" y="-1.8" width="4" height="1.6" rx="0.7" fill="#fff0a6" opacity="0.85"/>
      <!-- Tiny helmet crest -->
      <rect x="-1.2" y="-3.8" width="2.4" height="2.4" rx="0.6" fill="#ffd966"/>

      <!-- Swinging Hammer Arm (pivots from right shoulder!) -->
      <g transform="translate(5.5, 11)">
        <g>
          <animateTransform attributeName="transform" type="rotate"
            values="-40; 62; -25; 62; -40"
            keyTimes="0; 0.22; 0.45; 0.68; 1"
            dur="0.38s"
            repeatCount="indefinite"/>
          <!-- Arm -->
          <rect x="-1" y="-1.5" width="3.5" height="6" rx="1" fill="#f2c29b"/>
          <!-- Wooden handle -->
          <rect x="1.5" y="-9.5" width="2.2" height="12.5" rx="0.8" fill="#a86d32"/>
          <!-- Chunky Iron Hammer Head -->
          <rect x="-1.8" y="-13" width="8.8" height="4.8" rx="1.2" fill="#8b949e" stroke="#30363d" stroke-width="0.6"/>
          <rect x="-1.2" y="-12.4" width="7.6" height="1.4" rx="0.5" fill="#e6edf3" opacity="0.8"/>
        </g>
      </g>

      <!-- Impact sparks popping out right where the hammer hits the square (15, 10) -->
      <g transform="translate(15, 10)">
        <rect x="0" y="0" width="2.8" height="2.8" rx="0.6" fill="#ffd166">
          <animate attributeName="opacity" values="0;0;1;0;0;1;0" keyTimes="0;0.18;0.24;0.38;0.64;0.70;1" dur="0.38s" repeatCount="indefinite"/>
          <animateTransform attributeName="transform" type="translate" values="0,0; 0,0; 4,-6; 7,-9; 0,0; 5,-5; 8,-7" keyTimes="0;0.18;0.26;0.38;0.64;0.72;1" dur="0.38s" repeatCount="indefinite"/>
        </rect>
        <rect x="-2" y="1" width="2.2" height="2.2" rx="0.5" fill="${t.accentSoft}">
          <animate attributeName="opacity" values="0;0;1;0;0;1;0" keyTimes="0;0.18;0.25;0.4;0.64;0.71;1" dur="0.38s" repeatCount="indefinite"/>
          <animateTransform attributeName="transform" type="translate" values="0,0; 0,0; -4,-5; -6,-8; 0,0; -3,-7; -5,-10" keyTimes="0;0.18;0.27;0.4;0.64;0.73;1" dur="0.38s" repeatCount="indefinite"/>
        </rect>
        <rect x="2" y="1.5" width="2" height="2" rx="0.5" fill="#ffe899">
          <animate attributeName="opacity" values="0;0;1;0;0;1;0" keyTimes="0;0.18;0.24;0.36;0.64;0.70;1" dur="0.38s" repeatCount="indefinite"/>
          <animateTransform attributeName="transform" type="translate" values="0,0; 0,0; 5,-1; 8,1; 0,0; 6,-2; 9,0" keyTimes="0;0.18;0.26;0.36;0.64;0.72;1" dur="0.38s" repeatCount="indefinite"/>
        </rect>
      </g>
    </g>
  </g>`;
}

function generateStreak(mode, data) {
  const t = ACTIVE_THEME[mode];
  const W = 860;
  const H = 222;

  const weeks = data.weeks.slice(-52);
  const cell = 10.0;
  const gap = 2.5;
  const pitch = cell + gap;
  const gx0 = 38;
  const gy0 = 88;
  const buildEnd = 0.84;   // 0..84% of loop: Builder visits & fills EVERY active cell from none -> full!
  const fadeStart = 0.96;  // 84..96%: completed year shines proudly; 96..100%: clean reset to empty L0!
  const loopDur = 22.0;    // ~0.095s per filled square — brisk, playful, mesmerizing!

  const maxDay = Math.max(4, ...weeks.flat().map((d) => d.count));
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let lastMonth = -1;
  let lastLabelWi = -99;
  const monthLabels = [];
  const baseCells = [];
  const filledMeta = [];

  for (let wi = 0; wi < weeks.length; wi++) {
    const w = weeks[wi];
    if (w[0]) {
      const m = new Date(w[0].date + "T00:00:00Z").getUTCMonth();
      if (m !== lastMonth) {
        lastMonth = m;
        const skipLeadingPartial =
          wi === 0 &&
          weeks[2] &&
          weeks[2][0] &&
          new Date(weeks[2][0].date + "T00:00:00Z").getUTCMonth() !== m;
        if (!skipLeadingPartial && wi - lastLabelWi >= 3) {
          lastLabelWi = wi;
          monthLabels.push(
            `<text x="${(gx0 + wi * pitch).toFixed(1)}" y="${(gy0 + 7 * pitch + 14).toFixed(1)}" class="mono" font-size="10" fill="${t.muted}">${monthNames[m]}</text>`
          );
        }
      }
    }

    // Collect column cells in serpentine (snake) order: even cols top->bottom, odd cols bottom->top!
    // Keeps the Builder's path smooth & continuous without jumping across the whole height every week.
    const colFilled = [];
    for (let di = 0; di < w.length; di++) {
      const d = w[di];
      const x = gx0 + wi * pitch;
      const y = gy0 + di * pitch;
      // Solid empty scaffold square (L0) always visible underneath
      baseCells.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell}" height="${cell}" rx="2" fill="${t.levels[0]}"/>`);

      if (d.count > 0) {
        const ratio = d.count / maxDay;
        let lvl = 1;
        if (ratio >= 0.78) lvl = 5;
        else if (ratio >= 0.55) lvl = 4;
        else if (ratio >= 0.34) lvl = 3;
        else if (ratio >= 0.16) lvl = 2;
        colFilled.push({ wi, di, x, y, lvl });
      }
    }
    if (wi % 2 === 1) colFilled.reverse();
    for (const item of colFilled) filledMeta.push(item);
  }

  // Assign each filled square an exact visit timestamp in [0, buildEnd]
  // Builder literally visits EVERY filled cell in order and hammers it from empty (none) -> L1 -> full intensity!
  const n = filledMeta.length;
  const builtCells = [];
  const pathVals = [];
  const pathTimes = [];

  for (let i = 0; i < n; i++) {
    const c = filledMeta[i];
    const visit = n > 1 ? (i / (n - 1)) * buildEnd : 0;
    const ramp1 = Math.min(fadeStart - 0.004, visit + 0.006);
    const rampFull = Math.min(fadeStart - 0.002, visit + 0.018);

    // Hammer strike offset: sprite's hammer head + sparks strike at local (+14, +11)
    const bx = (c.x + cell / 2 - 14).toFixed(1);
    const by = (c.y + cell / 2 - 11).toFixed(1);
    const tStr = i === 0 ? "0" : visit.toFixed(4);
    pathVals.push(`${bx},${by}`);
    pathTimes.push(tStr);

    if (visit === 0) {
      // First cell fills immediately at t=0..rampFull
      const opKt = `0;${rampFull.toFixed(4)};${fadeStart};1`;
      if (c.lvl >= 2) {
        const midColor = t.levels[Math.max(1, Math.floor((1 + c.lvl) / 2))];
        const fKt = `0;${ramp1.toFixed(4)};${rampFull.toFixed(4)};${fadeStart};1`;
        builtCells.push(
          `<rect x="${c.x.toFixed(1)}" y="${c.y.toFixed(1)}" width="${cell}" height="${cell}" rx="2" fill="${t.levels[1]}">
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="${opKt}" dur="${loopDur}s" repeatCount="indefinite"/>
            <animate attributeName="fill" values="${t.levels[1]};${midColor};${t.levels[c.lvl]};${t.levels[c.lvl]};${t.levels[1]}" keyTimes="${fKt}" dur="${loopDur}s" repeatCount="indefinite"/>
          </rect>`
        );
      } else {
        builtCells.push(
          `<rect x="${c.x.toFixed(1)}" y="${c.y.toFixed(1)}" width="${cell}" height="${cell}" rx="2" fill="${t.levels[1]}">
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="${opKt}" dur="${loopDur}s" repeatCount="indefinite"/>
          </rect>`
        );
      }
    } else {
      // Empty (opacity=0 -> L0 shows) until Builder arrives, then ramps L1 -> mid -> full lvl!
      const opKt = `0;${visit.toFixed(4)};${ramp1.toFixed(4)};${fadeStart};1`;
      if (c.lvl >= 2) {
        const midLvl = Math.max(2, Math.ceil((1 + c.lvl) / 2));
        const fKt = `0;${visit.toFixed(4)};${ramp1.toFixed(4)};${rampFull.toFixed(4)};${fadeStart};1`;
        builtCells.push(
          `<rect x="${c.x.toFixed(1)}" y="${c.y.toFixed(1)}" width="${cell}" height="${cell}" rx="2" fill="${t.levels[c.lvl]}">
            <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="${opKt}" dur="${loopDur}s" repeatCount="indefinite"/>
            <animate attributeName="fill" values="${t.levels[1]};${t.levels[1]};${t.levels[midLvl]};${t.levels[c.lvl]};${t.levels[c.lvl]};${t.levels[1]}" keyTimes="${fKt}" dur="${loopDur}s" repeatCount="indefinite"/>
          </rect>`
        );
      } else {
        builtCells.push(
          `<rect x="${c.x.toFixed(1)}" y="${c.y.toFixed(1)}" width="${cell}" height="${cell}" rx="2" fill="${t.levels[1]}">
            <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="${opKt}" dur="${loopDur}s" repeatCount="indefinite"/>
          </rect>`
        );
      }
    }
  }

  // Fallback if calendar has 0 filled days
  if (pathVals.length === 0) {
    pathVals.push("30,90", "30,90");
    pathTimes.push("0", "1");
  } else {
    // Hold proudly hammering the final square (0.84..0.96), then glide back to start (0.96..1.0)
    const lastStop = pathVals[pathVals.length - 1];
    pathVals.push(lastStop);
    pathTimes.push(fadeStart.toFixed(4));
    pathVals.push(pathVals[0]);
    pathTimes.push("1");
  }

  const gridEndX = gx0 + weeks.length * pitch;
  const gridH = 7 * pitch;
  const sx = 720;

  const [staticX, staticY] = pathVals[pathVals.length - 2].split(",");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    .mono { font-family: ${FONT_MONO}; }
    @media (prefers-reduced-motion: reduce) {
      .tot-glow { animation: none !important; opacity: 1 !important; }
    }
    @keyframes totPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.72; }
    }
    .tot-glow { animation: totPulse 2.8s ease-in-out infinite; }
  </style>

  ${animatedRule(`skRule-${mode}`, 0, W, 12, t, "6.0s", "0.7s")}
  <rect x="0" y="29" width="8" height="8" rx="1.5" fill="${t.accent}"/>
  <text x="16" y="38" class="mono" font-size="14" font-weight="700" fill="${t.text}">streak</text>
  <text x="${W}" y="38" class="mono" font-size="11" fill="${t.muted}" text-anchor="end">52 weeks · ${n} active days built · ${
    data.source === "graphql" ? "live calendar" : "auto-syncs daily"
  }</text>

  <!-- Weekday labels -->
  <text x="0" y="${(gy0 + 1 * pitch + 8).toFixed(1)}" class="mono" font-size="10" fill="${t.muted}">Mon</text>
  <text x="0" y="${(gy0 + 3 * pitch + 8).toFixed(1)}" class="mono" font-size="10" fill="${t.muted}">Wed</text>
  <text x="0" y="${(gy0 + 5 * pitch + 8).toFixed(1)}" class="mono" font-size="10" fill="${t.muted}">Fri</text>

  <!-- Empty scaffold grid (always visible underneath) -->
  <g>${baseCells.join("")}</g>

  <!-- Built contribution squares ramping from empty (none) -> L1 -> full intensity! -->
  <g>${builtCells.join("")}</g>

  <!-- Month labels cleanly below grid -->
  ${monthLabels.join("")}

  <!-- Pixel-art Builder visiting every filled square in snake order & hammering it to full intensity -->
  <g transform="translate(${staticX}, ${staticY})">
    <animateTransform attributeName="transform" type="translate"
      values="${pathVals.join("; ")}"
      keyTimes="${pathTimes.join("; ")}"
      dur="${loopDur}s"
      repeatCount="indefinite"/>
    ${buildPixelBuilderSprite(t)}
  </g>

  <!-- Less / More legend -->
  <g transform="translate(${(gridEndX - 118).toFixed(1)}, ${gy0 + gridH + 25})">
    <text x="0" y="8" class="mono" font-size="9.5" fill="${t.muted}">Less</text>
    ${t.levels.map((col, i) => `<rect x="${30 + i * 11}" y="0" width="8.5" height="8.5" rx="1.6" fill="${col}"/>`).join("")}
    <text x="99" y="8" class="mono" font-size="9.5" fill="${t.muted}">More</text>
  </g>

  <!-- Right summary column -->
  <line x1="${sx - 16}" y1="74" x2="${sx - 16}" y2="196" stroke="${t.rule}" stroke-width="1"/>
  <text x="${sx}" y="92" class="mono tot-glow" font-size="22" font-weight="700" fill="${t.accent}">${fmtComma(data.totalContributions)}</text>
  <text x="${sx}" y="108" class="mono" font-size="10" fill="${t.muted}">total contributions</text>

  <text x="${sx}" y="138" class="mono" font-size="15" font-weight="700" fill="${t.text}">${data.streaks.current} days</text>
  <text x="${sx}" y="152" class="mono" font-size="9.5" fill="${t.muted}">current · ${esc(data.streaks.currentRange)}</text>

  <text x="${sx}" y="178" class="mono" font-size="15" font-weight="700" fill="${t.text}">${data.streaks.longest} days</text>
  <text x="${sx}" y="192" class="mono" font-size="9.5" fill="${t.muted}">longest · ${esc(data.streaks.longestRange)}</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 6. PROJECTS HEADER + 6 ANIMATED CARDS
// ---------------------------------------------------------------------------

function generateProjectsHeader(mode) {
  const t = ACTIVE_THEME[mode];
  const W = 860;
  const H = 46;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>.mono { font-family: ${FONT_MONO}; }</style>
  ${animatedRule(`prRule-${mode}`, 0, W, 12, t, "5.2s", "1.6s")}
  <rect x="0" y="29" width="8" height="8" rx="1.5" fill="${t.accent}"/>
  <text x="16" y="38" class="mono" font-size="14" font-weight="700" fill="${t.text}">projects</text>
  <text x="98" y="38" class="mono" font-size="12" fill="${t.muted}">gh repo list --pinned</text>
</svg>`;
}

function generateProjectCard(mode, p, idx) {
  const t = ACTIVE_THEME[mode];
  const W = 420;
  const H = 124;
  const badgeW = Math.max(46, p.badge.length * 6.8 + 18);
  const badgeX = W - badgeW - 14;
  const titleX = 28;
  const metaTagsX = (27 + p.lang.length * 6.8 + 14).toFixed(1);
  const begin = (idx * 0.7).toFixed(2);
  const dotDelay = (idx * 0.35).toFixed(2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <defs>
    <linearGradient id="cb-${mode}-${idx}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accentSoft}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="cc-${mode}-${idx}"><rect x="0.5" y="0" width="${W - 1}" height="4" rx="2"/></clipPath>
  </defs>
  <style>
    .mono { font-family: ${FONT_MONO}; }
    .sans { font-family: ${FONT_SANS}; }
    @media (prefers-reduced-motion: reduce) {
      .ldot { animation: none !important; opacity: 1 !important; }
    }
    @keyframes dotPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    .ldot { animation: dotPulse 2.4s ease-in-out infinite; }
  </style>

  <!-- Transparent card frame with subtle hairline & traveling crimson edge trace -->
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="8" stroke="${t.cardBorder}" stroke-width="1"/>
  <g clip-path="url(#cc-${mode}-${idx})">
    <rect x="-90" y="0" width="90" height="1.8" fill="url(#cb-${mode}-${idx})">
      <animate attributeName="x" from="-90" to="${W + 20}" dur="5.2s" begin="${begin}s" repeatCount="indefinite"/>
    </rect>
  </g>
  <path d="M0.5 14 L0.5 8 Q0.5 0.5 8 0.5 L18 0.5" stroke="${t.accent}" stroke-width="1.5" fill="none"/>

  <!-- Small repo glyph + title -->
  <rect x="14" y="20" width="5" height="9" rx="1" stroke="${t.muted}" stroke-width="1.1"/>
  <text x="${titleX}" y="28" class="mono" font-size="13.5" font-weight="700" fill="${t.accent}">${esc(p.title)}</text>

  <!-- Right-aligned pill badge -->
  <rect x="${badgeX.toFixed(1)}" y="15" width="${badgeW.toFixed(1)}" height="18" rx="9" fill="${t.pillBg}" fill-opacity="${t.pillBgOp}" stroke="${t.pillBorder}" stroke-opacity="${t.pillBorderOp}" stroke-width="0.9"/>
  <text x="${(badgeX + badgeW / 2).toFixed(1)}" y="27.5" class="mono" font-size="9.5" fill="${t.accentSoft}" text-anchor="middle">${esc(p.badge)}</text>

  <!-- Description -->
  <text x="14" y="55" class="sans" font-size="12.5" fill="${t.textSub}">${esc(p.desc[0])}</text>
  <text x="14" y="73" class="sans" font-size="12.5" fill="${t.textSub}">${esc(p.desc[1])}</text>

  <!-- Footer metadata row with pulsing language dot -->
  <rect x="14" y="96" width="8" height="8" rx="2" fill="${t.accent}" class="ldot" style="animation-delay:${dotDelay}s"/>
  <text x="27" y="104" class="mono" font-size="11" fill="${t.text}">${esc(p.lang)}</text>
  <text x="${metaTagsX}" y="104" class="mono" font-size="10.5" fill="${t.muted}">${esc(p.tags.join("  ·  "))}</text>
  <text x="${W - 14}" y="104" class="mono" font-size="10.5" fill="${t.muted}" text-anchor="end">★ ${p.stars}${p.forks ? `  ⑂ ${p.forks}` : ""}</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 6b. MINIMAL SOCIAL CHIPS
// ---------------------------------------------------------------------------

const SOCIAL_ITEMS = [
  {
    slug: "portfolio",
    label: "Vadanta OS",
    icon: (c) => `<circle cx="10" cy="10" r="6.5" stroke="${c}" stroke-width="1.4" fill="none"/><ellipse cx="10" cy="10" rx="3" ry="6.5" stroke="${c}" stroke-width="1.1" fill="none"/><line x1="3.8" y1="10" x2="16.2" y2="10" stroke="${c}" stroke-width="1.1"/>`,
  },
  {
    slug: "resume",
    label: "Resume",
    icon: (c) => `<rect x="4.5" y="3" width="11" height="14" rx="1.8" stroke="${c}" stroke-width="1.4" fill="none"/><line x1="7.2" y1="7.2" x2="12.8" y2="7.2" stroke="${c}" stroke-width="1.2"/><line x1="7.2" y1="10.2" x2="12.8" y2="10.2" stroke="${c}" stroke-width="1.2"/><line x1="7.2" y1="13.2" x2="10.6" y2="13.2" stroke="${c}" stroke-width="1.2"/>`,
  },
  {
    slug: "linkedin",
    label: "LinkedIn",
    icon: (c) => `<rect x="3.5" y="3.5" width="13" height="13" rx="2.2" fill="${c}"/><text x="10" y="13.6" font-family="${FONT_SANS}" font-size="9.5" font-weight="800" fill="#ffffff" text-anchor="middle">in</text>`,
  },
  {
    slug: "instagram",
    label: "Instagram",
    icon: (c) => `<rect x="3.8" y="3.8" width="12.4" height="12.4" rx="3.4" stroke="${c}" stroke-width="1.4" fill="none"/><circle cx="10" cy="10" r="2.9" stroke="${c}" stroke-width="1.3" fill="none"/><circle cx="13.5" cy="6.6" r="0.9" fill="${c}"/>`,
  },
  {
    slug: "email",
    label: "Email",
    icon: (c) => `<rect x="3.2" y="5" width="13.6" height="10" rx="1.8" stroke="${c}" stroke-width="1.4" fill="none"/><path d="M3.8 6 L10 10.8 L16.2 6" stroke="${c}" stroke-width="1.3" fill="none"/>`,
  },
];

function generateSocialChip(mode, item) {
  const t = ACTIVE_THEME[mode];
  const W = 148;
  const H = 36;
  const iconColor = item.slug === "linkedin" ? t.accent : t.text;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>.mono { font-family: ${FONT_MONO}; }</style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="7" stroke="${t.cardBorder}" stroke-width="1"/>
  <g transform="translate(18, 8)">${item.icon(iconColor)}</g>
  <text x="48" y="22.5" class="mono" font-size="11.5" font-weight="600" fill="${t.text}">${esc(item.label)}</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 6c. CERTIFICATIONS VAULT — Sleek themed credential cards + pill archive
// ---------------------------------------------------------------------------

const FEATURED_CERTS = [
  {
    slug: "oracle-ai",
    issuer: "ORACLE",
    title: "AI Foundations Associate",
    sub: "Verified Associate Credential · GenAI & ML",
    tag: "VERIFIED",
    dot: "#F80000",
    icon: (c) => `<circle cx="12" cy="12" r="8" stroke="${c}" stroke-width="1.6" fill="none"/><path d="M8.5 12.2 L10.8 14.5 L15.8 9.2" stroke="${c}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    slug: "google-cloud",
    issuer: "GOOGLE CLOUD",
    title: "10+ Cloud Skill Badges",
    sub: "Public Google Skills Profile · Hands-on Labs",
    tag: "BADGES",
    dot: "#4285F4",
    icon: (c) => `<path d="M6.8 17 H17.4 A3.6 3.6 0 0 0 17.2 9.8 A5.2 5.2 0 0 0 7.2 8.7 A4 4 0 0 0 6.8 17 Z" stroke="${c}" stroke-width="1.6" fill="none"/>`,
  },
  {
    slug: "deloitte-sim",
    issuer: "DELOITTE",
    title: "Technology Job Simulation",
    sub: "Coding · Development · Practical Engineering",
    tag: "CERT PDF",
    dot: "#86BC25",
    icon: (c) => `<rect x="4" y="6" width="16" height="12" rx="2" stroke="${c}" stroke-width="1.6" fill="none"/><path d="M9 6 V4.5 A1.5 1.5 0 0 1 10.5 3 H13.5 A1.5 1.5 0 0 1 15 4.5 V6" stroke="${c}" stroke-width="1.4" fill="none"/><line x1="4" y1="11" x2="20" y2="11" stroke="${c}" stroke-width="1.2"/>`,
  },
  {
    slug: "mlh-hackdays",
    issuer: "MLH HACKDAYS",
    title: "Top 33 / 120+ Teams",
    sub: "National Hackathon Finalist · Spiker Extension",
    tag: "TOP 33",
    dot: "#E5202E",
    icon: (c) => `<path d="M7 5 H17 V10 A5 5 0 0 1 7 10 Z" stroke="${c}" stroke-width="1.6" fill="none"/><path d="M7 7 H4.5 V9.5 A2.5 2.5 0 0 0 7 12 M17 7 H19.5 V9.5 A2.5 2.5 0 0 1 17 12" stroke="${c}" stroke-width="1.3" fill="none"/><line x1="12" y1="15" x2="12" y2="19" stroke="${c}" stroke-width="1.6"/><line x1="8.5" y1="19" x2="15.5" y2="19" stroke="${c}" stroke-width="1.6"/>`,
  },
  {
    slug: "google-ambassador",
    issuer: "GOOGLE",
    title: "Student Ambassador Lead",
    sub: "Event Design & Creative · Freshers' Party",
    tag: "LEAD",
    dot: "#FBBC04",
    icon: (c) => `<polygon points="12,3.2 14.7,8.7 20.8,9.6 16.4,13.9 17.4,20 12,17.1 6.6,20 7.6,13.9 3.2,9.6 9.3,8.7" stroke="${c}" stroke-width="1.5" fill="none" stroke-linejoin="round"/>`,
  },
  {
    slug: "hackerrank-java",
    issuer: "HACKERRANK",
    title: "3★ Java · 220+ DSA Solved",
    sub: "Problem Solving Basic & JavaScript Basic",
    tag: "3-STAR",
    dot: "#00EA64",
    icon: (c) => `<path d="M8 7 L4 12 L8 17 M16 7 L20 12 L16 17 M13.5 6 L10.5 18" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
];

function generateCertsHeader(mode) {
  const t = ACTIVE_THEME[mode];
  const W = 860;
  const H = 46;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>.mono { font-family: ${FONT_MONO}; }</style>
  ${animatedRule(`ctRule-${mode}`, 0, W, 12, t, "5.8s", "0.5s")}
  <rect x="0" y="29" width="8" height="8" rx="1.5" fill="${t.accent}"/>
  <text x="16" y="38" class="mono" font-size="14" font-weight="700" fill="${t.text}">certs</text>
  <text x="74" y="38" class="mono" font-size="12" fill="${t.muted}">ls ~/credentials --verified</text>
  <text x="${W}" y="38" class="mono" font-size="11" fill="${t.accent}" text-anchor="end">14+ verified · click any card</text>
</svg>`;
}

function generateCertCard(mode, c, idx) {
  const t = ACTIVE_THEME[mode];
  const W = 420;
  const H = 98;
  const badgeW = Math.max(54, c.tag.length * 6.8 + 16);
  const badgeX = W - badgeW - 14;
  const begin = (idx * 0.65).toFixed(2);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <defs>
    <linearGradient id="ctb-${mode}-${idx}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accentSoft}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="ctc-${mode}-${idx}"><rect x="0.5" y="0" width="${W - 1}" height="4" rx="2"/></clipPath>
  </defs>
  <style>
    .mono { font-family: ${FONT_MONO}; }
    .sans { font-family: ${FONT_SANS}; }
  </style>

  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="8" stroke="${t.cardBorder}" stroke-width="1"/>
  <g clip-path="url(#ctc-${mode}-${idx})">
    <rect x="-80" y="0" width="80" height="1.6" fill="url(#ctb-${mode}-${idx})">
      <animate attributeName="x" from="-80" to="${W + 20}" dur="5.6s" begin="${begin}s" repeatCount="indefinite"/>
    </rect>
  </g>
  <path d="M0.5 14 L0.5 8 Q0.5 0.5 8 0.5 L18 0.5" stroke="${t.accent}" stroke-width="1.5" fill="none"/>

  <!-- Emblem badge tile -->
  <rect x="14" y="20" width="44" height="44" rx="10" fill="${t.tileBg}" fill-opacity="${t.tileBgOp}" stroke="${t.cardBorder}" stroke-width="1"/>
  <rect x="49" y="24" width="5" height="5" rx="1" fill="${c.dot}"/>
  <g transform="translate(24, 30)">${c.icon(t.accent)}</g>

  <!-- Issuer eyebrow + pill -->
  <text x="72" y="30" class="mono" font-size="10" font-weight="700" fill="${t.muted}" letter-spacing="0.8">${esc(c.issuer)}</text>
  <rect x="${badgeX.toFixed(1)}" y="16" width="${badgeW.toFixed(1)}" height="17" rx="8.5" fill="${t.pillBg}" fill-opacity="${t.pillBgOp}" stroke="${t.pillBorder}" stroke-opacity="${t.pillBorderOp}" stroke-width="0.9"/>
  <text x="${(badgeX + badgeW / 2).toFixed(1)}" y="27.8" class="mono" font-size="9" font-weight="600" fill="${t.accentSoft}" text-anchor="middle">${esc(c.tag)}</text>

  <!-- Title & detail -->
  <text x="72" y="51" class="sans" font-size="14" font-weight="700" fill="${t.text}">${esc(c.title)}</text>
  <text x="72" y="70" class="sans" font-size="11.5" fill="${t.textSub}">${esc(c.sub)}</text>
  <text x="${W - 14}" y="84" class="mono" font-size="9.5" fill="${t.muted}" text-anchor="end">open proof ↗</text>
</svg>`;
}

const ARCHIVE_PILLS = [
  { slug: "wilco-prompt", label: "Wilco · Prompt Eng." },
  { slug: "wilco-copilot", label: "Wilco · Copilot Int." },
  { slug: "wilco-magic", label: "Wilco · Magic Quest" },
  { slug: "wilco-smarter", label: "Wilco · Code Smarter" },
  { slug: "fcc-web", label: "freeCodeCamp · Web Design" },
  { slug: "hr-ps", label: "HackerRank · PS Basic" },
  { slug: "hr-js", label: "HackerRank · JS Basic" },
  { slug: "sl-html", label: "Simplilearn · HTML" },
  { slug: "sl-css", label: "Simplilearn · CSS" },
  { slug: "sl-react", label: "Simplilearn · React" },
  { slug: "cc-clash", label: "CodeChef · Clash" },
  { slug: "iitr-ecell", label: "IIT Roorkee · E-Cell" },
  { slug: "hr-cw", label: "HackerRank · CodeWizard" },
];

function generateArchivePill(mode, p) {
  const t = ACTIVE_THEME[mode];
  const W = Math.max(122, Math.round(p.label.length * 6.9 + 28));
  const H = 28;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>.mono { font-family: ${FONT_MONO}; }</style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="6" fill="${t.tileBg}" fill-opacity="${t.tileBgOp}" stroke="${t.cardBorder}" stroke-width="1"/>
  <rect x="9" y="11" width="5.5" height="5.5" rx="1.2" fill="${t.accent}"/>
  <text x="20" y="17.8" class="mono" font-size="10.2" fill="${t.textSub}">${esc(p.label)}</text>
</svg>`;
}

function generateCreativeStrip(mode) {
  const t = ACTIVE_THEME[mode];
  const W = 860;
  const H = 56;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>.mono { font-family: ${FONT_MONO}; }.sans { font-family: ${FONT_SANS}; }</style>
  <rect x="0.5" y="8" width="${W - 1}" height="42" rx="8" stroke="${t.cardBorder}" stroke-width="1" stroke-dasharray="4 3"/>
  <rect x="16" y="25" width="7" height="7" rx="1.4" fill="${t.accent}"/>
  <text x="31" y="33" class="mono" font-size="11.5" font-weight="700" fill="${t.text}">creative studio</text>
  <text x="158" y="33" class="sans" font-size="12" fill="${t.textSub}">2nd Place — Reel Mind Pictures (Expressions 2021)   ·   Event Design — Google Ambassador Freshers' Party</text>
  <text x="${W - 16}" y="33" class="mono" font-size="10.5" fill="${t.muted}" text-anchor="end">Pr · Ps · Ae · Figma</text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 7. FOOTER SVG — Animated git push status bar
// ---------------------------------------------------------------------------

function generateFooter(mode) {
  const t = ACTIVE_THEME[mode];
  const W = 860;
  const H = 68;
  const barX = 278;
  const barCells = Array.from({ length: 10 }, (_, i) => {
    const cx = barX + i * 9;
    return `<rect x="${cx}" y="46" width="6.5" height="6.5" rx="1.3" fill="${t.levels[4]}">
      <animate attributeName="opacity" values="0.22;1;0.22" dur="2.2s" begin="${(i * 0.14).toFixed(2)}s" repeatCount="indefinite"/>
    </rect>`;
  }).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none">
  <style>
    .mono { font-family: ${FONT_MONO}; }
    @keyframes blinkCur {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    .cur { animation: blinkCur 1.05s steps(1) infinite; }
  </style>
  ${animatedRule(`ftRule-${mode}`, 0, W, 12, t, "4.6s", "0.9s")}
  <rect x="0" y="29" width="7" height="7" rx="1.4" fill="${t.accent}"/>
  <text x="14" y="37" class="mono" font-size="12" font-weight="600" fill="${t.text}">git push origin main</text>
  <text x="14" y="54" class="mono" font-size="11" fill="${t.muted}">Writing objects: 100% (48/48), done.</text>
  <g>${barCells}</g>
  <text x="${W - 22}" y="37" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">Everything up-to-date</text>
  <rect x="${W - 14}" y="27.5" width="7" height="11.5" rx="1" fill="${t.accent}" class="cur"/>
</svg>`;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  fs.mkdirSync(PROJ_DIR, { recursive: true });
  fs.mkdirSync(SOCIAL_DIR, { recursive: true });
  fs.mkdirSync(CERTS_DIR, { recursive: true });
  console.log(`Generating live animated transparent SVGs (theme: ${THEME_NAME})...`);
  const portrait = loadPortraitData();
  const stackIcons = loadStackIcons();
  const data = await fetchGitHubData();
  console.log(
    `Portrait: ${portrait ? `${portrait.width}×${portrait.height} (${portrait.fgPixels} fg px from ${portrait.source})` : "missing"} | Stack icons: ${stackIcons.length}`
  );
  console.log(
    `Data source: ${data.source} | commits=${data.commits} prs=${data.prs} stars=${data.stars} repos=${data.repos} streak=${data.streaks.current}/${data.streaks.longest}`
  );

  for (const mode of ["dark", "light"]) {
    fs.writeFileSync(path.join(OUT_DIR, `hero-${mode}.svg`), generateHero(mode, portrait), "utf8");
    fs.writeFileSync(path.join(OUT_DIR, `about-${mode}.svg`), generateAbout(mode), "utf8");
    fs.writeFileSync(path.join(OUT_DIR, `stack-${mode}.svg`), generateStack(mode, stackIcons), "utf8");
    fs.writeFileSync(path.join(OUT_DIR, `stats-langs-${mode}.svg`), generateStatsAndLangs(mode, data), "utf8");
    fs.writeFileSync(path.join(OUT_DIR, `streak-${mode}.svg`), generateStreak(mode, data), "utf8");
    fs.writeFileSync(path.join(OUT_DIR, `projects-header-${mode}.svg`), generateProjectsHeader(mode), "utf8");
    data.projects.forEach((p, idx) => {
      fs.writeFileSync(path.join(PROJ_DIR, `${p.slug}-${mode}.svg`), generateProjectCard(mode, p, idx), "utf8");
    });
    for (const s of SOCIAL_ITEMS) {
      fs.writeFileSync(path.join(SOCIAL_DIR, `${s.slug}-${mode}.svg`), generateSocialChip(mode, s), "utf8");
    }
    fs.writeFileSync(path.join(OUT_DIR, `certs-header-${mode}.svg`), generateCertsHeader(mode), "utf8");
    FEATURED_CERTS.forEach((c, idx) => {
      fs.writeFileSync(path.join(CERTS_DIR, `${c.slug}-${mode}.svg`), generateCertCard(mode, c, idx), "utf8");
    });
    for (const ap of ARCHIVE_PILLS) {
      fs.writeFileSync(path.join(CERTS_DIR, `pill-${ap.slug}-${mode}.svg`), generateArchivePill(mode, ap), "utf8");
    }
    fs.writeFileSync(path.join(OUT_DIR, `creative-strip-${mode}.svg`), generateCreativeStrip(mode), "utf8");
    fs.writeFileSync(path.join(OUT_DIR, `footer-${mode}.svg`), generateFooter(mode), "utf8");
  }

  console.log("Done! All live animated dark & light SVGs written to ./assets/");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
