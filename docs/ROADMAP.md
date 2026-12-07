# Engineering & Platform Roadmap

> This roadmap covers repository engineering, build pipelines, security maintenance, reader interactivity, and corpus verification tooling across future releases. For the learner preparation curriculum, checkpoints, and topic sequence, use the [Senior Engineer Roadmap](../ROADMAP.md).

---

## Relationship to the Verification Harness

Every Markdown file and static asset in this repository is governed by the 34-gate suite in [Verification Gates](verification-gates.md) (`scripts/verify.sh`), edge delivery on Cloudflare Pages documented in [Deployment](deployment.md), and the generated JSON index specified in [Corpus API Contract](api-contract.md). Future milestones expand reader capabilities and curriculum coverage without weakening hash-pinned review ledgers or link integrity.

| Horizon | Focus Area | Primary Surfaces |
| --------- | ------------------------------------ | ----------------------------------------------------- |
| Phase 1 | Security & dependency hygiene | `Gemfile.lock`, `.github/workflows/`, edge functions |
| Phase 2 | Corpus freshness & canonical drills | `scripts/check_freshness.py`, workflow audits |
| Phase 3 | Reader UX, study state & API sync | `assets/`, `api/index.json`, `functions/` |
| Phase 4 | Senior depth & automated UI gates | System design tracks, browser test suites |

---

## Phase 1 — Security, Dependency Hygiene & Publish Confidence

**Goal:** Eliminate outstanding security advisories across the Jekyll/Ruby build chain and Cloudflare Pages edge runtime while keeping all automated CI gates deterministic.

### Deliverables

1. **Dependabot Advisory Remediation**
   - Triage and resolve the 24 open Dependabot security alerts across `Gemfile.lock` (Ruby `3.4.11` and Jekyll plugin dependencies), edge function test tooling, and workflow GitHub Actions pins.
   - Verify bundle locks cleanly under `.github/workflows/site-build.yml` (`JEKYLL_ENV=production`) with zero Liquid syntax warnings.
2. **Edge Gate & Production Smoke Parity**
   - Keep `.github/workflows/study-access.yml`, `.github/workflows/study-live.yml`, and `functions/_middleware.test.mjs` aligned with Cloudflare Pages (`wrangler.toml`) so Supabase OAuth cookie renewal and private-lane exclusion remain fail-closed.
3. **34-Gate Verification Stability**
   - Maintain clean passes across `.github/workflows/code-whitespace.yml` and `scripts/verify.sh` on every branch push and pull request.

---

## Phase 2 — Corpus Freshness, Link Integrity & Executable Examples

**Goal:** Ensure framework, language, and platform chapters remain current against Node.js LTS, modern TypeScript/React, and cloud deployment standards without silent bit-rot.

### Deliverables

1. **Automated Freshness & EOL Audits (`scripts/check_freshness.py`)**
   - Expand EOL version guards for Node.js runtimes, Next.js App Router APIs, Docker/Compose schemas, and deprecated GitHub Actions runners so outdated syntax cannot re-enter chapters.
2. **Scheduled Link-Rot & Drift Drills**
   - Continuously tune `.github/workflows/link-rot-audit.yml` (`scripts/link_baseline.py`) and `.github/workflows/drift-drill.yml` (`scripts/drift_drill.py`) to detect broken upstream documentation citations and structural drift early.
3. **Executable Example Pack Expansion (`scripts/test_curriculum_examples.py`)**
   - Broaden pinned Node 24 and TypeScript verification fixtures so critical backend, auth, concurrency, and architecture patterns compile and execute cleanly on CI runners.

---

## Phase 3 — Reader UX, Study Persistence & Downstream API Sync

**Goal:** Improve navigation speed, accessibility, audio playback, and clean machine-readable synchronization with companion study consumers.

### Deliverables

1. **Static Reader & Study-State Polish (`assets/`)**
   - Harden cross-page resume state (`assets/study-resume.js`, `assets/study-state.js`), search responsiveness (`assets/search-ui.js`), read-aloud highlighting (`assets/read-aloud.js`), and roadmap return context (`assets/roadmap-return.js`).
   - Protect against regression with offline Node/browser harnesses (`assets/study-state.test.cjs`, `assets/study-ui.test.cjs`, `assets/read-aloud.test.cjs`).
2. **Deterministic Corpus API & Consumer Contracts ([API Contract](api-contract.md))**
   - Maintain byte-deterministic `api/index.json` and `search.html` generation (`scripts/gen_master_index.py --check`) and clean downstream sync workflows documented in [Planner Site Sync](planner-site-sync.md).
3. **Public/Private Boundary Enforcement**
   - Sustain zero leakage of personal workspace files via `scripts/check_private_refs.py` and Jekyll `_config.yml` exclusion rules (`site-build.yml`).

---

## Phase 4 — Curriculum Depth, Interview Drills & Continuous Review Coverage

**Goal:** Deepen senior architectural mastery while keeping every tracked chapter backed by exact-hash human/agent six-axis editorial verification.

### Deliverables

1. **Architectural Case Studies & Modern AI Engineering**
   - Expand `30-architecture/` system-design failure-mode walkthroughs and backend reliability/AI engineering depth without introducing topic duplication (`scripts/check_duplication.py --strict`, `scripts/check_topic_twins.py`).
2. **Rendered Browser Regression Coverage**
   - Extend headless Chromium verification across rendered reader headings, interactive study drawers, and mobile viewport layouts (`scripts/test_reading_pages_browser.cjs`, `scripts/test_reading_ui_browser.cjs`, `scripts/test_read_aloud_browser.cjs`).
3. **100% Hash-Pinned Quality Stewardship**
   - Keep `docs/2026-10-25-fullstack-review-records.json` and `docs/review-ledger.json` aligned on every chapter or documentation update, enforcing exact word counts, measured page weights, and zero boilerplate drift.
