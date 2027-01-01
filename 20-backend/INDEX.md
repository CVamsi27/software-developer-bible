# Backend Stack

> **Study time:** ≈ 25 h 30 m of reading (181 files, ~8 min average).
> **Node.js, NestJS, REST, GraphQL, Database, Auth & Security, Microservices, AI Engineering, Java** — shared by both the [indian-sde-faang lane (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/INDEX.md) and the [abroad-full-stack lane](../80-lanes-abroad-full-stack/INDEX.md).
>
> 181 files across 11 sub-stacks, organized by what you need to know in what order.

[![Files](https://img.shields.io/badge/files-181-blue)](../INDEX.md)
[![Sub-stacks](https://img.shields.io/badge/sub--stacks-11-green)](#the-11-sub-stacks-in-study-order)
[![Status](https://img.shields.io/badge/status-complete-brightgreen)](#)

> **Case-study anchor:** category indexes include Docita inspection pointers where applicable. Learn the chapter mechanism, then inspect the linked implementation and its tests in the [Docita case studies](../projects/docita/INDEX.md). A path identifies code to inspect; current deployment, coverage and production behavior require separate evidence.

---

## Why this stack matters

Backend is the deepest stack in the bible. These topics support senior full-stack implementation and interview practice:
- Node.js event loop, streams, async patterns
- REST API design (status codes, pagination, versioning, error formats)
- SQL + transactions + indexing
- Auth: JWT, OAuth, sessions, RBAC
- Security: XSS, CSRF, SQLi, OWASP Top 10
- Microservices: saga, CQRS, circuit breaker, event-driven

This stack is the canonical reference. Each sub-stack has its own INDEX with detailed categorization, decision flowcharts, and interview Q&A.

---

## The 11 Sub-Stacks (in study order)

| Order | Sub-stack | Files | Topics |
| ----: | ------------------------------------------------------------------- | ----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 | [Node.js](20.1-node.js/INDEX.md) | 15 | Event loop, streams, clustering, web streams, child processes, test runner |
| 2 | [NestJS](20.2-nestjs/INDEX.md) | 19 | Modules, DI, guards, pipes, interceptors, CQRS, microservices |
| 3 | [REST APIs](20.3-rest-apis/INDEX.md) | 21 | HTTP methods, status codes, versioning, pagination, rate limiting, RFC 9457 problem details, webhooks, HTTP caching, maturity model |
| 4 | [Database](20.4-database/INDEX.md) | 24 | PostgreSQL, indexes, transactions, MVCC, Prisma, pooling, replication (5 categories) |
| 5 | [Auth & Security](20.5-security/INDEX.md) | 21 | [auth track](20.5-security/01-auth/INDEX.md): fundamentals → sessions → JWT → OAuth → RBAC and ABAC · attacks (XSS, CSRF, SQLi) · hardening (CSP, STRIDE, secrets) · API Top 10 |
| 6 | [Microservices & Distributed Patterns](20.6-microservices/INDEX.md) | 19 | Service discovery, gateway, saga, circuit breaker, event sourcing and CQRS, Kafka and RabbitMQ, gRPC streaming, service mesh, event-driven architecture |
| 7 | [GraphQL](20.7-graphql/INDEX.md) | 9 | Schema design, queries and mutations, Apollo Server, performance, security |
| 8 | [Caching](20.8-caching/INDEX.md) | 4 | Cache patterns, invalidation, [singleflight from scratch](20.8-caching/20.8.01-caching-deep-dive.md#singleflight-from-scratch-in-go), Redis fundamentals and advanced patterns |
| 9 | [Message Brokers](20.9-message-brokers/INDEX.md) | 4 | Kafka and RabbitMQ delivery, durability, rebalances, lag, schema evolution, dead letters, outbox and [ordered worker coding rounds](20.9-message-brokers/20.9.04-interview-questions.md#senior-coding-rounds) |
| 10 | [AI Engineering](20.12-ai-engineering/INDEX.md) | 7 | LLM app architecture (RAG, streaming, and structured output), prompts & evals, safety & cost governance |
| 11 | [Java](20.13-java/INDEX.md) | 6 | Language fundamentals, OOP & SOLID, concurrency, JUnit and Mockito testing, Spring Boot, interview Q&A |

> IDs 20.10–20.11 are deliberately absent: earlier sessions added stacks there, then renumbered them elsewhere — the *study order* above is contiguous, and gRPC (the usual candidate for a standalone slot) is already taught canonically in [20.6.2](20.6-microservices/02-communication-and-messaging/20.6.2.01-grpc.md). Don't fill the IDs for cosmetics; add a stack when content demands it.

---

## Category Map (high-level)

The backend stack is organized into 5 conceptual layers. Read in this order.

### Runtime & Language (read first)
- **Node.js** — the runtime; event loop, streams, async patterns
- **NestJS** — an application framework; modules, dependency injection and request hooks (read after Node.js)
- **Java** — language core, OOP and SOLID, concurrency, testing (only if the target role or stack uses Java)

### API Layer (read second)
- **REST APIs** — the canonical web API style; status codes, pagination, errors
- **GraphQL** — alternative to REST; schema-first design
- **Caching** — derived state, freshness and invalidation when the workload needs them

### Data Layer (read third)
- **Database** — PostgreSQL internals, Prisma ORM, performance

### Cross-Cutting (read fourth)
- **Auth & Security** — JWT, OAuth, RBAC, OWASP, threat modeling

### Distributed (read last)
- **Microservices** — saga, CQRS, event sourcing, service mesh
- **Message Brokers** — Kafka and RabbitMQ operations and the event-driven patterns underneath those architectures
- **AI Engineering** — RAG, evals, cost governance (if JD requires)

---

## Suggested Study Order

### Path A — Full-stack senior, 4-week prep (most lanes)
For the current Germany and remote TypeScript full-stack plan, keep Java deferred unless a specific target role requires it.

1. Node.js core + Event Loop (1 hr)
2. NestJS Modules + Dependency Injection (1.5 hrs)
3. REST APIs (3 hrs) — must know
4. Database (4-6 hrs) — must know
5. Auth (3 hrs) — must know
6. Caching (45 min)
7. Microservices + Message Brokers (skim, 2.5 hrs)
8. GraphQL + AI Engineering — as needed

### Path B — Backend specialist, deep dive (3-4 weeks)
1. Node.js: full (4-5 hrs)
2. NestJS: full (5-6 hrs)
3. REST APIs: full (6-7 hrs)
4. Database: full (8-10 hrs)
5. Auth & Security: full (6-8 hrs)
6. Microservices: full (8-10 hrs)
7. Message Brokers: full (2 hrs) — Kafka ops + event patterns
8. GraphQL, Caching, AI Engineering — as needed

### Path C — Interview tomorrow
- Review each chapter's definition, example and summary; focus on the topics listed above
- Node.js: re-read Event Loop
- REST: re-read Status Codes + Pagination
- Database: re-read MVCC + Transactions + Indexes
- Auth: re-read JWT + Sessions
- Microservices: re-read Saga + Circuit Breaker

---

## Cross-References

- [Frontend Stack](../10-frontend/INDEX.md) — for full-stack interviews
- [System Design](../30-architecture/30.2-system-design/INDEX.md) — backend patterns at scale
- [Platform Stack](../40-platform/INDEX.md) — deployment, observability
- [Design Patterns](../30-architecture/30.1-design-patterns/INDEX.md) — Repository, Saga, CQRS, Event Sourcing, DI

---

## Navigation

[← Previous: Frontend](../10-frontend/INDEX.md) · [Back to Index](../INDEX.md) · [Next: Architecture →](../30-architecture/INDEX.md)
