{% raw %}
# Contributing Guide

> **Formatting conventions and best practices** for the Senior Full Stack Interview Bible.

---

## Table of Contents

- [Getting Started](#getting-started)
- [Directory Structure](#directory-structure)
- [File Naming](#file-naming)
- [File Metadata](#file-metadata-html-comment--shieldsio-badges)
- [Badges](#badges)
- [Content Structure](#content-structure)
- [INDEX.md Format](#indexmd-format)
- [Code Blocks](#code-blocks)
- [File Endings & Whitespace](#file-endings--whitespace)
- [Cross-References & Navigation](#cross-references--navigation)
- [Special File Types](#special-file-types)
- [Verification Checklist](#verification-checklist)

---

## Getting Started

This repository documents senior full-stack engineering interview topics across 7 study stacks (10-70), a strategy folder (00), two terminal interview lanes (80, 81), and project deep-dives (`projects/docita`, `projects/maq`). All content is written in **GitHub Flavored Markdown** (`.md`).

Before contributing, review the existing files in the relevant section to understand the established conventions before creating or modifying content.

Chapter rewrites follow the [readability standard](docs/readability-standard.md): hook opening, one-paragraph Definition, short First Principles, numbered mechanism subsections, dense Summary.

---

## Directory Structure

```
.
├── README.md # Project overview
├── INDEX.md # Central navigation hub (pick your lane)
├── contributing.md # This file
│
├── 00-strategy/ # Interview preparation for both lanes
│ ├── INDEX.md
│ ├── 00.01-communication.md
│ ├── 00.02-resume-tips.md
│ ├── 00.03-star-method.md
│ ├── 00.04-hr-questions.md
│ └── 00.05-find-startup-roles.md
│
├── 10-frontend/ # Browser and computing basics through frontend development
│ ├── 10.0-foundations/
│ ├── 10.1-javascript/
│ ├── 10.2-typescript/
│ ├── 10.3-react/
│ ├── 10.4-next.js/
│ ├── 10.5-form-handling/
│ ├── 10.6-animation/
│ ├── 10.7-html-css/
│ └── 10.8-mobile/
│
├── 20-backend/ # Backend (Node → NestJS → REST → DB → Security → Distributed → AI → Java)
│ ├── 20.1-node.js/
│ ├── 20.2-nestjs/
│ ├── 20.3-rest-apis/
│ ├── 20.4-database/
│ ├── 20.5-security/
│ ├── 20.6-microservices/
│ ├── 20.7-graphql/
│ ├── 20.8-caching/
│ ├── 20.9-message-brokers/
│ ├── 20.12-ai-engineering/
│ └── 20.13-java/
│
├── 30-architecture/ # Architecture (design patterns + system design + infra patterns)
│ ├── 30.1-design-patterns/
│ ├── 30.2-system-design/
│ └── 30.3-infra-patterns/
│
├── 40-platform/ # DevOps / Platform
│ ├── 40.1-docker/
│ ├── 40.2-kubernetes/
│ ├── 40.3-ci-cd/
│ ├── 40.4-observability/
│ ├── 40.5-build-tools/
│ ├── 40.6-git-advanced/
│ ├── 40.7-serverless-edge/
│ ├── 40.8-monorepo/
│ ├── 40.9-twelve-factor/
│ ├── 40.10-cdn/
│ ├── 40.11-reverse-proxy/
│ └── 40.12-iac/
│
├── 50-quality/ # Quality (testing, a11y, performance, production engineering)
│ ├── 50.1-testing/
│ ├── 50.2-accessibility/
│ ├── 50.3-performance-monitoring/
│ └── 50.4-production-engineering/
│
├── 60-realtime/ # Real-time (WebSockets)
│ └── 60.1-websockets/
│
├── 70-interview-toolkit/ # Interview toolkit (behavioral, coding patterns, cheatsheets)
│ ├── 70.1-behavioral/
│ ├── 70.2-coding-patterns/
│ └── 70.3-cheatsheets/
│
├── projects/ # Project deep-dives
│ ├── docita/ # implementation cases, retrospective and claim walkthrough
│ └── maq/ # experience boundaries and reconstruction exercises
│
├── 80-lanes-abroad-full-stack/ # Abroad Full-Stack lane (EU/remote) — INDEX.md + numbered 80.x files
│
└── 81-lanes-indian-sde-faang/ # Indian SDE / FAANG lane (DSA-heavy) — INDEX.md + numbered 81.x files
```

> Repo scale (tool-maintained): **1010 `.md` files / 167K lines** across the stacks, lanes, and projects above — run `python3 scripts/check_counts.py` to verify the claim stays true.

- **The 7 study stacks** (`10-`, `20-`, `30-`, `40-`, `50-`, `60-`, `70-`) hold the technical material both interview lanes pull from.
- Start the [engineering path](ROADMAP.md#learn-full-stack-engineering) in **10.0-foundations**. Both interview lanes begin in **00-strategy**. The **80-** and **81-** plans point into the shared stacks. Keep the learning material in those stacks and the project walkthroughs in **projects/**.
- Stack directories are numbered `00-` through `81-` to make it easy to slot new sections in.
- Each section has an `INDEX.md` file
- Large stacks are grouped into category subfolders (`01-`, `02-`, ... study order) with a per-category `INDEX.md`; small stacks stay flat
- Content files carry hierarchical IDs (`<stack>.<cat>.<seq>-slug.md`) or flat IDs (`<stack>.<seq>-slug.md`), always contiguous

---

## File Naming

| File Type | Pattern | Example |
| --------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Stack folder | `NN.N-slug/` | `10.1-javascript/` |
| Category folder (stacks >= ~8 chapters) | `NN-slug/` (2-digit study order) | `20.5-security/01-auth/` |
| Category INDEX | `INDEX.md` inside category folder | `20-backend/20.5-security/01-auth/INDEX.md` |
| Content file in a category | `<stack>.<cat>.<seq>-slug.md`, seq contiguous from 01 | `20-backend/20.5-security/01-auth/20.5.1.04-sessions-cookies.md` (`cat` = folder number without leading zero) |
| Content file in a flat stack | `<stack>.<seq>-slug.md`, seq contiguous from 01 | `40-platform/40.1-docker/40.1.06-production-patterns.md` |
| Interview questions file | same rule, always LAST sequence number | `40-platform/40.1-docker/40.1.10-interview-questions.md` |

- Use **kebab-case** for slugs and directory names
- Numeric IDs are unique repo-wide and sort correctly lexicographically; sequences are contiguous (no gaps)
- Verify with: `python3 scripts/check_structure.py`
- Verify ASCII diagrams and tables are aligned with: `python3 scripts/check_alignment.py` (exits 1 on drift; auto-fix with `python3 scripts/check_alignment.py --fix`)
- Verify links with: `python3 scripts/check_links.py` (fence-aware broken-link scan — skips code fences, external URLs, and anchor-only links)

---

## File Metadata (HTML comment + shields.io badges)

Teaching-template content files **must** begin with metadata in two forms. Navigation, operational docs, and historical records retain their own genres:

1. **HTML comment** (preserved for tooling, hidden in markdown renderers)
2. **shields.io badges** (visual metadata that renders as colored pills)

```markdown
<!-- section: JavaScript | category: Core | tags: concept -->
[![Section](https://img.shields.io/badge/section-JavaScript-blue)](#)
[![Category](https://img.shields.io/badge/category-Core-blue)](#)
[![Tags](https://img.shields.io/badge/tags-concept-lightgrey)](#)
[![Read time](https://img.shields.io/badge/read--time-28_min-informational)](#)

# File Title
```

### Rules

- **Required fields**: `section`, `category`, `tags`
- **4th badge — Read time**: every content file also carries a
  `[![Read time](https://img.shields.io/badge/read--time-N_min-informational)](#)`
  badge directly under Tags. It is **tool-maintained, never hand-edited**:
  `python3 scripts/read_time.py --write` refreshes it (and the INDEX
  Study-time lines) from the computed estimate; `--check` (gate 13) fails on
  any drift. Insert it after Tags when authoring a new file — the next
  `--write` snaps the number.
- `tags` is a comma-separated list: `concept, lld, principles, theory`
- Metadata line goes BEFORE the title (H1)
- INDEX.md and README.md files do **not** have the HTML comment, but they have badges
- Badges are clickable — in content files they link to `#`; in INDEX files the Files badge links to the central repo-root `INDEX.md` and Category and Status link to `#`
- Files whose body contains Liquid or Jinja template snippets (`{{ }}`, `{% %}`) open with a `{% raw %}` line *above* the HTML comment and close with a matching endraw tag at the end of file, so GitHub Pages renders them literally (65 files use this today)
- **Enforced by gate 6b** (`check_template.py`): the comment must sit at the file top (only `{% raw %}` may precede it), `category` must be one of the 14 canonical values below, and all four badges must appear in the header in canonical order (Section → Category → Tags → Read time)

### Category Values

| Category | Used For | Badge color |
| --------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `Core` | Web and Computing Foundations, JavaScript, TypeScript | blue |
| `Frontend` | React, Next.js, Animation, Form Handling | ff6b35 (orange) |
| `Backend` | Node.js, NestJS | success (green) |
| `API` | REST APIs, GraphQL | ff6b35 (orange) |
| `Data` | Database | 8b5cf6 (purple) |
| `Architecture` | System Design, Microservices, Security, Design Patterns | 800080 (dark purple) |
| `DevOps` | Docker, Kubernetes, CI/CD, Serverless | ff7f00 (devops orange) |
| `Observability` | Observability (logging, monitoring, tracing, Service-Level Indicators (SLIs) and Objectives (SLOs), alerting) | 0ea5e9 (sky) |
| `Tooling` | Build Tools, Git Advanced | 64748b (slate) |
| `Quality` | Testing, Accessibility, Performance Monitoring | 8b5cf6 (purple) |
| `Real-Time` | WebSockets | f59e0b (amber) |
| `Interview` | Behavioral, Interview Strategy, Coding Patterns, Software Development Engineer (SDE) Role, lanes | red |
| `Reference` | Cheat Sheets, Monorepo | lightgrey |
| `Execution` | Personal execution plans (for example, Berlin plan) | ff6b35 (orange) |

> **14 categories** total. `API`, `Data`, `Observability`, and `Tooling` were split out of overloaded categories later (REST and GraphQL, Database, logs, metrics, and traces, plus build and Git) — they are real categories, not sub-values. `Execution` covers personalized plans tied to a specific user. One-off categories (such as `Company`, `Infra`, `Mobile`, `Serverless`, and `Testing`) appear only in 80-lane planning docs; keep them out of new content files.

---

## Badges

All content files and `INDEX.md` files use [shields.io](https://shields.io/) badges for visual metadata.

### Badge URL Format

```
https://img.shields.io/badge/<label>-<value>-<color>
```

URL-encode special characters:
- Spaces → `%20` (preferred over `_` for readability)
- `&` → `%26`

> **Note:** Teaching chapters carry **Section, Category, Tags, and Read time** badges (4) below their HTML-comment metadata; stack and category `INDEX.md` files carry **Files, Category, and Status** badges (3). Topic importance badges add editorial priorities. Jekyll route pages such as `search.md` use YAML frontmatter for routing; chapter metadata stays in the HTML comment.

### INDEX.md Badges (3 per file)

```text
[![Files](https://img.shields.io/badge/files-10-blue)](../INDEX.md)
[![Category](https://img.shields.io/badge/category-DevOps-ff7f00)](#)
[![Status](https://img.shields.io/badge/status-complete-brightgreen)](#)
```

The Files badge links to the **central `INDEX.md`** at the repo root (relative path from the file's folder — for example, `../INDEX.md` from `40-platform/`, `../../INDEX.md` from `40-platform/40.1-docker/`); some category indexes link it to an in-file anchor instead. Category and Status badges link to `#`. Root-level `INDEX.md` and this guide use the same format.

### Standard Badge Colors

Category badge colors follow the **Category Values** table above (one color per category, used on both content and INDEX category badges). The fixed labels use these colors:

| Badge label | Color | Notes |
| ------------------- | --------------------------------------- | ------------------------------------------------------------- |
| `section` (content) | `blue` | Always blue, whatever the section |
| `tags` (content) | `lightgrey` | Always lightgrey |
| `files` (INDEX) | `blue` | Always blue |
| `status` | `brightgreen`, `yellow`, or `lightgrey` | `complete`, `in-progress`, or `planned` (see below) |

### Status Badge Values

- `complete` → `brightgreen`
- `in-progress` → `yellow` (use when applicable)
- `planned` → `lightgrey` (use when applicable)

### Tags Badge Values (URL-encoded)

There is no separate "type" badge — the Tags badge carries the `tags:` values from the HTML comment, kebab-cased and joined with a `·` separator when there is more than one:

| Comment `tags:` | Tags badge URL value |
| ------------------------------- | ------------------------------------------------- |
| `concept` | `concept` |
| `concept, reference` | `concept%20%C2%B7%20reference` |
| `interview-questions, practice` | `interview-questions%20%C2%B7%20practice` |

---

## Content Structure

### Standard Concept Files

A chapter should carry one reader through a useful question: what problem are
they facing, what mechanism explains it, what happens in a concrete case, and
which boundary changes the decision? Begin with a short, specific situation or
surprising result before the definition. Keep the practical and textbook
definitions together, then let the topic determine the remaining headings and
order. The TL;DR opening is retired (2026-10-01); retain any unique fact in the
body rather than adding another overview.

```text
# Title (after metadata and badges)

One short, topic-specific opening: a problem, question or observable result.

## Definition
Explain the concept in plain language and set its boundary.

> **Textbook Definition:** A concise original formal definition of the mechanism and its scope.

## First Principles
Derive the mechanism from a constraint the reader has just encountered; do not repeat the definitions or list benefits.

## [A topic-specific question or relationship]
Build the mechanism from the opening case. Trace one focused example and explain its result.

## [A decision or boundary, when it adds new reasoning]
Compare only alternatives or failure cases that change what an engineer should do.

## Summary
One concise recap of the mechanism and its most important boundary.

---

## See Also
- [Section revision](REVISION.md) — Practice after completing this section.
- Related chapters with a reason to read each.

## References & Learn More
Primary sources supporting technical and version-sensitive claims.
```

### Section Rules

1. **Hook, then define:** a short opening situation may precede the Definition. The practical definition and one formal textbook definition belong together; neither should restate the opening or the final Summary.
2. **Teach once:** assign each mechanism and full implementation one canonical location. Subsequent sections apply, compare, or challenge it; they do not paste it again.
3. **Follow the topic, not a template:** a problem and its mechanism usually belong in the same reading thread. Choose headings that say what the next section explains. Merge "why", "how", examples, and decisions when they are parts of one explanation; omit a heading when it would repeat a nearby section. Do not force every chapter into the same order, number of examples, or mistakes.
4. **Summary last:** one final Summary ends the teaching content. The separator precedes See Also and References.
5. **Revision is a separate file:** each category's `REVISION.md` follows the learning chapters in its `INDEX.md`; flat stacks place the companion at stack level. Chapters link to it under See Also. Interview banks remain distinct interview practice.
6. **Required teaching sections:** Definition (with one textbook definition), First Principles, Summary, See Also, and References for concepts. A code example is required only when executable code is the clearest way to teach that topic. Optional headings appear only when they add a distinct mechanism or decision.
7. **Plain language before formal names:** explain one new idea at a time. Let an example show what happens before adding the formal term. Define a new term or acronym when it first appears. For example, say "the name `count` refers to `1`; that connection is called a binding" before discussing binding state. Put specification fields and engine details beside the behavior they explain. Preserve important conditions, failure cases, and subtopics; shorten or combine repeated explanations rather than removing depth.
8. **No retired sections:** learning chapters contain neither `TL;DR`, Cheat Sheet, nor inline Revision Questions. Preserve unique facts in the relevant body section and authored questions in the companion.

### Design Case Studies (`NN.N-system-design/NN-case-studies/`)

Start with the users, actions, and guarantees the system must support. Derive
capacity and consistency assumptions before choosing APIs, storage, or topology.
Then trace the main request through the design and follow one important
failure to its recovery path. Use headings such as requirements, data model,
architecture, or failure handling when those sections clarify this case; omit
steps that do not change the design. State the assumptions behind estimates
and end with the trade-offs that would change the recommendation. Revision
questions remain in the category companion.

### Tables, diagrams and examples

Choose a table only when readers need to compare the same properties across
options. Choose a diagram when spatial relationships, ownership, or sequence are
hard to follow in prose. A code example should advance the explanation: state
its setup, trace the important steps, explain the result, and name the condition
that would change it. Do not turn "why", "mistakes", or "best practices" into
mandatory tables or sections; place each decision beside the mechanism it
clarifies.

## Revision Questions Format

Retrieval practice lives in **`REVISION.md`**, separate from the learning
chapters. Use one companion per numbered category, or one per flat stack.
The stable companion filename does not change any existing chapter IDs.

````text
# Section — Revision

Read the section first; answer without reopening it, then check the source.

## Chapter Title

Source: [Chapter Title](chapter.md)

**Mechanism**
1. **Q:** Which constraint forces this design choice?
   **A:** A short explanation in fresh words.

**Failure and decisions**
2. **Q:** What changes when the stated assumption fails?
   **A:** The consequence and an appropriate response.

## Summary
Review the source for mechanisms or boundaries you could not explain.

---

## See Also
- [Section reading order](INDEX.md)

## References & Learn More
The linked source chapters contain the supporting technical references.
````

- Preserve existing authored question pairs when moving them; correct inaccurate answers alongside the source chapter.
- Include **at least five question-and-answer pairs per companion**, and at least one source-linked question group for every concept or case-study chapter in that category. Larger sections need enough questions to cover their distinct mechanisms and failure modes.
- Keep answers short and fresh-worded. Do not manufacture drills from heading names or paste the Summary as an answer.
- Use chapter titles and source links to map questions to the reading flow; within a chapter, group by the mechanism or decision being tested.
- Place the companion after learning chapters and before interview practice in the category `INDEX.md`. A chapter's See Also links to the companion.
- Interview banks remain interview drills and do not gain a second revision section.

---

## INDEX.md Format

Every section has an `INDEX.md` file. Format:

```text
# Docker — Index

> **10 files** — Docker fundamentals from images and containers to volumes, networks, Compose, multi-stage builds, runtime internals (namespaces/cgroups), supply chain security (signing/SBOM), rootless & sandboxed runtimes, production patterns, and interview questions.

[![Files](https://img.shields.io/badge/files-10-blue)](../../INDEX.md)
[![Category](https://img.shields.io/badge/category-DevOps-ff7f00)](#)
[![Status](https://img.shields.io/badge/status-complete-brightgreen)](#)

| # | File | Topics | Read time |
| --: | -------------------------- | ----------------------------------------------------- | --------: |
| 01 | [Images & Containers](40.1.01-images-containers.md) | Dockerfile, layers, CMD vs ENTRYPOINT | 25 min |
| 02 | [Volumes & Networks](40.1.02-volumes-networks.md) | Bind mounts, volumes, bridge/host/overlay networks | 25 min |

---

**Cross-references:** [CI/CD](../40.3-ci-cd/INDEX.md) | [Microservices](../../20-backend/20.6-microservices/INDEX.md)

---

## Navigation

[← Previous: Microservices](../../20-backend/20.6-microservices/INDEX.md) · [ Back to Index](../../INDEX.md) · [Next: Kubernetes →](../40.2-kubernetes/INDEX.md)
```

> The Files badge links to the **central INDEX.md** at the repo root (relative path from the file's folder, e.g. `../../INDEX.md`); Category and Status link to `#`. File rows link each chapter by its actual `<stack>.<seq>-slug.md` name.

### INDEX.md Rules

- **Badges**: Always 3 badges: Files (blue, links to the central repo-root INDEX.md), Category (section-specific color), Status (brightgreen)
- **Table**: 4 columns: `#`, `File` (linked), `Topics` (comma-separated keywords), `Read time` (most stack INDEXes include it; category INDEXes may drop it)
- **Cross-references**: Bold `**Cross-references:**` with pipe-separated links to related sections
- **Navigation**: Previous (sibling section), Back to Index, Next (sibling section). Use `·` as separator.
- The first or last section in a series may show `(start of series)` or `(end of series)` instead of a sibling link.

---

## Code Blocks

### Language Tags

All opening code blocks **must** have a language tag. Use the **full, official** tag name:

| Correct | Incorrect |
| ------------ | --------------- |
| `typescript` | `ts` |
| `javascript` | `js` |
| `python` | `py` |
| `bash` | `shell` or `sh` |
| `yaml` | `yml` |
| `graphql` | `gql` |

### Supported Language Tags

| Tag | Usage |
| ------------ | ---------------------------------------------------------------- |
| `typescript` | TypeScript and JavaScript code examples |
| `javascript` | Vanilla JS examples |
| `python` | Python and backend examples |
| `java` | Java examples (Software Development Engineer (SDE) Role section) |
| `sql` | SQL queries and schema |
| `bash` | Shell commands |
| `yaml` | YAML config (Docker, Kubernetes, CI/CD) |
| `json` | JSON payloads and responses |
| `text` | ASCII diagrams, plain text output, terminal output |
| `html` | HTML markup |
| `css` | CSS styles |
| `graphql` | GraphQL queries and schemas |
| `dockerfile` | Dockerfile syntax |
| `go` | Go examples |
| `rust` | Rust examples |
| `ruby` | Ruby examples |
| `scss` | SCSS styles |
| `protobuf` | Protocol Buffer definitions |
| `promql` | Prometheus query language |
| `groovy` | Groovy and Jenkins pipeline scripts |
| `ini` | INI configuration files |
| `markdown` | Markdown formatting examples |
| `tsx` | TypeScript and React JSX (use `typescript` instead) |
| `jsx` | JavaScript and React JSX (use `typescript` instead) |

### ASCII Diagrams

Use `text` code blocks for ASCII art diagrams:

````text
```text
┌───────────────────────────────────────────────────────────────────────────────────────────────────┐
│ COMPONENT NAME                                                                                    │
├───────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                   │
│ ┌─────────────────────────────────────────────────────┐                                           │
│ │ Sub-component                                       │                                           │
│ └─────────────────────────────────────────────────────┘                                           │
│                                                                                                   │
└───────────────────────────────────────────────────────────────────────────────────────────────────┘
```
````

### State Tracking

When doing batch operations on code blocks (e.g., fixing language tags), always use a **state-machine approach** (tracking `in_code_block` state line-by-line) rather than regex. This prevents corrupting closing ` ``` ` markers.

---

## File Endings & Whitespace

- **All files must end with a single newline** — no more, no less
- **No trailing whitespace** on any line
- Check with: `python3 scripts/check_alignment.py` (whitespace inside code blocks is part of the alignment gate) and a quick newline and trailing-whitespace sweep:

```bash
python3 - <<'EOF'
import os
issues = []
for root, dirs, files in os.walk('.'):
    if '.git' in root: continue
    for f in files:
        if not f.endswith('.md'): continue
        fp = os.path.join(root, f)
        with open(fp, 'rb') as fh:
            content = fh.read()
        for i, line in enumerate(content.split(b'\n'), 1):
            if line != line.rstrip(b' \t'):
                issues.append(f'{fp}:{i} trailing whitespace')
        if len(content) > 1 and content[-1:] != b'\n':
            issues.append(f'{fp}: missing final newline')
        elif len(content) > 2 and content[-2:-1] == b'\n' and content[-3:-2] == b'\n':
            issues.append(f'{fp}: double trailing newline')
print('\n'.join(issues) if issues else 'All md files clean')
EOF
```

---

## Cross-References & Navigation

### In Content Files (`## See Also`)

```text
## See Also
- [Coding Patterns](70-interview-toolkit/70.2-coding-patterns/INDEX.md)
- [JavaScript](10-frontend/10.1-javascript/INDEX.md)
- [TypeScript](10-frontend/10.2-typescript/INDEX.md)
```

#### Rules

- **Heading level**: Use `## See Also` (level-2). Some legacy files used `### See Also` (level-3) — convert those to `##` when encountered.
- **Alphabetization**: Keep links **alphabetized** by link text (case-insensitive) where practical. No gate enforces this; reviewers fix order when they touch the list.
- **Placement**: `## See Also` must come **before** `## References` or `## References & Learn More`.
- **Path style**: Always use repo-relative paths from the file's own directory, pointing at the target section's `INDEX.md` (for example, `../../20-backend/20.6-microservices/INDEX.md`).
- **Cross-section links**: Point at the target section's `INDEX.md` (for example, `[Microservices](../../20-backend/20.6-microservices/INDEX.md)`), not a bare directory.
- **Intra-section links**: When linking to another file within the same section, link to the specific file (for example, `[HPA Scaling](../03-scaling/40.2.3.01-hpa-scaling.md)`). This is common — ~32% of all See Also links point to specific files (measured 2026-09-03); most of those are intra-section.

#### Accepted Link Formats

| Variant | Example | Usage |
| ----------------- | ------------------------------------------------------------------- | -------------------------------------- |
| Section INDEX | `- [Microservices](../../20-backend/20.6-microservices/INDEX.md)` | Cross-section links (64% of links) |
| Specific file | `- [HPA Scaling](../03-scaling/40.2.3.01-hpa-scaling.md)` | Intra-section links (32% of links) |
| Section directory | `- [CI/CD](../40.3-ci-cd/INDEX.md)` | Same-section sibling dir (4% of links) |

### In Content Files (`## References & Learn More`)

```text
## References & Learn More

- [Resource Title](https://example.com/)
- [Another Resource](https://example.com/)
```

- **Preferred heading**: `## References & Learn More` (used by ~96% of files, measured 2026-09-03)
- **Accepted variant**: `## References` (~4% of files — acceptable when referencing fewer external resources)
- Links should point to high-quality, authoritative resources
- Official documentation, books, and well-known tutorials are preferred

### In INDEX.md (`**Cross-references:**`)

```text
**Cross-references:** [JavaScript](10-frontend/10.1-javascript/INDEX.md) | [TypeScript](10-frontend/10.2-typescript/INDEX.md) | [Coding Patterns](70-interview-toolkit/70.2-coding-patterns/INDEX.md)
```

- Pipe-separated links
- Bold prefix: `**Cross-references:**`
- Links point to the relevant section INDEX.md or canonical chapter

### In INDEX.md (`## Navigation`)

```text
## Navigation

[← Previous: Microservices](../../20-backend/20.6-microservices/INDEX.md) · [ Back to Index](../../INDEX.md) · [Next: Kubernetes →](../40.2-kubernetes/INDEX.md)
```

- Three links: Previous (left arrow), Home (house icon), Next (right arrow)
- Use `·` as separator
- Study order follows the numbering (`40.1` → `40.2` → ... → `40.12`)
- A stack INDEX links to its sibling stacks; a category INDEX links back to its stack (`../INDEX.md`) and on to the next category

---

## Special File Types

### Interview Questions

These files (e.g., `10-frontend/10.6-animation/10.6.08-interview-questions.md`) follow a different structure:

````text
# Section Interview Questions

[badges]

## N Most Asked [Section] Interview Questions

### Beginner Level (10 Questions)

**Q1: What is a closure?**

A: A closure is...

**Q2: ...**

### Intermediate Level (10 Questions)

### Senior Level (15 Questions)

### FAANG-style (10 Questions)

**Q36: Design X from scratch.**

```typescript
// Implementation
```

### Follow-up Questions (5 Questions)

## Summary

---

## See Also
- ...

## References & Learn More
- ...
````

- Uses `## See Also` and `## References & Learn More` like concept files
- **Bottom section**: `## Summary` is the bottom content section — the bank is already its own drill, so no Cheat Sheet and no Revision Questions (both retired for this genre)
- Questions are grouped by difficulty level with H3 headings

### System Design Case Studies

These files (e.g., `30-architecture/30.2-system-design/02-case-studies/30.2.2.01-url-shortener.md`) follow a case-study structure:

```text
# Title System Design

[badges]

## Requirements
### Functional Requirements
### Non-Functional Requirements

## Capacity Estimation

## API Design

## Database Design
### Schema

## Architecture
### ASCII Architecture Diagram

## Key Components

## Caching Strategy

## Message Queue

## Scaling Strategy

## Failure Handling

## Monitoring

## Trade-offs

## Summary

---

## See Also
- ...

## References & Learn More
- ...
```

- The Requirements section serves as the "Definition" equivalent
- Has `## Summary`, `## See Also`, `## References & Learn More` like other files
- Uses `text` code blocks for architecture diagrams
- Uses `sql`, `yaml`, `python`, `typescript` as appropriate for code

### CheatSheet Files

These files (e.g., `70-interview-toolkit/70.3-cheatsheets/70.3.05-system-design-cheat-sheet.md`) start with:

```text
# Title Cheat Sheet

[badges]

## Quick Reference Table

| Concept | Key Point | Code/Example |
| ------- | --------- | ------------ |
```

- A short scope introduction may precede the table; do not require the full concept-chapter template.
- The quick reference table follows any short scope introduction
- Has `## Top 10 Things to Remember`, `## Common Patterns`, and similar section-specific content
- Has `## Summary`, `## References & Learn More` at the end

### Behavioral Guides

These files (in `70-interview-toolkit/70.1-behavioral/`) start with a `## Table of Contents` rather than `## Definition`:

```text
# Title

[badges]

## Table of Contents

- [Section](#section)
```

- Narrative or storytelling style rather than reference style
- Has `## Summary` and `## References & Learn More` at the end

### Coding Pattern Guides

These files (in `70-interview-toolkit/70.2-coding-patterns/`) describe algorithmic patterns for interview preparation. They have a unique structure optimized for problem-solving:

```text
# Pattern Name

[badges]

## Definition

## When to Use

Identifying criteria for when this pattern applies.

## First Principles

Derive the invariant or state from the problem constraints.

## 1. Trace One Small Input Through the Pattern

Trace a small input before introducing variants. Number your mechanism
sections and name each one with the move it teaches — the generic
`## How It Works` label was retired (gate 28, `check_readability.py`): an
outline entry that reads the same in every chapter tells the reader nothing
about this one.

## Template

Reusable code skeleton whose contract, invariant, and limits are now clear.

## Code Examples (TypeScript)

A focused set of distinct problems, each with:
- Problem statement
- TypeScript implementation
- Example usage with expected output

## Common Mistakes

## Time/Space Complexity

Table format showing complexity for different problem variants:

| Complexity | Variant A | Variant B |
| ---------- | --------- | --------- |
| Time | O(n) | O(n²) |
| Space | O(1) | O(n) |

## Interview Problems

Grouped by practice stage or verified current difficulty, each with a LeetCode number. A stage describes learning order; it is not a platform difficulty claim:

### Practice the core rule

1. **Problem Name** (LeetCode N)

### Combine constraints

### Extend the pattern

## Summary

A concise recap of the invariant and decision.
```

- Uses `## When to Use` instead of `## Why Do We Need It?`
- Has a `## Template` section (unique to Coding Pattern files)
- Uses `## Time/Space Complexity` instead of `## Performance Considerations`
- Uses `## Interview Problems` with practice groups and LeetCode references instead of `## Interview Questions`
- Ends with the standard `## Summary`; retrieval practice lives in the separate section `REVISION.md`

### SDE Role Guides

These files (in `81-lanes-indian-sde-faang/`, for example, `81-lanes-indian-sde-faang/81.01-complete-guide.md`) are comprehensive study guides covering multiple topics per file:

- Give each topic a distinct heading; nest recurring labels such as Implementation under that topic rather than repeating sibling H2 slugs.
- Each topic within a file has its own flow.
- Code blocks use `text` tag for conceptual explanations, code patterns, and ASCII diagrams.
- Code blocks use `java`, `typescript`, `sql`, and similar tags for actual code examples.
- Has `## See Also` and `## References & Learn More` at the end.

---

The [current full-stack review](docs/2026-10-25-fullstack-coverage-review.md) records exact-hash document coverage separately from automated gates. The [explanation-depth review progress](docs/2026-10-08-explanation-depth-progress.md) retains its dated checkpoint.

## Verification Checklist

After making changes, verify the following:

### Required for All New Files

- [ ] Content file opens with the HTML comment `<!-- section: … | category: … | tags: … -->` (no YAML frontmatter)
- [ ] Content file carries 4 badges below the comment: Section (blue), Category (per the Category Values table), Tags (lightgrey), Read time (generated)
- [ ] INDEX.md files have 3 badges: Files (blue, links to central repo-root `INDEX.md`), Category, Status
- [ ] All badge URLs follow shields.io conventions
- [ ] Badge values URL-encoded properly (spaces → `%20`)
- [ ] `## Summary` section present (near end of file)
- [ ] `## See Also` section present with correct relative links
- [ ] `## References & Learn More` section present

### File-Type-Specific Structure

**Standard concept files** (most sections):
- [ ] Concrete opening → practical and textbook Definition → First Principles → topic-specific mechanism and decision sections → one final Summary. Generic middle sections are optional and must add distinct reasoning.
- [ ] `## Definition` is the first concept section after metadata and badges; no `TL;DR`.
- [ ] Preserve the practical explanation and add one concise original `> **Textbook Definition:**` within that section. Do not invent quotations or textbook attributions; cite a primary source when an attributed definition is necessary.
- [ ] Code examples use the appropriate language tag and state inputs, expected behavior, and limitations.
- [ ] The category `REVISION.md` covers every learning chapter with source links and at least 5 fresh question-and-answer pairs overall; the chapter separator follows Summary.

**Coding Pattern files** (`70-interview-toolkit/70.2-coding-patterns/`):
- [ ] Uses `## When to Use` instead of `## Why Do We Need It?`
- [ ] Has `## Template` section with code skeleton
- [ ] Section order: Definition → First Principles → When to Use → numbered mechanism sections with topic-specific titles (no `## How It Works` label) → Template → Code Examples → Common Mistakes → Time and Space Complexity → Interview Problems → Summary
- [ ] Has `## Time/Space Complexity` table instead of `## Performance Considerations`
- [ ] Has `## Interview Problems` grouped by practice stage or verified difficulty with LeetCode references

**Interview Questions files** (last file in each stack or category, `<stack>.<cat>.<seq>-interview-questions.md`):
- [ ] No Cheat Sheet and no Revision Questions — `## Summary` is the bottom content section
- [ ] Questions follow coherent topic or practice groups; difficulty claims need a stated basis.
- [ ] The introduction states the practice scope without unsupported popularity claims.

**System Design case studies** (`30-architecture/30.2-system-design/02-case-studies/`):
- [ ] Defines the modeled requirements and assumptions before choosing components.
- [ ] Explains capacity, API, and data boundaries where they change the design; avoids empty template sections.
- [ ] Architecture diagrams in `text` code blocks
- [ ] Has `## Trade-offs` section before `## Summary`

**CheatSheet files** (`70-interview-toolkit/70.3-cheatsheets/`):
- [ ] Uses a quick-reference table after any concise scope introduction
- [ ] Does not mechanically repeat the full concept template

**Behavioral guides** (`70-interview-toolkit/70.1-behavioral/`):
- [ ] Uses a clear scenario and navigation suited to its length; does not require the concept template.
- [ ] Uses narrative and storytelling style

**Lane guides** (`81-lanes-indian-sde-faang/` and `80-lanes-abroad-full-stack/` numbered `NN.x` files):
- [ ] Uses `## See Also` and `## References & Learn More` at the end
- [ ] Code blocks use `java`, `text`, `typescript`, `sql` as appropriate

### Why and Common Mistakes Format

- [ ] **Concept files**: Use numbered or bullet lists for these sections
- [ ] **DevOps files** (Docker, Kubernetes, CI/CD): May use `| Problem \| Solution |` table for Why and `| Mistake \| Fix |` table for Common Mistakes
- [ ] Either format is acceptable — but the format should be consistent within each section

### Code Blocks

- [ ] All opening code blocks have a language tag
- [ ] No `ts`, `js`, `shell`, `sh`, `py`, `yml`, `gql` — use full tag names (`typescript`, `javascript`, `bash`, `python`, `yaml`, `graphql`)
- [ ] ASCII diagrams use `text` tag
- [ ] Every opener has a matching same-character closing fence at least as long; nested literal fences require a longer outer fence. Use the shared fence parser rather than counting markers.

### See Also

- [ ] `## See Also` uses level-2 heading (`##`), not level-3 (`###`)
- [ ] Links are alphabetized by display text (case-insensitive) where practical
- [ ] `## See Also` comes before `## References` or `## References & Learn More`
- [ ] Cross-section links point at the target section's `INDEX.md` via a repo-relative path (for example, `../../20-backend/20.6-microservices/INDEX.md`)
- [ ] Intra-section links may use specific file references (for example, `../03-scaling/40.2.3.01-hpa-scaling.md`)

### File Quality

- [ ] File ends with exactly one trailing newline
- [ ] No trailing whitespace on any line
- [ ] No duplicated sections or headings
- [ ] No broken internal links
- [ ] `INDEX.md` has `## Navigation` with correct previous and next links
- [ ] `INDEX.md` has `**Cross-references:**` with related sections

### Running Verification

Run the one-command gate from the repo root before committing or pushing. Gate 18's small canonical-example pack requires Node 24.22.2 and TypeScript 5.9.3; setup and tool overrides are in the [scripts map](docs/scripts-map.md#canonical-example-replay).

```bash
bash scripts/verify.sh
```

Finish source edits before recording reviews: run `python3 scripts/read_time.py --write`, `python3 scripts/gen_master_index.py`, and `python3 scripts/check_counts.py --write`. Inspect the resulting Markdown and update only the reviewed paths with scoped reasoning and their final hashes.

Generate the inventory with `python3 scripts/senior_coverage.py --reviews=docs/2026-10-25-fullstack-review-records.json --output=docs/2026-10-25-fullstack-coverage.json`, then run verification and the standalone link check. Gate 29 blocks stale, pending, or orphaned reviews; metadata changes also change the inspected bytes, and neither a metadata writer nor the inventory generator grants a review.

It runs in order with clear pass or fail output:

| Check | Command | What it verifies |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Count guard | `python3 scripts/check_counts.py` | Gate 1/34: every count claim in the navigation surface matches live disk — repo-scale strings ("1010 files, 167K lines"), each INDEX's `Files` badge and `> **N files**` blurb, the `N files in M sub-stacks` stack headers, and the `Files` column of every navigation table. Table counts include learning and interview chapters, but exclude `INDEX.md` and `REVISION.md` companions; badges and blurbs retain their wider scope. `--write` restamps them all from disk (idempotent) |
| Alignment | `python3 scripts/check_alignment.py` | Markdown table pipes and ASCII box walls align; `--fix` repairs in place |
| Structure | `python3 scripts/check_structure.py` | IDs unique, sequences contiguous, interview files last — every flat stack must carry at least one `*-interview-questions.md` (category stacks hold the bank in a dedicated final interview category; `70.1` and `70.3` exempt as interview material themselves; historical `80.x` gaps fixed 2026-09-13, sequence now contiguous 1..36), and **no duplicate H2 section slug within a file** — two identically named outline entries mean an ambiguous anchor and repeated sub-structures written as siblings instead of nested (`80.12` had 13 stories as 65 sibling H2s; `81.05` declared "Segment Tree" twice). Nest repeats as `###` |
| Link check | `python3 scripts/check_links.py` | Fence-aware broken-link scan — every relative prose link resolves to a real file (external URLs and anchor-only links are skipped). Also rejects **stale link labels**: a visible label that is a relative path must point at a path that exists, since pre-renumbering relics leave the target correct while the reader sees a folder layout that no longer exists (a target-only check cannot see these — the Sept 2026 audit fixed 10 such lines and ~18 more survived undetected). Spaced labels are humanized titles, not paths; `personal/` reports are exempt because they quote dead paths as documentation |
| Freshness gate | `python3 scripts/check_freshness.py` | Stale-API signature scan — flags deprecated APIs, stale or dead reference URLs, and moving GitHub Action branch refs in YAML code fences (fake archive timestamps, retired OWASP cheat-sheet URL forms, shuttered domains confirmed dead in the 2026-09 remediation, `url.parse`, sync Next.js `params`, Pages Router exports outside the Next.js stack, `new Buffer()`, and `setTimeout` chunking) |
| Link baseline | `python3 scripts/link_baseline.py` | Gate 6/34 (diff mode): every cited external URL must be in `scripts/external-links-baseline.json` — exit 1 on unverified `ADDED` URLs; probe-verify each, then `--update` and commit the JSON with the doc change. `--probe` GET-probes all baseline URLs (audit mode, runs in the monthly CI workflow) |
| Private-workspace refs | `python3 scripts/check_private_refs.py` | Gate 7/34 (since 2026-10-17): the public repo must not reference the private campaign workspace — flags the retired in-repo folder, private repository links, and local home-directory paths across Markdown, YAML, and HTML. Scope is the public reading surface; dated records (changelogs, plans, specs) and operator guidance in `AGENTS.md` are exempt. The campaign-claims gate this row used to describe moved with the campaign files into the private workspace repository |
| Template compliance | `python3 scripts/check_template.py` | Enforces the reader-hook → practical and textbook definition → First Principles order, required sections by genre, metadata, fence and raw-wrapper integrity, and interview counts. Topic-specific headings may organize the remaining explanation; generic middle sections are optional. Rejects retired `TL;DR` openings and inline revision drills; separate `REVISION.md` companions hold the practice. |
| Code whitespace | `python3 scripts/check_code_whitespace.py` | Gate 8/34 (since 2026-09-15): code-block indentation hygiene — no trailing whitespace and no whole-block paste-shift base indents (>=4 spaces on every line of a lang-tagged block) inside fenced code. Pass by design: `gofmt`-style Go tabs, Anki Tab-Separated Values (TSV) data fences, ASCII-diagram alignment in `text` fences, and list-nested fence bases. Bulk-fix with `python3 scripts/fix_code_whitespace.py --trailing-ws --paste-shift` |
| Box-code indentation | `python3 scripts/fix_box_code_indent.py --check --json --css` | Gate 8b/34: code embedded between ASCII box walls that lost its indentation (every row flat at the box column) renders as visibly broken code. Keyword-anchored JavaScript, JSON, and CSS stretches; each mode is strict and a whole-stretch veto protects hand-aligned blocks. Fix with `--fix` |
| Box width | `python3 scripts/fix_box_width.py --check` | Gate 8c/34: boxes whose right wall is pushed far past their content wrap on laptop screens. Shrinks single-box fences to content width (single-column rows only). Fix with `--fix`, then `check_alignment.py --fix` |
| First Principles | `python3 scripts/check_first_principles.py --diff` | Gate 9/34: concept chapters must carry a hand-authored `## First Principles` section deriving the topic from unavoidable constraints (follows Definition — never a restatement of the definition, never a benefit list). The committed baseline locks per-stack counts: removing sections fails the build; growing coverage re-baselines with `--baseline` |
| Cross-references | `python3 scripts/check_cross_refs.py` | Gate 10/34: every inline `→ N.N.N` reference resolves to a real chapter in the live inventory (padding-normalized, fence- and prose-aware, so `→ 401` is not a ref). A renamed chapter can no longer silently orphan the refs pointing at it |
| Duplication | `python3 scripts/check_duplication.py --strict` | Gate 11/34: no chapter repeats another chapter's prose — fence-aware 5-word shingles over `##` bodies with template sections (Definition, Summary, See Also…) excluded, and a `--min-words` floor so a short paragraph cannot trip it. The chaos-engineering pair grew to ~250 overlapping lines because nothing measured overlap |
| Read time | `python3 scripts/read_time.py --check` | Gate 13/34: the study time declared on every `INDEX.md` *and* each chapter's 4th `Read time` badge match the computed estimate. Times are computed — never guessed — from one documented model: `prose words / 200` words per minute (wpm) + `code lines / 25` + `table rows / 40`, with reference genres (interview banks, cheat sheets) counted at half prose weight because they are searched, not read linearly. Drift fails the build; `--write` refreshes every `INDEX.md` and badge (idempotent — the second run is a no-op) |
| Topic twins | `python3 scripts/check_topic_twins.py` | Gate 12/34: chapters that teach the same topic must cross-link. A pattern chapter, its framework implementation, and its case study are a deliberate parallel treatment — only if a reader landing on either half is routed to the other. Unlinked twins are how the chaos pair drifted into two copies; fix with `python3 scripts/link_topic_twins.py`, which derives each description from the target chapter's own opening |
| Harness wiring | `python3 scripts/check_verify_wiring.py` | Gate 15/34 (since 2026-09-18): `verify.sh` audits **itself** — every gate's failure branch must set the same variable the trailing summary reads, no `X=$((X+1))` on an uninitialized variable under `set -u`, every script a gate invokes exists on disk, gate labels are unique, gap-free, and monotonic, and the gate count agrees across `verify.sh`, this file, and `docs/verification-gates.md`. It also audits **CI**, where the same false green can hide one level up: a workflow step that runs a gate under `set +e` must propagate its exit status (audit workflows that deliberately turn a non-zero exit into a tracking issue — `job-board-watch.yml`, `link-rot-audit.yml`, `drift-drill.yml` — are exempt by name and reason), every gate must actually be enforced by CI, and every script a workflow references must appear in its `paths:` trigger filter. Born from a false green: gate 10 wrote `FAILURES` instead of `FAIL`, so the unbound-variable abort killed the script before its `exit $FAIL` — a broken cross-reference printed FAIL, skipped gates 11–14, and still exited 0. `--write` restamps the count |
| Search page | `python3 scripts/gen_master_index.py --check` | Gate 14/34 (since 2026-09-17): the site's filterable master index (`search.html`) is generated from the same enforced metadata (gate 6b) and read times (gate 13) and must be byte-identical to what the live corpus produces — a hand-edit or an unregenerated corpus change makes the site's search lie. Regenerate with the same script (no args). Data flow means the page cannot show a chapter whose metadata fails gate 6b |
| Exact-byte reviews | `python3 scripts/senior_coverage.py --reviews=docs/2026-10-25-fullstack-review-records.json --require-complete` | Gate 29: final Markdown bytes match inspected scoped evidence; new, stale, invalid, and orphan records block release |
| Mechanical prose | `python3 scripts/check_prose.py` | Gate 30: the grammar defects no reader should have to parse — a stutter, a doubled space, a run-together sentence, a space before punctuation, a doubled comma, a wrong indefinite article, an unclosed bold run. `--write` repairs the first five; the article and bold classes report only. Each rule is pinned by a near-miss case in `scripts/test_check_prose.py`, because an uncalibrated grammar rule reports the corpus as broken and teaches everyone to ignore it |

Each script also runs standalone; all exit non-zero on failure so they can gate CI.

### Quick Troubleshooting

| Issue                                 | Likely Cause                                    | Fix                                                               |
| ------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------- |
| Badge displays wrong color            | Color value has wrong format or includes extra space | Use a named color or hex digits without `#` in the badge URL (for example, `800080`) |
| `%20` not rendering in badge          | URL encoding not applied                             | Replace literal spaces with `%20` in badge URL value portion      |
| Code block not rendering              | Missing closing ` ``` `                              | Check that every opening ` ``` ` has a matching closing ` ``` `   |
| Double newline at end of file         | File has 2+ trailing newlines                        | Use `rstrip(b'\\n') + b'\\n'` to normalize                        |
| Broken `## See Also` link             | Relative path points to wrong directory              | Use the correct relative path to the target `INDEX.md` or chapter; verify it exists         |
| Navigation link goes to wrong section | Previous and next links out of sequence              | Verify section follows the `00->81` numbering order                  |

## Full-corpus readability pass

[`docs/full-corpus-readability-pass.md`](docs/full-corpus-readability-pass.md) tracks the ordered review of every chapter against a single defect: a section that names a mechanism without showing it work. It records the repair standard, the per-stack review counts, and the defects found so far, so a later pass resumes at the first unread file instead of guessing.

{% endraw %}
