# SkillMint — Security Design & Threat Model

**Source Documents:** SkillMint_PRD.md v1.0 · SkillMint_TDD.md v1.0 · SkillMint_API_Spec.md v1.0 · SkillMint_DDD.md v1.0
**Document Owner:** Application Security
**Version:** 1.0
**Status:** Draft for Engineering Handoff
**Last Updated:** August 27, 2026

> **This document does not claim SkillMint is secure.** It documents the security posture *as designed*, identifies where that design is strong, and — more importantly — identifies where it is **unverified, incomplete, or genuinely unresolved**. A control described here is a design intention, not a tested guarantee, until it has gone through the Testing/Pre-Production checklist gates in Part D. Several risks below are marked **UNRESOLVED** deliberately; shipping with an unresolved risk is a product/business decision this document surfaces but does not make.

---

# PART A — FOUNDATIONS

## 1. Security Objectives

1. **Confidentiality of career/PII data.** Resume content, GitHub/Portfolio/LinkedIn-derived signals, and salary figures are sensitive personal and financial information; only the owning user (and narrowly-scoped system processes) may ever read them.
2. **Integrity of the Unified Career Profile.** Cross-validated claims and confidence scores must not be tamperable by any party other than the UCIE process itself (BR-G1) — a compromised or buggy client must not be able to write directly to profile data.
3. **Availability appropriate to a decision-support tool, not a real-time system.** SkillMint informs salary negotiation and career decisions; brief unavailability is tolerable, but silent data corruption or a fabricated-looking output is not (ties to PRD BR-G2/BR-G3 — never overstate certainty).
4. **Accountability for the one irreversible action in the system.** Account deletion (FR-ACCT-002) must be traceable even though the deleted data itself must not survive (DDD's audit-log `SET NULL` design).
5. **Least exposure across a maximum-external-dependency architecture.** TDD Section 35 accepted 4 hard third-party dependencies (Clerk, Supabase, Gemini, GitHub) as a deliberate scale/budget trade-off — this objective exists specifically to ensure that trade-off doesn't silently become a security trade-off too (Section 3, Attack Surface, addresses this directly).

## 2. Assets

| Asset | Sensitivity | Where It Lives |
|---|---|---|
| Resume content (education, experience, skills) | High (PII) | Transiently in Supabase Storage; permanently as `resume_ingestions.structured_data` |
| GitHub/Portfolio extracted signals | Medium (professional, less sensitive than resume, but still profiling data) | `github_ingestions`, `portfolio_ingestions` |
| Unified Career Profile + claims | High (the synthesized, most complete picture of the user) | `unified_career_profiles`, `profile_claims` |
| Salary figures (current/target) | High (financial PII) | `intelligence/salary` request bodies, `generated_outputs` |
| Mentor conversation content | High (users may disclose sensitive career/personal context in free text) | `mentor_messages` |
| Clerk session tokens | Critical (direct account-takeover value) | Browser cookie/local storage, verified server-side per request |
| Supabase service-role key, Gemini API key, GitHub token, Clerk secret key | Critical (full backend/data compromise if leaked) | Vercel environment variables |
| Market Data Corpus | Low sensitivity (not PII) but **integrity-critical** — poisoned market data would corrupt every user's Salary/Skill Gap output | `market_data_corpus_documents`, `market_data_embeddings` |
| Audit log entries | Medium (proves/disproves deletion compliance) | `audit_log_entries` |

## 3. Threat Actors

| Actor | Motivation | Capability |
|---|---|---|
| Opportunistic external attacker | Credential stuffing, scraping PII for resale, generic web-app exploitation (bots) | Low-to-medium; automated tooling, no SkillMint-specific knowledge |
| Targeted attacker against a specific user | Access an individual's salary/career data (e.g., an ex-employer, a competitor recruiter) | Medium; may have social-engineering context on the target |
| Malicious/compromised end user | Abuse ingestion endpoints for SSRF, exhaust Gemini/GitHub quota affecting other users, probe for IDOR | Medium; has valid credentials, acts from inside the trust boundary |
| Insider (contractor/engineer with Supabase service-role or Vercel env access) | Direct data exfiltration, backdoor insertion | High capability, low likelihood at this team size — but **not zero**, and the current design has **no confirmed insider-threat control** (Section 24, flagged) |
| Supply-chain attacker (compromised npm package) | Inject malicious code that exfiltrates secrets or user data at build/runtime | Medium-high impact, addressed partially in Section 33/34 |
| Automated bot / scraper | Enumerate the Market Data Corpus, abuse public endpoints (`/health`), credential-stuff the login flow | Low-medium |

## 4. Attack Surface

- **Public, unauthenticated:** Landing page, `/health`, Clerk-hosted signup/login/reset pages (outside SkillMint's own attack surface, but a compromise there compromises SkillMint's users), the Clerk webhook receiver (`AUTH-API-01`).
- **Authenticated API surface:** All 31 endpoints in the API Spec — the largest surface, since every one accepts a verified-but-still-untrusted session and, in several cases, user-controlled URLs (`INGEST-API-03/05`) or free text later fed to an LLM (`OPT-API-10`).
- **Server-to-third-party surface:** Outbound calls to GitHub API, Gemini API, and arbitrary user-supplied portfolio/GitHub URLs (the crawler) — this is where SSRF risk concentrates (Section 19).
- **Build/CI surface:** GitHub Actions pipeline, npm dependency tree, Vercel's GitHub integration.
- **Infrastructure dashboards:** Vercel, Supabase, Clerk, Sentry, PostHog admin consoles — human-operated, credential-protected, and **currently undocumented** in terms of who has access and with what MFA policy (Section 24, unresolved).

## 5. Trust Boundaries

```mermaid
graph TB
    subgraph Untrusted["Untrusted Zone"]
        Browser[User Browser]
        AttackerURL[Attacker-influenced URL - GitHub/Portfolio link]
    end
    subgraph Edge["Vercel Edge - Boundary 1"]
        MW[Clerk Middleware]
        RateLimit[Rate Limiting]
    end
    subgraph AppTrusted["Application Trust Zone - Boundary 2"]
        RH[Route Handlers]
        Services[lib/services business logic]
    end
    subgraph DataTrusted["Data Trust Zone - Boundary 3"]
        RLS[Supabase RLS]
        DB[(Postgres)]
    end
    subgraph ExternalTrusted["Semi-Trusted External Services - Boundary 4"]
        Clerk[Clerk]
        Gemini[Gemini]
        GitHubAPI[GitHub API]
    end

    Browser -->|Boundary 1: session verified| MW
    AttackerURL -.->|crosses into server-side fetch| RH
    MW --> RH
    RH -->|Boundary 2: userId-scoped| Services
    Services -->|Boundary 3: RLS-enforced| RLS
    RLS --> DB
    Services -->|Boundary 4: API-key auth, no user context passed| Clerk
    Services --> Gemini
    Services --> GitHubAPI
```

**The most security-relevant boundary crossing in this system** is where a user-supplied URL (GitHub/Portfolio link, still "untrusted" even though the *session* submitting it is authenticated) is used to initiate a server-side outbound request — this is precisely the SSRF boundary addressed in Section 19, and it's the one place "authenticated" does not mean "safe to trust the payload."

---

# PART B — CONTROL-BY-CONTROL DESIGN

## 6. Authentication

Delegated entirely to Clerk (TDD Section 7). SkillMint's own backend never sees or stores a password. Every protected Route Handler passes through `clerkMiddleware`, which verifies the session JWT's signature and expiry before any business logic executes (API Spec Part A). **Unresolved:** whether MFA is enabled/enforced on Clerk's side is a Clerk *dashboard configuration* decision, not a code-level one — this document cannot confirm it is turned on, only that Clerk supports it.

## 7. Authorization

Single-role, data-scoped only (no RBAC needed per SRS Section 4/TDD Section 8) — every authorization decision reduces to "does this row's `user_id` match the session's resolved user." Enforced at two independent layers (application `WHERE` clause + Supabase RLS), which is a genuine defense-in-depth win: a bug in one layer alone does not equal a full breach.

## 8. RBAC/ABAC

Not implemented — deliberately, per TDD Section 8's "do not over-engineer" reasoning (no Admin role exists yet). **This is a documented future gap, not a current vulnerability**, since there is currently no second role whose absence of RBAC could be exploited. Re-evaluate immediately if/when an Admin role is introduced (TDD Section 8's own trade-off note).

## 9. Session Management

Clerk-managed JWTs. Session invalidation on logout is fail-safe (client-side state cleared even if the server-side revoke call fails, TDD FR-AUTH-003) — this is a correct default-secure choice for logout specifically. **Unresolved:** exact session TTL and refresh-token rotation policy are Clerk defaults, not independently verified or hardened for SkillMint's specific risk profile (financial/career PII arguably warrants a shorter idle-timeout than a typical SaaS default — this has not been evaluated).

## 10. OAuth Security

Not currently applicable — social login (FR-AUTH-006) is unscoped. If implemented later: OAuth state-parameter CSRF protection and token storage would need their own review at that time; this document intentionally does not pre-design controls for a feature that doesn't exist.

## 11. Password Security

Entirely delegated to Clerk (hashing, storage, policy enforcement) — SkillMint has zero password-handling code, which is the correct architecture (eliminates an entire class of self-inflicted vulnerability: no risk of SkillMint ever storing a password with a weak hash, since it's structurally impossible for SkillMint to store one at all).

## 12. Token Security

- **Clerk session tokens:** handled by Clerk's SDK, `httpOnly`/`secure` cookie attributes are Clerk's responsibility — **not independently verified in this document.**
- **Backend secrets** (Supabase service-role key, Gemini key, GitHub token, Clerk secret key): stored as Vercel encrypted env vars, never sent to the client (`server-only` import convention, TDD Section 24). **Unresolved:** no secret-rotation schedule or process is defined anywhere in source documents — a leaked key today has no defined "how fast can we rotate it" answer.
- **Idempotency keys** (API Spec Part A): client-generated, not cryptographically significant, but should still be validated as reasonably-formed strings to avoid being used as an injection vector into whatever key-value store backs idempotency tracking.

## 13. API Security

Covered extensively in the API Spec (auth middleware, per-endpoint auth requirements, standard error envelope avoiding detail leakage). Restated here: every mutating endpoint requires authentication; the two enumeration-prevention patterns (generic login failure, 404-not-403 on cross-user resource access — API Spec `OPT-API-09`) are correctly applied. **Gap:** no endpoint in the spec implements request signing or mutual TLS beyond standard HTTPS — acceptable for a browser-facing API with no B2B/partner integration, not acceptable if SkillMint ever exposes this API to third-party integrators.

## 14. Input Validation

Zod schemas at every Route Handler boundary (TDD Section 6, API Spec validation-rules per endpoint) — this is the primary defense line. Server-side re-validation of file type/size (not trusting client-side checks alone) is explicitly specified (API Spec `INGEST-API-01`, SRS SEC-011). **Every numeric input has a sanity-bound upper limit** (e.g., salary figures capped at a large-but-finite value, API Spec `INTEL-API-02`) specifically to prevent obviously-invalid data from reaching the RAG/reasoning layer.

## 15. Output Encoding

React's default JSX escaping handles the majority of output-encoding needs automatically (no `dangerouslySetInnerHTML` is specified or needed anywhere in the UI/UX Spec's component set). **The one genuine risk area** is AI-generated content (Mentor responses, Optimization suggestions) — this is *model output*, not user input, but it is still untrusted text being rendered to a browser and must go through the same escaping path as any other dynamic string, never rendered as raw HTML even if the model's output happens to contain markup-like text.

## 16. XSS Protection

Primarily inherited from React's escaping (Section 15) plus a Content-Security-Policy header (Section 35). **Specific risk:** if any future feature renders Mentor/AI output as Markdown-to-HTML (a common pattern for chat UIs, richer than plain text), the Markdown renderer **must** sanitize output (e.g., via a well-maintained sanitizer, not a bespoke regex) — this is not yet a designed feature per the UI/UX Spec (which specifies plain-text bubbles), but is flagged now since chat UIs frequently grow Markdown support later without a security review catching the new XSS surface it introduces.

## 17. CSRF Protection

Next.js Server Actions include built-in CSRF protection (origin-checking) for form-style mutations. For Route Handlers invoked via `fetch` from client components, CSRF risk is inherently lower for a JSON API using Authorization-header-equivalent session verification (Clerk's cookie-based session still needs explicit consideration) — **Unresolved:** this document cannot confirm whether Clerk's session cookie is set with `SameSite=Lax` or `Strict` by default, which materially affects CSRF exposure for any Route Handler that relies on the cookie being sent automatically rather than an explicit bearer token. **This should be verified against Clerk's actual cookie configuration before launch**, not assumed.

## 18. SQL/NoSQL Injection Protection

Supabase's client library (`@supabase/supabase-js`) uses parameterized queries under the hood — no raw string-concatenated SQL exists anywhere in the designed architecture (TDD/DDD never specify raw SQL execution from user input). The one place raw SQL appears in this project (DDD Part B migration SQL) is DDL, executed by a developer/CI process, never by a user-facing code path. **JSONB fields** (`claim_value`, `output_data`) are written by system processes (UCIE, RAG layer), not directly from raw user input, limiting JSONB-injection-style risk (there is no endpoint where a user's raw string is written directly into a JSONB column without passing through a Zod schema first).

## 19. SSRF Protection

**The single most important input-validation control in this system**, given two endpoints (`INGEST-API-03` GitHub, `INGEST-API-05` Portfolio) accept a user-supplied URL that triggers a server-side outbound request. Design intention per API Spec: validate the URL does not resolve to a private/internal/link-local IP range before any fetch occurs. **This is currently a stated intention, not a verified implementation** — DNS-rebinding-style SSRF (where the hostname resolves to a public IP at validation time but a private IP at request time) is a known bypass for naive "check the resolved IP" validation and **is not explicitly addressed** anywhere in the source documents. **UNRESOLVED, HIGH PRIORITY:** the exact SSRF-mitigation implementation (allowlist-based validation, a dedicated outbound proxy that re-validates at connection time, or a library specifically designed to prevent DNS-rebinding) has not been chosen. This must be resolved before `INGEST-API-03`/`05` go to production, not left as a "we validate the URL" hand-wave.

## 20. CORS

No source document specifies a CORS policy. **Default recommendation:** since SkillMint's API has exactly one legitimate client (its own Next.js frontend, same-origin), the correct posture is **no CORS headers permitting cross-origin access at all** — Route Handlers should not set `Access-Control-Allow-Origin: *` or any wildcard/broad origin. **UNRESOLVED:** this has not been explicitly configured/verified anywhere in the TDD or API Spec; a default-permissive CORS misconfiguration (common when scaffolding Next.js API routes) would allow any website to make authenticated-cookie-bearing requests against SkillMint's API from a victim's browser, a real and easy-to-introduce-by-accident risk.

## 21. Rate Limiting

Specified per-endpoint in the API Spec (Part D there), all figures explicitly marked `[ASSUMPTION]` pending sign-off. Implementation mechanism (Vercel Edge Middleware + Supabase/Upstash counter, TDD Section 23) is specified but **not yet built or load-tested** — a rate limit that exists only on paper provides zero actual protection.

## 22. Brute Force Protection

Login brute-force protection is delegated to Clerk (Section 6/9) — **not independently verified**. The Mentor/Intelligence endpoints' rate limits (API Spec Part D) serve a dual purpose: cost/quota protection *and* a mild brute-force/abuse deterrent, though they weren't designed primarily as anti-brute-force controls.

## 23. File Upload Security

Resume PDF upload (`INGEST-API-01`): server-side type/size re-validation (Section 14), immediate deletion post-parse (BR-G5). **UNRESOLVED (explicitly carried forward from SRS SEC-017):** no malware/virus scanning of uploaded PDFs. A malicious PDF (e.g., crafted to exploit a vulnerability in whatever PDF-parsing library is chosen) is a real, documented attack class (malicious PDFs have historically targeted parsing libraries) — this risk is accepted at MVP but should be explicitly re-evaluated, especially once the actual parsing library is chosen (some libraries have significantly better security track records than others).

## 24. Secrets Management

Vercel encrypted environment variables, `server-only` import guard preventing accidental client-bundle inclusion (TDD Section 24). **UNRESOLVED gaps:**
- No secret-rotation policy or schedule (Section 12).
- No documented least-privilege breakdown of *who* (which humans) has access to the Vercel/Supabase dashboards where these secrets are visible in plaintext to authorized operators — at a small-team scale this is often "everyone," which is a real, if common, risk.
- No confirmed use of a dedicated secrets manager (e.g., Vercel's own env vars are reasonable at this scale, but there's no documented plan for what happens if the team grows and needs finer-grained access control).

## 25. Encryption in Transit

HTTPS everywhere (Vercel default, TDD Section 24) — TLS termination handled by Vercel's platform. Supabase and Gemini connections are also TLS by default (standard for both platforms). No explicit TLS version/cipher-suite pinning is configured or needed at this scale (platform defaults are current and adequate).

## 26. Encryption at Rest

Supabase's underlying PostgreSQL storage is encrypted at rest as a platform-level default (standard for managed Postgres providers) — **this document has not independently verified Supabase's specific at-rest encryption guarantee for the tier SkillMint will actually use**, and this should be confirmed against Supabase's current documentation before launch rather than assumed. No **application-level** field encryption (e.g., encrypting `claim_value` JSONB content with an app-managed key before it reaches Postgres) is implemented — RLS and platform-level at-rest encryption are the only layers protecting resume/profile PII at the database tier. **This is a real design choice worth flagging:** a full Supabase project compromise (not just an RLS bypass, but genuine platform-level access) would expose plaintext PII, since there's no second encryption layer underneath RLS.

## 27. Database Security

RLS enabled on every user-scoped table (DDD Part B/Section 30) — this is the primary database-tier control. Market Data tables are read-all/write-service-role-only (DDD Section 30). `audit_log_entries` is service-role-read-only (no user-facing select policy). **UNRESOLVED:** the exact mapping between Clerk's JWT claim and Supabase's `auth.jwt()` function (referenced as a placeholder in DDD's RLS policy SQL, explicitly flagged there as needing finalization against "the actual Clerk-Supabase JWT integration pattern chosen at build time") is not yet concretely implemented — until this specific integration is built and tested, **the RLS policies as written are illustrative, not verified functional**.

## 28. Logging

Structured JSON via Vercel's log capture + Sentry for errors (TDD Section 20). **Explicit rule, restated for security emphasis:** logs must never contain raw resume content, full profile claims, salary figures, or Mentor conversation text — only metadata (status transitions, latencies, error codes). This constraint is not explicitly enforced by any technical control in the current design (it relies on developer discipline in what gets passed to `console.log`/Sentry's context) — **UNRESOLVED:** no log-scrubbing/PII-redaction middleware is specified, meaning a careless `console.log(userProfile)` during debugging could leak PII into Vercel/Sentry logs with no automated safety net catching it.

## 29. Audit Logs

`audit_log_entries` covers exactly one event category (account deletion lifecycle, DDD Section 21) — deliberately minimal, per the "don't invent unconfirmed scope" principle carried through every document in this chain. **This means login events, failed-auth attempts, and data-access patterns are NOT audited at the application level** (SRS Section 18 explicitly left this as `[REQUIRES CLARIFICATION]`, and it remains so here) — Clerk may retain some of this natively, but SkillMint's own systems have no independent record of "who accessed what, when" beyond the one deletion-related event type. **This is a genuine gap for any future compliance/incident-investigation need.**

## 30. Privacy

BR-G5 (resume deletion post-parse) and BR-G6 (no raw GitHub/Portfolio/LinkedIn content storage) are the two strongest privacy-by-design controls in this system, enforced at the schema level (DDD — no column exists to store what shouldn't be retained). **UNRESOLVED, carried forward from every prior document without resolution:** no confirmed regulatory compliance scope (GDPR, India's DPDP Act, or other) has been established, and no legal/compliance review has occurred. This is not a technical gap this document can close — it requires a business/legal decision that has been deferred across the entire project lifecycle so far.

## 31. Data Retention

No formal maximum retention period (e.g., auto-delete after N years of dormancy) — data persists indefinitely while an account is active (DDD Section 26, explicitly `[REQUIRES CLARIFICATION]`). From a security standpoint, indefinite retention of PII is itself a risk-surface-area decision (more data retained = more value in a breach) that should be revisited alongside the privacy/compliance review above.

## 32. Account Deletion

FR-ACCT-002/DDD Section 24's documented **cross-system atomicity gap** (Supabase purge succeeds, Clerk deletion fails, or vice versa) is a real, acknowledged, currently-unresolved-by-automation risk. The compensating control (an `audit_log_entries` row flagging `account_deletion_failed` for manual operator follow-up) is a mitigation, not a fix — it depends on a human noticing and acting on that audit row. **UNRESOLVED:** no monitoring/alerting is currently specified to actively notify an operator when this failure state occurs (Section 37 should close this gap, and does not yet).

## 33. Dependency Security

TDD/API Spec specify `pnpm` for package management and GitHub Actions running `pnpm install` → `typecheck` → `lint` → `test`. **UNRESOLVED:** no automated dependency-vulnerability scanning (e.g., `npm audit`/Dependabot/Snyk) is specified anywhere in the CI pipeline (TDD Section 32) — a known-vulnerable transitive dependency would currently ship to production undetected by any automated gate.

## 34. Supply Chain Security

No package-lockfile-integrity verification, no SBOM (Software Bill of Materials) generation, and no pinned-version policy beyond whatever `package.json` naturally specifies are described anywhere in source documents. At this team/budget scale, full supply-chain hardening (e.g., Sigstore-signed builds) would be disproportionate over-engineering — but the *baseline* of "Dependabot alerts enabled" and "lockfile committed and enforced in CI" is a reasonable minimum this document recommends adding, not currently confirmed as present.

## 35. Security Headers

Not explicitly specified in any prior document. **Recommended baseline (to be implemented, not yet confirmed built):**
```
Content-Security-Policy: default-src 'self'; script-src 'self'; connect-src 'self' https://*.supabase.co https://generativelanguage.googleapis.com; ...
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
```
**UNRESOLVED:** none of these headers are confirmed as implemented in the Next.js config anywhere in the TDD — this is a straightforward, low-cost addition that should not ship without it, since its absence is a common, easily-avoidable weakness.

## 36. Error Information Leakage

The API Spec's standard error envelope (Part A) explicitly excludes stack traces/internal detail from `message`/`details`, routing that information to Sentry instead — this is a correctly-designed control. **Verification needed:** Next.js's default error boundary behavior in production mode already suppresses stack traces from the client by default, which aligns with this design, but the *custom* error-envelope logic in each Route Handler must be reviewed to ensure no handler accidentally does `details: { originalError: err.message }` during development-convenience debugging that then ships to production.

## 37. Monitoring and Alerting

Sentry (errors) + PostHog (usage) + Vercel Analytics (Section 21 of TDD) — but **no security-specific alerting rules are defined**: no alert on repeated 401s from a single IP (potential credential stuffing), no alert on `account_deletion_failed` audit entries (Section 32's gap), no alert on Gemini/GitHub quota approaching exhaustion until it's already impacting users. **UNRESOLVED:** this is a meaningful gap — the observability *tools* exist, but the security-relevant *alert rules* on top of them do not.

## 38. Incident Response

**No incident response plan exists in any source document.** No defined process for: who is notified on a suspected breach, what the communication plan to affected users looks like (especially relevant given PII/salary data), or how a compromised secret would be rotated under time pressure. **This is the single largest organizational (not technical) gap in this entire security review** — even a lightweight, one-page IR runbook (roles, first steps, rotation checklist, user-notification template) would materially improve SkillMint's actual security posture more than most of the technical controls above, and currently does not exist.

## 39. Backup Security

Per TDD Section 28/DDD Section 27: relies on Supabase's platform backup capability, itself unconfirmed at the free tier (TDD's own flagged risk). Backup **security** specifically (are backups encrypted, who can access/restore them, is there a tested restore procedure) has not been evaluated at all — a backup that exists but has never been test-restored, or that's accessible to more people than the production database itself, is a common real-world failure mode this document flags as unverified, not confirmed-safe.

---

# PART C — THREAT MODEL

| # | Threat | Attack Vector | Impact | Likelihood | Risk Level | Mitigation | Detection | Recovery |
|---|---|---|---|---|---|---|---|---|
| T1 | SSRF via GitHub/Portfolio URL submission | Attacker submits a URL resolving to an internal service (e.g., Vercel's internal metadata endpoint, or a private Supabase network address) via `INGEST-API-03/05` | High — potential internal service access, credential/metadata exfiltration | Medium (easy to attempt, requires the validation gap to actually exist) | **High** | Allowlist/DNS-rebinding-safe URL validation before every outbound fetch (Section 19) — **not yet confirmed implemented** | Outbound-request logging/anomaly detection on the crawler/GitHub-fetch function (not currently specified) | Rotate any credentials potentially exposed; patch validation; audit all historical ingestion URLs for suspicious patterns |
| T2 | CSRF against a Route Handler mutation | Attacker hosts a page that triggers a cross-origin request against an authenticated SkillMint endpoint (e.g., account deletion) while the victim's Clerk session cookie is active | High (for `ACCT-API-02` specifically) | Low-Medium (depends entirely on unverified `SameSite` cookie config, Section 17) | **High** (given the specific endpoint at risk is irreversible account deletion) | Verify/enforce `SameSite=Strict` or explicit CSRF tokens on state-changing Route Handlers; confirm Clerk's cookie config | Anomalous deletion requests with missing/mismatched Origin headers | Incident response process (currently absent, Section 38) |
| T3 | IDOR on Mentor conversation/message endpoints | Attacker guesses/enumerates another user's `conversationId` | Medium (exposes another user's Mentor chat content — potentially sensitive personal disclosures) | Low (UUIDs are not practically guessable) but **not zero if IDs ever leak via logs/referrers** | Medium | 404-not-403 pattern (already specified, API Spec) prevents *confirmation* of existence but relies entirely on UUID unguessability | No dedicated detection for repeated 404s against this pattern (a signal of enumeration attempts) currently specified | Revoke/rotate exposed conversation, notify affected user if confirmed |
| T4 | Prompt injection via resume/portfolio/GitHub content or Mentor messages | Attacker crafts resume/portfolio content or Mentor input designed to manipulate the Gemini reasoning layer into ignoring its grounding constraints (e.g., fabricating a guaranteed salary claim, violating BR-G2) | Medium-High — could produce misleading, policy-violating output shown to the (same) user, or in a worse case, leak system-prompt/other-context details | Medium — LLM-backed features are a known, actively-exploited class of vulnerability, and no defense is currently specified anywhere in the TDD/API Spec | **High** | **UNRESOLVED — not addressed in any prior document.** Recommended: output schema validation (already planned, API Spec `INTEL-API-01` "structured output validated") catches gross deviations, but does not catch subtle injected framing within valid-schema text fields; a dedicated output-content check against BR-G2/BR-G3 phrasing rules is not designed | No detection currently specified | Regenerate output, review prompt-construction code for injection-resistance |
| T5 | Resource-exhaustion via ingestion/Mentor endpoint abuse | A malicious or compromised user account repeatedly triggers Gemini/GitHub-quota-consuming endpoints | Medium — degrades service for all users sharing the free-tier quota (a direct product-availability impact given the ₹4,000 budget's free-tier dependency) | Medium — rate limits are specified but **not yet built/tested** (Section 21) | **High** (given the budget's fragility) | Implement and load-test the specified per-endpoint rate limits before launch | Quota-usage monitoring/alerting (Section 37 gap) | Temporarily suspend the abusing account; tighten limits |
| T6 | Malicious PDF upload exploiting a parser vulnerability | Attacker uploads a crafted PDF targeting a known CVE in whatever parsing library is eventually chosen | Medium-High (potential RCE depending on the specific library/vulnerability) | Low-Medium (depends on library choice, not yet finalized) | Medium | Choose a well-maintained, security-track-recorded parsing library; sandbox the parsing execution context if feasible; no malware scanning currently planned (Section 23) | No detection specified | Isolate/patch the parsing function, audit for exploitation evidence |
| T7 | RLS policy misconfiguration exposing cross-user data | A bug in the Clerk-JWT-to-Supabase-`auth.jwt()` mapping (DDD's own flagged placeholder) causes RLS to evaluate incorrectly, exposing User A's data to User B | Critical — direct PII breach at scale | Low (requires a specific implementation bug) but **the integration is explicitly unfinished/unverified** (Section 27) | **High** | Thorough testing of RLS policies against multiple real user sessions before launch (Part D checklist); application-level `WHERE user_id` scoping as a second independent layer (already designed) limits blast radius even if RLS alone fails | Automated tests asserting cross-user query isolation (not yet confirmed to exist) | Immediate RLS policy fix, breach assessment, user notification per incident response plan (currently absent) |
| T8 | Secrets leakage via logging | A developer debugging an issue logs a full request/response object containing a user's profile/resume data or an API key | High | Medium (a common, easy-to-make mistake absent tooling) | **High** | Log-scrubbing middleware / structured logging discipline (Section 28, currently unenforced by tooling) | Sentry/log review — but only if someone is actively looking, no automated PII-detection alerting specified | Rotate any leaked secret immediately; purge logs containing PII where the platform allows |
| T9 | Supply-chain compromise via a malicious npm package | A dependency (direct or transitive) is compromised and exfiltrates secrets or injects malicious code at build time | Critical if it occurs | Low-Medium (an industry-wide, non-SkillMint-specific risk, but not addressed by any SkillMint-specific control) | Medium | Enable Dependabot/`npm audit` in CI (Section 33/34, not yet confirmed present); commit and enforce a lockfile | No detection currently specified beyond generic Sentry error monitoring, which would not catch a silent exfiltration | Incident response (absent), full credential rotation, dependency audit |
| T10 | Cross-system partial failure during account deletion leaves PII improperly retained | Clerk-side deletion fails after Supabase purge succeeds (or vice versa), and no one notices the resulting `account_deletion_failed` audit entry | Medium — a genuine compliance/privacy failure (data the user believed deleted still exists somewhere) | Medium (any transient third-party API failure at the wrong moment triggers this) | **High** (given privacy is a stated core objective) | Alerting on `account_deletion_failed` events (Section 32/37, not yet built) | The audit log entry itself is the only current detection mechanism, and it is passive | Manual operator completion of the failed deletion step |

---

# PART D — SECURITY CHECKLIST

## Development

- [ ] Zod validation on every Route Handler input (API Spec requirement) — verify no endpoint bypasses this.
- [ ] `server-only` import guard on every module touching secrets (Supabase service-role key, Gemini key, GitHub token, Clerk secret).
- [ ] SSRF-safe URL validation implemented and unit-tested for `INGEST-API-03/05`, specifically including a DNS-rebinding test case (T1).
- [ ] No `console.log`/Sentry breadcrumb calls include full profile/resume/salary/Mentor content — code review checklist item, not just a written rule.
- [ ] Security headers (Section 35) configured in `next.config.js`.
- [ ] `SameSite` cookie attribute for Clerk sessions explicitly verified against Clerk's actual emitted `Set-Cookie` header (Section 17), not assumed.
- [ ] Output-encoding review: confirm no `dangerouslySetInnerHTML` usage anywhere in the codebase, especially around AI-generated content rendering.
- [ ] Dependabot (or equivalent) enabled on the repository from day one (Section 33).

## Testing

- [ ] Automated test asserting RLS actually prevents cross-user data access (create two test users, confirm User A's authenticated request cannot read User B's profile/claims/outputs) — this is the single highest-value test given T7's severity.
- [ ] CSRF test: attempt a state-changing request (especially `ACCT-API-02`) from a simulated cross-origin context.
- [ ] SSRF test suite: attempt submission of `http://169.254.169.254/`, `http://localhost/`, `http://[internal-supabase-host]/`, and a DNS-rebinding domain against `INGEST-API-03/05`.
- [ ] Rate-limit load test: confirm the specified per-endpoint limits (API Spec Part D) actually trigger `429` responses under scripted repeated calls, not just exist in code but never fire.
- [ ] File-upload test: attempt a >2MB file, a non-PDF file, a PDF with a misleading extension, and (if feasible) a known malformed-PDF test vector.
- [ ] Prompt-injection test: submit adversarial content in a resume/Mentor message designed to elicit a guaranteed-salary claim or off-policy output, confirm the response still complies with BR-G2/BR-G3 framing (T4).
- [ ] Idempotency test: submit the same `Idempotency-Key` twice in rapid succession against `INGEST-API-01` and `ACCT-API-02`, confirm no duplicate processing.
- [ ] Dependency vulnerability scan run and triaged (not just enabled — actually reviewed) before each release.

## Pre-Production

- [ ] Legal/compliance review of PII handling completed (Section 30) — **currently not done anywhere in this project's lifecycle**, flagged as a hard pre-launch blocker from a security-and-legal standpoint, not just a "nice to have."
- [ ] Confirm Supabase's backup guarantee for the actual tier being used, and perform at least one test restore (Section 39) — do not launch on an unverified backup assumption.
- [ ] Secret rotation runbook written (even a simple one) — "if the Gemini key leaks tomorrow, here are the exact steps" (Section 12/24).
- [ ] Incident response one-pager written and shared with whoever would need to act on it (Section 38) — the single most impactful low-effort addition available.
- [ ] Security-specific alert rules configured (repeated-401 pattern, `account_deletion_failed` events, quota-exhaustion warnings) — Section 37.
- [ ] Confirm CORS configuration explicitly denies unintended cross-origin access (Section 20) — do not rely on Next.js defaults without checking them.
- [ ] Penetration test or, at minimum, a structured self-administered OWASP Top 10 pass against the deployed staging environment.

## Production

- [ ] Monitor Sentry/PostHog dashboards on a defined cadence (not ad hoc) — someone is responsible for actually looking.
- [ ] Quarterly (or scale-triggered) review of this threat model — a threat model written once and never revisited becomes stale the moment the first architectural change ships.
- [ ] Confirm MFA is enabled for all human access to Vercel, Supabase, Clerk, and Sentry dashboards (Section 24's insider/access-control gap) — an operational checklist item, not a code change.
- [ ] Periodic manual audit of `audit_log_entries` for any unresolved `account_deletion_failed` rows (Section 32).
- [ ] Re-verify RLS policies after any schema migration that touches user-scoped tables — a migration is exactly the moment a policy can silently drift out of sync with the schema it's meant to protect.

---

# PART E — CLEARLY UNRESOLVED SECURITY RISKS

Restated together, for visibility, rather than buried individually above — these are the risks this document identifies as **genuinely open**, not merely theoretical:

1. **SSRF mitigation for ingestion URLs is designed but not confirmed implemented, and DNS-rebinding specifically is unaddressed.** (T1, Section 19)
2. **Clerk cookie `SameSite` configuration is unverified**, leaving CSRF exposure on state-changing endpoints (especially account deletion) unquantified. (T2, Section 17)
3. **The Clerk-to-Supabase RLS JWT mapping is explicitly a placeholder in the DDD**, not a built/tested integration — until this is finished and tested, RLS's real-world effectiveness is unverified, not merely undocumented. (T7, Section 27)
4. **No prompt-injection defense exists for any Gemini-backed feature.** This is an actively-exploited, well-known LLM application vulnerability class, and SkillMint currently has zero designed mitigation beyond generic output-schema validation. (T4)
5. **No incident response plan exists at all.** (Section 38)
6. **No security-specific monitoring/alerting rules exist**, even though the underlying tools (Sentry, PostHog) are in place. (Section 37)
7. **No malware/virus scanning for uploaded PDFs.** (Section 23, T6)
8. **No dependency-vulnerability scanning is confirmed enabled in CI.** (Section 33)
9. **No secret-rotation policy or tested procedure exists.** (Sections 12, 24)
10. **No confirmed backup encryption/access-control/restore-testing has occurred.** (Section 39)
11. **No formal legal/compliance review of PII handling has occurred**, and no regulatory scope (GDPR/DPDP/other) is confirmed — this has been an open item since the very first PRD draft in this project and remains open here. (Section 30)
12. **The cross-system account-deletion partial-failure gap has a passive-only mitigation** (an audit log row) with no active alerting to ensure a human ever acts on it. (T10, Section 32)
13. **No documented access-control/MFA policy for human access to the production dashboards** (Vercel, Supabase, Clerk, Sentry) that hold or can reveal secrets and PII. (Section 24)

**None of these are hypothetical edge cases invented for completeness — each traces to a specific, real design gap already present in the TDD, API Spec, or DDD.** Shipping SkillMint to production with these still open is a decision this document surfaces clearly; it is not this document's place to make that call, but it would be a misrepresentation of this system's actual security posture to describe it as "secure" while these remain unresolved.

---

*End of document. This Security Design & Threat Model should be re-reviewed whenever any of the following change: the RAG market-data source is confirmed (new data-integrity trust boundary), LinkedIn ingestion is unblocked (new external data source, new SSRF/parsing surface), or an Admin role is introduced (new RBAC surface entirely absent from this version).*
