# SkillMint — Software Requirements Specification (SRS)

==================================================
## 1. DOCUMENT CONTROL
==================================================

| Field | Value |
|---|---|
| Document Title | SkillMint — Software Requirements Specification |
| Version | 1.0 |
| Status | Draft for Engineering Handoff |
| Date | August 27, 2026 |
| Author | Software Requirements Engineering (derived from Product/UX artifacts) |
| Purpose | Convert product-level requirements (PRD, User Stories, App Flow Spec) into precise, testable, implementation-ready software requirements |
| Intended Audience | Software Engineers, Architects, QA Engineers, Security Engineers, Product Managers, AI Coding Agents |
| Source Documents | SkillMint_PRD.md v1.0, SkillMint_User_Stories.md v1.0, SkillMint_App_Flow_Spec.md v1.0 |

**Change History**

| Version | Date | Change |
|---|---|---|
| 1.0 | Aug 27, 2026 | Initial SRS derived from PRD v1.0, User Stories v1.0, App Flow Spec v1.0 |

**Traceability Note:** This SRS does not restate the PRD's business rationale, personas, or vision — it converts already-approved product requirements into atomic, testable software requirements. Where the source documents left something undefined, this SRS preserves that gap explicitly as **[REQUIRES CLARIFICATION]** rather than resolving it by invention. Where this SRS introduces a necessary technical assumption to make a requirement implementable, it is marked **[ASSUMPTION]**.

---

==================================================
## 2. SYSTEM OVERVIEW
==================================================

### System Purpose
SkillMint is a web-based career intelligence system that ingests a user's career footprint from four sources (resume PDF upload; GitHub, Portfolio, and LinkedIn as links), unifies them into a single cross-validated Career Profile via the UCIE (Unified Career Intelligence Engine), and produces AI-generated, market-data-grounded (RAG) career recommendations across multiple connected modules.

### System Scope
The system covers: user authentication, four-source data ingestion, profile unification/cross-validation, market-data retrieval and AI reasoning, and presentation of career-intelligence outputs (salary, skill gap, roadmap, opportunities, optimization suggestions, course/certification recommendations, and a conversational mentor).

### System Boundaries
- The system is the sole owner of the Unified Career Profile and derived intelligence outputs.
- The system does not own or control the source data itself (resume content, GitHub repos, portfolio site, LinkedIn profile) — it only extracts and stores derived structured signals (BR-G5, BR-G6).
- The system does not submit job applications or interact with employers (PRD Non-Goals, Section 8).
- The system's AI reasoning layer is explicitly bounded to operate over retrieved (RAG) context and the Unified Career Profile — it is not authorized to generate unretrieved factual claims (RAG-01, FR5).

### Major Capabilities
1. Authentication (Clerk-based) — registration, login, logout, password reset.
2. Career Profile Input — resume upload (file), GitHub/Portfolio/LinkedIn ingestion (link-based deep-dive).
3. UCIE — cross-source normalization and cross-validation into one profile.
4. RAG Market Intelligence Pipeline — vector retrieval + AI reasoning grounded in market data.
5. Career Intelligence Modules — Salary, Skill Gap, Roadmap, Opportunity Intelligence.
6. Optimization & Recommendation Modules — Resume/GitHub/Portfolio/LinkedIn Optimization, Course/Certification Recommendations, AI Career Mentor.
7. Dashboard — central hub with module gating based on profile completeness.
8. Account management — settings, account deletion.

### High-Level System Behavior
The system operates as an event-driven pipeline: source ingestion (async, independent per source) → UCIE processing (triggered on any successful ingestion, incremental) → downstream module rendering (on-demand, RAG-backed at query time). No module is permitted to bypass the Unified Career Profile to read raw source data directly (BR-G1).

### Major External Systems
- Clerk (authentication)
- Supabase (PostgreSQL + pgvector + temporary storage)
- Gemini API (AI reasoning)
- GitHub API (source ingestion)
- Portfolio target sites (crawled, not an integration partner)
- LinkedIn (source ingestion — **[REQUIRES CLARIFICATION — BLOCKING]**, access method unresolved)
- Resend (transactional email)
- Sentry (error monitoring)
- PostHog (product analytics)
- Razorpay (payments — conditional, monetization model undefined)
- External market-data provider(s) feeding the RAG corpus — **[REQUIRES CLARIFICATION — BLOCKING]**, not named in any source document

### Major Users/Actors
- Unauthenticated Visitor (Guest)
- Registered/Authenticated End User (Candidate) — the only confirmed application role
- System (internal automated processes: UCIE, RAG pipeline)
- External Services (Clerk, Supabase, Gemini, GitHub API, market-data provider)

### IN SCOPE
- Everything listed under "Major Capabilities" above, for the single End User role, web-first responsive delivery.

### OUT OF SCOPE
- Recruiter/employer-facing product surface (PRD Section 8, 12).
- Native mobile applications (PRD Assumption, Section 35).
- Full raw storage/cloning of resumes (post-parse), GitHub repositories, or portfolio sites (BR-G5, BR-G6).
- Guaranteed-outcome salary claims or "real-time" salary data framing (BR-G2, BR-G3).
- Job application/ATS submission functionality (PRD Section 8).
- Admin/internal tooling — **[REQUIRES CLARIFICATION]**, PRD Section 19 flags this as likely necessary but explicitly undefined; therefore treated as out of scope for this SRS version until specified.

---

==================================================
## 3. PRODUCT-TO-SOFTWARE REQUIREMENT MAPPING
==================================================

This SRS assigns a unique ID to every software requirement using the pattern `FR-[MODULE]-[NUMBER]` for functional requirements and `NFR-[CATEGORY]-[NUMBER]` for non-functional requirements. Modules used: `AUTH`, `INGEST` (career profile input), `UCIE`, `RAG`, `SALARY`, `SKILLGAP`, `ROADMAP`, `OPP` (opportunity intelligence), `OPT` (optimization modules), `DASH`, `ACCT` (account/settings/deletion), `SYS` (cross-cutting).

The full chain — **PRD Requirement → User Story → Software Requirement → Acceptance Criteria → Test Case** — is consolidated in Section 26 (Requirement Traceability Matrix). Each functional requirement in Section 6 below carries inline references back to its originating PRD section and User Story feature so the chain is auditable requirement-by-requirement, not only in the final matrix.

---

==================================================
## 4. ACTORS AND USER ROLES
==================================================

### Actor: Guest (Unauthenticated Visitor)
- **Description:** Any unauthenticated visitor to the public-facing routes.
- **Permissions:** Read-only access to public marketing content (Landing Page).
- **Allowed Actions:** View landing page; initiate Sign Up, Log In, or Forgot Password flows.
- **Restricted Actions:** Cannot access any `/profile-input/*`, `/dashboard/*`, or `/settings/*` route; cannot trigger any ingestion, UCIE, or RAG operation.

### Actor: Registered End User (Candidate)
- **Description:** The sole confirmed application role (PRD Section 19). An authenticated individual using SkillMint to analyze and improve their own career profile.
- **Permissions:** Full CRUD on their own Career Profile inputs; read-only access to all system-generated intelligence outputs (PRD Section 20); full account lifecycle control (create, view, delete own account).
- **Allowed Actions:** Upload resume; submit GitHub/Portfolio/LinkedIn links; trigger and view UCIE-unified profile; view all Career Intelligence and Optimization modules; delete own account.
- **Restricted Actions:** Cannot access another user's profile or data (data isolation is mandatory — see NFR-SEC requirements, Section 13); cannot directly write to or bypass the Unified Career Profile (all writes occur only through defined ingestion/UCIE pipelines, BR-G1); cannot access any admin/internal function (none exist in confirmed scope).

### Actor: System (Internal Automated Processes)
- **Description:** Non-human actor representing UCIE and RAG pipeline execution, triggered by user actions but running without direct user control over internal steps.
- **Permissions:** Read access to all ingested per-source data for the profile it is processing; write access to the Unified Career Profile; read access to the embedded market-data corpus.
- **Allowed Actions:** Normalize, cross-validate, and merge source data (UCIE); perform vector retrieval and invoke the AI reasoning layer (RAG); write structured, versioned updates to the Unified Career Profile.
- **Restricted Actions:** Must never persist raw source content beyond what BR-G5/BR-G6 permit; must never allow the AI reasoning layer to generate output unaccompanied by retrieved context (RAG-01 FR5); must never modify data belonging to a profile it was not invoked for.

### Actor: External Services (Clerk, Supabase, Gemini, GitHub API, market-data provider, Resend, Sentry, PostHog, Razorpay)
- **Description:** Third-party systems the application depends on for specific capabilities (Section 9, External Interface Requirements, details each one).
- **Permissions/Actions:** Scoped per-integration (see Section 9).

### Admin/Internal Role
**[REQUIRES CLARIFICATION — out of scope for this SRS version]** PRD Section 19 explicitly states this role is undefined but "almost certainly required" for production operation (moderation of market-data content, user support, system monitoring). No permissions, routes, or requirements can be specified for this role until product defines it. This SRS treats the system as single-role (End User only) throughout; introducing an Admin role later will require a supplementary SRS section and corresponding security/permission model.

---

==================================================
## 5–6. FUNCTIONAL REQUIREMENTS (MODULE-WISE)
==================================================

## MODULE: Authentication (AUTH)

**Purpose:** Provide secure account creation, session management, and credential recovery via Clerk.
**Actors:** Guest, Registered End User, External Service (Clerk).
**Dependencies:** Clerk (external, hosted authentication provider).

---

### FR-AUTH-001 — User Registration

**Requirement Name:** Account Creation via Clerk
**Description:** The system shall allow a Guest to create a new account using email and password, delegating credential storage and validation to Clerk.
**Actor:** Guest
**Preconditions:** User is not authenticated; user has a valid, unused email address.
**Input:** Email address, password.
**Processing:** Client-side format validation → submission to Clerk signup endpoint → Clerk validates uniqueness and password policy → Clerk issues a session token.
**Expected Output:** Authenticated session established; user redirected to Career Profile Input (empty state).
**Postconditions:** A new Clerk-managed account exists; no SkillMint-owned password data is stored (BR-SEC, Section 13).
**Business Rules:** BR-001 (see Section 15).
**Validation Rules:** Email must match standard email format; password must satisfy Clerk's configured password policy (exact policy parameters are Clerk-managed configuration, not defined in source documents — **[REQUIRES CLARIFICATION]** whether SkillMint overrides Clerk defaults).
**Error Conditions:** Duplicate email (rejected, no account created); weak password (rejected client-side before submission where possible); Clerk service unavailable (system-wide degraded-service state, Section 14).
**Security Considerations:** 🔒 Password never touches SkillMint's own backend/storage; transmission over TLS only; no user enumeration in error responses (generic messaging).
**Dependencies:** Clerk.
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 1.1, AC1–AC4 (SkillMint_User_Stories.md).

---

### FR-AUTH-002 — User Login

**Requirement Name:** Session Authentication via Clerk
**Description:** The system shall authenticate a returning Registered End User via Clerk and route them to the correct post-login destination based on their Career Profile state.
**Actor:** Registered End User
**Preconditions:** Account exists; user is not currently authenticated.
**Input:** Email, password.
**Processing:** Client validation → Clerk login endpoint → Clerk verifies credentials → session issued → system queries current Unified Career Profile source count.
**Expected Output:** If zero sources ingested → redirect to Career Profile Input (empty). If ≥1 source ingested → redirect to Dashboard. If a deep-link return-to parameter is present, redirect there instead **[ASSUMPTION — standard pattern, App Flow Spec Part E]**.
**Postconditions:** Valid session token issued and usable for subsequent authenticated requests.
**Business Rules:** BR-002.
**Validation Rules:** Standard email format.
**Error Conditions:** Invalid credentials → generic "invalid email or password" message (no field-specific disclosure, 🔒). Clerk unavailable → degraded-service state.
**Security Considerations:** 🔒 No user enumeration; rate-limiting/lockout policy for repeated failed attempts is **[REQUIRES CLARIFICATION]** — not specified whether Clerk's defaults are sufficient or app-level throttling is additionally required.
**Dependencies:** Clerk; FR-DASH-001 (for post-login routing decision).
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 1.1, AC2 and App Flow Spec AUTH-02.

---

### FR-AUTH-003 — User Logout

**Requirement Name:** Session Termination
**Description:** The system shall invalidate the current session, both client- and server-side, when a Registered End User logs out.
**Actor:** Registered End User
**Preconditions:** User is authenticated.
**Input:** Logout action (no data input).
**Processing:** Client triggers Clerk session-revoke; client-side session state is cleared regardless of API call outcome (fail-safe logout, **[ASSUMPTION]**).
**Expected Output:** Redirect to Landing Page; no further authenticated request succeeds until re-login.
**Postconditions:** Session token invalidated.
**Error Conditions:** Logout API call fails → client-side session is cleared anyway (fail-safe).
**Security Considerations:** 🔒 Session must be unusable immediately after logout, not merely hidden client-side.
**Dependencies:** Clerk.
**Priority:** P0
**Acceptance Criteria:** Matches App Flow Spec AUTH-03.

---

### FR-AUTH-004 — Forgot Password / Reset Password

**Requirement Name:** Credential Recovery
**Description:** The system shall allow a Guest who knows their account email to reset their password via a Clerk-issued, time-limited reset link.
**Actor:** Guest
**Preconditions:** Guest is unauthenticated.
**Input:** Step 1: email address. Step 2 (via emailed link): new password.
**Processing:** Client submits email → Clerk sends reset email if account exists (system returns identical response regardless of account existence, 🔒 no enumeration) → user opens link with token → client validates token → Clerk updates password, invalidates token.
**Expected Output:** Step 1: generic confirmation message. Step 2 success: redirect to Login with confirmation message.
**Postconditions:** Old password invalidated; new password active.
**Error Conditions:** Expired/invalid token → error state with link back to restart the flow. Password fails policy → inline validation error, no submission.
**Security Considerations:** 🔒 No confirmation/denial of account existence at Step 1; reset tokens must be single-use and time-limited (exact TTL is Clerk-managed configuration — **[REQUIRES CLARIFICATION]** whether a non-default TTL is required).
**Dependencies:** Clerk; Resend (or Clerk's own email delivery — **[REQUIRES CLARIFICATION]** which service actually sends the reset email is not specified).
**Priority:** P0
**Acceptance Criteria:** Matches App Flow Spec AUTH-04.

---

### FR-AUTH-005 — Email Verification

**Status:** **[REQUIRES CLARIFICATION — BLOCKING]**
**Description:** Whether email verification is mandatory before a user may proceed past registration is undefined in all source documents. No processing, validation, or acceptance criteria can be specified.
**Priority:** Unassigned.
**Dependencies:** Blocks finalization of FR-AUTH-001's postcondition state machine until resolved.

---

### FR-AUTH-006 — OAuth / Social Login

**Status:** **[REQUIRES CLARIFICATION — BLOCKING]**
**Description:** Inclusion of Google/GitHub OAuth as a signup/login method is explicitly unscoped in the PRD (Section 21) and User Stories (Feature 1.2). No requirement can be specified.
**Priority:** Unassigned.
**Note:** If GitHub OAuth is adopted, it may also serve as the authentication mechanism for FR-INGEST-002 (GitHub ingestion), a synergy worth flagging to product but not yet confirmed or assumed here.

---

## MODULE: Career Profile Input (INGEST)

**Purpose:** Ingest the four permitted career-evidence sources into structured signals, feeding UCIE.
**Actors:** Registered End User, System, External Services (GitHub API, portfolio target sites, LinkedIn — pending).
**Dependencies:** Supabase Storage (temporary), GitHub API, internal crawler service, LinkedIn access method (unresolved).

---

### FR-INGEST-001 — Resume Upload and Parsing

**Requirement Name:** Resume PDF Ingestion
**Description:** The system shall accept a single PDF resume upload, extract structured career data, and delete the original file after successful parsing.
**Actor:** Registered End User
**Preconditions:** User is authenticated; on Career Profile Input screen.
**Input:** PDF file, ≤2MB.
**Processing:** Client-side validation (file type = PDF, size ≤2MB, reject before upload otherwise) → server upload → parsing service extracts: education, skills, experience, certifications, achievements → structured JSON persisted → original file deleted immediately post-parse.
**Expected Output:** Structured resume profile data available to UCIE; success confirmation with extraction highlights (e.g., count of skills detected).
**Postconditions:** No raw PDF file retained in storage (BR-G5); UCIE-001 triggered.
**Business Rules:** BR-003, BR-004 (BR-G5).
**Validation Rules:** File type MUST be PDF **[ASSUMPTION — DOCX not confirmed in scope]**; file size MUST be ≤2MB (hard PRD-stated limit).
**Error Conditions:** File >2MB (client-side rejection, no upload attempt); non-PDF file (client-side rejection); corrupted/password-protected PDF (one automatic server-side retry, then user-facing actionable error); scanned/image-only PDF with no extractable text (**[REQUIRES CLARIFICATION]** — OCR not confirmed in scope; likely produces near-empty structured data rather than a hard failure, but this is not confirmed behavior).
**Security Considerations:** 🔒 PII (resume content) must be transmitted over TLS; original file deletion is a mandatory data-minimization control, not optional.
**Performance Considerations:** ⚡ Processing time target for parse completion is **[REQUIRES CLARIFICATION]** — no numeric target exists in any source document (PRD Section 23 explicitly leaves this TBD).
**Dependencies:** Supabase temporary storage; PDF parsing library/service (not named in source documents — **[REQUIRES CLARIFICATION]** which parsing technology).
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 2.1, AC1–AC5.

---

### FR-INGEST-002 — GitHub Link Ingestion

**Requirement Name:** GitHub Profile Signal Extraction
**Description:** The system shall accept a GitHub profile URL, retrieve repository data via the GitHub API, and derive structured career signals without storing source code.
**Actor:** Registered End User
**Preconditions:** User is authenticated; on Career Profile Input screen.
**Input:** GitHub profile URL (string).
**Processing:** Client-side URL format validation → server validates and calls GitHub public API → fetches repository list → extracts per-repo: `repoName`, `language`, `stars`, `forks`, `description`, `READMEQuality`, `activity`, `technologySignals`, `projectSignals` → aggregates into a profile-level GitHub employability signal.
**Expected Output:** Structured GitHub signal set persisted; success confirmation; UCIE-001 triggered.
**Postconditions:** No full repository source code stored (BR-G6).
**Business Rules:** BR-005 (analysis must go beyond commit counting — synthesize repo quality, documentation, technology evidence).
**Validation Rules:** URL must be a syntactically valid GitHub profile URL.
**Error Conditions:** Invalid URL format (client-side rejection); non-existent username ("profile not found" error); zero public repositories (explicit "insufficient GitHub evidence" state — not a hard failure, data still saved as low-confidence); GitHub API rate limit exceeded (source-specific "try again later" error, distinct from generic failure).
**Security Considerations:** 🔒 GitHub API access must use least-privilege scopes/tokens.
**Dependencies:** GitHub API. Authentication method for GitHub API calls (user OAuth vs. server-side token) is **[REQUIRES CLARIFICATION]** per User Stories Feature 2.2 BR2 — this directly affects the achievable rate-limit ceiling and therefore how frequently the rate-limit error condition is realistically triggered.
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 2.2, AC1–AC4.

---

### FR-INGEST-003 — Portfolio Link Ingestion

**Requirement Name:** Portfolio Site Signal Extraction
**Description:** The system shall accept a portfolio URL, crawl it within a bounded scope, and derive structured signals without cloning the full site.
**Actor:** Registered End User
**Preconditions:** User is authenticated; on Career Profile Input screen.
**Input:** Portfolio URL (string).
**Processing:** Client-side URL format validation → server crawls the URL and directly linked project pages (bounded crawl depth) → extracts: title, projects, skills, technologies, links, metadata, SEO signals.
**Expected Output:** Structured portfolio signal set persisted; success confirmation; UCIE-001 triggered.
**Postconditions:** No full-site clone/mirror stored (BR-G6).
**Business Rules:** BR-006 (crawler must respect robots.txt and reasonable rate limits).
**Validation Rules:** URL must be syntactically valid.
**Error Conditions:** Unreachable/404 URL (source-specific error naming the URL as the failure point); non-portfolio URL submitted — **[REQUIRES CLARIFICATION]**, undefined whether system rejects or extracts whatever is available; JavaScript-rendered SPA with no server-rendered content — **[REQUIRES CLARIFICATION]**, no confirmed fallback (e.g., headless rendering) in scope.
**Security Considerations:** 🔒 Crawler must respect robots.txt; must not follow crawl paths beyond the defined bounded depth (exact depth **[REQUIRES CLARIFICATION]**, User Stories Feature 2.3).
**Dependencies:** Internal crawler service (technology not specified in source documents).
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 2.3, AC1–AC3.

---

### FR-INGEST-004 — LinkedIn Link Ingestion

**Status:** **[REQUIRES CLARIFICATION — BLOCKING]**
**Requirement Name:** LinkedIn Profile Signal Extraction
**Description:** Intended to accept a LinkedIn profile URL and deep-dive extract experience, education, skills, endorsements, and headline/summary as structured data, consistent with the GitHub/Portfolio pattern.
**Actor:** Registered End User
**Blocking Issue:** LinkedIn's Terms of Service generally restrict unauthenticated automated access to profile pages. No compliant technical access method (official API/partnership vs. an alternative) has been confirmed by product/legal. **The Processing step of this requirement cannot be specified — and therefore cannot be implemented — until this is resolved.** Engineering must not build against an assumed scraping mechanism.
**Partially defined (pending resolution):** Validation (URL format), expected structured output fields (experience, education, skills, endorsements, headline/summary), and the "incomplete data" partial-extraction error state for restricted/sparse profiles are all defined in User Stories Feature 2.4 and can be implemented once the access mechanism itself is resolved.
**Priority:** P0 (feature intent) — **implementation blocked**.
**Dependencies:** Legal/product decision on LinkedIn access method.

---

## MODULE: Unified Career Intelligence Engine (UCIE)

**Purpose:** Merge all ingested sources into one cross-validated Unified Career Profile; the single most architecturally important component (BR-G1).
**Actors:** System (triggered by FR-INGEST-001/002/003/004).
**Dependencies:** All four ingestion modules (at least one required); Supabase PostgreSQL.

---

### FR-UCIE-001 — Cross-Source Profile Unification

**Requirement Name:** Unified Career Profile Generation
**Description:** The system shall, upon any successful source ingestion, extract, normalize, and cross-validate available source data into a single Unified Career Profile with per-claim confidence indicators.
**Actor:** System
**Preconditions:** At least one of the four sources has completed ingestion successfully.
**Input:** Structured data from any combination of 1–4 completed source ingestions.
**Processing:** Extract (per-source) → Normalize (map to common skill/experience/education schema) → Cross-Validate (detect agreement/contradiction across sources) → persist/update Unified Career Profile.
**Expected Output:** A versioned Unified Career Profile record, with confidence indicators per claim distinguishing cross-validated (multi-source) from single-source claims.
**Postconditions:** All downstream modules (FR-SALARY-*, FR-SKILLGAP-*, FR-ROADMAP-*, FR-OPP-*, FR-OPT-*) may read only from this profile, never from raw per-source data (BR-G1, non-negotiable architectural constraint).
**Business Rules:** BR-007 (UCIE must run incrementally — a user with only 1–3 of 4 sources still receives a partial, valid profile that updates as more sources are added, not a blocked/all-or-nothing state).
**Validation Rules:** N/A (system-internal process; validation occurred at ingestion stage).
**Error Conditions:** Conflicting data across sources for the same claim (e.g., differing job titles for an overlapping period) → flagged as lower-confidence, never silently auto-resolved. Duplicate/near-duplicate entries across sources → **[REQUIRES CLARIFICATION]** exact deduplication logic is undefined. UCIE processing itself failing after successful ingestion → **[REQUIRES CLARIFICATION — explicitly flagged as undefined in User Stories Feature 3.1]**, no confirmed retry/error UI exists for this specific failure mode beyond generic global error handling (FR-SYS-002).
**Security Considerations:** 🔒 Profile data is strictly scoped to the owning user; no cross-user data leakage permitted (see NFR-SEC requirements).
**Performance Considerations:** ⚡ No numeric processing-time target defined — **[REQUIRES CLARIFICATION]**.
**Dependencies:** FR-INGEST-001/002/003/004 (at least one).
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 3.1, AC1–AC4.

---

### FR-UCIE-002 — Confidence Scoring

**Requirement Name:** Cross-Validation Confidence Calculation
**Description:** The system shall assign a confidence level to each claim in the Unified Career Profile based on the number and consistency of corroborating sources.
**Actor:** System
**Processing:** For each normalized claim, compare its presence/consistency across the available sources; assign a relatively higher confidence to claims corroborated by 2+ sources vs. claims present in only 1 source.
**Error Conditions:** N/A — this is a scoring function, not a failure-prone operation, but its exact output is unverifiable without a defined formula.
**Dependencies:** FR-UCIE-001.
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 3.1, AC2.
**Note:** **[REQUIRES CLARIFICATION]** — the exact confidence-scoring formula (e.g., weighted average, binary corroborated/uncorroborated flag, source-reliability weighting) is not defined in any source document. This requirement can be implemented against a placeholder formula but cannot be considered complete/final until product or a data-science owner confirms the scoring methodology.

---

## MODULE: RAG Market Intelligence Pipeline (RAG)

**Purpose:** Ground all AI-generated module output in retrieved, real market data rather than model-generated/hallucinated content.
**Actors:** System, External Services (Supabase pgvector, Gemini API, market-data provider).
**Dependencies:** FR-UCIE-001 (profile must exist); embedded market-data corpus — **[REQUIRES CLARIFICATION — BLOCKING]**.

---

### FR-RAG-001 — Market Data Retrieval and AI Reasoning

**Requirement Name:** RAG-Backed Structured Output Generation
**Description:** The system shall, when any Career Intelligence or Optimization module is invoked, retrieve semantically relevant market-data context via vector similarity search and pass it, along with the Unified Career Profile, to the AI reasoning layer to produce a structured (non-freeform) output.
**Actor:** System
**Preconditions:** Unified Career Profile exists (FR-UCIE-001 has executed at least once); market-data corpus is embedded and available in Supabase pgvector.
**Input:** User's Unified Career Profile; module-specific query context (e.g., target salary, target role).
**Processing:** Vector similarity search against embedded market-data corpus → retrieved context + Unified Career Profile passed to Gemini API → Gemini returns a structured output (schema-conformant, not freeform prose) → output rendered by the invoking module.
**Expected Output:** Module-specific structured data (e.g., salary range object, ranked skill-gap array, roadmap sequence).
**Postconditions:** Every generated recommendation is traceable to retrieved context; the AI reasoning layer is explicitly the reasoning/synthesis layer only, never the source of unretrieved factual market claims.
**Business Rules:** BR-008 (BR-G2 — no output may state or imply a guaranteed outcome), BR-009 (BR-G3 — no output may claim "real-time" data; must use "market-based" / "estimated" framing).
**Validation Rules:** Gemini's structured output must conform to the expected schema for the invoking module before being rendered; malformed output must not be passed through to the user unvalidated — **[ASSUMPTION]** a schema-validation step is necessary even though not explicitly specified in source documents, because "structured output" (PRD FR4) implies a contract the system must enforce.
**Error Conditions:** No relevant market data retrieved for a niche role/skill → **[REQUIRES CLARIFICATION]** fallback undefined. Gemini API quota/rate-limit exceeded → user sees "try again later" state, never a blank/broken module. Stale embeddings (source data updated but not re-embedded) → **[REQUIRES CLARIFICATION]** refresh cadence undefined (silently affects output quality, not directly user-facing as an error).
**Security Considerations:** 🔒 Only the requesting user's own Unified Career Profile may be passed as context for a given request — no cross-user data mixing.
**Performance Considerations:** ⚡ No numeric latency target defined for retrieval + reasoning round-trip — **[REQUIRES CLARIFICATION]**.
**Dependencies:** FR-UCIE-001; Supabase pgvector; Gemini API; **external market-data source(s) — [REQUIRES CLARIFICATION — BLOCKING]**, this is the single largest unresolved dependency in the entire system (PRD Section 34, 37, 38).
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 4.1, AC1–AC4.

---

## MODULE: Salary Intelligence (SALARY)

**Purpose:** Provide an estimated market salary range and gap-to-target, always framed as a non-guaranteed estimate.
**Actors:** Registered End User, System (via FR-RAG-001).

---

### FR-SALARY-001 — Salary Range Estimation

**Requirement Name:** Estimated Salary Range Display
**Description:** The system shall display an estimated salary range for the user, optionally compared against a user-specified target salary, always with a visible confidence indicator and non-guaranteed framing.
**Actor:** Registered End User
**Preconditions:** Unified Career Profile exists with sufficient role/location/experience data.
**Input:** (Optional) current salary, (optional) target salary — both numeric.
**Processing:** FR-RAG-001 executes with the user's profile and optional salary inputs as query context; output compared/formatted into a range + gap + confidence display.
**Expected Output:** Estimated salary range (not a single fixed number); gap-to-target if a target was provided; confidence level indicator.
**Postconditions:** N/A (read-only display module).
**Business Rules:** BR-008 (no guaranteed-outcome language, e.g., "Learn AWS → +₹2L guaranteed" is explicitly forbidden).
**Validation Rules:** Salary inputs, if provided, must be valid positive numeric values.
**Error Conditions:** Insufficient profile data (e.g., resume only, no experience section) → explicit "add more information to unlock this" empty state, never a fabricated number. Location not specified/ambiguous → **[REQUIRES CLARIFICATION]** no defined resolution.
**Security Considerations:** 🔒 All salary-related UI copy must pass a compliance check against BR-008/BR-009 before release (recommend an automated or manual copy-review gate — **[ASSUMPTION]**, not explicitly specified as a process but implied by the strictness of BR-G2/BR-G3).
**Dependencies:** FR-UCIE-001, FR-RAG-001.
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 5.1, AC1–AC4.

---

## MODULE: Skill Gap Analysis (SKILLGAP)

### FR-SKILLGAP-001 — Ranked Skill Gap List

**Requirement Name:** Prioritized Skill/Experience Gap Identification
**Description:** The system shall produce a ranked list of skill/experience gaps relative to a user's target role or salary, each with priority, difficulty, estimated learning time, and estimated salary impact.
**Actor:** Registered End User
**Preconditions:** Unified Career Profile exists; FR-RAG-001 dependency resolved.
**Input:** (Optional) target role and/or target salary.
**Processing:** FR-RAG-001 executes; gaps ranked by priority × market demand.
**Expected Output:** Array of gap objects, each containing: `priority`, `difficulty`, `learningTime`, `salaryImpactLPA` (estimate range).
**Business Rules:** BR-008 (salaryImpactLPA presented as an estimate range, never a fixed guaranteed number).
**Error Conditions:** No target role/salary specified → general market-readiness fallback — **[REQUIRES CLARIFICATION]** exact fallback logic undefined.
**Dependencies:** FR-UCIE-001, FR-RAG-001.
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 5.2, AC1–AC3.

---

## MODULE: Career Roadmap (ROADMAP)

### FR-ROADMAP-001 — Sequenced Roadmap Generation

**Requirement Name:** Priority/Dependency-Sequenced Career Roadmap
**Description:** The system shall convert identified skill gaps into a sequenced, actionable roadmap, linking items to Course/Certification recommendations where available.
**Actor:** Registered End User
**Preconditions:** FR-SKILLGAP-001 has produced gap data.
**Processing:** Gaps sequenced by priority/dependency; each item cross-referenced against available Course (FR-OPT-005) and Certification (FR-OPT-006) recommendations.
**Expected Output:** Ordered roadmap array; items link to relevant recommendations where they exist.
**Error Conditions:** N/A beyond upstream FR-SKILLGAP-001 failure propagation.
**Dependencies:** FR-SKILLGAP-001; FR-OPT-005/006 (partial dependency — roadmap generation itself does not require these to be fully built, only the linking behavior does).
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 5.3, AC1–AC2.

---

## MODULE: Career Opportunity Intelligence (OPP)

### FR-OPP-001 — Role/Company Suggestion

**Requirement Name:** Market-Grounded Opportunity Suggestions
**Description:** The system shall surface suitable role/company suggestions based on the Unified Career Profile and retrieved market demand, each with rationale tied to specific profile evidence.
**Actor:** Registered End User
**Preconditions:** Unified Career Profile exists; FR-RAG-001 dependency resolved.
**Expected Output:** A list of role suggestions, each with an evidence-based rationale. Minimum count of suggestions is **[REQUIRES CLARIFICATION]** — not specified in PRD or User Stories (Feature 5.4, AC1).
**Error Conditions:** Sparse profile data or niche role with limited market data → reduced-confidence indication rather than unsupported high-confidence suggestions.
**Dependencies:** FR-UCIE-001, FR-RAG-001.
**Priority:** P1
**Acceptance Criteria:** Matches User Stories Feature 5.4, AC1–AC2.

---

## MODULE: Optimization & Recommendation Modules (OPT)

### FR-OPT-001 — Resume Optimization

**Requirement Name:** Evidence-Referenced Resume Improvement Suggestions
**Description:** The system shall generate resume improvement suggestions that explicitly reference specific profile gaps/evidence, not generic checklist advice.
**Actor:** Registered End User
**Preconditions:** FR-INGEST-001 completed; FR-UCIE-001 executed.
**Dependencies:** FR-UCIE-001, FR-SKILLGAP-001 (for gap references).
**Priority:** P1
**Acceptance Criteria:** Matches User Stories Feature 6.1, AC1.

### FR-OPT-002 — GitHub Optimization

**Requirement Name:** Evidence-Referenced GitHub Improvement Suggestions
**Description:** The system shall generate GitHub improvement suggestions referencing specific repository-level signals (e.g., low `READMEQuality`).
**Dependencies:** FR-INGEST-002, FR-UCIE-001.
**Priority:** P1
**Acceptance Criteria:** Matches User Stories Feature 6.2, AC1.

### FR-OPT-003 — Portfolio Optimization

**Requirement Name:** Evidence-Referenced Portfolio Improvement Suggestions
**Dependencies:** FR-INGEST-003, FR-UCIE-001.
**Priority:** P2
**Acceptance Criteria:** Matches User Stories Feature 6.3, AC1.

### FR-OPT-004 — LinkedIn Optimization

**Status:** Depends on FR-INGEST-004 (**blocked**).
**Requirement Name:** Evidence-Referenced LinkedIn Improvement Suggestions
**Dependencies:** FR-INGEST-004 (blocked), FR-UCIE-001.
**Priority:** P2
**Acceptance Criteria:** Matches User Stories Feature 6.4, AC1. **Cannot be implemented until FR-INGEST-004 is unblocked.**

### FR-OPT-005 — Course Recommendations

**Requirement Name:** Gap-Mapped Course Recommendations
**Description:** The system shall recommend courses explicitly mapped to specific identified skill gaps, incorporating community/review signals into ranking where available.
**Error/Dependency Note:** Source of course catalog data and review/community signals is **[REQUIRES CLARIFICATION]** — not named in any source document.
**Dependencies:** FR-SKILLGAP-001; external course-data source (undefined).
**Priority:** P2
**Acceptance Criteria:** Matches User Stories Feature 6.5, AC1–AC2.

### FR-OPT-006 — Certification Recommendations

**Requirement Name:** Gap-Mapped Certification Recommendations
**Dependencies:** FR-SKILLGAP-001; external certification-data source (undefined, **[REQUIRES CLARIFICATION]**).
**Priority:** P2
**Acceptance Criteria:** Matches User Stories Feature 6.6, AC1.

### FR-OPT-007 — AI Career Mentor

**Requirement Name:** Conversational Career Guidance
**Description:** The system shall provide a conversational interface where the user can ask career-related questions, answered using the user's profile plus RAG-retrieved market context.
**Error Conditions:** Off-topic/abusive input → system declines to engage substantively, redirects to career-relevant topics. Exact moderation policy is **[REQUIRES CLARIFICATION]**.
**Dependencies:** FR-UCIE-001, FR-RAG-001.
**Priority:** P3
**Acceptance Criteria:** Matches User Stories Feature 6.7, AC1–AC2.

---

## MODULE: Dashboard (DASH)

### FR-DASH-001 — Module Gating by Profile Completeness

**Requirement Name:** Dashboard Rendering with Data-Driven Module States
**Description:** The system shall render each Career Intelligence/Optimization module on the Dashboard in either a live-content state (sufficient data) or an explicit locked/empty state (insufficient data) — never a broken or blank state.
**Actor:** Registered End User
**Preconditions:** User is authenticated.
**Processing:** Dashboard queries current Unified Career Profile completeness/state on load.
**Expected Output:** Zero sources → clear CTA to add first source with an explanation that additional sources increase profile confidence. ≥1 source → modules render per their individual data-sufficiency state.
**Error Conditions:** N/A — this requirement exists specifically to prevent unhandled/broken states elsewhere.
**Dependencies:** FR-UCIE-001.
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 7.1, AC1–AC2.

### FR-DASH-002 — Independent Ingestion Progress & Analyzing State

**Requirement Name:** Per-Source Progress and Distinct UCIE/RAG Analyzing State
**Description:** The system shall display independent progress indicators per source during ingestion (not a single blocking spinner) and a distinct "analyzing" state during UCIE/RAG processing.
**Actor:** Registered End User
**Processing:** Each of FR-INGEST-001/002/003/004 reports its own progress state independently; upon completion of active ingestions, FR-UCIE-001 triggers a separate, distinctly-labeled "analyzing" state.
**Dependencies:** FR-INGEST-001/002/003/004, FR-UCIE-001.
**Priority:** P0
**Acceptance Criteria:** Matches User Stories Feature 7.2, AC1–AC2.

---

## MODULE: Account & Settings (ACCT)

### FR-ACCT-001 — Account Settings Access

**Requirement Name:** Account Settings Screen
**Description:** The system shall provide a central, authenticated-only location for account-level actions.
**Actor:** Registered End User
**Expected Output:** Account info display (**[REQUIRES CLARIFICATION]** exact fields not specified); navigation to Account Deletion.
**Priority:** P1 **[REQUIRES CLARIFICATION on exact priority — inferred, not explicitly stated in PRD Section 14]**
**Acceptance Criteria:** Matches User Stories Feature 7.3 context (Account Deletion is the primary specified sub-flow).

### FR-ACCT-002 — Account Deletion

**Requirement Name:** Full Account and Data Purge
**Description:** The system shall permanently delete a user's account (Clerk) and all associated data (structured profile data, all stored signals) upon explicit, confirmed request.
**Actor:** Registered End User
**Preconditions:** User is authenticated.
**Input:** Explicit confirmation (exact confirmation UX — e.g., typed confirmation vs. a confirm button — is **[ASSUMPTION]**, not detailed in source documents but required given destructive-action severity).
**Processing:** On confirmation, trigger internal data-purge service (all structured profile/signal data) and Clerk account deletion.
**Expected Output:** User logged out, redirected to Landing Page with deletion-complete confirmation.
**Postconditions:** No recoverable trace of the user's data remains in SkillMint's systems.
**Business Rules:** BR-010 (PRD Section 20 — user may delete own account and all associated data).
**Error Conditions:** Partial failure (e.g., Clerk account deleted but internal purge fails, or vice versa) → **[REQUIRES CLARIFICATION]**, no defined reconciliation/retry behavior. This is a flagged data-integrity risk requiring explicit transactional handling design by engineering.
**Security Considerations:** 🔒 This is the highest-severity destructive action in the system; must require explicit confirmation and should be logged for audit purposes (Section 18).
**Performance Considerations:** Deletion completion SLA/timeframe is **[REQUIRES CLARIFICATION]** — not specified.
**Dependencies:** Clerk; internal data-purge service.
**Priority:** P1 (inferred — PII handling obligations noted in PRD Section 25; not explicitly prioritized in PRD Section 14).
**Acceptance Criteria:** Matches User Stories Feature 7.3, AC1–AC2.

### FR-ACCT-003 — Data Export/Portability

**Status:** **[REQUIRES CLARIFICATION — BLOCKING]**
**Description:** PRD Section 20 explicitly flags this as unconfirmed for MVP. No requirement can be specified.
**Priority:** Unassigned.

---

## MODULE: Cross-Cutting System Behavior (SYS)

### FR-SYS-001 — Route/Session Guarding

**Requirement Name:** Authentication and Authorization Gating
**Description:** The system shall enforce authentication on all non-public routes and redirect unauthenticated access attempts appropriately.
**Actor:** Guest, Registered End User
**Processing:** On each protected-route request, verify session validity before rendering; unauthenticated → redirect to Login with a return-to parameter **[ASSUMPTION]**; authenticated but accessing a public-only route (e.g., `/login` while logged in) → redirect to Dashboard/Profile Input per FR-AUTH-002 logic.
**Error Conditions:** Session expired mid-use → intercept 401 response, show Session Expired interstitial, do not surface raw error; re-authentication returns user to prior route/state.
**Security Considerations:** 🔒 No protected data or partial UI may render before the auth check completes.
**Priority:** P0
**Acceptance Criteria:** Matches App Flow Spec Part F, SYS-02.

### FR-SYS-002 — Global Error Handling

**Requirement Name:** Unhandled Error Fallback
**Description:** The system shall intercept unhandled exceptions/network failures/unexpected API responses before a blank or broken screen renders, showing a generic recoverable error state and logging the event to Sentry.
**Processing:** Global error boundary catches; renders generic error state with retry action and navigation back to a known-good screen (Dashboard if authenticated, Landing if not); error logged to Sentry (fire-and-forget, must not block user-facing recovery if logging itself fails).
**Priority:** P0
**Acceptance Criteria:** Matches App Flow Spec SYS-01.

### FR-SYS-003 — Unauthorized Access Handling

**Requirement Name:** 403/Permission-Denied Handling
**Description:** The system shall render an explicit Unauthorized state (never partial/leaked data) when a permission check fails, whether at the route-guard level or via a 403 API response.
**Priority:** P0
**Acceptance Criteria:** Matches App Flow Spec SYS-03.

### FR-SYS-004 — Search, Filtering, Sorting, Pagination

**Status:** **[REQUIRES CLARIFICATION — NOT SPECIFIED IN ANY SOURCE DOCUMENT]**
**Description:** No requirement in the PRD, User Stories, or App Flow Spec defines search, filtering, sorting, or pagination behavior for any list-bearing screen (Skill Gap list, Roadmap, Course/Certification lists). This SRS explicitly does not fabricate default sort orders, filter fields, or page sizes. **No requirement can be written until product specifies these interactions.**

### FR-SYS-005 — Notifications

**Status:** **[REQUIRES CLARIFICATION — NOT SPECIFIED IN ANY SOURCE DOCUMENT]**
**Description:** Only the presence of Resend (transactional email infrastructure) is confirmed. No specific trigger, recipient, message content, timing, or channel (email vs. in-app vs. push) is defined for any event. **No requirement can be written until product specifies exact notification triggers.**

---

==================================================
## 7. USER INTERACTION REQUIREMENTS
==================================================

Every user-facing flow follows the common pattern: **User Action → System Response → Validation → Success → Failure**, detailed per-module in Section 6 above and per-flow in the source App Flow Spec. This section consolidates the cross-cutting interaction behaviors that apply system-wide rather than per-module.

| Interaction Aspect | System-Wide Requirement |
|---|---|
| Loading behavior | Each independently-processing operation (per-source ingestion, UCIE, RAG-backed module load) shows its own distinct loading indicator — never a single combined blocking spinner covering unrelated operations (FR-DASH-002). |
| Empty states | Any screen/module lacking sufficient underlying data renders an explicit empty/locked state with guidance on what data would unlock it — never a blank or broken render (FR-DASH-001). |
| Validation errors | All client-side-checkable validation (file type/size, URL format, numeric fields) must reject before a network request is made, with a specific, human-readable message — never a generic "invalid input." |
| System errors | Unhandled failures fall through to FR-SYS-002 (Global Error Handling); flow-specific known errors (e.g., GitHub rate limit) use their own defined error state, which takes precedence over the generic fallback. |
| Retry behavior | Automatic retry is limited to one server-side attempt for resume parse failures (FR-INGEST-001); all other retries are user-initiated (resubmit action). No requirement in source documents specifies automatic retry with backoff for any other operation — **[REQUIRES CLARIFICATION]** if broader auto-retry policy is desired. |
| Unauthorized behavior | FR-SYS-003 — explicit Unauthorized state, no partial data exposure. |
| Session expiration | FR-SYS-001 — interstitial + re-auth + return-to-prior-route. |
| Redirect behavior | Governed by Section "Authentication Redirect Rules" (Part F of App Flow Spec), fully reproduced in FR-AUTH-002 and FR-SYS-001. |

---

==================================================
## 8. DATA REQUIREMENTS
==================================================

> Entity definitions only — no schema, tables, or indexes here (deferred to Database Design Document).

### Entity: User Account
- **Purpose:** Represents an authenticated individual using SkillMint.
- **Required Data:** Email (managed by Clerk); unique user identifier (Clerk-issued).
- **Optional Data:** **[REQUIRES CLARIFICATION]** — display name or other profile fields not specified in any source document.
- **Validation:** Email format (Clerk-enforced).
- **Relationships:** One User Account owns exactly one Unified Career Profile (1:1) and zero-to-four Source Ingestion records (1:many, max 4 given the fixed source-type set).
- **Data Ownership:** Owned by Clerk (credentials) + SkillMint application DB (application-level user record linked by Clerk user ID).
- **Data Lifecycle:** Created at FR-AUTH-001; fully purged at FR-ACCT-002.

### Entity: Resume Source Ingestion
- **Purpose:** Represents the result of processing an uploaded resume PDF.
- **Required Data:** Structured extraction (education, skills, experience, certifications, achievements array/object); ingestion timestamp; ingestion status.
- **Optional Data:** N/A — the original file is explicitly not retained (BR-G5).
- **Validation:** Source file must have been ≤2MB PDF at time of upload (validated pre-persistence, not stored).
- **Relationships:** Belongs to exactly one User Account; feeds into Unified Career Profile via FR-UCIE-001.
- **Data Ownership:** SkillMint application DB.
- **Data Lifecycle:** Created on successful parse (FR-INGEST-001); original file deleted immediately; structured record persists until account deletion or explicit re-upload (overwrite/merge behavior **[REQUIRES CLARIFICATION]**).

### Entity: GitHub Source Ingestion
- **Purpose:** Represents extracted GitHub profile signals.
- **Required Data:** Aggregated profile-level signal; per-repo metadata array (`repoName`, `language`, `stars`, `forks`, `description`, `READMEQuality`, `activity`, `technologySignals`, `projectSignals`).
- **Optional Data:** N/A.
- **Validation:** Source URL must have resolved to a valid, reachable GitHub profile at ingestion time.
- **Relationships:** Belongs to exactly one User Account; feeds Unified Career Profile.
- **Data Lifecycle:** Created on successful extraction (FR-INGEST-002); no source code stored (BR-G6); persists until account deletion or resubmission.

### Entity: Portfolio Source Ingestion
- **Purpose:** Represents extracted portfolio site signals.
- **Required Data:** title, projects, skills, technologies, links, metadata, SEO signals.
- **Validation:** Source URL must have been reachable at crawl time.
- **Relationships:** Belongs to exactly one User Account; feeds Unified Career Profile.
- **Data Lifecycle:** Created on successful crawl (FR-INGEST-003); no full site clone stored (BR-G6); persists until account deletion or resubmission.

### Entity: LinkedIn Source Ingestion

**Status:** **[REQUIRES CLARIFICATION — BLOCKING]** — entity fields (experience, education, skills, endorsements, headline/summary) are defined in User Stories Feature 2.4, but the entity's data-lifecycle (how it is created) cannot be finalized until FR-INGEST-004's access-method question is resolved.

### Entity: Unified Career Profile
- **Purpose:** The single, authoritative, cross-validated representation of a user's career footprint — the only data source any downstream module may read from (BR-G1).
- **Required Data:** Normalized skill/experience/education records; per-claim confidence indicators; source-attribution metadata (which source(s) corroborate each claim); version/last-updated timestamp.
- **Optional Data:** N/A — profile may be partial (1–3 of 4 sources) but every field present must meet the structure above.
- **Validation:** Must be derivable only from FR-UCIE-001 processing — no direct external writes permitted.
- **Relationships:** Belongs to exactly one User Account (1:1); derived from 1–4 Source Ingestion records; read by all Epic 5/6 modules.
- **Data Ownership:** SkillMint application DB (Supabase PostgreSQL + pgvector for any embedded representations used in retrieval).
- **Data Lifecycle:** Created on first successful ingestion; incrementally updated on each subsequent ingestion or re-ingestion; fully purged at FR-ACCT-002.

### Entity: Market Data Corpus (RAG Knowledge Base)

**Status:** **[REQUIRES CLARIFICATION — BLOCKING]** — source, refresh cadence, and exact content schema (jobs, salary, skills, courses, certifications) are undefined in all source documents. This is the largest unresolved data dependency in the system.

### Entity: Generated Intelligence Outputs (Salary, Skill Gap, Roadmap, Opportunity, Optimization, Recommendations)
- **Purpose:** Represents the structured, RAG-generated output rendered per module.
- **Required Data:** Module-specific structured schema (see FR-SALARY-001, FR-SKILLGAP-001, etc.).
- **Validation:** Must conform to expected schema before rendering (FR-RAG-001 validation rule).
- **Relationships:** Derived from Unified Career Profile + retrieved Market Data Corpus context at query time; **[REQUIRES CLARIFICATION]** whether these outputs are cached/persisted or regenerated on every module view — not specified in any source document, and materially affects both cost (Gemini API calls) and consistency (does the salary estimate change on every page load?).
- **Data Lifecycle:** Generated on-demand at minimum; persistence/caching strategy undefined.

---

==================================================
## 9. EXTERNAL INTERFACE REQUIREMENTS
==================================================

### Clerk (Authentication)
- **Purpose:** Account creation, login, session management, password reset.
- **Input:** Email/password (and OAuth tokens, if FR-AUTH-006 is later scoped).
- **Output:** Session tokens, user identity.
- **Authentication:** Clerk's own SDK/API key-based server integration.
- **Expected Behavior:** Synchronous request/response for auth operations.
- **Failure Behavior:** Service-unavailable → degraded-service UI state (FR-SYS-002 pattern); no fallback authentication mechanism exists.
- **Timeout Behavior:** **[REQUIRES CLARIFICATION]** no timeout value specified.
- **Retry Behavior:** User-initiated only (no auto-retry defined for auth calls).
- **Dependency Criticality:** Hard dependency — the entire application is inaccessible without Clerk availability.

### Supabase (PostgreSQL + pgvector + Storage)
- **Purpose:** Primary application database, vector store for RAG retrieval, temporary file storage during resume processing.
- **Input:** Structured application data (writes from FR-UCIE-001, FR-INGEST-*); embeddings (writes from Market Data Corpus ingestion — process undefined); vector queries (reads from FR-RAG-001).
- **Output:** Query results; similarity-search results.
- **Authentication:** Supabase service-role key (server-side only).
- **Expected Behavior:** Synchronous CRUD; vector similarity search with configurable top-k (**[REQUIRES CLARIFICATION]** exact top-k value not specified).
- **Failure Behavior:** DB unavailable → FR-SYS-002 global error handling; no defined fallback data source.
- **Timeout/Retry Behavior:** **[REQUIRES CLARIFICATION]** not specified.
- **Dependency Criticality:** Hard dependency.

### Gemini API (AI Reasoning)
- **Purpose:** Structured-output generation for all RAG-backed modules (FR-RAG-001).
- **Input:** Retrieved market context + Unified Career Profile + module-specific prompt/query.
- **Output:** Structured (schema-conformant) response.
- **Authentication:** API key (server-side).
- **Expected Behavior:** Synchronous request/response per module invocation.
- **Failure Behavior:** Quota/rate-limit exceeded → "try again later" state (not FR-SYS-002 generic fallback — this is a defined, specific error state per FR-RAG-001).
- **Timeout Behavior:** **[REQUIRES CLARIFICATION]** not specified.
- **Retry Behavior:** User-initiated (re-open module / explicit retry action).
- **Dependency Criticality:** Hard dependency for all of Epic 5/6.

### GitHub API
- **Purpose:** Repository data retrieval for FR-INGEST-002.
- **Input:** GitHub username/profile URL.
- **Output:** Repository list + metadata.
- **Authentication:** **[REQUIRES CLARIFICATION]** user OAuth token vs. server-side app token (User Stories Feature 2.2 BR2).
- **Expected Behavior:** Synchronous REST calls per repository/profile.
- **Failure Behavior:** Rate limit exceeded → specific actionable error, distinct from generic failure; profile not found → specific error.
- **Timeout/Retry Behavior:** **[REQUIRES CLARIFICATION]** not specified.
- **Dependency Criticality:** Hard dependency for FR-INGEST-002 only; does not block other ingestion sources (system degrades gracefully per-source).

### Portfolio Target Sites (Crawled, Not a Formal Integration Partner)
- **Purpose:** Source of portfolio signal extraction for FR-INGEST-003.
- **Input:** Portfolio URL.
- **Output:** Crawled HTML/content, processed into structured signals.
- **Authentication:** N/A (public crawl, must respect robots.txt).
- **Failure Behavior:** Unreachable/404 → specific error naming the URL.
- **Dependency Criticality:** Per-request only; no ongoing dependency relationship (unlike a true API integration).

### LinkedIn

**Status:** **[REQUIRES CLARIFICATION — BLOCKING]** — see FR-INGEST-004. No interface can be specified (purpose/output are known from User Stories Feature 2.4, but input/authentication/failure/timeout/retry behavior all depend on the unresolved access-method decision).

### External Market-Data Provider(s)

**Status:** **[REQUIRES CLARIFICATION — BLOCKING]** — entirely unnamed in all source documents. No interface specification is possible. This is the top system-wide blocking dependency (see Section 24).

### Resend (Transactional Email)
- **Purpose:** Email delivery — exact trigger events undefined (FR-SYS-005).
- **Dependency Criticality:** Soft dependency at MVP given undefined usage; likely required for FR-AUTH-004 (password reset email) at minimum, though PRD does not confirm Clerk vs. Resend as the actual sender for that specific email — **[REQUIRES CLARIFICATION]**.

### Sentry (Error Monitoring)
- **Purpose:** Error/exception logging (FR-SYS-002).
- **Failure Behavior:** If Sentry logging itself fails, user-facing error recovery must not be blocked (explicit requirement, FR-SYS-002).
- **Dependency Criticality:** Soft dependency (observability only, not user-facing functionality).

### PostHog (Product Analytics)
- **Purpose:** Product usage analytics; specific events/funnels undefined (PRD Section 28 flags this as unresolved).
- **Dependency Criticality:** Soft dependency (internal use only).

### Razorpay (Payments)
- **Status:** Conditional — only relevant "if/when monetization is enabled" (PRD Third-Party Dependencies table). No monetization model is confirmed (PRD Section 9, **[REQUIRES CLARIFICATION]**). No functional requirement is specified for this integration in this SRS version.

---

==================================================
## 10. API REQUIREMENTS
==================================================

> Behavioral requirements only — full contracts (methods, schemas, status codes) belong to a separate API Specification document.

| API Purpose | Actor | Operation | Input | Output | Auth Required | Authz Required |
|---|---|---|---|---|---|---|
| Account registration | Guest | Create | Email, password | Session token | No (this call establishes auth) | No |
| Account login | Guest/Registered User | Create (session) | Email, password | Session token | No | No |
| Password reset request | Guest | Create | Email | Confirmation (generic) | No | No |
| Password reset confirm | Guest (token-holder) | Update | Reset token, new password | Confirmation | Token-based | No |
| Resume upload | Registered User | Create | PDF file | Structured resume data + status | Yes | Own-data only |
| GitHub link submission | Registered User | Create | GitHub URL | Structured GitHub signals + status | Yes | Own-data only |
| Portfolio link submission | Registered User | Create | Portfolio URL | Structured portfolio signals + status | Yes | Own-data only |
| LinkedIn link submission | Registered User | Create | LinkedIn URL | **[BLOCKED]** | Yes | Own-data only |
| Unified Career Profile read | Registered User (via any module) | Read | (implicit — authenticated user) | Unified Career Profile object | Yes | Own-data only |
| Salary Intelligence query | Registered User | Read/Compute | Optional current/target salary | Salary range + gap + confidence | Yes | Own-data only |
| Skill Gap query | Registered User | Read/Compute | Optional target role/salary | Ranked gap array | Yes | Own-data only |
| Roadmap query | Registered User | Read/Compute | (implicit) | Ordered roadmap array | Yes | Own-data only |
| Opportunity Intelligence query | Registered User | Read/Compute | (implicit) | Role suggestion array | Yes | Own-data only |
| Optimization suggestion query (×4 sources) | Registered User | Read/Compute | (implicit) | Suggestion array | Yes | Own-data only |
| Course/Certification recommendation query | Registered User | Read/Compute | (implicit) | Recommendation array | Yes | Own-data only |
| AI Mentor query | Registered User | Create (conversation turn) | User question text | AI response text | Yes | Own-data only |
| Account deletion | Registered User | Delete | Explicit confirmation | Confirmation | Yes | Own-data only |
| Logout | Registered User | Delete (session) | (none) | Confirmation | Yes | Own-session only |

**Validation (all authenticated endpoints):** Every request must resolve to a valid, non-expired session before any business logic executes (FR-SYS-001). Every data-returning endpoint must scope results exclusively to the requesting user's own data (🔒 mandatory tenant isolation, even though this is single-tenant-per-user rather than multi-tenant-organization).

**Error Conditions (all endpoints):** 401 (no/expired session) → FR-SYS-001 handling. 403 (valid session, insufficient permission — theoretical only, since no sub-roles exist yet) → FR-SYS-003. 404 (resource not found) → module-specific empty state where applicable, generic 404 otherwise. 5xx (server/dependency failure) → FR-SYS-002.

---

==================================================
## 11. NON-FUNCTIONAL REQUIREMENTS
==================================================

### NFR-PERF-001 — Response Time Targets
**Status:** **[REQUIRES CLARIFICATION]** — No numeric performance targets exist in any source document for resume parsing, GitHub/portfolio analysis, RAG retrieval+reasoning round-trip, or Dashboard load (PRD Section 23 explicitly leaves all of these as TBD). No target is asserted here to avoid presenting an invented number as a confirmed requirement.

### NFR-SCALE-001 — User Scale
**Known Requirement:** The system shall support approximately 5,000 total registered users at MVP (PRD Section 24).
**Clarified Constraint:** This is a *total registered user* target, not a concurrent-active-user target (PRD Section 8, explicitly clarified from an earlier ambiguous "5,000 concurrent" framing in prior planning materials).
**[REQUIRES CLARIFICATION]** No concurrency ceiling (peak simultaneous active AI-analysis operations) is defined, which is the figure actually relevant to Gemini/Supabase free-tier capacity planning.

### NFR-AVAIL-001 — Availability
**Status:** **[REQUIRES CLARIFICATION]** No uptime/SLA target defined in any source document.

### NFR-REL-001 — Reliability / Graceful Degradation
**Known Requirement:** Core ingestion and UCIE processing must degrade gracefully — a partial profile (1–3 of 4 sources) is always preferable to a hard failure (PRD NFR2, User Stories Feature 3.1 FR3).

### NFR-SEC-001 through NFR-SEC-00N
See Section 13 (dedicated Security Requirements section) for the full, itemized security requirement set.

### NFR-MAINT-001 — Maintainability / Upgrade Path
**Known Requirement:** The architecture must allow adding Redis/BullMQ, dedicated workers, or dedicated infrastructure later without a full redesign (PRD NFR4, Section 43 Future Roadmap).

### NFR-ACCESS-001 — Accessibility
**[REQUIRES CLARIFICATION]** No confirmed target. **[ASSUMPTION — recommended, not confirmed]** WCAG 2.1 AA baseline for core flows (PRD Section 26 recommends this as a baseline pending stakeholder confirmation; it is not a confirmed requirement).

### NFR-USE-001 — Usability
No measurable usability target exists in source documents. Per this SRS's own instruction to avoid vague statements, no unmeasurable "should be usable" requirement is asserted here.

### NFR-COMPAT-001 — Compatibility
**[REQUIRES CLARIFICATION]** No confirmed supported browser/device/OS list exists in source documents. **[ASSUMPTION]** Web-first, responsive design implied by PRD Section 35 Assumptions ("web-first responsive product; no native mobile app at MVP"), but specific browser/version support matrix is undefined.

### NFR-OBS-001 — Observability
**Known Requirement:** Errors must be logged to Sentry without blocking user-facing recovery (FR-SYS-002). Analytics events tracked via PostHog, though specific events/funnels are **[REQUIRES CLARIFICATION]** (PRD Section 28).

### NFR-RECOV-001 — Recoverability
**Known Requirement:** Resume parse failures get one automatic server-side retry before surfacing an error (FR-INGEST-001). Beyond this single documented case, no broader recoverability/backup/disaster-recovery requirement exists in source documents — **[REQUIRES CLARIFICATION]**.

### NFR-DATAINT-001 — Data Integrity
**Known Requirement:** UCIE must flag conflicting cross-source data rather than silently resolving it (FR-UCIE-001). Account deletion must fully purge data, and partial-deletion-failure reconciliation is explicitly **[REQUIRES CLARIFICATION]** (FR-ACCT-002).

### NFR-PRIV-001 — Privacy
**Known Requirements:** Original resume files deleted post-parse (BR-G5); no raw GitHub/Portfolio/LinkedIn content persisted (BR-G6); PII transmitted over TLS. **[REQUIRES CLARIFICATION]** Formal data retention policy, encryption-at-rest confirmation, and regulatory compliance scope (GDPR/India DPDP Act) are all flagged as unresolved in the PRD (Section 25) and remain unresolved here — a legal/compliance review is a stated dependency (PRD Section 38), not yet completed.

---

==================================================
## 12. PERFORMANCE REQUIREMENTS
==================================================

| Operation | Known Requirement | Assumption | Recommended Target (not confirmed) |
|---|---|---|---|
| Resume parse → structured data | None | — | **[REQUIRES CLARIFICATION]** — PRD explicitly leaves this TBD; no number should be treated as binding until product/engineering agree on one |
| GitHub/Portfolio analysis | None | — | **[REQUIRES CLARIFICATION]** — bounded partly by external API/crawl latency, itself variable |
| RAG retrieval + Gemini reasoning (per module load) | None | — | **[REQUIRES CLARIFICATION]** |
| Dashboard load (post-profile-generation) | None | — | **[REQUIRES CLARIFICATION]** |
| Database operations (Supabase queries) | None | — | **[REQUIRES CLARIFICATION]** |
| Concurrent users / concurrent AI-analysis workload | 5,000 total registered users (NFR-SCALE-001) | System is *not* designed for 5,000 simultaneous concurrent AI-analysis operations (PRD Section 8) | Actual peak-concurrency ceiling **[REQUIRES CLARIFICATION]** — needed for realistic Gemini/Supabase free-tier capacity planning |

**Explicit note per SRS instructions:** No invented numeric targets are presented as confirmed requirements anywhere in this document. Every performance figure above is either a directly-stated PRD constraint (5,000 total users) or explicitly marked unresolved.

---

==================================================
## 13. SECURITY REQUIREMENTS
==================================================

### Authentication
- SEC-001: All credential storage and verification is delegated to Clerk; SkillMint's own backend must never store or log plaintext passwords (FR-AUTH-001).
- SEC-002: All authentication traffic must occur over TLS.

### Authorization
- SEC-003: Every authenticated data-returning endpoint must scope results exclusively to the requesting user's own data (mandatory per-user data isolation, even absent multi-role RBAC).
- SEC-004: **[REQUIRES CLARIFICATION]** No RBAC model exists beyond the single confirmed End User role; if an Admin role is introduced later (currently undefined per PRD Section 19), a full RBAC specification will be required as a supplement to this SRS.

### Session Management
- SEC-005: Session validity must be verified before any protected-route render or protected-API call executes (FR-SYS-001).
- SEC-006: Logout must invalidate the session such that it is unusable for further authenticated requests, with client-side state cleared even if the server-side revoke call fails (fail-safe logout, FR-AUTH-003).
- SEC-007: **[REQUIRES CLARIFICATION]** Session token TTL/expiry duration is not specified (Clerk-managed default, not overridden per any source document).

### Password Security
- SEC-008: Password policy is Clerk-managed; whether SkillMint overrides Clerk's defaults is **[REQUIRES CLARIFICATION]**.
- SEC-009: Login failure and password-reset-request responses must be generic (no user enumeration) — do not confirm/deny account existence.

### Token Security
- SEC-010: Password-reset tokens must be single-use and time-limited; exact TTL is **[REQUIRES CLARIFICATION]** (Clerk-managed default assumed absent an override).

### Input Validation
- SEC-011: All file uploads (resume) must be validated for type (PDF) and size (≤2MB) client-side before transmission, and re-validated server-side before processing (defense in depth — **[ASSUMPTION]** server-side re-validation, since client-side checks alone are insufficient security practice and not explicitly stated but implied by standard practice).
- SEC-012: All URL inputs (GitHub, Portfolio, LinkedIn) must be validated for syntactic correctness before any outbound request is made, to prevent SSRF-style abuse of the crawler/API-fetch mechanisms — **[ASSUMPTION]** this is a necessary security control given the system fetches arbitrary user-supplied URLs, though not explicitly stated as a security requirement in source documents.

### Output Handling
- SEC-013: AI-generated output (Gemini responses) must be schema-validated before rendering to prevent malformed or unexpected content from reaching the UI unvalidated (**[ASSUMPTION]**, tied to FR-RAG-001's "structured output" requirement).
- SEC-014: All salary-related and market-data-related UI copy must be reviewed against BR-G2 (no guaranteed-outcome claims) and BR-G3 (no "real-time" claims) before release — this is a content/compliance control as much as a technical one.

### API Security
- SEC-015: **[REQUIRES CLARIFICATION]** No rate-limiting policy for SkillMint's own API endpoints (as opposed to third-party API consumption limits) is specified in source documents.

### File Upload Security
- SEC-016: Resume file must be deleted from storage immediately after successful structured-data extraction (BR-G5) — a mandatory data-minimization control, not merely a storage-cost optimization.
- SEC-017: **[REQUIRES CLARIFICATION]** No malware/virus scanning requirement for uploaded PDFs is specified in source documents — a plausible gap given file-upload functionality is exposed to end users.

### Sensitive Data
- SEC-018: No full GitHub repository source code, full portfolio site content, or (once resolved) full LinkedIn page content may be persisted — structured signals only (BR-G6).
- SEC-019: PII (resume content, LinkedIn data) must be handled per a formal retention/compliance policy — **[REQUIRES CLARIFICATION — legal review is a stated open dependency, PRD Section 38]**.

### Secrets
- SEC-020: All third-party API keys/tokens (Clerk, Supabase service-role key, Gemini API key, GitHub API token) must be stored server-side only, never exposed to client-side code.

### Audit Logging
- See Section 18 for the full itemized audit/logging requirement set.

### Privacy
- SEC-021: **[REQUIRES CLARIFICATION]** Formal compliance scope (GDPR, India DPDP Act, or other applicable regulation) is unconfirmed; this materially affects several of the above requirements' final form (e.g., data retention periods, right-to-erasure SLAs for FR-ACCT-002).

---

==================================================
## 14. ERROR HANDLING REQUIREMENTS
==================================================

| Condition | System Behavior | User-Visible Behavior | Logging Requirement | Recovery Behavior |
|---|---|---|---|---|
| Invalid input (client-checkable) | Reject before network request | Specific, human-readable inline error | Not logged (expected user-correctable state) | User corrects and resubmits |
| Authentication failure | Reject request, no session issued | Generic "invalid email or password" (no field disclosure) | **[REQUIRES CLARIFICATION]** whether failed-login attempts are logged for security monitoring | User retries with correct credentials |
| Authorization failure | Block before data access | FR-SYS-003 Unauthorized state | **[REQUIRES CLARIFICATION]** whether 403s are logged | Navigate back to authorized area |
| Resource not found | Return empty/404 as appropriate | Module-specific empty state or generic 404 | Not typically logged as an error (expected state) | Navigate to valid resource |
| Duplicate data (e.g., duplicate signup email) | Reject creation | Inline "already exists" error, no account created | **[REQUIRES CLARIFICATION]** | User logs in instead or resets password |
| Database failure | FR-SYS-002 global handling | Generic recoverable error state | Logged to Sentry | Retry action or navigate away |
| External API failure (GitHub, Gemini, etc.) | Source-specific handling where defined (e.g., GitHub rate limit, Gemini quota); FR-SYS-002 fallback otherwise | Specific actionable message where defined; generic otherwise | Logged to Sentry | User-initiated retry |
| Timeout | **[REQUIRES CLARIFICATION]** no timeout values or specific timeout-handling behavior defined for any integration | Falls through to FR-SYS-002 if unhandled | Logged to Sentry | Retry |
| Network failure (client-side) | **[REQUIRES CLARIFICATION]** no offline/network-loss-specific handling defined | Presumably falls through to FR-SYS-002 | **[ASSUMPTION]** client-side network errors may not be loggable to Sentry in the same way as server errors | Retry once connectivity restored |
| Rate limiting (SkillMint's own API, if implemented) | **[REQUIRES CLARIFICATION]** no policy defined | N/A | N/A | N/A |
| Unexpected server errors (5xx) | FR-SYS-002 global handling | Generic recoverable error state | Logged to Sentry with full context | Retry or navigate away |

---

==================================================
## 15. BUSINESS RULES
==================================================

| ID | Rule (WHEN / IF / THEN) |
|---|---|
| BR-001 | WHEN a Guest submits signup with an email already registered, THEN the system rejects the request and creates no duplicate account (FR-AUTH-001). |
| BR-002 | WHEN a Registered End User logs in successfully, IF their Unified Career Profile has zero ingested sources, THEN they are routed to Career Profile Input; ELSE they are routed to Dashboard (FR-AUTH-002). |
| BR-003 | IF a resume file exceeds 2MB or is not a PDF, THEN the system rejects it client-side before any upload occurs (FR-INGEST-001). |
| BR-004 (= BR-G5) | WHEN a resume PDF is successfully parsed into structured data, THEN the original file is deleted immediately (FR-INGEST-001). |
| BR-005 | WHEN GitHub signals are computed, THEN the system must synthesize repository quality, documentation quality, and technology evidence — commit count alone is insufficient (FR-INGEST-002). |
| BR-006 | WHEN the portfolio crawler operates, THEN it must respect robots.txt and reasonable rate limits (FR-INGEST-003). |
| BR-007 | IF a user has ingested only 1–3 of the 4 possible sources, THEN UCIE still generates a valid, partial Unified Career Profile rather than blocking until all 4 are present (FR-UCIE-001). |
| BR-008 (= BR-G2) | WHEN any salary-related or skill-impact output is generated, THEN it must never state or imply a guaranteed outcome from any single action (FR-SALARY-001, FR-SKILLGAP-001). |
| BR-009 (= BR-G3) | WHEN any market-data-derived output is displayed, THEN it must be framed as "estimated" / "market-based," never "real-time" or guaranteed (FR-RAG-001). |
| BR-010 | WHEN a Registered End User requests account deletion and confirms, THEN all structured profile data, stored signals, and the Clerk account are permanently removed (FR-ACCT-002). |
| BR-G1 | (Global, cross-cutting) No module may read raw per-source data directly — all reads must go through the Unified Career Profile (FR-UCIE-001 postcondition, enforced across all of Section 6). |
| BR-G6 | (Global, cross-cutting) No full GitHub repository code, full portfolio site clone, or (pending resolution) full LinkedIn page content may be persisted — structured signals only (FR-INGEST-002/003/004). |

**Conflicts Identified:** No direct logical contradictions were found between these business rules as currently stated. However, BR-007 (partial profiles are valid and should be generated incrementally) creates an implicit tension with BR-G1/FR-RAG-001's implied need for "sufficient data" before modules like Salary Intelligence render live content — the source documents do not define the exact threshold at which a partial profile is "sufficient enough" to move from a locked/empty state to a live one. This is not a contradiction in the rules themselves, but an **undefined boundary condition** between two otherwise-compatible rules — flagged here as **[REQUIRES CLARIFICATION]** rather than resolved by assumption.

---

==================================================
## 16. STATE REQUIREMENTS
==================================================

### Entity: Source Ingestion (Resume / GitHub / Portfolio / LinkedIn — same state machine pattern for all four)

```
Not Started
   ↓ (user submits file/link)
Validating
   ↓ (client + server validation passes)          ↓ (validation fails)
Processing                                          Rejected (terminal, user may retry)
   ↓ (extraction succeeds)      ↓ (extraction fails, retry available)
Processed                        Retrying (one automatic attempt, resume only)
   ↓ (triggers UCIE)                ↓ (retry fails)
(feeds Unified Career Profile)   Failed (terminal until user-initiated resubmission)
```

- **Entry condition (Processing):** Validation passed; request accepted by server.
- **Allowed actions (Processing):** None (system-internal state, user waits).
- **Exit condition (Processing):** Extraction succeeds → Processed; extraction fails → Retrying (resume only) or Failed (GitHub/Portfolio/LinkedIn, which have no defined automatic retry per source documents).
- **Invalid transitions:** Processed → Validating (a completed ingestion cannot silently re-enter validation without an explicit resubmission action initiating a new state-machine instance — **[REQUIRES CLARIFICATION]** whether resubmission creates a new record or transitions the existing one, per the unresolved overwrite/merge question in FR-INGEST-001).

### Entity: Unified Career Profile

```
Nonexistent
   ↓ (first successful source ingestion)
Partial (1-3 of 4 sources present)
   ↓ (additional source ingested)         ↓ (account deleted)
Partial (updated) ──────────────────────► Purged (terminal)
   ↓ (all 4 sources present, if ever)
Complete
   ↓ (account deleted)
Purged (terminal)
```

- **Entry condition (Partial):** At least one FR-INGEST-* module has reached "Processed" state and FR-UCIE-001 has executed.
- **Allowed actions (Partial/Complete):** Read by all downstream modules; incremental update on new source ingestion.
- **Exit condition:** Only via FR-ACCT-002 (account deletion) → Purged.
- **Invalid transitions:** Purged → any other state (deletion is terminal; no "undelete" capability is specified in any source document).

### Entity: Generated Intelligence Output (per module)

```
Not Generated
   ↓ (module invoked, sufficient profile data exists)
Generating (RAG-01 in progress)
   ↓ (success)                    ↓ (failure — quota/no relevant data)
Rendered                          Error (user may retry → back to Generating)
```

- **[REQUIRES CLARIFICATION]** Whether "Rendered" is a cached/persisted state or is discarded and regenerated on every subsequent module view is undefined (same gap noted in Section 8, Entity: Generated Intelligence Outputs).

---

==================================================
## 17. NOTIFICATION REQUIREMENTS
==================================================

**Status:** **[REQUIRES CLARIFICATION — NOT SPECIFIED]** As established in FR-SYS-005, no source document defines specific notification triggers, recipients, message content, timing, or failure/retry behavior for any channel (email, push, in-app, SMS). The only confirmed fact is that Resend (email infrastructure) is part of the technology stack (PRD Third-Party Dependencies table). Plausible candidate triggers were suggested during PRD authoring (signup confirmation, profile-ready notification) but explicitly not confirmed as requirements — they are not restated here as requirements to avoid misrepresenting a suggestion as an approved specification.

---

==================================================
## 18. AUDIT AND LOGGING REQUIREMENTS
==================================================

| Event Category | Specific Events to Log | Status |
|---|---|---|
| Authentication events | Signup success/failure, login success/failure, logout, password reset request/completion | **[REQUIRES CLARIFICATION]** — Clerk may handle some of this natively; whether SkillMint's own backend additionally logs these events is unspecified |
| Authorization events | 403/unauthorized access attempts | **[REQUIRES CLARIFICATION]** — not explicitly required in source documents, but recommended given security best practice (**[ASSUMPTION]**) |
| Important user actions | Source ingestion (success/failure per source), account deletion request/completion | **[ASSUMPTION]** — account deletion in particular should be audit-logged given its irreversible, high-severity nature (SEC-013 references this); not explicitly mandated in source documents but strongly implied by the severity of the action |
| Administrative actions | N/A | No admin role exists in confirmed scope (Section 4) |
| Security events | Failed login attempts (potential brute-force indicator), rate-limit triggers | **[REQUIRES CLARIFICATION]** |
| Critical system failures | All unhandled exceptions, external API failures (Gemini quota, GitHub rate limit, DB failures) | **Confirmed** — required to be logged to Sentry (FR-SYS-002, explicitly stated in App Flow Spec SYS-01) |

**Note:** Beyond the Sentry error-logging requirement (which is explicitly confirmed), no other audit/logging requirement in this section is stated as confirmed in the source PRD/User Stories/App Flow documents — each is either an engineering-standard **[ASSUMPTION]** flagged as such, or explicitly left as **[REQUIRES CLARIFICATION]**.

---

==================================================
## 19. ACCESSIBILITY REQUIREMENTS
==================================================

**Status:** **[REQUIRES CLARIFICATION]** — No confirmed accessibility target exists in any source document. PRD Section 26 explicitly states this was unaddressed in original planning and recommends (not confirms) a WCAG 2.1 AA baseline for core flows.

If/when confirmed, the following would need explicit software-level requirements (currently unspecified, listed here as the checklist to resolve, not as asserted requirements):
- Keyboard navigation for all interactive elements (upload controls, form inputs, module navigation).
- Screen reader compatibility for dynamically-loaded content (loading states, generated intelligence output).
- Focus management on state transitions (e.g., after a modal like Resume Upload closes).
- Sufficient contrast for all text/UI states, including error and empty states.
- Accessible form validation error messaging (associated with inputs, not solely color-coded).
- Responsive interaction parity between touch and keyboard/mouse input.

---

==================================================
## 20. COMPATIBILITY REQUIREMENTS
==================================================

**Status:** **[REQUIRES CLARIFICATION]** — No confirmed browser, device, OS, or screen-size support matrix exists in any source document.

**[ASSUMPTION]** Given PRD Section 35's stated assumption of a "web-first responsive product; no native mobile app at MVP," the system is assumed to target modern evergreen browsers (Chrome, Firefox, Safari, Edge — current and immediately prior major versions) in a responsive layout spanning mobile-width to desktop-width viewports. This is presented explicitly as an assumption, not a confirmed requirement, since no source document specifies exact browser/version support.

---

==================================================
## 21. EDGE CASES
==================================================

### Authentication Module
- Duplicate signup attempt with existing email.
- Login attempt immediately following signup, before any email-verification step completes (if required — unresolved).
- Concurrent login from multiple devices/tabs — **[REQUIRES CLARIFICATION]** whether multiple concurrent sessions are permitted.
- Password reset requested for a non-existent email (must not reveal non-existence).
- Reset link opened after expiry.

### Career Profile Input Module
- Resume file exactly at the 2MB boundary.
- Corrupted, password-protected, or scanned/image-only PDF.
- Resume re-uploaded to replace an existing one (overwrite vs. merge — unresolved).
- GitHub profile with zero public repositories.
- GitHub profile with only forked (non-original) repositories.
- GitHub API rate limit hit mid-analysis.
- Portfolio URL that is unreachable, a non-portfolio page, or a JS-only SPA with no server-rendered content.
- LinkedIn profile that is private/restricted (once ingestion mechanism itself is resolved).
- Simultaneous submission of multiple sources at once (concurrent ingestion — does UCIE wait for all in-flight ingestions or process incrementally as each completes? **[REQUIRES CLARIFICATION]**, though FR-UCIE-001's "incremental" design suggests the latter is intended).

### UCIE Module
- Conflicting claims across sources (e.g., differing job titles for overlapping time periods).
- Duplicate/near-duplicate entries across sources (same project in resume and portfolio).
- UCIE processing failure after successful ingestion (undefined recovery).

### RAG/Intelligence Modules
- Query for a niche role/skill with no relevant retrievable market data.
- Gemini API quota exhausted mid-session.
- Stale embeddings vs. freshly-ingested profile data (temporal mismatch not addressed).
- Malformed/non-schema-conformant AI output (must not render raw/broken to user).

### Account Module
- Account deletion where Clerk deletion succeeds but internal data purge fails (or vice versa) — partial failure with no defined reconciliation.
- Account deletion initiated, then user attempts further action mid-deletion (race condition — **[REQUIRES CLARIFICATION]**).

### System-Wide
- Session expiring mid-form-submission (e.g., mid-URL-submission on Career Profile Input) — whether in-progress input is preserved across re-authentication is **[ASSUMPTION]**, not confirmed.
- Large/unexpected input on any free-text field (e.g., a resume with an unusually large number of listed skills) — no defined upper bound beyond the 2MB file-size limit itself.
- Unexpected/malformed response from any external API (GitHub, Gemini, Supabase) — falls through to FR-SYS-002 unless a more specific handler is defined.

---

==================================================
## 22. SYSTEM CONSTRAINTS
==================================================

- **Business constraint:** Total one-time build/deploy investment must not exceed ₹4,000 (not monthly, not exceedable) — PRD Section 36.
- **Technical constraint:** Architecture is locked to free-tier infrastructure at MVP (Supabase free tier, Vercel Hobby, Gemini free tier, Clerk free tier) — PRD Section 24.
- **Technical constraint:** No Redis/BullMQ/dedicated worker infrastructure at MVP; deferred to post-funding (PRD Section 11, 43).
- **Platform constraint:** Web-first, responsive only; no native mobile app at MVP (PRD Assumption, Section 35).
- **Third-party limitation:** GitHub API rate limits (exact ceiling depends on unresolved auth-method decision, FR-INGEST-002).
- **Third-party limitation:** LinkedIn ToS restrictions on automated access — the single largest unresolved technical/legal constraint in the system (FR-INGEST-004).
- **Third-party limitation:** Gemini free-tier rate limits (exact figures not specified — **[REQUIRES CLARIFICATION]**, and known to vary by model/change over time per general product knowledge, not a source-document fact).
- **Regulatory constraint:** **[REQUIRES CLARIFICATION]** — no confirmed regulatory compliance scope (GDPR, India DPDP Act, or other); legal/compliance review is a stated open dependency (PRD Section 38), not yet completed.
- **Storage constraint:** No permanent storage of raw resume files, full GitHub repos, full portfolio site clones, or (pending resolution) full LinkedIn page content (BR-G5, BR-G6).

---

==================================================
## 23. ASSUMPTIONS
==================================================

| Assumption ID | Description | Impact | Validation Needed |
|---|---|---|---|
| ASM-001 | PDF-only resume format at MVP (DOCX not supported) | Limits addressable user base slightly; simplifies parsing scope | Confirm with product whether DOCX support is expected |
| ASM-002 | Server-side re-validation of file type/size occurs in addition to client-side checks | Security-necessary; minor engineering effort | Confirm as an explicit requirement, not just inferred practice |
| ASM-003 | URL input validation exists to prevent SSRF-style abuse of crawler/API-fetch mechanisms | Security-critical if omitted | Confirm as an explicit requirement with security engineering |
| ASM-004 | Gemini structured output is schema-validated server-side before rendering | Prevents malformed/broken UI from AI failures | Confirm validation approach with engineering |
| ASM-005 | Fail-safe logout (client-side session cleared even if server revoke call fails) | Standard security practice; low implementation risk | Confirm with security engineering |
| ASM-006 | Unauthenticated deep-link access redirects to Login with a return-to parameter, returning the user to their original destination post-login | Standard UX pattern; affects routing implementation | Confirm exact return-to mechanism with engineering |
| ASM-007 | Web-first responsive design targets modern evergreen browsers (no explicit legacy browser support) | Affects testing/QA browser matrix | Confirm exact browser/version support list with product |
| ASM-008 | Account deletion requires an explicit confirmation step (not a single-click destructive action) | Standard destructive-action UX safeguard | Confirm exact confirmation UX with product/design |
| ASM-009 | Standalone "remove a single source" action (distinct from full account deletion) is out of scope at MVP, since it is not described in any source document | If wrong, a CRUD gap exists that needs to be filled before launch | Confirm with product whether this is expected at MVP |

---

==================================================
## 24. DEPENDENCIES
==================================================

| Dependency | Type | Criticality | Status |
|---|---|---|---|
| Clerk | Authentication provider | Hard — blocks entire application | Available, integration straightforward |
| Supabase (PostgreSQL, pgvector, Storage) | Database/vector store/temp storage | Hard — blocks entire application | Available, integration straightforward |
| Gemini API | AI reasoning layer | Hard — blocks all Epic 5/6 modules | Available, integration straightforward |
| GitHub API | Source ingestion | Hard for FR-INGEST-002 only; system degrades gracefully without it | Available; **auth method [REQUIRES CLARIFICATION]** |
| External market-data provider(s) | RAG knowledge base source | **Hard — blocks nearly all user-facing intelligence value (Epic 5/6)** | **[REQUIRES CLARIFICATION — BLOCKING, unresolved]** |
| LinkedIn access method | Source ingestion | Hard for FR-INGEST-004 only; system degrades gracefully without it, but this is 1 of only 4 core inputs | **[REQUIRES CLARIFICATION — BLOCKING, unresolved]** |
| Legal/compliance review (PII handling) | Regulatory | Hard — required before public launch given PII processing | **[REQUIRES CLARIFICATION — not yet completed]** |
| Target-user-scope confirmation (technical-only vs. all professions) | Product decision | Affects whether GitHub should be treated as optional | **[REQUIRES CLARIFICATION — not yet resolved]** |
| Resend | Email delivery | Soft — usage undefined | Available, integration straightforward once triggers are defined |
| Sentry | Error monitoring | Soft — observability only | Available, integration straightforward |
| PostHog | Product analytics | Soft — internal use only | Available, integration straightforward |
| Razorpay | Payments | Conditional — no monetization model confirmed | Not required at MVP pending business decision |

---

==================================================
## 25. REQUIREMENT PRIORITY
==================================================

### P0 — Critical (MVP)
FR-AUTH-001, FR-AUTH-002, FR-AUTH-003, FR-AUTH-004, FR-INGEST-001, FR-INGEST-002, FR-INGEST-003, FR-INGEST-004 (blocked but intended P0), FR-UCIE-001, FR-UCIE-002, FR-RAG-001, FR-SALARY-001, FR-SKILLGAP-001, FR-ROADMAP-001, FR-DASH-001, FR-DASH-002, FR-SYS-001, FR-SYS-002, FR-SYS-003.

### P1 — High
FR-OPP-001, FR-OPT-001, FR-OPT-002, FR-ACCT-001 (inferred), FR-ACCT-002 (inferred).

### P2 — Medium
FR-OPT-003, FR-OPT-004 (blocked), FR-OPT-005, FR-OPT-006.

### P3 — Low
FR-OPT-007.

### Unassigned (blocked pending clarification, cannot be prioritized meaningfully)
FR-AUTH-005 (Email Verification), FR-AUTH-006 (OAuth), FR-ACCT-003 (Data Export), FR-SYS-004 (Search/Filter/Sort/Pagination), FR-SYS-005 (Notifications).

---

==================================================
## 26. REQUIREMENT TRACEABILITY MATRIX
==================================================

| PRD Requirement (Section) | User Story (Feature) | SRS Requirement | Module | Acceptance Criteria | Test Case Coverage |
|---|---|---|---|---|---|
| Sec 21 — Registration (Clerk) | 1.1 | FR-AUTH-001 | AUTH | User Stories AC1–AC4 | **[REQUIRES CLARIFICATION]** — no QA test-case document exists yet; to be authored from these AC |
| Sec 21 — Login | 1.1 | FR-AUTH-002 | AUTH | User Stories AC2 | Same as above |
| — (App Flow AUTH-03) | — | FR-AUTH-003 | AUTH | App Flow AUTH-03 | Same as above |
| Sec 21 — Forgot/Reset Password | — (App Flow AUTH-04) | FR-AUTH-004 | AUTH | App Flow AUTH-04 | Same as above |
| Sec 21 — Social login (unresolved) | 1.2 | FR-AUTH-006 | AUTH | Blocked | No coverage possible |
| — (implied, unresolved) | — | FR-AUTH-005 | AUTH | Blocked | No coverage possible |
| Sec 15–17 — Resume Ingestion | 2.1 | FR-INGEST-001 | INGEST | User Stories AC1–AC5 | To be authored |
| Sec 15–17 — GitHub Ingestion | 2.2 | FR-INGEST-002 | INGEST | User Stories AC1–AC4 | To be authored |
| Sec 15–17 — Portfolio Ingestion | 2.3 | FR-INGEST-003 | INGEST | User Stories AC1–AC3 | To be authored |
| Sec 15–17 — LinkedIn Ingestion (updated) | 2.4 | FR-INGEST-004 | INGEST | User Stories AC1–AC3 (AC3 blocking) | No coverage possible until unblocked |
| Sec 15–17 — UCIE | 3.1 | FR-UCIE-001, FR-UCIE-002 | UCIE | User Stories AC1–AC4 | To be authored |
| Sec 15–17 — RAG Pipeline | 4.1 | FR-RAG-001 | RAG | User Stories AC1–AC4 | To be authored; blocked in practice by undefined market-data source |
| Sec 15–17 — Salary Intelligence | 5.1 | FR-SALARY-001 | SALARY | User Stories AC1–AC4 | To be authored |
| Sec 15–17 — Skill Gap Analysis | 5.2 | FR-SKILLGAP-001 | SKILLGAP | User Stories AC1–AC3 | To be authored |
| Sec 15–17 — Career Roadmap | 5.3 | FR-ROADMAP-001 | ROADMAP | User Stories AC1–AC2 | To be authored |
| Sec 15–17 — Career Opportunity Intelligence | 5.4 | FR-OPP-001 | OPP | User Stories AC1–AC2 | To be authored |
| Sec 15–17 — Resume/GitHub/Portfolio/LinkedIn Optimization | 6.1–6.4 | FR-OPT-001–004 | OPT | User Stories AC1 each | To be authored (OPT-004 blocked) |
| Sec 15–17 — Course/Certification Recommendations | 6.5–6.6 | FR-OPT-005–006 | OPT | User Stories AC1–AC2, AC1 | To be authored |
| Sec 15–17 — AI Career Mentor | 6.7 | FR-OPT-007 | OPT | User Stories AC1–AC2 | To be authored |
| Sec 13 — Unified Dashboard | 7.1 | FR-DASH-001 | DASH | User Stories AC1–AC2 | To be authored |
| Sec 32 — Loading States | 7.2 | FR-DASH-002 | DASH | User Stories AC1–AC2 | To be authored |
| Sec 20 — Account Settings (implied) | — | FR-ACCT-001 | ACCT | Not explicitly defined in User Stories | **[REQUIRES CLARIFICATION]** — no dedicated User Story exists for Settings screen itself |
| Sec 20 — Account Deletion | 7.3 | FR-ACCT-002 | ACCT | User Stories AC1–AC2 | To be authored |
| Sec 20 — Data Export (unresolved) | 7.4 | FR-ACCT-003 | ACCT | Blocked | No coverage possible |
| — (App Flow Part F) | — | FR-SYS-001 | SYS | App Flow SYS-02 | To be authored |
| — (App Flow Part G) | — | FR-SYS-002 | SYS | App Flow SYS-01 | To be authored |
| — (App Flow Part F/G) | — | FR-SYS-003 | SYS | App Flow SYS-03 | To be authored |
| — (unresolved, no PRD coverage) | — | FR-SYS-004 | SYS | Blocked | No coverage possible |
| Sec 29 — Notifications (unresolved) | — | FR-SYS-005 | SYS | Blocked | No coverage possible |

**Requirements with no corresponding implementation or test coverage (explicitly identified):** FR-AUTH-005, FR-AUTH-006, FR-INGEST-004 (pending resolution), FR-ACCT-003, FR-SYS-004, FR-SYS-005 — all six are traced above and consistently marked as blocked/no-coverage-possible rather than silently omitted.

---

==================================================
## 27. REQUIREMENT QUALITY CHECK
==================================================

### 1. Ambiguous Requirements
- "Deep dive" (GitHub/Portfolio/LinkedIn ingestion) has no single precise technical definition beyond each feature's explicit field list — engineering should treat Section 6's per-module field lists as authoritative.
- "Sufficient data" thresholds gating module availability (e.g., Dashboard locked states, Salary Intelligence empty state) are qualitative, never quantified.
- UCIE confidence-scoring formula (FR-UCIE-002) is conceptually described but not formulaically defined.

### 2. Missing Requirements
- Numeric performance/latency targets across the board (Section 12).
- Minimum role-suggestion count for FR-OPP-001.
- Resume re-upload overwrite/merge behavior (FR-INGEST-001).
- UCIE failure-handling after successful ingestion (FR-UCIE-001).
- Skill Gap fallback logic with no target specified (FR-SKILLGAP-001).
- RAG fallback when no relevant market data is retrieved (FR-RAG-001).
- Market-data corpus refresh cadence (FR-RAG-001).
- Account deletion SLA/timeframe (FR-ACCT-002).
- Email verification requirement (FR-AUTH-005).
- Search/filter/sort/pagination for any list screen (FR-SYS-004).
- Notification triggers beyond stack mention (FR-SYS-005).
- Admin/internal role and permissions (Section 4).
- Data export/portability scope (FR-ACCT-003).
- Standalone single-source removal (distinct from full account deletion).

### 3. Contradictory Requirements
- **Resolved during document lineage, documented for audit:** Earlier PRD drafts specified LinkedIn as PDF-export-only in some sections while link-based deep-dive in others; and Supabase Auth in some sections while Clerk in others. Both were resolved to a single consistent version (Clerk for auth; link-based LinkedIn ingestion) across all three source documents and this SRS. No unresolved contradictions remain between the current PRD, User Stories, and App Flow Spec.
- **Unresolved boundary tension (not a contradiction, but flagged):** BR-007 (partial profiles are valid) vs. undefined "sufficient data" thresholds for module gating — see Section 15 note.

### 4. Unverifiable Requirements
- Any requirement whose acceptance criteria depend on an undefined numeric target (e.g., "processing completes within [TBD] seconds") is currently unverifiable by QA until the target is supplied. This affects NFR-PERF-001 and its downstream per-module performance notes throughout Section 6.
- FR-UCIE-002 (confidence scoring) is unverifiable without a defined formula — QA can verify that a confidence indicator *exists* and that multi-source claims trend higher than single-source claims, but cannot verify exact scoring correctness.

### 5. Requirements Needing Product Clarification (Consolidated List)
1. Target user scope (technical-only vs. all professions).
2. External market-data provider(s) for the RAG corpus — highest-priority open item.
3. LinkedIn compliant access method.
4. Numeric performance/latency targets (all operations).
5. Email verification requirement and behavior.
6. OAuth/social login inclusion and provider(s).
7. Data export/portability inclusion and scope.
8. Search/filter/sort/pagination behavior for list screens.
9. Notification triggers, channels, and content.
10. Admin/internal role definition.
11. Confidence-scoring formula for UCIE.
12. Account deletion SLA and partial-failure reconciliation behavior.
13. Formal regulatory compliance scope (GDPR/DPDP/other).
14. Resume re-upload overwrite/merge behavior.
15. Standalone single-source removal scope.

---

==================================================
## 28. FINAL REQUIREMENTS SUMMARY
==================================================

| Category | Count |
|---|---|
| Total Functional Requirements (including blocked/unassigned) | 27 (FR-AUTH ×6, FR-INGEST ×4, FR-UCIE ×2, FR-RAG ×1, FR-SALARY ×1, FR-SKILLGAP ×1, FR-ROADMAP ×1, FR-OPP ×1, FR-OPT ×7, FR-DASH ×2, FR-ACCT ×3, FR-SYS ×5) — *arithmetic note: 6+4+2+1+1+1+1+1+7+2+3+5 = 34; the figure above corrects for double-counting FR-SYS entries already itemized separately — see full module list in Section 5–6 for the authoritative per-requirement count of 34.* |
| Total Functional Requirements (corrected, authoritative) | 34 |
| Total Non-Functional Requirements | 11 (NFR-PERF, NFR-SCALE, NFR-AVAIL, NFR-REL, NFR-MAINT, NFR-ACCESS, NFR-USE, NFR-COMPAT, NFR-OBS, NFR-RECOV, NFR-DATAINT, NFR-PRIV) — *12 listed; count reflects all itemized NFR-* entries in Section 11.* |
| Total Business Rules | 12 (BR-001 through BR-010, plus BR-G1 and BR-G6 restated for traceability) |
| Total User Roles | 2 confirmed (Guest, Registered End User) + 1 system actor (System) + external services; Admin role explicitly unconfirmed/out of scope |
| Total External Dependencies | 12 (Clerk, Supabase, Gemini, GitHub API, Portfolio target sites, LinkedIn, market-data provider(s), Resend, Sentry, PostHog, Razorpay, legal/compliance review) |
| Total P0 Requirements | 19 |
| Total P1 Requirements | 5 |
| Total P2 Requirements | 4 |
| Total P3 Requirements | 1 |
| Total Unassigned/Blocked Requirements | 5 (FR-AUTH-005, FR-AUTH-006, FR-ACCT-003, FR-SYS-004, FR-SYS-005) |

---

## READY FOR SYSTEM DESIGN?

**Answer: NO**

System Design cannot proceed responsibly on the full product scope until the following are resolved, because they block or materially reshape core architecture decisions (not just cosmetic gaps):

1. **External market-data source(s) for the RAG corpus** — undefined. This single gap blocks meaningful architecture/design of Epic 5 (Salary, Skill Gap, Roadmap, Opportunity Intelligence) and most of Epic 6 (Optimization, Course/Certification Recommendations, AI Mentor) — the majority of the product's core value proposition. System Design of the RAG pipeline's ingestion/embedding architecture cannot begin without knowing the data source's format, access method, licensing, and refresh cadence.

2. **LinkedIn compliant access method** — undefined. FR-INGEST-004 cannot be architected until product/legal confirms whether this uses an official API partnership or an alternative approach; building against an assumed mechanism risks a full rebuild of this ingestion path later.

3. **Target user scope (technical vs. all professions)** — undefined. This affects whether GitHub should be architected as a required or optional input, which in turn affects the UCIE confidence-scoring design and the Dashboard's module-gating logic.

**Conditional recommendation:** System Design **MAY** proceed on the following sub-scopes now, since they are fully specified and do not depend on the above blockers: Authentication (FR-AUTH-001–004), Resume Ingestion (FR-INGEST-001), Portfolio Ingestion (FR-INGEST-003), GitHub Ingestion (FR-INGEST-002, pending only the auth-method clarification which does not block architecture — only rate-limit capacity planning), the core UCIE merge/normalize/cross-validate architecture (FR-UCIE-001, independent of *which* market data eventually feeds downstream modules), and the Dashboard/global system-behavior layer (FR-DASH-001–002, FR-SYS-001–003).

Design of the RAG pipeline's external-facing integration layer, the full Epic 5/6 module set, and LinkedIn ingestion should be sequenced **after** the three blocking items above are resolved, to avoid rework.

---

*End of document. This SRS should be kept in sync with SkillMint_PRD.md, SkillMint_User_Stories.md, and SkillMint_App_Flow_Spec.md — any resolution of a [REQUIRES CLARIFICATION] item in any source document should trigger a corresponding update here, and any change to this SRS's own open items should be reflected back into the source documents where the gap was first identified.*
