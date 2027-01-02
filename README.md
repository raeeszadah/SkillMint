<div align="center">

# SkillMint

### Clutter-Free Career Intelligence & Job Recommendations

<p>
An evidence-oriented career intelligence platform built around a <b>hybrid AI pipeline</b>.
Developed and maintained under <b>Tecoritham</b> to consolidate career signals and job-market
context into one clear view. Currently in active development — containing a working
<b>Next.js 14 UI</b> and backend scaffolding, distributed under the <b>MIT License</b>.
</p>

<a href="https://skillmint-dusky.vercel.app">
  <img src="https://img.shields.io/badge/Live%20Preview-skillmint--dusky.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Preview" />
</a>

<br /><br />

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=21&pause=1000&center=true&vCenter=true&width=880&lines=Career+Intelligence+Platform;Next.js+14+%2B+React+18+%2B+TypeScript+5;Supabase+(PostgreSQL+%2F+pgvector)+%2B+Clerk;Hybrid+AI+Pipeline+%26+UCIE+Scoring;RAG+Context+Assembly+%26+Output+Caching;Open+Source+%E2%80%A2+MIT+Licensed" alt="SkillMint typing banner" />

<br />

[[https://img.shields.io/badge/Status-In%20Development-2563eb?style=for-the-badge]](#current-development-status)
[[https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge]](LICENSE)
[[https://img.shields.io/github/stars/raeeszadah/SkillMint?style=for-the-badge]](https://github.com/raeeszadah/SkillMint/stargazers)
[[https://img.shields.io/github/forks/raeeszadah/SkillMint?style=for-the-badge]](https://github.com/raeeszadah/SkillMint/network/members)
[https://img.shields.io/github/repo-size/raeeszadah/SkillMint?style=for-the-badge]
[https://img.shields.io/github/last-commit/raeeszadah/SkillMint?style=for-the-badge]

</div>

---

## Table of Contents

- [Overview & Why It Matters](#overview--why-it-matters)
- [Current Development Status](#current-development-status)
- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Getting Started (Local Setup)](#getting-started-local-setup)
- [Project Structure](#project-structure)
- [Engineering & Spec Docs](#engineering--spec-docs)
- [Roadmap & Active Maintenance](#roadmap--active-maintenance)
- [Contributing](#contributing)
- [Organization & Ownership](#organization--ownership)
- [License](#license)
- [Connect With Me](#connect-with-me)

---

## Overview & Why It Matters

Students and job seekers often have to compare disconnected sources of career advice: a resume checker, a profile or portfolio, and separate salary or skills tools. **SkillMint** is designed to consolidate those signals, make their evidence visible, and help people explore roles and next steps without stitching together a pile of unrelated reports.

The intended pipeline combines:

- **Source-specific extraction & ETL** for structured source evidence.
- **Normalized career claims (UCIE)** so signals are comparable.
- **Market-data retrieval & LLM reasoning** to ground recommendations.
- **Database-backed caching** to keep repeat requests consistent and reduce redundant model calls.

> **Note:** This describes the architectural goal, not an end-to-end behavior currently delivered by the app. Present routes and screens include placeholders and illustrative sample data.

---

## Current Development Status

| Area | Status | What is in the repository |
| :--- | :---: | :--- |
| **App Router UI & Components** | ✅ Completed | Marketing page, sign-in/sign-up, profile input, dashboard, profile/settings, salary, skill-gap, roadmap, and opportunity screens. Reusable ingestion, chart, timeline, card, confidence, and animation components. |
| **Core Building Blocks** | ✅ Completed | TypeScript helpers for URL/file validation, API response envelopes, UCIE signal normalization and confidence scoring, RAG context assembly, and Gemini/Supabase client setup. |
| **API & Integration Scaffolding** | 🟨 In Progress | Route handlers for ingestion, intelligence, Clerk webhooks, account deletion, and health checks; Supabase schema and RLS migrations; Clerk middleware/provider setup (partial, not production-complete). |
| **End-to-End Intelligence Pipeline** | ⬜ Planned | Real resume PDF parsing and ETL; persisted unified profiles; Gemini reasoning grounded in a licensed market-data corpus; cache reads/writes; auth/webhook verification and integration tests. |

> **Legend:** `✅ Completed` · `🟨 In Progress` · `⬜ Planned`

### Known Implementation Limits

- Resume, GitHub, and portfolio routes validate input and return an accepted/pending response — they do not yet parse PDFs, fetch GitHub data, crawl portfolios, or persist ingestions.
- GitHub and LinkedIn signal fetchers currently return hard-coded sample values; the resume parser accepts text with a small keyword list (no PDF extraction library configured yet).
- Intelligence endpoints and screens include hard-coded example outputs. Gemini, embedding, and RAG-context helpers exist, but live routes do not yet invoke a complete retrieval-and-generation pipeline.
- Supabase clients and SQL migrations exist, but flows do not persist profiles or use the generated-output cache end to end. The Clerk webhook route currently parses event JSON without verifying a Svix signature.
- `package.json` does not define a `test` script yet; some test files exist in `lib/__tests__/`, but automated execution is not configured.

Treat current UI data as **illustrative**, not as a real assessment, salary estimate, or job recommendation.

---

## Architecture Overview

This diagram distinguishes existing building blocks from the intended data flow. Dashed connectors and nodes marked **planned** are not wired into the current request lifecycle.

```mermaid
flowchart LR
    A["Career sources<br/>Resume, GitHub, portfolio"] --> B["Input validation<br/>implemented"]
    B --> C["Source extraction and ETL<br/>planned; current routes are partial"]
    C --> D["Normalized claims & UCIE helpers<br/>implemented as isolated logic"]
    D --> E["Market-data retrieval & Gemini reasoning<br/>planned; helpers only"]
    E --> F[("Supabase profile & output cache<br/>schema/client scaffolded; unwired")]
    F --> G["Next.js UI<br/>implemented; example data"]
    H["LinkedIn URL"] --> I["Placeholder signal extraction<br/>current implementation"]
    I --> D

    classDef implemented fill:#e8f5e9,stroke:#388e3c,color:#173b1b;
    classDef partial fill:#fff8e1,stroke:#f9a825,color:#493900;
    classDef planned fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray: 5 5;
    class B,D,G implemented;
    class C,I partial;
    class E,F planned;
```

The SQL migrations define PostgreSQL tables including a `vector(768)` market-data embedding column and generated-output records. A configured Supabase project and connected pipeline are still required to make them operational.

---

## Tech Stack

Detected from `package.json` and repository configuration:

<p align="left">
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,supabase,postgres,vercel,git,github,vscode" alt="Tech stack icons" />
</p>

<p align="left">
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js 14" />
  <img src="https://img.shields.io/badge/Clerk-6C47FF?style=for-the-badge&logo=clerk&logoColor=white" alt="Clerk" />
  <img src="https://img.shields.io/badge/Google%20Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" />
  <img src="https://img.shields.io/badge/Recharts-22B5BF?style=for-the-badge" alt="Recharts" />
  <img src="https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=black" alt="GSAP" />
</p>

| Area | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14 App Router, React 18, TypeScript 5, Tailwind CSS 3, Recharts, GSAP, `lucide-react` |
| **Backend & AI Integrations** | Next.js Route Handlers, Clerk (`@clerk/nextjs`), Supabase JS client (PostgreSQL / `pgvector` schema), Google Generative AI SDK, Zod |
| **Tooling** | Node.js with npm (`package-lock.json`), ESLint (`eslint-config-next`), PostCSS, TypeScript compiler |

> The presence of an SDK or schema does not imply the corresponding production integration is complete. There is no separate backend service or background worker configured in this repository.

---

## Getting Started (Local Setup)

### Prerequisites

- **Node.js** compatible with Next.js 14
- **npm**
- **Clerk** development keys for sign-in/sign-up

Supabase and Gemini credentials are listed in `.env.example` for planned integrations; they are not sufficient on their own to make current placeholder endpoints data-backed.

### Install and Run

```bash
git clone [https://github.com/raeeszadah/SkillMint.git](https://github.com/raeeszadah/SkillMint.git)
cd SkillMint
npm ci
if [ ! -f .env.local ]; then cp .env.example .env.local; fi
npm run dev
```

On **Windows PowerShell**, use this guarded copy instead:

```powershell
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Edit `.env.local` and set at least `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` to valid Clerk development credentials. `.env.example` also lists Clerk redirect/webhook values, Supabase URL/keys, `GEMINI_API_KEY`, optional GitHub credentials, and optional Sentry/PostHog values. Keep real secrets local — never commit `.env.local`.

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Checks

```bash
npm run typecheck
npm run lint
npm run build
```

> There is currently no `npm test` script. Configure a test runner before relying on files in `lib/__tests__/` as a CI suite.

---

## Project Structure

```text
SkillMint/
├── app/                        # App Router pages, layouts, and API routes
│   ├── (app)/                  # Authenticated product screens
│   ├── (marketing)/            # Public landing page
│   ├── api/v1/                 # Health, ingestion, intelligence, account, and webhook handlers
│   └── sign-in/, sign-up/      # Clerk authentication pages
├── components/                 # UI, ingestion, intelligence, UCIE, and marketing components
├── lib/                        # AI/data clients, validation, ingestion, UCIE, RAG, and utilities
│   ├── __tests__/              # Existing API/ingestion test code
│   ├── services/               # Ingestion adapters and UCIE logic
│   ├── supabase/               # Browser, server, and admin client factories
│   └── validation/             # File, URL, and request schemas
├── supabase/
│   └── migrations/             # PostgreSQL schema and RLS SQL migrations
├── *.md                        # Product, API, architecture, security, UI, and testing specs
├── middleware.ts               # Clerk middleware and route protection
├── .env.example                # Environment variable template (no secrets)
├── LICENSE                     # MIT License
└── README.md                   # Project documentation
```

---

## Engineering & Spec Docs

| Document | Purpose |
| :--- | :--- |
| [SkillMint_PRD-1.md](SkillMint_PRD-1.md) | Product requirements and problem scope |
| [SkillMint_SRS.md](SkillMint_SRS.md) | Software requirements specification |
| [SkillMint_TDD.md](SkillMint_TDD.md) | Technical design document |
| [SkillMint_DDD.md](SkillMint_DDD.md) | Domain-driven design overview |
| [SkillMint_API_Spec.md](SkillMint_API_Spec.md) | API contract and endpoint specifications |
| [SkillMint_App_Flow_Spec.md](SkillMint_App_Flow_Spec.md) | End-to-end application flows |
| [SkillMint_UIUX_Spec.md](SkillMint_UIUX_Spec.md) | UI/UX guidelines and layout spec |
| [SkillMint_User_Stories.md](SkillMint_User_Stories.md) | Core user stories and acceptance criteria |
| [SkillMint_Implementation_Plan.md](SkillMint_Implementation_Plan.md) | Phased engineering execution plan |
| [SkillMint_Security_Threat_Model.md](SkillMint_Security_Threat_Model.md) | Security threat model and mitigations |
| [SkillMint_Testing_Strategy.md](SkillMint_Testing_Strategy.md) | Testing pyramid and verification strategy |

---

## Roadmap & Active Maintenance

Milestones below are proposed engineering checkpoints, not release dates or claims of completed work. `package.json` currently reports version `0.1.0`.

### v0.1.0 — Functional Foundations
- [ ] Configure a documented local Supabase development environment and verify migrations against it.
- [ ] Add automated test runner scripts and CI checks for typecheck, lint, and focused unit tests.
- [ ] Complete Clerk route authorization and verify Svix webhook signatures.
- [ ] Replace mock source signals with tested, bounded extraction adapters and persist ingestion status.
- [ ] Connect UCIE output to the database and user-scoped profile reads.
- [ ] Replace example intelligence responses with a retrieval-and-generation path using a licensed market-data corpus.
- [ ] Implement version-aware generated-output caching and test invalidation behavior.

### v0.2.0 — Data-Backed Intelligence
- [ ] Complete the market corpus refresh/import workflow and document its source and license.
- [ ] Integrate Gemini structured output with validation, safe failure behavior, and prompt-injection regression tests.
- [ ] Wire salary, skill-gap, roadmap, and opportunity screens to persisted API results and explicit loading/empty/error states.
- [ ] Add integration coverage for ownership isolation, ingestion lifecycle, and cache behavior.
- [ ] Document deployment configuration, operational checks, and known limitations.

---

## Contributing

Issue reports and pull requests are welcome under the **MIT License**. Work is most useful when it closes a checklist item, improves tests or accessibility, or documents a limitation without presenting planned capabilities as available.

1. Open an issue before starting substantial work with clear reproduction details or a concise problem statement.
2. Create a short-lived branch from `main` (e.g. `feature/P3-03-github-ingestion` or `fix/profile-empty-state`).
3. Use **Conventional Commits** (e.g. `feat(ingest): validate portfolio URLs`, `fix(auth): handle expired sessions`, `docs(readme): clarify local setup`).
4. Keep PRs focused, link the issue or implementation-plan task where relevant, and include tests for changed behavior.
5. Before requesting review, run `npm run typecheck`, `npm run lint`, and `npm run build`. Do not claim tests passed unless they were run.
6. Never commit `.env.local`, API keys, personal data, or scraped source content. Respect source terms, privacy constraints, and SSRF protections.

For high-risk changes to authorization, URL fetching, RLS, or prompt construction, include security and failure-mode tests and request additional review. See [SkillMint_Implementation_Plan.md](SkillMint_Implementation_Plan.md) and [SkillMint_Security_Threat_Model.md](SkillMint_Security_Threat_Model.md).

---

## Organization & Ownership

| Field | Details |
| :--- | :--- |
| **Company / Brand** | Tecoritham |
| **Founder & Full-Stack AI Engineer** | Mohammad Raees |
| **GitHub** | [@raeeszadah](https://github.com/raeeszadah) |
| **LinkedIn** | [Mohammad Raees](https://www.linkedin.com/in/raeeszaadah) |
| **Live Preview** | [skillmint-dusky.vercel.app](https://skillmint-dusky.vercel.app) |

---

## License

Licensed under the **MIT License** — Copyright (c) 2026 **Tecoritham (Mohammad Raees)**.
See [LICENSE](LICENSE) for details.

---

## Connect With Me

<p align="left">
  <a href="https://github.com/raeeszadah"><img src="https://skillicons.dev/icons?i=github" height="40" alt="GitHub" /></a>
  &nbsp;
  <a href="https://www.linkedin.com/in/raeeszaadah"><img src="https://skillicons.dev/icons?i=linkedin" height="40" alt="LinkedIn" /></a>
  &nbsp;
  <a href="https://skillmint-dusky.vercel.app"><img src="https://img.shields.io/badge/Live%20Demo-SkillMint-000000?style=for-the-badge&logo=vercel&logoColor=white" height="40" alt="Live Demo" /></a>
</p>

<div align="center">

<br />

**Built & maintained in public by Mohammad Raees · Tecoritham**

If this project is useful to you, consider giving it a ⭐ on GitHub.

</div>
