# SkillMint — API Specification

**Source Documents:** SkillMint_PRD.md v1.0 · SkillMint_User_Stories.md v1.0 · SkillMint_App_Flow_Spec.md v1.0 · SkillMint_SRS.md v1.0 · SkillMint_TDD.md v1.0 · SkillMint_DDD.md v1.0
**API Style:** REST (per TDD Section 6 — no GraphQL/tRPC; see TDD for rejection reasoning)
**Base URL:** `https://skillmint.app/api/v1`
**Document Owner:** Backend/API Architecture
**Version:** 1.0
**Status:** Draft for Engineering Handoff
**Last Updated:** August 27, 2026

> Every endpoint below is implemented as a Next.js Route Handler (`app/api/v1/.../route.ts`) per the TDD's locked "no separate Express backend" decision. Endpoints are grouped to mirror the DDD's tables and the SRS's functional-requirement IDs, so every endpoint traces back to a specific `FR-*` requirement. Where an App Flow Spec action has **no confirmed backend requirement** (Search, Notifications, Admin), this is stated explicitly in Part F rather than an endpoint being invented to fill the gap.

---

# PART A — GLOBAL CONVENTIONS

## Standard Response Envelope

**Success:**
```json
{
  "success": true,
  "data": { }
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "RESOURCE_NOT_FOUND",
    "message": "Human-readable, user-safe message.",
    "details": {}
  }
}
```
`details` carries field-level validation errors (e.g., `{"field": "email", "issue": "invalid_format"}`) or is omitted (`{}`) for non-validation errors. Raw stack traces or internal error text are **never** placed in `message` or `details` (SRS FR-SYS-002) — those go to Sentry server-side only.

## Standard Error Codes

| Code | HTTP Status | Meaning |
|---|---|---|
| `UNAUTHENTICATED` | 401 | No/expired/invalid session |
| `FORBIDDEN` | 403 | Authenticated but not permitted (e.g., accessing another user's data) |
| `VALIDATION_ERROR` | 422 | Request body/params failed schema validation |
| `RESOURCE_NOT_FOUND` | 404 | Requested resource doesn't exist or doesn't belong to the caller |
| `CONFLICT` | 409 | State conflict (e.g., resubmitting while a prior ingestion is still processing) |
| `FEATURE_UNAVAILABLE` | 503 | Feature is architecturally blocked (LinkedIn ingestion, per FR-INGEST-004) — distinct from a transient failure |
| `RATE_LIMITED` | 429 | Rate limit exceeded (Part D) |
| `UPSTREAM_QUOTA_EXCEEDED` | 503 | Gemini/GitHub API quota exhausted (FR-RAG-001, FR-INGEST-002 error conditions) |
| `UPSTREAM_UNAVAILABLE` | 502 | A required third-party service (Clerk, Supabase, Gemini) is unreachable |
| `INTERNAL_ERROR` | 500 | Unhandled failure (FR-SYS-002 fallback) |

## API Versioning

**Decision:** URI-based versioning (`/api/v1/...`), not header-based.

**Reason:** Simpler to reason about, cache, and debug (the version is visible in logs/URLs without needing to inspect headers) — appropriate given SkillMint has exactly one client (its own Next.js frontend), so the versioning sophistication needed for a broad public API ecosystem isn't warranted. A breaking change would introduce `/api/v2/...` for the affected endpoints only, not a wholesale version bump.

## Idempotency

**Decision:** All mutating source-submission endpoints (`POST /ingest/*`) accept an optional `Idempotency-Key` header. If a request with the same key and same authenticated user is received while a prior request with that key is still `processing` or already `processed`, the endpoint returns the existing result rather than starting a duplicate ingestion.

**Reason:** Directly addresses the DDD's documented concurrency concern (Section 24 — concurrent resubmission race) at the API layer: a double-tap on "Submit" or a retried request after a network blip must not create two competing ingestion runs against the same `UNIQUE(user_id)` row. Combined with the DDD's `INSERT ... ON CONFLICT (user_id) DO UPDATE` pattern, the idempotency key prevents the *request* from being reprocessed at all, which is a stronger guarantee than relying on the database constraint alone.

**Not applied to:** `GET` endpoints (naturally idempotent) or the Mentor message endpoint (each message is a genuinely new conversational turn, not a retryable duplicate-risk action).

## Pagination Strategy

Per DDD Section 16: **keyset pagination**, not offset-based, applied only where a source document confirms a list can grow (Mentor Messages). Query parameters: `?before=<ISO8601 timestamp>&limit=<n, default 50, max 100>`. Response includes a `pagination` object:
```json
"pagination": { "hasMore": true, "nextCursor": "2026-08-27T10:00:00Z" }
```
**All other list endpoints in this spec return their full result set unpaginated**, because DDD Section "Potential Scalability Issues" confirms per-user list sizes (claims, module outputs) are small and bounded — adding pagination there would be speculative complexity against a confirmed-small dataset.

## Sorting

Confirmed sort order: Mentor Messages return chronological (`created_at ASC`). Skill Gap / Roadmap ordering is **pre-computed by the RAG layer** and returned in final display order within the response body — there is no `?sort=` query parameter on any Intelligence endpoint, since no user-driven re-sorting requirement is confirmed (SRS FR-SYS-004, carried forward as **[REQUIRES CLARIFICATION]**).

## Filtering

The only confirmed filter is `claim_type` on the Profile Claims endpoint (Part B). No other endpoint accepts filter query parameters, since no other filtering requirement is confirmed anywhere in source documents.

## Rate Limiting

Per TDD Section 23, applied via Vercel Edge Middleware. Response headers on every rate-limited endpoint:
```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 7
X-RateLimit-Reset: 1735300000
```
Exceeding the limit returns `429` with `error.code = "RATE_LIMITED"` and a `Retry-After` header. Specific limits are stated per-endpoint in Part B; all figures are **[ASSUMPTION — conservative engineering defaults, per TDD Section 23, pending product/security sign-off]**, since no source document specifies numeric rate-limit thresholds.

## Caching

`GET` requests to Intelligence/Optimization endpoints are backed by the DDD's `generated_outputs` cache (version-keyed, not time-keyed — see DDD Section 14). The API layer itself sets `Cache-Control: private, no-store` on all authenticated responses (preventing any shared/CDN caching of per-user data), while the *application-level* cache (Supabase-backed) is what actually avoids redundant Gemini calls. This distinction — no HTTP caching, but a real data-tier cache — matters because per-user API responses must never be cacheable by a shared proxy/CDN (SRS SEC-003 data isolation).

## Authentication Middleware

Every route under `/api/v1/*` except `/health` and `/auth/webhook/clerk` passes through Clerk's Next.js middleware (`clerkMiddleware`), which verifies the session JWT before the Route Handler executes. An unauthenticated request receives `401 UNAUTHENTICATED` before any business logic runs (App Flow Spec SYS-02/FR-SYS-001).

## Authorization Middleware

Since only one confirmed role exists (SRS Section 4), "authorization" in this API is entirely **data-scoping**, not role-checking: every query handler resolves the authenticated `userId` from the verified session and scopes all database access to that user (enforced doubly — application-level `WHERE user_id = ...` and database-level RLS per DDD Section 30). There is no endpoint in this spec that accepts a target-user identifier as a request parameter; the acting user is always implicit from the session, which structurally prevents any horizontal-privilege-escalation vector (SRS SEC-003).

---

# PART B — ENDPOINT DEFINITIONS

> Shared fields, stated once here rather than repeated on every endpoint: **Headers** = `Authorization` (session cookie/JWT, handled transparently by Clerk's middleware — not a manually-set header in practice) + `Content-Type: application/json` for bodies. **Authentication Requirement** = required on all endpoints in this Part unless stated otherwise. **Authorization Requirement** = own-data-only (see Part A). **Required Role/Permission** = Registered End User (the only role, per SRS Section 4) unless stated otherwise.

## 1. Authentication APIs

Per TDD Section 7, sign-up/login/logout/password-reset are handled by **Clerk's own hosted client SDK directly** — SkillMint's backend does not implement custom `/login`, `/signup`, `/logout` endpoints. This is a deliberate architectural choice (avoids reimplementing credential handling SRS SEC-001 already delegates to Clerk), not a gap. The one backend endpoint in this category is the **inbound webhook** Clerk calls to notify SkillMint of account lifecycle events.

### AUTH-API-01 — Clerk Webhook Receiver
1. **Endpoint ID:** `AUTH-API-01`
2. **Method:** `POST`
3. **URL:** `/api/v1/auth/webhook/clerk`
4. **Purpose:** Receive `user.created` and `user.deleted` events from Clerk to keep the `users` table in sync (TDD Section 7 sequence diagram).
5. **Authentication:** None (Clerk-to-server call) — **verified instead via Svix webhook signature** (Clerk's webhook delivery mechanism), checked against a shared signing secret.
6. **Authorization:** N/A (system-to-system).
7. **Required Role:** N/A.
8. **Path Params:** None.
9. **Query Params:** None.
10. **Headers:** `svix-id`, `svix-timestamp`, `svix-signature` (Clerk/Svix webhook headers, required for signature verification).
11. **Request Body:** Clerk's standard webhook payload — `{ "type": "user.created" | "user.deleted", "data": { "id": "<clerk_user_id>", "email_addresses": [...] } }`.
12. **Validation Rules:** Signature MUST verify against the webhook secret before the payload is trusted; malformed/unverifiable payloads are rejected with `401` and never processed.
13. **Response Body:** `{ "success": true, "data": { "processed": true } }`.
14. **HTTP Status Codes:** `200` (processed), `400` (malformed payload), `401` (signature verification failed).
15. **Error Responses:** `UNAUTHENTICATED` (signature failure — reused here for "untrusted caller," even though this isn't a user-facing auth error).
16. **Pagination:** N/A.
17. **Filtering:** N/A.
18. **Sorting:** N/A.
19. **Rate Limits:** None (trusted, signature-verified caller only).
20. **Caching:** `no-store`.
21. **Security Considerations:** Signature verification is mandatory and non-optional — an unverified webhook endpoint would be a direct account-takeover/data-injection vector (an attacker could POST a fake `user.deleted` event). On `user.created`, inserts a `users` row (`clerk_user_id`, `email`). On `user.deleted`, triggers the same data-purge path as `ACCT-API-02` (Section 8) — ensuring a deletion initiated from Clerk's own dashboard (not just SkillMint's UI) still fully purges Supabase-side data.

---

## 2. User APIs

### USER-API-01 — Get Current User
1. **Endpoint ID:** `USER-API-01`
2. **Method:** `GET`
3. **URL:** `/api/v1/users/me`
4. **Purpose:** Fetch the authenticated user's basic account record (Account Settings screen, SCR-26).
9. **Query Params:** None.
11. **Request Body:** None.
12. **Validation Rules:** N/A.
13. **Response Body:**
```json
{ "success": true, "data": { "id": "uuid", "email": "user@example.com", "createdAt": "2026-01-01T00:00:00Z" } }
```
14. **HTTP Status Codes:** `200`, `401`.
15. **Error Responses:** `UNAUTHENTICATED`.
16–18. N/A (single object, no list).
19. **Rate Limits:** None beyond global authenticated-request baseline (Part D).
20. **Caching:** `no-store`.
21. **Security Considerations:** Returns only the calling user's own row (`WHERE clerk_user_id = <session subject>`) — no user ID is ever accepted as an input parameter for this endpoint, structurally preventing enumeration of other users' data.

---

## 3. Career Profile Ingestion APIs (FR-INGEST-001–004)

### INGEST-API-01 — Submit Resume
1. **Endpoint ID:** `INGEST-API-01`
2. **Method:** `POST`
3. **URL:** `/api/v1/ingest/resume`
4. **Purpose:** Upload and trigger parsing of a resume PDF (FR-INGEST-001).
10. **Headers:** `Content-Type: multipart/form-data`; optional `Idempotency-Key`.
11. **Request Body:** Multipart form with a single `file` field (PDF).
12. **Validation Rules:** File MUST be `application/pdf` MIME type; file size MUST be ≤2MB — both checked server-side (re-validated, not trusted from client-side checks alone, per SRS SEC-011). Oversized/wrong-type files are rejected **before** the file is persisted to Supabase Storage.
13. **Response Body (202 Accepted):**
```json
{ "success": true, "data": { "ingestionId": "uuid", "status": "processing" } }
```
14. **HTTP Status Codes:** `202` (accepted, processing async — per TDD's chained-serverless-function design, Section 15), `400` (invalid file type/size), `401`, `409` (a resume ingestion is already `processing` for this user), `413` (payload too large, if the platform-level limit is hit before application validation even runs).
15. **Error Responses:** `VALIDATION_ERROR` (`details: {"field": "file", "issue": "exceeds_2mb_limit"}` or `{"issue": "invalid_file_type"}`), `CONFLICT`.
16–18. N/A.
19. **Rate Limits:** 5 submissions per hour per user — **[ASSUMPTION]**, prevents abuse of the parsing pipeline/Gemini quota via repeated resubmission.
20. **Caching:** `no-store` (mutating endpoint).
21. **Security Considerations:** Server-side file-type/size re-validation (SEC-011); the uploaded file is written to a private Supabase Storage bucket with a short-lived signed URL for the parsing function only, then deleted immediately post-parse (BR-G5) — this endpoint's handler is the one place in the codebase responsible for guaranteeing that deletion actually happens, so its error paths must not leave an orphaned file in storage even on parse failure (the one automatic retry, FR-INGEST-001, happens before deletion; final failure still triggers cleanup).

### INGEST-API-02 — Get Resume Ingestion Status
1. **Endpoint ID:** `INGEST-API-02`
2. **Method:** `GET`
3. **URL:** `/api/v1/ingest/resume`
4. **Purpose:** Poll/fetch current status and (if processed) structured-data highlights for the resume source (feeds SCR-08 Source Card and TanStack Query polling per TDD Section 3).
13. **Response Body:**
```json
{ "success": true, "data": {
  "status": "processed",
  "skillsDetectedCount": 12,
  "submittedAt": "2026-08-27T10:00:00Z",
  "processedAt": "2026-08-27T10:00:05Z"
} }
```
(`status` values: `pending | validating | processing | processed | failed`; `data: null` if never submitted.)
14. **HTTP Status Codes:** `200` (including when no ingestion exists yet — returns `data: null`, not a 404, since "no resume submitted yet" is a normal, expected state, not an error), `401`.
19. **Rate Limits:** None beyond baseline (this is the endpoint TanStack Query polls, per TDD Section 3 — see Part D for the polling-specific rate consideration).
20. **Caching:** `no-store` (status must always be live).
21. **Security Considerations:** Never returns `structured_data` in full here (only the `skillsDetectedCount` summary) — full structured data is consumed server-side by UCIE, not exposed via this status-check endpoint, minimizing PII exposure surface on a frequently-polled endpoint.

### INGEST-API-03 — Submit GitHub Link
1. **Endpoint ID:** `INGEST-API-03`
2. **Method:** `POST`
3. **URL:** `/api/v1/ingest/github`
4. **Purpose:** Submit a GitHub profile URL for signal extraction (FR-INGEST-002).
10. **Headers:** Optional `Idempotency-Key`.
11. **Request Body:** `{ "profileUrl": "https://github.com/username" }`.
12. **Validation Rules:** `profileUrl` MUST match a GitHub profile URL pattern (`^https://github\.com/[\w-]+/?$`); MUST NOT resolve to a private/internal IP (SSRF prevention, SRS SEC-012) — checked before any outbound GitHub API call is made.
13. **Response Body (202):** `{ "success": true, "data": { "ingestionId": "uuid", "status": "processing" } }`.
14. **HTTP Status Codes:** `202`, `422` (invalid URL format), `401`, `409` (already processing).
15. **Error Responses:** `VALIDATION_ERROR`.
19. **Rate Limits:** 10 submissions per hour per user — **[ASSUMPTION]**.
20. **Caching:** `no-store`.
21. **Security Considerations:** SSRF prevention (Section 12 validation) is mandatory since this endpoint triggers a server-side outbound request to a user-supplied URL's *domain* (GitHub's own API, not the raw URL itself, since extraction goes through the GitHub API rather than fetching the profile page directly) — even so, the username is user-supplied input passed into that API call and must be validated/escaped.

### INGEST-API-04 — Get GitHub Ingestion Status
1. **Endpoint ID:** `INGEST-API-04`
2. **Method:** `GET`
3. **URL:** `/api/v1/ingest/github`
4. **Purpose:** Poll/fetch GitHub ingestion status (User Stories Feature 2.2 AC1/AC2).
13. **Response Body:**
```json
{ "success": true, "data": {
  "status": "processed",
  "publicRepoCount": 8,
  "insufficientEvidence": false,
  "processedAt": "2026-08-27T10:05:00Z"
} }
```
14. **HTTP Status Codes:** `200`, `401`.
19. **Rate Limits:** None beyond baseline.
20. **Caching:** `no-store`.
21. **Security Considerations:** `repo_signals`/`aggregate_signal` full detail is not returned here (summary only) — full signal detail is consumed by UCIE server-side and surfaced to the user only through the GitHub Optimization module (`OPT-API-02`), not duplicated across endpoints.

### INGEST-API-05 / 06 — Submit / Get Portfolio Ingestion
Mirrors INGEST-API-03/04 structurally. `POST /api/v1/ingest/portfolio` with body `{ "portfolioUrl": "https://..." }`; validation includes SSRF prevention and — per DDD/App Flow's unresolved edge case — **[REQUIRES CLARIFICATION]** whether a non-portfolio URL is rejected outright or accepted and processed with best-effort extraction (this endpoint currently accepts any syntactically-valid, non-internal URL and defers the "is this actually a portfolio" judgment to the crawler/UCIE layer, pending that product decision). `GET /api/v1/ingest/portfolio` returns `{ status, processedAt }`.

### INGEST-API-07 / 08 — Submit / Get LinkedIn Ingestion (BLOCKED)
1. **Endpoint ID:** `INGEST-API-07`
2. **Method:** `POST`
3. **URL:** `/api/v1/ingest/linkedin`
4. **Purpose:** Placeholder endpoint for FR-INGEST-004 — **not functional**.
13. **Response Body:** `{ "success": false, "error": { "code": "FEATURE_UNAVAILABLE", "message": "LinkedIn connection is not yet available.", "details": {} } }`.
14. **HTTP Status Codes:** `503` for both `POST` and `GET` variants, unconditionally, until FR-INGEST-004 is unblocked.
21. **Security Considerations:** Returning a clean, explicit `FEATURE_UNAVAILABLE` response (rather than a generic 404/500) lets the frontend render the "Coming Soon" Locked/Gated Card (UI/UX Spec SCR-08) correctly, and avoids the frontend team building against an undefined/guessed contract for a feature that may change shape entirely once unblocked.

### INGEST-API-09 — Get Aggregate Ingestion Status
1. **Endpoint ID:** `INGEST-API-09`
2. **Method:** `GET`
3. **URL:** `/api/v1/ingest/status`
4. **Purpose:** Single batched call returning all 4 sources' status in one response — feeds SCR-08 (Career Profile Input) and the Dashboard's "N of 4 sources connected" summary (FR-DASH-001) without 4 separate round-trips.
13. **Response Body:**
```json
{ "success": true, "data": {
  "resume": { "status": "processed" },
  "github": { "status": "processed" },
  "portfolio": { "status": "pending" },
  "linkedin": { "status": "blocked" },
  "sourceCount": 2
} }
```
19. **Rate Limits:** None beyond baseline; this is the endpoint intended to *replace* 4 separate polling calls, directly mitigating the N+1-style risk identified in the DDD.
20. **Caching:** `no-store`.
21. **Security Considerations:** Same summary-only exposure principle as INGEST-API-02/04.

---

## 4. Unified Career Profile APIs (FR-UCIE-001/002)

### PROFILE-API-01 — Get Unified Career Profile Summary
1. **Endpoint ID:** `PROFILE-API-01`
2. **Method:** `GET`
3. **URL:** `/api/v1/profile`
4. **Purpose:** Fetch profile-level metadata (version, source count, updated timestamp) — used by the Dashboard header's "Profile confidence" summary (UI/UX Spec SCR-14).
13. **Response Body:** `{ "success": true, "data": { "version": 3, "sourceCount": 2, "updatedAt": "..." } }` (or `data: null` if UCIE hasn't run yet).
14. **HTTP Status Codes:** `200`, `401`.
20. **Caching:** `no-store`.
21. **Security Considerations:** N/A beyond standard own-data scoping.

### PROFILE-API-02 — List Profile Claims
1. **Endpoint ID:** `PROFILE-API-02`
2. **Method:** `GET`
3. **URL:** `/api/v1/profile/claims`
4. **Purpose:** Fetch normalized claims (skills, experience, education, certifications, projects) — consumed internally by module UIs that display evidence (e.g., Resume Optimization referencing specific claims).
9. **Query Params:** `?type=skill|experience|education|certification|project` (optional filter — the one confirmed filter in this API, per Part A).
12. **Validation Rules:** `type`, if provided, MUST be one of the 5 enum values; invalid values return `VALIDATION_ERROR`.
13. **Response Body:**
```json
{ "success": true, "data": { "claims": [
  { "id": "uuid", "claimType": "skill", "claimValue": {"name": "React"}, "confidenceScore": 0.85, "corroboratingSources": ["resume", "github"], "isConflicting": false }
]}}
```
14. **HTTP Status Codes:** `200`, `401`, `422` (invalid `type` filter).
16. **Pagination:** None (per Part A — confirmed-small list).
21. **Security Considerations:** Own-profile-only, enforced via the same `profile_id` resolved from the session's `userId`, never accepted as a request parameter.

---

## 5. Career Intelligence Module APIs (FR-SALARY-001, FR-SKILLGAP-001, FR-ROADMAP-001, FR-OPP-001)

### INTEL-API-01 — Get Salary Intelligence
1. **Endpoint ID:** `INTEL-API-01`
2. **Method:** `GET`
3. **URL:** `/api/v1/intelligence/salary`
4. **Purpose:** Fetch (cache-hit) or trigger generation of (cache-miss) the Salary Intelligence module output (FR-SALARY-001).
9. **Query Params:** None (current/target salary are submitted via `POST`, see INTEL-API-02).
13. **Response Body (cache hit, `200`):**
```json
{ "success": true, "data": {
  "status": "ready",
  "range": { "min": 800000, "max": 1000000, "currency": "INR" },
  "confidence": "medium",
  "gapToTarget": null,
  "framing": "Estimated, market-based — not guaranteed.",
  "generatedAt": "2026-08-27T09:00:00Z"
}}
```
**Response Body (cache miss, generation in progress, `202`):** `{ "success": true, "data": { "status": "generating" } }` — frontend polls this same endpoint until `status: "ready"` (or `"failed"`).
**Response Body (insufficient profile data, `200`):** `{ "success": true, "data": { "status": "insufficient_data", "reason": "Add more career sources to unlock this." } }` — deliberately a `200`, not an error, since this is a designed empty state (UI/UX Spec Empty States), not a failure.
14. **HTTP Status Codes:** `200`, `202`, `401`, `503` (`UPSTREAM_QUOTA_EXCEEDED` if Gemini is rate-limited — FR-RAG-001 error condition).
19. **Rate Limits:** 10 generation-triggering requests per hour per user — **[ASSUMPTION]**, protects shared Gemini quota (TDD Section 23).
20. **Caching:** Backed by `generated_outputs` version-keyed cache (DDD Section 14) — repeated calls with no profile change return the cached row instantly without a new Gemini call.
21. **Security Considerations:** Response never includes raw retrieved market-data context or the internal prompt — only the final structured output, preventing prompt/corpus content leakage to the client.

### INTEL-API-02 — Submit Salary Targets
1. **Endpoint ID:** `INTEL-API-02`
2. **Method:** `POST`
3. **URL:** `/api/v1/intelligence/salary`
4. **Purpose:** Submit current/target salary figures, triggering regeneration of the Salary Intelligence output with this new context.
11. **Request Body:** `{ "currentSalary": 800000, "targetSalary": 1000000 }` (both optional, `currency` implicitly INR — **[REQUIRES CLARIFICATION]** multi-currency support not confirmed in any source document).
12. **Validation Rules:** Both fields, if present, MUST be positive numbers within a sane range (e.g., `0 < value < 100000000`) — an upper bound guards against obviously-invalid input, not a product-confirmed business rule.
13. **Response Body:** Same shape as INTEL-API-01's `202` response — submission always triggers async regeneration.
14. **HTTP Status Codes:** `202`, `422`, `401`.
19. **Rate Limits:** Shares the same 10/hour bucket as INTEL-API-01 (both consume Gemini quota).

### INTEL-API-03 — Get Skill Gap Analysis
Mirrors INTEL-API-01's structure. `GET /api/v1/intelligence/skill-gap`. Response `data.gaps` is an array, each item: `{ "skillName": "...", "priority": "high", "difficulty": "medium", "learningTimeWeeks": 6, "salaryImpactRange": {"min": 50000, "max": 150000} }` — pre-ordered by the RAG layer (Part A, Sorting).

### INTEL-API-04 — Get Career Roadmap
Mirrors INTEL-API-01. `GET /api/v1/intelligence/roadmap`. Response `data.steps` is an ordered array: `{ "sequence": 1, "title": "...", "status": "upcoming|current|complete", "linkedRecommendations": [{"type": "course", "id": "..."}] }`.

### INTEL-API-05 — Get Career Opportunity Intelligence
Mirrors INTEL-API-01. `GET /api/v1/intelligence/opportunities`. Response `data.suggestions` array: `{ "role": "...", "rationale": "...", "matchConfidence": "high|medium|low" }`. Minimum suggestion count is **[REQUIRES CLARIFICATION]** per User Stories Feature 5.4 — the endpoint returns whatever the RAG layer produces without an artificial minimum enforced at the API layer.

---

## 6. Optimization & Recommendation APIs (FR-OPT-001–007)

### OPT-API-01 — Get Resume Optimization Suggestions
`GET /api/v1/optimization/resume` — mirrors the Intelligence module response pattern (`status: ready|generating|insufficient_data|failed`). `data.suggestions` array, each referencing a specific claim/gap: `{ "suggestion": "Quantify the impact in this role description.", "relatedClaimId": "uuid" }`.

### OPT-API-02 — Get GitHub Optimization Suggestions
`GET /api/v1/optimization/github` — same pattern, suggestions reference specific repo signals: `{ "suggestion": "Add a README to this project.", "repoName": "my-project" }`.

### OPT-API-03 — Get Portfolio Optimization Suggestions
`GET /api/v1/optimization/portfolio` — same pattern.

### OPT-API-04 — Get LinkedIn Optimization Suggestions (BLOCKED)
`GET /api/v1/optimization/linkedin` — returns `503 FEATURE_UNAVAILABLE`, identical reasoning to INGEST-API-07/08, since this module structurally depends on `linkedin_ingestions` data that doesn't exist yet.

### OPT-API-05 — Get Course Recommendations
`GET /api/v1/recommendations/courses` — `data.courses` array: `{ "title": "...", "provider": "...", "addressesGap": "React", "url": "..." }`. **[REQUIRES CLARIFICATION]** underlying course-data source is unnamed (SRS FR-OPT-005) — this endpoint's contract is stable regardless of which provider eventually backs it.

### OPT-API-06 — Get Certification Recommendations
`GET /api/v1/recommendations/certifications` — same pattern as OPT-API-05.

### OPT-API-07 — Create Mentor Conversation
1. **Endpoint ID:** `OPT-API-07`
2. **Method:** `POST`
3. **URL:** `/api/v1/mentor/conversations`
4. **Purpose:** Start a new AI Career Mentor conversation thread (FR-OPT-007).
11. **Request Body:** `{}` (no input required — a conversation starts empty).
13. **Response Body:** `{ "success": true, "data": { "conversationId": "uuid", "createdAt": "..." } }`.
14. **HTTP Status Codes:** `201`, `401`.
19. **Rate Limits:** 20 new conversations per day per user — **[ASSUMPTION]**.

### OPT-API-08 — List Mentor Conversations
`GET /api/v1/mentor/conversations` — returns `data.conversations: [{ conversationId, createdAt, lastMessagePreview }]`, unpaginated (small per-user count expected).

### OPT-API-09 — Get Mentor Conversation Messages
1. **Endpoint ID:** `OPT-API-09`
2. **Method:** `GET`
3. **URL:** `/api/v1/mentor/conversations/{conversationId}/messages`
8. **Path Params:** `conversationId` (uuid) — MUST belong to the authenticated user; a mismatched ID returns `404 RESOURCE_NOT_FOUND`, not `403`, to avoid confirming the existence of another user's conversation ID (SRS SEC-003 enumeration-prevention pattern, consistent with the login-failure genericity elsewhere in this system).
9. **Query Params:** `?before=<timestamp>&limit=<n>` — **this is the one endpoint in the entire API that uses the keyset pagination scheme** (Part A), since a long-running Mentor conversation is the one genuinely unbounded list in the schema.
13. **Response Body:** `{ "success": true, "data": { "messages": [{ "id", "role", "content", "createdAt" }], "pagination": { "hasMore": false, "nextCursor": null } } }`.
14. **HTTP Status Codes:** `200`, `401`, `404`.

### OPT-API-10 — Send Mentor Message
1. **Endpoint ID:** `OPT-API-10`
2. **Method:** `POST`
3. **URL:** `/api/v1/mentor/conversations/{conversationId}/messages`
8. **Path Params:** `conversationId` (uuid, own-conversation only, same 404-not-403 pattern as above).
11. **Request Body:** `{ "content": "What certifications would help me most?" }`.
12. **Validation Rules:** `content` NOT NULL, non-empty, max length **[ASSUMPTION — 2000 characters]**, since no source document specifies a message length limit.
13. **Response Body (`201`):** `{ "success": true, "data": { "userMessage": {...}, "assistantMessage": {...} } }` — both the persisted user turn and the generated assistant turn are returned together, since the frontend needs both to render the exchange (avoids a second round-trip to fetch the AI's reply).
14. **HTTP Status Codes:** `201`, `422`, `401`, `404`, `503` (`UPSTREAM_QUOTA_EXCEEDED`).
15. **Error Responses:** On off-topic/abusive input (User Stories Feature 6.7 AC2), this endpoint still returns `201` with a declining `assistantMessage` content (e.g., "Let's keep this focused on your career questions") — this is not an API-level error, it's a valid conversational outcome, consistent with the App Flow Spec's treatment of this as "a plain system message, not an error style."
19. **Rate Limits:** 30 messages per hour per user — **[ASSUMPTION]**, the tightest Gemini-quota-protecting limit in this spec given Mentor is P3/lowest priority (SRS Section 25) and the most open-ended in potential usage volume.

---

## 7. Account/Settings APIs (FR-ACCT-001/002)

### ACCT-API-01 — Get Account Settings
`GET /api/v1/account` — alias/extension of `USER-API-01`, included separately here because Account Settings (SCR-26) may eventually surface fields beyond the bare user record (SRS FR-ACCT-001 notes exact fields are **[REQUIRES CLARIFICATION]**) — kept as its own endpoint so `USER-API-01` (used broadly, e.g., by the Navbar account menu) isn't coupled to Settings-page-specific field growth later.

### ACCT-API-02 — Delete Account
1. **Endpoint ID:** `ACCT-API-02`
2. **Method:** `DELETE`
3. **URL:** `/api/v1/account`
4. **Purpose:** Permanently delete the user's account and all associated data (FR-ACCT-002).
10. **Headers:** `Idempotency-Key` **required** (not optional) — a duplicate deletion request (e.g., a double-click before the UI disables the button) must not attempt to purge already-purged data or throw a confusing "not found" error on the second call; the idempotency layer returns the original `202` response again instead.
11. **Request Body:** `{ "confirmation": true }` — an explicit boolean flag mirroring the UI's required confirmation checkbox (UI/UX Spec SCR-27), so a bare `DELETE` call without confirmation is rejected even if somehow issued outside the normal UI flow.
12. **Validation Rules:** `confirmation` MUST be `true`; a missing/false value returns `422`, not a silent no-op, so the client always gets an explicit signal about why deletion didn't proceed.
13. **Response Body:** `{ "success": true, "data": { "status": "processing" } }` (`202` — deletion is async per DDD Section 24's transactional design: Supabase purge, then Clerk deletion).
14. **HTTP Status Codes:** `202`, `422` (missing confirmation), `401`.
15. **Error Responses:** If the Clerk-side deletion step fails after Supabase data is already purged (DDD Section 24's documented partial-failure case), this endpoint has already returned `202` by that point — the failure is recorded in `audit_log_entries` (`account_deletion_failed`) for manual operator follow-up, **not** surfaced back to the client via this request/response cycle, since the client has already moved on (logged out) by the time that failure could occur. This is an explicit, accepted limitation carried forward from the DDD, not an oversight.
19. **Rate Limits:** 1 request per minute per user — **[ASSUMPTION]**, this endpoint has no legitimate high-frequency use case.
21. **Security Considerations:** 🔒 The single highest-severity endpoint in the entire API. Requires an authenticated session (no separate re-authentication/password-confirm step is specified in any source document — **[REQUIRES CLARIFICATION]** whether step-up authentication should be required here, a common pattern for destructive account actions that this spec flags but does not unilaterally add, since it wasn't a stated requirement).

---

## 8. Health APIs

### HEALTH-API-01 — Basic Health Check
1. **Endpoint ID:** `HEALTH-API-01`
2. **Method:** `GET`
3. **URL:** `/api/v1/health`
4. **Purpose:** Liveness check for uptime monitoring (no source document explicitly requires this, but it's a standard operational necessity for any deployed service — **[ASSUMPTION]**).
5. **Authentication:** None (public, unauthenticated — required for external uptime monitors to call it without credentials).
13. **Response Body:** `{ "success": true, "data": { "status": "ok", "timestamp": "..." } }`.
14. **HTTP Status Codes:** `200` (always, unless the process itself is unresponsive, in which case there's no response at all — that's the signal a monitor watches for).
19. **Rate Limits:** None.
20. **Caching:** `no-store`.
21. **Security Considerations:** Must not leak any internal detail (no dependency status, no version strings beyond what's already public) — kept deliberately minimal to avoid becoming a reconnaissance endpoint.

### HEALTH-API-02 — Dependency Health Check
1. **Endpoint ID:** `HEALTH-API-02`
2. **Method:** `GET`
3. **URL:** `/api/v1/health/dependencies`
4. **Purpose:** Deeper check confirming Supabase and Gemini connectivity — useful for the monitoring described in TDD Section 21 (Gemini quota, Supabase caps).
5. **Authentication:** **Required, and restricted to a service-level check** — **[ASSUMPTION]** this should not be a fully public endpoint (unlike HEALTH-API-01), since dependency-status detail is more useful to an attacker than a simple liveness ping; recommend gating behind a shared operational secret header (`X-Health-Check-Token`) rather than a normal user session, since no human user should call this.
13. **Response Body:** `{ "success": true, "data": { "supabase": "ok", "gemini": "ok", "clerk": "ok" } }` — reports up/down per dependency without further detail.
14. **HTTP Status Codes:** `200` (all healthy), `207`-equivalent-via-`200`-with-per-field-status (kept simple — no true HTTP 207 multi-status semantics, just a flat status object), `503` (if this endpoint's own logic fails entirely).
21. **Security Considerations:** Gated as above; even the coarse "ok/degraded" status per dependency should not include latency numbers, error messages, or endpoint URLs, keeping it non-reconnaissance-useful.

---

# PART C — SEARCH, NOTIFICATION, ADMIN APIs

Per the requested categories in this task, and consistent with every prior document in this project's chain:

**Search APIs:** **Not defined.** No search requirement is confirmed anywhere in the PRD, User Stories, App Flow Spec, SRS (FR-SYS-004), TDD (Section 19), or DDD (Section 18). Building search endpoints now would mean inventing a contract with no confirmed shape.

**Notification APIs:** **Not defined.** Same reasoning, per SRS FR-SYS-005 and TDD Section 18 — only Resend (email infrastructure) is confirmed, with no defined trigger events. The one email SkillMint is confirmed to send (password reset) is issued by **Clerk directly**, not by a SkillMint-owned notification endpoint.

**Admin APIs:** **Not defined.** No Admin role is confirmed (SRS Section 4, TDD Section 8) — there is no authenticated actor in this system's confirmed scope who would call an Admin endpoint.

---

# PART D — RATE LIMITING SUMMARY TABLE

| Endpoint | Limit | Window | Rationale |
|---|---|---|---|
| Login (Clerk-hosted, not SkillMint's own endpoint) | Clerk-managed | — | Outside SkillMint's direct control; **[REQUIRES CLARIFICATION]** whether Clerk's defaults are sufficient (SRS SEC-007) |
| `POST /ingest/resume` | 5 | 1 hour | Parsing-pipeline abuse prevention |
| `POST /ingest/github` | 10 | 1 hour | GitHub API rate-limit protection |
| `POST /ingest/portfolio` | 10 | 1 hour | Crawler abuse prevention |
| `GET /ingest/*` (status polling) | 60 | 1 minute | Generous, since this is the endpoint the frontend legitimately polls during active processing; limit exists only to catch a runaway client-side polling bug, not normal usage |
| `GET/POST /intelligence/*` | 10 | 1 hour | Gemini quota protection (shared across all Intelligence endpoints per user) |
| `GET /optimization/*`, `/recommendations/*` | 10 | 1 hour | Same Gemini-quota bucket reasoning |
| `POST /mentor/conversations` | 20 | 1 day | Prevents unbounded conversation-thread creation |
| `POST /mentor/.../messages` | 30 | 1 hour | Tightest limit — most open-ended Gemini usage per request |
| `DELETE /account` | 1 | 1 minute | No legitimate high-frequency case |
| `GET /health` | None | — | Public monitoring endpoint |

All figures above are **[ASSUMPTION]**, explicitly flagged for product/security sign-off, per Part A.

---

# PART E — API ENDPOINT INVENTORY

| ID | Method | URL | Maps to FR | Auth |
|---|---|---|---|---|
| AUTH-API-01 | POST | `/auth/webhook/clerk` | FR-AUTH-001 (sync) | Webhook signature |
| USER-API-01 | GET | `/users/me` | — (supporting) | Session |
| INGEST-API-01 | POST | `/ingest/resume` | FR-INGEST-001 | Session |
| INGEST-API-02 | GET | `/ingest/resume` | FR-INGEST-001 | Session |
| INGEST-API-03 | POST | `/ingest/github` | FR-INGEST-002 | Session |
| INGEST-API-04 | GET | `/ingest/github` | FR-INGEST-002 | Session |
| INGEST-API-05 | POST | `/ingest/portfolio` | FR-INGEST-003 | Session |
| INGEST-API-06 | GET | `/ingest/portfolio` | FR-INGEST-003 | Session |
| INGEST-API-07 | POST | `/ingest/linkedin` | FR-INGEST-004 (blocked) | Session |
| INGEST-API-08 | GET | `/ingest/linkedin` | FR-INGEST-004 (blocked) | Session |
| INGEST-API-09 | GET | `/ingest/status` | FR-DASH-001, FR-DASH-002 | Session |
| PROFILE-API-01 | GET | `/profile` | FR-UCIE-001 | Session |
| PROFILE-API-02 | GET | `/profile/claims` | FR-UCIE-001/002 | Session |
| INTEL-API-01 | GET | `/intelligence/salary` | FR-SALARY-001 | Session |
| INTEL-API-02 | POST | `/intelligence/salary` | FR-SALARY-001 | Session |
| INTEL-API-03 | GET | `/intelligence/skill-gap` | FR-SKILLGAP-001 | Session |
| INTEL-API-04 | GET | `/intelligence/roadmap` | FR-ROADMAP-001 | Session |
| INTEL-API-05 | GET | `/intelligence/opportunities` | FR-OPP-001 | Session |
| OPT-API-01 | GET | `/optimization/resume` | FR-OPT-001 | Session |
| OPT-API-02 | GET | `/optimization/github` | FR-OPT-002 | Session |
| OPT-API-03 | GET | `/optimization/portfolio` | FR-OPT-003 | Session |
| OPT-API-04 | GET | `/optimization/linkedin` | FR-OPT-004 (blocked) | Session |
| OPT-API-05 | GET | `/recommendations/courses` | FR-OPT-005 | Session |
| OPT-API-06 | GET | `/recommendations/certifications` | FR-OPT-006 | Session |
| OPT-API-07 | POST | `/mentor/conversations` | FR-OPT-007 | Session |
| OPT-API-08 | GET | `/mentor/conversations` | FR-OPT-007 | Session |
| OPT-API-09 | GET | `/mentor/conversations/{id}/messages` | FR-OPT-007 | Session |
| OPT-API-10 | POST | `/mentor/conversations/{id}/messages` | FR-OPT-007 | Session |
| ACCT-API-01 | GET | `/account` | FR-ACCT-001 | Session |
| ACCT-API-02 | DELETE | `/account` | FR-ACCT-002 | Session |
| HEALTH-API-01 | GET | `/health` | — (operational) | None |
| HEALTH-API-02 | GET | `/health/dependencies` | — (operational) | Operational secret |

**Total: 31 endpoints** across 8 categories.

---

# PART F — FRONTEND ACTIONS WITH NO API CONTRACT (Gap Analysis)

Cross-referencing every user action in App Flow Spec Parts H (Detailed Flows) against the inventory above:

| App Flow Action | API Contract Status |
|---|---|
| AUTH-01–04 (Signup/Login/Logout/Password Reset UI actions) | ✅ Covered — but note: these call **Clerk's own client-side SDK directly**, not a SkillMint `/api/v1/auth/*` endpoint (Part B, Section 1). This is a deliberate architecture choice, not a gap, but is worth flagging clearly since it means the frontend team should not expect a SkillMint-owned login endpoint to exist. |
| AUTH-05 (Email Verification) | ⚠️ **No contract** — feature itself is unresolved (SRS FR-AUTH-005); no endpoint can be specified until product confirms whether/how this works. |
| AUTH-06 (OAuth/Social Login) | ⚠️ **No contract** — unscoped (SRS FR-AUTH-006); would be handled by Clerk's SDK if confirmed, likely requiring no new SkillMint endpoint at all, similar to AUTH-01–04. |
| PROF-01–04 (Source submissions) | ✅ Covered — INGEST-API-01 through 09. |
| UCIE-01 (Cross-source unification) | ✅ Covered indirectly — this is a system-internal process (TDD Section 9, `ucie` module) triggered by ingestion completion, not directly callable by the frontend; `PROFILE-API-01` exposes its *result*. No dedicated "trigger UCIE" endpoint is exposed to the client, which is correct per BR-G1 (UCIE is never bypassed or manually invoked by a user). |
| RAG-01 (Market intelligence retrieval) | ✅ Covered indirectly — same pattern as UCIE-01; exposed via each Intelligence/Optimization `GET` endpoint's cache-or-generate behavior, not a standalone "trigger RAG" endpoint. |
| INTEL-01–04 | ✅ Covered — INTEL-API-01–05. |
| OPT-01–07 | ✅ Covered — OPT-API-01–10. |
| DASH-01 (Dashboard module gating) | ✅ Covered — `INGEST-API-09` + `PROFILE-API-01` + batched `GET` calls to each Intelligence/Optimization endpoint supply everything the Dashboard needs; **[REQUIRES CLARIFICATION — minor implementation note, not a spec gap]** whether a single combined `GET /api/v1/dashboard` aggregator endpoint should be added later purely as a performance optimization (reducing the Dashboard's initial load to one round-trip instead of ~10) — not specified as a requirement anywhere, so not added speculatively here, but flagged as a reasonable future addition once real load-time data justifies it. |
| DASH-02 (Ingestion progress / analyzing state) | ✅ Covered — `INGEST-API-02/04/06/08` (per-source) + `INGEST-API-09` (aggregate) provide the polling data; the "analyzing" (UCIE) state specifically is inferable from `PROFILE-API-01`'s version not yet reflecting a just-completed ingestion — **[ASSUMPTION]** the frontend infers "UCIE is running" from a brief window where ingestion status is `processed` but profile version hasn't yet incremented, rather than a dedicated "UCIE status" endpoint; if this proves too implicit in practice, a dedicated `GET /api/v1/profile/status` endpoint should be added. |
| DASH-03/04 (Account Settings/Deletion) | ✅ Covered — ACCT-API-01/02. |
| DASH-05 (Data Export/Portability) | ⚠️ **No contract** — feature itself is unresolved (SRS FR-ACCT-003); cannot be specified until scoped. |
| SYS-02 (Session expiration) | N/A for a dedicated endpoint — handled by Clerk's session-refresh mechanism client-side, surfaced via any endpoint's `401` response (Part A, Authentication Middleware). |
| SYS-03 (Unauthorized access) | N/A for a dedicated endpoint — surfaced via any endpoint's `403`/`404` response, per the enumeration-prevention pattern used throughout Part B. |
| SYS-04 (Search/Filter/Sort/Pagination) | ⚠️ **No contract** — explicitly unconfirmed (Part C). |
| SYS-05 (Notifications) | ⚠️ **No contract** — explicitly unconfirmed (Part C). |
| Standalone single-source removal (DDD/SRS-identified gap) | ⚠️ **No contract** — no endpoint exists to disconnect/remove a single source independent of full account deletion, because no source document confirms this as a requirement (this gap was already flagged in the App Flow Spec's Part I, CRUD Operations Summary, and remains unresolved here). |

**Summary:** Every frontend action tied to a **confirmed** product requirement has a corresponding API contract in Part B. The gaps listed above are exclusively the same set of items already flagged as **[REQUIRES CLARIFICATION]** throughout the PRD → User Stories → App Flow → SRS → TDD → DDD chain — this API spec introduces no *new* unresolved gaps of its own, and resolves one implementation-level ambiguity (the LinkedIn/Search/Notification "what does the frontend even call" question) by defining explicit `FEATURE_UNAVAILABLE` contracts for the blocked features, so the frontend has something concrete to build against today even while the underlying product decisions remain open.

---

*End of document. This API Specification should be kept in sync with all prior SkillMint design documents. The three endpoints most likely to require contract changes once their upstream blockers resolve are INGEST-API-07/08 and OPT-API-04 (LinkedIn, pending FR-INGEST-004) and every `intelligence`/`optimization`/`recommendations` `GET` endpoint's actual output quality (pending the RAG market-data source decision, FR-RAG-001) — the contracts themselves are stable, but their real-world behavior depends on those two unresolved product/technical decisions.*
