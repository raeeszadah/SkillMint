<div align="center">

# 🧠 SkillMint

### ⚡ Open-Source Career Intelligence & Job Recommendations, Without the Noise

<p>
An open-source career intelligence app built and maintained under <b>Tecoritham</b>.
It brings resumes, GitHub activity, and job-market information into one clear dashboard using
<b>Next.js 14</b>, <b>TypeScript</b>, <b>Supabase (PostgreSQL + pgvector)</b>, and a step-by-step hybrid AI pipeline.
</p>

<a href="https://skillmint-dusky.vercel.app">
  <img src="https://img.shields.io/badge/Live%20Preview-skillmint--dusky.vercel.app-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Preview" />
</a>

<br /><br />

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=21&pause=1000&center=true&vCenter=true&width=880&lines=Career+Intelligence+Platform;Next.js+14+%2B+React+18+%2B+TypeScript+5;Supabase+(PostgreSQL+%2F+pgvector)+%2B+Clerk;Step-by-Step+Hybrid+AI+Pipeline;UCIE+Scoring+%2B+RAG+%2B+DB+Caching;Open+Source+%E2%80%A2+MIT+Licensed" alt="SkillMint highlights" />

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

- [👋 Welcome & Quick Summary](#-welcome--quick-summary)
- [💡 Why I Built SkillMint](#-why-i-built-skillmint)
- [📖 Simple Glossary (Key Terms Explained)](#-simple-glossary-key-terms-explained)
- [📊 Current Status](#-current-status)
- [🏗️ How the System Works (Architecture)](#️-how-the-system-works-architecture)
- [🛠️ Tech Stack (What Each Tool Does)](#️-tech-stack-what-each-tool-does)
- [📂 Project Structure (Folder by Folder)](#-project-structure-folder-by-folder)
- [🚀 Getting Started (Step-by-Step Setup)](#-getting-started-step-by-step-setup)
- [🔑 Environment Variables Explained](#-environment-variables-explained)
- [🧪 Available Commands](#-available-commands)
- [📚 Spec & Design Docs](#-spec--design-docs)
- [🗺️ Roadmap & Active Maintenance](#️-roadmap--active-maintenance)
- [🤝 How to Contribute](#-how-to-contribute)
- [❓ Quick FAQ](#-quick-faq)
- [🔐 Security & Privacy](#-security--privacy)
- [👨‍💻 Maintainer & Ownership](#-maintainer--ownership)
- [📜 License](#-license)
- [🌐 Connect With Me](#-connect-with-me)

---

## 👋 Welcome & Quick Summary

Thanks for stopping by **SkillMint**!

If you are a student, a beginner developer, or someone looking for a role, you know how messy career advice online can be. You check your resume on one site, look up salaries on another, guess missing skills on your own, and scroll through noisy job boards.

**SkillMint** is an open-source project built to bring all of those pieces into **one clean, evidence-based dashboard** — and to show clearly *how* a modern, cost-aware AI app is designed from the ground up.

> **Honest note:** SkillMint is actively maintained in public as a solo-maintainer project. The Next.js UI, helper modules, SQL migrations, and full design docs are already here, while live data pipelines and full AI wiring are currently in progress.

---

## 💡 Why I Built SkillMint

Most open-source AI career tools take one shortcut: they paste a whole resume into an LLM prompt and print whatever generic advice comes back.

SkillMint splits the work into clear, small steps so recommendations stay grounded, easy to debug, and affordable to run:

1. **📥 Pull real data (ETL):** Collect career signals from a resume, GitHub profile, or portfolio link.
2. **📏 Clean and score it (UCIE):** Turn messy inputs into structured, comparable skill claims with confidence scores.
3. **🔍 Search market facts first (RAG + `pgvector`):** Look up relevant job-market data before asking the AI model to answer.
4. **💾 Cache repeat results:** Store generated outputs in Supabase so repeat clicks don't waste API calls or tokens.
5. **🖥️ Show clear visuals:** Present skill gaps, roadmaps, salary context, and role ideas in a clean Next.js dashboard.

---

## 📖 Simple Glossary (Key Terms Explained)

If any term here sounds new, here is what it means in plain English:

| Term | Plain-English Meaning |
| :--- | :--- |
| **ETL** | *Extract, Transform, Load.* Pull raw data from a source (like a resume or GitHub), clean it up, and save it in a database. |
| **UCIE** | SkillMint's helper layer that turns scattered career details into clean, scored "claims" (how strong the proof is for a skill). |
| **RAG** | *Retrieval-Augmented Generation.* Instead of letting the AI guess from memory, we search real facts first and pass them to the model. |
| **`pgvector`** | A PostgreSQL add-on that stores text as numbers (`vector(768)`) so the database can search by *meaning*, not just exact keywords. |
| **RLS** | *Row Level Security.* A Supabase rule that guarantees one user can never read or edit another user's private data. |
| **Webhook & Svix** | A webhook lets Clerk tell our app when a user changes their account. **Svix** verifies the signature so fake requests are blocked. |
| **Caching** | Saving an answer once so the app can reuse it quickly instead of paying the AI model to redo the same work. |

---

## 📊 Current Status

| Area | Status | What's actually in the repo |
| :--- | :---: | :--- |
| **🖥️ Website UI (`app/`, `components/`)** | ✅ Done | Landing page, Clerk sign-in/sign-up, profile input, dashboard, settings, salary, skill-gap, roadmap, and opportunity screens, plus reusable charts, cards, timelines, and animations. |
| **🧩 Helper Modules (`lib/`)** | ✅ Done | Zod validation for URLs and files, standard API response wrappers, UCIE normalization and confidence scoring, RAG context assembly, and Gemini/Supabase client setup. |
| **🔌 API & DB Scaffolding** | 🟨 In Progress | Route handlers for ingestion, intelligence, Clerk webhooks, account deletion, and health checks; Supabase SQL migrations with RLS rules; Clerk middleware. |
| **🤖 Live AI Pipeline** | ⬜ Planned | Real PDF parsing and ETL, live GitHub/portfolio fetching, licensed market-data import, Gemini + RAG integration, DB caching end to end, and automated tests. |

### 🔍 Honest Gaps in the Current Code

Keeping these clearly listed helps contributors and reviewers know exactly where help or next commits are needed:

- ⏳ **Ingestion routes** validate input and return an accepted/pending status — they don't parse PDFs, fetch live GitHub profiles, crawl portfolios, or save to Supabase yet.
- 🧪 **GitHub & LinkedIn fetchers** currently return hard-coded sample values. The resume parser reads plain text with a small keyword list (no PDF library added yet).
- 📊 **Intelligence screens & endpoints** show example outputs instead of calling a complete retrieval + Gemini pipeline.
- 🗄️ **Supabase clients & SQL migrations** exist in code, but user profiles and output caching aren't wired end to end yet.
- 🔐 **Clerk webhook route** currently parses incoming JSON without Svix signature verification yet.
- 🧰 **Automated tests** exist inside `lib/__tests__/`, but `package.json` doesn't have an `npm test` script wired up yet.

> **Important:** Treat all scores, numbers, and salary ranges visible in the app right now as **sample data**, not real career advice.

---

## 🏗️ How the System Works (Architecture)

- 🟩 **Green (Solid):** Already built in code
- 🟨 **Yellow:** Partial / placeholder logic
- ⬜ **Slate (Dashed):** Planned next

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

> **Tip:** On the GitHub mobile app, Mermaid blocks can appear as raw text. Open the repo on a desktop browser (or turn on *Desktop site* on mobile) to view the visual chart.

The SQL files inside `supabase/migrations/` already define PostgreSQL tables, including a `vector(768)` column for market-data embeddings and tables for cached outputs.

---

## 🛠️ Tech Stack (What Each Tool Does)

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

| Layer | Tool | Why it's used |
| :--- | :--- | :--- |
| **🖥️ Frontend** | Next.js 14 (App Router), React 18, TypeScript 5 | Web app structure, routing, and type safety |
| **🎨 UI & Charts** | Tailwind CSS 3, `lucide-react`, Recharts, GSAP | Styling, icons, charts, and animations |
| **🔐 Auth & Validation** | Clerk (`@clerk/nextjs`), Zod | Login/signup protection and input checks |
| **🗄️ Database & Vectors** | Supabase JS, PostgreSQL, `pgvector` (`vector(768)`) | User profiles, output caching, and vector search |
| **🤖 AI Layer** | Google Generative AI SDK (Gemini), UCIE, RAG | Normalization helpers, retrieval context, and planned reasoning |
| **⚙️ Tooling & Hosting** | npm (`package-lock.json`), ESLint, PostCSS, Vercel | Dependency locking, code quality, and deployment |

---

## 📂 Project Structure (Folder by Folder)

```text
SkillMint/
├── app/                        # Next.js App Router pages and API routes
│   ├── (app)/                  # Logged-in pages (dashboard, salary, roadmap, etc.)
│   ├── (marketing)/            # Public landing page
│   ├── api/v1/                 # API routes (health, ingest, intelligence, webhooks)
│   └── sign-in/, sign-up/      # Clerk login and signup screens
├── components/                 # Reusable UI pieces (cards, charts, forms, animations)
├── lib/                        # Shared logic, clients, and helpers
│   ├── __tests__/              # Starter test files (runner script planned)
│   ├── services/               # Ingestion adapters and UCIE logic
│   ├── supabase/               # Browser, server, and admin client setup
│   └── validation/             # Zod rules for files, URLs, and requests
├── supabase/
│   └── migrations/             # SQL files for tables, vector(768), and RLS rules
├── *.md                        # Full project specs (PRD, SRS, TDD, API, Security, etc.)
├── middleware.ts               # Protects private routes with Clerk
├── next.config.js              # Next.js settings
├── tailwind.config.js          # Tailwind theme config
├── postcss.config.js           # CSS processing config
├── tsconfig.json               # TypeScript settings
├── vercel.json                 # Vercel deploy config
├── .eslintrc.json              # Lint rules
├── .env.example                # Safe template of env variable names (no secrets)
├── LICENSE                     # MIT License
└── README.md                   # This guide
```

---

## 🚀 Getting Started (Step-by-Step Setup)

### 1️⃣ Prerequisites

- **Node.js** (compatible with Next.js 14) and **npm**
- **Git**
- A free **Clerk** account ([clerk.com](https://clerk.com)) for development auth keys

### 2️⃣ Clone & Install

```bash
git clone [https://github.com/raeeszadah/SkillMint.git](https://github.com/raeeszadah/SkillMint.git)
cd SkillMint
npm ci
```

### 3️⃣ Create `.env.local`

**macOS / Linux / Git Bash:**
```bash
if [ ! -f .env.local ]; then cp .env.example .env.local; fi
```

**Windows PowerShell:**
```powershell
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
```

Open `.env.local` and add at least `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`. Never commit `.env.local`.

### 4️⃣ Start the App

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000). 🎉

---

## 🔑 Environment Variables Explained

See `.env.example` for the exact variable names.

| Group | Variables | Needed right now? |
| :--- | :--- | :---: |
| **Clerk Auth** | `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, redirect & webhook keys | ✅ Yes (for sign-in/up) |
| **Supabase** | Project URL and keys | 🟨 For planned DB setup |
| **Google Gemini** | `GEMINI_API_KEY` | 🟨 For planned AI pipeline |
| **Optional Extras** | GitHub keys, Sentry, PostHog | ⬜ Optional |

---

## 🧪 Available Commands

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Starts the local development server on `localhost:3000` |
| `npm run typecheck` | Checks TypeScript types across the repo |
| `npm run lint` | Runs ESLint to catch code quality and style issues |
| `npm run build` | Creates a production build to confirm everything compiles cleanly |

> *(No `npm test` script is configured yet — adding a test runner and CI workflow is a top `v0.1.0` priority.)*

---

## 📚 Spec & Design Docs

All planning and engineering docs live in the repository root right now so contributors can understand *why* each decision was made:

| Document | What it covers |
| :--- | :--- |
| 📄 [SkillMint_PRD-1.md](SkillMint_PRD-1.md) | Product goals, target users, and scope |
| 📋 [SkillMint_SRS.md](SkillMint_SRS.md) | Software requirements specification |
| 🏗️ [SkillMint_TDD.md](SkillMint_TDD.md) | Technical architecture and design decisions |
| 🧩 [SkillMint_DDD.md](SkillMint_DDD.md) | Domain concepts and data boundaries |
| 🔌 [SkillMint_API_Spec.md](SkillMint_API_Spec.md) | Planned API routes and response formats |
| 🔀 [SkillMint_App_Flow_Spec.md](SkillMint_App_Flow_Spec.md) | Screen-by-screen user journeys |
| 🎨 [SkillMint_UIUX_Spec.md](SkillMint_UIUX_Spec.md) | Layout and visual design guidelines |
| 👤 [SkillMint_User_Stories.md](SkillMint_User_Stories.md) | User stories and acceptance criteria |
| 🗺️ [SkillMint_Implementation_Plan.md](SkillMint_Implementation_Plan.md) | Phased engineering execution plan |
| 🛡️ [SkillMint_Security_Threat_Model.md](SkillMint_Security_Threat_Model.md) | Threat model and security mitigations |
| 🧪 [SkillMint_Testing_Strategy.md](SkillMint_Testing_Strategy.md) | Unit and integration testing plan |

---

## 🗺️ Roadmap & Active Maintenance

Milestones below are honest engineering checkpoints, not fixed release dates (`package.json` is currently `0.1.0`).

### `v0.1.0` — Solid Foundations & Maintainer Hygiene
- [ ] Add automated test runner (`npm test`) for existing tests in `lib/__tests__/`.
- [ ] Add GitHub Actions CI (`typecheck`, `lint`, `build`) for every PR.
- [ ] Add **Svix** signature verification on the Clerk webhook route and lock down route auth.
- [ ] Document local Supabase setup and verify SQL migrations end to end.
- [ ] Replace mock source fetchers with real, tested adapters and persist ingestion status.
- [ ] Save UCIE outputs and user profiles in Supabase.
- [ ] Add dedicated community files (`CONTRIBUTING.md`, `SECURITY.md`, `CODE_OF_CONDUCT.md`, issue/PR templates) and organize spec docs under `docs/`.

### `v0.2.0` — Real Data End to End
- [ ] Connect retrieval (`pgvector`) + Gemini reasoning using a licensed market-data corpus.
- [ ] Add version-aware output caching and invalidation tests.
- [ ] Validate structured Gemini outputs with safe fallbacks and prompt-injection tests.
- [ ] Connect salary, skill-gap, roadmap, and opportunity pages to live API responses.
- [ ] Add integration tests for user isolation (RLS), ingestion flow, and caching.

---

## 🤝 How to Contribute

Contributions of all sizes are welcome under the **MIT License** — small fixes, docs, and tests are just as valuable as big features.

1. **🔍 Check or open an issue:** For larger changes, open an issue first so we can agree on the approach.
2. **🌿 Create a branch:** Branch off `main` (e.g. `feat/github-ingestion` or `fix/svix-webhook`).
3. **✍️ Use Conventional Commits:** `feat:`, `fix:`, `docs:`, `test:`, or `refactor:`.
4. **✅ Run checks before opening a PR:**
   ```bash
   npm run typecheck && npm run lint && npm run build
   ```
5. **📬 Open a Pull Request:** Explain what changed, why it matters, and link any related issue or spec doc.
6. **🔐 Protect secrets:** Never commit `.env.local`, API keys, personal data, or unauthorized scraped data.

For changes touching auth, URL fetching, Supabase RLS, or AI prompts, please include edge-case tests. See [SkillMint_Implementation_Plan.md](SkillMint_Implementation_Plan.md) and [SkillMint_Security_Threat_Model.md](SkillMint_Security_Threat_Model.md) for details.

---

## ❓ Quick FAQ

**Is SkillMint ready for real job recommendations right now?**
No — the screens currently display sample data while live ETL, Supabase persistence, and the Gemini + RAG pipeline are still being built.

**Do I need Supabase and Gemini keys just to view the UI?**
No. Clerk development keys are the main requirement to run the current sign-in/sign-up UI locally.

**Can I fork, modify, or learn from this repository?**
Yes! It is released under the **MIT License** — just keep the original copyright notice intact.

---

## 🔐 Security & Privacy

- Secrets belong **only** in `.env.local` (ignored by `.gitignore`).
- If you find a security issue, please don't post sensitive details publicly — open a minimal report or reach out to the maintainer directly.
- Planned URL/portfolio fetching will follow strict SSRF checks and source terms before going live.

---

## 👨‍💻 Maintainer & Ownership

- **🏢 Brand:** Tecoritham
- **🧑‍💻 Primary Maintainer:** Mohammad Raees — Full-Stack AI Engineer
- **🐙 GitHub:** [@raeeszadah](https://github.com/raeeszadah)
- **💼 LinkedIn:** [Mohammad Raees](https://www.linkedin.com/in/raeeszaadah)
- **🌐 Live Preview:** [skillmint-dusky.vercel.app](https://skillmint-dusky.vercel.app)

---

## 📜 License

Licensed under the **MIT License** — Copyright (c) 2026 **Tecoritham (Mohammad Raees)**.
See [LICENSE](LICENSE) for the full license text.

---

## 🌐 Connect With Me

<p align="left">
  <a href="https://github.com/raeeszadah"><img src="https://skillicons.dev/icons?i=github" height="40" alt="GitHub" /></a>
  &nbsp;
  <a href="https://www.linkedin.com/in/raeeszaadah"><img src="https://skillicons.dev/icons?i=linkedin" height="40" alt="LinkedIn" /></a>
  &nbsp;
  <a href="https://skillmint-dusky.vercel.app"><img src="https://img.shields.io/badge/Live%20Demo-SkillMint-000000?style=for-the-badge&logo=vercel&logoColor=white" height="40" alt="Live Demo" /></a>
</p>

<div align="center">

<br />

⭐ If SkillMint helps you learn something new, consider giving it a Star on GitHub!

Built and maintained in public by **Mohammad Raees · Tecoritham**

</div>
