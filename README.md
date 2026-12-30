# SkillMint

**Clutter-free career intelligence and job recommendations, built around a hybrid AI pipeline.**

[![Status: In Development](https://img.shields.io/badge/status-in%20development-2563eb)](#current-development-status)
[![License: Tecoritham Proprietary](https://img.shields.io/badge/license-Tecoritham%20Proprietary-6b7280)](LICENSE)
[![Next.js 14](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](#tech-stack)
[![React 18](https://img.shields.io/badge/React-18-149eca?logo=react)](#tech-stack)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](#tech-stack)

SkillMint is developed and maintained under Tecoritham to bring a person's career signals and job-market context into one evidence-oriented view. It is under active development; this repository currently contains a working Next.js UI and backend scaffolding, not a production-ready career analysis service. The source is publicly visible, but it is not offered under an open-source license; use and reuse are governed by [LICENSE](LICENSE).

## Overview & Why It Matters

Students and job seekers often have to compare disconnected sources of career advice: a resume checker, a profile or portfolio, and separate salary or skills tools. SkillMint is designed to consolidate those signals, make their evidence visible, and help people explore roles and next steps without stitching together a pile of unrelated reports.

The intended pipeline combines source-specific extraction and ETL, normalized career claims, market-data retrieval and LLM reasoning, and database-backed caching. Scraping or API extraction provides structured source evidence; normalization makes claims comparable; market retrieval grounds recommendations; and caching can keep repeat requests consistent while reducing redundant model calls. This is an architectural goal, not an end-to-end behavior currently delivered by the app. The present routes and screens include placeholders and sample data.

## Current Development Status

| State | What is in the repository |
| --- | --- |
| **Completed** | Next.js App Router UI for the marketing page, sign-in/sign-up, profile input, dashboard, profile/settings, and salary, skill-gap, roadmap, and opportunity screens. Reusable ingestion, chart, timeline, card, confidence, and animation components are present. |
| **Completed** | TypeScript helpers for URL/file validation, API response envelopes, UCIE signal normalization and confidence scoring, RAG context assembly, and Gemini/Supabase client setup. These are building blocks; their presence does not mean they are wired into a complete service. |
| **In Progress** | API route and integration scaffolding for ingestion, intelligence, Clerk webhooks, account deletion, and health checks; Supabase schema and RLS migration files; Clerk middleware/provider configuration. The actual route behavior is partial and is not yet a production implementation. |
| **Planned** | Real resume parsing and source extraction/ETL; persisted ingestion and unified profiles; integrated Gemini normalization/reasoning grounded in a licensed market-data corpus; retrieval and generated-output cache reads/writes; end-to-end authorization, webhook verification, and integration testing. |

Important implementation limits visible in the current code:

- Resume, GitHub, and portfolio routes validate input and return an accepted/pending response; they do not yet parse a PDF, fetch GitHub data, crawl a portfolio, or persist an ingestion.
- The GitHub and LinkedIn signal fetchers currently produce hard-coded sample values. The resume parser accepts text and uses a small keyword list; no PDF extraction library is configured.
- Intelligence endpoints and screens include hard-coded example outputs. Gemini client, embedding, and RAG-context helpers exist, but the live intelligence routes do not call a complete retrieval-and-generation pipeline.
- Supabase clients and SQL migrations exist, but the ingestion and intelligence flows do not persist profiles or use the generated-output cache end to end. The webhook route currently parses event JSON without verifying a Clerk/Svix signature.
- The repository does not define a test script in `package.json`; some test files exist, but automated test execution is not yet configured as a project command.

Treat the current UI data as illustrative, not as a real assessment, salary estimate, or job recommendation.

## Architecture Overview

The diagram distinguishes existing building blocks from the intended data flow. Dashed connectors and nodes marked **planned** are not wired into the current request lifecycle.

```mermaid
flowchart LR
    A[Career sources<br/>Resume, GitHub, portfolio] --> B[Input validation<br/>implemented]
    B --> C[Source extraction and ETL<br/>planned; current routes are partial]
    C --> D[Normalized claims and UCIE helpers<br/>implemented as isolated logic]
    D --> E[Market-data retrieval and Gemini reasoning<br/>planned; helpers only]
    E --> F[(Supabase profile and output cache<br/>schema/client scaffolded; unwired)]
    F --> G[Next.js UI<br/>implemented; example data]
    H[LinkedIn URL] --> I[Placeholder signal extraction<br/>current implementation]
    I --> D

    classDef implemented fill:#e8f5e9,stroke:#388e3c,color:#173b1b;
    classDef partial fill:#fff8e1,stroke:#f9a825,color:#493900;
    classDef planned fill:#f3f4f6,stroke:#6b7280,color:#374151,stroke-dasharray: 5 5;
    class B,D,G implemented;
    class C,I partial;
    class E,F planned;
```

The SQL migrations describe PostgreSQL tables, including a `vector(768)` market-data embedding column and generated-output records. They are schema artifacts; a configured Supabase project and a connected data pipeline are still needed to make them operational.

## Tech Stack

Detected from `package.json` and the repository configuration:

| Area | Technologies |
| --- | --- |
| **Frontend** | Next.js 14 App Router, React 18, TypeScript 5, Tailwind CSS 3, Recharts, GSAP, lucide-react |
| **Backend / AI integrations** | Next.js Route Handlers, Clerk (`@clerk/nextjs`), Supabase JavaScript client (PostgreSQL/pgvector schema), Google Generative AI SDK, Zod |
| **Tooling** | Node.js with npm (`package-lock.json`), ESLint with `eslint-config-next`, PostCSS, TypeScript compiler |

The presence of an SDK or schema does not imply the corresponding production integration is complete. There is no separate backend service or background worker configured in this repository.

## Getting Started (Local Setup)

### Prerequisites

- Node.js compatible with the installed Next.js 14 release
- npm
- Clerk development keys for the sign-in/sign-up experience

Supabase and Gemini credentials are represented in `.env.example` for planned integrations. They are not sufficient to make the current placeholder endpoints data-backed.

### Install and run

Clone the repository URL provided by its host, then run:

```bash
git clone <repository-url>
cd SkillMint
npm ci
if [ ! -f .env.local ]; then cp .env.example .env.local; fi
npm run dev
```

The guarded copy leaves an existing `.env.local` untouched. In Windows PowerShell, use this guarded copy command instead:

```powershell
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Edit `.env.local` and set at least `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` to valid Clerk development credentials. The example also lists Clerk redirect and webhook values, Supabase URL/keys, `GEMINI_API_KEY`, optional GitHub credentials, and optional Sentry/PostHog values. Keep real secrets in `.env.local`; do not commit it. The app is served at `http://localhost:3000` by default.

Available repository checks:

```bash
npm run typecheck
npm run lint
npm run build
```

There is currently no `npm test` script. Configure and run a test runner before relying on the existing test files as a CI suite.

## Project Structure

```text
app/                       App Router pages, layouts, and API routes
  (app)/                   Authenticated product screens
  (marketing)/             Public landing page
  api/v1/                  Health, ingestion, intelligence, account, and webhook handlers
  sign-in/, sign-up/        Clerk authentication pages
components/                UI, ingestion, intelligence, UCIE, and marketing components
lib/                       AI/data clients, validation, ingestion, UCIE, RAG, and utilities
  __tests__/                Existing API/ingestion test code
  services/                Ingestion adapters and UCIE logic
  supabase/                 Browser, server, and admin client factories
  validation/               File, URL, and request schemas
supabase/migrations/        PostgreSQL schema and RLS SQL migrations
*.md                       Product, API, architecture, security, UI, and testing specs
```

## Roadmap & Active Maintenance

Milestones below are proposed engineering checkpoints, not release dates or claims of completed work. `package.json` currently reports version `0.1.0` and marks the npm package private; no public release is represented here.

### v0.1.0 - Functional foundations

- [ ] Configure a documented local Supabase development environment and verify migrations against it.
- [ ] Add automated test runner scripts and CI checks for typecheck, lint, and focused unit tests.
- [ ] Complete Clerk route authorization and verify webhook signatures.
- [ ] Replace mock source signals with tested, bounded extraction adapters and persist ingestion status.
- [ ] Connect UCIE output to the database and user-scoped profile reads.
- [ ] Replace example intelligence responses with a retrieval-and-generation path using a selected, licensed market-data corpus.
- [ ] Implement version-aware generated-output caching and test invalidation behavior.

### v0.2.0 - Data-backed intelligence

- [ ] Complete the market corpus refresh/import workflow and document its source and license.
- [ ] Integrate Gemini structured output with validation, safe failure behavior, and prompt-injection regression tests.
- [ ] Wire salary, skill-gap, roadmap, and opportunity screens to persisted API results and explicit loading/empty/error states.
- [ ] Add integration coverage for ownership isolation, ingestion lifecycle, and cache behavior.
- [ ] Document deployment configuration, operational checks, and known limitations.

Issue reports are welcome. Code contributions, reuse, and redistribution require prior written permission from Tecoritham under the project license. Once permission is arranged, work is most useful when it closes a checklist item, improves tests or accessibility, or documents a limitation without presenting a planned capability as available.

## Contributing

1. Open an issue in the repository's issue tracker before starting substantial work. Include the relevant behavior, expected result, and reproduction details for bugs. If the hosted repository has no issue templates yet, use a clear title and a concise problem statement.
2. Create a short-lived branch from `main`, for example `feature/P3-03-github-ingestion` or `fix/profile-empty-state`.
3. Use Conventional Commits, such as `feat(ingest): validate portfolio URLs`, `fix(auth): handle expired sessions`, or `docs(readme): clarify local setup`.
4. Keep pull requests focused. Describe what changed and why, link the issue or implementation-plan task where relevant, and include tests for changed behavior.
5. Before requesting review, run `npm run typecheck`, `npm run lint`, and `npm run build`. Do not claim tests passed unless they were run; add or configure targeted tests when changing validation or business logic.
6. Never commit `.env.local`, API keys, personal data, or scraped source content. Avoid adding external-data collection behavior without respecting the source's terms, privacy constraints, and SSRF protections.

For high-risk changes to authorization, URL fetching, RLS, or prompt construction, include the relevant security and failure-mode tests and request additional review. The detailed engineering conventions are documented in [SkillMint_Implementation_Plan.md](SkillMint_Implementation_Plan.md) and [SkillMint_Security_Threat_Model.md](SkillMint_Security_Threat_Model.md).

## Organization & Ownership

- **Company / Brand:** Tecoritham
- **Founder & Full-Stack AI Engineer:** Mohammad Raees
- **GitHub:** [@raeeszadah](https://github.com/raeeszadah)
- **LinkedIn:** [Mohammad Raees](https://www.linkedin.com/in/raeeszaadah)

## License

This project is licensed under Tecoritham's all-rights-reserved terms. Copyright (c) 2026 Tecoritham. Founded and engineered by Mohammad Raees, Founder & Full-Stack AI Engineer. See [LICENSE](LICENSE) for details.