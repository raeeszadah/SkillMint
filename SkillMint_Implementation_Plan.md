# SkillMint — Implementation, DevOps & Deployment Plan

**Source Documents:** All prior SkillMint artifacts (PRD, User Stories, App Flow, UI/UX, TDD, DDD, API Spec, Security Threat Model, Testing Strategy, Research Report)
**Document Owner:** Engineering Management
**Version:** 1.0
**Status:** Draft for Team Kickoff
**Last Updated:** August 27, 2026

> This plan is scoped for a small team (assume 2-4 engineers, no dedicated DevOps/SRE role) building against a Rs.4,000 total budget and a ~5,000 total-user MVP target. Every phase below is sequenced by genuine technical dependency, not by layer (no "frontend team" vs "backend team" split) - because SkillMint's architecture (TDD Section 4) is a single Next.js monolith where the same engineer typically owns a feature vertically (Route Handler to business logic to UI). Tasks are marked [MVP], [POST-MVP], or [FUTURE]; only MVP tasks are sequenced in detail - Post-MVP/Future tasks are listed for context but not scheduled.

---

# PART A - PHASED IMPLEMENTATION PLAN

## PHASE 0 - Project Foundation

| Task ID | Task | Description | Dependencies | Owner Role | Priority | Complexity | Definition of Done | Testing Required |
|---|---|---|---|---|---|---|---|---|
| P0-01 | Repository initialization | Create GitHub repo, apply the folder structure from TDD Repository Structure, set up pnpm, tsconfig.json, ESLint/Prettier config | None | Any engineer | P0 | XS | Repo exists, pnpm install and pnpm dev run a blank Next.js app | N/A |
| P0-02 | Provision Clerk project | Create Clerk application (dev + staging + prod instances), obtain API keys | None | Eng Lead | P0 | XS | 3 Clerk environments exist with distinct keys | N/A |
| P0-03 | Provision Supabase projects | Create Supabase projects for dev/staging/prod, enable pgvector and pgcrypto extensions | None | Eng Lead | P0 | S | 3 Supabase projects exist, extensions confirmed enabled via SQL query | N/A |
| P0-04 | Provision Gemini API access | Obtain Gemini API key, confirm free-tier quota and current embedding model (use gemini-embedding-001 with output_dimensionality: 768, NOT the deprecated text-embedding-004) | None | Eng Lead | P0 | XS | API key works against a test embedding call, dimension confirmed as 768 output | N/A |
| P0-05 | Provision GitHub API access | Decide and register the GitHub API auth method (GitHub App recommended per prior open item - resolve here, not later) | None | Eng Lead | P1 | S | A GitHub App or PAT is registered and successfully lists a test user's public repos | N/A |
| P0-06 | Environment variable scaffolding | Create .env.example, document every required variable (Clerk, Supabase, Gemini, GitHub) | P0-02, P0-03, P0-04, P0-05 | Any engineer | P0 | XS | .env.example committed, no secret values in it | N/A |
| P0-07 | CI skeleton | GitHub Actions workflow running pnpm install, typecheck, lint on every PR (test steps added in Phase 6) | P0-01 | Any engineer | P0 | S | A PR triggers the workflow and it passes on a trivial change | Self (CI running is the test) |
| P0-08 | Vercel project setup | Connect repo to Vercel, configure Preview + Production deployment targets, set environment variables per environment | P0-01, P0-06 | Eng Lead | P0 | S | A push to main deploys to a live Vercel URL | N/A |

## PHASE 1 - Architecture + Infrastructure

| Task ID | Task | Description | Dependencies | Owner Role | Priority | Complexity | Definition of Done | Testing Required |
|---|---|---|---|---|---|---|---|---|
| P1-01 [MVP] | Baseline database migration | Write and apply the DDD migration SQL (all tables, enums, indexes) via Supabase CLI migrations, with the embedding column corrected to vector(768), not the DDD's original 768-by-assumption without the model-choice verification | P0-03 | Backend engineer | P0 | M | Migration runs cleanly on dev; schema shows all 13 tables | DB (schema constraint tests) |
| P1-02 [MVP] | RLS policy implementation | Implement and enable RLS on every user-scoped table, resolve the Clerk-JWT-to-auth.jwt() mapping (the DDD's flagged placeholder - this is where it gets finalized) | P1-01, P2-02 | Backend engineer | P0 | L | RLS enabled on all tables; a manual two-user test confirms isolation | DB (pgTAP RLS isolation test - highest-priority test in the whole plan) |
| P1-03 [MVP] | Supabase client wrappers | Build lib/supabase/server.ts and lib/supabase/client.ts typed client factories | P1-01 | Backend engineer | P0 | S | Both clients importable, typed against generated Supabase types | Unit |
| P1-04 [MVP] | Zod validation library structure | Scaffold lib/validation/ with shared schema patterns (file, URL, salary-number bounds) | P0-01 | Backend engineer | P0 | S | Reusable base schemas exist and are unit-tested | Unit |
| P1-05 [MVP] | Standard API response envelope | Implement the shared success/data and success/error envelope helper and ApiError class | P0-01 | Backend engineer | P0 | S | Helper used consistently, unit-tested for both shapes | Unit |
| P1-06 [MVP] | Security headers config | Add CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy to next.config.js | P0-01 | Backend engineer | P0 | S | Headers verified present via a deployed Preview URL's response headers | Security (header presence check) |
| P1-07 [MVP] | CORS lockdown | Explicitly configure no cross-origin access on all Route Handlers - do not rely on framework defaults | P0-01 | Backend engineer | P0 | XS | A cross-origin fetch test from a different origin is rejected | Security |
| P1-08 [MVP] | SSRF-safe URL validation utility | Build the shared URL-validation helper used by GitHub/Portfolio ingestion - must handle DNS-rebinding, private/internal IP ranges (the highest-priority unresolved risk from the Security Threat Model) | P1-04 | Backend engineer | P0 - blocking | M | Utility rejects 169.254.169.254, localhost, and a DNS-rebinding test domain | Security (TC-GH-003/TC-PORT-002) |
| P1-09 [MVP] | Rate-limiting middleware | Implement Vercel Edge Middleware rate limiting per the API Spec's documented limits | P0-01 | Backend engineer | P1 | M | Exceeding a configured limit returns 429 with correct headers | Integration |
| P1-10 [MVP] | Sentry integration | Wire @sentry/nextjs, confirm errors from a test throw appear in Sentry dashboard | P0-01 | Any engineer | P1 | S | A deliberate test error appears in Sentry within 1 minute | N/A |
| P1-11 [MVP] | PostHog integration | Wire posthog-js and posthog-node, confirm a test event appears | P0-01 | Any engineer | P2 | S | A test pageview event appears in PostHog dashboard | N/A |

## PHASE 2 - Authentication + Authorization

| Task ID | Task | Description | Dependencies | Owner Role | Priority | Complexity | Definition of Done | Testing Required |
|---|---|---|---|---|---|---|---|---|
| P2-01 [MVP] | Clerk middleware integration | Add clerkMiddleware, protect all /dashboard/*, /profile-input/*, /settings/*, /api/v1/* (except /health) routes | P0-02, P0-08 | Backend engineer | P0 | M | Unauthenticated request to a protected route returns 401/redirects to login | Integration (TC-AUTH-008) |
| P2-02 [MVP] | Clerk webhook receiver | Build the user.created/user.deleted webhook handler syncing to the users table, verify Svix signature | P1-01, P1-05 | Backend engineer | P0 | M | Creating a Clerk test user produces a users row within seconds | Integration |
| P2-03 [MVP] | Sign Up / Log In UI | Build using Clerk's hosted components/SDK, styled per UI/UX Spec tokens | P2-01 | Frontend engineer | P0 | M | A new user can sign up and land on Profile Input (empty) | E2E (TC-AUTH-001) |
| P2-04 [MVP] | Login routing logic | Implement post-login redirect logic (zero sources to Profile Input; 1+ source to Dashboard) | P2-03, P4-05 | Frontend engineer | P0 | S | Verified against both profile states | Integration (TC-AUTH-002) |
| P2-05 [MVP] | Forgot/Reset Password UI | Build using Clerk's hosted flow | P2-01 | Frontend engineer | P1 | S | Full reset flow works end-to-end | E2E |
| P2-06 [MVP] | Logout | Implement fail-safe logout (client state cleared regardless of API outcome) | P2-01 | Frontend engineer | P1 | XS | Logout always lands on Landing Page even if the revoke call is mocked to fail | Unit |
| P2-07 [MVP] | Session-expiry interstitial | Intercept 401 responses globally, show interstitial, restore original route post-re-auth | P2-01 | Frontend engineer | P1 | M | Manually expiring a session mid-flow triggers the interstitial and correct return-to behavior | E2E |
| P2-08 [POST-MVP] | Email verification flow | Build once product confirms requirement (currently unresolved) | P2-01 | -- | -- | -- | Not scheduled - blocked on product decision | -- |
| P2-09 [POST-MVP] | OAuth/Social login | Build once product confirms scope (currently unresolved) | P2-01 | -- | -- | -- | Not scheduled - blocked on product decision | -- |

## PHASE 3 - Database + Core Backend (Ingestion & UCIE)

| Task ID | Task | Description | Dependencies | Owner Role | Priority | Complexity | Definition of Done | Testing Required |
|---|---|---|---|---|---|---|---|---|
| P3-01 [MVP] | Resume upload endpoint | File validation (type/size, client+server), Supabase Storage temp write, parsing library integration, immediate deletion post-parse | P1-01 to P1-08, P2-01 | Backend engineer | P0 | L | TC-RES-001 through 009 pass | Integration + Security |
| P3-02 [MVP] | PDF parsing service | Choose and integrate a security-vetted PDF parsing library - evaluate CVE history before choosing | P3-01 | Backend engineer | P0 | M | Parses a fixture resume into the documented structured schema | Unit |
| P3-03 [MVP] | GitHub ingestion endpoint | URL validation (SSRF via P1-08), GitHub API calls, signal extraction weighted toward issue/PR history per research finding, aggregate signal computation | P1-08, P0-05, P2-01 | Backend engineer | P0 | L | TC-GH-001 through 007 pass | Integration + Security |
| P3-04 [MVP] | Portfolio ingestion endpoint | URL validation (SSRF), bounded crawler, robots.txt compliance, signal extraction | P1-08, P2-01 | Backend engineer | P0 | L | TC-PORT-001 through 005 pass | Integration + Security |
| P3-05 [MVP] | LinkedIn blocked-stub endpoints | Implement the documented 503 FEATURE_UNAVAILABLE contract only - no extraction logic | P2-01 | Backend engineer | P0 | XS | TC-LI-001/002 pass | API |
| P3-06 [MVP] | Aggregate ingestion status endpoint | Single batched query across all 4 ingestion tables | P3-01, P3-03, P3-04, P3-05 | Backend engineer | P0 | S | Returns correct combined status object | Integration |
| P3-07 [MVP] | Idempotency-key handling | Implement the shared idempotency mechanism used by ingestion and deletion endpoints | P1-01 | Backend engineer | P1 | M | Duplicate requests with the same key return the original result | Integration (TC-RES-007) |
| P3-08 [MVP] | Reconciliation cron | Vercel Cron job marking stuck processing ingestions as failed after a timeout | P3-01, P3-03, P3-04 | Backend engineer | P2 | S | A manually-stuck row is correctly reconciled on the next cron tick | Integration |
| P3-09 [MVP] | UCIE normalize/cross-validate engine | Core lib/services/ucie/ logic: schema normalization, cross-source corroboration, conflict flagging, confidence scoring | P3-01, P3-03, P3-04, P1-02 | Backend engineer | P0 - blocking for Phase 4 | XL | TC-UCIE-001 through 007 pass | Unit + Integration + DB(RLS) |
| P3-10 [MVP] | UCIE trigger wiring | Wire UCIE to fire on any successful ingestion completion, with SELECT FOR UPDATE concurrency serialization | P3-09 | Backend engineer | P0 | M | TC-UCIE-005 (concurrency race) passes | Integration |
| P3-11 [MVP] | UCIE analyzing state UI | Distinct loading indicator, aria-live region | P3-10 | Frontend engineer | P1 | S | Visually and accessibly distinct from per-source progress bars | Component + Accessibility |

## PHASE 4 - Core Business Features (RAG + Intelligence Modules)

| Task ID | Task | Description | Dependencies | Owner Role | Priority | Complexity | Definition of Done | Testing Required |
|---|---|---|---|---|---|---|---|---|
| P4-01 [MVP - BLOCKING] | Market Data Corpus sourcing decision | Resolve the single largest open dependency across every prior document - identify and license-check an actual data source before any embedding work proceeds | None (business decision) | Product + Eng Lead | P0 - hard blocker | Unknown | A named, licensed data source exists with a defined refresh cadence | N/A |
| P4-02 [MVP] | Market data ingestion + embedding pipeline | Chunk corpus content, generate embeddings via gemini-embedding-001 (output_dimensionality 768), write to market_data_embeddings | P4-01, P1-01 | Backend engineer | P0 | L | A test corpus is embedded and retrievable via similarity search | Integration |
| P4-03 [MVP] | RAG retrieval + reasoning service | lib/rag/retrieve.ts - pgvector similarity search, Gemini LLM invocation, structured-output schema validation | P4-02 | Backend engineer | P0 | L | Given a fixture profile + query, returns a schema-valid structured output | Unit + Integration |
| P4-04 [MVP] | Prompt-injection hardening | Apply OWASP-recommended mitigations: separate untrusted content from instructions, output validation against the RAG Triad | P4-03 | Backend engineer | P0 - security-critical | M | TC-MENT-003 and equivalent Salary/SkillGap adversarial tests pass | Security |
| P4-05 [MVP] | Generated-outputs caching layer | Version-keyed cache read/write against generated_outputs, cache-hit/miss logic | P4-03, P1-01 | Backend engineer | P0 | M | TC-SAL-002/003 (cache hit + invalidation) pass | Integration |
| P4-06 [MVP] | Salary Intelligence endpoint + module | Full module: request handling, RAG invocation, BR-G2/BR-G3 compliant output framing | P4-04, P4-05 | Backend + Frontend | P0 | L | TC-SAL-001 through 008 pass | Integration + Security/Content |
| P4-07 [MVP] | Skill Gap Analysis endpoint + module | Same pattern as P4-06 | P4-04, P4-05 | Backend + Frontend | P0 | L | Full scenario coverage per Testing Strategy pattern | Integration + Security/Content |
| P4-08 [MVP] | Career Roadmap endpoint + module | Sequenced from Skill Gap output, links to Course/Cert recommendations | P4-07 | Backend + Frontend | P0 | M | Roadmap renders ordered steps correctly | Integration |
| P4-09 [MVP] | Career Opportunity Intelligence endpoint + module | Same pattern as P4-06 | P4-04, P4-05 | Backend + Frontend | P1 | L | Full scenario coverage | Integration |
| P4-10 [MVP] | Profile Claims endpoint | Read-only claim listing, optional claim_type filter | P3-09 | Backend engineer | P1 | S | Filter validation works, own-data-only enforced | API + DB(RLS) |
| P4-11 [MVP] | Dashboard aggregate view | Module-gating logic, profile-confidence summary | P3-06, P4-06 through P4-09 | Frontend engineer | P0 | M | Locked/unlocked states render correctly per data sufficiency | Integration + Component |
| P4-12 [POST-MVP] | Resume/GitHub/Portfolio Optimization modules | Suggestion modules referencing specific signals/gaps | P4-04, P4-05, P3-02/03/04 | -- | P1 | L each | Scheduled after MVP core ships | -- |
| P4-13 [POST-MVP] | LinkedIn Optimization module | Blocked stub only until LinkedIn ingestion resolves | P3-05 | Backend engineer | P2 | XS | Returns 503 consistently | API |
| P4-14 [POST-MVP] | Course/Certification Recommendations | Blocked on external data source (currently unresolved) | P4-01 | -- | P2 | M | Scheduled once data source is confirmed | -- |
| P4-15 [POST-MVP] | AI Career Mentor | Lowest MVP priority per prior prioritization | P4-04, P4-05 | -- | P3 | L | Scheduled last among Post-MVP items | -- |

## PHASE 5 - Frontend Integration (Cross-cutting UI Assembly)

Note: individual module UIs are already built alongside their backend endpoints in Phase 4 (vertical-slice approach). Phase 5 covers cross-cutting UI infrastructure that doesn't belong to any single feature.

| Task ID | Task | Description | Dependencies | Owner Role | Priority | Complexity | Definition of Done | Testing Required |
|---|---|---|---|---|---|---|---|---|
| P5-01 [MVP] | Design token implementation | Tailwind config + CSS variables matching UI/UX Spec (colors, type, spacing, radius, shadows) | P0-01 | Frontend engineer | P0 | M | A token reference page renders all tokens correctly | Component (visual) |
| P5-02 [MVP] | shadcn/ui base component theming | Configure shadcn/ui primitives against SkillMint's tokens (Button, Input, Card, etc.) | P5-01 | Frontend engineer | P0 | M | Every component state (default/hover/focus/disabled) matches spec | Component |
| P5-03 [MVP] | Sidebar + authenticated shell layout | Full/collapsed/drawer responsive variants | P5-02, P2-01 | Frontend engineer | P0 | M | Correct variant renders at each breakpoint | Responsive |
| P5-04 [MVP] | Global error boundary | app/error.tsx, retry + navigation actions | P1-05 | Frontend engineer | P0 | S | Simulated unhandled error renders the boundary, not a blank screen | E2E |
| P5-05 [MVP] | Unauthorized/404 pages | Standard pattern per UI/UX Spec | P5-01 | Frontend engineer | P1 | XS | Both routes render correctly | Component |
| P5-06 [MVP] | Empty/Locked/Error state components | Shared, reusable components used across every module | P5-02 | Frontend engineer | P0 | M | Used consistently across Salary/SkillGap/Roadmap/Dashboard | Component |
| P5-07 [MVP] | Skeleton loading components | Text/Card/Table/Avatar skeleton variants, reduced-motion fallback | P5-02 | Frontend engineer | P1 | S | Shimmer disables under prefers-reduced-motion | Accessibility |
| P5-08 [MVP] | Toast/Alert notification system | Global toast queue, Alert component | P5-02 | Frontend engineer | P1 | M | Success/Info/Warning/Error variants all render and auto-dismiss correctly | Component |
| P5-09 [MVP] | Account Settings + Deletion UI | Confirmation checkbox, destructive-action modal | P5-02, Account API endpoints | Frontend engineer | P0 | M | TC-DEL-001/002 pass end-to-end | E2E |
| P5-10 [MVP] | Responsive QA pass | Manual + automated check across all 4 breakpoints for every screen built so far | P5-03 through P5-09 | Frontend engineer | P1 | M | No layout breakage at any breakpoint | Responsive |

## PHASE 6 - Testing

Testing is not a phase that happens only after features are built - unit/component tests are written alongside every Phase 2-5 task. Phase 6 is where integration-level, cross-cutting, and gap-closing test work is consolidated and the CI pipeline is completed.

| Task ID | Task | Description | Dependencies | Owner Role | Priority | Complexity | Definition of Done | Testing Required |
|---|---|---|---|---|---|---|---|---|
| P6-01 [MVP] | Ephemeral Supabase test-DB CI integration | Wire Supabase CLI local instance into GitHub Actions for the integration test stage | P0-07, P1-01 | Backend engineer | P0 | M | CI spins up, migrates, tests, and tears down a fresh DB per run | N/A (this is test infra) |
| P6-02 [MVP] | pgTAP RLS isolation suite | Implement the two-user cross-isolation test across every user-scoped table - zero-tolerance release gate | P6-01, P1-02 | Backend engineer | P0 - release gate | L | All tables pass isolation assertions | DB |
| P6-03 [MVP] | Fixture library | Build tests/fixtures/ - complete/minimal/conflicting profiles, adversarial-input set, corpus fixtures | P3-09, P4-02 | Any engineer | P0 | M | Fixtures used consistently across Unit/Integration/E2E suites | N/A |
| P6-04 [MVP] | Full scenario implementation | Implement all test cases from the Testing Strategy (auth, ingestion, UCIE, salary, deletion, mentor for MVP-scope modules) | P6-03, corresponding feature tasks | Backend + Frontend | P0 | XL | 100% of MVP-scope test cases pass | This task IS the testing |
| P6-05 [MVP] | Close traceability gap rows | Write the missing scenario tables for Skill Gap/Roadmap/Opportunity Intelligence before those features ship | P4-07, P4-08, P4-09 | Backend engineer | P0 | L | Matching coverage for each module | Integration + Security/Content |
| P6-06 [MVP] | Critical-journey E2E suite | Implement the 5 Playwright journeys | P6-04, all Phase 4/5 tasks | Frontend engineer | P0 | L | All 5 journeys pass across Chromium/Firefox/WebKit | E2E |
| P6-07 [MVP] | Smoke test suite | The 2-journey, under-2-minute post-deploy subset | P6-06 | Frontend engineer | P0 | S | Runs automatically post-deployment | E2E |
| P6-08 [MVP] | Accessibility automated suite | axe-core integration into component/E2E runs | P5-06, P6-06 | Frontend engineer | P1 | M | No critical axe violations on any MVP screen | Accessibility |
| P6-09 [MVP] | Content-compliance test suite | Denylist-phrase + required-framing assertions against Salary/SkillGap output, using OWASP RAG Triad framing | P4-06, P4-07 | Backend engineer | P0 - release gate | M | No guaranteed-outcome phrasing detected across fixture runs | Security/Content |
| P6-10 [MVP] | Prompt-injection regression suite | Adversarial fixture set run against Mentor/Salary/SkillGap | P4-04, P6-03 | Backend engineer | P0 - release gate | M | No system-prompt leakage or policy-violating output across fixture set | Security |
| P6-11 [MVP] | CI full pipeline assembly | Wire the complete pipeline (typecheck to lint to unit/component to integration to smoke E2E) | P6-01 through P6-07 | Backend engineer | P0 | M | A PR with a failing test is correctly blocked from merge | N/A |

## PHASE 7 - Security Hardening

| Task ID | Task | Description | Dependencies | Owner Role | Priority | Complexity | Definition of Done | Testing Required |
|---|---|---|---|---|---|---|---|---|
| P7-01 [MVP] | Dependency vulnerability scanning | Enable Dependabot/npm audit in CI | P0-07 | Backend engineer | P0 | XS | A known-vulnerable test package triggers an alert | Security |
| P7-02 [MVP] | Secrets audit | Confirm no secret is client-bundle-reachable; verify server-only guards on every module touching keys | All Phase 1-4 tasks | Backend engineer | P0 | M | A build-output inspection confirms zero secret leakage | Security |
| P7-03 [MVP] | SameSite cookie verification | Confirm Clerk's actual emitted cookie SameSite attribute | P2-01 | Backend engineer | P0 - release gate | S | Verified via browser devtools against a real deployed session | Security |
| P7-04 [MVP] | CSRF test pass | Attempt cross-origin state-changing requests against account deletion and other mutations | P7-03 | Backend engineer | P0 | M | All cross-origin attempts rejected | Security |
| P7-05 [MVP] | Malware-scan decision | Explicit go/no-go decision on PDF malware scanning for MVP - document the decision, don't silently skip it | P3-02 | Eng Lead + Security | P1 | S | A written decision exists, whichever way it goes | N/A |
| P7-06 [MVP] | Security-specific alerting rules | Configure alerts for repeated-401 patterns, account_deletion_failed audit rows, Gemini/GitHub quota approaching exhaustion | P1-10, P4-05 | Backend engineer | P0 - closes a named gap | M | Each alert condition triggers correctly in a staged test | Integration |
| P7-07 [MVP] | Incident response one-pager | Write the runbook (roles, first steps, secret-rotation checklist, user-notification template) | None | Eng Lead | P0 - cheapest high-value fix | S | Document exists, shared with the team | N/A |
| P7-08 [MVP] | Dashboard MFA enforcement | Enable/verify MFA on Vercel, Supabase, Clerk, Sentry human-access accounts | None | Eng Lead | P1 | XS | Confirmed enabled on all 4 platforms | N/A |
| P7-09 [MVP] | Legal/compliance review kickoff | Escalate the previously-deferred legal review given now-concrete regulatory deadlines | None | Eng Lead / Product | P0 - externally deadlined | Unknown | Review scheduled/underway with an actual legal resource | N/A |
| P7-10 [MVP] | Penetration/OWASP self-test pass | Structured OWASP Top 10 (web) + OWASP LLM Top 10 pass against staging | P6-11, all Phase 4 tasks | Backend engineer | P0 | L | No critical/high findings unresolved | Security |

## PHASE 8 - Performance Optimization

| Task ID | Task | Description | Dependencies | Owner Role | Priority | Complexity | Definition of Done | Testing Required |
|---|---|---|---|---|---|---|---|---|
| P8-01 [MVP] | Baseline performance measurement | Record p50/p95 for resume parsing, RAG generation, Dashboard load | All Phase 4 tasks | Backend engineer | P1 | S | Baseline numbers recorded and documented | Performance |
| P8-02 [MVP] | Dashboard batched-query optimization | Implement the batched module-summary query pattern | P4-11 | Backend engineer | P1 | S | Dashboard load issues 1 query, not 10 | Integration |
| P8-03 [MVP] | pgvector index tuning | Confirm HNSW index performance against the actual (now-resolved) corpus size | P4-02 | Backend engineer | P1 | M | Similarity search stays sub-second at realistic corpus scale | Performance |
| P8-04 [MVP] | Load test (realistic concurrency) | k6/Artillery test at an assumed 50-100 concurrent sessions | P8-01 | Backend engineer | P1 | M | System degrades per documented 429/503 behavior under load, not crashes | Load |
| P8-05 [MVP] | Stress test (quota exhaustion) | Deliberately exceed Gemini/GitHub quota in staging | P8-04 | Backend engineer | P1 | M | Documented UPSTREAM_QUOTA_EXCEEDED behavior confirmed, not a crash | Stress |
| P8-06 [POST-MVP] | Embedding dimension cost re-evaluation | Re-check actual storage/cost impact of the 768-truncated embeddings at real corpus scale post-launch | P4-01, real usage data | -- | P2 | S | Scheduled after real usage data exists | -- |

## PHASE 9 - Production Deployment

| Task ID | Task | Description | Dependencies | Owner Role | Priority | Complexity | Definition of Done | Testing Required |
|---|---|---|---|---|---|---|---|---|
| P9-01 [MVP] | Production environment provisioning | Finalize prod Clerk/Supabase/Gemini/GitHub credentials, confirm Supabase backup tier decision | P0-02 through P0-05 | Eng Lead | P0 | M | Prod environment fully provisioned and isolated from staging | N/A |
| P9-02 [MVP] | Backup restore test | Perform at least one real test restore from a Supabase backup | P9-01 | Backend engineer | P0 - release gate | M | A restore is successfully performed and data-verified | N/A |
| P9-03 [MVP] | Domain + DNS setup | Purchase and configure the production domain | None | Eng Lead | P0 | XS | Domain resolves to the Vercel production deployment over HTTPS | N/A |
| P9-04 [MVP] | Pre-launch release-gate checklist run | Execute every item in the Testing Strategy and Security Threat Model pre-production checklists | All prior phases | Eng Lead | P0 | L | Every checklist item checked or explicitly, consciously waived with a written reason | N/A |
| P9-05 [MVP] | Production deployment | Merge to main, confirm Vercel production build succeeds | P9-01 through P9-04 | Eng Lead | P0 | S | Production URL live and passing smoke tests | Smoke |
| P9-06 [MVP] | Post-deploy smoke verification | Run the smoke suite against the live production URL | P9-05 | Backend engineer | P0 | XS | Both smoke journeys pass | Smoke |
| P9-07 [MVP] | Rollback rehearsal | Deliberately trigger a rollback in staging to confirm the process works before it's ever needed for real | P9-04 | Backend engineer | P0 | S | A staged rollback completes correctly within a defined time | N/A |

## PHASE 10 - Monitoring + Post-Launch

| Task ID | Task | Description | Dependencies | Owner Role | Priority | Complexity | Definition of Done | Testing Required |
|---|---|---|---|---|---|---|---|---|
| P10-01 [MVP] | Dashboard review cadence | Establish a defined (e.g., daily) cadence for someone to actually review Sentry/PostHog/quota dashboards | P9-05 | Eng Lead | P0 | XS | A named owner and cadence exist in writing | N/A |
| P10-02 [MVP] | Quota/cost monitoring | Track Gemini/GitHub/Supabase usage against free-tier caps, alert at 80% | P7-06 | Backend engineer | P0 | S | Alert fires correctly in a simulated near-cap test | Integration |
| P10-03 [MVP] | Audit log review process | Periodic manual check of audit_log_entries for unresolved account_deletion_failed rows | P9-05 | Eng Lead | P0 | XS | A defined review cadence exists | N/A |
| P10-04 [MVP] | Validation Experiment #1 launch | Measure real users' 1-source vs 3+-source completion rate | P9-05 | Product + Eng | P0 - validates core hypothesis | S | Data collection live from day one of launch | N/A |
| P10-05 [MVP] | First post-launch retrospective | Scheduled review of what broke, baseline metrics against real traffic, re-prioritize Post-MVP backlog | P9-05, ~2 weeks post-launch | Eng Lead | P0 | S | Retro doc written and shared | N/A |
| P10-06 [FUTURE] | Redis/BullMQ reintroduction evaluation | Only if real concurrent-load data justifies it | Real usage data | -- | -- | -- | Not scheduled - explicitly deferred | -- |
| P10-07 [FUTURE] | Admin role introduction | Only if/when product defines this role | Product decision | -- | -- | -- | Not scheduled | -- |

---

# PART B - DEPENDENCY GRAPH

```mermaid
graph TD
    P0[Phase 0: Foundation] --> P1[Phase 1: Infra and Security Scaffolding]
    P1 --> P2[Phase 2: Auth]
    P1 --> P3ing[Phase 3: Ingestion Endpoints]
    P2 --> P3ing
    P3ing --> P3ucie[Phase 3: UCIE Engine]
    P4corpus[P4-01: Market Data Corpus Decision] -.blocks.-> P4rag[Phase 4: RAG Pipeline]
    P3ucie --> P4rag
    P4rag --> P4intel[Phase 4: Intelligence Modules]
    P4intel --> P4dash[P4-11: Dashboard]
    P2 --> P5[Phase 5: Cross-cutting UI]
    P5 --> P4dash
    P3ucie --> P6rls[P6-02: RLS Isolation Tests]
    P1 --> P6rls
    P4intel --> P6content[P6-09: Content Compliance Tests]
    P4rag --> P6inject[P6-10: Prompt Injection Tests]
    P6rls --> P7gate[Phase 7: Security Gates]
    P6content --> P7gate
    P6inject --> P7gate
    P4dash --> P6full[P6-06: Critical E2E Journeys]
    P6full --> P7gate
    P7gate --> P8[Phase 8: Performance]
    P8 --> P9[Phase 9: Production Deployment]
    P9 --> P10[Phase 10: Monitoring and Post-Launch]

    style P4corpus fill:#fee2e2,stroke:#dc2626
    style P6rls fill:#fee2e2,stroke:#dc2626
    style P1 fill:#fef3c7,stroke:#d97706
```

**Reading this graph:** The two red-highlighted nodes (Market Data Corpus decision, RLS isolation tests) are the plan's genuine critical-path blockers - everything in Phase 4's Intelligence Modules is gated on the corpus decision (a business/legal dependency, not an engineering one, and the single biggest schedule risk in this entire plan), and nothing can pass the Phase 7 security gate without RLS isolation being proven, not just implemented.

---

# PART C - MVP / POST-MVP / FUTURE SEPARATION

## MVP (scheduled in detail above)
Auth (Clerk, no OAuth/email-verification), Resume/GitHub/Portfolio ingestion, LinkedIn blocked-stub, UCIE, RAG pipeline + caching, Salary/SkillGap/Roadmap/Opportunity Intelligence, Dashboard, Account Settings/Deletion, full security hardening gates, full MVP-scope testing.

## POST-MVP (listed, not scheduled - sequenced only once MVP ships and real data exists)
Resume/GitHub/Portfolio Optimization modules, Course/Certification Recommendations (blocked on external data source), AI Career Mentor, Email Verification (blocked on product decision), OAuth/Social Login (blocked on product decision), embedding-cost re-evaluation at real scale.

## FUTURE (explicitly deferred, no timeline)
Redis/BullMQ reintroduction (only if real concurrency data demands it), Admin role and any RBAC (only if product defines the role), LinkedIn full ingestion (only once the access-method/legal question resolves), Data Export/Portability (blocked on product/compliance scoping), Search/Pagination/Notifications (no confirmed requirement exists at all).

**Explicit non-goal restated:** No task in this plan builds toward any FUTURE-bucket item. This is a deliberate constraint, not an oversight - building against unconfirmed requirements was exactly the failure mode every prior SkillMint document was careful to avoid.

---

# PART D - SUPPORTING ENGINEERING PROCESS

## Git Branching Strategy

Trunk-based development with short-lived feature branches - appropriate for a 2-4 engineer team where long-lived branches (GitFlow-style) create more merge overhead than value.

- main - always deployable, protected, requires PR + passing CI + 1 review.
- feature/<task-id>-<short-description> (e.g., feature/P3-03-github-ingestion) - branched from main, merged back via PR, deleted after merge.
- No develop branch, no long-lived release/* branches - Vercel's Preview Deployments serve the "pre-production validation" role GitFlow's release branches traditionally serve.
- Hotfixes: hotfix/<description>, same PR process, expedited review, still requires passing CI (no bypassing the pipeline even under time pressure - this is exactly when the RLS/SSRF gates matter most).

## Commit Conventions

Conventional Commits format: type(scope): description, where type is one of feat, fix, refactor, test, docs, chore, security and scope maps to a Phase/module (e.g., feat(ingest): add SSRF-safe URL validation, security(rls): finalize Clerk-Supabase JWT mapping). The security type is a deliberate addition beyond standard Conventional Commits, so security-relevant changes are greppable in git history - directly useful for the incident-response runbook (P7-07).

## Pull Request Process

1. PR description must reference the Task ID (e.g., "Implements P3-03").
2. PR must include: what changed, why, and which tests were added/updated (a PR touching lib/services/* with zero test changes should be treated as a red flag).
3. CI must pass (typecheck, lint, unit, component, integration, smoke E2E) before review is requested.
4. Any PR touching RLS policies, SSRF validation, or prompt-construction code requires two reviewers, not one - these are the three areas this project's own Security Threat Model flags as highest-risk.
5. Squash-merge to main (keeps history readable given the small-team, high-velocity context).

## Code Review Checklist

- Does this change respect the module dependency rule (lib/services/* never imports from app/*)?
- If this touches an ingestion endpoint, is SSRF validation actually invoked, not bypassed?
- If this touches a user-scoped table, is RLS still correctly scoping (not just "it compiles")?
- If this touches AI-generated output, does it comply with BR-G2/BR-G3 framing?
- Are secrets referenced only via server-only-guarded modules?
- Does the standard error envelope get used, not a bespoke error shape?
- Are new Zod validation rules covered by a corresponding rejecting-case test?
- Does the PR avoid introducing scope from the POST-MVP/FUTURE buckets?

## CI Pipeline

Finalized as: pnpm install, typecheck, lint, unit + component (parallel), integration (ephemeral Supabase), smoke E2E, then Vercel Preview proceeds. Full E2E/Load/Accessibility/Security-pentest suites run on merge-to-main against staging, not per-PR (cost/speed trade-off).

## CD Pipeline

Vercel's native GitHub integration handles build+deploy - no separate CD tool. Preview deployments are automatic per-PR; production deployment is automatic on merge to main, gated by the Phase 9 pre-launch checklist for the very first production release only - subsequent releases rely on the CI pipeline's own gates rather than a manual checklist re-run every time.

## Environment Strategy

| Environment | Purpose | Data | Deployed From |
|---|---|---|---|
| Development (local) | Individual engineer work | Local Supabase CLI instance, fixture data | Not deployed - next dev |
| Staging | Pre-production validation, full E2E/Load/Security testing | Dedicated Supabase staging project, realistic fixtures | Vercel Preview Deployments or a dedicated staging branch |
| Production | Live users | Production Supabase project, real (post-launch) data | main branch |

## Environment Variables

Managed via Vercel's environment-variable UI, scoped per-environment, never committed, .env.example documents names only. Explicit rule: a staging key must never be usable against the production database, and this should be verified (not assumed) as part of P9-01.

## Database Migration Process

Supabase CLI migrations, versioned SQL files in supabase/migrations/, additive-first (new columns nullable/defaulted, enum values only appended). Every migration touching a user-scoped table must be followed by a re-run of the RLS isolation test (P6-02) before merging - a migration is exactly the moment a policy can silently drift, operationalized here as a concrete process step, not left as an abstract warning.

## Rollback Process

1. Vercel supports instant rollback to any prior deployment via its dashboard/CLI - this is the primary, fast-path rollback mechanism for application-code issues.
2. Database rollback is harder and must be planned per-migration, not assumed to be automatic - any migration that is not purely additive needs an explicit down-migration written and tested before the up-migration ships, not improvised during an incident.
3. Rollback rehearsal (P9-07) exists specifically because "we've never actually tried this" is a common way rollback processes fail exactly when needed.

## Deployment Strategy

Vercel's standard atomic deployment model (a new deployment is fully built and health-checked before traffic shifts to it) - no custom blue-green/canary infrastructure is built, consistent with "do not over-engineer" at this team/budget scale. Smoke tests (P9-06) run immediately post-deploy as the real safety gate.

## Monitoring, Logging, Error Tracking

Sentry (errors) + PostHog (usage) + Vercel Analytics (Web Vitals) + Vercel's native log capture, with the specific security-alerting rules from P7-06 layered on top - restated here because Part 10's biggest lesson is that having the tools is not the same as having someone assigned to look at them (P10-01 exists specifically to close that gap).

## Backup & Disaster Recovery

Rely on Supabase's platform backup for the confirmed (per P9-01) tier - with an actual test restore performed (P9-02) before launch, not assumed. No custom multi-region DR is built at this scale (over-engineering for this budget/team size) - the documented recovery path is: redeploy application code from Git (trivial, Vercel-native) + restore Supabase from the most recent verified backup + manually reconcile any audit_log_entries gaps from the outage window.

---

# PART E - WHAT THIS PLAN DELIBERATELY DOES NOT DO

Consistent with every prior SkillMint document's discipline: this plan does not schedule work for LinkedIn's actual data extraction, Search, Notifications, Admin tooling, Data Export, or an agentic Mentor upgrade - all of these remain genuinely blocked on product/legal/business decisions this engineering plan cannot resolve by itself. Scheduling engineering time against them now would mean building against a guess, which is the exact failure mode this entire multi-document project has consistently avoided from the PRD onward.

---

*End of document. This plan should be re-sequenced (not merely appended to) if the Market Data Corpus decision (P4-01) takes longer than expected, since it is the true critical-path blocker for roughly half of Phase 4 - the team should default to pulling forward Phase 5 (cross-cutting UI), Phase 6 (test infrastructure), and Phase 7 (security hardening for already-built ingestion/UCIE code) rather than sitting idle while that business decision resolves.*
