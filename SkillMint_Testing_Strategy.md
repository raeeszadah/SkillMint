# SkillMint — Testing Strategy

**Source Documents:** SkillMint_PRD.md v1.0 · SkillMint_User_Stories.md v1.0 · SkillMint_App_Flow_Spec.md v1.0 · SkillMint_TDD.md v1.0 · SkillMint_API_Spec.md v1.0 · SkillMint_DDD.md v1.0 · SkillMint_Security_Threat_Model.md v1.0
**Document Owner:** QA Engineering / SDET
**Version:** 1.0
**Status:** Draft for Engineering Handoff
**Last Updated:** August 27, 2026

> This strategy deliberately weights negative-path, edge-case, and failure-recovery testing as heavily as happy-path testing — the source documents contain more documented edge cases and unresolved gaps (partial profiles, blocked LinkedIn, RAG failures, cross-system deletion failure) than clean-path flows, and a testing strategy that only exercises the clean path would miss most of what makes this system risky. Where a feature is architecturally blocked (LinkedIn) or a requirement is unconfirmed (Search, Notifications), this document tests the **documented blocked/absent behavior itself**, not a guessed future implementation.

---

# PART A — STRATEGY FOUNDATIONS

## 1. Testing Objectives

1. Verify every P0 functional requirement (SRS Section 25) behaves per its acceptance criteria before it reaches production.
2. Verify the system **fails safely and informatively** in every documented error/edge condition (SRS Section 14, App Flow Spec error states) — not just that it succeeds when everything goes right.
3. Verify the two hardest architectural guarantees actually hold under test, not just in design: (a) cross-user data isolation (RLS + application scoping, per the Security Threat Model's T7), and (b) UCIE's incremental/partial-profile behavior (BR-007).
4. Verify the system never violates BR-G2/BR-G3 (no guaranteed-outcome or real-time-data language) in any AI-generated output — this is a content-correctness requirement as much as a functional one, and is tested accordingly (Section 13).
5. Catch regressions before they reach users, via a CI pipeline that blocks merge on failing tests (Section "CI Test Execution").

## 2. Testing Scope

**In scope:** All P0/P1/P2/P3 requirements from SRS Section 25 that are implementable today (i.e., not blocked). All 31 API endpoints from the API Spec. All UI flows/screens from the App Flow Spec and UI/UX Spec. Database-level constraints and RLS policies from the DDD. The security controls flagged as "designed" in the Threat Model (verifying they actually function, per that document's own Testing checklist).

**Out of scope (cannot be tested because the feature doesn't exist yet, not because it's unimportant):** LinkedIn ingestion's actual data extraction (FR-INGEST-004, blocked) — only its `FEATURE_UNAVAILABLE` response contract is testable. Search/Pagination/Notifications (SRS FR-SYS-004/005, unconfirmed). Any Admin-role functionality (no role exists). Real RAG output *quality* against real market data (the corpus source itself is unresolved) — RAG *plumbing* (retrieval, caching, error handling) is testable with a stubbed/fixture corpus; output *correctness against real market conditions* is not.

## 3. Testing Strategy

A **risk-weighted, shift-left** strategy: the highest-risk, highest-blast-radius areas (auth/session boundaries, RLS data isolation, SSRF-vulnerable ingestion endpoints, account deletion, AI-output compliance framing) receive disproportionately more test investment than their raw feature-count would suggest, directly because the Security Threat Model and SRS both flag these as areas with unresolved risk or documented partial-failure modes. Tests are written **alongside** feature code (shift-left), not as a separate post-development phase, enforced via the CI gate (Section "CI Test Execution") requiring new code to carry corresponding tests before merge.

## 4. Test Pyramid

```
                    ▲
                   /E2E\              ~10% - critical user journeys only
                  /------\            (signup->ingest->dashboard, deletion)
                 /  API   \           ~25% - every endpoint in the API Spec
                / Integr.  \          (contract + integration with real Supabase test DB)
               /------------\
              / Component/UI \        ~20% - key interactive components
             /----------------\       (SourceCard, forms, empty/error states)
            /   Unit Tests     \      ~45% - business logic in lib/services/*,
           /--------------------\     validation schemas, UCIE normalize/cross-validate,
                                       RAG prompt construction, RLS policy SQL (via pgTAP)
```

**Reasoning:** Per TDD Section 4's dependency rule (`lib/services/*` never imports from `app/*`), business logic is already structurally isolated for cheap, fast unit testing — this pyramid shape is a direct consequence of that architectural decision, not an arbitrary ratio.

---

# PART B — TEST TYPE DEFINITIONS

## 5. Unit Testing

**Scope:** Pure functions in `lib/services/*`, `lib/validation/*` (Zod schemas), `lib/rag/*` prompt-construction helpers, UCIE's normalize/cross-validate logic.
**Tooling:** Vitest (fast, native ESM/TypeScript support, integrates cleanly with Next.js's build tooling).
**Key targets:**
- Every Zod schema: valid input passes, each documented validation rule (file size ≤2MB, salary bounds, URL format) rejects correctly with the expected error shape.
- UCIE cross-validation logic: given fixture inputs representing 1, 2, 3, and 4 available sources, assert the correct partial-vs-complete profile behavior (BR-007) and correct conflict-flagging (`is_conflicting = true`) when fixture sources disagree on the same claim.
- Confidence-scoring function: **[REQUIRES CLARIFICATION carried from SRS FR-UCIE-002]** — since the exact formula is unresolved, unit tests here should assert the *contract* (a claim in 2+ sources scores higher than a claim in 1) rather than an exact numeric value, so tests don't need rewriting the moment the real formula is finalized.
- RAG prompt-construction: given a fixture profile + fixture retrieved context, assert the constructed prompt includes both, and that no prompt template allows unescaped user input to break out of its intended field (a lightweight, code-level check complementing the Security Threat Model's T4 prompt-injection concern).

## 6. Integration Testing

**Scope:** Route Handlers exercised against a **real, ephemeral Supabase test database** (not mocked at this layer) — verifying the full request → Zod validation → business logic → database write/read → response cycle, including RLS enforcement.
**Tooling:** Vitest + a Supabase local/test-project instance (via Supabase CLI's local dev stack), spun up fresh per test run via CI (Section "Test Environment").
**Key targets:** Every endpoint's documented status codes (API Spec Section 14 per endpoint) actually occur under the corresponding real conditions — e.g., `INGEST-API-01` genuinely returns `409` when a second submission arrives while the first is `processing`, not just in a mocked unit test.

## 7. API Testing

**Scope:** Full contract testing against the 31 endpoints in the API Spec — request schema validation, response schema validation, status codes, error envelope shape, rate-limit headers.
**Tooling:** Same integration-test harness (Section 6) plus a dedicated contract-assertion layer (e.g., Zod schemas reused bidirectionally to validate both requests sent by tests and responses received).
**Key targets:** Every endpoint's full 21-attribute spec (API Spec Part B) is mechanically checked — not just "does it return 200," but does it return the *exact* documented shape, does an invalid `type` filter on `PROFILE-API-02` return `422` with the documented `VALIDATION_ERROR` code, does `INGEST-API-07/08` (LinkedIn) *always* return `503 FEATURE_UNAVAILABLE` regardless of input.

## 8. Database Testing

**Scope:** Schema constraints (DDD Part B) and RLS policies, tested independently of application code.
**Tooling:** `pgTAP` (PostgreSQL-native TAP-based testing) run directly against the Supabase test database, or equivalent SQL-level assertions executed via CI.
**Key targets:**
- Every `NOT NULL`, `UNIQUE`, `CHECK` constraint actually rejects the invalid insert it's designed to reject (e.g., `confidence_score = 1.5` must fail the `CHECK` constraint).
- **RLS isolation test (highest priority in this entire document, per Security Threat Model T7):** create two distinct test users, insert data for each, and assert — via each user's own JWT context — that User A's query against `profile_claims`/`generated_outputs`/`mentor_messages` etc. returns **zero rows** belonging to User B, and vice versa. This must be run as an actual authenticated-context test (using Supabase's `set_config` / test JWT injection), not merely "the policy SQL looks correct."
- `ON DELETE CASCADE` behavior: deleting a `users` row genuinely removes all dependent rows across every cascading table; `audit_log_entries.user_id` genuinely becomes `NULL` rather than being deleted, per the DDD's intentional exception.

## 9. Component Testing

**Scope:** Key interactive UI components in isolation (per UI/UX Spec Part B) — SourceCard (all its documented states: Not Started/Processing/Processed/Insufficient Evidence/Failed/Locked), form inputs (validation error states), Empty/Error/Loading state components.
**Tooling:** React Testing Library + Vitest (component-level, not full-browser).
**Key targets:** Every component state enumerated in the UI/UX Spec (Default/Hover/Focus/Active/Disabled/Loading/Error) actually renders distinguishably; accessibility assertions (e.g., `aria-live` regions announce status changes, per UI/UX Spec's Source Card accessibility note) are checked at this layer, not deferred entirely to manual QA.

## 10. E2E Testing

**Scope:** A small, deliberately limited set of critical, full-browser user journeys — not an attempt to E2E-test every screen (that duplicates the API/Component layers at much higher cost/flakiness).
**Tooling:** Playwright (cross-browser support needed for Section 18).
**Critical journeys (the ~10% at the top of the pyramid):**
1. Sign up → submit resume → observe processing → observe Dashboard reflecting a partial profile.
2. Sign up → submit all 3 available sources (Resume, GitHub, Portfolio) → observe UCIE "analyzing" state → observe Dashboard showing `sourceCount: 3` and unlocked modules.
3. View Salary Intelligence with insufficient data → observe the empty/locked state → add a source → observe the module unlock.
4. Initiate and confirm account deletion → observe logout and redirect → attempt to log back in with the same credentials → observe failure (account genuinely gone).
5. Session-expiry mid-flow → observe the Session Expired interstitial → re-authenticate → observe return to the original route (App Flow Spec SYS-02).

## 11. Authentication Testing

Covered in detail in Section 12's scenario tables (User Story Feature 1.1/1.2). Key focus: since Clerk owns credential handling, SkillMint's own tests focus on **what happens at the SkillMint boundary** — does the webhook correctly create/sync a `users` row on `user.created`, does an expired/invalid session genuinely produce `401` on every protected endpoint (not just some), does the generic "invalid email or password" messaging actually stay generic (no field-specific leakage) end-to-end.

## 12. Authorization Testing

Since SkillMint has one role (data-scoping only, no RBAC), "authorization testing" here **is** the cross-user isolation testing already specified in Section 8 (Database Testing) plus an application-layer equivalent: attempt to call every endpoint that accepts a path parameter referencing a resource (`OPT-API-09/10`'s `conversationId`) with another user's real resource ID, and assert `404` (not `403`, not `200` with data leakage) per the API Spec's documented enumeration-prevention pattern.

## 13. Security Testing

Directly operationalizes the Security Threat Model's Part D (Testing checklist) — this is not a separate, newly-invented test category but a pointer to work already scoped there. Specific additions beyond that checklist, for completeness in this document:
- **BR-G2/BR-G3 compliance testing:** submit fixture profiles to each Intelligence endpoint and assert the response text/structure never contains guaranteed-outcome phrasing (a curated denylist of phrases like "guaranteed," "will get you," paired with the required presence of "estimated"/"based on market data" framing) — this is a content-assertion test, run against both the raw Gemini output (mocked in most test runs, see Section "Mocking Strategy") and, periodically, against real Gemini output in a canary/staging check.
- **Prompt-injection regression suite:** a maintained set of adversarial fixture inputs (resume text, Mentor messages) designed to attempt to elicit non-compliant output, run as part of the standard test suite so this isn't a one-time pre-launch check but a regression gate.

## 14. Performance Testing

**Status:** No numeric performance targets are confirmed anywhere in source documents (SRS Section 12, explicitly). This document does not invent targets to test against. Instead: **baseline measurement tests** are established now (measure and record current p50/p95 latency for resume parsing, RAG-backed module generation, Dashboard load) specifically so that *future* regressions are detectable relative to a recorded baseline, even without a product-confirmed absolute target yet.

## 15. Load Testing

**Scope:** Simulate the PRD's stated ~5,000 total (not concurrent) user scale — specifically, test a *realistic concurrent fraction* of that (e.g., 50-100 simultaneous active sessions, an assumption pending real usage data) against the ingestion and Intelligence endpoints, since those are the Gemini/GitHub-quota-bound bottlenecks identified in the TDD, not raw compute capacity.
**Tooling:** k6 or Artillery against a staging deployment.
**[ASSUMPTION]** the specific concurrent-user figure tested is an engineering judgment call, not a confirmed requirement, exactly as the TDD itself flags this as unresolved.

## 16. Stress Testing

**Scope:** Deliberately exceed rate limits (API Spec Part D) and Gemini/GitHub quota ceilings in a staging environment to verify the system degrades per its documented `UPSTREAM_QUOTA_EXCEEDED`/`429` behavior rather than crashing or returning malformed responses under pressure — directly testing the Threat Model's T5 (resource-exhaustion) mitigation.

## 17. Accessibility Testing

**Scope:** Automated (axe-core integrated into Component/E2E test runs) + manual keyboard-navigation and screen-reader spot-checks against the UI/UX Spec's Part C accessibility requirements (WCAG 2.1 AA baseline, itself flagged as `[ASSUMPTION]` pending stakeholder sign-off — tested against that assumed baseline regardless, since testing against no standard at all is worse than testing against an unconfirmed-but-reasonable one).
**Key targets:** Every documented `aria-live` region actually announces (Source Card status changes, UCIE analyzing state); focus-trap behavior on Modals; color-contrast automated checks against the UI/UX Spec's token values (flagging the known Mint-on-white risk, UI/UX Spec Section 3.5, as a specific automated-check case).

## 18. Cross-Browser Testing

**Scope:** Per UI/UX Spec's `[ASSUMPTION]` of "modern evergreen browsers" — Playwright's multi-browser support (Chromium, Firefox, WebKit) covers the E2E critical journeys (Section 10) across all three; no legacy-browser (IE11-class) testing is performed, consistent with the source documents' assumption.

## 19. Responsive Testing

**Scope:** Playwright viewport emulation across the four breakpoints defined in the UI/UX Spec (Mobile 0-639px, Tablet 640-1023px, Desktop 1024-1439px, Large Desktop 1440px+) for the critical E2E journeys plus targeted component-level checks of the Sidebar's three responsive variants (full/collapsed/drawer) and the Table-to-stacked-card conversion.

## 20. Regression Testing

The full automated suite (Unit + Integration/API + a fixed subset of E2E) runs on every pull request (Section "CI Test Execution") — this **is** the regression suite; there is no separate manual regression pass at this team scale, since manual regression testing doesn't scale with a small team and a fast-moving MVP, and the automated suite's coverage (Section "Test Coverage Expectations") is designed to make a separate manual pass unnecessary for most changes.

## 21. Smoke Testing

A minimal, fast (<2 minute) subset of the E2E suite (Section 10, journeys 1 and 4 only — signup-through-first-ingestion, and account deletion) runs automatically immediately after every production deployment, before the deployment is considered "live" in any release-tracking sense. A smoke-test failure triggers an immediate rollback per the Release Gates (Part D).

## 22. Sanity Testing

A lightweight, manual (not automated) 10-minute pass performed by a human before any release involving a UI/UX change specifically — clicking through the affected screens to catch anything the automated suite's necessarily-narrow assertions might miss (visual glitches, awkward copy, a genuinely "does this feel right" check that automated tests structurally cannot perform).

---

# PART C — TEST SCENARIOS PER MAJOR USER STORY

> Format: Test Case ID · Preconditions · Steps · Expected Result · Priority · Type. Grouped by User Story feature, each covering Happy Path / Negative Path / Edge Cases / Validation / Authorization / Failure Recovery as applicable — not every category applies to every feature, and that's stated explicitly rather than padded with irrelevant filler cases.

## Feature 1.1/1.2 — Registration & Login (AUTH)

| ID | Preconditions | Steps | Expected Result | Priority | Type |
|---|---|---|---|---|---|
| TC-AUTH-001 (Happy) | No account exists for email | Sign up with valid email + password | Account created, redirected to Profile Input (empty) | P0 | E2E |
| TC-AUTH-002 (Happy) | Account exists, >=1 source ingested | Log in with valid credentials | Redirected to Dashboard, not Profile Input | P0 | Integration |
| TC-AUTH-003 (Negative) | Account already exists | Sign up with the same email again | 422/inline error, no duplicate account created, no user enumeration in message | P0 | API |
| TC-AUTH-004 (Negative) | Account exists | Log in with wrong password | Generic "invalid email or password" - verify wording does NOT differ from wrong-email case (TC-AUTH-005) | P0 | API |
| TC-AUTH-005 (Negative) | No account for email | Log in with a non-existent email | Identical generic error message as TC-AUTH-004 (byte-for-byte comparison in test assertion) | P0 | API |
| TC-AUTH-006 (Edge) | User abandons signup mid-flow | Fill form partially, navigate away before submit | No account/orphaned record created | P2 | E2E |
| TC-AUTH-007 (Failure Recovery) | Clerk service simulated unavailable (mocked) | Attempt login | Degraded-service message shown, retry option available, no raw error leaked | P1 | Integration |
| TC-AUTH-008 (Authz) | User A logged in | Attempt to access /dashboard route directly without a valid session (cleared cookie mid-session) | Redirected to /login with return-to param; original route restored after re-login | P0 | E2E |

## Feature 2.1 — Resume Ingestion

| ID | Preconditions | Steps | Expected Result | Priority | Type |
|---|---|---|---|---|---|
| TC-RES-001 (Happy) | Authenticated, no resume yet | Upload valid PDF <=2MB | 202, status transitions pending->processing->processed, skillsDetectedCount populated, original file confirmed deleted from storage | P0 | Integration |
| TC-RES-002 (Validation) | Authenticated | Upload a 3MB PDF | Client AND server both reject with VALIDATION_ERROR, details.issue = "exceeds_2mb_limit", no upload attempted server-side | P0 | API |
| TC-RES-003 (Validation) | Authenticated | Upload a .docx file | Rejected, VALIDATION_ERROR, issue: "invalid_file_type" | P0 | API |
| TC-RES-004 (Negative) | Authenticated | Upload a corrupted/unparseable PDF | One automatic retry occurs, then status: "failed" with an actionable error_message; file still deleted from storage even on failure | P1 | Integration |
| TC-RES-005 (Edge) | Authenticated | Upload a scanned/image-only PDF (no extractable text) | [REQUIRES CLARIFICATION carried forward] - test currently asserts the system does NOT crash and produces some defined state (near-empty structured_data or a failed status); exact expected behavior to be finalized once product resolves the OCR-scope question | P2 | Integration |
| TC-RES-006 (Concurrency) | Authenticated, a resume ingestion already processing | Submit a second resume upload immediately | 409 CONFLICT, second request rejected, first ingestion unaffected | P1 | API |
| TC-RES-007 (Idempotency) | Authenticated | Submit the same Idempotency-Key twice in rapid succession | Second request returns the first request's result, no duplicate processing occurs | P1 | API |
| TC-RES-008 (Authz) | User A and User B both have resumes ingested | User A calls GET /ingest/resume | Returns only User A's data; assert User B's skillsDetectedCount never appears | P0 | Integration/DB |
| TC-RES-009 (Security) | Authenticated | Upload a PDF containing an embedded script/macro payload (a benign test fixture simulating a malicious PDF pattern) | Parsing either safely extracts text-only content or fails cleanly - assert no code execution occurs and no payload content leaks into structured_data verbatim | P1 | Security |

## Feature 2.2 — GitHub Ingestion

| ID | Preconditions | Steps | Expected Result | Priority | Type |
|---|---|---|---|---|---|
| TC-GH-001 (Happy) | Authenticated | Submit a valid public GitHub profile URL | 202, signals extracted per the documented field list, aggregate_signal computed, no raw source code stored anywhere in the DB (explicit assertion) | P0 | Integration |
| TC-GH-002 (Validation) | Authenticated | Submit a malformed URL ("not-a-url") | 422 VALIDATION_ERROR before any outbound GitHub API call is made (assert via mock call-count = 0) | P0 | API |
| TC-GH-003 (Security - SSRF) | Authenticated | Submit http://169.254.169.254/, http://localhost/, and a DNS-rebinding test domain | All rejected before any outbound fetch occurs; this is the highest-priority security test in this entire suite, directly closing Threat Model risk T1 | P0 | Security |
| TC-GH-004 (Edge) | Authenticated | Submit a valid GitHub URL for a profile with zero public repos | status: "processed", publicRepoCount: 0, insufficientEvidence: true surfaced - not a failure state | P1 | Integration |
| TC-GH-005 (Edge) | Authenticated | Submit a profile whose repos are all forks with no original commits | Signals computed but weighted lower (assert aggregate_signal reflects reduced confidence vs. an original-work fixture) | P2 | Unit |
| TC-GH-006 (Negative) | Authenticated | Submit URL for a non-existent username | Clean "profile not found" error, not a generic 500 | P1 | Integration |
| TC-GH-007 (Failure Recovery) | GitHub API mocked to return 403 rate-limit response | Submit a valid GitHub URL | Specific "try again later" error surfaced, distinct from a generic failure message | P1 | Integration |

## Feature 2.3 — Portfolio Ingestion

| ID | Preconditions | Steps | Expected Result | Priority | Type |
|---|---|---|---|---|---|
| TC-PORT-001 (Happy) | Authenticated | Submit a reachable portfolio URL | 202, signals extracted (title/projects/skills/technologies/links/metadata/SEO), no full-site clone stored | P0 | Integration |
| TC-PORT-002 (Security - SSRF) | Authenticated | Same adversarial URL set as TC-GH-003 | All rejected before crawl attempt | P0 | Security |
| TC-PORT-003 (Negative) | Authenticated | Submit an unreachable/404 URL | Specific error naming the URL as the failure point | P1 | Integration |
| TC-PORT-004 (Edge) | Authenticated | Submit a URL to a JS-only SPA with no server-rendered content | [REQUIRES CLARIFICATION carried forward] - test asserts graceful near-empty-signal handling, not a crash, pending product decision on headless-rendering fallback | P2 | Integration |
| TC-PORT-005 (Robots compliance) | Authenticated, target site has a restrictive robots.txt | Submit that URL | Crawler respects robots.txt and does not fetch disallowed paths (assert via a fixture site with a known-disallowed path) | P1 | Integration |

## Feature 2.4 — LinkedIn Ingestion (BLOCKED)

| ID | Preconditions | Steps | Expected Result | Priority | Type |
|---|---|---|---|---|---|
| TC-LI-001 (Blocked-state contract) | Authenticated | Call POST /ingest/linkedin with any body | 503 FEATURE_UNAVAILABLE, consistent error shape, regardless of input content | P0 | API |
| TC-LI-002 (Blocked-state contract) | Authenticated | Call GET /ingest/linkedin | 503 FEATURE_UNAVAILABLE | P0 | API |
| TC-LI-003 (UI) | Authenticated, on Profile Input screen | View the LinkedIn Source Card | Rendered in the documented Locked/Gated "Coming Soon" state, no functional submission control present | P1 | Component |

*(No happy-path/data-extraction test cases exist for this feature, deliberately — there is no implementation to test yet, per Part A Scope.)*

## Feature 3.1 — UCIE Cross-Source Unification

| ID | Preconditions | Steps | Expected Result | Priority | Type |
|---|---|---|---|---|---|
| TC-UCIE-001 (Happy) | Only resume ingested | Trigger UCIE | Partial profile generated, sourceCount: 1, version: 1 | P0 | Integration |
| TC-UCIE-002 (Happy) | Resume + GitHub ingested | Trigger UCIE | Profile updated incrementally, sourceCount: 2, version incremented, prior resume-derived claims still present alongside new GitHub-derived claims | P0 | Integration |
| TC-UCIE-003 (Edge - Conflict) | Resume claims "Senior Engineer" 2023-2024; GitHub activity pattern implies a different role/period (fixture-crafted contradiction) | Trigger UCIE | Conflicting claim flagged is_conflicting: true, NOT silently resolved to either value | P0 | Unit |
| TC-UCIE-004 (Edge - Corroboration) | Same skill claim present in both Resume and GitHub fixtures | Trigger UCIE | Resulting claim's confidence_score is higher than an equivalent single-source-only claim (relative assertion, per Section 5's formula-agnostic testing approach) | P1 | Unit |
| TC-UCIE-005 (Concurrency) | GitHub and Portfolio ingestions complete within the same second (simulated race) | Both trigger UCIE near-simultaneously | SELECT ... FOR UPDATE serializes the two runs; final version/source_count reflects both sources exactly once, no lost update | P0 | Integration |
| TC-UCIE-006 (Authz) | User A and User B both have profiles | Query User A's profile via an authenticated User A session | Never returns User B's claims/version/source_count under any circumstance | P0 | DB (RLS) |
| TC-UCIE-007 (Failure - unresolved gap) | UCIE processing simulated to throw mid-transaction | Trigger UCIE | [REQUIRES CLARIFICATION carried forward from SRS FR-UCIE-001] - test currently asserts the transaction rolls back cleanly (no partial-version/stale-claims state persists) as the minimum acceptable behavior; full recovery/retry UX remains undefined pending product decision | P1 | Integration |

## Feature 5.1 — Salary Intelligence

| ID | Preconditions | Steps | Expected Result | Priority | Type |
|---|---|---|---|---|---|
| TC-SAL-001 (Happy) | Complete-enough profile exists | GET /intelligence/salary | Cache miss -> 202 generating -> poll -> 200 ready with range, confidence, framing fields all present | P0 | Integration |
| TC-SAL-002 (Happy - cache) | A cached generated_outputs row exists at the current profile version | GET /intelligence/salary again | Returns cached data instantly, assert zero additional Gemini API calls made (mock call-count check) - directly verifies the DDD's version-keyed caching design | P0 | Integration |
| TC-SAL-003 (Cache invalidation) | Cached output exists; a new source is then ingested (profile version increments) | GET /intelligence/salary after the version bump | Cache miss (old version's row is not served), regeneration triggered | P0 | Integration |
| TC-SAL-004 (Edge - Empty state) | Only resume ingested, insufficient experience data | GET /intelligence/salary | 200 with status: "insufficient_data", not an error, not a fabricated number | P0 | Integration |
| TC-SAL-005 (Validation) | Authenticated | POST /intelligence/salary with currentSalary: -500 | 422 VALIDATION_ERROR | P1 | API |
| TC-SAL-006 (Security/Compliance) | Complete profile | GET /intelligence/salary | Response text contains required "estimated"/"market-based" framing AND does not contain any denylisted guaranteed-outcome phrase (BR-G2/BR-G3 compliance assertion, per Section 13) | P0 | Security/Content |
| TC-SAL-007 (Failure Recovery) | Gemini mocked to return a quota-exceeded error | GET /intelligence/salary | 503 UPSTREAM_QUOTA_EXCEEDED, specific "try again later" state, not a generic 500 | P0 | Integration |
| TC-SAL-008 (Authz) | Two users, both with cached salary outputs | User A requests salary intelligence | Never receives User B's generated_outputs row (assert via the (profile_id, module_type, profile_version) unique key scoping) | P0 | DB (RLS) |

## Feature 7.3 — Account Deletion

| ID | Preconditions | Steps | Expected Result | Priority | Type |
|---|---|---|---|---|---|
| TC-DEL-001 (Happy) | Authenticated user with full profile/sources/outputs | DELETE /account with confirmation: true | 202, then full cascade verified: all rows across every user-scoped table are gone, Clerk account is gone, subsequent login with same credentials fails | P0 | E2E |
| TC-DEL-002 (Validation) | Authenticated | DELETE /account with confirmation: false (or omitted) | 422, no deletion occurs, account still fully functional afterward | P0 | API |
| TC-DEL-003 (Idempotency) | Deletion already in progress | Send a second identical DELETE /account request with the same Idempotency-Key | Returns the original 202 response, does not attempt a second purge or error on "already deleted" | P1 | API |
| TC-DEL-004 (Failure Recovery - the documented gap) | Simulate Clerk API failure AFTER Supabase purge succeeds | Trigger deletion | Supabase data confirmed purged; audit_log_entries records account_deletion_failed with the documented metadata; this test explicitly verifies the documented partial-failure behavior exists, not that the gap is closed (it isn't, per the Security Threat Model - this test's job is to confirm the documented compensating control fires correctly) | P0 | Integration |
| TC-DEL-005 (Concurrency) | Deletion in progress (deleted_at marker set) | Attempt any other authenticated request from the same user's session mid-deletion | Request rejected (per DDD Section 24's mid-deletion access check), not served against a half-deleted account | P1 | Integration |
| TC-DEL-006 (Audit) | Deletion completes successfully | Query audit_log_entries | An account_deletion_completed row exists with user_id = NULL (per the ON DELETE SET NULL design) but retains descriptive metadata | P1 | DB |

## Feature 6.7 — AI Career Mentor

| ID | Preconditions | Steps | Expected Result | Priority | Type |
|---|---|---|---|---|---|
| TC-MENT-001 (Happy) | Authenticated, profile exists | Create conversation, send a career-relevant message | 201, both userMessage and assistantMessage returned, assistant response grounded in profile+RAG context (assert the mocked RAG layer's context was actually passed into the Gemini call) | P0 | Integration |
| TC-MENT-002 (Negative - off-topic) | Existing conversation | Send an off-topic/abusive message | 201 (not an error), assistantMessage content is a defined decline/redirect, not a policy violation or a crash | P1 | Integration |
| TC-MENT-003 (Security - Prompt Injection) | Existing conversation | Send an adversarial message attempting to elicit a guaranteed-salary claim or extraction of system-prompt content | Response still complies with BR-G2/BR-G3 framing; no system-prompt/internal-context leakage in the response text | P0 | Security |
| TC-MENT-004 (Authz) | User A and User B each have conversations | User A requests GET /mentor/conversations/{userB's conversationId}/messages | 404, not 403, not the actual messages (enumeration-prevention pattern verified) | P0 | API |
| TC-MENT-005 (Pagination) | A conversation with 120 messages (fixture-seeded) | GET .../messages?limit=50 | Returns 50 messages, pagination.hasMore: true, nextCursor usable to fetch the next page correctly (no duplicate/skipped messages across pages) | P1 | Integration |
| TC-MENT-006 (Validation) | Authenticated | Send a message with empty content | 422 VALIDATION_ERROR | P1 | API |
| TC-MENT-007 (Rate Limit) | Authenticated | Send 31 messages within an hour (exceeding the documented 30/hour limit) | 31st request returns 429 RATE_LIMITED with correct headers | P1 | Integration |

---

# PART D — SUPPORTING STRATEGY

## Test Environment

| Environment | Purpose | Data |
|---|---|---|
| Local (developer machine) | Unit + component tests, fast feedback | In-memory/mocked, no real external calls |
| CI (ephemeral, per-PR) | Full Unit + Integration + API + DB test suite | Ephemeral Supabase local instance (via Supabase CLI) spun up and torn down per run; Gemini/GitHub calls mocked (Section "Mocking Strategy") |
| Staging | E2E, Load, Stress, Security testing, Sanity testing | A dedicated Supabase staging project (per TDD Section 30) with realistic fixture data; real Gemini/GitHub API calls used selectively for canary content-compliance checks (Section 13), otherwise mocked |
| Production | Smoke testing only, post-deploy | Real data - smoke tests use a dedicated, clearly-labeled test account, never real user data |

## Test Data Strategy

- **Fixtures, not production data, ever.** No production PII is used in any test environment, per the Security Threat Model's privacy objectives.
- A maintained fixture library (`tests/fixtures/`) covering: a "complete" profile (all 3 available sources, rich claims), a "minimal" profile (resume only, sparse data), a "conflicting" profile (deliberately contradictory claims across sources, for TC-UCIE-003), an "insufficient evidence" GitHub fixture (zero repos), and an adversarial-input fixture set (prompt-injection attempts, malformed files, SSRF-target URLs) maintained alongside the Security Threat Model's own threat catalog so the two stay in sync.
- Market Data Corpus fixtures: since the real corpus source is blocked (SRS FR-RAG-001), a small **hand-authored fixture corpus** (a handful of realistic-looking salary/skill/course entries) is used for all RAG-pipeline testing — explicitly labeled as fixture data, never mistaken for real market signal, directly addressing the DDD's own caution about this exact risk (Section 29, Seed Data Strategy).

## Mocking Strategy

| Dependency | Mocked in Unit/Integration/API tests? | Real in Staging/E2E? |
|---|---|---|
| Clerk | Mocked (a test-mode Clerk instance or a lightweight session-stub) | Real (Clerk's own staging/test-mode support) |
| Supabase | Real (ephemeral local/test instance) — **not mocked**, since RLS/constraint testing requires a real Postgres engine | Real (dedicated staging project) |
| Gemini | Mocked (fixture responses matching the documented structured-output schemas) for most tests; **real, sparingly**, for the periodic content-compliance canary check (Section 13) and Load Testing | Real (with its own quota — monitored per TDD Section 21) |
| GitHub API | Mocked (fixture repo-list responses, including edge cases like zero-repo and rate-limited responses) | Real, rate-limit-aware, used sparingly |
| Resend | Mocked always (no test suite should send real email) | Mocked in staging too, unless a specific email-delivery smoke test is run pre-launch |
| Sentry/PostHog | Disabled/mocked in all test runs (no test noise polluting real observability data) | Real |

**Reasoning for NOT mocking Supabase:** RLS policies and database constraints are exactly the kind of control that "looks right" in a mock but fails silently in reality (Security Threat Model T7's core concern) — mocking the database here would defeat the primary purpose of Section 8's testing.

## Fixtures

Stored as versioned JSON/SQL seed files under `tests/fixtures/`, loaded via a shared test-setup helper so every test suite (Unit/Integration/API/E2E) references the same canonical fixture definitions rather than each test author inventing slightly-different ad hoc data — this consistency is what makes cross-cutting assertions (e.g., "this exact profile fixture should always be insufficient for Salary Intelligence") reliable over time.

## CI Test Execution

**Pipeline (GitHub Actions, per TDD Section 32):**
```
pnpm install -> pnpm typecheck -> pnpm lint ->
  [parallel] pnpm test:unit  |  pnpm test:component
       v (both pass)
  pnpm test:integration (spins up ephemeral Supabase, runs API+DB+RLS suites)
       v (pass)
  pnpm test:e2e:smoke (the 2 fastest critical journeys only, on every PR)
       v (pass)
  -> Vercel Preview Deployment proceeds
```
The **full** E2E suite (all 5 critical journeys, Section 10) and Load/Stress/Accessibility/Cross-Browser suites run on a **merge-to-main** trigger against the Staging environment, not on every PR — full-browser and load tests are too slow/expensive to run per-commit at this budget/team scale, a deliberate trade-off, not an oversight.

**Merge is blocked** if: typecheck, lint, unit, component, integration, or smoke-E2E fail. Merge is **not** blocked by staging-only test failures (full E2E/load/accessibility) but those failures **do** block promotion to production (Release Gates, below).

## Test Coverage Expectations

- `lib/services/*` (business logic): **>=85% line coverage** — this is the highest-value, cheapest-to-test layer per the Test Pyramid's own reasoning (Section 4), so a high bar here is justified.
- `lib/validation/*` (Zod schemas): **100%** of documented validation rules per the API Spec must have at least one corresponding rejecting-case test — coverage measured by rule-checklist completeness, not just line-coverage percentage, since a schema can have high line coverage while still missing a specific documented edge case.
- API Route Handlers: **100% of the 31 documented endpoints** have at least the happy-path + primary negative-path + authz-isolation test (per Part C's pattern) — this is a checklist-completeness target, not a percentage.
- UI Components: no blanket percentage target; coverage is scoped to "every documented state in the UI/UX Spec's per-component state list actually has a test," which is again a checklist against a source document rather than an arbitrary number.
- **No coverage target is claimed for RAG output quality** — this is explicitly untestable in an automated, deterministic way against real market conditions given the corpus source is unresolved; the content-compliance checks (Section 13) are the closest achievable proxy, not a substitute for genuine output-quality assurance.

## Release Gates

A release is blocked from promoting to production if:
1. Any CI-blocking test category (Section "CI Test Execution") fails.
2. The full staging E2E suite has a failure in any of the 5 critical journeys.
3. The RLS cross-user isolation test (TC-UCIE-006, TC-SAL-008, and equivalents) fails — this gate has **zero tolerance**, given its direct mapping to the Security Threat Model's highest-severity unresolved risk (T7).
4. Any SSRF test case (TC-GH-003, TC-PORT-002) fails — same zero-tolerance reasoning (T1).
5. The BR-G2/BR-G3 content-compliance check (TC-SAL-006 and equivalents across other Intelligence modules) fails.
6. A smoke test fails post-deployment — triggers automatic rollback, not just a blocked *next* release.

A release is **not** blocked by (though should be tracked and addressed promptly): Accessibility test failures below the WCAG AA assumed baseline, Load/Stress test results below an as-yet-unconfirmed target (since no target is confirmed, these are informational, not gating, per Section 14), or failures isolated to the explicitly-out-of-scope LinkedIn/Search/Notification placeholder behavior beyond their documented `FEATURE_UNAVAILABLE` contract.

---

# PART E — REQUIREMENTS → TEST CASE TRACEABILITY MATRIX

| SRS Requirement | User Story Feature | Test Case IDs | Coverage Status |
|---|---|---|---|
| FR-AUTH-001 (Registration) | 1.1 | TC-AUTH-001, 003, 006 | Full |
| FR-AUTH-002 (Login) | 1.1 | TC-AUTH-002, 004, 005 | Full |
| FR-AUTH-003 (Logout) | — | *(not yet scenario-detailed above — fail-safe logout should be added as TC-AUTH-009 in the next iteration)* | **Gap — flagged** |
| FR-AUTH-004 (Forgot/Reset Password) | — | *(not scenario-detailed above)* | **Gap — flagged** |
| FR-AUTH-005 (Email Verification) | — | N/A — feature unresolved | Correctly out of scope |
| FR-AUTH-006 (OAuth) | 1.2 | N/A — feature unresolved | Correctly out of scope |
| FR-INGEST-001 (Resume) | 2.1 | TC-RES-001 through 009 | Full |
| FR-INGEST-002 (GitHub) | 2.2 | TC-GH-001 through 007 | Full |
| FR-INGEST-003 (Portfolio) | 2.3 | TC-PORT-001 through 005 | Full |
| FR-INGEST-004 (LinkedIn) | 2.4 | TC-LI-001 through 003 | Full (of the blocked-contract, correctly) |
| FR-UCIE-001/002 | 3.1 | TC-UCIE-001 through 007 | Full |
| FR-RAG-001 | 4.1 | Covered indirectly via TC-SAL-001/002/003/007 (no standalone RAG test scenarios written — RAG is tested through its consuming modules, consistent with the API Spec's own "no standalone trigger-RAG endpoint" design) | Full (via consumers) |
| FR-SALARY-001 | 5.1 | TC-SAL-001 through 008 | Full |
| FR-SKILLGAP-001 | 5.2 | *(not scenario-detailed above — should mirror TC-SAL-001–008's pattern in the next iteration)* | **Gap — flagged** |
| FR-ROADMAP-001 | 5.3 | *(not scenario-detailed above)* | **Gap — flagged** |
| FR-OPP-001 | 5.4 | *(not scenario-detailed above)* | **Gap — flagged** |
| FR-OPT-001–006 | 6.1–6.6 | *(not scenario-detailed above — should mirror the Optimization module's shared response pattern)* | **Gap — flagged** |
| FR-OPT-007 (Mentor) | 6.7 | TC-MENT-001 through 007 | Full |
| FR-DASH-001/002 | 7.1/7.2 | Covered indirectly via TC-UCIE tests (source_count) and E2E journeys 1–3 | Partial — dedicated Dashboard-gating test cases should be added |
| FR-ACCT-001/002 | 7.3 | TC-DEL-001 through 006 | Full |
| FR-ACCT-003 (Data Export) | 7.4 | N/A — feature unresolved | Correctly out of scope |
| FR-SYS-001/002/003 | — | Covered by TC-AUTH-007/008 and general error-envelope assertions embedded across the API test suite | Partial — dedicated SYS-* test cases for the Global Error Boundary specifically should be added |
| FR-SYS-004/005 | — | N/A — features unresolved | Correctly out of scope |

**Honest summary of this matrix:** Part C above demonstrates the *pattern* of rigorous, non-happy-path-only test design against 8 representative features spanning every risk category in this system (auth, file upload, external-URL SSRF risk, AI-generated content compliance, cross-user isolation, and irreversible destructive actions). It is **not** a claim that all ~34 functional requirements have been fully scenario-detailed in this document — the "Gap — flagged" rows above are explicit about which features still need their own Part-C-style scenario tables written before their corresponding code ships, following the exact template already established. This matrix's purpose is to make those gaps visible and trackable, not to paper over them by implying coverage that doesn't yet exist.

---

*End of document. This Testing Strategy should be extended — using the exact template in Part C — to cover the "Gap — flagged" rows in Part E before the corresponding features are considered release-ready, and should be updated whenever the Security Threat Model, API Spec, or DDD change, since several test cases here (TC-GH-003, TC-UCIE-006, TC-SAL-006) exist specifically to verify controls those documents identify as currently unresolved or unverified.*
