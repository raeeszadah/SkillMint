<div align="center">

# 🧠 SkillMint

### ⚡ Career Intelligence & Job Recommendations, Without the Noise

<p>
An open-source career intelligence app built under <b>Tecoritham</b>.
It brings resumes, GitHub signals, and job-market context into one clear view using
<b>Next.js 14</b>, <b>TypeScript</b>, <b>Supabase (PostgreSQL + pgvector)</b>, and a hybrid AI pipeline.
</p>

<a href="https://skillmint-dusky.vercel.app">
  <img src="https://img.shields.io/badge/Live%20Preview-skillmint--dusky.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Preview" />
</a>

<br /><br />

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=21&pause=1000&center=true&vCenter=true&width=880&lines=Career+Intelligence+Platform;Next.js+14+%2B+React+18+%2B+TypeScript+5;Supabase+(PostgreSQL+%2F+pgvector)+%2B+Clerk;Hybrid+AI+Pipeline+%26+UCIE+Scoring;RAG+Context+Assembly+%26+Output+Caching;Open+Source+%E2%80%A2+MIT+Licensed" alt="SkillMint highlights" />

<br />

<p align="center">
  <a href="#-current-status">
    <img src="https://img.shields.io/badge/Status-In%20Development-2563eb?style=for-the-badge" alt="Status: In Development" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge" alt="License: MIT" />
  </a>
  <a href="https://github.com/raeeszadah/SkillMint/stargazers">
    <img src="https://img.shields.io/github/stars/raeeszadah/SkillMint?style=for-the-badge" alt="GitHub stars" />
  </a>
  <a href="https://github.com/raeeszadah/SkillMint/network/members">
    <img src="https://img.shields.io/github/forks/raeeszadah/SkillMint?style=for-the-badge" alt="GitHub forks" />
  </a>
  <img src="https://img.shields.io/github/repo-size/raeeszadah/SkillMint?style=for-the-badge" alt="Repo size" />
  <img src="https://img.shields.io/github/last-commit/raeeszadah/SkillMint?style=for-the-badge" alt="Last commit" />
</p>

</div>

---

## 📑 Table of Contents

- [💡 Why I Built This](#-why-i-built-this)
- [📊 Current Status](#-current-status)
- [🏗️ Architecture Overview](#️-architecture-overview)
- [🛠️ Tech Stack](#️-tech-stack)
- [🚀 Getting Started](#-getting-started)
- [📂 Project Structure](#-project-structure)
- [📚 Spec Docs](#-spec-docs)
- [🗺️ Roadmap](#️-roadmap)
- [🤝 Contributing](#-contributing)
- [👨‍💻 Maintainer & Ownership](#-maintainer--ownership)
- [📜 License](#-license)
- [🌐 Connect](#-connect)

---

## 💡 Why I Built This

Most AI career tools do the same thing: paste your resume into a prompt and give back generic advice. Meanwhile, students and job seekers still bounce between separate resume checkers, salary estimators, and noisy job boards.

I wanted SkillMint to be more practical and honest than a thin LLM wrapper. Instead of asking one model to guess everything, the pipeline breaks the work into clear steps:

- **🔄 Structured ingestion & ETL** to pull real career signals cleanly.
- **📏 UCIE claim normalization** so skills and evidence from different sources can actually be compared.
- **🔍 Vector retrieval (`pgvector`) + RAG** to ground Gemini's output in real market data.
- **⚡ Database caching** to keep repeat results consistent and stop wasting API tokens.

> **Heads up:** SkillMint is still in active development. The UI and helper modules are built, but live routes still use sample data until the full pipeline is wired up.

---

## 📊 Current Status

| Area | Status | What's actually built |
| :--- | :---: | :--- |
| **🖥️ App Router UI** | ✅ Done | Landing page, Clerk sign-in/sign-up, profile input, dashboard, settings, salary, skill-gap, roadmap, and opportunity screens with reusable charts, timelines, cards, and animations. |
| **🧩 Core Helpers** | ✅ Done | TypeScript validation schemas (URL/file), API response envelopes, UCIE normalization and confidence scoring, RAG context assembly, and Gemini/Supabase client wrappers. |
| **🔌 API & DB Scaffolding** | 🟨 In Progress | Route handlers for ingestion, intelligence, Clerk webhooks, account deletion, and health checks; Supabase SQL/RLS migrations; Clerk middleware. |
| **🤖 Live AI Pipeline** | ⬜ Planned | Real PDF parsing and ETL, persisted unified profiles, licensed market-data retrieval (`vector(768)`), live Gemini reasoning, DB caching, and automated test runs. |

### 🔍 Honest Gaps in the Current Code

- ⏳ Ingestion routes validate input and return an accepted/pending status — they don't parse PDFs, pull live GitHub profiles, crawl portfolios, or write to Supabase yet.
- 🧪 GitHub and LinkedIn fetchers currently return hard-coded sample values, and the resume parser uses a small keyword list on plain text (no PDF library added yet).
- 📊 Intelligence screens and endpoints show example outputs rather than running the full retrieval + Gemini pipeline.
- 🗄️ Supabase clients and migrations are ready in code, but profiles and generated-output caching aren't wired end to end yet.
- 🔐 The Clerk webhook route parses incoming JSON without Svix signature verification yet.
- 🧰 Some test files exist in `lib/__tests__/`, but `package.json` doesn't have an `npm test` script yet.

Please treat the current UI figures as **sample data** — not real career scores, salary estimates, or job recommendations.

---

## 🏗️ Architecture Overview

🟩 **Green** = implemented today · 🟨 **Yellow** = partial/placeholder · ⬜ **Dashed slate** = planned next.

```mermaid
flowchart TD
    A["Career Sources<br/>(Resume, GitHub, Portfolio)"] --> B["Input Validation<br/>Implemented"]
    H["LinkedIn URL"] --> I["Placeholder Extraction<br/>Partial"]

    B -.-> C["Extraction & ETL<br/>Planned"]
    C -.-> D["UCIE Claim Normalization<br/>Isolated Helpers"]
    I -.-> D

    D -.-> E["RAG Retrieval & Gemini<br/>Planned"]
    E -.-> F[("Supabase DB & Cache<br/>pgvector Schema Ready")]
    F -.-> G["Next.js 14 UI<br/>Implemented (Sample Data)"]

    classDef done fill:#166534,stroke:#22c55e,stroke-width:2px,color:#ffffff;
    classDef wip fill:#854d0e,stroke:#eab308,stroke-width:2px,color:#ffffff;
    classDef planned fill:#334155,stroke:#94a3b8,stroke-width:2px,stroke-dasharray:5 5,color:#f8fafc;

    class B,D,G done;
    class I wip;
    class C,E,F planned;
```

The migrations in `supabase/migrations/` define PostgreSQL tables including a `vector(768)` column for market-data embeddings and tables for cached outputs. You'll need a live Supabase project and the ETL pipeline connected to put them to work.

---

## 🛠️ Tech Stack

<p align="left">
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,supabase,postgres,vercel,git,github,vscode" alt="Tech stack icons" />
</p>

<p align="left">
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 14" />
  <img src="https://img.shields.io/badge/Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white" alt="Clerk" />
  <img src="https://img.shields.io/badge/pgvector-vector(768)-336791?style=for-the-badge&logo=postgresql&logoColor=white" alt="pgvector" />
  <img src="https://img.shields.io/badge/RAG-Context%20Assembly-0EA5E9?style=for-the-badge" alt="RAG" />
  <img src="https://img.shields.io/badge/Google%20Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" />
  <img src="https://img.shields.io/badge/Recharts-22B5BF?style=for-the-badge" alt="Recharts" />
  <img src="https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=black" alt="GSAP" />
  <img src="https://img.shields.io/badge/lucide--react-F56565?style=for-the-badge" alt="lucide-react" />
  <img src="https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" alt="ESLint" />
</p>

| Layer | Tools |
| :--- | :--- |
| **🖥️ Frontend** | Next.js 14 (App Router), React 18, TypeScript 5, Tailwind CSS 3, Recharts, GSAP, `lucide-react` |
| **🔐 Backend & Auth** | Next.js Route Handlers, Clerk (`@clerk/nextjs`), Zod validation |
| **🗄️ Data & Vector Search** | Supabase JS client, PostgreSQL, `pgvector` (`vector(768)` schema) |
| **🤖 AI Pipeline** | Google Generative AI SDK (Gemini), UCIE normalization, RAG context assembly |
| **⚙️ Tooling & Hosting** | npm (`package-lock.json`), ESLint (`eslint-config-next`), PostCSS, TypeScript, Vercel |

---

## 🚀 Getting Started

### 📋 Prerequisites

- Node.js (compatible with Next.js 14) and npm
- Clerk dev keys (required for sign-in/sign-up)

### 💻 Run Locally

```bash
git clone [https://github.com/raeeszadah/SkillMint.git](https://github.com/raeeszadah/SkillMint.git)
cd SkillMint
npm ci
if [ ! -f .env.local ]; then cp .env.example .env.local; fi
npm run dev
```

On **Windows PowerShell**:

```powershell
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Fill in at least `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` in `.env.local`. You'll also see placeholders for Supabase, `GEMINI_API_KEY`, Clerk webhooks, optional GitHub keys, and optional Sentry/PostHog keys. Never commit `.env.local`.

Visit [http://localhost:3000](http://localhost:3000).

### ✅ Checks

```bash
npm run typecheck
npm run lint
npm run build
```

*(There is no `npm test` script configured yet.)*

---

## 📂 Project Structure

```text
SkillMint/
├── app/                        # Next.js App Router pages and API routes
│   ├── (app)/                  # Authenticated dashboard and product views
│   ├── (marketing)/            # Public landing page
│   ├── api/v1/                 # Health, ingestion, intelligence, account, webhooks
│   └── sign-in/, sign-up/      # Clerk auth pages
├── components/                 # UI, ingestion, intelligence, UCIE, marketing components
├── lib/                        # Core helpers, AI/data clients, and utilities
│   ├── __tests__/              # Existing test files (runner script pending)
│   ├── services/               # Ingestion adapters and UCIE logic
│   ├── supabase/               # Browser, server, and admin client factories
│   └── validation/             # Zod schemas for files, URLs, and requests
├── supabase/
│   └── migrations/             # PostgreSQL, pgvector, and RLS SQL migrations
├── *.md                        # Specs (PRD, SRS, TDD, DDD, API, Security, Testing)
├── middleware.ts               # Clerk middleware and route protection
├── .env.example                # Env variable template (no real secrets)
├── LICENSE                     # MIT License
└── README.md                   # You are here
```

---

## 📚 Spec Docs

| File | What's inside |
| :--- | :--- |
| 📄 [SkillMint_PRD-1.md](SkillMint_PRD-1.md) | Product requirements and scope |
| 📋 [SkillMint_SRS.md](SkillMint_SRS.md) | Software requirements specification |
| 🏗️ [SkillMint_TDD.md](SkillMint_TDD.md) | Technical design document |
| 🧩 [SkillMint_DDD.md](SkillMint_DDD.md) | Domain-driven design notes |
| 🔌 [SkillMint_API_Spec.md](SkillMint_API_Spec.md) | API contracts and endpoints |
| 🔀 [SkillMint_App_Flow_Spec.md](SkillMint_App_Flow_Spec.md) | User and app flows |
| 🎨 [SkillMint_UIUX_Spec.md](SkillMint_UIUX_Spec.md) | UI/UX layout guidelines |
| 👤 [SkillMint_User_Stories.md](SkillMint_User_Stories.md) | User stories and acceptance criteria |
| 🗺️ [SkillMint_Implementation_Plan.md](SkillMint_Implementation_Plan.md) | Phased engineering plan |
| 🛡️ [SkillMint_Security_Threat_Model.md](SkillMint_Security_Threat_Model.md) | Threat model and security mitigations |
| 🧪 [SkillMint_Testing_Strategy.md](SkillMint_Testing_Strategy.md) | Testing plan and coverage goals |

---

## 🗺️ Roadmap

### `v0.1.0` — Solid Foundations
- [ ] Document local Supabase setup and verify migrations against it.
- [ ] Wire up `npm test` and basic CI checks (typecheck, lint, unit tests).
- [ ] Add Svix signature verification to the Clerk webhook and lock down route auth.
- [ ] Replace mock source fetchers with real, tested adapters and store ingestion state.
- [ ] Persist UCIE outputs and user-scoped profiles in Supabase.
- [ ] Connect retrieval + Gemini generation using a licensed market-data corpus.
- [ ] Add version-aware caching for generated outputs and test invalidation.

### `v0.2.0` — Real Data End to End
- [ ] Build the market-data import/refresh workflow with clear source licensing.
- [ ] Add structured Gemini output validation, safe fallbacks, and prompt-injection tests.
- [ ] Connect salary, skill-gap, roadmap, and opportunity screens to live API responses.
- [ ] Add integration tests for auth isolation, ingestion lifecycle, and cache hits/misses.
- [ ] Document deployment setup and known limits.

---

## 🤝 Contributing

Issues and pull requests are welcome under the **MIT License**.

1. Open an issue first for bigger changes so we can agree on the approach.
2. Create a branch from `main` (e.g. `feat/github-ingestion` or `fix/empty-state`).
3. Use Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
4. Keep PRs small and link the relevant issue or spec task.
5. Run `npm run typecheck`, `npm run lint`, and `npm run build` before opening a PR.
6. Never commit `.env.local`, API keys, personal data, or scraped content.

If your change touches auth, URL fetching, RLS, or prompt building, please include tests for edge cases and failure modes. See [SkillMint_Implementation_Plan.md](SkillMint_Implementation_Plan.md) and [SkillMint_Security_Threat_Model.md](SkillMint_Security_Threat_Model.md) for context.

---

## 👨‍💻 Maintainer & Ownership

- **🏢 Brand:** Tecoritham
- **🧑‍💻 Maintainer:** Mohammad Raees — Full-Stack AI Engineer
- **🐙 GitHub:** [@raeeszadah](https://github.com/raeeszadah)
- **💼 LinkedIn:** [Mohammad Raees](https://www.linkedin.com/in/raeeszaadah)
- **🌐 Live Preview:** [skillmint-dusky.vercel.app](https://skillmint-dusky.vercel.app)

---

## 📜 License

Licensed under the **MIT License** — Copyright (c) 2026 **Tecoritham (Mohammad Raees)**.
See [LICENSE](LICENSE) for full terms.

---

## 🌐 Connect

<p align="left">
  <a href="https://github.com/raeeszadah"><img src="https://skillicons.dev/icons?i=github" height="40" alt="GitHub" /></a>
  &nbsp;
  <a href="https://www.linkedin.com/in/raeeszaadah"><img src="https://skillicons.dev/icons?i=linkedin" height="40" alt="LinkedIn" /></a>
  &nbsp;
  <a href="https://skillmint-dusky.vercel.app"><img src="https://img.shields.io/badge/Live%20Demo-SkillMint-000000?style=for-the-badge&logo=vercel&logoColor=white" height="40" alt="Live Demo" /></a>
</p>

<div align="center">

<br />

⭐ If you find SkillMint interesting, consider starring the repo!

Built and maintained in public by **Mohammad Raees · Tecoritham**

</div>
