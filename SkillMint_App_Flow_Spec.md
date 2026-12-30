# SkillMint — App Flow & User Flow Specification

**Source Documents:** SkillMint_PRD.md v1.0 · SkillMint_User_Stories.md v1.0
**Document Owner:** UX Architecture & Engineering
**Version:** 1.0
**Status:** Draft for Engineering Handoff
**Last Updated:** August 27, 2026

> This document maps behavior, navigation, and state transitions only — no visual UI design. Every flow is derived strictly from the PRD and User Stories documents. Where those source documents leave a requirement undefined, this document marks it **[REQUIRES CLARIFICATION]** rather than inventing behavior. Flows involving features already flagged as blocked in the User Stories doc (LinkedIn access method, RAG market-data source, Social Login scope) are marked accordingly and are **not implementation-ready** until resolved.

---

## How to Read This Document

Each flow uses FLOW-ID format `[EPIC]-[NUM]`, matching the Epics from SkillMint_User_Stories.md:
- **AUTH** — Epic 1 (Authentication & Onboarding)
- **PROF** — Epic 2 (Career Profile Input)
- **UCIE** — Epic 3 (Unified Career Intelligence Engine)
- **RAG** — Epic 4 (Market Intelligence)
- **INTEL** — Epic 5 (Career Intelligence Modules)
- **OPT** — Epic 6 (Optimization & Recommendation Modules)
- **DASH** — Epic 7 (Dashboard & Cross-Cutting UX)
- **SYS** — Cross-cutting system flows (session, errors, navigation)

---

# PART A — SCREEN INVENTORY

| Screen ID | Screen Name | Auth Required | Purpose |
|---|---|---|---|
| SCR-01 | Landing Page | No | Marketing entry point; Sign Up / Log In CTAs |
| SCR-02 | Sign Up | No | Account creation (Clerk) |
| SCR-03 | Log In | No | Authentication (Clerk) |
| SCR-04 | Forgot Password | No | Password reset request (Clerk) |
| SCR-05 | Reset Password | No (token-gated) | Set new password via reset link |
| SCR-06 | Email Verification Pending | No (session-gated) | **[REQUIRES CLARIFICATION]** — shown only if email verification is mandatory (unconfirmed in PRD) |
| SCR-07 | Career Profile Input (Empty State) | Yes | First-time / zero-source entry point for uploading sources |
| SCR-08 | Career Profile Input (Populated) | Yes | Shows status of each of the 4 sources; add/replace actions |
| SCR-09 | Resume Upload Modal/Panel | Yes | PDF upload UI, validation, progress |
| SCR-10 | GitHub Link Submission Panel | Yes | URL input, validation, progress |
| SCR-11 | Portfolio Link Submission Panel | Yes | URL input, validation, progress |
| SCR-12 | LinkedIn Link Submission Panel | Yes | URL input, validation, progress — **blocked feature**, see PROF-04 |
| SCR-13 | UCIE Analyzing State (Full-Screen/Panel) | Yes | Distinct "analyzing" state during UCIE/RAG processing |
| SCR-14 | Dashboard | Yes | Central hub; module cards driven by Unified Career Profile |
| SCR-15 | Salary Intelligence Module | Yes | Salary range, gap, confidence |
| SCR-16 | Skill Gap Analysis Module | Yes | Ranked gap list |
| SCR-17 | Career Roadmap Module | Yes | Sequenced roadmap |
| SCR-18 | Career Opportunity Intelligence Module | Yes | Role/company suggestions |
| SCR-19 | Resume Optimization Module | Yes | Resume-specific suggestions |
| SCR-20 | GitHub Optimization Module | Yes | GitHub-specific suggestions |
| SCR-21 | Portfolio Optimization Module | Yes | Portfolio-specific suggestions |
| SCR-22 | LinkedIn Optimization Module | Yes | LinkedIn-specific suggestions — depends on blocked PROF-04 |
| SCR-23 | Course Recommendations Module | Yes | Gap-mapped course list |
| SCR-24 | Certification Recommendations Module | Yes | Gap-mapped certification list |
| SCR-25 | AI Career Mentor (Chat) | Yes | Conversational interface |
| SCR-26 | Account Settings | Yes | Profile/account management entry point |
| SCR-27 | Account Deletion Confirmation | Yes | Destructive-action confirmation |
| SCR-28 | Session Expired Interstitial | Yes (triggers on expiry) | Shown when session token expires mid-use |
| SCR-29 | Unauthorized / 403 | N/A | Shown on role/permission mismatch |
| SCR-30 | Global Error Boundary | N/A | Catch-all for unhandled failures |
| SCR-31 | Not Found / 404 | N/A | Invalid/nonexistent route |

**[REQUIRES CLARIFICATION]** No screens for Admin/internal role exist because PRD Section 19 leaves this role undefined. No notification center/inbox screen exists because PRD Section 29 leaves notification requirements undefined beyond "Resend is in the stack."

---

# PART B — NAVIGATION MAP

```
SCR-01 (Landing)
 ├── SCR-02 (Sign Up) ──► SCR-06 (Email Verification, if required) ──► SCR-07 (Profile Input, empty)
 ├── SCR-03 (Log In) ──► SCR-14 (Dashboard) [if sources exist] OR SCR-07 [if zero sources]
 └── SCR-04 (Forgot Password) ──► SCR-05 (Reset Password) ──► SCR-03 (Log In)

SCR-07 / SCR-08 (Profile Input)
 ├── SCR-09 (Resume Upload) ──► back to SCR-08 (updated status)
 ├── SCR-10 (GitHub Panel) ──► back to SCR-08
 ├── SCR-11 (Portfolio Panel) ──► back to SCR-08
 ├── SCR-12 (LinkedIn Panel) ──► back to SCR-08  [BLOCKED — see PROF-04]
 └── (any successful source ingestion) ──► SCR-13 (Analyzing) ──► SCR-14 (Dashboard)

SCR-14 (Dashboard) — central hub, all module screens reachable from here and back
 ├── SCR-15 Salary Intelligence
 ├── SCR-16 Skill Gap Analysis
 ├── SCR-17 Career Roadmap ──► deep-links into SCR-23/SCR-24 items
 ├── SCR-18 Career Opportunity Intelligence
 ├── SCR-19 Resume Optimization
 ├── SCR-20 GitHub Optimization
 ├── SCR-21 Portfolio Optimization
 ├── SCR-22 LinkedIn Optimization [BLOCKED]
 ├── SCR-23 Course Recommendations
 ├── SCR-24 Certification Recommendations
 ├── SCR-25 AI Career Mentor
 ├── SCR-26 Account Settings ──► SCR-27 (Account Deletion)
 └── SCR-08 (Profile Input, to add more sources)

Global (reachable from any authenticated screen):
 SCR-28 (Session Expired) ──► SCR-03 (Log In) ──► return to originating screen
 SCR-29 (Unauthorized) ──► SCR-14 or SCR-01 depending on auth state
 SCR-30 (Global Error) ──► retry-in-place or SCR-14
 SCR-31 (404) ──► SCR-14 or SCR-01 depending on auth state
```

---

# PART C — ROUTE MAP

| Route | Screen | Auth Guard | Notes |
|---|---|---|---|
| `/` | SCR-01 Landing | Public | Redirects to `/dashboard` if already authenticated **[ASSUMPTION — standard pattern, not explicitly specified in PRD]** |
| `/signup` | SCR-02 | Public-only | Redirects to `/dashboard` if authenticated |
| `/login` | SCR-03 | Public-only | Redirects to `/dashboard` if authenticated |
| `/forgot-password` | SCR-04 | Public-only | — |
| `/reset-password?token=...` | SCR-05 | Token-gated | Invalid/expired token → error state, link back to `/forgot-password` |
| `/verify-email` | SCR-06 | Session-gated | **[REQUIRES CLARIFICATION]** whether this route exists at all |
| `/profile-input` | SCR-07 / SCR-08 | Auth required | Default post-signup landing route |
| `/profile-input/resume` | SCR-09 | Auth required | Modal/panel — may not need own route depending on implementation |
| `/profile-input/github` | SCR-10 | Auth required | — |
| `/profile-input/portfolio` | SCR-11 | Auth required | — |
| `/profile-input/linkedin` | SCR-12 | Auth required | **BLOCKED** — see PROF-04 |
| `/dashboard` | SCR-14 | Auth required | Default post-login landing route if ≥1 source exists |
| `/dashboard/salary` | SCR-15 | Auth required | Locked/empty state if insufficient profile data |
| `/dashboard/skill-gap` | SCR-16 | Auth required | — |
| `/dashboard/roadmap` | SCR-17 | Auth required | — |
| `/dashboard/opportunities` | SCR-18 | Auth required | — |
| `/dashboard/optimize/resume` | SCR-19 | Auth required | — |
| `/dashboard/optimize/github` | SCR-20 | Auth required | — |
| `/dashboard/optimize/portfolio` | SCR-21 | Auth required | — |
| `/dashboard/optimize/linkedin` | SCR-22 | Auth required | **BLOCKED** — see PROF-04 |
| `/dashboard/courses` | SCR-23 | Auth required | — |
| `/dashboard/certifications` | SCR-24 | Auth required | — |
| `/dashboard/mentor` | SCR-25 | Auth required | P3 — post-MVP per PRD priority |
| `/settings` | SCR-26 | Auth required | — |
| `/settings/delete-account` | SCR-27 | Auth required | — |
| `*` (unmatched) | SCR-31 404 | N/A | — |

---

# PART D — ROLE-BASED NAVIGATION MAP

The PRD (Section 19) defines only **one confirmed role: End User (Candidate)**. All routes above apply to this role.

| Role | Status | Navigation Scope |
|---|---|---|
| End User (Candidate) | Confirmed (PRD Sec 19) | Full route map above, own data only (PRD Sec 20 — CRUD on own profile, read-only on generated outputs) |
| Admin/Internal | **[REQUIRES CLARIFICATION]** — PRD explicitly flags this as undefined but "almost certainly required" | No routes defined; no navigation map possible until role/permissions are specified |

Because only one role exists in confirmed scope, there is no role-based route branching to implement at MVP beyond the public/authenticated split already captured in Part C.

---

# PART E — DEEP-LINK BEHAVIOR

| Deep-Link Scenario | Behavior |
|---|---|
| Unauthenticated user opens a deep link to any `/dashboard/*` or `/profile-input/*` route | Redirect to `/login`, preserve intended destination, redirect back to it post-login (standard "return-to" pattern) **[ASSUMPTION — not explicitly specified in PRD, but required for coherent auth behavior]** |
| Authenticated user opens a deep link to a module route with insufficient profile data (e.g., `/dashboard/salary` with no profile) | Render SCR-15 in its defined Empty/Locked state (per PRD Sec 31), not a redirect |
| Authenticated user opens `/dashboard/optimize/linkedin` or `/profile-input/linkedin` | Render with a "feature unavailable" state reflecting the blocked status of Feature 2.4 (see PROF-04 below) — **[REQUIRES CLARIFICATION]** whether this route should be hidden entirely from navigation until the LinkedIn access-method decision is resolved, or shown as disabled |
| Reset-password link opened with expired/invalid token | Render SCR-05 in error state with link back to `/forgot-password`; do not authenticate |
| Any user opens an unmatched route | Render SCR-31 (404) |

---

# PART F — AUTHENTICATION REDIRECT RULES

| Condition | Redirect Target |
|---|---|
| Unauthenticated + accessing public route | Render as normal |
| Unauthenticated + accessing auth-required route | → `/login`, with return-to param |
| Authenticated + accessing `/`, `/signup`, `/login` | → `/dashboard` (or `/profile-input` if zero sources — see AUTH-02 Main Flow) |
| Authenticated, session token expired mid-session | → SCR-28 Session Expired interstitial → `/login` → return to prior route on success |
| Authenticated, account deleted mid-session (e.g., another tab completed deletion) | → `/login` with an account-no-longer-exists message **[ASSUMPTION — edge case not covered in PRD]** |
| Any role-mismatch (future admin routes accessed by End User) | → SCR-29 Unauthorized (403) |

---

# PART G — GLOBAL ERROR HANDLING FLOW

**FLOW-ID:** SYS-01
**Purpose:** Provide a consistent fallback behavior for unhandled/unexpected failures across all flows.
**Actor:** Any user (authenticated or not)
**Preconditions:** An unhandled exception, network failure, or unexpected API response occurs outside a flow's specifically defined error states.

**Main Flow:**
1. Client detects an unhandled error (uncaught exception, malformed API response, or unexpected HTTP status).
2. Global error boundary intercepts before a blank/broken screen renders.
3. SCR-30 renders: a generic "something went wrong" state with a retry action and a path back to SCR-14 (Dashboard) or SCR-01 (Landing) depending on auth state.
4. Error is logged to Sentry (per PRD Section 34 dependency table) with context (route, user ID if authenticated, timestamp).

**Alternative Flow:** If the error is a known, flow-specific error (e.g., file too large, URL unreachable), the flow's own Error State (defined per-flow below) takes precedence over this global handler — SYS-01 is the catch-all, not the first line of defense.

**Failure Flow:** If Sentry logging itself fails, the user-facing error state still renders (logging failure must never block user-facing recovery).

**Screens:** SCR-30
**API Calls:** Error telemetry to Sentry (fire-and-forget, non-blocking)
**Navigation:** Retry (re-attempt last action) or navigate to Dashboard/Landing
**Expected Result:** User is never left on a blank screen or unrecoverable state; every unhandled error has a path back to a known-good screen.

---

# PART H — DETAILED FLOWS

## AUTH-01 — First-Time User Registration

**Purpose:** Create a new account and route the user into the product for the first time.
**Actor:** Unauthenticated prospective user
**Preconditions:** User has a valid, unused email address; not currently authenticated.

**Main Flow:**
1. Entry: SCR-01 Landing → user selects "Sign Up."
2. Screen: SCR-02.
3. Action: user enters email + password.
4. Validation: client-side format checks (email format, Clerk password policy); server-side (Clerk) validates uniqueness.
5. System Response: Clerk creates account, issues session token.
6. API Interaction: Clerk signup endpoint → session token returned to client.
7. Loading State: form submit button shows in-progress state; inputs disabled during submission.
8. Success State: redirect to SCR-06 (if email verification required — **[REQUIRES CLARIFICATION]**) or directly to SCR-07 (Profile Input, empty state).
9. Navigation/Redirect: → `/profile-input`.
10. Exit Point: user lands on SCR-07 with zero sources.

**Alternative Flow:** User already has a partially-started session (e.g., re-opens signup tab after starting elsewhere) — **[REQUIRES CLARIFICATION]**, no defined behavior in PRD.

**Failure Flow:**
- Duplicate email → Error State: inline message on SCR-02, no account created, no redirect.
- Clerk service unavailable → Error State: service-degraded message (SYS-01 pattern), retry action available; Retry Behavior: user-initiated retry only, no auto-retry defined.
- Weak password rejected by Clerk policy → inline validation error, no submission attempt made.

**Unauthorized State:** N/A (public flow).
**Empty State:** N/A (form-based flow).

**Screens:** SCR-01, SCR-02, (SCR-06 conditionally), SCR-07
**API Calls:** Clerk signup
**Navigation:** Landing → Sign Up → Profile Input
**Expected Result:** New account exists in Clerk; user is authenticated and positioned to begin source ingestion.

---

## AUTH-02 — Returning User Login

**Purpose:** Authenticate an existing user and route them to the correct post-login destination based on their profile state.
**Actor:** Registered user, currently unauthenticated
**Preconditions:** Account exists; user is not currently authenticated.

**Main Flow:**
1. Entry: SCR-01 or direct `/login` deep link → SCR-03.
2. Action: user enters email + password.
3. Validation: client-side format check; server-side (Clerk) credential check.
4. System Response: Clerk authenticates, issues session.
5. API Interaction: Clerk login endpoint.
6. Loading State: submit button in-progress; inputs disabled.
7. Success State: system checks Unified Career Profile state —
   - If zero sources ingested → redirect to SCR-07 (Profile Input, empty).
   - If ≥1 source ingested → redirect to SCR-14 (Dashboard).
8. Navigation/Redirect: return-to param honored if present (deep-link scenario, Part E).

**Alternative Flow:** User arrived via a deep link with a return-to param (e.g., tried to open `/dashboard/salary` while logged out) → post-login redirect goes to that original route instead of the default.

**Failure Flow:**
- Invalid credentials → generic "invalid email or password" error (🔒 — does not reveal which field is wrong, per User Stories AC2).
- Account does not exist → same generic error (no user enumeration).
- Clerk service unavailable → SYS-01 pattern.

**Retry Behavior:** User-initiated retry after correcting credentials; no lockout policy defined — **[REQUIRES CLARIFICATION]** whether Clerk's default brute-force protections are sufficient or additional app-level rate limiting is required.

**Screens:** SCR-01/direct route, SCR-03, SCR-07 or SCR-14
**API Calls:** Clerk login
**Navigation:** Log In → Dashboard (or Profile Input)
**Expected Result:** User is authenticated and lands on the correct screen for their current profile state.

---

## AUTH-03 — Logout

**Purpose:** End the user's session securely.
**Actor:** Authenticated user
**Preconditions:** User is authenticated, on any screen.

**Main Flow:**
1. Entry: user selects "Log Out" (available globally, e.g., from SCR-26 Account Settings or a persistent nav element).
2. Action: logout triggered.
3. System Response: Clerk session invalidated client- and server-side.
4. API Interaction: Clerk logout/session-revoke.
5. Success State: redirect to SCR-01 Landing.
6. Navigation/Redirect: → `/`.

**Failure Flow:** Logout API call fails → client-side session is cleared regardless (fail-safe logout) — **[ASSUMPTION]**, standard security practice not explicitly detailed in PRD.

**Screens:** Any authenticated screen → SCR-01
**API Calls:** Clerk logout
**Expected Result:** No further authenticated requests succeed until re-login.

---

## AUTH-04 — Forgot Password

**Purpose:** Allow a user to regain account access without support intervention.
**Actor:** Unauthenticated user who knows their account email
**Preconditions:** Account exists for the provided email (though system should not confirm/deny this explicitly, per standard security practice — **[ASSUMPTION]**).

**Main Flow:**
1. Entry: SCR-03 → "Forgot Password?" link → SCR-04.
2. Action: user submits email.
3. Validation: email format only (client-side); no existence confirmation shown to user.
4. System Response: Clerk sends reset email if account exists (generic "if this email exists, a reset link has been sent" message regardless of actual existence — 🔒 prevents user enumeration).
5. API Interaction: Clerk password-reset-request endpoint.
6. Success State: SCR-04 shows confirmation message; no redirect (user checks email).
7. User opens emailed link → SCR-05 (`/reset-password?token=...`).
8. Action: user sets new password.
9. Validation: password policy (Clerk); token validity check.
10. System Response: password updated, token invalidated.
11. Success State: redirect to SCR-03 with a "password updated, please log in" message.

**Failure Flow:**
- Expired/invalid token on SCR-05 → error state, link back to SCR-04 to request a new one.
- Password doesn't meet policy → inline validation error, no submission.

**Screens:** SCR-03, SCR-04, SCR-05
**API Calls:** Clerk password-reset-request, Clerk password-reset-confirm
**Expected Result:** User can set a new password and log in with it; old password is invalidated.

---

## AUTH-05 — Email Verification

**Status:** **[REQUIRES CLARIFICATION — BLOCKING for this flow's implementation]**
**Purpose:** Confirm ownership of the email used at signup, if required.
**Actor:** Newly registered user
**Preconditions:** Unknown — PRD does not state whether email verification is mandatory before a user can proceed to Profile Input.

This flow cannot be specified further until product confirms: (a) whether verification is required at all, (b) whether it blocks access to `/profile-input` or is merely a soft prompt, and (c) the resend/expiry behavior for verification links. Placeholder screen SCR-06 exists in the Screen Inventory pending this decision.

---

## AUTH-06 — OAuth / Social Login

**Status:** **[REQUIRES CLARIFICATION — BLOCKING for this flow's implementation]**
**Purpose:** Allow signup/login via Google or GitHub OAuth.
**Actor:** Prospective/existing user

Per User Stories Feature 1.2, this is explicitly unscoped in the PRD ("in/out of MVP" undecided). No main/alternative/failure flow can be defined until product confirms inclusion, provider(s), and whether GitHub OAuth login would additionally satisfy Feature 2.2's GitHub API authentication needs (a potential synergy worth flagging to product, not yet confirmed).

---

## PROF-01 — Resume Upload

**Purpose:** Ingest resume PDF and produce structured profile data.
**Actor:** Authenticated user
**Preconditions:** User is on SCR-07/SCR-08.

**Main Flow:**
1. Entry: SCR-07 or SCR-08 → "Upload Resume" → SCR-09.
2. Action: user selects a PDF file.
3. Validation (client-side): file type = PDF; file size ≤2MB. Reject before upload if either check fails.
4. System Response: file uploads to server.
5. API Interaction: upload endpoint → parsing service extracts structured JSON → original file deleted post-parse (BR-G5).
6. Loading State: upload progress indicator, independent of other sources' progress (per DASH-02/Feature 7.2).
7. Success State: SCR-08 updates resume card to "processed" with highlights (e.g., "12 skills detected"); triggers UCIE-01.
8. Navigation: user remains on SCR-08 or is auto-advanced — **[REQUIRES CLARIFICATION]** whether successful single-source upload auto-navigates to Dashboard or requires explicit user action to proceed.

**Alternative Flow:** User re-uploads a resume to replace a previous one — **[REQUIRES CLARIFICATION]** overwrite vs. merge behavior undefined (User Stories Feature 2.1).

**Failure Flow:**
- File >2MB → client-side rejection, no upload attempt, clear size-limit message.
- Non-PDF file → client-side rejection, format error.
- Corrupted/password-protected PDF → server-side parse failure; system retries once automatically; if still failing, Error State shown with actionable message; file is not silently discarded.
- Scanned/image-only PDF → **[REQUIRES CLARIFICATION]** OCR not confirmed in scope; likely results in near-empty structured data rather than a hard failure — behavior undefined.

**Retry Behavior:** One automatic server-side retry on parse failure; further retries are user-initiated (re-upload).

**Empty State:** SCR-07 shown when no sources exist yet.
**Screens:** SCR-07/SCR-08, SCR-09
**API Calls:** Resume upload + parse endpoint
**Expected Result:** Structured resume data stored; original file deleted; UCIE-01 triggered.

---

## PROF-02 — GitHub Link Submission

**Purpose:** Ingest GitHub profile signals via link.
**Actor:** Authenticated user
**Preconditions:** User is on SCR-07/SCR-08.

**Main Flow:**
1. Entry: "Add GitHub" → SCR-10.
2. Action: user submits GitHub profile URL.
3. Validation (client-side): URL format check.
4. System Response: server validates URL, calls GitHub API, fetches repo list.
5. API Interaction: GitHub public API → extraction of `repoName`, `language`, `stars`, `forks`, `description`, `READMEQuality`, `activity`, `technologySignals`, `projectSignals` per repo → aggregation into profile-level signal.
6. Loading State: independent progress indicator on SCR-10/SCR-08.
7. Success State: SCR-08 GitHub card → "processed"; triggers UCIE-01.

**Alternative Flow:** Profile has repos but all are forks with no original work → signals computed but weighted lower (no separate UI state; reflected in downstream confidence scoring).

**Failure Flow:**
- Invalid URL format → client-side rejection.
- Non-existent GitHub username → "profile not found" error.
- Zero public repositories → explicit "insufficient GitHub evidence" state (not a hard failure — data is still saved, just flagged as low-confidence).
- GitHub API rate limit exceeded → source-specific actionable error ("try again later"), distinct from generic failure.

**Retry Behavior:** User-initiated retry (resubmit URL); no auto-retry defined for rate-limit case beyond the user waiting and retrying.

**Screens:** SCR-08, SCR-10
**API Calls:** GitHub API (via server proxy)
**Expected Result:** Structured GitHub signals stored (no source code); UCIE-01 triggered.

**Dependency Note:** GitHub API authentication method (user OAuth vs. server-side token) is **[REQUIRES CLARIFICATION]** per User Stories Feature 2.2 — affects rate-limit ceiling and thus how often the rate-limit failure state is realistically hit.

---

## PROF-03 — Portfolio Link Submission

**Purpose:** Ingest portfolio site signals via link.
**Actor:** Authenticated user
**Preconditions:** User is on SCR-07/SCR-08.

**Main Flow:**
1. Entry: "Add Portfolio" → SCR-11.
2. Action: user submits portfolio URL.
3. Validation (client-side): URL format check.
4. System Response: server crawls URL (and directly linked project pages, bounded depth — exact depth **[REQUIRES CLARIFICATION]**), respecting robots.txt.
5. API Interaction: internal crawler service → extraction of title, projects, skills, technologies, links, metadata, SEO signals.
6. Loading State: independent progress indicator.
7. Success State: SCR-08 Portfolio card → "processed"; triggers UCIE-01.

**Failure Flow:**
- Unreachable/404 URL → source-specific error: "We couldn't reach this portfolio URL — check the link and try again."
- Non-portfolio URL (e.g., random blog) submitted → **[REQUIRES CLARIFICATION]** — undefined whether system rejects or extracts whatever is available.
- JavaScript-rendered SPA with no server-rendered content → **[REQUIRES CLARIFICATION]** — no fallback (e.g., headless rendering) confirmed in scope; may silently yield near-empty signals.

**Retry Behavior:** User-initiated retry (resubmit URL).

**Screens:** SCR-08, SCR-11
**API Calls:** Internal crawler service
**Expected Result:** Structured portfolio signals stored (no full site clone); UCIE-01 triggered.

---

## PROF-04 — LinkedIn Link Submission

**Status:** **[REQUIRES CLARIFICATION — BLOCKING, per User Stories Feature 2.4 AC3]**
**Purpose:** Ingest LinkedIn profile signals via link (deep-dive).
**Actor:** Authenticated user
**Preconditions:** User is on SCR-07/SCR-08.

**Main Flow (as intended, pending access-method resolution):**
1. Entry: "Add LinkedIn" → SCR-12.
2. Action: user submits LinkedIn profile URL.
3. Validation (client-side): URL format check.
4. System Response: server performs deep-dive extraction — **exact mechanism unresolved**.
5. Success State (intended): experience, education, skills, endorsements, headline/summary stored as structured data; triggers UCIE-01.

**Failure Flow:**
- Invalid/non-LinkedIn URL → client-side rejection.
- Restricted/private profile with limited public data → partial extraction, explicit "incomplete data" indicator.

**Blocking Issue:** LinkedIn's Terms of Service generally restrict unauthenticated automated access to profile pages. No compliant technical access method (official API/partnership vs. alternative) has been confirmed. **This flow's System Response and API Interaction steps cannot be finalized or implemented until this is resolved by product/legal.** Engineering should not build against an assumed scraping mechanism.

**Screens:** SCR-08, SCR-12 (implementation pending)
**Expected Result:** Undefined pending clarification.

---

## UCIE-01 — Cross-Source Profile Unification (System Flow)

**Purpose:** Merge all ingested sources into one cross-validated Unified Career Profile.
**Actor:** System (triggered by any successful source ingestion: PROF-01, PROF-02, PROF-03, or PROF-04)
**Preconditions:** At least one source has completed ingestion successfully.

**Main Flow:**
1. Trigger: any of PROF-01/02/03/04 completes successfully.
2. System Response: SCR-13 "analyzing" state shown on SCR-08/SCR-14 (distinct from per-source progress, per Feature 7.2 AC2).
3. Processing: Extract (per-source) → Normalize (common schema) → Cross-Validate (agreement/contradiction detection).
4. API Interaction: internal UCIE service; no direct user-facing API call.
5. Success State: Unified Career Profile created/updated with confidence indicators; SCR-14 Dashboard modules refresh to reflect new data.

**Alternative Flow:** User has only 1 of 4 sources → partial Unified Career Profile still generated (incremental operation, FR3). Adding subsequent sources triggers incremental re-processing, not a full restart.

**Failure Flow:** UCIE processing itself fails after successful ingestion → **[REQUIRES CLARIFICATION]**, User Stories Feature 3.1 explicitly flags this as undefined. No confirmed retry/error UI exists for this specific failure mode; SYS-01 global error handling would apply as a fallback only.

**Edge Cases:**
- Conflicting data across sources (e.g., differing job titles for overlapping periods) → flagged as lower-confidence, not silently resolved.
- Duplicate/near-duplicate entries across sources → **[REQUIRES CLARIFICATION]** exact deduplication logic not specified.

**Screens:** SCR-13 (overlay/state on SCR-08 or SCR-14)
**API Calls:** Internal UCIE processing (async job)
**Expected Result:** All downstream modules (Epic 5, Epic 6) read from this unified, versioned profile — never raw per-source data (BR-G1).

---

## RAG-01 — Market Intelligence Retrieval (System Flow)

**Purpose:** Ground AI-generated module output in real market data.
**Actor:** System (triggered whenever a user opens any Epic 5/6 module screen)
**Preconditions:** Unified Career Profile exists (UCIE-01 has run at least once); market-data corpus is embedded in pgvector — **[REQUIRES CLARIFICATION — BLOCKING]**, the corpus source itself is undefined per PRD Section 34/37.

**Main Flow:**
1. Trigger: user navigates to a module screen (SCR-15 through SCR-24).
2. System Response: vector similarity search against embedded market-data corpus using profile/query as context.
3. API Interaction: Supabase pgvector query → Gemini API call with retrieved context + Unified Career Profile → structured output returned.
4. Loading State: module-specific loading indicator (distinct per module, not a blocking global spinner).
5. Success State: structured output renders in the module screen.

**Failure Flow:**
- No relevant market data retrieved for a niche role/skill → **[REQUIRES CLARIFICATION]** fallback undefined.
- Gemini API quota/rate-limit exceeded → "try again later" state, not blank/broken UI.
- Stale embeddings → **[REQUIRES CLARIFICATION]** refresh cadence undefined; not user-facing but affects output quality silently.

**Retry Behavior:** User-initiated retry (re-open module or explicit "retry" action) after quota/rate-limit failures.

**Screens:** SCR-15 through SCR-24 (all consume this flow)
**API Calls:** Supabase pgvector, Gemini API
**Expected Result:** Every module output is traceable to retrieved context, never purely generative; salary-related copy always uses "estimated/market-based" framing, never "guaranteed" or "real-time" (BR-G2/BR-G3).

**Blocking Issue:** This entire flow — and therefore every Epic 5/6 module — cannot be implemented end-to-end until the external market-data source(s) feeding the corpus are defined (PRD's single largest unresolved dependency).

---

## INTEL-01 — Salary Intelligence

**Purpose:** Display estimated salary range and gap-to-target.
**Actor:** Authenticated user with a Unified Career Profile
**Preconditions:** UCIE-01 has run; RAG-01 dependency resolved.

**Main Flow:**
1. Entry: SCR-14 → "Salary Intelligence" → SCR-15.
2. Action: user optionally enters current salary and/or target salary.
3. Validation: numeric input validation on salary fields.
4. System Response: RAG-01 executes; comparison against Unified Career Profile.
5. Success State: estimated range, gap-to-target (if provided), confidence indicator displayed.

**Empty State:** Insufficient profile data (e.g., only resume, no experience section) → "add more information to unlock this" state, no fabricated number shown (per PRD Section 31).

**Failure Flow:** Location not specified/ambiguous → **[REQUIRES CLARIFICATION]** no defined resolution.

**Screens:** SCR-14, SCR-15
**API Calls:** RAG-01 pipeline
**Expected Result:** Salary output always framed as estimate, never guaranteed (🔒 BR1).

---

## INTEL-02 — Skill Gap Analysis

**Purpose:** Display ranked list of skill/experience gaps.
**Actor:** Authenticated user with a Unified Career Profile
**Preconditions:** UCIE-01 has run; RAG-01 dependency resolved.

**Main Flow:**
1. Entry: SCR-14 → "Skill Gap Analysis" → SCR-16.
2. System Response: gaps ranked by priority × market demand; each item shows priority, difficulty, learning time, `salaryImpactLPA` (estimate range).
3. Success State: ranked list rendered.

**Alternative Flow:** No target role/salary specified → general market-readiness fallback — **[REQUIRES CLARIFICATION]** exact fallback logic undefined.

**Screens:** SCR-14, SCR-16
**API Calls:** RAG-01 pipeline
**Expected Result:** Every gap item is actionable and traceable to profile evidence; salary impact always shown as a range, never a fixed guaranteed figure.

---

## INTEL-03 — Career Roadmap

**Purpose:** Display sequenced, actionable plan built from skill gaps.
**Actor:** Authenticated user
**Preconditions:** INTEL-02 has produced gap data.

**Main Flow:**
1. Entry: SCR-14 → "Career Roadmap" → SCR-17.
2. System Response: gaps sequenced by priority/dependency; items link to Course/Certification recommendations (SCR-23/SCR-24) where available.
3. Success State: ordered roadmap rendered.

**Navigation:** Roadmap items deep-link into SCR-23/SCR-24 for specific gap-mapped recommendations.

**Screens:** SCR-14, SCR-17, (SCR-23, SCR-24 via deep-link)
**Expected Result:** Roadmap always reflects current gap state; partial linkage acceptable pre-launch of Epic 6 modules (P2 priority, may ship after P0 roadmap itself).

---

## INTEL-04 — Career Opportunity Intelligence

**Purpose:** Suggest suitable roles/companies.
**Actor:** Authenticated user
**Preconditions:** UCIE-01 has run; RAG-01 dependency resolved.

**Main Flow:**
1. Entry: SCR-14 → "Opportunities" → SCR-18.
2. System Response: role suggestions surfaced with rationale tied to profile evidence.
3. Success State: list rendered; minimum count **[REQUIRES CLARIFICATION]** (User Stories Feature 5.4 AC1).

**Failure/Edge Flow:** Sparse profile data or niche role with limited market data → reduced-confidence indication rather than unsupported high-confidence suggestions.

**Screens:** SCR-14, SCR-18
**Priority:** P1 (per PRD Section 14)

---

## OPT-01 through OPT-04 — Resume / GitHub / Portfolio / LinkedIn Optimization

**Purpose:** Provide source-specific, gap-referenced improvement suggestions.
**Actor:** Authenticated user
**Preconditions:** Corresponding source has been ingested (PROF-01/02/03, or PROF-04 pending resolution); UCIE-01 has run.

**Main Flow (common pattern across all four):**
1. Entry: SCR-14 → respective Optimization module → SCR-19/20/21/22.
2. System Response: suggestions generated, each explicitly referencing a specific profile signal/gap (not generic checklist advice, per BR1).
3. Success State: suggestion list rendered.

**Screens:** SCR-14, SCR-19 (Resume, P1), SCR-20 (GitHub, P1), SCR-21 (Portfolio, P2), SCR-22 (LinkedIn, P2 — **blocked**, inherits PROF-04's status)

**Expected Result:** Each suggestion is traceable to a specific extracted signal, per source.

---

## OPT-05 — Course Recommendations

**Purpose:** Recommend courses mapped to identified skill gaps.
**Actor:** Authenticated user
**Preconditions:** INTEL-02 has produced gap data.

**Main Flow:**
1. Entry: SCR-14 or SCR-17 (via roadmap deep-link) → SCR-23.
2. System Response: courses retrieved and ranked, each explicitly mapped to a specific gap; community/review signals factor into ranking where available.

**Failure/Dependency Note:** Source of review-signal data and course catalog itself is **[REQUIRES CLARIFICATION]** — not named in PRD.

**Screens:** SCR-14/SCR-17, SCR-23
**Priority:** P2

---

## OPT-06 — Certification Recommendations

**Purpose:** Recommend certifications mapped to identified skill gaps.
**Actor:** Authenticated user
**Preconditions:** INTEL-02 has produced gap data.

**Main Flow:** Same pattern as OPT-05, applied to certifications.

**Screens:** SCR-14/SCR-17, SCR-24
**Priority:** P2

---

## OPT-07 — AI Career Mentor

**Purpose:** Conversational Q&A grounded in profile + market context.
**Actor:** Authenticated user
**Preconditions:** UCIE-01 has run; RAG-01 dependency resolved.

**Main Flow:**
1. Entry: SCR-14 → "Career Mentor" → SCR-25.
2. Action: user submits a question.
3. System Response: RAG-01 executes with the question as query context; response grounded in profile + retrieved market data.
4. Success State: conversational response rendered.

**Failure Flow:** Off-topic/abusive input → system declines to engage substantively, redirects to career-relevant topics. **[REQUIRES CLARIFICATION]** exact moderation policy undefined.

**Screens:** SCR-14, SCR-25
**Priority:** P3 (lowest priority — likely post-MVP in practice)

---

## DASH-01 — Dashboard Entry & Module Gating

**Purpose:** Central hub reflecting current profile completeness.
**Actor:** Authenticated user
**Preconditions:** User is authenticated.

**Main Flow:**
1. Entry: post-login (AUTH-02) or direct navigation.
2. System Response: dashboard queries current Unified Career Profile state.
3. Success State: modules with sufficient data render live content; modules with insufficient data render explicit locked/empty states.

**Empty State:** Zero sources → clear CTA to add first source, with explanation that more sources increase profile confidence.

**Screens:** SCR-14
**Expected Result:** No module ever renders broken/blank — always either live content or an explicit gated state.

---

## DASH-02 — Ingestion Progress & Analyzing State

**Purpose:** Communicate asynchronous, independent progress per source plus a distinct UCIE/RAG "analyzing" state.
**Actor:** Authenticated user
**Preconditions:** One or more sources are actively processing.

**Main Flow:**
1. Each source (resume, GitHub, portfolio, LinkedIn) shows its own independent progress indicator — not a single combined blocking spinner.
2. Upon all active ingestions completing, UCIE-01 triggers its own distinct "analyzing" state (SCR-13), separate from per-source progress.

**Screens:** SCR-08, SCR-13
**Expected Result:** User always understands whether the system is (a) fetching/parsing a specific source, or (b) cross-validating/reasoning across the whole profile.

---

## DASH-03 — Account Settings

**Purpose:** Central location for account-level actions.
**Actor:** Authenticated user
**Preconditions:** User is authenticated.

**Main Flow:**
1. Entry: SCR-14 → "Settings" → SCR-26.
2. Available actions: view account info (email, etc. — **[REQUIRES CLARIFICATION]** exact fields not specified in PRD), navigate to Account Deletion (SCR-27).

**Screens:** SCR-14, SCR-26
**Expected Result:** Central, discoverable entry point for destructive/account-level actions.

---

## DASH-04 — Account Deletion

**Purpose:** Permanently delete the user's account and all associated data.
**Actor:** Authenticated user
**Preconditions:** User is authenticated, on SCR-26.

**Main Flow:**
1. Entry: SCR-26 → "Delete Account" → SCR-27.
2. Action: user reviews consequences, provides explicit confirmation (e.g., typed confirmation or confirm button — **[ASSUMPTION]**, exact confirmation UX not detailed in PRD but required given destructive-action severity).
3. System Response: on confirmation, full data purge triggered — structured profile data, stored signals, and the Clerk account itself.
4. API Interaction: internal deletion service + Clerk account deletion.
5. Success State: user is logged out and redirected to SCR-01 with a confirmation that deletion is complete.

**Failure Flow:** Deletion partially fails (e.g., Clerk account deleted but internal data purge fails, or vice versa) → **[REQUIRES CLARIFICATION]**, no defined reconciliation/retry behavior; this is a data-integrity risk worth flagging to engineering for explicit transactional handling.

**Retry Behavior:** **[REQUIRES CLARIFICATION]** — deletion SLA/timeframe not specified (per User Stories Feature 7.3 AC1).

**Screens:** SCR-26, SCR-27, → SCR-01
**API Calls:** Internal data-purge service, Clerk account deletion
**Expected Result:** No recoverable trace of the user's data remains in SkillMint's systems.

---

## DASH-05 — Data Export/Portability

**Status:** **[REQUIRES CLARIFICATION — BLOCKING]**
**Purpose:** Allow user to export their stored profile data.

Per User Stories Feature 7.4, this feature's inclusion in MVP is unconfirmed. No flow can be specified until product/compliance confirms scope, format, and whether this is a self-service action or a support-mediated request.

---

## SYS-02 — Session Expiration Mid-Use

**Purpose:** Handle a session token expiring while the user is actively using the app.
**Actor:** Authenticated user with an expired session
**Preconditions:** User has an active session that has expired (Clerk-managed expiry).

**Main Flow:**
1. Trigger: any authenticated API call returns a 401/session-invalid response.
2. System Response: client intercepts the 401, does not show raw error.
3. Screens: SCR-28 Session Expired interstitial shown, with in-progress action paused (not lost, where feasible — **[ASSUMPTION]** on whether in-flight form data like an in-progress URL submission is preserved across re-auth).
4. Action: user re-authenticates via embedded/redirected SCR-03.
5. Success State: on successful re-auth, user is returned to the exact route/state they were on.

**Failure Flow:** Re-authentication fails → standard AUTH-02 failure handling applies.

**Screens:** SCR-28, SCR-03
**Expected Result:** User never sees a raw 401 error or silently-failing action; session recovery always routes back to prior context.

---

## SYS-03 — Unauthorized Access

**Purpose:** Handle access attempts to resources/routes the user is not permitted to view.
**Actor:** Authenticated user attempting to access out-of-scope data (e.g., a route requiring a role that doesn't exist yet) or an unauthenticated user hitting a protected API directly.
**Preconditions:** Request lacks sufficient permission.

**Main Flow:**
1. Trigger: API returns 403, or route guard blocks navigation before an API call is even made.
2. Screens: SCR-29 Unauthorized rendered, with navigation back to SCR-14 (if authenticated) or SCR-01 (if not).

**Screens:** SCR-29
**Expected Result:** No partial/leaked data is ever rendered before the permission check completes.

---

## SYS-04 — Search, Filtering, Sorting, Pagination

**Status:** **[REQUIRES CLARIFICATION — NOT SPECIFIED IN PRD]**

The PRD and User Stories documents do not describe search, filtering, sorting, or pagination behavior for any screen (e.g., filtering the Skill Gap list, sorting Course Recommendations, paginating a long roadmap). These are common patterns for list-heavy modules like SCR-16, SCR-17, SCR-23, and SCR-24, but **no requirement in the source documents defines whether these interactions exist, and if so, their exact behavior (default sort order, filter fields, page size, etc.)**. This flow cannot be specified without fabricating requirements and is therefore explicitly left undefined pending product input.

---

## SYS-05 — Notifications

**Status:** **[REQUIRES CLARIFICATION — NOT SPECIFIED IN PRD]**

PRD Section 29 states only that Resend (transactional email) is part of the stack, without defining specific triggers, an in-app notification center, or push notifications. No notification flow (e.g., "profile analysis complete" email, in-app badge) can be specified beyond this bare infrastructure mention. Recommended candidate triggers (signup confirmation, profile-ready notification) were suggested in the PRD as open items but not confirmed — this flow remains unspecified until product defines exact triggers.

---

# PART I — CRUD OPERATIONS SUMMARY

| Entity | Create | Read | Update | Delete |
|---|---|---|---|---|
| Account | AUTH-01 | DASH-03 (view) | **[REQUIRES CLARIFICATION]** — no profile-edit flow (name/email change) specified in PRD | DASH-04 |
| Resume Source | PROF-01 | SCR-08 status card | **[REQUIRES CLARIFICATION]** re-upload/overwrite behavior | **[REQUIRES CLARIFICATION]** — no standalone "remove this source" flow specified separate from full account deletion |
| GitHub Source | PROF-02 | SCR-08 status card | Resubmit URL (implicit re-run) | Same gap as above |
| Portfolio Source | PROF-03 | SCR-08 status card | Resubmit URL (implicit re-run) | Same gap as above |
| LinkedIn Source | PROF-04 (blocked) | SCR-08 status card | Same gap as above | Same gap as above |
| Unified Career Profile | UCIE-01 (system) | SCR-14 and all module screens | UCIE-01 (incremental, system-triggered) | Cascades from DASH-04 only |

**Gap identified:** The PRD/User Stories never describe a standalone "remove a single source" action (e.g., disconnect GitHub without deleting the whole account). This is a plausible, commonly-expected CRUD gap — flagged here as **[REQUIRES CLARIFICATION]**, not assumed into the flows above.

---

# PART J — FLOWS THAT CANNOT BE IMPLEMENTED AS-IS

The following flows are explicitly **not implementation-ready** because the source PRD/User Stories leave a blocking requirement undefined. Each is listed with the specific missing input needed to unblock it.

| Flow | Blocking Gap | What's Needed to Unblock |
|---|---|---|
| **PROF-04 — LinkedIn Link Submission** | No compliant technical access method confirmed; LinkedIn ToS restricts unauthenticated automated access | Product/Legal decision: official LinkedIn API partnership vs. alternative compliant method vs. reverting to PDF-export |
| **RAG-01 — Market Intelligence Retrieval** (and therefore every module that depends on it: INTEL-01–04, OPT-05, OPT-07) | No external market-data source(s) named for the RAG corpus | Product decision: which job/salary/course/certification data providers to integrate, plus data licensing/access confirmation |
| **AUTH-05 — Email Verification** | Unknown whether verification is mandatory, and if so, its gating/resend/expiry behavior | Product decision on verification requirement and UX |
| **AUTH-06 — OAuth/Social Login** | Explicitly unscoped for MVP in PRD | Product decision on inclusion and provider(s) |
| **DASH-05 — Data Export/Portability** | Feature inclusion itself unconfirmed | Product/compliance decision |
| **SYS-04 — Search/Filter/Sort/Pagination** | No requirement exists anywhere in source documents for any list screen | Product must define these interactions for SCR-16, SCR-17, SCR-23, SCR-24 (and any others) if desired |
| **SYS-05 — Notifications** | Only infrastructure (Resend) is mentioned; no triggers, content, or in-app notification center defined | Product must define specific notification events and channels |
| **Standalone source removal (Part I gap)** | No "disconnect a single source" flow described anywhere in source documents | Product must confirm whether this is in scope, separate from full account deletion |

**Recommendation:** These eight items should be resolved (or explicitly deferred with a documented decision) before sprint planning begins on their corresponding epics, since several — particularly RAG-01 and PROF-04 — block the majority of the product's core value proposition (Epic 5 and Epic 6 in their entirety, and one of the four core data-ingestion sources).

---

*End of document. This flow specification should be kept in sync with SkillMint_PRD.md and SkillMint_User_Stories.md — any resolution of a [REQUIRES CLARIFICATION] item in either source document should trigger an update to the corresponding flow(s) above.*
