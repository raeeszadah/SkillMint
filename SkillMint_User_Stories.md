# SkillMint — User Stories & Acceptance Criteria Document

**Source Document:** SkillMint_PRD.md v1.0
**Document Owner:** Product & Engineering
**Version:** 1.0
**Status:** Draft for Engineering Handoff
**Last Updated:** August 27, 2026

> This document derives every user story strictly from the referenced PRD. No feature, field, or behavior is introduced that is not already present in the PRD. Every ambiguity in the source PRD is preserved and marked **[REQUIRES CLARIFICATION]** rather than resolved by assumption.

---

## Legend

- **Priority:** P0 (Critical/MVP) · P1 (High) · P2 (Medium) · P3 (Low) — inherited directly from PRD Section 14.
- 🔒 = Security-sensitive requirement
- ⚡ = Performance-sensitive requirement (target not numerically defined in PRD — flagged)

---

# EPIC 1: Authentication & Onboarding

## Feature 1.1 — User Registration & Login

**User Role:** Prospective/Registered End User

As a job seeker,
I want to create an account and log in securely,
so that my career profile and analysis are private to me and persist across sessions.

**Business Context:** PRD Section 21 (Functional Requirements) and Section 25 (Security) specify Clerk as the authentication provider, replacing Supabase Auth. Auth is a P0 MVP blocker (Section 14).

**Preconditions:** User has a valid email address (or supported OAuth account, if enabled — see clarification below); user is not already logged in.

**Main Success Scenario:**
1. User lands on landing page and selects "Sign Up."
2. User provides email + password (minimum viable method per PRD).
3. Clerk creates the account and issues a session.
4. User is redirected to the Career Profile Input screen (empty state).

**Alternative Scenarios:**
- User selects "Log In" instead of "Sign Up" with existing credentials → redirected to Dashboard (or Career Profile Input if no sources uploaded yet).
- User initiates password reset flow via Clerk.

**Error Scenarios:**
- Duplicate email on signup → clear inline error, no account created.
- Invalid credentials on login → generic "invalid email or password" error (do not reveal which field is wrong, 🔒 security best practice).
- Clerk service unavailable → user sees a service-degraded message, not a raw error/stack trace.

**Edge Cases:**
- User abandons signup mid-flow (no account created, no orphaned data).
- User attempts to log in immediately after signup before email verification (if verification is required — **[REQUIRES CLARIFICATION]**, PRD does not specify whether email verification is mandatory).

**Acceptance Criteria:**

AC1:
Given a new user on the landing page,
When they submit a valid, unused email and a password meeting Clerk's policy,
Then an account is created and the user is redirected to the Career Profile Input screen with zero sources present.

AC2:
Given a returning user with valid credentials,
When they submit login,
Then they are authenticated via Clerk and redirected to their existing Dashboard state.

AC3:
Given a user submits an email already registered,
When they attempt signup,
Then the system rejects the request with a clear, non-technical error message and no duplicate account is created.

AC4: 🔒
Given any authentication request,
When credentials are transmitted,
Then transmission occurs over TLS and no plaintext password is logged or persisted by SkillMint's own systems (Clerk handles credential storage).

**Priority:** P0

**Dependencies:** Clerk account/project provisioning (infrastructure prerequisite). Blocks all other features (every feature requires an authenticated user).

---

## Feature 1.2 — Social Login (OAuth)

**User Role:** Prospective End User

As a job seeker,
I want to [REQUIRES CLARIFICATION: sign up/log in using Google or GitHub OAuth],
so that I can onboard faster without creating a new password.

**Business Context:** PRD Section 21 explicitly flags this as **[REQUIRES CLARIFICATION: social login (Google/GitHub OAuth) in/out of MVP]**. This feature is included here only as a placeholder — it must not be built until product confirms scope.

**Acceptance Criteria:** Not defined — blocked pending clarification.

**Priority:** Unassigned — **[REQUIRES CLARIFICATION]**

**Dependencies:** Feature 1.1; product decision required before estimation.

---

# EPIC 2: Career Profile Input

## Feature 2.1 — Resume Upload & Parsing

**User Role:** Authenticated End User

As an authenticated user,
I want to upload my resume as a PDF,
so that my education, skills, experience, certifications, and achievements are automatically captured into my career profile.

**Business Context:** PRD Section 15–17 (Resume Ingestion), Section 10 (MVP Scope). Resume is the **only file-upload** source; all others are link-based (PRD Section 1, "Input rule (locked)").

**Preconditions:** User is logged in and on the Career Profile Input screen.

**Main Success Scenario:**
1. User selects "Upload Resume" and chooses a PDF file.
2. Client validates file type (PDF) and size (≤2MB) before upload.
3. File uploads; server parses text into structured JSON: education, skills, experience, certifications, achievements.
4. Structured data is stored; the original PDF file is deleted immediately after successful parsing (PRD BR-G5).
5. User sees a "processed" success state with extracted highlights (e.g., "12 skills detected" — PRD Section 33).

**Alternative Scenarios:**
- User re-uploads a resume to replace a previous one — **[REQUIRES CLARIFICATION]** PRD does not define whether re-upload overwrites or merges with the existing structured profile.

**Error Scenarios:**
- File >2MB → rejected client-side before upload starts, with a clear message (PRD AC2, Section 15–17).
- Non-PDF file selected → rejected with format error. **[ASSUMPTION carried from PRD: PDF-only; DOCX not confirmed]**
- Corrupted or password-protected PDF → parsing fails; system retains file for one retry attempt, then surfaces an error to the user (PRD Edge Cases, Feature: Resume Ingestion).
- Scanned/image-only PDF with no extractable text → **[REQUIRES CLARIFICATION]** whether OCR is in MVP scope (explicitly flagged in PRD).

**Edge Cases:**
- Resume with no parseable sections (e.g., a purely graphical/infographic resume).
- Resume parse succeeds but returns near-empty structured data (e.g., 0 skills detected) — system must not silently treat this as a complete profile.

**Acceptance Criteria:**

AC1:
Given a valid PDF resume ≤2MB,
When the user uploads it,
Then structured profile data (education, skills, experience, certifications, achievements) is created and the original file is deleted from storage. ⚡ *(Processing time target: [REQUIRES CLARIFICATION — PRD Section 23 leaves this as TBD])*

AC2:
Given a file larger than 2MB,
When the user attempts to upload it,
Then the system rejects the file before any upload begins and displays a clear size-limit message.

AC3:
Given a non-PDF file,
When the user attempts to upload it,
Then the system rejects the file with a format error before upload begins.

AC4:
Given a PDF that fails to parse on the first attempt,
When the system retries once and still fails,
Then the user sees an actionable error message (not a generic failure) and the file is not silently discarded without notice.

AC5: 🔒
Given a successfully parsed resume,
When structured data extraction completes,
Then the original PDF file is deleted from storage (no long-term raw file retention, per BR-G5).

**Priority:** P0

**Dependencies:** Feature 1.1 (Auth); feeds directly into Feature 3.1 (UCIE).

---

## Feature 2.2 — GitHub Link Ingestion & Analysis

**User Role:** Authenticated End User

As an authenticated user with a GitHub profile,
I want to submit my GitHub profile link,
so that my repositories, activity, and technology evidence are analyzed as career signals without exposing my full source code.

**Business Context:** PRD Section 15–17 (GitHub Ingestion & Analysis), BR1: "GitHub analysis must go beyond simple commit counting."

**Preconditions:** User is logged in; user has (or believes they have) a public GitHub profile.

**Main Success Scenario:**
1. User submits a GitHub profile URL.
2. System validates URL format.
3. System calls the GitHub public API to fetch the repository list.
4. System extracts per-repo metadata: `repoName`, `language`, `stars`, `forks`, `description`, `READMEQuality`, `activity`, `technologySignals`, `projectSignals`.
5. System aggregates repo-level signals into a profile-level GitHub employability signal.
6. Structured signals (not source code) are stored; user sees a "processed" success state.

**Alternative Scenarios:**
- User has repos but no original work (all forks) → signals are computed but weighted lower per PRD Edge Cases.

**Error Scenarios:**
- Invalid GitHub URL format → rejected before submission, per AC1's implied validation step.
- GitHub API rate limit exceeded → user sees a source-specific, actionable error ("try again later"), not a generic failure (PRD Section 33).
- Non-existent GitHub username → clear "profile not found" error.

**Edge Cases:**
- Profile with zero public repositories → system surfaces an explicit "insufficient GitHub evidence" state rather than failing silently (PRD AC2, Feature: GitHub Ingestion).
- Private-only GitHub profile.

**Acceptance Criteria:**

AC1:
Given a valid public GitHub profile URL,
When the user submits it,
Then the system fetches repositories via the GitHub API and stores structured signals (repoName, language, stars, forks, description, READMEQuality, activity, technologySignals, projectSignals) — never full source code.

AC2:
Given a GitHub profile with zero public repositories,
When analysis completes,
Then the system displays an explicit "insufficient GitHub evidence" state rather than an empty or broken module.

AC3: 🔒
Given any GitHub repository is analyzed,
When metadata extraction completes,
Then no full repository source code is stored in SkillMint's database (BR-G6).

AC4:
Given the GitHub API rate limit is exceeded during analysis,
When the request fails due to rate limiting,
Then the user sees a specific, actionable message distinct from a generic error.

**Priority:** P0

**Dependencies:** Feature 1.1 (Auth); GitHub API access/token provisioning **[REQUIRES CLARIFICATION: user OAuth vs. server-side token — flagged in PRD BR2]**; feeds into Feature 3.1 (UCIE).

---

## Feature 2.3 — Portfolio Link Ingestion & Analysis

**User Role:** Authenticated End User

As an authenticated user with a personal portfolio website,
I want to submit my portfolio URL,
so that my projects, skills, and technologies are captured as career evidence without the system cloning my entire site.

**Business Context:** PRD Section 15–17 (Portfolio Ingestion & Analysis).

**Preconditions:** User is logged in; user has a reachable portfolio URL.

**Main Success Scenario:**
1. User submits a portfolio URL.
2. System crawls the URL (and directly linked project pages, within a bounded depth).
3. System extracts: title, projects, skills, technologies, links, metadata, SEO signals.
4. Structured signals are stored; user sees a "processed" success state.

**Error Scenarios:**
- Portfolio URL unreachable/404 → source-specific actionable error (PRD Section 33 example: "We couldn't reach this portfolio URL — check the link and try again").
- Non-portfolio URL submitted (e.g., a random blog) → **[REQUIRES CLARIFICATION]** PRD lists this as an edge case but does not define expected system behavior (reject vs. extract whatever is available).

**Edge Cases:**
- JavaScript-rendered SPA portfolio with no server-rendered content — crawler may extract little/no data. **[REQUIRES CLARIFICATION]** No fallback behavior defined in PRD.
- Exact crawl depth/page limit — **[REQUIRES CLARIFICATION]**, explicitly unresolved in PRD FR1.

**Acceptance Criteria:**

AC1:
Given a reachable portfolio URL,
When the user submits it,
Then the system crawls the site (bounded scope) and stores structured signals (title, projects, skills, technologies, links, metadata, SEO signals) without storing a full site clone.

AC2:
Given an unreachable portfolio URL (404/timeout),
When the crawl is attempted,
Then the user sees a specific, actionable error naming the portfolio URL as the failure point.

AC3: 🔒
Given any portfolio crawl,
When crawling occurs,
Then the crawler respects robots.txt and reasonable rate limits (PRD BR1, Feature: Portfolio Ingestion).

**Priority:** P0

**Dependencies:** Feature 1.1 (Auth); feeds into Feature 3.1 (UCIE).

---

## Feature 2.4 — LinkedIn Link Ingestion & Analysis

**User Role:** Authenticated End User

As an authenticated user with a LinkedIn profile,
I want to submit my LinkedIn profile link,
so that my experience, education, skills, and endorsements are captured as career evidence.

**Business Context:** PRD Section 15–17 (LinkedIn Ingestion & Analysis, as corrected — link-based deep-dive, not PDF export). This feature's design was explicitly changed mid-project from a PDF-export model to a link-based model; the PRD retains an open technical-feasibility flag on this decision.

**Preconditions:** User is logged in; user provides a public LinkedIn profile URL.

**Main Success Scenario:**
1. User submits a LinkedIn profile URL.
2. System validates URL format.
3. System performs structured deep-dive extraction: experience, education, skills, endorsements, headline/summary.
4. Structured data is stored (no raw page content); user sees a "processed" success state.

**Error Scenarios:**
- Invalid/non-LinkedIn URL → rejected with format error.
- Restricted/private profile with limited public data → partial extraction with an explicit "incomplete data" indicator (PRD Feature: LinkedIn Ingestion, updated).

**Edge Cases:**
- Sparse/incomplete profile sections.

**Acceptance Criteria:**

AC1:
Given a valid public LinkedIn profile URL,
When the user submits it,
Then the system performs a deep-dive extraction and stores structured data (experience, education, skills, endorsements, headline/summary) without storing raw page content.

AC2:
Given a LinkedIn profile with restricted/sparse public sections,
When extraction completes,
Then the system displays an explicit "incomplete data" indicator rather than presenting a false-complete profile.

AC3: 🔒⚠️ **[REQUIRES CLARIFICATION — BLOCKING]**
Given LinkedIn's Terms of Service generally restrict unauthenticated automated access to profile pages,
When the engineering team implements this feature,
Then a compliant technical access method (official LinkedIn API/partnership vs. an alternative approach) MUST be confirmed before build — this is a legal/ToS risk explicitly flagged in PRD Section 37 (Risks) and Section 18 (BR-G4), not yet resolved. **No acceptance criterion can be finalized for the underlying access mechanism until this is resolved.**

**Priority:** P0 (feature intent) — **implementation is blocked pending the clarification in AC3**

**Dependencies:** Feature 1.1 (Auth); LinkedIn access-method decision (blocking); feeds into Feature 3.1 (UCIE).

---

# EPIC 3: Unified Career Intelligence Engine (UCIE)

## Feature 3.1 — Cross-Source Profile Unification

**User Role:** System (internal); consumed by Authenticated End User via all downstream modules

As an authenticated user who has submitted one or more career sources,
I want my resume, GitHub, portfolio, and LinkedIn data combined into a single, cross-validated profile,
so that recommendations reflect corroborated evidence rather than a single unverified source.

**Business Context:** PRD Section 15–17 (UCIE). Described as "the single most important architectural component" (BR1). No downstream module may bypass UCIE and read raw source data directly.

**Preconditions:** At least one of the four sources has been successfully ingested (Features 2.1–2.4).

**Main Success Scenario:**
1. Any source ingestion completes successfully.
2. UCIE runs: Extract (per-source) → Normalize (common schema) → Cross-Validate (agreement/contradiction detection) → Unified Career Profile is generated/updated.
3. Profile updates are reflected across all consuming modules (Dashboard, Salary, Skill Gap, Roadmap, etc.).

**Alternative Scenarios:**
- User has only 1 of 4 sources → a partial Unified Career Profile is still generated (PRD FR3, incremental operation).
- User adds a second/third/fourth source later → profile updates incrementally, not requiring a full re-submission of prior sources.

**Error Scenarios:**
- **[REQUIRES CLARIFICATION]** Behavior when UCIE processing itself fails (e.g., after successful source ingestion, cross-validation step errors out) is not explicitly defined in PRD.

**Edge Cases:**
- Conflicting information between sources (e.g., different job titles for the same time period) → flagged as lower-confidence rather than silently resolved (PRD Section 30).
- Duplicate/near-duplicate entries across sources (e.g., same project listed in resume and portfolio).

**Acceptance Criteria:**

AC1:
Given a user has successfully ingested any combination of 1 to 4 sources,
When UCIE processing completes,
Then a Unified Career Profile is generated/updated and stored, containing confidence indicators distinguishing cross-validated claims from single-source claims.

AC2:
Given a skill or claim appears in two or more sources consistently,
When UCIE cross-validates,
Then that claim is marked with higher confidence than a claim appearing in only one source. *(Exact scoring formula: **[REQUIRES CLARIFICATION]**, PRD FR4)*

AC3:
Given conflicting data exists across sources for the same claim (e.g., differing job titles for an overlapping period),
When UCIE processes the conflict,
Then the conflict is flagged to the user as lower-confidence rather than being silently auto-resolved.

AC4:
Given any downstream module (Salary, Skill Gap, Roadmap, Opportunity, Optimization, Mentor) requests profile data,
When that module executes,
Then it reads exclusively from the Unified Career Profile, never directly from raw per-source data (BR-G1).

**Priority:** P0

**Dependencies:** Features 2.1–2.4 (at least one required); blocks all Epic 5 and Epic 6 features.

---

# EPIC 4: Market Intelligence (RAG Pipeline)

## Feature 4.1 — Market Data Retrieval & AI Reasoning

**User Role:** System (internal); consumed by all Career Intelligence modules

As the system,
I want to retrieve relevant, real market data (jobs, salaries, skills, courses, certifications) via vector search and pass it to the AI reasoning layer alongside the user's Unified Career Profile,
so that all recommendations are grounded in real data rather than model-hallucinated content.

**Business Context:** PRD Section 15–17 (RAG Market Intelligence Pipeline). Architecture: Profile + Retrieved Knowledge → Context → AI Reasoning → Structured Output. Gemini + LangChain + Supabase pgvector.

**Preconditions:** Market data corpus exists and has been embedded into pgvector. **[REQUIRES CLARIFICATION — this corpus/data source itself is undefined per PRD Section 34]**

**Main Success Scenario:**
1. A module (e.g., Salary Intelligence) is triggered for a user.
2. System performs a vector similarity search against the embedded market-data corpus using the user's profile/query as context.
3. Retrieved context + Unified Career Profile are passed to Gemini.
4. Gemini returns a structured (not freeform) output.
5. Module renders the structured output to the user.

**Error Scenarios:**
- No relevant market data retrieved for a niche role/skill → **[REQUIRES CLARIFICATION]** fallback behavior not defined.
- Gemini API quota/rate-limit exceeded → user sees a "try again later" state, not a broken/blank module (PRD Section 30).
- Stale embeddings (source data updated but not re-embedded) → **[REQUIRES CLARIFICATION]** refresh cadence not defined (PRD BR1).

**Acceptance Criteria:**

AC1:
Given a module requires market intelligence,
When it queries the RAG pipeline,
Then retrieval occurs via vector similarity search against the embedded market-data corpus (not a live "Google search" and not the AI model's own training memory).

AC2:
Given retrieved context and the Unified Career Profile are passed to the AI reasoning layer,
When a recommendation is generated,
Then the output is structured (parseable/renderable), not unstructured freeform text.

AC3: 🔒
Given any salary-related output is generated,
When it is displayed to the user,
Then the UI copy uses "estimated" / "market-based" framing and never states or implies a guaranteed outcome (BR-G2) or "real-time" data (BR-G3).

AC4:
Given the Gemini API is unavailable or over quota,
When a module attempts to generate a recommendation,
Then the user sees an explicit "try again later" state rather than a blank or broken UI.

**Priority:** P0

**Dependencies:** **[REQUIRES CLARIFICATION — BLOCKING]** External market-data source(s) are undefined (PRD Section 34, Section 37 top risk, Section 38). This is the single largest open dependency in the entire PRD — Epic 5 (all Career Intelligence modules) cannot function meaningfully without it.

---

# EPIC 5: Career Intelligence Modules

## Feature 5.1 — Salary Intelligence

**User Role:** Authenticated End User with a Unified Career Profile

As an authenticated user,
I want to see my estimated market salary range and the gap to any target salary I specify,
so that I can negotiate or job-search with a realistic, evidence-based expectation.

**Business Context:** PRD Section 15–17 (Salary Intelligence). Example flow from source planning: user states current ₹8L → target ₹10L → system analyzes gap.

**Preconditions:** Unified Career Profile exists (Feature 3.1) with sufficient data to estimate (role, location, experience level, as available).

**Main Success Scenario:**
1. User optionally enters current salary and/or target salary.
2. System compares Unified Career Profile against retrieved market salary data (Feature 4.1).
3. System displays an estimated salary range, gap to target (if provided), and a confidence level.

**Error Scenarios:**
- Insufficient profile data (e.g., only resume uploaded, no experience section) → **[REQUIRES CLARIFICATION]** exact fallback UI not defined beyond "insufficient data" pattern used elsewhere.
- Location not specified/ambiguous → edge case flagged in PRD without defined resolution.

**Acceptance Criteria:**

AC1:
Given a Unified Career Profile with sufficient role/location/experience data,
When the user views Salary Intelligence,
Then a salary range is displayed as an estimate (not a single fixed number) with a visible confidence indicator.

AC2: 🔒
Given any salary output,
When displayed,
Then no UI copy implies a guaranteed outcome from any single action (BR1 — e.g., "Learn AWS → +₹2L guaranteed" is explicitly forbidden).

AC3:
Given a user has specified a target salary,
When Salary Intelligence renders,
Then the displayed gap (current estimate vs. target) is shown alongside the estimated range.

AC4:
Given profile data is insufficient to produce a reliable estimate,
When the user opens this module,
Then the system shows an explicit "add more information to unlock this" state (PRD Section 31, Empty States) rather than a fabricated number.

**Priority:** P0

**Dependencies:** Feature 3.1 (UCIE); Feature 4.1 (RAG pipeline) — blocked by the same undefined market-data source dependency.

---

## Feature 5.2 — Skill Gap Analysis

**User Role:** Authenticated End User with a Unified Career Profile

As an authenticated user,
I want a prioritized list of skill/experience gaps relative to my target role or salary,
so that I know exactly what to learn next and why it matters.

**Business Context:** PRD Section 15–17 (Skill Gap Analysis).

**Main Success Scenario:**
1. User has a target role/salary specified (or system uses general market-readiness fallback — **[REQUIRES CLARIFICATION]**).
2. System ranks gaps by priority × market demand.
3. Each gap item displays: priority, difficulty, learning time, and estimated salary impact (`salaryImpactLPA`).

**Error Scenarios:**
- No target role/salary specified → fallback to general gap analysis; exact behavior **[REQUIRES CLARIFICATION]** (PRD explicitly flags this).

**Acceptance Criteria:**

AC1:
Given a Unified Career Profile and a specified target role/salary,
When the user views Skill Gap Analysis,
Then a ranked list of gaps is returned, each including priority, difficulty, learning time, and an estimated salary impact range.

AC2: 🔒
Given any `salaryImpactLPA` value is displayed,
When rendered,
Then it is presented as an estimate range tied to retrieved market data, never a fixed guaranteed figure (BR1).

AC3:
Given no target role/salary has been specified,
When the user views this module,
Then the system falls back to a general market-readiness gap analysis. *(Exact fallback logic: **[REQUIRES CLARIFICATION]**)*

**Priority:** P0

**Dependencies:** Feature 3.1 (UCIE); Feature 4.1 (RAG pipeline).

---

## Feature 5.3 — Career Roadmap

**User Role:** Authenticated End User with identified skill gaps

As an authenticated user,
I want a sequenced, actionable roadmap built from my skill gaps,
so that I can follow a clear, prioritized plan instead of a generic list.

**Business Context:** PRD Section 15–17 (Career Roadmap).

**Main Success Scenario:**
1. System takes identified gaps (Feature 5.2) and sequences them by priority/dependency.
2. Each roadmap item links to relevant Course/Certification recommendations where available (Epic 6 — Post-MVP dependency for full linking).
3. Roadmap displays on the Dashboard.

**Acceptance Criteria:**

AC1:
Given a Unified Career Profile with identified skill gaps,
When the user views Career Roadmap,
Then an ordered roadmap (sequenced by priority/dependency) is generated and displayed on the dashboard.

AC2:
Given a roadmap item has a corresponding course/certification recommendation available,
When the roadmap renders,
Then that item links to the relevant recommendation. *(Note: full Course/Certification modules are P2 — see Epic 6; this linkage may be partial until those modules ship.)*

**Priority:** P0

**Dependencies:** Feature 5.2 (Skill Gap Analysis); Feature 6.1/6.2 (partial, for linking — non-blocking for P0 roadmap generation itself).

---

## Feature 5.4 — Career Opportunity Intelligence

**User Role:** Authenticated End User with a Unified Career Profile

As an authenticated user,
I want suggested roles and companies that fit my profile and current market demand,
so that I can target my job search efficiently.

**Business Context:** PRD Section 15–17 (Career Opportunity Intelligence).

**Error/Edge Cases:** Sparse profile data; niche/uncommon role with limited market data.

**Acceptance Criteria:**

AC1:
Given a Unified Career Profile with sufficient data,
When the user views Career Opportunity Intelligence,
Then the system surfaces at least [REQUIRES CLARIFICATION: minimum count not specified in PRD] suitable role suggestions, each with rationale tied to specific profile evidence.

AC2:
Given a niche role/skill combination with limited retrievable market data,
When this module executes,
Then the system communicates reduced confidence rather than presenting unsupported suggestions as high-confidence.

**Priority:** P1

**Dependencies:** Feature 3.1 (UCIE); Feature 4.1 (RAG pipeline).

---

# EPIC 6: Optimization & Recommendation Modules (Post-MVP-weighted)

## Feature 6.1 — Resume Optimization

**User Role:** Authenticated End User

As an authenticated user,
I want specific, evidence-based suggestions to improve my resume,
so that it better reflects my actual demonstrated skills and closes identified gaps.

**Business Context:** PRD Section 15–17 (Optimization Modules), BR1: suggestions must reference identified gaps, not be generic checklist advice.

**Acceptance Criteria:**

AC1:
Given a Unified Career Profile with identified gaps or weak signals,
When the user views Resume Optimization,
Then suggestions are shown that explicitly reference specific profile evidence/gaps (e.g., "quantify impact in this bullet"), not generic best-practice checklists.

**Priority:** P1

**Dependencies:** Feature 3.1 (UCIE); Feature 5.2 (Skill Gap Analysis, for gap references).

---

## Feature 6.2 — GitHub Optimization

**User Role:** Authenticated End User

As an authenticated user,
I want specific suggestions to improve my GitHub profile (e.g., documentation, project structure),
so that my repositories better evidence my actual skill level to recruiters and the UCIE engine.

**Acceptance Criteria:**

AC1:
Given GitHub signals indicating weak documentation or activity (e.g., low READMEQuality),
When the user views GitHub Optimization,
Then suggestions reference the specific repository/signal in question (e.g., "add a README to Project X").

**Priority:** P1

**Dependencies:** Feature 2.2 (GitHub Ingestion); Feature 3.1 (UCIE).

---

## Feature 6.3 — Portfolio Optimization

**User Role:** Authenticated End User

As an authenticated user,
I want specific suggestions to improve my portfolio site,
so that it better showcases my demonstrated skills.

**Acceptance Criteria:**

AC1:
Given portfolio signals indicating gaps (e.g., missing project descriptions),
When the user views Portfolio Optimization,
Then suggestions reference specific extracted signals from the portfolio crawl.

**Priority:** P2

**Dependencies:** Feature 2.3 (Portfolio Ingestion); Feature 3.1 (UCIE).

---

## Feature 6.4 — LinkedIn Optimization

**User Role:** Authenticated End User

As an authenticated user,
I want specific suggestions to improve my LinkedIn profile,
so that it is consistent with and reinforces my resume and GitHub evidence.

**Acceptance Criteria:**

AC1:
Given LinkedIn signals with identified inconsistencies against other sources (per UCIE cross-validation),
When the user views LinkedIn Optimization,
Then suggestions specifically address the inconsistency or gap.

**Priority:** P2

**Dependencies:** Feature 2.4 (LinkedIn Ingestion — itself blocked pending clarification); Feature 3.1 (UCIE).

---

## Feature 6.5 — Course Recommendations

**User Role:** Authenticated End User

As an authenticated user,
I want learning resources mapped directly to my identified skill gaps,
so that I don't waste time searching for generic, unranked course catalogs.

**Business Context:** PRD BR1: recommendations should incorporate community/review signals where available, not just catalog listings.

**Acceptance Criteria:**

AC1:
Given an identified skill gap,
When the user views Course Recommendations,
Then each recommended course is explicitly mapped to the specific gap it addresses.

AC2:
Given course data with community/review signals is available,
When recommendations are ranked,
Then those signals factor into ranking. *(Source of review-signal data: **[REQUIRES CLARIFICATION]**, not named in PRD.)*

**Priority:** P2

**Dependencies:** Feature 5.2 (Skill Gap Analysis); external course-data source **[REQUIRES CLARIFICATION]**.

---

## Feature 6.6 — Certification Recommendations

**User Role:** Authenticated End User

As an authenticated user,
I want certification recommendations mapped to my identified skill gaps,
so that I can prioritize credentials that actually move my market value.

**Acceptance Criteria:**

AC1:
Given an identified skill gap,
When the user views Certification Recommendations,
Then each recommended certification is explicitly mapped to the specific gap it addresses.

**Priority:** P2

**Dependencies:** Feature 5.2 (Skill Gap Analysis); external certification-data source **[REQUIRES CLARIFICATION]**.

---

## Feature 6.7 — AI Career Mentor

**User Role:** Authenticated End User

As an authenticated user,
I want to ask ad-hoc career questions in a conversational interface,
so that I can get guidance beyond the structured modules without leaving the platform.

**Error/Edge Cases:** Off-topic/abusive input; questions requiring data outside the user's profile/market corpus (per PRD).

**Acceptance Criteria:**

AC1:
Given an authenticated user with a Unified Career Profile,
When they ask a career-related question,
Then the Mentor responds using the user's profile + RAG-retrieved market context (not ungrounded generation).

AC2:
Given an off-topic or abusive input,
When submitted to the Mentor,
Then the system declines to engage substantively and redirects to career-relevant topics. *(Exact moderation policy: **[REQUIRES CLARIFICATION]**, not detailed in PRD.)*

**Priority:** P3

**Dependencies:** Feature 3.1 (UCIE); Feature 4.1 (RAG pipeline).

---

# EPIC 7: Dashboard & Cross-Cutting UX

## Feature 7.1 — Unified Dashboard

**User Role:** Authenticated End User

As an authenticated user,
I want a single dashboard showing all my Career Intelligence modules,
so that I have one place to review my full career analysis.

**Main Success Scenario:**
1. User logs in.
2. Dashboard renders module cards/sections driven from the current Unified Career Profile state.
3. Modules with insufficient data show empty/locked states (Feature 7.2); modules with sufficient data show live content.

**Acceptance Criteria:**

AC1:
Given a user with zero sources uploaded,
When they view the Dashboard,
Then a clear call-to-action to add their first source is shown, with an explanation that additional sources increase profile confidence (PRD Section 31).

AC2:
Given a user with at least one processed source,
When they view the Dashboard,
Then all P0 modules for which sufficient data exists render live content, and modules with insufficient data show an explicit locked/empty state rather than broken UI.

**Priority:** P0

**Dependencies:** Feature 3.1 (UCIE); all Epic 5 modules.

---

## Feature 7.2 — Ingestion Progress & State Feedback

**User Role:** Authenticated End User

As an authenticated user,
I want to see independent progress for each source I submit, plus a distinct "analyzing" state during UCIE/RAG processing,
so that I understand what the system is doing and don't think it has frozen or failed.

**Business Context:** PRD Section 32 (Loading States): each source (resume, GitHub, portfolio, LinkedIn) shows independent progress since they complete asynchronously at different speeds; UCIE/RAG shows a distinct "analyzing" state as the longest-running operation.

**Acceptance Criteria:**

AC1:
Given multiple sources are submitted (e.g., GitHub and Portfolio simultaneously),
When they are processing,
Then each source shows its own independent progress indicator, not a single combined/blocking spinner.

AC2:
Given UCIE cross-validation or RAG-based module generation is running,
When the user is on the Dashboard,
Then a distinct "analyzing" state is shown, separate from per-source ingestion progress.

**Priority:** P0

**Dependencies:** Features 2.1–2.4; Feature 3.1; Feature 4.1.

---

## Feature 7.3 — Account & Data Deletion

**User Role:** Authenticated End User

As an authenticated user,
I want to delete my account and all associated data,
so that I retain control over my personal and career information.

**Business Context:** PRD Section 20 (Permissions): "delete own account and all associated data." 🔒 Security-sensitive.

**Acceptance Criteria:**

AC1: 🔒
Given an authenticated user requests account deletion,
When the deletion is confirmed,
Then all structured profile data, stored signals, and the Clerk account are permanently removed. *(Exact deletion SLA/timeframe: **[REQUIRES CLARIFICATION]**, not specified in PRD.)*

AC2:
Given a user has initiated account deletion,
When the confirmation step is presented,
Then the system requires explicit confirmation before irreversible deletion proceeds (standard destructive-action pattern; not explicitly detailed in PRD but implied by "delete own account" permission — flagged as **[ASSUMPTION]**).

**Priority:** P1 — **[REQUIRES CLARIFICATION]** priority not explicitly assigned in PRD Section 14; inferred as high given PII handling obligations noted in PRD Section 25.

**Dependencies:** Feature 1.1 (Auth/Clerk); all data-storing features (full data purge scope).

---

## Feature 7.4 — Data Export/Portability

**User Role:** Authenticated End User

As an authenticated user,
I want to [REQUIRES CLARIFICATION: export/download my stored profile data],
so that I retain a copy of my information independent of the platform.

**Business Context:** PRD Section 20 explicitly flags this as **[REQUIRES CLARIFICATION]** — "not specified but recommended given resume/LinkedIn PII handling." Not confirmed as an MVP feature.

**Acceptance Criteria:** Not defined — blocked pending product/compliance decision.

**Priority:** Unassigned — **[REQUIRES CLARIFICATION]**

**Dependencies:** Feature 3.1 (UCIE, as the data source); legal/compliance review (PRD Section 38).

---

# Consolidated Findings

## Missing Requirements (present as gaps in the PRD, not invented here)

1. Numeric performance/latency targets for resume parsing, GitHub/portfolio analysis, and dashboard load (PRD Section 23 — all marked TBD).
2. Minimum count of role suggestions for Career Opportunity Intelligence (Feature 5.4, AC1).
3. Re-upload/overwrite behavior for resume (Feature 2.1).
4. UCIE failure-handling behavior after successful source ingestion (Feature 3.1).
5. Fallback behavior for Skill Gap Analysis when no target role/salary is specified (Feature 5.2, AC3).
6. Fallback behavior when RAG retrieval returns no relevant market data for a niche query (Feature 4.1).
7. Market-data refresh cadence for the RAG corpus (Feature 4.1, BR1).
8. Account deletion SLA/timeframe (Feature 7.3, AC1).
9. Email verification requirement on signup (Feature 1.1).
10. AI Mentor moderation policy details (Feature 6.7, AC2).
11. Admin/internal role and permissions (PRD Section 19 — flagged as likely necessary but undefined).
12. Notification triggers beyond "Resend is in the stack" (PRD Section 29).

## Contradictory Requirements (identified and resolved during this engagement — documented for audit trail)

1. **LinkedIn input method:** Original PRD draft specified LinkedIn as PDF-export upload (Sections 8, 12, 21, 25, 36 as originally written) while other sections were updated to reflect a link-based deep-dive model matching GitHub/Portfolio. **Resolution applied:** all sections now consistently reflect link-based LinkedIn ingestion, per explicit user direction. The underlying legal/ToS feasibility of this approach remains **[REQUIRES CLARIFICATION]** (see Feature 2.4, AC3).
2. **Auth provider:** Original PRD draft specified Supabase Auth; corrected to Clerk per explicit user direction, with Supabase scoped to database/vector-store/storage only. This document reflects the corrected version throughout.

## Ambiguous Requirements

1. "Deep dive" (used for GitHub, Portfolio, LinkedIn) is not given a single precise technical definition in the PRD beyond per-feature field lists — engineering should treat each feature's explicit field list (Features 2.2–2.4) as the authoritative scope, not the general term.
2. "Sufficient data" thresholds that gate module availability (e.g., Salary Intelligence, Dashboard locked states) are described qualitatively but never quantified.
3. Confidence-scoring formula for UCIE cross-validation (Feature 3.1, AC2) — referenced conceptually but not formulaically defined.

## Dependencies (Cross-Feature)

- Epic 2 (all ingestion features) → Epic 3 (UCIE) → Epic 5 (Career Intelligence modules) → Epic 6 (Optimization/Recommendation modules).
- Epic 4 (RAG pipeline) is a hard dependency for all of Epic 5 and most of Epic 6, and is itself blocked on an undefined external market-data source.
- Feature 2.4 (LinkedIn) is blocked on an unresolved ToS/access-method decision — this should be tracked as a release risk, not treated as ready for estimation.
- Feature 1.2 (Social Login) has no confirmed scope and should not be estimated until clarified.

## Security-Sensitive Requirements (🔒)

- Feature 1.1: credential handling via Clerk, TLS transmission, generic login-failure messaging.
- Feature 2.1: resume file deletion post-parse (PII minimization).
- Feature 2.2: no full source-code storage.
- Feature 2.3: robots.txt/rate-limit compliance during crawling.
- Feature 2.4: LinkedIn ToS compliance (blocking legal risk).
- Feature 4.1 / 5.1 / 5.2: no guaranteed-outcome or real-time-data claims in AI-generated, user-facing copy.
- Feature 7.3: full account/data deletion on request.

## Performance-Sensitive Requirements (⚡)

- Feature 2.1: resume parse time — **target undefined**, flagged for engineering to propose and product to confirm.
- Feature 4.1: RAG retrieval + Gemini reasoning latency for module generation — **target undefined**.
- Feature 7.1/7.2: Dashboard load and per-source progress responsiveness — **target undefined**.

> None of the above are stated as "make it fast" in this document without qualification — each is explicitly marked as an undefined numeric target requiring clarification, per PRD Section 23's own acknowledgment that these targets were never supplied.

---

# Requirements Traceability Matrix

| PRD Requirement (Section) | User Story (Feature) | Acceptance Criteria | Feature/Epic |
|---|---|---|---|
| Sec 21 — User registration/login (Clerk) | 1.1 | AC1–AC4 | Epic 1 |
| Sec 21 — Social login clarification | 1.2 | Blocked | Epic 1 |
| Sec 15–17 — Resume Ingestion (FR1–FR5) | 2.1 | AC1–AC5 | Epic 2 |
| Sec 15–17 — GitHub Ingestion (FR1–FR5, BR1–BR2) | 2.2 | AC1–AC4 | Epic 2 |
| Sec 15–17 — Portfolio Ingestion (FR1–FR3, BR1) | 2.3 | AC1–AC3 | Epic 2 |
| Sec 15–17 — LinkedIn Ingestion (updated, FR1–FR3) | 2.4 | AC1–AC3 (AC3 blocking) | Epic 2 |
| Sec 15–17 — UCIE (FR1–FR4, BR1) | 3.1 | AC1–AC4 | Epic 3 |
| Sec 15–17 — RAG Pipeline (FR1–FR5, BR1–BR2) | 4.1 | AC1–AC4 | Epic 4 |
| Sec 15–17 — Salary Intelligence | 5.1 | AC1–AC4 | Epic 5 |
| Sec 15–17 — Skill Gap Analysis | 5.2 | AC1–AC3 | Epic 5 |
| Sec 15–17 — Career Roadmap | 5.3 | AC1–AC2 | Epic 5 |
| Sec 15–17 — Career Opportunity Intelligence | 5.4 | AC1–AC2 | Epic 5 |
| Sec 15–17 — Resume Optimization | 6.1 | AC1 | Epic 6 |
| Sec 15–17 — GitHub Optimization | 6.2 | AC1 | Epic 6 |
| Sec 15–17 — Portfolio Optimization | 6.3 | AC1 | Epic 6 |
| Sec 15–17 — LinkedIn Optimization | 6.4 | AC1 | Epic 6 |
| Sec 15–17 — Course Recommendations (BR1) | 6.5 | AC1–AC2 | Epic 6 |
| Sec 15–17 — Certification Recommendations | 6.6 | AC1 | Epic 6 |
| Sec 15–17 — AI Career Mentor | 6.7 | AC1–AC2 | Epic 6 |
| Sec 13 — Unified Dashboard | 7.1 | AC1–AC2 | Epic 7 |
| Sec 32 — Loading States | 7.2 | AC1–AC2 | Epic 7 |
| Sec 20 — Account deletion permission | 7.3 | AC1–AC2 | Epic 7 |
| Sec 20 — Data export (clarification) | 7.4 | Blocked | Epic 7 |
| Sec 18 (BR-G2, BR-G3) — No guaranteed/real-time claims | 4.1, 5.1, 5.2 | AC3 (4.1), AC2 (5.1), AC2 (5.2) | Epic 4, 5 |
| Sec 18 (BR-G5) — Resume file deletion | 2.1 | AC5 | Epic 2 |
| Sec 18 (BR-G6) — No raw content storage (GitHub/Portfolio/LinkedIn) | 2.2, 2.3, 2.4 | AC3 (2.2), AC1 (2.3), AC1 (2.4) | Epic 2 |
| Sec 25 — Security (TLS, Clerk) | 1.1 | AC4 | Epic 1 |
| Sec 37 — LinkedIn ToS risk | 2.4 | AC3 | Epic 2 |
| Sec 37 — Undefined market-data source | 4.1 | Dependencies | Epic 4 |

---

*End of document. This traceability matrix should be kept in sync with the PRD; any PRD change (especially resolution of a [REQUIRES CLARIFICATION] item) must trigger a corresponding update to the affected user story and acceptance criteria above.*
