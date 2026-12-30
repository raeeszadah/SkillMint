# SkillMint — Technical Design Document (TDD)

**Source Documents:** SkillMint_PRD.md v1.0 · SkillMint_User_Stories.md v1.0 · SkillMint_App_Flow_Spec.md v1.0 · SkillMint_SRS.md v1.0 · SkillMint_UIUX_Spec.md v1.0 · User-supplied tech-stack proposal (Hinglish document, this thread)
**Document Owner:** Principal Architecture
**Version:** 1.0
**Status:** Draft for Engineering Handoff
**Last Updated:** August 27, 2026

**Expected Scale (from PRD, locked constraints):**
- Users: ~5,000 total registered users (NOT 5,000 concurrent — explicitly clarified in PRD Section 8/24)
- Traffic: Low-to-moderate concurrent load; **[REQUIRES CLARIFICATION]** exact concurrent-analysis peak not specified anywhere in source documents
- Data: Structured signals only (no raw file retention) — small per-user footprint; **[REQUIRES CLARIFICATION]** exact data-volume projection not modeled in source documents
- Budget: ≤ ₹4,000 total one-time build/deploy investment (not monthly) — the single hardest constraint in this entire system

---

## ⚠️ Preferred-Technology Conflict — Must Be Resolved Before Reading Further

The user-supplied tech-stack document (this thread, Document 3) proposes: **Next.js + separate Express.js backend + BullMQ + Redis + Render (backend hosting) + Supabase (DB/Storage) + Clerk or Supabase Auth + Gemini**.

This **conflicts** with the already-locked PRD (Section 11, Section 24, Section 43) and SRS (NFR-MAINT-001), which explicitly state:
- Backend = **Next.js Route Handlers/Server Actions**, no separate Express server at MVP.
- **No Redis/BullMQ/Railway/Render at MVP** — explicitly deferred to post-funding (PRD Section 11, 43).
- This deferral exists specifically because of the ₹4,000 total budget ceiling: Render's backend hosting and a managed Redis instance both introduce either recurring cost or additional operational complexity that free-tier Vercel + Supabase alone do not require.

**Resolution applied in this TDD:** Per the instruction "do not over-engineer the system" and "the architecture must be production-ready but economically appropriate," this TDD **follows the locked PRD/SRS constraint, not the newer Document 3 proposal**, for the Express/Redis/BullMQ/Render layer specifically. Every other element of Document 3 (Next.js, TypeScript, Tailwind, shadcn/ui, Supabase Postgres+pgvector+Storage, Gemini, GitHub API, PyMuPDF-equivalent parsing, Recharts, Vercel, PostHog) is **adopted as specified**, since it does not conflict with prior locked decisions. Where this TDD keeps a Document-3 choice over an alternative, or drops a Document-3 element, the reasoning is stated explicitly in Section 3–4 and Section 36 (Trade-offs) — nothing is silently substituted.

**Authentication:** Document 3 offers both Clerk and Supabase Auth as options and leans toward Supabase Auth for the budget case. The PRD (as corrected in this thread's earlier conversation, explicitly overriding an original Supabase Auth draft) **locks Auth = Clerk**. This TDD follows the PRD's explicit correction, not Document 3's budget-driven suggestion, because a direct, unambiguous user instruction in an earlier turn ("hum log jo authentication use kar rahe hain woh Clerk ka use kar rahe hain") takes precedence over a document that predates and is now superseded by that correction. Clerk's free tier (up to 10,000 MAU as of general product knowledge, **[REQUIRES CLARIFICATION]** — exact current Clerk free-tier limits should be verified against Clerk's live pricing page before final commitment, since pricing pages change) comfortably covers the 5,000-user target at $0, so this does not violate the ₹4,000 constraint.

---

# 1. Architecture Overview

SkillMint is built as a **single Next.js 14 application** (App Router) deployed to Vercel, serving both the frontend (React Server/Client Components) and the backend (Route Handlers / Server Actions) from one codebase. This is a **deliberate monolith-on-serverless** choice, not an oversight — see Section 3 for the full reasoning.

All persistent state lives in **Supabase** (PostgreSQL + pgvector + Storage), reached via Supabase's server-side client from within Next.js Route Handlers. **Clerk** handles authentication and issues the identity that Supabase rows are scoped to. **Google Gemini** provides both embeddings (for the RAG corpus and profile-context retrieval) and the reasoning layer for all Career Intelligence modules. **GitHub's public API** is called server-side for GitHub ingestion; a lightweight internal crawler (Node-based, e.g., Cheerio/Playwright-lite) handles Portfolio ingestion. LinkedIn ingestion is **architecturally stubbed but not implemented** pending the unresolved access-method decision (SRS FR-INGEST-004).

Long-running work (resume parsing, GitHub/portfolio crawling, UCIE cross-validation, RAG generation) runs as **async Vercel Serverless/Edge Functions with polling or Supabase Realtime-based status updates**, not a dedicated job queue — see Section 15 for why BullMQ/Redis is deferred.

## System Context Diagram

```mermaid
graph TB
    User[End User - Browser/Mobile Web]
    NextApp[Next.js 14 App - Vercel]
    Clerk[Clerk - Auth]
    Supabase[(Supabase - Postgres + pgvector + Storage)]
    Gemini[Google Gemini API]
    GitHubAPI[GitHub Public API]
    PortfolioSites[Portfolio Target Sites]
    LinkedIn[LinkedIn - BLOCKED, not implemented]
    Sentry[Sentry - Error Monitoring]
    PostHog[PostHog - Analytics]
    Resend[Resend - Transactional Email]

    User -->|HTTPS| NextApp
    NextApp -->|Auth SDK| Clerk
    NextApp -->|Server Client, service role| Supabase
    NextApp -->|Reasoning + Embeddings| Gemini
    NextApp -->|Repo metadata fetch| GitHubAPI
    NextApp -->|Bounded crawl| PortfolioSites
    NextApp -.->|Unresolved, not built| LinkedIn
    NextApp -->|Error events| Sentry
    NextApp -->|Usage events| PostHog
    NextApp -->|Transactional email| Resend
```

---

# 2. Architecture Diagram (Mermaid) — Full Request/Data Flow

```mermaid
graph TD
    subgraph Client
        Browser[Browser - React Client Components]
    end

    subgraph Vercel["Vercel - Next.js 14 App Router"]
        Middleware[Clerk Middleware - Route Guarding]
        RSC[React Server Components]
        RouteHandlers[Route Handlers /app/api/*]
        ServerActions[Server Actions]
        EdgeFns[Edge/Serverless Functions - async processing]
    end

    subgraph AuthLayer["Auth"]
        ClerkSvc[Clerk]
    end

    subgraph DataLayer["Supabase"]
        Postgres[(PostgreSQL)]
        PgVector[(pgvector)]
        Storage[(Storage - temp files)]
        RLS[Row Level Security]
    end

    subgraph AILayer["AI / RAG"]
        GeminiEmbed[Gemini Embeddings]
        GeminiLLM[Gemini LLM Reasoning]
    end

    subgraph ExternalSources["External Ingestion Sources"]
        GitHub[GitHub API]
        Portfolio[Portfolio Crawl]
        LinkedInBlocked[LinkedIn - blocked]
    end

    subgraph Observability
        SentrySvc[Sentry]
        PostHogSvc[PostHog]
    end

    Browser -->|1 . Request| Middleware
    Middleware -->|2 . verify session| ClerkSvc
    Middleware -->|3 . authorized| RSC
    RSC --> Browser
    Browser -->|4 . mutate/submit| ServerActions
    Browser -->|4b . fetch/mutate| RouteHandlers

    ServerActions -->|5 . ingest resume| EdgeFns
    RouteHandlers -->|5b . ingest github/portfolio| EdgeFns

    EdgeFns -->|6a . fetch| GitHub
    EdgeFns -->|6b . crawl| Portfolio
    EdgeFns -.->|6c . blocked| LinkedInBlocked
    EdgeFns -->|7 . store temp file| Storage
    EdgeFns -->|8 . parse -> structured write| Postgres
    Postgres --> RLS

    EdgeFns -->|9 . trigger UCIE| EdgeFns
    EdgeFns -->|10 . normalize/cross-validate| Postgres

    RouteHandlers -->|11 . module query| EdgeFns
    EdgeFns -->|12 . embed query| GeminiEmbed
    GeminiEmbed -->|13 . vector search| PgVector
    PgVector -->|14 . retrieved context| EdgeFns
    EdgeFns -->|15 . profile + context| GeminiLLM
    GeminiLLM -->|16 . structured output| EdgeFns
    EdgeFns -->|17 . persist/cache| Postgres
    EdgeFns -->|18 . response| RouteHandlers
    RouteHandlers --> Browser

    Vercel -->|errors| SentrySvc
    Vercel -->|events| PostHogSvc
```

---

# 3. Frontend Architecture

**Decision:** Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts for data visualization, Framer Motion for landing-page motion only (per Motion/Animation Guidelines' "purposeful only" principle — no dashboard-wide animation library overhead).

**Reason:** App Router's React Server Components let SkillMint fetch the Unified Career Profile and module data server-side (close to Supabase, reducing client-side waterfall requests), which matters for a data-dense dashboard. Server Actions eliminate the need for a separate API layer for simple mutations (resume upload trigger, source URL submission), directly enabling the "no separate Express server" decision in Section 4.

**Alternative considered:** Remix, or a Next.js Pages Router + separate Express API (Document 3's original proposal).

**Why rejected:** Remix has a smaller ecosystem overlap with shadcn/ui and the broader component libraries the UI/UX spec assumes (Recharts, Lucide icons). A separate Express API (Pages Router style) duplicates request-handling infrastructure Next.js Route Handlers already provide, adding a second deployment target (Render) and its own cost/latency (cross-service network hop) for no capability SkillMint actually needs at this scale — see Section 4 for the full backend-boundary reasoning.

**Trade-off:** App Router's RSC model has a steeper learning curve and occasional caching-behavior surprises (e.g., default fetch caching) compared to a simpler client-rendered SPA — mitigated by explicit `cache: 'no-store'` on all Supabase/Gemini-backed fetches that must reflect live state (module data, ingestion status).

## Frontend Module Structure
- `app/(marketing)/` — Landing page (SCR-01), public routes.
- `app/(auth)/` — Sign up, Log in, Forgot/Reset Password (SCR-02–06).
- `app/(app)/` — All authenticated routes (Dashboard and all modules), wrapped in Clerk middleware + a shared authenticated layout (Sidebar per UI/UX spec).
- `components/ui/` — shadcn/ui primitives (Button, Input, Card, etc., themed per the UI/UX Design Spec tokens).
- `components/features/` — Composed, SkillMint-specific components (SourceCard, SalaryRangeDisplay, SkillGapTable, RoadmapTimeline).
- `lib/supabase/` — Typed Supabase client factories (server + browser variants).
- `lib/gemini/` — Gemini SDK wrapper, prompt templates, structured-output schema validators.
- `lib/rag/` — Embedding + retrieval helper functions.

## State Management

**Decision:** Server state (Unified Career Profile, module outputs) is fetched via React Server Components and Server Actions — **no client-side global state library (Redux/Zustand) for server-derived data.** Ephemeral client-only UI state (modal open/closed, form inputs before submission, sidebar collapse) uses React's built-in `useState`/`useReducer`.

**Reason:** The UI/UX spec's data is overwhelmingly server-authoritative (profile, generated intelligence) with async, unpredictable-timing updates (per-source ingestion, UCIE analyzing state) — this fits RSC + revalidation patterns (or Supabase Realtime subscriptions for live status, see below) far better than a client-side store that would need constant manual syncing.

**Alternative considered:** TanStack Query (React Query) for client-side data fetching/caching.

**Why partially rejected, partially adopted:** TanStack Query IS adopted specifically for the polling/status-tracking pieces (per-source ingestion progress, UCIE "analyzing" state) where the UI needs to react to state changes without a full page reload, since Server Components alone don't handle live polling elegantly. It is NOT used as the primary data layer for already-settled module data, which RSC handles natively and more efficiently (no client-side JS bundle cost for pure display data).

**Trade-off:** Two data-fetching paradigms (RSC for settled data, TanStack Query for live/polling data) in one codebase requires clear team convention/documentation to avoid confusion — mitigated by the folder-boundary rule in Section 9 (Module Boundaries).

---

# 4. Backend Architecture

**Decision:** No separate backend service. All server-side logic lives in Next.js Route Handlers (`app/api/*/route.ts`) and Server Actions, deployed as Vercel Serverless/Edge Functions.

**Reason:** This is the single most consequential deviation from Document 3's Express+Render proposal, and it is made deliberately for three converging reasons: (1) **Budget** — Render's backend hosting, even on a free tier, adds a second deployment surface with its own cold-start/sleep behavior on free plans, while Vercel already hosts the frontend at $0; running both frontend and backend on Vercel avoids any second hosting bill or free-tier sleep-cycle reliability risk. (2) **Scale reality** — at ~5,000 total users with a non-concurrent-heavy workload (PRD's explicit clarification), Express's advantages (long-lived connections, fine-grained middleware control) are not needed; Next.js Route Handlers provide equivalent REST-style endpoints with less operational surface. (3) **PRD/SRS lock-in** — this exact decision (Next.js Route Handlers, no separate Express server, no Redis/BullMQ at MVP) is already written into PRD Section 11 and SRS NFR-MAINT-001; Document 3 predates or was not reconciled against that lock, so this TDD honors the more recent, explicit product decision.

**Alternative considered:** Express.js on Render (Document 3's proposal), or a serverless framework like Fastify-on-Lambda.

**Why rejected:** Express-on-Render introduces a second hosting bill risk (Render's free tier has cold-start sleep after inactivity, which is a poor fit for a user-facing app expected to respond promptly) and a second CI/CD pipeline to maintain — both are unjustified operational overhead at this budget and scale. Fastify-on-Lambda was considered as a "true serverless backend" alternative but rejected because it still means a second deployment target (AWS) with its own IAM/networking setup cost in engineering time, which the ₹4,000 *monetary* budget doesn't directly capture but the underlying "keep it simple, one platform" principle (PRD Section 24, "prioritizing free-tier infrastructure") argues against.

**Trade-off:** Vercel Serverless Functions have execution time limits (10s on Hobby, up to 60s on Pro as of general platform knowledge — **[REQUIRES CLARIFICATION]** exact current limits should be verified against Vercel's live docs before finalizing, since these change) which constrains how long a single synchronous request can run. This directly shapes Section 15 (Background Jobs) — long operations (resume parsing, RAG generation) must be structured as short, chained async steps rather than one long-blocking call.

## Backend Module Boundaries (within the single Next.js app)

- `app/api/ingest/resume/route.ts` — Resume upload handler (FR-INGEST-001).
- `app/api/ingest/github/route.ts` — GitHub link handler (FR-INGEST-002).
- `app/api/ingest/portfolio/route.ts` — Portfolio link handler (FR-INGEST-003).
- `app/api/ingest/linkedin/route.ts` — **stub only**, returns a "not yet available" response until FR-INGEST-004 is unblocked.
- `app/api/ucie/process/route.ts` — UCIE trigger (internal, called by ingestion handlers, not directly by the client).
- `app/api/intelligence/[module]/route.ts` — Parametrized handler for Salary/SkillGap/Roadmap/Opportunity module queries (each invokes the shared RAG pipeline with module-specific prompts).
- `app/api/account/delete/route.ts` — Account deletion (FR-ACCT-002).
- `lib/services/` — Pure business-logic functions (UCIE normalize/cross-validate logic, RAG orchestration) kept separate from route handlers so they're independently testable and reusable across Server Actions and Route Handlers.

**Dependency rule:** Route Handlers and Server Actions call into `lib/services/*` — they never contain business logic directly. `lib/services/*` never imports from `app/*` (one-directional dependency, prevents circular imports and keeps business logic UI-framework-agnostic for potential future extraction into a real separate service if scale ever demands it).

---

# 5. Database Architecture

**Decision:** Supabase PostgreSQL (single database), with pgvector extension enabled for embeddings.

**Reason:** Per Document 3 and the PRD, SkillMint's data is inherently relational (User → Resume/GitHub/Portfolio/LinkedIn → Skills/Projects/Certifications → Career Analysis → Salary/Gaps/Roadmap) — PostgreSQL's relational model and foreign-key constraints fit this naturally, and pgvector eliminates the need for a *separate* vector database (e.g., Pinecone), which would be an unjustified second data store at this scale/budget.

**Alternative considered:** MongoDB (original pre-pivot plan) + a dedicated vector DB.

**Why rejected:** Already resolved in prior planning (per the uploaded skillmint.md conversation) — MongoDB's document model doesn't naturally express the profile→skills→roles→gaps→roadmap relational structure without significant denormalization or application-level joins; a dedicated vector DB adds a second billed/managed service for no benefit pgvector doesn't already provide at this data volume.

**Trade-off:** pgvector's similarity-search performance at very large embedding-table sizes is less optimized than purpose-built vector databases (e.g., Pinecone's ANN indexes) — acceptable at SkillMint's projected scale (a market-data corpus in the thousands-to-low-tens-of-thousands of chunks, not millions), but should be re-evaluated if the RAG corpus grows substantially post-MVP.

## Core Entity-Relationship Overview (conceptual, not full schema — per SRS Section 8 scoping, full schema belongs to a separate Database Design Document)

```mermaid
erDiagram
    USERS ||--o{ RESUME_INGESTION : has
    USERS ||--o{ GITHUB_INGESTION : has
    USERS ||--o{ PORTFOLIO_INGESTION : has
    USERS ||--o{ LINKEDIN_INGESTION : has
    USERS ||--|| UNIFIED_CAREER_PROFILE : owns
    UNIFIED_CAREER_PROFILE ||--o{ PROFILE_CLAIM : contains
    PROFILE_CLAIM }o--o{ SOURCE_ATTRIBUTION : corroborated_by
    UNIFIED_CAREER_PROFILE ||--o{ GENERATED_OUTPUT : produces
    MARKET_DATA_CORPUS ||--o{ MARKET_DATA_EMBEDDING : chunked_into
    GENERATED_OUTPUT }o--o{ MARKET_DATA_EMBEDDING : retrieved_from

    USERS {
        uuid id PK
        text clerk_user_id UK
        timestamptz created_at
    }
    UNIFIED_CAREER_PROFILE {
        uuid id PK
        uuid user_id FK
        int version
        timestamptz updated_at
    }
    PROFILE_CLAIM {
        uuid id PK
        uuid profile_id FK
        text claim_type
        jsonb claim_value
        float confidence_score
    }
    GENERATED_OUTPUT {
        uuid id PK
        uuid profile_id FK
        text module_type
        jsonb output_data
        timestamptz generated_at
    }
    MARKET_DATA_EMBEDDING {
        uuid id PK
        uuid corpus_id FK
        vector embedding
        text chunk_text
    }
```

**Row Level Security (RLS):** Every user-scoped table has an RLS policy restricting rows to `auth.uid() = user_id` (mapped from Clerk's user ID stored on the `users` row) — this is the primary mechanism enforcing SRS SEC-003 (per-user data isolation) at the database layer itself, not just in application code, giving defense-in-depth.

**Data lifecycle note (per SRS Entity definitions):** Resume/GitHub/Portfolio/LinkedIn ingestion tables store only structured signals; no raw file content column exists in the schema by design (enforces BR-G5/BR-G6 at the schema level — there's no column to accidentally write raw content into).

---

# 6. API Architecture

**Decision:** REST-style Route Handlers (not GraphQL, not tRPC) for client-server communication where a Route Handler is needed; Server Actions for simple form-style mutations (source URL submission, account deletion trigger).

**Reason:** REST/Route Handlers are the lowest-complexity option that fully satisfies the SRS's API Requirements table (Section 10) — SkillMint has no genuinely complex nested-query needs that would justify GraphQL's added complexity, and no cross-language client (mobile native app is explicitly out of scope per PRD) that would benefit from tRPC's end-to-end TypeScript inference beyond what's already achievable within one Next.js codebase via direct Server Action imports.

**Alternative considered:** tRPC.

**Why rejected:** tRPC's main benefit (type-safe client-server calls without a schema layer) is largely already available via Server Actions' native TypeScript inference within a single Next.js app — adding tRPC on top would be redundant tooling for a monolith that doesn't have a separate client bundle consuming a public API.

**Trade-off:** REST endpoints require manually-maintained request/response type contracts (via shared TypeScript types in `lib/types/`) rather than tRPC's automatic inference — an acceptable, small manual-maintenance cost.

## API Communication Strategy
- All authenticated endpoints require a valid Clerk session (verified via Clerk's middleware before the handler executes — see Section 7).
- Request/response bodies use Zod schemas (per Document 3's validation choice, retained) for runtime validation — every Route Handler validates its input against a Zod schema before touching business logic, directly implementing SRS SEC-011/SEC-012 (input validation, SSRF-prevention for URL inputs).
- Responses follow a consistent envelope: `{ data: T } | { error: { code: string, message: string } }` — this gives the frontend one predictable shape to handle across all endpoints, simplifying the Global Error Handling Flow's client-side implementation (FR-SYS-002).

---

# 7. Authentication Architecture

**Decision:** Clerk, integrated via `@clerk/nextjs` middleware.

**Reason:** Per the explicit, corrected product decision (Section "Preferred-Technology Conflict" above) — Clerk over Supabase Auth. Clerk additionally provides Google OAuth out of the box if/when FR-AUTH-006 (currently unscoped) is confirmed, without further integration work.

**Alternative considered:** Supabase Auth (Document 3's budget-driven suggestion).

**Why rejected:** Superseded by an explicit, later product correction in this project's history overriding the original Supabase-Auth draft; Clerk's free tier covers the 5,000-user target without cost, so the budget rationale for Supabase Auth doesn't actually apply at this scale — **[REQUIRES CLARIFICATION]** exact current Clerk free-tier MAU cap should be re-verified against Clerk's live pricing before final sign-off, since this document cannot browse Clerk's current pricing page at time of writing.

**Trade-off:** Running Clerk (identity) alongside Supabase (data) means user identity and user data live in two systems, requiring a `clerk_user_id` foreign-key linkage on the application's `users` table and a webhook (Clerk → Supabase) to keep them in sync on signup/deletion — a small integration surface Supabase Auth alone would have avoided, accepted here because it was an explicit product requirement, not an architecture-driven choice.

## Authentication Flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant MW as Clerk Middleware
    participant Clerk
    participant RH as Route Handler
    participant SB as Supabase

    B->>Clerk: Sign up (email/password)
    Clerk-->>B: Session token (JWT)
    Clerk->>RH: Webhook - user.created
    RH->>SB: Insert users row (clerk_user_id)
    B->>MW: Request to protected route (with session)
    MW->>Clerk: Verify session
    Clerk-->>MW: Valid, userId
    MW->>RH: Forward request + userId in context
    RH->>SB: Query scoped by userId (RLS enforced)
    SB-->>RH: Scoped data
    RH-->>B: Response
```

---

# 8. Authorization Architecture

**Decision:** Single-role authorization (Registered End User only, per SRS Section 4) enforced at two layers: (1) Clerk middleware gates route access (authenticated vs. not), (2) Supabase RLS gates row access (own-data-only, per SEC-003).

**Reason:** No RBAC system is needed at MVP since only one confirmed role exists — building a full permissions/roles table now would be pure speculative over-engineering against an explicitly undefined future (Admin role, SRS Section 4, marked out of scope).

**Alternative considered:** A permissions table with role/scope columns, ready for future Admin-role expansion.

**Why rejected:** Per "do not over-engineer the system" — building RBAC infrastructure for a role that doesn't exist yet, with no confirmed shape (SRS explicitly says Admin permissions are undefined), would mean designing against a guess. When the Admin role is confirmed, RLS policies and a `role` column can be added additively without breaking the current single-role model.

**Trade-off:** If an Admin role is introduced later, some RLS policies will need retrofitting (adding `OR is_admin(auth.uid())` clauses) rather than being ready-made — a small, manageable future cost against avoiding present-day speculative complexity.

---

# 9. Module Boundaries

| Module | Responsibility | Depends On |
|---|---|---|
| `auth` | Clerk integration, session verification, webhook sync to Supabase `users` table | Clerk, Supabase |
| `ingest` | Resume/GitHub/Portfolio/(LinkedIn-stub) ingestion handlers | Supabase Storage, GitHub API, internal crawler, PDF parser |
| `ucie` | Normalize, cross-validate, produce Unified Career Profile | `ingest` outputs, Supabase Postgres |
| `rag` | Embedding generation, pgvector retrieval, Gemini reasoning invocation | Gemini API, Supabase pgvector, `ucie` output |
| `intelligence` | Salary/SkillGap/Roadmap/Opportunity module logic (prompt construction, output shaping) | `rag` |
| `optimization` | Resume/GitHub/Portfolio/(LinkedIn-stub) Optimization + Course/Cert Recommendations + Mentor | `rag`, `ucie` |
| `dashboard` | Module-gating logic, profile-completeness queries | `ucie` |
| `account` | Settings, deletion (Clerk account deletion + Supabase data purge, transactionally coordinated) | Clerk, Supabase |
| `observability` | Sentry/PostHog integration wrappers | Sentry, PostHog SDKs |

**Dependency rule (system-wide):** Modules depend downward only (`ingest` → `ucie` → `rag` → `intelligence`/`optimization` → `dashboard`); no module reaches "sideways" into another module's internal implementation — cross-module data access always goes through the Unified Career Profile (enforcing BR-G1 architecturally, not just by convention).

---

# 10. Service Boundaries

At MVP scale, SkillMint intentionally has **one deployable service** (the Next.js app) — there are no separate microservices. Service *boundaries* exist as **module boundaries within the monolith** (Section 9), not as network boundaries. This is a direct application of "do not over-engineer": splitting `ucie`, `rag`, and `ingest` into separate deployed services at 5,000 total users would introduce inter-service network calls, separate deployment pipelines, and distributed-tracing needs that provide zero benefit at this scale and directly work against the ₹4,000 budget.

**Future service-extraction candidates (post-funding, not now):** If/when concurrency genuinely requires it, `rag` (the Gemini-heavy, potentially long-running module) is the most natural first candidate for extraction into a dedicated worker service, since it has the clearest input/output contract (profile + query in, structured output out) and the heaviest per-request cost.

---

# 11. Data Flow

## Ingestion → UCIE → Intelligence (end-to-end)

```mermaid
flowchart LR
    A[User submits source] --> B{Which source?}
    B -->|Resume| C1[Parse PDF -> structured JSON]
    B -->|GitHub| C2[Call GitHub API -> signals]
    B -->|Portfolio| C3[Crawl -> signals]
    B -.->|LinkedIn - blocked| C4[Not implemented]
    C1 --> D[Write to per-source table]
    C2 --> D
    C3 --> D
    D --> E[Trigger UCIE]
    E --> F[Normalize to common schema]
    F --> G[Cross-validate across available sources]
    G --> H[Write/update Unified Career Profile]
    H --> I[Module requested by user]
    I --> J[Embed query context]
    J --> K[pgvector similarity search on Market Data Corpus]
    K --> L[Gemini reasoning: profile + retrieved context]
    L --> M[Structured output validated against schema]
    M --> N[Persist output, cache with TTL]
    N --> O[Render to user]
```

---

# 12. Request Lifecycle

**Example: Salary Intelligence module view**

1. Browser navigates to `/dashboard/salary`.
2. Clerk middleware verifies session; unauthenticated → redirect to `/login` with return-to param (per App Flow Spec Part F).
3. A React Server Component renders the page shell and issues a server-side call to `lib/services/intelligence/getSalaryIntelligence(userId)`.
4. That service function checks Supabase for a cached, non-stale `GENERATED_OUTPUT` row for this module+profile version; if fresh, returns it directly (cache hit — see Section 14).
5. If stale/absent (cache miss): embeds the query context via Gemini Embeddings, performs pgvector similarity search, invokes Gemini LLM with retrieved context + profile, validates the structured response against a Zod schema, writes it to `GENERATED_OUTPUT`, returns it.
6. RSC renders the result; client-side TanStack Query is NOT needed here since this is settled-on-load data (see Section 3 state-management split) — a live "analyzing" state (if generation is slow) is handled via a Suspense boundary + streaming, not polling.
7. Errors at any step surface via Next.js's error boundary → SCR-30 pattern (FR-SYS-002); Gemini quota errors surface the specific "try again later" state defined in FR-RAG-001.

---

# 13. State Management

Covered in Section 3 (Frontend Architecture). Summary: **server-authoritative state via RSC + Server Actions; TanStack Query only for live/polling status; no global client store for server data.**

---

# 14. Caching Strategy

**Decision:** Cache generated intelligence outputs (`GENERATED_OUTPUT` table) keyed by `(profile_id, profile_version, module_type)`, with regeneration triggered only when the Unified Career Profile version changes (i.e., a new/updated source ingestion occurred) — not on every module page view.

**Reason:** This directly resolves the **[REQUIRES CLARIFICATION]** item flagged in the SRS (Section 8, "whether these outputs are cached/persisted or regenerated on every module view") in favor of caching, because: (1) it reduces Gemini API cost/quota consumption, directly serving the ₹4,000 budget constraint, and (2) it produces *consistent* salary/gap estimates across repeated views within the same profile state, which is more trustworthy UX than a number that silently changes on every reload (reinforcing the "never overstate certainty, but also never appear random" design principle).

**Alternative considered:** Regenerate on every view (always-fresh); or a fixed short TTL (e.g., 1 hour) regardless of profile changes.

**Why rejected:** Always-fresh burns Gemini quota for identical output when nothing has changed — directly conflicts with the budget constraint. A fixed TTL is arbitrary and could either regenerate wastefully (profile hasn't changed) or serve stale data too long (profile just changed) — version-keyed invalidation is more precise than time-based expiry for this specific access pattern.

**Trade-off:** If the underlying Market Data Corpus is updated (new market data ingested) without any change to the user's own profile, cached outputs won't reflect that until the user's profile itself changes — an accepted gap given the Market Data Corpus refresh cadence is itself unresolved (SRS FR-RAG-001, **[REQUIRES CLARIFICATION]**); this can be revisited once that cadence is defined (e.g., by also invalidating on corpus-version bump).

**Additional caching layer:** Next.js's built-in `fetch` caching and Vercel's Edge caching are used for genuinely static content (Landing Page) but explicitly disabled (`cache: 'no-store'`) for any Supabase/Gemini-backed data fetch, to avoid accidentally serving one user's cached response shape to another (a subtle multi-tenancy risk with default fetch caching).

---

# 15. Background Jobs

**Decision:** No dedicated job queue (BullMQ/Redis) at MVP. Long-running operations (resume parsing, ingestion analysis, UCIE processing, RAG generation) are implemented as **chained, short-lived Vercel Serverless Function invocations**, coordinated via database status columns (`status: 'pending' | 'processing' | 'processed' | 'failed'`) that the frontend polls (via TanStack Query, per Section 3) or subscribes to via **Supabase Realtime** (Postgres change-data-capture over websockets) for live status updates without client-side polling overhead.

**Reason:** This is the direct, budget-driven override of Document 3's BullMQ+Redis+Render proposal (see the top-of-document conflict resolution). A managed Redis instance is either a recurring cost or a free-tier-with-limits service — either way, an additional operational dependency the PRD explicitly says to defer (Section 11: "No Redis/BullMQ/Railway initially — deferred until scale actually requires it"). Supabase Realtime is already included in the Supabase platform SkillMint is already paying nothing extra for, making it the correct "free tier first" choice per PRD Section 24.

**Alternative considered:** BullMQ + Redis (Document 3); Vercel Cron Jobs for periodic reconciliation of stuck jobs.

**Why rejected (BullMQ/Redis):** As above — unjustified cost/complexity at 5,000 total users with non-heavy concurrency. **Vercel Cron partially adopted:** a lightweight cron job (Vercel's built-in cron, free on Hobby/Pro within limits) is retained as a safety-net reconciliation step — e.g., marking any ingestion stuck in `processing` for >N minutes as `failed` so it doesn't hang forever — since this needs no additional infrastructure beyond what Vercel already provides.

**Trade-off:** Chained short-function-invocation processing is less robust than a true job queue for handling retries, backoff, and dead-letter scenarios — BullMQ would provide those natively. SkillMint accepts a simpler, manually-implemented retry policy (one automatic retry for resume parse failures, per FR-INGEST-001; user-initiated resubmission for everything else) as a deliberate scope reduction appropriate to current scale. **This should be revisited and BullMQ/Redis reintroduced exactly as Document 3 proposes once real concurrent-load data justifies it** — the architecture's module boundaries (Section 9) are already structured so that `ingest`/`ucie`/`rag` could be lifted into queue-backed workers later without a full rewrite, honoring PRD NFR-MAINT-001's upgrade-path requirement.

## Background Processing Flow (current, no-queue design)

```mermaid
sequenceDiagram
    participant B as Browser
    participant SA as Server Action
    participant DB as Supabase (status column)
    participant Fn as Serverless Function
    participant RT as Supabase Realtime

    B->>SA: Submit GitHub URL
    SA->>DB: Insert row, status='pending'
    SA->>Fn: Invoke async (fire-and-continue)
    SA-->>B: Immediate response - "processing"
    B->>RT: Subscribe to row changes
    Fn->>DB: Update status='processing'
    RT-->>B: status='processing' pushed
    Fn->>Fn: Call GitHub API, extract signals
    Fn->>DB: Write signals, status='processed'
    RT-->>B: status='processed' pushed
    Fn->>Fn: Trigger UCIE (same chained pattern)
```

---

# 16. File Storage

**Decision:** Supabase Storage, private bucket, for temporary resume PDF holding only (deleted immediately post-parse per BR-G5).

**Reason:** Keeps file storage within the already-adopted Supabase platform (no separate S3/Cloudinary account, avoiding another free-tier service to manage) and Supabase Storage supports signed URLs for the brief window a file needs to be readable by the parsing function.

**Alternative considered:** Cloudinary (mentioned in earlier PRD drafts as a dependency), or direct S3.

**Why rejected:** Cloudinary is primarily an image-transformation service — SkillMint has no image-transformation need (no user-uploaded images beyond a possible future avatar, which is itself unconfirmed per UI/UX spec Section 17). Direct S3 would be a second cloud account/IAM setup outside the Supabase platform, again working against the "one platform where possible" budget principle.

**Trade-off:** Supabase Storage's free-tier cap (1GB, per PRD Section 24) is small — but since files are deleted immediately post-parse (BR-G5), the *steady-state* storage footprint stays near-zero regardless of total user count; only the transient in-flight upload volume matters, which at 5,000 total (not concurrent) users is not a meaningful risk.

---

# 17. Third-Party Integrations

| Integration | Purpose | Integration Point |
|---|---|---|
| Clerk | Auth | `@clerk/nextjs` middleware + webhook to sync `users` table |
| Supabase | DB, pgvector, Storage | `@supabase/supabase-js` server client (service-role key, server-only) |
| Gemini | Embeddings + LLM reasoning | Google's official SDK, server-side only (API key never exposed client-side) |
| GitHub API | Repo metadata | REST calls via `octokit` or plain `fetch`, server-side, using a server-side token — **[REQUIRES CLARIFICATION]** per SRS, whether this is a GitHub App token or a simple PAT; a GitHub App is recommended for higher rate limits at no cost, but this is a build-time decision, not yet made |
| Resend | Transactional email (password reset, if not fully handled by Clerk) | Server-side SDK, triggered from `lib/services/account/*` |
| Sentry | Error monitoring | `@sentry/nextjs` — auto-instruments Route Handlers and RSC error boundaries |
| PostHog | Product analytics | `posthog-js` (client) + `posthog-node` (server events) |
| Razorpay | Payments — **not integrated at MVP**, no monetization model confirmed (PRD Section 9) | N/A until scoped |

**Failure/timeout/retry behavior for all integrations:** wrapped in a shared `lib/utils/withRetry.ts` helper (single retry with exponential backoff for transient network errors only, not for 4xx validation errors) — a lightweight, in-house alternative to a full retry library, appropriate given the "no over-engineering" instruction.

---

# 18. Notification Architecture

**Status:** **[REQUIRES CLARIFICATION — carried forward from SRS FR-SYS-005]**. No notification triggers are confirmed. Architecturally, Resend is wired in as a capability (Section 17) but no notification-sending code should be written beyond what FR-AUTH-004 (password reset email) strictly requires until product defines further triggers. Building a general-purpose notification service now would be speculative infrastructure against an undefined requirement.

---

# 19. Search Architecture

**Status:** **[REQUIRES CLARIFICATION — carried forward from SRS FR-SYS-004]**. No search functionality is confirmed anywhere in source documents. If/when confirmed (e.g., searching within a long Skill Gap or Course Recommendation list), Postgres full-text search (`tsvector`/`tsquery`, already available in Supabase Postgres with zero additional infrastructure) is the recommended starting point over a dedicated search service (Algolia/Elasticsearch), since SkillMint's list sizes per user are small (tens of items, not thousands) — a dedicated search service would be significant over-engineering for this data volume.

---

# 20. Logging

**Decision:** Structured JSON logging via `console.log`/`console.error` within Vercel's native log aggregation (Vercel automatically captures stdout/stderr from Serverless Functions), supplemented by Sentry for error-level events specifically.

**Reason:** Vercel's built-in log capture is free and sufficient at this scale; a dedicated logging service (Datadog, Logtail) would be an unjustified added cost/integration for 5,000 total users' worth of log volume.

**What gets logged:** Request method/path/status/duration for all Route Handlers (via a shared middleware wrapper); ingestion pipeline stage transitions (`pending → processing → processed/failed`); all Gemini/GitHub API call outcomes (success/failure, latency) for later cost/performance analysis.

**Trade-off:** Vercel's log retention on lower tiers is time-limited (**[REQUIRES CLARIFICATION]** exact retention window depends on current Vercel plan tier, should be verified) — acceptable since Sentry independently retains all error-level events longer-term, covering the highest-value logging need.

---

# 21. Monitoring

**Decision:** Sentry (errors + performance tracing) + PostHog (product usage) + Vercel Analytics (Web Vitals) — no separate APM tool (Datadog/New Relic).

**Reason:** This three-tool combination, already named in the PRD's Third-Party Dependencies table, covers error visibility, product-usage insight, and frontend performance without adding a fourth paid observability platform.

**Key metrics to monitor (mapped to system risks identified in the SRS):**
- Gemini API error rate and quota consumption (directly tied to the RAG-01 blocking dependency and budget risk).
- GitHub API rate-limit-hit frequency (tied to FR-INGEST-002's unresolved auth-method decision — this metric should inform that decision once real usage data exists).
- Supabase Storage/DB usage against free-tier caps (1GB storage, 500MB DB per PRD Section 24) — set alerting thresholds at 80% of each cap.
- UCIE/RAG processing failure rate (tied to the unresolved failure-handling gap noted in SRS FR-UCIE-001/FR-RAG-001).

---

# 22. Error Handling

Fully specified behaviorally in SRS Section 14 and App Flow Spec SYS-01/SYS-03. Architecturally: a single shared error-boundary component (`app/error.tsx` at the root, plus module-level `error.tsx` files for scoped recovery) implements the Global Error Handling Flow; a shared `ApiError` class standardizes the REST error envelope (Section 6) across all Route Handlers so the frontend has one error-shape contract regardless of which module failed.

---

# 23. Rate Limiting

**Decision:** Lightweight, in-application rate limiting on sensitive/expensive endpoints (login attempts, GitHub/Portfolio ingestion submission, Gemini-backed module generation) using Vercel's Edge Middleware + a simple Supabase-backed counter (or Upstash Redis's free tier specifically for rate-limiting only, if in-app counting proves insufficient — **[ASSUMPTION]** this is a narrower, cheaper use of Redis than the full BullMQ job-queue use case rejected in Section 15, since Upstash's free tier is serverless/pay-per-request rather than an always-on instance).

**Reason:** Per SRS SEC-015 (flagged as unresolved), some rate limiting is a reasonable security necessity even absent an explicit numeric requirement — protecting against brute-force login attempts and against a single user exhausting the shared Gemini free-tier quota for everyone else.

**Trade-off:** No numeric rate-limit thresholds are specified in any source document — this TDD recommends conservative starting defaults (e.g., 5 login attempts per 15 minutes per IP; 10 module-generation requests per hour per user) as an engineering judgment call, explicitly flagged as **[ASSUMPTION — requires product/security sign-off on exact numbers]**.

---

# 24. Security Architecture

Consolidates SRS Section 13 into architectural placement:

- **Transport:** HTTPS everywhere (Vercel default, non-negotiable).
- **Secrets:** All API keys (Clerk secret key, Supabase service-role key, Gemini API key, GitHub token) stored as Vercel encrypted environment variables, never exposed to client bundles (enforced by Next.js's `server-only` import convention on any module touching these keys).
- **Input validation:** Zod schemas on every Route Handler input (Section 6).
- **SSRF prevention:** URL inputs (GitHub/Portfolio/LinkedIn links) validated against an allowlist pattern before any outbound fetch is made server-side (e.g., reject URLs resolving to private/internal IP ranges) — directly implementing SRS SEC-012.
- **Data isolation:** Supabase RLS (Section 5, Section 8) as the primary enforcement layer, with application-level `userId` scoping as a second, redundant check (defense in depth).
- **File upload security:** Server-side re-validation of file type/size (not just client-side) before any parsing occurs (SEC-011); **[REQUIRES CLARIFICATION]** carried forward — no malware scanning is currently planned for uploaded PDFs (SRS SEC-017), acceptable as a known, documented gap at MVP but should be revisited if abuse is observed.

---

# 25. Performance Strategy

Given the SRS's own acknowledgment that no numeric performance targets exist (NFR-PERF-001), this TDD does not assert invented numbers. Architectural choices that *support* good performance regardless of the exact target:
- RSC-first data fetching avoids client-side request waterfalls for module data.
- Cached `GENERATED_OUTPUT` (Section 14) avoids redundant Gemini round-trips on repeat views — this is likely the single largest perceived-performance win available, since LLM reasoning calls are the slowest step in any module's request lifecycle.
- pgvector indexing (an HNSW or IVFFlat index, standard Postgres/pgvector practice) on the embedding column, sized appropriately for the corpus once it's defined (blocked, per Section 19/RAG-01 dependency).

---

# 26. Scalability Strategy

At 5,000 total (not concurrent) users, Vercel's serverless auto-scaling and Supabase's connection pooling (via Supabase's built-in PgBouncer) handle expected load without any manual scaling intervention. The architecture's genuine scaling risk is **not compute** but **third-party quota** — Gemini API rate/quota limits and GitHub API rate limits are the real ceilings, not SkillMint's own infrastructure (this reframes the scalability conversation away from "can our servers handle it" toward "can our free-tier AI/API budgets handle it," which is the more honest bottleneck given the ₹4,000 constraint).

**Upgrade path (post-funding, per PRD Section 43 and this TDD's Section 15 note):** Extract `rag` and `ingest` into queue-backed worker services (reintroducing BullMQ/Redis, exactly as Document 3 originally proposed) once concurrent load data justifies the added operational cost.

---

# 27. Reliability Strategy

- Graceful degradation is architecturally enforced by UCIE's incremental design (FR-UCIE-001 FR3) — a partial profile is always usable, never blocking on all 4 sources.
- One automatic retry for resume parse failures (FR-INGEST-001); Vercel Cron safety-net reconciliation for stuck `processing` states (Section 15).
- No multi-region failover or high-availability database replica at MVP — Supabase's own platform-level availability SLA is relied upon directly; building SkillMint-side redundancy on top of it would be over-engineering relative to the ₹4,000 budget and 5,000-user scale.

---

# 28. Backup Strategy

**Decision:** Rely on Supabase's built-in automated daily backups (included on Supabase's paid tiers; **[REQUIRES CLARIFICATION]** whether the free tier includes any backup retention — this should be verified, since it directly affects data-loss risk at MVP, and may be a case where a small paid Supabase tier is worth the ₹4,000 budget's allocation if the free tier has no backup guarantee).

**Trade-off:** No custom backup/export tooling is built at MVP — an accepted risk given the budget, but one worth explicitly re-confirming against Supabase's current free-tier terms before launch, since "no backups at all" would be a genuinely risky gap for a product storing career/PII data.

---

# 29. Disaster Recovery

**Status:** **[REQUIRES CLARIFICATION]** — no RTO/RPO targets exist in any source document. At this scale/budget, the pragmatic recommendation is: rely on Supabase's platform-level recovery capabilities (whatever tier is chosen), document a manual recovery runbook (re-deploy from Git, restore Supabase from its latest backup), and defer formal DR planning (multi-region, automated failover) to post-funding, consistent with the "not over-engineered" instruction.

---

# 30. Environment Configuration

| Environment | Purpose | Vercel Project | Supabase Project | Notes |
|---|---|---|---|---|
| Development | Local dev | N/A (local `next dev`) | Local Supabase CLI instance or a dedicated dev Supabase project | Uses `.env.local`, gitignored |
| Staging | Pre-production validation | Vercel Preview Deployments (automatic per-PR) | Separate Supabase project (or schema) from production | Used for QA sign-off before merge to main |
| Production | Live | Vercel Production deployment (main branch) | Production Supabase project | Real user data, RLS strictly enforced |

**Environment variable strategy:** All secrets (Clerk keys, Supabase service-role key, Gemini API key, GitHub token) are stored in Vercel's environment-variable UI, scoped per-environment (Development/Preview/Production each get their own values, never shared) — this prevents a staging/dev key accidentally touching production data or vice versa. No secrets are ever committed to the repository; `.env.example` documents required variable names without values.

---

# 31. Deployment Architecture

```mermaid
flowchart LR
    Dev[Developer] -->|git push| GH[GitHub Repository]
    GH -->|PR opened| Preview[Vercel Preview Deployment]
    Preview -->|QA validated| Merge[Merge to main]
    Merge -->|auto-deploy| Prod[Vercel Production]
    Prod -->|reads/writes| SBProd[(Supabase Production)]
    Preview -->|reads/writes| SBStaging[(Supabase Staging)]
```

Single production deployment target (Vercel), consistent with the single-service architecture decision in Section 10.

---

# 32. CI/CD

**Decision:** GitHub Actions for lint/typecheck/test on every PR; Vercel's native GitHub integration for the actual build+deploy step (no separate CI/CD tool like Jenkins/CircleCI).

**Reason:** Vercel's GitHub integration already provides zero-config preview deployments per PR and production deployment on merge — adding a separate CI/CD platform would duplicate functionality Vercel provides for free.

**Pipeline steps (GitHub Actions):** `pnpm install` → `pnpm typecheck` → `pnpm lint` → `pnpm test` (unit tests for `lib/services/*` business logic) → on success, Vercel proceeds with its own build/deploy (triggered independently via its GitHub App integration, not chained through Actions).

---

# 33. Infrastructure

| Component | Provider | Tier |
|---|---|---|
| Frontend + Backend hosting | Vercel | Hobby (free) — **[REQUIRES CLARIFICATION]** whether Hobby's function execution limits (Section 4) are sufficient once real usage patterns are known; Pro tier ($20/mo) may become necessary and should be budgeted as a contingency against the ₹4,000 ceiling if so |
| Database + pgvector + Storage | Supabase | Free tier, with backup-tier upgrade flagged as a possible necessary spend (Section 28) |
| Auth | Clerk | Free tier |
| AI | Google Gemini | Free tier (rate-limited) |
| Error monitoring | Sentry | Free tier |
| Analytics | PostHog | Free tier |
| Email | Resend | Free tier |
| Domain | Any registrar | ~₹800–1,200/year (the PRD's own estimated actual spend) |

No infrastructure-as-code tool (Terraform/Pulumi) is used at this scale — all provisioning is done through each provider's dashboard, which is appropriate for a single-environment-per-tier setup with this few moving parts; introducing IaC now would be process overhead disproportionate to the team size/scale implied by a ₹4,000 budget.

---

# 34. Cost Considerations

| Item | Projected Cost | Notes |
|---|---|---|
| Vercel Hobby | ₹0 | Sufficient at current scale estimate |
| Supabase Free | ₹0 | 500MB DB / 1GB storage caps — monitor per Section 21 |
| Clerk Free | ₹0 | Covers 5,000 users at typical current free-tier MAU caps — **[REQUIRES CLARIFICATION]** verify against live pricing |
| Gemini Free Tier | ₹0 | Rate-limited — the most likely real-world bottleneck, not a cost line item per se but a *capacity* constraint |
| Domain | ~₹800–1,200/year | The PRD's own stated primary actual expected spend |
| **Contingency reserve** | **~₹2,800+** | Held against: (a) a paid Supabase tier if free-tier backups prove insufficient (Section 28), (b) Vercel Pro if function limits are hit (Section 33), (c) any Gemini paid-tier overage if free quota is exhausted before 5,000 users are onboarded |

This directly matches the PRD's own stated target: ~₹900–1,200 actual planned spend, ₹2,800+ held in reserve, treating ₹4,000 as a ceiling, not a target.

---

# 35. Technical Risks

| Risk | Severity | Mitigation |
|---|---|---|
| Gemini free-tier quota exhaustion under real usage | High | Caching strategy (Section 14) minimizes redundant calls; monitor quota (Section 21); contingency budget reserved (Section 34) |
| GitHub API rate limits hit frequently if using an unauthenticated/low-scope token | Medium | Resolve FR-INGEST-002's auth-method decision (GitHub App recommended) before heavy usage |
| Vercel Serverless Function execution-time limits constrain long-running ingestion/RAG steps | Medium | Chained short-invocation design (Section 15) already mitigates this; monitor for timeouts in production logs |
| No confirmed backup guarantee on Supabase free tier | High | Verify explicitly before launch (Section 28); budget for a paid tier if needed |
| LinkedIn ingestion remains architecturally unresolved | High (product-level, not infra-level) | This TDD builds the stub/placeholder pattern (Section 4) so the rest of the system isn't blocked, but the feature itself cannot ship until the access-method decision is made (SRS FR-INGEST-004) |
| Single points of failure: Vercel + Supabase + Clerk + Gemini all being hard dependencies with no fallback | Medium | Accepted at this scale/budget — building redundancy against 4 separate hard dependencies would be significant over-engineering for a 5,000-total-user MVP |

---

# 36. Technical Trade-offs (Consolidated)

| Decision | Trade-off Accepted |
|---|---|
| No separate Express backend | Slightly less fine-grained middleware control; accepted for zero added hosting cost/complexity |
| No BullMQ/Redis at MVP | Less robust retry/backoff than a real job queue; accepted as appropriate to current scale, with a documented upgrade path |
| Clerk over Supabase Auth | Two systems (identity + data) to keep in sync via webhook; accepted because it was an explicit, corrected product decision, not an architecture-driven one |
| Version-keyed output caching over always-fresh | Cached output can lag behind Market Data Corpus updates (not user profile updates); accepted pending corpus refresh-cadence definition |
| pgvector over a dedicated vector DB | Less optimized at very large scale; accepted since projected corpus size doesn't approach that threshold |
| No RBAC/permissions table yet | Future Admin-role retrofit required; accepted to avoid designing against an undefined role today |
| No IaC tooling | Manual provisioning risk (configuration drift across dashboards); accepted given team/scale size implied by the budget |

---

# PART H — REPOSITORY STRUCTURE

```
skillmint/
├── app/
│   ├── (marketing)/
│   │   └── page.tsx                    # SCR-01 Landing
│   ├── (auth)/
│   │   ├── sign-up/page.tsx            # SCR-02
│   │   ├── sign-in/page.tsx            # SCR-03
│   │   ├── forgot-password/page.tsx    # SCR-04
│   │   └── reset-password/page.tsx     # SCR-05
│   ├── (app)/
│   │   ├── layout.tsx                  # Sidebar + authenticated shell
│   │   ├── profile-input/page.tsx      # SCR-07/08
│   │   ├── dashboard/page.tsx          # SCR-14
│   │   ├── dashboard/salary/page.tsx   # SCR-15
│   │   ├── dashboard/skill-gap/page.tsx
│   │   ├── dashboard/roadmap/page.tsx
│   │   ├── dashboard/opportunities/page.tsx
│   │   ├── dashboard/optimize/[source]/page.tsx
│   │   ├── dashboard/courses/page.tsx
│   │   ├── dashboard/certifications/page.tsx
│   │   ├── dashboard/mentor/page.tsx
│   │   └── settings/page.tsx           # SCR-26/27
│   ├── api/
│   │   ├── ingest/resume/route.ts
│   │   ├── ingest/github/route.ts
│   │   ├── ingest/portfolio/route.ts
│   │   ├── ingest/linkedin/route.ts    # stub only
│   │   ├── ucie/process/route.ts
│   │   ├── intelligence/[module]/route.ts
│   │   └── account/delete/route.ts
│   ├── error.tsx                       # Global error boundary (SCR-30)
│   ├── unauthorized.tsx                # SCR-29
│   └── not-found.tsx                   # SCR-31
├── components/
│   ├── ui/                             # shadcn/ui primitives, themed
│   └── features/                       # SourceCard, SalaryDisplay, etc.
├── lib/
│   ├── supabase/
│   │   ├── server.ts                   # server-only client
│   │   └── client.ts                   # browser client
│   ├── clerk/
│   ├── gemini/
│   │   ├── embeddings.ts
│   │   └── reasoning.ts
│   ├── rag/
│   │   └── retrieve.ts
│   ├── services/
│   │   ├── ingest/
│   │   ├── ucie/
│   │   ├── intelligence/
│   │   └── account/
│   ├── validation/                     # Zod schemas
│   ├── types/                          # Shared TS types (API contracts)
│   └── utils/
│       └── withRetry.ts
├── middleware.ts                       # Clerk route guarding
├── .env.example
├── package.json
└── tsconfig.json
```

**Dependency rules (restated for clarity):**
- `app/*` may import from `lib/services/*`, `lib/*`, `components/*` — never the reverse.
- `lib/services/*` may import from `lib/supabase`, `lib/gemini`, `lib/rag`, `lib/validation`, `lib/types` — never from `app/*` or `components/*`.
- `components/ui/*` has zero business-logic imports — pure presentational primitives only.
- `components/features/*` may import `lib/types` for prop typing but not `lib/services` directly (data is passed down from `app/*` Server Components as props).

---

*End of document. This TDD should be kept in sync with SkillMint_PRD.md, SkillMint_User_Stories.md, SkillMint_App_Flow_Spec.md, SkillMint_SRS.md, and SkillMint_UIUX_Spec.md. The Express/Redis/BullMQ deferral (Sections 4, 15) and the Clerk-over-Supabase-Auth decision (Section 7) are the two most consequential deviations from the user-supplied Document 3 tech-stack proposal — both are reversible, documented upgrade paths, not permanent rejections of that proposal's underlying reasoning.*
