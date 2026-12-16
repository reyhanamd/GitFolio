<div align="center">

# GitFolio README Studio

**Turn Verified GitHub Repositories Into Living Pixel Studio Rooms & Evidence-Grounded Developer READMEs**

[![Next.js 15](https://img.shields.io/badge/Next.js-15.4-0f172a?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Gemini + NVIDIA AI](https://img.shields.io/badge/AI-Gemini_%2B_NVIDIA_NIM-10b981?style=flat-square)](./lib/devprofile/ai)
[![83 Templates](https://img.shields.io/badge/Templates-76_Visual_%2B_7_Classic-6366f1?style=flat-square)](#theme-catalog--pixel-studio-scenes)
[![MIT License](https://img.shields.io/badge/License-MIT-f59e0b?style=flat-square)](./LICENSE)

**[Launch Live App](https://ais-pre-w47gzbx5zkzcqc5jnqvqjs-320998429762.asia-east1.run.app)** · **[Preview & Dev Instance](https://ais-dev-w47gzbx5zkzcqc5jnqvqjs-320998429762.asia-east1.run.app)** · **[Explore All 83 Templates](https://ais-pre-w47gzbx5zkzcqc5jnqvqjs-320998429762.asia-east1.run.app/templates)** · **[Author @Reyhanamd](https://github.com/Reyhanamd)**

</div>

---

**GitFolio README Studio** (*DevProfile AI*) is a full-stack GitHub Profile Intelligence & README Engineering Workbench built with Next.js 15, TypeScript, Tailwind CSS v4, `@google/genai`, NVIDIA NIM streaming inference, and deterministic SVG rendering. Instead of generic templates or hallucinated bio filler, it inspects a developer's real repositories, package manifests, language bytes, contribution calendar, and recent commits to compile verified Markdown and living SVG assets—ready for one-tap publishing and scheduled 30-minute GitHub Actions auto-sync.

---

## Live Pixel Studio Template Preview (`@Reyhanamd`)

Below is the **complete live Pixel Studio template output** generated directly from [`@Reyhanamd`](https://github.com/Reyhanamd)'s verified GitHub profile, rendered using the bundled SVG cards in [`./pixel-studio/`](./pixel-studio):

![Pixel Studio developer room for Rehan Ahmad](./pixel-studio/room.svg)

Pixel Studio window reflects New Delhi weather live; the monitor streams latest commits and shelves hold TypeScript, HTML, CSS, JavaScript.

[GitHub (@Reyhanamd)](https://github.com/Reyhanamd) · [Live App](https://ais-pre-w47gzbx5zkzcqc5jnqvqjs-320998429762.asia-east1.run.app)

<table>
  <tr>
    <td width="80%" valign="middle">
      <a href="https://github.com/Reyhanamd"><img src="./pixel-studio/about.svg" alt="About Rehan Ahmad" /></a>
    </td>
    <td width="20%" align="center" valign="middle">
      <a href="https://github.com/Reyhanamd"><img src="https://avatars.githubusercontent.com/Reyhanamd?s=200" width="112" height="112" alt="Rehan Ahmad GitHub avatar" /></a>
    </td>
  </tr>
</table>

![GitHub statistics for Reyhanamd](./pixel-studio/stats.svg)

![Tech stack and languages for Reyhanamd](./pixel-studio/stack.svg)

### > PROJECTS

<p>
  <a href="https://github.com/Reyhanamd/tafseel-al-Quran"><img src="./pixel-studio/project-1.svg" width="48.5%" alt="tafseel-al-Quran" /></a>
  <a href="https://github.com/Reyhanamd/CodePulse"><img src="./pixel-studio/project-2.svg" width="48.5%" alt="CodePulse" /></a>
</p>

<p>
  <a href="https://github.com/Reyhanamd/GitFolio"><img src="./pixel-studio/project-3.svg" width="48.5%" alt="GitFolio" /></a>
  <a href="https://github.com/Reyhanamd/97"><img src="./pixel-studio/project-4.svg" width="48.5%" alt="97" /></a>
</p>

![GitHub activity summary for Reyhanamd](./pixel-studio/activity.svg)

---

## Application Screenshots

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/landing.jpg" alt="GitFolio README Studio Landing Page" />
      <br />
      <strong>1. Landing & Profile Lookup</strong><br />
      <sub>Instant GitHub handle or URL ingestion with clean navigation and zero-clutter starter workflow.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/dashboard.jpg" alt="GitHub Profile Intelligence Dashboard" />
      <br />
      <strong>2. Profile Intelligence Dashboard</strong><br />
      <sub>Verified repository scoring, language icons across top stacks, contribution metrics, and template selection.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/workspace.jpg" alt="Live Split-Pane Studio Workspace" />
      <br />
      <strong>3. Live Split-Pane Studio Workspace</strong><br />
      <sub>CodeMirror editor + live sanitized GitHub preview, quick project picker, section regeneration, history, `.zip` export, and 1-tap Publish.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="./docs/screenshots/templates.jpg" alt="83 Visual Themes and Pixel Studio Directory" />
      <br />
      <strong>4. Theme Directory (76 Visual + 7 Classic)</strong><br />
      <sub>Filter across 7 design families including 16 animated Pixel & Arcade rooms with distinct scenes and live SVG previews.</sub>
    </td>
  </tr>
</table>

---

## Live Application Links

| Environment | URL | Notes |
| --- | --- | --- |
| **Shared Public App** | https://ais-pre-w47gzbx5zkzcqc5jnqvqjs-320998429762.asia-east1.run.app | Primary deployed web app |
| **Development Preview** | https://ais-dev-w47gzbx5zkzcqc5jnqvqjs-320998429762.asia-east1.run.app | Active studio development instance |
| **Themes Directory** | https://ais-pre-w47gzbx5zkzcqc5jnqvqjs-320998429762.asia-east1.run.app/templates | Browse & test all 76 Visual + 7 Classic themes |

---

## Key Capabilities

- **Evidence-Grounded GitHub Intelligence**: Fetches public profile data, up to 100 repositories, per-repo language bytes, actual dependency manifests (`package.json`, `pyproject.toml`, `requirements.txt`, `Cargo.toml`, `go.mod`, `Dockerfile`, CI workflows), contribution calendar streaks, and Atom commit feeds.
- **Zero-Hallucination AI Guardrails**: Streams narrative drafts through Gemini (`gemini-4-hydrogen`) or NVIDIA NIM multi-model fallback, then validates every claim against verified repository evidence (`response.parser.ts` & `readme.validator.ts`)—stripping unsupported tools, fabricated metrics, or unsafe links.
- **16 Animated Pixel Studio Rooms**: Every Pixel Studio card renders live weather windows (Open-Meteo day/night/clouds/rain), scrolling `$ git log --oneline` terminal commits, verified language bookshelves, and distinct room architecture.
- **True Language & Framework Vector Icons**: Tech Stack and Project Cards render dedicated crisp vector SVG brand marks (`TypeScript`, `JavaScript`, `Python`, `HTML`, `CSS`, `Go`, `Rust`, `Java`, `Next.js`, `React`, `Docker`, `Tailwind`, etc.) instead of generic colored dots.
- **Symmetric 2x2 Project Showcase Grid**: Curate and reorder featured repositories with deterministic 2-row x 2-column dark project cards featuring pixel sprites, descriptions, stars, and language icons.
- **Two Delivery Modes**:
  - **SVG Studio Bundle (Recommended)**: Generates local `./pixel-studio/*.svg` (or `./studio-assets/*.svg`) cards + clean `README.md`, downloadable as a `.zip` bundle or published directly to GitHub.
  - **Single-File Pure-Code Paste**: Compiles portable pure GitHub Markdown + ASCII/table layouts requiring zero external SVG uploads.
- **1-Tap GitHub OAuth Publish & 30-Min Auto-Updater**: Connects via GitHub OAuth, optionally creates the `username/username` special profile repository, commits `README.md` + SVG assets, and sets up a `.github/workflows/update-readme.yml` cron job (GraphQL + Open-Meteo) to keep stats, commits, and weather fresh every 30 minutes.
- **Mobile-Ready UX & Persistent History**: Browser/phone `popstate` back-navigation across views and sheets, locked background scroll on modals, instant visual state feedback on controls, and SQLite (`node:sqlite`) generation history.

---

## Theme Catalog & Pixel Studio Scenes

GitFolio README Studio ships **83 total templates**: **76 Visual Showcase Themes** organized across **7 design families**, plus **7 Classic Pure-Markdown Profiles**.

### 16 Pixel & Arcade Rooms (`pixel-arcade`)

| Theme ID | Theme Name | Room Scene & Highlights |
| --- | --- | --- |
| `pixel-studio` | **Pixel Studio** | Midnight slate desk, starry/weather window, scrolling commits, potted plant, sleeping orange cat |
| `pixel-loft` | **Midnight Pixel Loft** | Mahogany loft walls with glowing amber monitor & warm evening contrast |
| `pixel-cafe` | **Pixel Espresso Desk** | Espresso walnut desk, steaming coffee cup, warm cream terminal readout |
| `pixel-cyber` | **Cyber Pixel Room** | Neon cyan & magenta hacker workstation with wired terminal glow |
| `pixel-synthwave` | **Synthwave 1984 Desk** | Outrun violet & laser-pink studio lighting |
| `pixel-forest` | **Emerald Forest Cabin** | Mossy cabin workspace with bright jade terminal highlights |
| `pixel-sakura` | **Sakura Blossom Studio** | Plum dusk room illuminated by cherry-blossom pink accents |
| `pixel-nordic` | **Nordic Frost Desk** | Cool Nord polar slate palette with glacier cyan monitor highlights |
| `pixel-gameboy` | **Pocket DMG Studio** | Olive monochrome 8-bit handheld dot-matrix tribute |
| `pixel-arcade` | **Neon Arcade Cabinet** | Cobalt arcade loft with golden high-score accents |
| `pixel-observatory` | **Pixel Star Observatory** | Indigo observatory loft with brass telescope, animated shooting stars & constellation glass |
| `pixel-tokyo` | **Tokyo Alley Pixel Studio** | Rain-streaked Tokyo skyline window, vertical neon pink/cyan signage & dark alley vibe |
| `pixel-orbital` | **Orbital Cabin Studio** | Riveted spacecraft bulkhead, circular Earth porthole with drifting satellite & glowing cryo pod |
| `pixel-matcha` | **Matcha Greenhouse Studio** | Cedar greenhouse desk, hanging pixel ivy vines & steaming ceramic matcha cup |
| `pixel-vaporwave` | **Vaporwave Sunset Loft** | Striped magenta sunset horizon window, palm silhouette & checkered synthwave floor rug |
| `pixel-dungeon` | **Alchemist Rune Study** | Cobblestone castle chamber with flickering animated wall torch & glowing arcane potion flask |

### Remaining 6 Visual Theme Families (60 Themes) + 7 Classic Layouts

| Family | Count | Engine(s) | Style Summary |
| --- | ---: | --- | --- |
| **Gradient & Glass** | 10 | `showcase-gradient` | Multi-stop luminous hero cards, glass stat pills, avatar & verified stack strips |
| **3D & Spatial** | 10 | `wow-ascii`, `contribution-city` | Extruded geometric wordmarks & isometric 3D contribution skylines |
| **Cosmos & Nature** | 10 | `repo-galaxy` | Constellation plots linking top repositories & language orbits |
| **Terminal & Matrix** | 10 | `commit-matrix`, `retro-crt` | CRT neofetch dossiers & live 17-week contribution mosaic grids |
| **Circuit & Wave** | 10 | `circuit-pcb`, `wave-mesh`, `orbital-hud` | PCB trace schematics, oscilloscope waveforms, and radar telemetry HUDs |
| **Bento & Editorial** | 10 | `bento-dark`, `editorial-poster` | Swiss typographic posters & modular dark engineering dossiers |
| **Classic Markdown** | 7 | Pure Markdown | `minimal-professional`, `impact-engineer`, `visual-showcase`, `open-source-developer`, `terminal-inspired`, `data-driven`, `genz-creative` |

---

## How It Works (Architecture & Pipeline)

```text
  GitHub Username / URL
           │
           ▼
  [1] 8-Stage SSE Ingestion (/api/analyze/stream)
      ├─ Public Profile + Top 100 Repos + Language Bytes (GitHub REST/GraphQL)
      ├─ Contribution Calendar & Streaks + Atom Recent Commits
      └─ Verified Dependency Manifest Inspection (package.json, Cargo.toml, go.mod, etc.)
           │
           ▼
  [2] Developer Intelligence Profile (developer.intelligence.ts)
      └─ Weighted Repo Scoring + Engineering Focus Signals + Exact Fact Inventory
           │
           ▼
  [3] Streaming AI Narrative Layer (/api/readme/generate/stream)
      ├─ Primary: Google Gemini (@google/genai · gemini-4-hydrogen)
      ├─ Fallback: NVIDIA NIM Multi-Model Racing Stream (Abort-safe)
      └─ Instant Deterministic Fallback if API keys are offline
           │
           ▼
  [4] Anti-Hallucination Grounding & Compilation
      ├─ response.parser.ts strips unverified skills/repos/URLs
      ├─ readme.compiler.ts builds GitHub-safe Markdown & 2x2 HTML grids
      └─ pixel-studio.svg.ts & visual-themes.svg.ts render vector cards + icons
           │
           ▼
  [5] Studio Workspace & Delivery
      ├─ Live Split Editor (CodeMirror + Rehype Sanitized Preview)
      ├─ SQLite Generation History + Section Regeneration
      └─ Download .zip Bundle  ──or──  1-Tap OAuth Publish + 30-Min Actions Auto-Sync
```

---

## Project Structure

```text
.
├── app/
│   ├── page.tsx                         # Main application entry
│   ├── templates/page.tsx               # 83-theme visual gallery route
│   └── api/
│       ├── analyze/stream/route.ts      # 8-stage SSE GitHub profile analyzer
│       ├── auth/{url,status,logout}/    # GitHub OAuth popup & cookie session
│       ├── github/publish/...           # Repo existence check, 1-tap commit & Actions deploy
│       ├── history/route.ts             # SQLite generation history CRUD
│       ├── health/route.ts              # Runtime AI & GitHub health diagnostics
│       └── readme/...                   # Compile, AI generate/stream, regenerate, SVG bundle & cards
├── components/devprofile/
│   ├── DevProfileApp.tsx                # Top-level view state + mobile popstate back navigation
│   ├── LandingHero.tsx                  # Search & hero workflow
│   ├── IntelligenceDashboard.tsx        # Verified repos, language icons, theme selector
│   ├── ReadmeWorkspace.tsx              # Split editor, preview, subpage sheets & publish flow
│   ├── TemplatesDirectoryClient.tsx     # Interactive 83-theme browser
│   └── VisualThemeGallery.tsx           # Live SVG preview cards grid
├── lib/devprofile/
│   ├── github.client.ts                 # GitHub REST, HTML calendar & Atom commit parser
│   ├── repository.intelligence.ts       # Manifest parser & repository scoring
│   ├── developer.intelligence.ts        # Profile intelligence builder
│   ├── visual-themes.catalog.ts         # Single source of truth for 76 visual themes
│   ├── visual-themes.svg.ts             # 12 SVG hero rendering engines
│   ├── pixel-studio.svg.ts              # 16 Pixel Studio rooms, tech icons & cards
│   ├── pixel-studio.server.ts           # Live Open-Meteo weather & PNG avatar pixelization
│   ├── auto-update.generator.ts         # Compact GraphQL GitHub Actions workflow generator
│   ├── readme.compiler.ts               # Deterministic Markdown & 2x2 showcase compiler
│   ├── db.ts                            # Node SQLite persistence
│   ├── ai/                              # Gemini + NVIDIA NIM clients & anti-hallucination parser
│   └── devprofile.test.ts               # End-to-end test suite (16 test suites)
├── pixel-studio/                        # Live @Reyhanamd Pixel Studio SVG preview bundle
├── docs/screenshots/                    # Application UI screenshots
├── LICENSE                              # MIT License
└── .env.example                         # Environment variable template
```

---

## API Reference

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/analyze/stream` | Server-Sent Events stream running the 8-stage GitHub profile & manifest analysis |
| `POST` | `/api/readme/generate` | Synchronous verified README + AI bio/summary synthesis |
| `POST` | `/api/readme/generate/stream` | Streaming AI draft generation with automatic evidence fallback |
| `POST` | `/api/readme/compile` | Re-compiles Markdown deterministically after customization/project changes |
| `POST` | `/api/readme/regenerate-section` | Regenerates a single heading section while preserving manual edits |
| `GET` | `/api/readme/pixel-card` | Dynamic SVG renderer (`room`, `hero`, `about`, `stats`, `stack`, `project`, `activity`) |
| `POST` | `/api/readme/pixel-bundle` | Downloads complete `.zip` archive containing `README.md` + `pixel-studio/*.svg` |
| `GET` | `/api/readme/avatar` | Proxies sanitized GitHub avatar assets |
| `GET` | `/api/readme/tech-icon` | Returns clean crisp SVG icon badges for verified languages & frameworks |
| `GET/POST/DELETE` | `/api/history` | Lists, saves, or deletes past README generations in SQLite |
| `GET` | `/api/auth/url` | Generates GitHub OAuth authorization URL with CSRF state |
| `GET` | `/api/auth/status` | Checks authenticated GitHub session & token scopes |
| `POST` | `/api/auth/logout` | Clears GitHub OAuth session cookie |
| `GET` | `/api/github/publish/check` | Checks if target `username/username` profile repo exists |
| `GET` | `/api/github/publish/repo-info` | Reads repository branch & README state before publishing |
| `POST` | `/api/github/publish` | Commits `README.md`, SVG folder, and optional 30-min Actions auto-updater |
| `GET` | `/api/health` | Reports server health and configured AI/GitHub provider readiness |

---

## Getting Started Locally

### Prerequisites

- **Node.js `22+`** (required for built-in `node:sqlite`)
- **npm `10+`**

### 1. Clone & Install

```bash
git clone https://github.com/Reyhanamd/GitFolio.git
cd GitFolio
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and configure any desired keys:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Recommended | Google Gemini server key (`@google/genai`) for AI prose generation |
| `NVIDIA_API_KEY` | Optional | NVIDIA NIM key used alongside Gemini for streaming fallback |
| `NVIDIA_BASE_URL` | Optional | Defaults to `https://integrate.api.nvidia.com/v1` |
| `NVIDIA_MODEL_ID` | Optional | Defaults to `nvidia/nemotron-3.5-lightning-30b-a3b` |
| `GITHUB_TOKEN` | Optional | Server PAT raising GitHub REST rate limit from `60` to `5,000 req/hr` |
| `GITHUB_CLIENT_ID` | Optional | GitHub OAuth App Client ID for 1-tap Publish |
| `GITHUB_CLIENT_SECRET` | Optional | GitHub OAuth App Secret (server-only) |
| `APP_URL` | Optional | Public origin URL for OAuth redirect callbacks |

> Even without AI API keys configured, the studio generates instant verified drafts deterministically from GitHub repository evidence.

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Test, Typecheck & Lint

```bash
# Run all unit & integration tests (Node test runner + TSX)
npx tsx --test lib/devprofile/devprofile.test.ts

# TypeScript strict check
npx tsc --noEmit

# ESLint check
npm run lint
```

### 5. Production Build

```bash
npm run build
npm run start
```

---

## Security & Grounding Guarantees

- **Zero Client Key Exposure**: `GEMINI_API_KEY`, `NVIDIA_API_KEY`, `GITHUB_TOKEN`, and `GITHUB_CLIENT_SECRET` are strictly server-only (`app/api/*` and `lib/devprofile/*`).
- **Sanitized Markdown Preview**: Live HTML/SVG rendering inside the workspace passes through `rehype-raw` + strict `rehype-sanitize` allowlists—blocking script injection.
- **Fact-Checked Output**: `validateAndGroundAiOutput()` and `validateCompiledMarkdown()` ensure only real repositories, detected dependencies, and verified GitHub/user URLs ever appear in generated READMEs.

---

## License & Author

- **Author**: Rehan Ahmad ([@Reyhanamd](https://github.com/Reyhanamd)) · `rehan515ahmad@gmail.com`
- **License**: Distributed under the **MIT License** — see [`LICENSE`](./LICENSE) for complete terms.
