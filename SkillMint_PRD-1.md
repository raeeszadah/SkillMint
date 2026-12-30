# SkillMint — Product Requirements Document (PRD)

**Document Owner:** Product & Architecture
**Version:** 1.0
**Status:** Draft for Engineering Handoff
**Last Updated:** August 26, 2026

---

## 1. Executive Summary

SkillMint is an AI-powered career intelligence platform that ingests a user's career footprint — resume (PDF upload only) plus GitHub, Portfolio, and LinkedIn (all three provided as **links**, deep-dived via API/crawler) — cross-validates them into a single **Unified Career Profile**, and combines this profile with live market intelligence (via Retrieval-Augmented Generation) to produce personalized, evidence-based recommendations on career opportunities, salary positioning, skill gaps, certifications, courses, and career roadmap.

**Input rule (locked):** Resume is the only file upload (PDF, ≤2MB). GitHub, Portfolio, and LinkedIn are all submitted as **URLs**, and the system performs a structured "deep dive" extraction through each link — no file uploads and no raw scraping/cloning for these three.

SkillMint is architected as **one Career Intelligence Engine with multiple connected decision-support modules**, not a collection of independent analyzer tools. All modules read from and write to the same Unified Career Profile, ensuring consistency and enabling cross-feature insights (e.g., a skill gap identified in the Salary module immediately reflects in the Roadmap and Course Recommendation modules).

The MVP is being built under a **hard, non-negotiable constraint of ₹4,000 total one-time investment** (not monthly) for an initial cohort of approximately 5,000 total registered users, prioritizing free-tier infrastructure — **Supabase (database, pgvector, storage) + Clerk (authentication)** — over the original heavier stack (MongoDB, Express, Redis, BullMQ, Railway).

**Auth/DB split (locked):** Authentication = **Clerk**. Database (structured profile data + vector search) = **Supabase PostgreSQL + pgvector**. These are two separate services, not Supabase Auth.

---

## 2. Product Vision

To become the single trusted source of truth for a professional's real market value — replacing fragmented, siloed tools (a resume checker here, a GitHub analyzer there, a salary estimator elsewhere) with one unified engine that understands a person's *whole* career footprint and tells them, in plain language, what they are worth, what is holding them back, and exactly what to do next.

---

## 3. Problem Statement

Job seekers and working professionals evaluate their career readiness using disconnected signals:
- Resume tools that only check formatting/ATS compatibility.
- GitHub tools that only count commits or stars.
- LinkedIn "profile strength" scores with generic advice.
- Salary estimators using stale, unverified survey data.

No single tool cross-validates these signals against each other **and** against real-time market demand to produce one coherent, trustworthy answer to: *"What is my real career value, and what should I do to increase it?"*

This fragmentation causes:
- Wasted time using 4+ separate tools with inconsistent advice.
- Low confidence in any single tool's recommendation (no cross-validation).
- Generic, non-personalized upskilling advice not tied to actual market demand or salary impact.

---

## 4. Target Users

- Early-to-mid career software/tech professionals (0–8 years experience) evaluating job readiness or a role/salary change. **[ASSUMPTION — not explicitly defined in source material; inferred from GitHub/portfolio/resume feature emphasis, which skews technical/software roles]**
- Job seekers actively targeting a specific salary or role upgrade.
- Students/early professionals wanting to understand market-readiness of their current skill set.

**[REQUIRES CLARIFICATION]** Whether SkillMint targets only software/tech roles at MVP, or all professional roles (marketing, finance, design, etc.). This materially affects GitHub-dependency in the UCIE (non-technical users may not have a GitHub profile at all).

---

## 5. User Personas

### Persona 1 — "The Underpaid Engineer"
- 2–4 years experience, currently earning below perceived market rate, has an active GitHub and LinkedIn but no portfolio site.
- Goal: Understand gap to a specific target salary and get a concrete roadmap.

### Persona 2 — "The Career Switcher" **[ASSUMPTION]**
- Coming from a related field, wants to know if their existing skills/projects are market-competitive for a target role.

### Persona 3 — "The Passive Explorer" **[ASSUMPTION]**
- Not actively job hunting, curious about their market standing; low urgency, evaluates SkillMint's credibility before committing further.

**[REQUIRES CLARIFICATION]** Confirm/replace these personas with real user research; none were supplied in source material beyond the "underpaid engineer" salary example.

---

## 6. Jobs To Be Done

1. "When I don't know if I'm underpaid, I want to compare my profile against real market data, so I can negotiate or job-search with confidence."
2. "When I want a higher salary, I want to know exactly which skills/experience gaps to close, so I don't waste time learning things that don't move the needle."
3. "When I apply for jobs, I want my resume, GitHub, and LinkedIn to be individually optimized and mutually consistent, so recruiters see a coherent, strong profile."
4. "When I'm unsure what to learn next, I want a single prioritized roadmap (not generic course lists), so I can act immediately."

---

## 7. Goals

- Deliver a single unified career analysis from 4 input sources (resume PDF upload; GitHub, Portfolio, and LinkedIn as links).
- Cross-validate claims across sources (e.g., resume claims a skill, GitHub evidences or contradicts it).
- Provide market-grounded (RAG-backed) recommendations, not hallucinated/generic advice.
- Ship a fully functional MVP (not a mockup/demo) within the ₹4,000 total build budget.
- Support ~5,000 total registered users at MVP without redesigning core architecture for future scale.

---

## 8. Non-Goals (MVP)

- Not a job-application/ATS-submission platform (no direct "apply" functionality).
- Not a recruiter-facing product at MVP (single-sided, candidate-only).
- Not a real-time salary "guarantee" engine — outputs are estimates/intelligence, never guarantees.
- Not a full unrestricted LinkedIn scraper — LinkedIn input is a profile link, deep-dived for structured signals only (no raw page storage), consistent with GitHub/Portfolio handling.
- Not supporting simultaneous heavy concurrent load for all 5,000 users (design target is 5,000 *total* users with controlled concurrent AI-analysis workload, not 5,000 simultaneous active analyses). **[CLARIFIED CONSTRAINT from source: research paper says 5,000 concurrent, PRD said 5,000 active — MVP explicitly targets total registered users, not concurrency]**

---

## 9. Product Scope

In scope: account creation/auth, 4-source career profile ingestion, UCIE cross-validation engine, RAG-powered market intelligence, and the 11 Career Intelligence modules listed in Section 13.

Out of scope: employer/recruiter tooling, payments beyond a basic Razorpay integration point **[REQUIRES CLARIFICATION — no explicit monetization model defined in source material]**, mobile native apps (web-first, responsive).

---

## 10. MVP Scope

**Must ship in MVP (mapped to Section 14 P0):**
- Landing page + Auth (Clerk)
- Resume upload (PDF, ≤2MB) → parsed → structured data → original deleted
- GitHub link → API-based extraction → structured signals only
- Portfolio link → crawler-based extraction → structured signals only
- LinkedIn link → deep-dive extraction → structured data
- UCIE: Extract → Normalize → Cross-Validate → Unified Career Profile
- RAG pipeline: market data ingestion → embeddings → pgvector retrieval → Gemini reasoning → structured output
- Core Career Intelligence modules: Career Opportunity, Salary Intelligence, Skill Gap, Career Roadmap
- Dashboard with module navigation

---

## 11. Post-MVP Scope

- Resume/GitHub/Portfolio/LinkedIn Optimization modules (detailed rewrite suggestions)
- Certification & Course Recommendation modules with community/review signals
- AI Career Mentor (conversational)
- Background job queue (Redis/BullMQ) if load demands
- Dedicated Express/worker infrastructure post-funding

---

## 12. Out-of-Scope Features (Explicitly Excluded from All Phases Unless Re-Scoped)

- Full raw scraping/storage of LinkedIn page content — architecture is locked to structured signal extraction only (no full-page duplication), consistent with GitHub/Portfolio handling.
- Full source-code storage/cloning of GitHub repositories.
- Full website cloning of portfolio sites.
- Guaranteed salary increase claims/UI language.
- Recruiter/employer-side product.

---

## 13. Core Features

1. Landing Page & Onboarding
2. Authentication (Login/Register)
3. Career Profile Input (Resume, GitHub, Portfolio, LinkedIn)
4. UCIE (Unified Career Intelligence Engine)
5. RAG-Powered Market Intelligence
6. Career Opportunity Intelligence
7. Salary Intelligence
8. Skill Gap Analysis
9. Course Recommendations
10. Certification Recommendations
11. Career Roadmap
12. Resume Optimization
13. GitHub Optimization
14. Portfolio Optimization
15. LinkedIn Optimization
16. AI Career Mentor
17. Unified Dashboard

---

## 14. Feature Priority

### P0 — Critical (MVP blockers)
- Auth (Login/Register)
- Resume upload & parsing
- GitHub link ingestion & analysis
- Portfolio link ingestion & analysis
- LinkedIn link ingestion & analysis
- UCIE cross-validation engine
- RAG market intelligence pipeline
- Unified Career Profile storage
- Salary Intelligence module
- Skill Gap module
- Career Roadmap module
- Dashboard (core navigation)

### P1 — High
- Career Opportunity Intelligence (role/company matching)
- Resume Optimization module
- GitHub Optimization module

### P2 — Medium
- Portfolio Optimization module
- LinkedIn Optimization module
- Course Recommendations
- Certification Recommendations

### P3 — Low
- AI Career Mentor (conversational interface)
- Community/course review signal aggregation
- Analytics/PostHog dashboards for internal use

---

## 15–17. Detailed Feature Requirements, User Stories & Acceptance Criteria

> Format per feature: Purpose · User · Preconditions · User Flow · Functional Requirements · Business Rules · Edge Cases · Acceptance Criteria · Priority

### Feature: Resume Ingestion
- **Purpose:** Convert unstructured resume PDF into structured, reusable profile data.
- **User:** Authenticated end user.
- **Preconditions:** User is logged in; on Career Profile Input screen.
- **User Flow:** Upload PDF → client-side size validation (≤2MB) → server parses → extracts education, skills, experience, certifications, achievements → stores structured JSON → original file deleted post-parse.
- **Functional Requirements:**
  - FR1: Accept only PDF format at MVP. **[ASSUMPTION — DOCX not explicitly confirmed in source; source only specifies "Resume maximum 2MB" and PDF-oriented flow]**
  - FR2: Reject files >2MB with a clear error before upload starts.
  - FR3: Extract: education, skills, experience, certifications, achievements as structured JSON.
  - FR4: Delete the original file from storage immediately after successful structured extraction (per storage-cost constraint).
  - FR5: If parsing fails, retain file temporarily for one retry attempt, then surface error to user.
- **Business Rules:**
  - BR1: Original resume files are NOT retained long-term (cost constraint — 5,000 users × 2MB = 10GB exceeds free storage tier).
  - BR2: Structured data is the permanent source of truth, not the file.
- **Edge Cases:** Corrupted PDF; scanned/image-only PDF (no extractable text) — **[REQUIRES CLARIFICATION]** whether OCR is in MVP scope; password-protected PDF; resume with no parseable sections.
- **Acceptance Criteria:**
  - AC1: Given a valid PDF ≤2MB, when uploaded, then structured profile data is created within [REQUIRES CLARIFICATION: target processing time] and the original file is deleted.
  - AC2: Given a file >2MB, when upload is attempted, then user sees a clear rejection message before any upload begins.
- **Priority:** P0

### Feature: GitHub Ingestion & Analysis
- **Purpose:** Extract career-relevant signals from public GitHub activity as evidence for skills/experience claims.
- **User:** Authenticated end user with a GitHub profile.
- **Preconditions:** User provides a valid GitHub profile URL.
- **User Flow:** User submits GitHub URL → system calls GitHub API → fetches repository list → extracts per-repo metadata → computes structured signals → stores signals only (no full source code).
- **Functional Requirements:**
  - FR1: Validate GitHub URL format before submission.
  - FR2: Fetch repositories via GitHub public API (not scraping).
  - FR3: Extract per repo: `repoName`, `language`, `stars`, `forks`, `description`, `READMEQuality`, `activity`, `technologySignals`, `projectSignals`.
  - FR4: Do NOT store full repository source code — metadata/signals only.
  - FR5: Aggregate repo-level signals into a profile-level GitHub employability signal (used by UCIE).
- **Business Rules:**
  - BR1: GitHub analysis must go beyond simple commit counting — must synthesize repository quality, documentation quality, and technology evidence into a career signal.
  - BR2: GitHub API rate limits must be respected; requests should be authenticated (via GitHub OAuth or token) to raise rate limits. **[REQUIRES CLARIFICATION — whether user OAuth or a server-side token is used]**
- **Edge Cases:** Private-only GitHub profile (no public repos); GitHub API rate-limit exceeded; invalid/non-existent username; forked-only repos with no original work (should be weighted lower).
- **Acceptance Criteria:**
  - AC1: Given a valid public GitHub URL, when submitted, then structured signals (not raw code) are stored and reflected in the Unified Career Profile.
  - AC2: Given a profile with zero public repositories, then system surfaces a clear "insufficient GitHub evidence" state rather than failing silently.
- **Priority:** P0

### Feature: Portfolio Ingestion & Analysis
- **Purpose:** Extract career-relevant signals from a personal portfolio website.
- **User:** Authenticated end user with a portfolio URL.
- **User Flow:** User submits Portfolio URL → crawler extracts title, projects, skills, technologies, links, metadata, SEO signals → structured profile stored.
- **Functional Requirements:**
  - FR1: Crawl only the provided URL and directly linked project pages (bounded crawl depth) — **[REQUIRES CLARIFICATION: exact crawl depth/page limit]**.
  - FR2: Extract structured fields: title, projects, skills, technologies, links, metadata, SEO signals.
  - FR3: Do NOT store a full clone/mirror of the site — extracted signals only.
- **Business Rules:** BR1: Portfolio crawl must respect robots.txt and reasonable rate limits.
- **Edge Cases:** Portfolio URL unreachable/404; JavaScript-rendered SPA portfolios with no server-rendered content; non-portfolio URL submitted (e.g., a random blog).
- **Acceptance Criteria:** AC1: Given a reachable portfolio URL, structured signals are extracted and stored without full-site duplication.
- **Priority:** P0

### Feature: LinkedIn Ingestion & Analysis
- **Purpose:** Extract career-relevant signals from a user's LinkedIn profile as evidence for experience/skills/education claims.
- **User:** Authenticated end user with a LinkedIn profile.
- **Preconditions:** User provides their public LinkedIn profile URL.
- **User Flow:** User submits LinkedIn URL → system performs structured deep-dive extraction on the linked profile → extracts experience, education, skills, endorsements/summary signals → stores structured data only (no raw page content/full profile duplication).
- **Functional Requirements:**
  - FR1: Accept a LinkedIn profile **URL** (not a file upload) — validate URL format before submission.
  - FR2: Deep-dive extract structured fields: experience, education, skills, endorsements, headline/summary.
  - FR3: Do not store raw scraped HTML/full page content — structured signals only, consistent with the GitHub and Portfolio ingestion pattern.
- **Business Rules:**
  - BR1: Extraction must respect LinkedIn's access constraints/ToS at implementation time — **[REQUIRES CLARIFICATION]** the exact technical method (official API vs. a compliant profile-reading approach) is not yet defined; this needs a technical feasibility decision before build, since LinkedIn restricts most forms of unauthenticated automated profile access.
- **Edge Cases:** Private/restricted LinkedIn profile (limited public data visible); invalid or non-LinkedIn URL submitted; profile with sparse/incomplete sections.
- **Acceptance Criteria:** AC1: Given a valid public LinkedIn profile URL, structured data is extracted via deep-dive and merged into the Unified Career Profile, matching the extraction pattern used for GitHub and Portfolio.
- **Priority:** P0

> **Note on this change:** An earlier version of this requirement (based on prior planning discussion) had LinkedIn locked to PDF-export upload only, specifically to avoid ToS/scraping risk. The current instruction moves LinkedIn to link-based deep-dive, aligned with GitHub and Portfolio. This is flagged as **[REQUIRES CLARIFICATION]** only on the *technical access method* — not the product decision itself, which is now locked as link-based per your direction. Engineering should confirm before build whether this uses LinkedIn's official API (requires partnership/approval) or another compliant access method, since unauthenticated scraping of LinkedIn carries real legal/ToS risk that the original PDF-export approach was specifically designed to avoid.

### Feature: UCIE (Unified Career Intelligence Engine)
- **Purpose:** Core cross-validation engine merging all 4 sources into one trustworthy profile.
- **User:** System-internal; triggered after all/any source ingestion.
- **User Flow:** Extract (per-source) → Normalize (common schema) → Cross-Validate (detect agreement/contradiction across sources) → produce Unified Career Profile.
- **Functional Requirements:**
  - FR1: Normalize all 4 sources into one common skill/experience/education schema.
  - FR2: Detect cross-source agreement (e.g., a skill claimed in resume AND evidenced in GitHub = high confidence) vs contradiction (claimed but not evidenced anywhere = flagged/lower confidence).
  - FR3: UCIE must run incrementally — i.e., a user who has only uploaded resume + GitHub still gets a (partial) Unified Career Profile; profile updates as more sources are added.
  - FR4: Confidence scoring per skill/claim based on number of corroborating sources. **[ASSUMPTION on exact scoring mechanism — not specified in source; REQUIRES CLARIFICATION on scoring formula]**
- **Business Rules:** BR1: This is the single most important architectural component — no downstream module may bypass UCIE and read raw source data directly.
- **Edge Cases:** User provides only 1 of 4 sources; conflicting information between sources (e.g., different job titles for the same period); duplicate/near-duplicate entries across sources.
- **Acceptance Criteria:** AC1: Given any combination of 1–4 sources, a Unified Career Profile is generated and stored, with confidence indicators for cross-validated vs single-source claims.
- **Priority:** P0

### Feature: RAG Market Intelligence Pipeline
- **Purpose:** Ground all AI recommendations in real, retrievable market data rather than model hallucination.
- **User:** System-internal; consumed by all Career Intelligence modules.
- **Functional Requirements:**
  - FR1: Ingest market data (jobs, salary, skills, courses, certifications, company/community signals) from defined external sources. **[REQUIRES CLARIFICATION: exact data sources/APIs for jobs & salary data — not specified in source material]**
  - FR2: Chunk and embed ingested market data; store embeddings in Supabase pgvector.
  - FR3: On each user query/module invocation, retrieve semantically relevant context via vector similarity search.
  - FR4: Pass retrieved context + Unified Career Profile to Gemini for reasoning; return structured (not freeform) output.
  - FR5: AI is explicitly the reasoning layer only — it must not be the source of factual market data (data must come from retrieval, not model memory).
- **Business Rules:** BR1: Market data must have a defined refresh cadence — **[REQUIRES CLARIFICATION: refresh frequency not specified]**. BR2: UI must never claim "real-time" salary data; must use "market-based salary intelligence" phrasing.
- **Edge Cases:** No relevant market data retrieved for a niche role/skill; stale embeddings (data source updated but not re-embedded); Gemini API quota/rate-limit exceeded.
- **Acceptance Criteria:** AC1: Every AI-generated recommendation must be traceable to retrieved context (not purely generative). AC2: All salary-related UI copy uses "estimated / market-based" language, never "guaranteed" or "real-time."
- **Priority:** P0

### Feature: Salary Intelligence
- **Purpose:** Show user's estimated market salary range and gap to any stated target.
- **User Flow:** User optionally states current salary and/or target salary → system compares Unified Career Profile against retrieved market salary data → shows estimated range, gap, and confidence level.
- **Functional Requirements:** FR1: Display salary as a range with explicit "estimated" framing, never a single guaranteed number. FR2: Factor in role, location, experience level (as available from profile).
- **Business Rules:** BR1: No output may imply a guaranteed salary outcome from any single action (e.g., "Learn AWS → +₹2L guaranteed" is explicitly forbidden; correct framing is "Estimated potential market impact").
- **Edge Cases:** Insufficient profile data to estimate (e.g., only resume uploaded, no experience section); location not specified/ambiguous.
- **Acceptance Criteria:** AC1: Given a complete profile, salary range is displayed with source/confidence indication and non-guaranteed language.
- **Priority:** P0

### Feature: Skill Gap Analysis
- **Purpose:** Identify missing skills/experience relative to a target role or salary, prioritized by impact.
- **Functional Requirements:** FR1: Each gap item includes: `priority`, `difficulty`, `learningTime`, `salaryImpactLPA` (estimated). FR2: Gaps ranked by priority × market demand.
- **Business Rules:** BR1: `salaryImpactLPA` must be presented as an estimate range tied to retrieved market data, not a fixed guaranteed number.
- **Edge Cases:** No target role/salary specified — module falls back to general market-readiness gap analysis. **[REQUIRES CLARIFICATION: exact fallback behavior]**
- **Acceptance Criteria:** AC1: Given a target salary/role, system returns a ranked list of skill gaps each with priority, difficulty, learning time, and estimated salary impact.
- **Priority:** P0

### Feature: Career Roadmap
- **Purpose:** Convert skill gaps + market data into a sequenced, actionable plan.
- **Functional Requirements:** FR1: Roadmap items sequenced by priority/dependency. FR2: Each item links to relevant Course/Certification recommendations (post-MVP modules) where available.
- **Acceptance Criteria:** AC1: Given a Unified Career Profile with identified gaps, an ordered roadmap is generated and displayed on the dashboard.
- **Priority:** P0

### Feature: Career Opportunity Intelligence
- **Purpose:** Suggest suitable roles and companies based on the Unified Career Profile and market demand.
- **Edge Cases:** Sparse profile data; niche/uncommon role with limited market data.
- **Acceptance Criteria:** AC1: System surfaces at least [REQUIRES CLARIFICATION: minimum count] suitable role suggestions with rationale tied to profile evidence.
- **Priority:** P1

### Feature: Resume / GitHub / Portfolio / LinkedIn Optimization Modules
- **Purpose:** Provide source-specific, actionable improvement suggestions (e.g., "add a README to Project X," "quantify impact in this resume bullet").
- **Business Rules:** BR1: Suggestions must reference the Unified Career Profile's identified gaps, not be generic checklist advice.
- **Priority:** P1 (Resume, GitHub) / P2 (Portfolio, LinkedIn)

### Feature: Course & Certification Recommendations
- **Purpose:** Recommend learning resources mapped directly to identified skill gaps.
- **Business Rules:** BR1: Recommendations should incorporate community/review signals where available (research-architecture intent), not just catalog listings.
- **Priority:** P2

### Feature: AI Career Mentor
- **Purpose:** Conversational interface over the Unified Career Profile for ad-hoc career questions.
- **Edge Cases:** Off-topic/abusive input; questions requiring data outside the user's profile/market corpus.
- **Priority:** P3

---

## 18. Business Rules (Global)

- BR-G1: All modules consume data exclusively via the Unified Career Profile — no module reads raw source files directly.
- BR-G2: No UI copy may state or imply guaranteed salary outcomes.
- BR-G3: No UI copy may claim "real-time" salary/market data; use "market-based intelligence."
- BR-G4: LinkedIn, GitHub, and Portfolio are all link-based inputs, deep-dived via API/crawler; only structured signals are stored, never raw page content/full-profile duplication. **[REQUIRES CLARIFICATION]** LinkedIn's ToS restricts unauthenticated automated access to profile pages — the exact compliant technical method (official API/partnership vs. another approach) must be confirmed before build, since this determines feasibility of the link-based approach.
- BR-G5: Original resume files are deleted post-parse; only structured data is retained.
- BR-G6: GitHub/portfolio raw content (source code, full site) is never stored — signals only.
- BR-G7: All AI-generated recommendations must originate from retrieved (RAG) context, not unaided model generation.

---

## 19. User Roles

- **End User (Candidate):** Only defined role at MVP. Full access to own profile and all modules.
- **[REQUIRES CLARIFICATION]** Admin/internal role for monitoring, content moderation of market data, and support — not defined in source material but almost certainly required for production operation.

---

## 20. Permissions

- End User: CRUD on own profile/sources; read-only on generated intelligence outputs; delete own account and all associated data.
- **[REQUIRES CLARIFICATION]** Data export/portability rights (e.g., GDPR/DPDP-style "download my data") — not specified but recommended given resume/LinkedIn PII handling.

---

## 21. Functional Requirements (Summary — see Section 15–17 for detail)

- User registration/login via Clerk (email/password at minimum). **[REQUIRES CLARIFICATION: social login (Google/GitHub OAuth) in/out of MVP]**
- Multi-source career input (Resume PDF upload; GitHub URL, Portfolio URL, LinkedIn URL — all three deep-dived via link).
- UCIE cross-validation and unified profile generation.
- RAG-backed market intelligence retrieval and reasoning.
- Dashboard presenting all Career Intelligence modules driven from one profile.
- Account deletion with full data purge.

---

## 22. Non-Functional Requirements

- **NFR1 — Cost:** Total build+deploy investment must not exceed ₹4,000 (one-time, not recurring). Target actual spend: ₹0–₹1,200.
- **NFR2 — Reliability:** Core ingestion and UCIE processing must degrade gracefully (partial profile is always better than a hard failure).
- **NFR3 — Data Minimization:** Store only structured/derived data; avoid storing raw source files/full content wherever possible (cost + privacy driven).
- **NFR4 — Maintainability:** Architecture must allow adding Redis/BullMQ/dedicated workers later without a full redesign (documented upgrade path).

---

## 23. Performance Requirements

**[REQUIRES CLARIFICATION]** No explicit latency/throughput targets were provided in source material. Recommended placeholders for engineering sign-off:
- Resume parse → structured data: target < [TBD] seconds.
- GitHub/Portfolio analysis: target < [TBD] seconds (bounded by external API/crawl latency).
- Dashboard load (post-profile-generation): target < [TBD] seconds.

---

## 24. Scalability Requirements

- Design target: ~5,000 total registered users for Phase 1, **not** 5,000 simultaneous concurrent AI analyses.
- Architecture must support incremental scaling (add Upstash Redis, dedicated workers, Cloudflare Worker, or Express+BullMQ) post-funding without a full rebuild.
- Free-tier ceilings to design around at MVP: Supabase free tier (500MB DB, 1GB storage, 50,000 MAU), Vercel Hobby, Gemini free-tier rate limits (exact limits **[REQUIRES CLARIFICATION]** — vary by model and change over time).

---

## 25. Security Requirements

- Authentication via Clerk; passwords never handled/stored directly by application code.
- Resume PDF (containing PII) must be transmitted over TLS and deleted post-processing per BR-G5. LinkedIn/GitHub/Portfolio link-based extraction must not persist raw page content, per BR-G6.
- GitHub API calls should use least-privilege tokens/scopes.
- **[REQUIRES CLARIFICATION]** Data retention policy, encryption-at-rest requirements, and compliance scope (GDPR/India DPDP Act) not specified in source — recommend explicit legal/compliance review before launch given PII (resumes, LinkedIn exports) is processed.

---

## 26. Accessibility Requirements

**[REQUIRES CLARIFICATION]** Not addressed in source material. Recommended baseline: WCAG 2.1 AA for core flows (upload, dashboard, module views) given this is a public-facing consumer product — to be confirmed with stakeholders.

---

## 27. SEO Requirements

Applicable to the public landing page only (dashboard/app is auth-gated, not indexable).
- Landing page must have semantic HTML, meta tags, and reasonable performance (Next.js SSR/SSG supports this natively).
- **[REQUIRES CLARIFICATION]** No specific keyword/content strategy was provided in source material.

---

## 28. Analytics Requirements

- PostHog integration specified in source material for product analytics (P2 — supporting infrastructure, not user-facing).
- **[REQUIRES CLARIFICATION]** Specific funnels/events to track were not defined — recommend defining at minimum: signup, source-upload-completed (per source type), profile-generated, module-viewed, roadmap-generated.

---

## 29. Notifications

**[REQUIRES CLARIFICATION]** No notification requirements (email/push/in-app) were specified in source material. Resend (email) is listed as part of the stack, implying at least transactional email capability (e.g., signup confirmation, profile-ready notification) is expected — exact triggers to be confirmed.

---

## 30. Error and Edge Cases

- Invalid/oversized resume file → immediate client-side rejection with clear messaging.
- Unreachable/invalid GitHub or Portfolio URL → clear inline error, user can retry.
- LinkedIn profile with restricted/sparse public sections → partial extraction with explicit "incomplete data" indicator, not silent failure.
- Gemini/RAG pipeline failure or quota exhaustion → user sees a "try again later" state, not a broken/blank module.
- Conflicting data across sources (UCIE) → flagged to user as lower-confidence rather than silently resolved.

---

## 31. Empty States

- New user with zero sources uploaded: dashboard shows clear call-to-action to add first source, with explanation that more sources = higher-confidence profile.
- Module viewed before sufficient profile data exists (e.g., Salary Intelligence with no experience data): explicit "add more information to unlock this" state, not a broken/empty chart.

---

## 32. Loading States

- Per-source ingestion (resume parse, GitHub analysis, portfolio crawl, LinkedIn parse) shows independent progress indicators, since these can complete asynchronously and at different speeds.
- UCIE cross-validation and RAG-based module generation show a distinct "analyzing" state, given these are the longest-running operations.

---

## 33. Success and Failure States

- Success: each source ingestion confirms with a visible "processed" state and shows extracted highlights (e.g., "12 skills detected").
- Failure: each source ingestion failure is source-specific and actionable (e.g., "We couldn't reach this portfolio URL — check the link and try again"), never a generic error.

---

## 34. Third-Party Dependencies

| Dependency | Purpose | Tier at MVP |
|---|---|---|
| Supabase (PostgreSQL, pgvector, Storage) | Core DB, vector search, temp file storage | Free |
| Clerk | Authentication | Free tier |
| Vercel | Hosting/deployment | Hobby (free) |
| Gemini API | AI reasoning layer | Free tier (rate-limited) |
| LangChain | RAG orchestration | Free (OSS) |
| GitHub API | GitHub signal extraction | Free (rate-limited) |
| Cloudflare R2 / Cloudinary | Temporary file storage | Free tier |
| Resend | Transactional email | Free tier |
| Sentry | Error monitoring | Free tier |
| PostHog | Product analytics | Free tier |
| Razorpay | Payments (if/when monetization is enabled) | Pay-as-you-go |
| GitHub Actions | CI/CD | Free |

**[REQUIRES CLARIFICATION]** Specific external market-data providers (job postings, salary benchmarks) feeding the RAG knowledge base are not named in source material — this is a critical open dependency to resolve before RAG implementation begins.

---

## 35. Assumptions

- [ASSUMPTION] Primary target users are technical/software professionals (given heavy reliance on GitHub as a core input).
- [ASSUMPTION] Web-first responsive product; no native mobile app at MVP.
- [ASSUMPTION] English-language resumes/LinkedIn exports at MVP; multi-language support is post-MVP.
- [ASSUMPTION] Single-role, single-target-salary analysis per session (no multi-scenario comparison at MVP).

---

## 36. Constraints

- **Hard budget constraint:** ₹4,000 total one-time build/deploy investment — not monthly, not exceedable.
- **User scale constraint:** ~5,000 total registered users at MVP; not designed for 5,000 concurrent heavy AI workloads.
- **Architecture constraint:** LinkedIn input is link-based (deep-dive extraction), not a file upload; only structured signals may be persisted, never raw page content — compliant access method **[REQUIRES CLARIFICATION]** per Section 37 risk.
- **Storage constraint:** No permanent storage of raw resume files, full GitHub repos, or full portfolio site clones.

---

## 37. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Gemini free-tier rate limits throttle user experience at scale | High | Design UX to queue/communicate delays gracefully; monitor quota usage |
| Supabase free-tier storage (1GB) exceeded due to temp file handling at scale | Medium | Aggressive delete-after-processing policy (already specified) |
| No defined market-data source for RAG corpus | High | **[REQUIRES CLARIFICATION]** — this must be resolved before RAG build starts; without it, recommendations cannot be grounded |
| LinkedIn link-based deep-dive extraction may conflict with LinkedIn's ToS (unauthenticated scraping is generally restricted/legally risky) | High | Confirm compliant technical access method (official API/partnership vs. alternative) before build; the earlier PDF-export approach was specifically designed to avoid this risk and may need to stay as a fallback |
| Non-technical users lack a GitHub profile, weakening UCIE confidence | Medium | Clarify target user scope (Section 4); consider making GitHub optional with reduced-confidence profile |
| PII handling (resumes, LinkedIn exports) without defined compliance policy | High | Legal/compliance review before launch |

---

## 38. Dependencies

- Resolution of external market-data source(s) for RAG knowledge base (blocking for Salary/Skill Gap/Opportunity modules).
- Confirmed target-user scope (technical-only vs all professions) — affects GitHub-dependency design.
- Legal/compliance review for PII handling (resume, LinkedIn data).

---

## 39. Success Metrics

- % of signups that complete at least one full source ingestion (activation rate).
- % of users who add 2+ sources (indicator of cross-validation value realization).
- Average confidence score of generated Unified Career Profiles.
- % of users who view/act on Career Roadmap recommendations.

**[REQUIRES CLARIFICATION]** No target numeric thresholds were provided in source material.

---

## 40. KPIs

- Total registered users vs 5,000 target.
- Cost-to-date vs ₹4,000 ceiling (tracked explicitly given the hard constraint).
- Module engagement rate (per-module views/session).
- Infrastructure quota utilization (Supabase storage/DB, Gemini API calls) — critical given free-tier dependency.

---

## 41. Launch Criteria

- All P0 features (Section 14) implemented and passing acceptance criteria.
- UCIE functioning correctly across all combinations of 1–4 sources.
- RAG pipeline grounded in a real, populated market-data corpus (not empty/mocked).
- Budget spend confirmed within ₹4,000 ceiling before public launch.
- Basic error/empty/loading states implemented for all P0 modules (Sections 30–33).

---

## 42. Definition of Done

For each feature:
- Functional requirements implemented and unit/integration tested.
- Acceptance criteria (Section 15–17) verified.
- Error, empty, and loading states implemented per Sections 30–33.
- No raw storage of files/content beyond what's explicitly permitted (BR-G5, BR-G6).
- UI copy reviewed against BR-G2/BR-G3 (no guaranteed/real-time claims).
- Deployed to staging and validated against the ₹4,000 cost constraint.

---

## 43. Future Roadmap (Post-Funding)

- Infrastructure upgrade: dedicated PostgreSQL, Redis + BullMQ, dedicated API/workers, dedicated object storage, dedicated AI/RAG infrastructure.
- Expanded market-data sources and refresh frequency.
- AI Career Mentor conversational depth increase.
- Recruiter/employer-facing product surface (explicitly out of scope pre-funding).
- Multi-role/multi-scenario comparison ("what if I target Role B instead of Role A").
- Mobile app.

---

## Open Items Requiring Explicit Clarification Before Engineering Build

1. Exact target user scope: technical-only or all professions (impacts GitHub as P0 vs optional).
2. Market-data source(s) for RAG corpus (jobs, salary, courses, certifications) — currently undefined.
3. Performance/latency targets for ingestion and analysis pipelines.
4. Monetization model and Razorpay integration scope.
5. Compliance/legal requirements for PII (resume, LinkedIn data) handling and retention.
6. Admin/internal role requirements for moderation and support.
7. Social login (Google/GitHub OAuth) inclusion in MVP.
8. Accessibility target level (WCAG AA assumed, not confirmed).
9. Confidence-scoring formula for UCIE cross-validation.
10. Numeric success-metric targets (activation rate, retention, etc.).
