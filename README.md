<div align="center">

# SkillMint

### Career Intelligence & Job Recommendation Platform

<p>
An open-source career intelligence app that helps students and job seekers find relevant roles
without drowning in noisy job boards. Built with <b>Next.js 14</b>, <b>TypeScript</b>,
<b>Supabase</b>, and a hybrid AI pipeline designed to stay grounded, fast, and cost-efficient.
</p>

<a href="https://skillmint-dusky.vercel.app">
  <img src="https://img.shields.io/badge/Live%20Preview-skillmint--dusky.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Preview" />
</a>

<br /><br />

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=21&pause=1000&center=true&vCenter=true&width=860&lines=Career+Intelligence+Platform;Next.js+14+%2B+TypeScript+%2B+Supabase;Hybrid+AI+Architecture;Structured+ETL+%26+Data+Ingestion;UCIE+Normalized+Scoring;RAG+Context+Assembly+%26+DB+Caching;Open+Source+%E2%80%A2+MIT+Licensed" alt="SkillMint highlights" />

<br />

[[https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge]](LICENSE)
[https://img.shields.io/badge/Status-Active%20Development-2563eb?style=for-the-badge]
[[https://img.shields.io/github/stars/raeeszadah/SkillMint?style=for-the-badge]](https://github.com/raeeszadah/SkillMint/stargazers)
[[https://img.shields.io/github/forks/raeeszadah/SkillMint?style=for-the-badge]](https://github.com/raeeszadah/SkillMint/network/members)
[https://img.shields.io/github/repo-size/raeeszadah/SkillMint?style=for-the-badge]
[https://img.shields.io/github/last-commit/raeeszadah/SkillMint?style=for-the-badge]

</div>

---

## Table of Contents

- [Overview & Why It Matters](#overview--why-it-matters)
- [Key Goals](#key-goals)
- [Current Development Status](#current-development-status)
- [Architecture Overview](#architecture-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Engineering & Spec Docs](#engineering--spec-docs)
- [Getting Started (Local Setup)](#getting-started-local-setup)
- [Roadmap & Active Maintenance](#roadmap--active-maintenance)
- [Contributing](#contributing)
- [Organization & Ownership](#organization--ownership)
- [License](#license)
- [Connect With Me](#connect-with-me)

---

## Overview & Why It Matters

Most AI career tools are thin wrappers that paste a resume straight into an LLM and return generic advice. At the same time, students and early-career developers waste hours sorting through repetitive, noisy job boards.

**SkillMint** takes a more practical engineering approach:

- Separates **structured data ingestion and ETL** from LLM reasoning.
- Uses **normalized career claim scoring (UCIE)** so recommendations are based on consistent signals.
- Applies **RAG context assembly and database caching** to keep responses grounded and affordable to run.
- Documents the architecture, threat model, API spec, and testing plan openly alongside the code so other developers can learn from or adapt it.

---

## Key Goals

- Deliver clutter-free, evidence-oriented role matching for students and job seekers.
- Replace brittle single-prompt LLM wrappers with a modular hybrid AI pipeline.
- Keep inference costs predictable with structured normalization and Supabase DB caching.
- Maintain transparent architecture, security, and testing documentation in the repository.
- Build a clean, open-source reference architecture under the **MIT License**.

---

## Current Development Status

SkillMint is actively maintained in public. Here is an honest snapshot of what is done and what is still being built:

| Area | Status | Details |
| :--- | :---: | :--- |
| **Frontend UI & App Router** | ✅ Completed | Next.js 14 pages, components, Tailwind styling, and live Vercel preview |
| **Core Scaffolding & Helpers** | ✅ Completed | TypeScript types, validation helpers in `lib/`, and middleware setup |
| **Database Migrations** | ✅ Completed | Supabase schema and migration scaffolding in `supabase/migrations/` |
| **Engineering Specs & Docs** | ✅ Completed | PRD, SRS, TDD, DDD, API, UI/UX, Security Threat Model, and Testing docs |
| **PDF Parsing & ETL Pipeline** | 🟨 In Progress | Moving from sample fetchers to real resume parsing and ingestion |
| **Webhook Security (Svix)** | 🟨 In Progress | Adding Svix signature verification to the Clerk webhook route |
| **Gemini + Cached RAG Layer** | ⬜ Planned | Connecting live Gemini calls with DB-cached retrieval context |
| **Automated Test Runner** | ⬜ Planned | Wiring a `test` script in `package.json` for helpers in `lib/__tests__/` |

> **Legend:** `✅ Completed` · `🟨 In Progress` · `⬜ Planned`

---

## Architecture Overview

```mermaid
flowchart LR
    A["Career Signals & Sources<br/>(Resume PDF, GitHub, Roles)"] --> B["Structured Ingestion & ETL"]
    B --> C["Normalized Career Claims<br/>(UCIE Scoring)"]
    C --> D["Supabase DB & Cache"]
    D --> E["RAG Context Assembly"]
    E --> F["LLM Reasoning Layer<br/>(Gemini)"]
    F --> G["Next.js 14 App Router UI"]
    D --> G
```

---

## Tech Stack

<p align="left">
  <img src="https://skillicons.dev/icons?i=nextjs,react,ts,tailwind,supabase,vercel,git,github,vscode" alt="Tech stack icons" />
</p>

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript 5, Tailwind CSS |
| **Backend & Data** | Next.js Route Handlers, Supabase (PostgreSQL & migrations) |
| **Auth & Security** | Clerk, Next.js Middleware (`middleware.ts`), Svix verification (planned) |
| **AI Pipeline** | Hybrid ETL, UCIE Normalization, RAG Context Assembly, Gemini (in progress) |
| **Hosting & Tooling** | Vercel, ESLint, PostCSS, npm |

---

## Project Structure

```text
SkillMint/
├── app/                          # Next.js 14 App Router pages, layouts & API routes
├── components/                   # Reusable UI components
├── lib/                          # Core helpers, validation, UCIE & __tests__/
├── supabase/
│   └── migrations/               # Database schema and SQL migrations
├── middleware.ts                 # Route protection and request middleware
├── next.config.js                # Next.js configuration
├── tailwind.config.js            # Tailwind CSS theme and scan config
├── postcss.config.js             # PostCSS setup
├── tsconfig.json                 # TypeScript compiler settings
├── vercel.json                   # Deployment configuration
├── .env.example                  # Required environment variable names (no secrets)
├── .eslintrc.json                # Linting rules
├── package.json                  # Scripts and dependencies
├── LICENSE                       # MIT License
└── README.md                     # Project documentation
```

---

## Engineering & Spec Docs

All planning and architecture documents are currently stored in the repository root:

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

## Getting Started (Local Setup)

### Prerequisites

- **Node.js** 18+
- **npm** (or compatible package manager)
- **Git**

### Install and Run

```bash
# 1. Clone the repository
git clone [https://github.com/raeeszadah/SkillMint.git](https://github.com/raeeszadah/SkillMint.git)

# 2. Navigate into the project directory
cd SkillMint

# 3. Install dependencies
npm install

# 4. Configure environment variables
cp .env.example .env.local
# Fill in your Supabase, Clerk, and AI keys in .env.local

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Roadmap & Active Maintenance

### v0.1.0 — Functional Foundations
- [x] Next.js 14 App Router UI and responsive layouts
- [x] TypeScript core helpers and Supabase migration scaffolding
- [x] System specs, threat model, and testing documentation
- [x] Live preview deployment on Vercel
- [x] MIT License & public documentation cleanup
- [ ] Move root spec `.md` files into a dedicated `docs/` directory
- [ ] Publish first tagged GitHub release (`v0.1.0`)

### v0.2.0 — Data-Backed Intelligence
- [ ] Real resume PDF parsing and structured ETL pipeline
- [ ] Svix signature verification on Clerk webhook route
- [ ] Replace sample fetchers with real Supabase-backed queries
- [ ] Connect Gemini to the DB-cached RAG context layer
- [ ] Add automated `test` script in `package.json` for `lib/__tests__/`

---

## Contributing

Contributions, bug reports, and documentation improvements are welcome under the **MIT License**.

1. Fork the repository.
2. Create a feature branch (`git checkout -b feat/your-feature`).
3. Follow **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
4. Push your branch (`git push origin feat/your-feature`).
5. Open a Pull Request describing what changed and how you tested it.

Please open an issue first for larger architectural changes so we can align on design.

---

## Organization & Ownership

| Field | Details |
| :--- | :--- |
| **Brand** | Tecoritham |
| **Primary Maintainer** | Mohammad Raees — Full-Stack AI Engineer |
| **Live Preview** | [skillmint-dusky.vercel.app](https://skillmint-dusky.vercel.app) |
| **Repository** | [github.com/raeeszadah/SkillMint](https://github.com/raeeszadah/SkillMint) |

---

## License

Licensed under the **MIT License** — Copyright (c) 2026 **Tecoritham (Mohammad Raees)**.
See [LICENSE](LICENSE) for the full license text.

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
