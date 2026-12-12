# DevProfile AI

Full-stack AI-powered **GitHub Profile Intelligence & README Generator** built with Next.js 15 App Router, TypeScript, Tailwind CSS, CodeMirror 6, `react-markdown`, `node:sqlite`, GitHub REST API v3, and NVIDIA NIM inference.

## Key Principles

- **Single required input**: Enter a GitHub username (or `https://github.com/<username>` URL) with no login required for public analysis.
- **Evidence-first**: Technologies are detected deterministically from actual manifests (`package.json`, `requirements.txt`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `pom.xml`, `build.gradle`, `Dockerfile`, `tsconfig.json`, `composer.json`, `pubspec.yaml`, etc.).
- **Zero fabricated stats**: DevProfile AI never invents skills, employment, education, or private contribution counts. Limitations (such as unauthenticated 60 req/hr GitHub quotas or recent public events vs. private commits) are surfaced explicitly.
- **Two honest generation modes**:
  - **NVIDIA AI Generation** via NVIDIA NIM (`/v1/chat/completions`) when `NVIDIA_API_KEY` and `NVIDIA_MODEL_ID` are configured on the backend.
  - **Evidence-Only Draft** deterministic Markdown compilation when NVIDIA credentials are not configured.

## Environment Variables

Configure these in `.env` / AI Studio Secrets (never exposed to browser code):

- `NVIDIA_API_KEY` — NVIDIA NIM API key (`nvapi-...`).
- `NVIDIA_BASE_URL` — Defaults to `https://integrate.api.nvidia.com/v1`.
- `NVIDIA_MODEL_ID` — e.g. `nvidia/llama-3.1-nemotron-70b-instruct`.
- `GITHUB_TOKEN` *(optional)* — Server-side Personal Access Token raising GitHub API rate limit from `60/hr` to `5,000/hr`.
- `GITHUB_CLIENT_ID` & `GITHUB_CLIENT_SECRET` *(optional)* — GitHub OAuth App credentials for one-click publishing to `<username>/<username>/README.md`.
- `APP_URL` — Hosted origin for OAuth callback registration (`/auth/callback`).

## API Quotas & Limitations

- Unauthenticated GitHub REST requests are limited to **60 requests/hour per IP**. Each deep analysis caches responses with ETags and bounds inspection to the top candidate repositories.
- GitHub's public `/events` API exposes only recent public activity (typically up to 90 days / 300 events), not full historical contribution graphs.
- NVIDIA NIM free-tier developer accounts have per-minute/per-credit request limits depending on your NVIDIA NGC plan.
