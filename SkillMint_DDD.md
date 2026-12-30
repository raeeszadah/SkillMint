# SkillMint — Database Design Document (DDD)

**Source Documents:** SkillMint_PRD.md v1.0 · SkillMint_User_Stories.md v1.0 · SkillMint_SRS.md v1.0 · SkillMint_TDD.md v1.0
**Database:** PostgreSQL 15+ (via Supabase), with `pgvector` extension
**Document Owner:** Database Architecture
**Version:** 1.0
**Status:** Draft for Engineering Handoff
**Last Updated:** August 27, 2026

> This design derives every table strictly from entities named in the SRS (Section 8, Data Requirements) and the TDD (Section 5, Database Architecture). No table is invented beyond what the four ingestion sources, UCIE, RAG pipeline, and Career Intelligence/Optimization modules actually require. Where a design choice resolves an SRS/TDD **[REQUIRES CLARIFICATION]** item (e.g., output caching, claim-source attribution), that choice is stated explicitly as a decision with its reasoning — it is not silently assumed.

---

# 1. Entity Identification

Derived directly from SRS Section 8 and TDD Section 5:

1. **User** — an authenticated individual (Clerk-linked).
2. **Resume Ingestion** — result of parsing one uploaded resume PDF.
3. **GitHub Ingestion** — result of extracting signals from a GitHub profile link.
4. **Portfolio Ingestion** — result of crawling a portfolio link.
5. **LinkedIn Ingestion** — result of extracting signals from a LinkedIn link (schema-ready, feature blocked per FR-INGEST-004).
6. **Unified Career Profile** — the single cross-validated profile per user (UCIE output).
7. **Profile Claim** — one normalized, confidence-scored fact within a Unified Career Profile (a skill, an experience entry, an education entry, a certification, a project).
8. **Generated Output** — one cached, RAG-generated result for a specific module (Salary, Skill Gap, Roadmap, Opportunity, Optimization ×4, Course/Certification Recommendations).
9. **Mentor Conversation** and **Mentor Message** — AI Career Mentor chat history (a genuinely different access pattern from Generated Output: ongoing multi-turn, not single-artifact-per-module).
10. **Market Data Corpus Document** and **Market Data Embedding** — the RAG knowledge base (source undefined per SRS, schema built regardless so ingestion can begin once a source is confirmed).
11. **Audit Log Entry** — security/account-lifecycle events (account deletion, per SRS Section 18).

**Entities explicitly NOT created**, to avoid inventing structure the product doesn't require:
- Separate `skills`, `experiences`, `educations`, `certifications`, `projects` tables — collapsed into a single polymorphic **Profile Claim** table (see Section 20, Normalization Decisions, for the reasoning).
- A `sources` join/attribution table — corroborating sources are stored as a JSONB array on each Profile Claim (see Section 20).
- Any Admin/role/permission tables — no Admin role is confirmed (SRS Section 4).
- Any notification/search-index tables — both features are unconfirmed (SRS FR-SYS-004/005).

---

# 2. Entity Relationships

- One **User** has zero-or-one of each: Resume Ingestion, GitHub Ingestion, Portfolio Ingestion, LinkedIn Ingestion (1:0..1 each — a user submits at most one active record per source type; resubmission overwrites, per the design decision in Section 20).
- One **User** has exactly one **Unified Career Profile** (1:1, created on first successful ingestion).
- One **Unified Career Profile** has many **Profile Claims** (1:many).
- One **Unified Career Profile** has many **Generated Outputs**, one active row per `module_type` (1:many, uniqueness enforced per module).
- One **User** has many **Mentor Conversations**; one **Mentor Conversation** has many **Mentor Messages** (1:many, 1:many).
- One **Market Data Corpus Document** has many **Market Data Embeddings** (1:many — a document is chunked into multiple embedded pieces).
- One **User** has many **Audit Log Entries** (1:many).

---

# 3. ER Diagram

```mermaid
erDiagram
    USERS ||--o| RESUME_INGESTIONS : has
    USERS ||--o| GITHUB_INGESTIONS : has
    USERS ||--o| PORTFOLIO_INGESTIONS : has
    USERS ||--o| LINKEDIN_INGESTIONS : has
    USERS ||--|| UNIFIED_CAREER_PROFILES : owns
    USERS ||--o{ MENTOR_CONVERSATIONS : starts
    USERS ||--o{ AUDIT_LOG_ENTRIES : generates

    UNIFIED_CAREER_PROFILES ||--o{ PROFILE_CLAIMS : contains
    UNIFIED_CAREER_PROFILES ||--o{ GENERATED_OUTPUTS : produces

    MENTOR_CONVERSATIONS ||--o{ MENTOR_MESSAGES : contains

    MARKET_DATA_CORPUS_DOCUMENTS ||--o{ MARKET_DATA_EMBEDDINGS : chunked_into

    USERS {
        uuid id PK
        text clerk_user_id UK
        text email
        timestamptz created_at
        timestamptz deleted_at
    }
    RESUME_INGESTIONS {
        uuid id PK
        uuid user_id FK
        text status
        jsonb structured_data
        int skills_detected_count
        timestamptz processed_at
    }
    GITHUB_INGESTIONS {
        uuid id PK
        uuid user_id FK
        text profile_url
        text status
        jsonb repo_signals
        jsonb aggregate_signal
    }
    PORTFOLIO_INGESTIONS {
        uuid id PK
        uuid user_id FK
        text portfolio_url
        text status
        jsonb signals
    }
    LINKEDIN_INGESTIONS {
        uuid id PK
        uuid user_id FK
        text profile_url
        text status
        jsonb signals
    }
    UNIFIED_CAREER_PROFILES {
        uuid id PK
        uuid user_id FK
        int version
        int source_count
        timestamptz updated_at
    }
    PROFILE_CLAIMS {
        uuid id PK
        uuid profile_id FK
        text claim_type
        jsonb claim_value
        numeric confidence_score
        jsonb corroborating_sources
        timestamptz created_at
    }
    GENERATED_OUTPUTS {
        uuid id PK
        uuid profile_id FK
        text module_type
        int profile_version
        jsonb output_data
        timestamptz generated_at
    }
    MENTOR_CONVERSATIONS {
        uuid id PK
        uuid user_id FK
        timestamptz created_at
    }
    MENTOR_MESSAGES {
        uuid id PK
        uuid conversation_id FK
        text role
        text content
        timestamptz created_at
    }
    MARKET_DATA_CORPUS_DOCUMENTS {
        uuid id PK
        text source_type
        text source_ref
        timestamptz ingested_at
    }
    MARKET_DATA_EMBEDDINGS {
        uuid id PK
        uuid document_id FK
        text chunk_text
        vector embedding
    }
    AUDIT_LOG_ENTRIES {
        uuid id PK
        uuid user_id FK
        text event_type
        jsonb metadata
        timestamptz created_at
    }
```

---

# 4–13. Tables, Fields, Types, Keys, Constraints, Enums, Relationships

> Format per table: Name · Purpose · Fields (Name / Type / Required / Default / Constraints) · Indexes · Relationships.

## Table: `users`

**Purpose:** Application-level user record, linked to Clerk's identity system (per TDD Section 7).

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `clerk_user_id` | `text` | Yes | — | UNIQUE, NOT NULL |
| `email` | `text` | Yes | — | NOT NULL (cached from Clerk for query convenience; Clerk remains source of truth) |
| `created_at` | `timestamptz` | Yes | `now()` | NOT NULL |
| `deleted_at` | `timestamptz` | No | `NULL` | See Section 19 — used only as a brief in-flight marker during deletion, not a long-term soft-delete state |

**Indexes:** UNIQUE on `clerk_user_id` (lookup on every authenticated request); index on `email` (support/debugging lookups only, not user-facing).
**Relationships:** Referenced by every other user-scoped table via `user_id` FK, `ON DELETE CASCADE`.

---

## Table: `resume_ingestions`

**Purpose:** One row per user's resume ingestion attempt (FR-INGEST-001). Resubmission **overwrites** this row (see Section 20's resolution of the SRS's unresolved overwrite/merge question).

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | Yes | — | FK → `users.id`, UNIQUE (enforces one active resume record per user) |
| `status` | `ingestion_status` (enum) | Yes | `'pending'` | NOT NULL |
| `structured_data` | `jsonb` | No | `NULL` | Populated only on `status = 'processed'`; contains education, skills, experience, certifications, achievements |
| `skills_detected_count` | `int` | No | `NULL` | Denormalized convenience field for the UI's "12 skills detected" highlight (User Stories Feature 2.1) |
| `error_message` | `text` | No | `NULL` | Populated on `status = 'failed'` |
| `retry_count` | `int` | Yes | `0` | Tracks the single automatic retry (FR-INGEST-001) |
| `submitted_at` | `timestamptz` | Yes | `now()` | NOT NULL |
| `processed_at` | `timestamptz` | No | `NULL` | Set when status becomes `processed` or `failed` |

**Note:** No column exists for the original file — this is deliberate, enforcing BR-G5 (original PDF deleted post-parse) at the schema level: there is nowhere to persist it even by accident.

**Indexes:** UNIQUE on `user_id`; index on `status` (used by the reconciliation cron job per TDD Section 15, to find stuck `'processing'` rows).
**Relationships:** `user_id` → `users.id`, `ON DELETE CASCADE`.

---

## Table: `github_ingestions`

**Purpose:** One row per user's GitHub ingestion (FR-INGEST-002).

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | Yes | — | FK → `users.id`, UNIQUE |
| `profile_url` | `text` | Yes | — | NOT NULL |
| `status` | `ingestion_status` (enum) | Yes | `'pending'` | NOT NULL |
| `repo_signals` | `jsonb` | No | `NULL` | Array of per-repo objects: `repoName`, `language`, `stars`, `forks`, `description`, `readmeQuality`, `activity`, `technologySignals`, `projectSignals` |
| `aggregate_signal` | `jsonb` | No | `NULL` | Profile-level employability signal computed from `repo_signals` |
| `public_repo_count` | `int` | No | `NULL` | Denormalized for the "insufficient GitHub evidence" empty-state check (User Stories Feature 2.2, AC2) |
| `error_message` | `text` | No | `NULL` | — |
| `submitted_at` | `timestamptz` | Yes | `now()` | NOT NULL |
| `processed_at` | `timestamptz` | No | `NULL` | — |

**Indexes:** UNIQUE on `user_id`; index on `status`.
**Relationships:** `user_id` → `users.id`, `ON DELETE CASCADE`.

---

## Table: `portfolio_ingestions`

**Purpose:** One row per user's portfolio ingestion (FR-INGEST-003).

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | Yes | — | FK → `users.id`, UNIQUE |
| `portfolio_url` | `text` | Yes | — | NOT NULL |
| `status` | `ingestion_status` (enum) | Yes | `'pending'` | NOT NULL |
| `signals` | `jsonb` | No | `NULL` | title, projects, skills, technologies, links, metadata, SEO signals |
| `error_message` | `text` | No | `NULL` | — |
| `submitted_at` | `timestamptz` | Yes | `now()` | NOT NULL |
| `processed_at` | `timestamptz` | No | `NULL` | — |

**Indexes:** UNIQUE on `user_id`; index on `status`.
**Relationships:** `user_id` → `users.id`, `ON DELETE CASCADE`.

---

## Table: `linkedin_ingestions`

**Purpose:** Schema placeholder for FR-INGEST-004, which is **blocked** pending an access-method decision. Table exists so the rest of the schema (Profile Claims' `corroborating_sources` referencing `'linkedin'` as a source type) is forward-compatible without a migration once unblocked; no ingestion pipeline writes to this table yet.

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | Yes | — | FK → `users.id`, UNIQUE |
| `profile_url` | `text` | Yes | — | NOT NULL |
| `status` | `ingestion_status` (enum) | Yes | `'blocked'` | NOT NULL — `'blocked'` is a distinct enum value (Section 12) meaning "feature unavailable," not a normal pipeline state |
| `signals` | `jsonb` | No | `NULL` | experience, education, skills, endorsements, headline/summary — populated once/if unblocked |
| `submitted_at` | `timestamptz` | Yes | `now()` | NOT NULL |
| `processed_at` | `timestamptz` | No | `NULL` | — |

**Indexes:** UNIQUE on `user_id`.
**Relationships:** `user_id` → `users.id`, `ON DELETE CASCADE`.

---

## Table: `unified_career_profiles`

**Purpose:** The single authoritative profile per user (FR-UCIE-001), read by every downstream module.

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | Yes | — | FK → `users.id`, UNIQUE |
| `version` | `int` | Yes | `1` | NOT NULL; incremented on every UCIE re-run (new/updated source) — this is the cache-invalidation key used by `generated_outputs` (Section 14, Query Patterns) |
| `source_count` | `int` | Yes | `0` | Denormalized count of successfully-ingested sources (0–4), used by Dashboard gating logic (FR-DASH-001) without needing to join across all 4 ingestion tables on every page load |
| `updated_at` | `timestamptz` | Yes | `now()` | NOT NULL, updated on every UCIE re-run |

**Indexes:** UNIQUE on `user_id`.
**Relationships:** `user_id` → `users.id`, `ON DELETE CASCADE`; referenced by `profile_claims.profile_id` and `generated_outputs.profile_id`.

---

## Table: `profile_claims`

**Purpose:** One normalized, cross-validated fact within a profile — a skill, an experience entry, an education entry, a certification, or a project (FR-UCIE-001/002). A single polymorphic table, not five separate tables — see Section 20 for the normalization reasoning.

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `profile_id` | `uuid` | Yes | — | FK → `unified_career_profiles.id` |
| `claim_type` | `claim_type` (enum) | Yes | — | NOT NULL — `'skill' \| 'experience' \| 'education' \| 'certification' \| 'project'` |
| `claim_value` | `jsonb` | Yes | — | NOT NULL; shape varies by `claim_type` (e.g., a skill claim: `{"name": "React", "yearsImplied": 2}`; an experience claim: `{"title": "...", "company": "...", "startDate": "...", "endDate": "..."}`) |
| `confidence_score` | `numeric(3,2)` | Yes | `0.50` | NOT NULL, CHECK (`confidence_score BETWEEN 0 AND 1`) — exact scoring formula is **[REQUIRES CLARIFICATION]** per SRS FR-UCIE-002; this column is ready for whatever formula is finalized |
| `corroborating_sources` | `jsonb` | Yes | `'[]'::jsonb` | NOT NULL; array of source-type strings, e.g. `["resume", "github"]` — see Section 20 for why this is denormalized rather than a join table |
| `is_conflicting` | `boolean` | Yes | `false` | NOT NULL; set `true` when UCIE detects contradictory claims across sources for the same underlying fact (e.g., differing job titles for an overlapping period) — surfaces the "flag, don't silently resolve" requirement (User Stories Feature 3.1, Edge Cases) |
| `created_at` | `timestamptz` | Yes | `now()` | NOT NULL |

**Indexes:** Composite index on `(profile_id, claim_type)` (every module query filters by profile + often by claim type); GIN index on `claim_value` (supports future filtering/search within claim content, per Section 18).
**Relationships:** `profile_id` → `unified_career_profiles.id`, `ON DELETE CASCADE`.

---

## Table: `generated_outputs`

**Purpose:** Cached, RAG-generated result per module (FR-RAG-001, FR-SALARY-001, FR-SKILLGAP-001, FR-ROADMAP-001, FR-OPP-001, FR-OPT-001–006). This table's design directly resolves the SRS's **[REQUIRES CLARIFICATION]** item on whether outputs are cached or regenerated on every view — **decision: cached, version-keyed** (see TDD Section 14 for full reasoning).

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `profile_id` | `uuid` | Yes | — | FK → `unified_career_profiles.id` |
| `module_type` | `module_type` (enum) | Yes | — | NOT NULL — see Section 12 for the full enum list |
| `profile_version` | `int` | Yes | — | NOT NULL; snapshot of `unified_career_profiles.version` at generation time — the cache-invalidation key |
| `output_data` | `jsonb` | Yes | — | NOT NULL; module-specific structured schema (e.g., Salary: `{range: {min, max}, confidence, gapToTarget}`) |
| `generation_status` | `generation_status` (enum) | Yes | `'ready'` | NOT NULL — `'generating' \| 'ready' \| 'failed'` |
| `error_message` | `text` | No | `NULL` | Populated on `'failed'` |
| `generated_at` | `timestamptz` | Yes | `now()` | NOT NULL |

**Indexes:** UNIQUE composite on `(profile_id, module_type, profile_version)` — this is both the cache-lookup key and the constraint preventing duplicate cached rows for the same profile-state+module combination.
**Relationships:** `profile_id` → `unified_career_profiles.id`, `ON DELETE CASCADE`.

---

## Table: `mentor_conversations`

**Purpose:** One AI Career Mentor conversation thread per session (FR-OPT-007). Kept separate from `generated_outputs` because a conversation is an ongoing, multi-turn, append-only log — a fundamentally different access pattern from a single cached module artifact.

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | Yes | — | FK → `users.id` |
| `created_at` | `timestamptz` | Yes | `now()` | NOT NULL |

**Indexes:** Index on `user_id`.
**Relationships:** `user_id` → `users.id`, `ON DELETE CASCADE`; referenced by `mentor_messages.conversation_id`.

## Table: `mentor_messages`

**Purpose:** Individual turns within a Mentor conversation.

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `conversation_id` | `uuid` | Yes | — | FK → `mentor_conversations.id` |
| `role` | `message_role` (enum) | Yes | — | NOT NULL — `'user' \| 'assistant'` |
| `content` | `text` | Yes | — | NOT NULL |
| `created_at` | `timestamptz` | Yes | `now()` | NOT NULL |

**Indexes:** Composite index on `(conversation_id, created_at)` — supports the "load messages for this conversation in order" query, the only real access pattern this table needs.
**Relationships:** `conversation_id` → `mentor_conversations.id`, `ON DELETE CASCADE`.

---

## Table: `market_data_corpus_documents`

**Purpose:** One row per ingested market-data document/record feeding the RAG knowledge base (FR-RAG-001). Source itself is **[REQUIRES CLARIFICATION — BLOCKING]** per SRS/TDD; this table's schema is source-agnostic so ingestion tooling can be built once a source is confirmed, without a schema change.

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `source_type` | `market_data_source_type` (enum) | Yes | — | NOT NULL — `'job' \| 'salary' \| 'skill_trend' \| 'course' \| 'certification' \| 'industry'` |
| `source_ref` | `text` | No | `NULL` | Free-text reference to the originating source (URL, provider name, etc.) — exact provenance model **[REQUIRES CLARIFICATION]** until the actual data source is confirmed |
| `raw_content` | `text` | No | `NULL` | Original content prior to chunking, retained for potential re-chunking if the chunking strategy changes |
| `ingested_at` | `timestamptz` | Yes | `now()` | NOT NULL |

**Indexes:** Index on `source_type` (module-specific retrieval may filter by type, e.g., Salary Intelligence retrieving only `'salary'`-type chunks).
**Relationships:** Referenced by `market_data_embeddings.document_id`.

## Table: `market_data_embeddings`

**Purpose:** Chunked, embedded pieces of each corpus document, queried via pgvector similarity search (FR-RAG-001).

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `document_id` | `uuid` | Yes | — | FK → `market_data_corpus_documents.id` |
| `chunk_text` | `text` | Yes | — | NOT NULL |
| `embedding` | `vector(768)` | Yes | — | NOT NULL; dimension **[ASSUMPTION — 768, matching Gemini's `text-embedding-004` default output dimension as of general product knowledge; must be verified against the actual Gemini embeddings model chosen at build time, since this dimension is fixed at table-creation time and is expensive to change later]** |
| `chunk_index` | `int` | Yes | `0` | NOT NULL; position within the source document, for potential reordering/context-window reconstruction |

**Indexes:** An HNSW (or IVFFlat) index on `embedding` using cosine distance — see Section 14/15 for index DDL and sizing notes; standard btree index on `document_id`.
**Relationships:** `document_id` → `market_data_corpus_documents.id`, `ON DELETE CASCADE`.

---

## Table: `audit_log_entries`

**Purpose:** Security/account-lifecycle event log (SRS Section 18) — specifically account deletion, given its irreversible severity (SRS SEC-013 reference).

| Field | Type | Required | Default | Constraints |
|---|---|---|---|---|
| `id` | `uuid` | Yes | `gen_random_uuid()` | PK |
| `user_id` | `uuid` | No | `NULL` | FK → `users.id`, `ON DELETE SET NULL` (deliberately **not** cascade — the audit record of a deletion must survive the user row it refers to; see Section 19) |
| `event_type` | `audit_event_type` (enum) | Yes | — | NOT NULL — `'account_deletion_requested' \| 'account_deletion_completed' \| 'account_deletion_failed'` (extensible; kept minimal per "don't invent entities/scope" — broader security-event logging listed in SRS Section 18 is marked **[REQUIRES CLARIFICATION]** there and is not built out here beyond this one confirmed, high-severity case) |
| `metadata` | `jsonb` | No | `'{}'::jsonb` | NOT NULL |
| `created_at` | `timestamptz` | Yes | `now()` | NOT NULL |

**Indexes:** Index on `user_id`; index on `event_type`.
**Relationships:** `user_id` → `users.id`, `ON DELETE SET NULL`.

---

# 12. Enums

```
ingestion_status:      'pending' | 'validating' | 'processing' | 'processed' | 'failed' | 'blocked'
claim_type:            'skill' | 'experience' | 'education' | 'certification' | 'project'
module_type:           'salary' | 'skill_gap' | 'roadmap' | 'opportunity' |
                        'resume_optimization' | 'github_optimization' |
                        'portfolio_optimization' | 'linkedin_optimization' |
                        'course_recommendations' | 'certification_recommendations'
generation_status:     'generating' | 'ready' | 'failed'
message_role:          'user' | 'assistant'
market_data_source_type: 'job' | 'salary' | 'skill_trend' | 'course' | 'certification' | 'industry'
audit_event_type:      'account_deletion_requested' | 'account_deletion_completed' | 'account_deletion_failed'
```

`'blocked'` on `ingestion_status` is used exclusively by `linkedin_ingestions` at MVP, representing "feature unavailable" rather than any point in a normal pipeline — kept in the shared enum (rather than a separate enum) so future sources needing the same "not yet available" state don't require a migration.

---

# 14. Indexes (Consolidated) & Query Patterns

| Query | Expected Frequency | Required Index | Performance Consideration |
|---|---|---|---|
| Look up user by Clerk ID (every authenticated request) | Very high | UNIQUE `users(clerk_user_id)` | O(1) lookup; this is the hottest query path in the entire system |
| Fetch a user's Unified Career Profile | High (every Dashboard/module load) | UNIQUE `unified_career_profiles(user_id)` | Single-row lookup |
| Fetch all claims for a profile, optionally filtered by type | High | Composite `profile_claims(profile_id, claim_type)` | Supports both "all claims" and "claims of type X" without a second index |
| Check for a fresh cached module output | Very high (every module page load) | UNIQUE composite `generated_outputs(profile_id, module_type, profile_version)` | This is the cache-hit-check query — must be a direct index lookup, not a scan, since it runs on every module view |
| Reconciliation cron: find stuck `'processing'` ingestions | Low (periodic, e.g., every 5–10 min) | Index on each ingestion table's `status` column | Small table sizes per user make this cheap even as a partial scan; a partial index (`WHERE status = 'processing'`) is recommended to keep it trivially small |
| Vector similarity search against market data corpus | High (every RAG-backed module generation) | HNSW/IVFFlat index on `market_data_embeddings(embedding)` | The single most performance-critical index in the schema — see Section 15 for sizing/type guidance |
| Load a Mentor conversation's messages in order | Medium | Composite `mentor_messages(conversation_id, created_at)` | Simple range scan, naturally small per conversation |
| Dashboard "N of 4 sources connected" summary | Very high (every Dashboard load) | Covered by `unified_career_profiles.source_count` denormalized column — **no join needed across 4 ingestion tables** | Deliberate denormalization (Section 20) specifically to avoid this becoming a 4-table join on the highest-traffic page in the app |

## Composite Index Rationale

The two composite indexes above (`profile_claims(profile_id, claim_type)` and `generated_outputs(profile_id, module_type, profile_version)`) are ordered with the most selective/most-always-present filter first (`profile_id`), matching how every real query in this system is scoped — there is no access pattern in SkillMint that queries `profile_claims` or `generated_outputs` *without* a known `profile_id` (per BR-G1: all reads go through a specific user's Unified Career Profile), so a `profile_id`-leading composite index is always usable, never wasted.

---

# 15. Query Patterns — Detailed Notes on the Two Highest-Risk Queries

### 1. Cache-hit check on `generated_outputs`
```sql
SELECT output_data FROM generated_outputs
WHERE profile_id = $1 AND module_type = $2 AND profile_version = $3;
```
Runs on every module page view. The UNIQUE composite index makes this a direct index lookup. **N+1 risk:** if a Dashboard page renders all 10 module summary cards, a naive implementation could issue 10 separate queries — mitigated by batching into a single `WHERE profile_id = $1 AND module_type = ANY($2)` query (fetching all module summaries for the Dashboard in one round-trip) rather than one query per card.

### 2. Vector similarity search
```sql
SELECT chunk_text, document_id
FROM market_data_embeddings
ORDER BY embedding <=> $1
LIMIT 10;
```
The `<=>` cosine-distance operator requires the HNSW/IVFFlat index to avoid a full table scan. **Performance consideration:** HNSW is recommended over IVFFlat for this workload specifically because HNSW doesn't require a training/list-count parameter tuned to table size in advance — appropriate given the corpus size is currently unknown (blocked dependency, SRS FR-RAG-001). IVFFlat's `lists` parameter would need re-tuning as the corpus grows; HNSW avoids that maintenance burden at the cost of somewhat higher index build time, an acceptable trade at SkillMint's scale.

---

# 16. Pagination Strategy

**Status:** No confirmed pagination requirement exists anywhere in source documents (SRS FR-SYS-004, **[REQUIRES CLARIFICATION]**). Schema-level readiness: every list-shaped query (`profile_claims` by type, `mentor_messages` by conversation) is naturally orderable by `created_at` and a `uuid` tiebreaker, so **keyset pagination** (`WHERE created_at < $lastSeen ORDER BY created_at DESC LIMIT $n`) can be added without a schema change whenever product confirms the requirement — offset-based pagination is deliberately not recommended even as a placeholder, since keyset pagination performs better and requires no additional index beyond what's already specified (the `created_at`-inclusive composite indexes above already support it).

---

# 17. Sorting Strategy

Confirmed sort requirements from source documents: `profile_claims` and `mentor_messages` are read in `created_at` order (chronological). Skill Gap ranking ("ranked by priority × market demand," FR-SKILLGAP-001) is **not** a database sort — it's computed by the RAG/reasoning layer and stored pre-ordered within `generated_outputs.output_data` (a JSONB array in final display order), since the ranking logic depends on AI reasoning, not a SQL `ORDER BY` clause on structured columns. **[REQUIRES CLARIFICATION]** carried from SRS FR-SYS-004: no user-driven re-sorting (e.g., "sort by learning time instead of priority") is confirmed as a requirement; if added later, it would need to operate client-side on the already-fetched `output_data` array (small per-user datasets, no server-side sort needed) rather than requiring a schema change.

---

# 18. Search Strategy

Per TDD Section 19 and SRS FR-SYS-004: no search requirement is confirmed. The GIN index on `profile_claims.claim_value` (Section 4–13) is included specifically so that **if** a future "search my skills" feature is confirmed, Postgres JSONB containment/full-text search (`@>`, `to_tsvector`) can be used without a schema migration — this is a low-cost forward-compatibility index, not a built feature.

---

# 19. Soft Delete Strategy

**Decision: No soft-delete pattern is used for user data.** Account deletion (FR-ACCT-002) performs a genuine hard delete, cascading via `ON DELETE CASCADE` from `users` through every user-scoped table (ingestions, profile, claims, outputs, conversations, messages). This is a direct, deliberate consequence of BR-G5/BR-G6 and SRS SEC-019 (PII minimization/full purge on request) — a soft-delete flag would leave exactly the PII the product commits to purging still sitting in the database, which would contradict the product's own stated privacy posture.

**The one exception:** `users.deleted_at` exists not as a soft-delete flag but as a **brief in-flight marker** set at the *start* of the deletion transaction (before the cascading hard delete completes), specifically to give the application a way to immediately reject any concurrent request from a session mid-deletion (Section 24, Concurrency Considerations) — the row itself is deleted moments later, so this is not a queryable "soft-deleted users" state in any lasting sense.

**`audit_log_entries.user_id` is `ON DELETE SET NULL`, not CASCADE** — this is the one intentional exception to full-cascade deletion, because the audit record's entire purpose is to prove a deletion *happened*; cascading it away would defeat that purpose. The audit row retains the deletion `metadata` (e.g., a hashed/truncated reference, not raw PII) after the user row itself is gone.

---

# 20. Normalization / Denormalization Decisions

1. **`profile_claims` as one polymorphic table, not five (`skills`, `experiences`, `educations`, `certifications`, `projects`).** *Reasoning:* UCIE's cross-validation and confidence-scoring logic (FR-UCIE-001/002) operates identically regardless of claim category — "does this claim appear in multiple sources, and does it conflict with another claim." Five separate tables would mean duplicating that logic five times (five near-identical confidence/corroboration/conflict columns) for no query-pattern benefit, since no part of the product ever queries "all skills across all users" or similar category-specific aggregate — every real access pattern is "all claims for this profile" (optionally filtered by type via the composite index). This is a normalization decision in favor of *fewer, more general tables*, justified by the actual access pattern rather than by how a human might naturally categorize the data.

2. **`corroborating_sources` as a JSONB array on `profile_claims`, not a join table.** *Reasoning:* A proper relational join table would need a polymorphic foreign key (a claim's corroborating source could be a row in any of 4 different ingestion tables), which PostgreSQL cannot express as a real FK constraint without either a shared parent table (unwarranted complexity) or an unenforced "soft" reference. Since corroboration data is written once (at UCIE processing time) and read as a whole array (never queried as "find all claims corroborated by source X" in any confirmed use case), a JSONB array is both simpler and avoids a fake, unenforceable FK — an explicit denormalization trade accepted because the join table's only theoretical benefit (referential integrity on the source reference) doesn't apply cleanly to a polymorphic relationship anyway.

3. **`unified_career_profiles.source_count` denormalized from the 4 ingestion tables.** *Reasoning:* Explicitly called out in Section 14 — this avoids a 4-table join on the single highest-traffic page (Dashboard). Kept in sync by the same UCIE process that increments `version`, so it never drifts independently of the profile it summarizes.

4. **`resume_ingestions.skills_detected_count` denormalized from `structured_data`.** *Reasoning:* Small, single-purpose optimization avoiding a JSONB array-length computation on every Profile Input page render; low risk of drift since it's written once, at parse time, alongside `structured_data` itself in the same transaction.

5. **Generated Outputs stored as opaque `jsonb`, not normalized into per-module structured columns.** *Reasoning:* Each module's output schema differs entirely (Salary's range object vs. Skill Gap's ranked array vs. Roadmap's sequence) — normalizing each into its own table would mean 10 near-empty single-purpose tables with no shared query pattern benefit, since every real query already knows which `module_type` it wants and reads the whole JSONB blob for rendering. This mirrors decision #1's reasoning: normalize by actual access pattern (one row per module-state), not by pre-emptively modeling every module's internal shape in SQL columns.

---

# 21. Audit Fields

Every table includes `created_at` (Section 4–13). Tables representing mutable, re-processable state (`*_ingestions`, `unified_career_profiles`) additionally include `processed_at`/`updated_at`. A dedicated `audit_log_entries` table (Section 4–13) exists specifically for the one confirmed high-severity event requiring a durable record independent of the row it describes (account deletion) — broader audit logging (login events, etc.) is left as **[REQUIRES CLARIFICATION]** per SRS Section 18, not built out speculatively.

---

# 22. Created/Updated Timestamps

Standard pattern: `created_at timestamptz NOT NULL DEFAULT now()` on every table. `updated_at`/`processed_at` columns are set explicitly by application code at the moment of the relevant state transition (not via a generic trigger-on-every-update), since the tables that need an "updated" concept (`unified_career_profiles`, `*_ingestions`) update at specific, well-defined lifecycle points rather than on arbitrary column edits — a blanket "update `updated_at` on any row change" trigger would be unnecessary generality for tables that don't have arbitrary free-form editing.

---

# 23. Data Validation

Database-level validation (defense-in-depth alongside the application-level Zod validation specified in TDD Section 6):
- `CHECK (confidence_score BETWEEN 0 AND 1)` on `profile_claims`.
- Enum types (Section 12) enforce valid `status`/`module_type`/`claim_type`/`role` values at the database level — an invalid string can never be written, regardless of application-layer bugs.
- `NOT NULL` constraints on every field the SRS/User Stories mark as required (Section 4–13 tables).
- UNIQUE constraints enforcing the "one active record per source per user" business rule (`resume_ingestions.user_id`, `github_ingestions.user_id`, etc.) directly at the schema level, not just in application logic.

---

# 24. Transaction Requirements & Concurrency Considerations

**Transactional boundaries:**
1. **Resume parse completion:** writing `structured_data`, `skills_detected_count`, and `status = 'processed'` to `resume_ingestions` must happen in one transaction — a partial write (data present but status still `'pending'`) would leave the ingestion pipeline unable to determine whether processing actually finished.
2. **UCIE processing:** incrementing `unified_career_profiles.version`, updating `source_count`, and writing/updating the affected `profile_claims` rows must happen in one transaction — per BR-G1/FR-UCIE-001, no downstream module should ever observe a profile mid-update (e.g., a new `version` number with stale claims still attached, or vice versa).
3. **Account deletion:** setting `users.deleted_at`, then cascading deletes across all user-scoped tables, then finally deleting the `users` row itself, should be wrapped in a single transaction where possible — however, since this also requires a **cross-system** Clerk account deletion (not a database operation at all), true atomicity across both systems isn't achievable via a Postgres transaction alone. **This directly surfaces the SRS's flagged, unresolved partial-failure gap (FR-ACCT-002):** the recommended pattern is (a) begin the Postgres transaction, delete all Supabase-side data, commit, (b) then call Clerk's deletion API, (c) if step (b) fails, the `audit_log_entries` row records `'account_deletion_failed'` with metadata noting "Supabase data purged, Clerk account deletion failed" so an operator can manually complete the Clerk-side deletion — this is an explicit, documented compensating-action pattern rather than a silent gap, though it is still a manual-recovery path, not a fully automated saga.

**Concurrency considerations:**
- **Concurrent source submissions** (e.g., a user submits GitHub and Portfolio links back-to-back): each ingestion table's UNIQUE `user_id` constraint means a resubmission is an `UPDATE`, not an `INSERT` — use `INSERT ... ON CONFLICT (user_id) DO UPDATE` to avoid a race between "check if a row exists" and "insert/update it" (classic check-then-act race, avoided by relying on Postgres's own upsert atomicity rather than application-level pre-checking).
- **Concurrent UCIE triggers:** if two ingestions complete near-simultaneously (e.g., GitHub and Portfolio both finish processing within the same second), both could trigger a UCIE run against the same profile. Use `SELECT ... FOR UPDATE` on the `unified_career_profiles` row at the start of UCIE processing to serialize concurrent runs against the same profile, preventing a lost-update race on `version`/`source_count`.
- **Mid-deletion access:** the brief `deleted_at` marker (Section 19) is checked by application-level middleware to reject any in-flight request from a user whose deletion has begun, closing the small window between marking deletion-in-progress and the cascade actually completing.

---

# 26. Data Retention

- **Resume raw files:** zero retention — deleted immediately post-parse (BR-G5), enforced by the schema having no column to store them in.
- **GitHub/Portfolio/LinkedIn raw content:** zero retention — only structured signals are ever written (BR-G6); no `raw_html`/`raw_response` column exists on any ingestion table.
- **Market data raw content (`market_data_corpus_documents.raw_content`):** retained (not user PII — this is the RAG knowledge base, not personal data), to allow re-chunking if the chunking strategy changes without re-fetching from the source.
- **User data overall:** retained indefinitely while the account exists; fully purged on deletion (Section 19/24). **[REQUIRES CLARIFICATION]** — no formal maximum retention period (e.g., auto-delete after N years of inactivity) is specified in any source document; not implemented here pending that decision.
- **Audit log entries:** retained beyond the associated user's deletion (Section 19's `SET NULL` exception) — **[REQUIRES CLARIFICATION]** exact long-term retention/expiry period for audit logs themselves is not specified.

---

# 27. Backup Strategy

Per TDD Section 28: relies on Supabase's platform-level backup capability for whichever tier is provisioned. From a schema-design perspective, the design deliberately avoids anything that would complicate a standard point-in-time-recovery restore (no unusual extensions beyond `pgvector`, no exotic partitioning at this scale) — a standard `pg_dump`/Supabase-managed backup captures the entire schema faithfully with no special-case restore logic needed.

---

# 28. Migration Strategy

**Tooling:** Supabase CLI migrations (`supabase migration new <name>`), version-controlled SQL files in the repository (per TDD Section "Repository Structure," a `supabase/migrations/` directory should be added).
**Approach:** Additive-first — new columns/tables are added as nullable or with safe defaults, never breaking existing rows; enum values are only ever appended, never removed/renamed, to avoid breaking `jsonb`/enum data written by already-deployed application code during a rolling deploy.
**Sequencing for this initial schema:** a single baseline migration creates all tables/enums/indexes below in dependency order (enums → `users` → ingestion tables → `unified_career_profiles` → `profile_claims`/`generated_outputs` → mentor tables → market data tables → `audit_log_entries`), since this is a greenfield schema with no prior data to migrate around.

---

# 29. Seed Data Strategy

**Development/staging seed data:** a small fixture set — 2–3 fake `users` rows, one with a fully-populated profile (all 4 sources, multiple claims, cached outputs for every module) and one with a partial/empty profile — to exercise both the populated and empty/locked UI states (per UI/UX Spec's Empty States component) during local development without needing to run the real ingestion pipeline every time.
**Market data corpus seeding:** **blocked** pending the unresolved external market-data source decision (SRS FR-RAG-001) — no seed strategy can be finalized until that source is confirmed; a placeholder migration/seed script structure is noted here so it can be filled in once resolved, but no fabricated market data should be seeded in the interim, since fabricated salary/job data could be mistaken for real signal during development testing.
**Production:** no seed data — production starts empty, per standard practice.

---

# 30. Security Considerations

- **Row Level Security (RLS)** enabled on every user-scoped table (`users`, all `*_ingestions`, `unified_career_profiles`, `profile_claims`, `generated_outputs`, `mentor_conversations`, `mentor_messages`), policy: `user_id = (SELECT id FROM users WHERE clerk_user_id = auth.jwt() ->> 'sub')` (or the equivalent mapping used by the actual Clerk-Supabase JWT integration pattern chosen at build time) — this is the database-level enforcement of SRS SEC-003 (per-user data isolation), independent of and in addition to application-level scoping.
- **`market_data_corpus_documents` and `market_data_embeddings` are NOT user-scoped** (they're shared reference data) — RLS on these tables should allow read access to all authenticated users but restrict writes to a service-role-only ingestion process, since individual users must never be able to write directly into the RAG knowledge base.
- **`audit_log_entries`** should have RLS that prevents any user from reading their own audit entries via the standard client (audit logs are an operational/security artifact, not a user-facing feature) — access restricted to service-role queries only.
- **No sensitive data in plaintext columns beyond what's already necessary:** `email` on `users` is the only column resembling directly-identifying PII stored outside the JSONB `structured_data`/`claim_value` fields (which themselves contain resume/profile content — inherently PII, and already covered by BR-G5/BR-G6's minimization rules and this document's RLS enforcement).
- **`vector` columns are not directly PII-sensitive** (they represent market data, not user data) but should still sit behind the same connection-level access controls as the rest of the database — no separate/looser access path for the vector table.

---

# PART B — MIGRATION-READY SQL

> This SQL represents the finalized baseline schema per the design above. It assumes the `pgvector` extension is already enabled on the Supabase project (`create extension if not exists vector;` — typically enabled via the Supabase dashboard rather than a migration, but included here for completeness).

```sql
-- ============================================================
-- Extensions
-- ============================================================
create extension if not exists "pgcrypto";   -- for gen_random_uuid()
create extension if not exists vector;        -- pgvector

-- ============================================================
-- Enums
-- ============================================================
create type ingestion_status as enum (
  'pending', 'validating', 'processing', 'processed', 'failed', 'blocked'
);

create type claim_type as enum (
  'skill', 'experience', 'education', 'certification', 'project'
);

create type module_type as enum (
  'salary', 'skill_gap', 'roadmap', 'opportunity',
  'resume_optimization', 'github_optimization',
  'portfolio_optimization', 'linkedin_optimization',
  'course_recommendations', 'certification_recommendations'
);

create type generation_status as enum ('generating', 'ready', 'failed');

create type message_role as enum ('user', 'assistant');

create type market_data_source_type as enum (
  'job', 'salary', 'skill_trend', 'course', 'certification', 'industry'
);

create type audit_event_type as enum (
  'account_deletion_requested', 'account_deletion_completed', 'account_deletion_failed'
);

-- ============================================================
-- users
-- ============================================================
create table users (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null unique,
  email text not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz null
);

create index idx_users_email on users (email);

-- ============================================================
-- resume_ingestions
-- ============================================================
create table resume_ingestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  status ingestion_status not null default 'pending',
  structured_data jsonb null,
  skills_detected_count int null,
  error_message text null,
  retry_count int not null default 0,
  submitted_at timestamptz not null default now(),
  processed_at timestamptz null
);

create index idx_resume_ingestions_status on resume_ingestions (status);

-- ============================================================
-- github_ingestions
-- ============================================================
create table github_ingestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  profile_url text not null,
  status ingestion_status not null default 'pending',
  repo_signals jsonb null,
  aggregate_signal jsonb null,
  public_repo_count int null,
  error_message text null,
  submitted_at timestamptz not null default now(),
  processed_at timestamptz null
);

create index idx_github_ingestions_status on github_ingestions (status);

-- ============================================================
-- portfolio_ingestions
-- ============================================================
create table portfolio_ingestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  portfolio_url text not null,
  status ingestion_status not null default 'pending',
  signals jsonb null,
  error_message text null,
  submitted_at timestamptz not null default now(),
  processed_at timestamptz null
);

create index idx_portfolio_ingestions_status on portfolio_ingestions (status);

-- ============================================================
-- linkedin_ingestions (schema placeholder — feature blocked, FR-INGEST-004)
-- ============================================================
create table linkedin_ingestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  profile_url text not null,
  status ingestion_status not null default 'blocked',
  signals jsonb null,
  submitted_at timestamptz not null default now(),
  processed_at timestamptz null
);

-- ============================================================
-- unified_career_profiles
-- ============================================================
create table unified_career_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references users(id) on delete cascade,
  version int not null default 1,
  source_count int not null default 0,
  updated_at timestamptz not null default now()
);

-- ============================================================
-- profile_claims
-- ============================================================
create table profile_claims (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references unified_career_profiles(id) on delete cascade,
  claim_type claim_type not null,
  claim_value jsonb not null,
  confidence_score numeric(3,2) not null default 0.50
    check (confidence_score between 0 and 1),
  corroborating_sources jsonb not null default '[]'::jsonb,
  is_conflicting boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_profile_claims_profile_type on profile_claims (profile_id, claim_type);
create index idx_profile_claims_value_gin on profile_claims using gin (claim_value);

-- ============================================================
-- generated_outputs
-- ============================================================
create table generated_outputs (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references unified_career_profiles(id) on delete cascade,
  module_type module_type not null,
  profile_version int not null,
  output_data jsonb not null,
  generation_status generation_status not null default 'ready',
  error_message text null,
  generated_at timestamptz not null default now(),
  unique (profile_id, module_type, profile_version)
);

-- ============================================================
-- mentor_conversations / mentor_messages
-- ============================================================
create table mentor_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create index idx_mentor_conversations_user on mentor_conversations (user_id);

create table mentor_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references mentor_conversations(id) on delete cascade,
  role message_role not null,
  content text not null,
  created_at timestamptz not null default now()
);

create index idx_mentor_messages_conversation_created
  on mentor_messages (conversation_id, created_at);

-- ============================================================
-- market_data_corpus_documents / market_data_embeddings
-- ============================================================
create table market_data_corpus_documents (
  id uuid primary key default gen_random_uuid(),
  source_type market_data_source_type not null,
  source_ref text null,
  raw_content text null,
  ingested_at timestamptz not null default now()
);

create index idx_market_data_documents_source_type
  on market_data_corpus_documents (source_type);

create table market_data_embeddings (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references market_data_corpus_documents(id) on delete cascade,
  chunk_text text not null,
  embedding vector(768) not null,  -- ASSUMPTION: verify against chosen Gemini embeddings model dimension
  chunk_index int not null default 0
);

create index idx_market_data_embeddings_document on market_data_embeddings (document_id);

-- HNSW index for cosine-distance similarity search (recommended over IVFFlat — see Section 15)
create index idx_market_data_embeddings_hnsw
  on market_data_embeddings
  using hnsw (embedding vector_cosine_ops);

-- ============================================================
-- audit_log_entries
-- ============================================================
create table audit_log_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid null references users(id) on delete set null,
  event_type audit_event_type not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index idx_audit_log_user on audit_log_entries (user_id);
create index idx_audit_log_event_type on audit_log_entries (event_type);

-- ============================================================
-- Row Level Security (representative policies — finalize exact
-- auth.jwt() claim mapping against the actual Clerk-Supabase
-- integration pattern chosen at build time)
-- ============================================================
alter table users enable row level security;
alter table resume_ingestions enable row level security;
alter table github_ingestions enable row level security;
alter table portfolio_ingestions enable row level security;
alter table linkedin_ingestions enable row level security;
alter table unified_career_profiles enable row level security;
alter table profile_claims enable row level security;
alter table generated_outputs enable row level security;
alter table mentor_conversations enable row level security;
alter table mentor_messages enable row level security;
alter table market_data_corpus_documents enable row level security;
alter table market_data_embeddings enable row level security;
alter table audit_log_entries enable row level security;

-- Example self-access policy pattern (users table); repeat the
-- equivalent user_id-scoped policy per table, joining through
-- unified_career_profiles/mentor_conversations where the table
-- itself lacks a direct user_id column (profile_claims, generated_outputs,
-- mentor_messages, market_data_embeddings).
create policy "users_select_own"
  on users for select
  using (clerk_user_id = auth.jwt() ->> 'sub');

-- Market data: readable by all authenticated users, writable only by service role
create policy "market_data_documents_read_all"
  on market_data_corpus_documents for select
  using (auth.role() = 'authenticated');

create policy "market_data_embeddings_read_all"
  on market_data_embeddings for select
  using (auth.role() = 'authenticated');

-- audit_log_entries: service-role access only (no user-facing select policy created)
```

---

# PART C — RISK & QUALITY SUMMARY

## N+1 Query Risks Identified
- Dashboard rendering 10 module-summary cards by querying `generated_outputs` once per card — **mitigated** by batching into a single `WHERE profile_id = $1 AND module_type = ANY($2)` query (Section 15).
- Fetching a profile's claims by type across multiple UI sections (e.g., Skill Gap and Resume Optimization both wanting `claim_type = 'skill'`) — mitigated by fetching all claims for the profile once per request lifecycle (per TDD Section 3's RSC-first architecture) and filtering in-memory, rather than issuing a fresh query per module.

## Missing Indexes Considered and Deliberately Not Added
- No index on `profile_claims.confidence_score` — no confirmed query filters or sorts by confidence range alone; adding one now would be speculative.
- No full-text index on `mentor_messages.content` — no search-within-conversation requirement is confirmed (ties to Section 18).

## Data Duplication (Intentional, per Section 20)
- `unified_career_profiles.source_count`, `resume_ingestions.skills_detected_count`, `github_ingestions.public_repo_count` — all deliberate, narrow denormalizations justified above, each written once at a well-defined point and never a source of drift risk.

## Potential Scalability Issues
- **`market_data_embeddings` growth** is the one table whose size is entirely unknown (blocked corpus-source dependency) — the HNSW index handles moderate growth well, but if the corpus reaches millions of chunks, a dedicated vector database (rejected in TDD Section 5 at current scale) should be reconsidered.
- **`profile_claims` and `generated_outputs` growth is bounded per-user** (a handful of claims and at most 10 module rows per profile-version) — even at 5,000 total users, this remains a small table by any standard, posing no realistic scalability concern at MVP.

---

*End of document. This Database Design Document should be kept in sync with SkillMint_PRD.md, SkillMint_User_Stories.md, SkillMint_SRS.md, and SkillMint_TDD.md. The three most consequential open dependencies carried into this schema — the market-data corpus source, the LinkedIn access method, and the UCIE confidence-scoring formula — are all schema-ready (tables/columns exist) but functionally blocked until their respective product/technical decisions are resolved upstream.*
