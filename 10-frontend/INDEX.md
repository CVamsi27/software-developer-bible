# Frontend Stack

> **Study time:** ≈ 22 h 34 m of reading (163 files, ~8 min average).
> **Begin with [what a browser does](10.0-foundations/10.0.01-open-a-web-page.md).** Follow the [full engineering path](../ROADMAP.md#learn-full-stack-engineering) for the order in which to use these chapters.
>
> 163 files across 9 sub-stacks, organized by what you need to know in what order.

**Real-world anchor:** category anchor tables link available [Docita evidence](https://github.com/CVamsi27/docita) and identify topics without a direct implementation. Read those gaps before claiming production experience.

[![Files](https://img.shields.io/badge/files-163-blue)](../INDEX.md)
[![Sub-stacks](https://img.shields.io/badge/sub--stacks-9-green)](#frontend-subjects)
[![Status](https://img.shields.io/badge/status-complete-brightgreen)](#)

---

## Start with one product flow

Use a public page and an authenticated edit form as a running example. Explain how JavaScript runs the handler, TypeScript constrains its inputs, React updates the interface, and the server validates and persists the edit. Include loading, rejected input, expired authorization, and a slow response; the happy path alone hides the important boundaries.

The category indexes below guide each mechanism in study order. Their source-linked revision companions come after the learning chapters, followed by separate interview practice.

---

## Frontend subjects

| Order | Sub-stack | Files | Categories | Topics |
| ----: | ---------------------------------------------------------- | -------: | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 | [Web and computing foundations](10.0-foundations/INDEX.md) | 12 | — | Start in a browser. Trace a request, write a program and follow it through memory, storage and concurrent updates. |
| 1 | [JavaScript](10.1-javascript/INDEX.md) | 36 | 6 categories | [Execution & Scope](10.1-javascript/01-execution-and-scope/INDEX.md), [Objects, Prototypes, and `this`](10.1-javascript/02-objects-prototypes-this/INDEX.md), [Async & Concurrency](10.1-javascript/03-async-concurrency/INDEX.md), [Memory & Data](10.1-javascript/04-memory-and-data/INDEX.md), [Functional Patterns](10.1-javascript/05-functional-patterns/INDEX.md), [Modern JS](10.1-javascript/06-modern-and-interview/INDEX.md) |
| 2 | [TypeScript](10.2-typescript/INDEX.md) | 19 | 5 categories | [Foundations](10.2-typescript/01-foundations/INDEX.md), [Generics & Inference](10.2-typescript/02-generics-and-inference/INDEX.md), [Type Transformations](10.2-typescript/03-type-transformations/INDEX.md), [Advanced Patterns](10.2-typescript/04-advanced-patterns/INDEX.md), [Interview Prep](10.2-typescript/05-interview-prep/INDEX.md) |
| 3 | [React](10.3-react/INDEX.md) | 23 | 5 categories | [React Internals](10.3-react/01-react-internals/INDEX.md), [Core Hooks](10.3-react/02-core-hooks/INDEX.md), [Advanced Hooks & Patterns](10.3-react/03-advanced-hooks-and-patterns/INDEX.md), [Modern React](10.3-react/04-modern-react/INDEX.md), [Patterns & Interview Prep](10.3-react/05-patterns-and-interview/INDEX.md) |
| 4 | [Next.js](10.4-next.js/INDEX.md) | 17 | 5 categories | [Rendering Fundamentals](10.4-next.js/01-rendering-fundamentals/INDEX.md), [Routing & Middleware](10.4-next.js/02-routing-and-middleware/INDEX.md), [Data & Caching](10.4-next.js/03-data-and-caching/INDEX.md), [Production](10.4-next.js/04-production/INDEX.md), [Interview Prep](10.4-next.js/05-interview-prep/INDEX.md) |
| 5 | [Form Handling](10.5-form-handling/INDEX.md) | 7 | — | React Hook Form, Zod, Formik, TanStack Form, Server Actions, Autosave & Draft Recovery |
| 6 | [Animation](10.6-animation/INDEX.md) | 8 | — | Motion for React, CSS Animations, GSAP, React Spring, View Transitions, Canvas & SVG |
| 7 | [HTML/CSS & PWA](10.7-html-css/INDEX.md) | 10 | — | Semantic HTML, CSS layout and responsive design, CSS architecture (layers, BEM, CSS Modules, Tailwind, and CSS-in-JS), theming & design tokens, PWA and service workers, browser storage, SEO, browser rendering |
| 8 | [Mobile & Cross-Platform](10.8-mobile/INDEX.md) | 7 | — | React Native architecture (JSI and Fabric), Expo decision, RN vs native vs PWA matrix, deep linking and universal links, RN testing (Detox and Maestro), EAS builds, OTA updates, store release automation, interview questions |

---

## Before the framework

Open the [studio](../examples/first-request/index.html) on the study site and predict which interactions need a server. Work through [web and computing foundations](10.0-foundations/INDEX.md), then build the form in [HTML and CSS](10.7-html-css/INDEX.md). Check the document structure, focus order and behavior on a narrow screen before adding a framework.

## Pass 1 — make execution and data boundaries explicit

Read [JavaScript](10.1-javascript/INDEX.md) for execution and scope, objects, asynchronous work, and memory. Follow with [TypeScript](10.2-typescript/INDEX.md) for narrowing, generics, and transformations. Trace actual values before constructing advanced types; TypeScript's static guarantees do not validate network data at runtime.

## Pass 2 — connect React rendering to user behavior

[React](10.3-react/INDEX.md) explains render and commit, component identity, hooks, and server-state coordination. Keep local UI state distinct from cached server state and test the loading, error, and race behavior of the running edit form.

[HTML/CSS & PWA](10.7-html-css/INDEX.md) supplies semantic controls, keyboard relationships, layout, and browser rendering. These remain part of the product when a framework owns the components.

## Pass 3 — follow requests through a full-stack framework

[Next.js](10.4-next.js/INDEX.md) connects routes, Server Components, client boundaries, data caching, and mutations. Explain where authentication and validation execute, which data a cache may share, and how a successful write makes the next read fresh.

[Form Handling](10.5-form-handling/INDEX.md) completes the edit flow with runtime schemas, field state, submission, and durable drafts. Select a library for the form behavior, then exercise retries, reset, and recovery.

## Pass 4 — add the capabilities the role requires

[Animation](10.6-animation/INDEX.md) connects visual changes to lifecycle, reduced motion, and rendering cost. [Mobile & Cross-Platform](10.8-mobile/INDEX.md) adds native runtime, linking, and release boundaries. Use these when the product or role requires them; preserve the same correctness and accessibility standards.

## Before an interview

Use each category's revision companion to recall mechanisms. Then answer its interview bank with a concrete trace, a failure case, and a decision boundary. Reopen the canonical chapter for a missed mechanism rather than rereading several overlapping summaries.

---

## Cross-References

- [Backend Stack](../20-backend/INDEX.md) — for full-stack interviews
- [System Design](../30-architecture/30.2-system-design/INDEX.md) — frontend-side system design (CDN, edge, caching)
- [Quality Stack](../50-quality/INDEX.md) — testing, a11y, performance

---

## Navigation

[← Back to Bible Index](../INDEX.md) · [Next: Backend →](../20-backend/INDEX.md)
