# The Senior Engineer Roadmap

> **Begin with [what happens when you open a web page](10-frontend/10.0-foundations/10.0.01-open-a-web-page.md).** You need a browser for the first session. Follow the [foundations course](10-frontend/10.0-foundations/INDEX.md) and then build the service below. Move on when you can demonstrate the result. Take as long as the work requires.
>
> **Already building?** The [six-week SlotLedger project](dedicated-roadmap.html) supplies a separate guided implementation. Set up the lab once and resume with `npm run next`. The [interview plan](#the-path-at-a-glance) below is for preparing for a particular role. Use the [full index](INDEX.md) to find an individual topic.

## Learn full-stack engineering

A visitor checks a studio's timetable, reserves the last place and receives confirmation. Later the studio changes its cancellation policy, traffic spikes and one worker fails midway. You are responsible for what the visitor sees, what survives a crash and how another engineer can safely change the system.

Start with the read-only [weekend studio](examples/first-request/index.html). Build the later features in your own practice project with fictional users. The lab supplies the initial page and test data. The milestones below describe work for you to implement. Keep the first version small enough to understand end to end.

| Where you are | Start here | What to keep |
| ------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| I have never inspected a page | [From browser to server](#from-browser-to-server) | An annotated request and a prediction you corrected |
| I can follow a page but need programming practice | [From values to programs](#from-values-to-programs) | A working rule, tests and a cost estimate |
| I can code a feature | [From a form to one durable booking](#from-a-form-to-one-durable-booking) | A usable application with a tested business rule |
| I can ship a working service | [From one process to many](#from-one-process-to-many) | Reproduction of a race, a replay and a safe recovery |
| I can debug a distributed request | [From deployment to operations](#from-deployment-to-operations) | A release, a trace, a restore drill and a rollback decision |
| I can operate the service | [From implementation to ownership](#from-implementation-to-ownership) | A decision others can challenge and a change another engineer can deliver |
| I want to go deeper | [Specialize and prove transfer](#specialize-and-prove-transfer) | A second design with different constraints and measured trade-offs |

### From browser to server

**First session.** Open the studio and the browser's Network panel. Reload, jump to the times, change the day and filter the list. For each action, write down the address, which requests appeared and which part of the screen changed. Compare the original document with the live tree. Explain why Sunday can fail while the page itself loads successfully.

**Next, follow the trip outside the computer.** Draw the laptop, local gateway, provider, edge and service. Label the name, destination address and port. Compare the first visit with a second one. The [routing lesson](10-frontend/10.0-foundations/10.0.02-internet-routing.md) covers links and forwarding. Then work through [name resolution](30-architecture/30.2-system-design/01-theory/30.2.1.22-dns-and-name-resolution.md), [transport and lost packets](30-architecture/30.2-system-design/01-theory/30.2.1.21-tcp-udp-transport-fundamentals.md), [HTTPS and certificates](30-architecture/30.2-system-design/01-theory/30.2.1.23-tls-https-and-certificates.md) and [the HTTP exchange](10-frontend/10.0-foundations/10.0.03-http-exchange.md). Identify where a connection can be reused and which party can answer without contacting the application.

**Return to the tab.** Study [document creation and navigation](10-frontend/10.0-foundations/10.0.04-document-lifecycle.md), then [HTML, CSS, rendering, storage and offline behavior](10-frontend/10.7-html-css/INDEX.md). Recreate the form with native controls, a label, a submit button and an anchor. Check the keyboard order and narrow-screen layout. Predict what still works with JavaScript disabled. Compare the prediction with what happens.

**Ready to move on when** you can distinguish a name lookup failure, a successful document with failed data, a slow render and a stale page restored from history. Give one observation that separates each from its nearest alternative.

### From values to programs

Start with [a loop over the timetable](10-frontend/10.0-foundations/10.0.05-first-program.md) and [a local working copy](10-frontend/10.0-foundations/10.0.06-local-development.md). Learn to read a stack trace, reduce a failing input, run one test, inspect a diff and explain a commit. Start [testing](50-quality/50.1-testing/INDEX.md) with the first function. Use [Git history](40-platform/40.6-git-advanced/INDEX.md) to find which change introduced a regression.

| Work through | Build from a blank file | Change the requirement |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| [Bytes, strings, dates and numeric precision](10-frontend/10.0-foundations/10.0.07-data-representation.md) | Decode a schedule, preserve IDs and display local times. | Give two viewers different time zones and one name two equivalent encodings. |
| [Complexity and structures](10-frontend/10.0-foundations/10.0.08-algorithms-and-cost.md) and [algorithm practice](70-interview-toolkit/70.2-coding-patterns/INDEX.md) | Find overlaps, merge intervals, maintain a waitlist and locate the next opening. | Move from a sorted list to an unsorted stream. Prove the invariant and bound memory. |
| [JavaScript](10-frontend/10.1-javascript/INDEX.md) | Implement a search with closures, event handlers, promises, cancellation and error handling. | Make an older reply arrive last. Prove it cannot replace the current result or leak listeners. |
| [TypeScript](10-frontend/10.2-typescript/INDEX.md) | Parse unknown input into explicit loading, empty, ready and failed states. | Add a new server response variant. Demonstrate what the compiler catches and what still needs a runtime test. |
| [Processes and memory](10-frontend/10.0-foundations/10.0.09-operating-system.md) and [concurrent updates](10-frontend/10.0-foundations/10.0.10-concurrent-updates.md) | Force two operations to read one remaining place. | Introduce a second process. Identify which state is still shared and where the decision must move. |

**Keep an algorithms practice line running.** Begin with arrays, maps, stacks and queues. Move to binary search and intervals, trees and graphs, heaps, recursion and dynamic programming. For each, give a small counterexample to a tempting shortcut. Compare a simple correct implementation with the optimized one on generated small inputs, then profile a large skewed input. Move back to the underlying structure if you can recognize a problem but cannot derive the solution.

**Ready to move on when** you can rebuild the timetable without copying it, detect an invalid response, test an unlucky execution order and use the [debugging lesson](10-frontend/10.0-foundations/10.0.11-debug-a-request.md) to explain an unfamiliar failure. Try [revision](10-frontend/10.0-foundations/REVISION.md) before the [spoken cases](10-frontend/10.0-foundations/10.0.12-interview-questions.md).

### From a form to one durable booking

Keep a single application and database initially. Put the rule “one confirmed owner per slot” in writing. Identify who can book, cancel or read a booking. Build one small working path from a keyboard action to stored state before introducing more infrastructure.

1. **Build an accessible interface.** Use [forms](10-frontend/10.5-form-handling/INDEX.md) and [accessibility](50-quality/50.2-accessibility/INDEX.md) to handle focus, input errors, pending submission, a lost connection and a conflict. Rebuild it with [React](10-frontend/10.3-react/INDEX.md). Explain identity, rendering, effects and why derived state can drift. With [Next.js](10-frontend/10.4-next.js/INDEX.md), decide what runs on the server, what ships to the browser and who may reuse a cached response.
2. **Serve a contract.** Start with [Node.js](20-backend/20.1-node.js/INDEX.md) and [HTTP and REST](20-backend/20.3-rest-apis/INDEX.md). Implement a paginated list and a booking operation. Specify validation, deadlines, retry identity, errors and compatibility. Trace sockets, streams and backpressure. Then use [NestJS](20-backend/20.2-nestjs/INDEX.md) to locate the same responsibilities in a framework.
3. **Protect the data.** Work through [identity, authorization and secure development](20-backend/20.5-security/INDEX.md). Draw who trusts whom, derive account scope on the server, check access to each record and keep secrets and customer data out of diagnostics. Test two invented studios with overlapping local IDs. Plan session expiry, permission changes, key rotation and deletion.
4. **Model the write.** Use [relational data and PostgreSQL](20-backend/20.4-database/INDEX.md). Draw keys and relationships, practice inserts, joins, grouping and constraints, then inspect a query plan. Compare isolation levels and indexes. Use independent clients for a booking race, roll one transaction back and retry a lost reply. Restore a backup into a separate database and verify the owners.
5. **Keep changes local.** Apply [design principles and patterns](30-architecture/30.1-design-patterns/INDEX.md) to separate the booking rule from storage and delivery. Add cancellation without copying rules between controllers. Show which dependency a test can replace and where an integration test still needs the real database.

**Ready to move on when** another person can run the feature from a clean checkout. Show a keyboard-only booking, a denied cross-account read, a competing claim, a duplicate submission and a recoverable error. Keep a test for each failure and a short decision record for the storage constraint.

### From one process to many

Make the working service fail in controlled ways. A change earns its place when you can name the bottleneck or failure it addresses and measure the new cost.

| Pressure | Learn and implement | Evidence that matters |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| A popular timetable overwhelms storage | [Caching](20-backend/20.8-caching/INDEX.md), expiration, invalidation, coalescing and bounded work | Count origin calls during simultaneous misses. Change the price mid-load and check who sees the earlier result. |
| A queue grows faster than workers can drain it | [Message brokers](20-backend/20.9-message-brokers/INDEX.md), per-key ordering, checkpoints, admission limits and replay | Reopen the database after a partial batch. Prove both progress and the absence of a duplicate effect. |
| A booking commits but notification fails | [Service boundaries](20-backend/20.6-microservices/INDEX.md), durable publication, consumer identity and compensation | Stop after each durable step. Recover without duplicating a side effect, or document how uncertain outcomes reach reconciliation. |
| Two regions disagree about availability | [System design](30-architecture/30.2-system-design/INDEX.md), consistency, replication, partitioning, consensus and failover | Draw which region may accept the last place during a partition. State when the user waits, receives a refusal or sees stale data. |
| The provider stalls while requests keep arriving | [Infrastructure patterns](30-architecture/30.3-infra-patterns/INDEX.md), timeout budgets, retry limits, load shedding and graceful shutdown | Hold a dependency open. Measure queue depth, rejected work, resources still occupied and time to recover. |

Build the [senior coding rounds](70-interview-toolkit/INDEX.md#senior-backend-coding-rounds) from scratch. Then use [Refund Replay](examples/refund-replay/README.md) to test a failure your process cannot settle alone. For scale, work a [capacity estimate](30-architecture/30.2-system-design/01-theory/30.2.1.12-capacity-planning.md) from visits per second, peak concentration, payload bytes, fan-out and retention. Compare it with measured throughput and tail latency under a stated workload.

**Ready to move on when** you can draw every durable step and the owner of each retry, put a bound on waiting work, and explain why keeping the current design might be better than splitting the service.

### From deployment to operations

Build a repeatable release in a disposable environment. Bring the tests from earlier stages with you. Keep a record of the exact artifact, a healthy baseline and the point where you would halt or reverse the change.

- **Produce the artifact.** Trace source through [build tools](40-platform/40.5-build-tools/INDEX.md) and [continuous integration and delivery](40-platform/40.3-ci-cd/INDEX.md). Pin inputs, run tests, examine dependencies, promote the same artifact and rehearse reverting it. Use [monorepo tooling](40-platform/40.8-monorepo/INDEX.md) when shared packages need coordinated builds.
- **Run it predictably.** Compare [configuration and process lifecycle](40-platform/40.9-twelve-factor/INDEX.md), [containers](40-platform/40.1-docker/INDEX.md), [Kubernetes](40-platform/40.2-kubernetes/INDEX.md) and [serverless execution](40-platform/40.7-serverless-edge/INDEX.md). Choose one runtime, enforce memory and connection budgets and handle termination during a request. Describe how [infrastructure as code](40-platform/40.12-iac/INDEX.md) recreates the environment and how to recover from drift.
- **Trace the production network.** Add a [reverse proxy](40-platform/40.11-reverse-proxy/INDEX.md) and reason about a [content delivery network](40-platform/40.10-cdn/INDEX.md). Identify where TLS ends, which timeouts apply and what can be cached. Prove that a public schedule and a private receipt follow different policies.
- **See what users experience.** Combine [observability](40-platform/40.4-observability/INDEX.md) with [performance measurement](50-quality/50.3-performance-monitoring/INDEX.md). Correlate a user action, network request, query and background job. Track success and latency separately. Measure slow devices and poor networks, compare percentiles and investigate a slow trace before optimizing.
- **Operate a change.** Follow [production engineering](50-quality/50.4-production-engineering/INDEX.md). Define a service objective from the user's task. Exercise a bad release, a saturated database and a failed restore in isolation. Record detection time, customer impact, mitigation, verified recovery and an owner for prevention.

**Ready to move on when** a teammate can deploy, observe and reverse your change using the runbook. Demonstrate that an old application instance still works during a [schema transition](30-architecture/30.3-infra-patterns/05-shipping-and-evolution/30.3.5.01-zero-downtime-deployments.md). Distinguish rolling back code from repairing data.

### From implementation to ownership

The studio now wants to let staff move confirmed bookings between rooms. “Make rescheduling easier” leaves several decisions open. Can a participant lose their original place if the destination fills up? Who can override a conflict? What happens to the earlier confirmation?

**Write a decision someone else can review.** State the user problem, affected roles, non-goals, proposed success measure and unacceptable outcomes. Compare an atomic move within one database with holding a destination across independent providers. Draw failure points for both. Include operating cost, accessibility, data retention, a rollout sequence and the condition that would change your recommendation.

**Practice running the work.** Split the change into compatible releases with explicit owners and a rollback point. Review a teammate's patch against the user promise. Separate a correctness problem from a style preference, write the missing failing test and explain the risk without assigning blame. Have a second engineer take the next slice from your notes. Use [communication](00-strategy/00.01-communication.md) and [leadership and judgment](70-interview-toolkit/70.1-behavioral/INDEX.md) to practice disagreement, feedback, mentoring and incident updates.

**Close the loop.** Compare the result with the baseline. Did successful moves increase while duplicate confirmations, support contacts and cost stayed acceptable? If there is no real usage, label the measurement as a simulation. Revisit [cost](30-architecture/30.3-infra-patterns/05-shipping-and-evolution/30.3.5.03-cost-engineering-finops.md), [retention](30-architecture/30.3-infra-patterns/05-shipping-and-evolution/30.3.5.04-data-retention-archival.md) and [technical debt](30-architecture/30.3-infra-patterns/05-shipping-and-evolution/30.3.5.02-technical-debt.md). Document the result, unresolved uncertainty and which temporary mechanism can now be removed.

### Specialize and prove transfer

Study broadly enough to know when each tool applies. For deeper work, choose a problem you can build and operate through a failure. Revisit the other branches as you encounter their constraints.

| Specialization | Extend the studio | Harder test |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [Real-time systems](60-realtime/60.1-websockets/INDEX.md) | Push live availability to multiple tabs. Compare polling, server-sent events and sockets. | Disconnect a slow reader. Reconnect across a missed cancellation, bound buffered work and reconcile with an authoritative snapshot. |
| [Mobile](10-frontend/10.8-mobile/INDEX.md) and [animation](10-frontend/10.6-animation/INDEX.md) | Preserve a draft on a low-end device. Make status changes understandable with reduced motion. | Resume after an application update with a queued action, an expired session and a stale timetable. |
| [GraphQL](20-backend/20.7-graphql/INDEX.md) | Serve a dashboard that joins rooms, bookings and staff. | Bound query work, count database calls, preserve field permissions and support an older client. |
| [Java](20-backend/20.13-java/INDEX.md) | Implement the same booking contract with another runtime and its own concurrency model. | Run the original contract tests against both implementations. Compare memory, cancellation and behavior under contention. |
| [AI engineering](20-backend/20.12-ai-engineering/INDEX.md) | Answer policy questions from versioned studio documents. | Evaluate missing, stale and conflicting sources. Check tenant isolation, refusal behavior, latency and cost against a simpler search baseline. |

For depth beyond this product, solve a [different system design case](30-architecture/30.2-system-design/02-case-studies/INDEX.md). For example, move from exclusive reservations to collaborative editing. Identify which ordering, conflict and replay assumptions break. Compare a prototype with the original design under the same evaluation criteria.

### Decide what to study next

Keep one record per capability. Write down the input, prediction, actual result, strongest remaining uncertainty and a link to a test, trace or decision. Return to it after a delay with a changed constraint.

| Current evidence | Next move |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------- |
| I can recognize the term. | Draw the mechanism from memory and predict an output. |
| I can explain a trace. | Implement the smallest useful case without copying the example. |
| It works with familiar data. | Introduce a race, malformed input, resource limit, interrupted migration or lost reply. Keep the failing test. |
| It survives the failure. | Compare an alternative under the same workload. Measure the cost and document recovery. |
| I can defend this design. | Teach it, review someone else's solution and transfer the reasoning to an unfamiliar problem. |

Use the category revision companions to check recall, then the interview banks to practice explanation. [Reference sheets](70-interview-toolkit/70.3-cheatsheets/INDEX.md) help locate a missing detail. Use the [readiness rubric](80-lanes-abroad-full-stack/80.29-topic-brushup-roadmap.md) when preparing for an interview. The practice schedule below is independent of the time it takes to build these skills.

---

## The Path at a Glance

| Stage | Build this capability |
| --------------------- | ----------------------------------------------------------------------------------- |
| Strategy | Confirm the role, assessment format, and supported experience claims |
| Language and frontend | Trace execution and build a typed, accessible interaction |
| Backend | Protect Application Programming Interface (API), data, and authorization invariants |
| Architecture | Compare designs under explicit workload and failure constraints |
| Platform | Deploy, observe, and recover the service |
| Quality | Test critical behavior and measure the actual user experience |
| Interview toolkit | Solve fresh problems and explain real decisions |
| Lane execution | Practice the confirmed format and review application feedback |

The weeks below are sample scheduling blocks, not a predicted hiring outcome. Use the full or focused plan according to your starting skills and available time.

---

## Phase 0 — Pick Your Lane *(Day 1, 2 hours)*

| Confirmed assessment need | Preparation lane | Practice emphasis |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Full-stack implementation, take-home, or product design | [Abroad full-stack](80-lanes-abroad-full-stack/INDEX.md) | Ship bounded work, test it, and defend its trade-offs |
| Algorithmic coding and broader Software Development Engineer (SDE) design | [SDE and FAANG (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/INDEX.md) | Solve fresh problems, analyze complexity, and explain design choices |
| A mix of both | Both lanes | Allocate time to the actual assessment stages |

**Checkpoint 0:** State the target responsibilities, expected exercises, language, allowed tools, timing, and logistical constraints. Confirm these with the recruiter or published role information; an employer or country label does not establish its hiring loop.

---

## Phase 1 — Language & Frontend Core *(Weeks 1–2)*

Main topic flow — each sub-stack builds on the previous:

| Order | Sub-topic | Study | Stack index |
| ----- | --------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| 1.1 | **JavaScript engine** | Execution context → call stack → hoisting → closures → scope → `this` → prototypes → event loop | [10.1-javascript](10-frontend/10.1-javascript/INDEX.md) |
| 1.2 | **JS async** | Promises → `async` and `await` → error handling → Web Workers | [10.1-javascript](10-frontend/10.1-javascript/INDEX.md) |
| 1.3 | **TypeScript** | Generics → utility types → conditional and mapped types → narrowing → `satisfies` | [10.2-typescript](10-frontend/10.2-typescript/INDEX.md) |
| 1.4 | **React** | Reconciliation and Fiber → hooks (including React 18 and 19) → Suspense → state management → performance | [10.3-react](10-frontend/10.3-react/INDEX.md) |
| 1.5 | **Next.js** | App Router → React Server Components (RSC) → Server Actions → caching layers → streaming | [10.4-next.js](10-frontend/10.4-next.js/INDEX.md) |

Include [forms](10-frontend/10.5-form-handling/INDEX.md) and [HTML and CSS](10-frontend/10.7-html-css/INDEX.md) in frontend preparation: validation, layout, semantics, and keyboard behavior are part of implementing a usable feature. Add [animation](10-frontend/10.6-animation/INDEX.md) or [mobile and React Native](10-frontend/10.8-mobile/INDEX.md) when the role needs them.

**Checkpoint 1:** Explain the event loop with a printed-output ordering puzzle; write a typed generic utility live; explain when RSC beats client components. Mock questions: [JavaScript interview questions](10-frontend/10.1-javascript/06-modern-and-interview/10.1.6.05-interview-questions.md).

---

## Phase 2 — Backend Core *(Weeks 3–5, the heart of senior screens)*

### 2.1 Runtime & framework

| Order | Topic | Flow inside |
| ----- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 2.1.1 | [Node.js](20-backend/20.1-node.js/INDEX.md) | event loop → streams → clustering → child processes → security |
| 2.1.2 | [NestJS](20-backend/20.2-nestjs/INDEX.md) | modules → dependency injection (DI) → pipes, guards, interceptors, and filters → Command Query Responsibility Segregation (CQRS) → testing |

### 2.2 API layer

| Order | Topic | Flow inside |
| ----- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2.2.1 | [REST fundamentals](20-backend/20.3-rest-apis/INDEX.md) | principles → methods and status codes → versioning → pagination → error handling → caching |
| 2.2.2 | [API design advanced](20-backend/20.3-rest-apis/INDEX.md) *(in REST APIs stack)* | maturity model → rate limiting algorithms → RFC 9457 Problem Details → webhooks → gRPC streaming ([microservices](20-backend/20.6-microservices/02-communication-and-messaging/20.6.2.02-grpc-streaming.md)) |
| 2.2.3 | [GraphQL](20-backend/20.7-graphql/INDEX.md) *(if job description (JD) asks)* | schema design → resolvers → N+1 and DataLoader → security |

### 2.3 Data

| Order | Topic | Flow inside |
| ----- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.3.1 | [PostgreSQL core](20-backend/20.4-database/INDEX.md) | normalization → indexes → transactions and Multiversion Concurrency Control (MVCC) → joins → execution plans → deadlocks |
| 2.3.2 | [Postgres at scale](20-backend/20.4-database/INDEX.md) | connection pooling → replication → partitioning and sharding theory ([30.2 theory](30-architecture/30.2-system-design/01-theory/INDEX.md)) → performance |
| 2.3.3 | Object-Relational Mapping (ORM) and Redis | [Prisma](20-backend/20.4-database/04-orm-and-access/20.4.4.01-prisma.md) → [Prisma advanced](20-backend/20.4-database/04-orm-and-access/20.4.4.02-prisma-advanced.md) → [Redis fundamentals](20-backend/20.8-caching/20.8.02-redis-fundamentals.md) |
| 2.3.4 | [Caching](20-backend/20.8-caching/INDEX.md) | cache-aside, write-through, and write-behind → invalidation → [implement singleflight for ten concurrent callers](20-backend/20.8-caching/20.8.04-interview-questions.md#ten-callers-and-one-slow-quote) → advanced Redis |

### 2.4 Auth & Security — *the dedicated learning track*
Study as one connected story, not isolated files → **[Auth Security Category Index](20-backend/20.5-security/01-auth/INDEX.md)**

| Stage | Topic | Trade-off you must be able to defend |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| 0 | [Fundamentals](20-backend/20.5-security/01-auth/20.5.1.01-auth-fundamentals.md) | hashing vs. encryption vs. signing; Argon2 parameters |
| 1 | [Sessions & cookies](20-backend/20.5-security/01-auth/20.5.1.04-sessions-cookies.md) | server state + instant revocation vs. scale |
| 2 | [JWT](20-backend/20.5-security/01-auth/20.5.1.05-jwt.md) | statelessness vs. revocation; HS256 vs. RS256; storage Cross-Site Scripting (XSS) and Cross-Site Request Forgery (CSRF) matrix |
| 3 | [OAuth 2.0 and OIDC](20-backend/20.5-security/01-auth/20.5.1.06-oauth2-oidc.md) | delegation flows; Proof Key for Code Exchange (PKCE); scopes vs. roles |
| 4 | [RBAC and ABAC](20-backend/20.5-security/01-auth/20.5.1.09-rbac-abac.md) | coarse vs. fine-grained authorization; policy engines |
| Attacks: [XSS](20-backend/20.5-security/02-attacks-and-defense/20.5.2.01-xss.md) · [CSRF](20-backend/20.5-security/02-attacks-and-defense/20.5.2.02-csrf.md) · [SQLi](20-backend/20.5-security/02-attacks-and-defense/20.5.2.03-sql-injection.md) · [API Top 10](20-backend/20.5-security/02-attacks-and-defense/20.5.2.04-api-security-best-practices.md) | each attack ↔ its exact defense |  |
| Hardening: [headers and CSP](20-backend/20.5-security/03-hardening-and-operations/20.5.3.02-web-security.md) · [STRIDE](20-backend/20.5-security/03-hardening-and-operations/20.5.3.03-threat-modeling-stride.md) · [secrets](20-backend/20.5-security/03-hardening-and-operations/20.5.3.04-secrets-management.md) | threat-model any feature in 5 min |  |
| Drill: [auth Q&A](20-backend/20.5-security/01-auth/20.5.1.11-interview-questions.md) + [full bank](20-backend/20.5-security/04-interview-drills/20.5.4.01-interview-questions.md) | survive the follow-up traps |  |

### 2.5 Distributed backend & ops patterns

| Order | Topic | Flow inside |
| ----- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2.5.1 | [Microservices & distributed patterns](20-backend/20.6-microservices/INDEX.md) | foundations (discovery, gateway, gRPC) → data patterns (event sourcing, CQRS, saga, distributed transactions) → resilience (circuit breaker, bulkhead, mesh) → messaging (Kafka, RabbitMQ, dead-letter queues (DLQs), event-driven architecture) |
| 2.5.2 | [Ops patterns](30-architecture/30.3-infra-patterns/INDEX.md) | retries and backoff → idempotency keys → health checks and graceful shutdown → leader election → zero-downtime deploys |
| 2.5.3 | [Real-time](60-realtime/60.1-websockets/INDEX.md) *(JD-dependent)* | WebSockets (WS) vs. Server-Sent Events (SSE) vs. polling → scaling with publish-subscribe (Pub/Sub) → presence |
| 2.5.4 | [AI Engineering](20-backend/20.12-ai-engineering/INDEX.md) *(if the role requires it)* | retrieval, streaming, and structured output → evaluation → safety and cost controls. Practice a proposed design; claim production ownership only when supported by your project evidence |

**Checkpoint 2:** Design authorization for a multi-tenant service, trace a concurrent transaction failure, and choose pagination for a changing feed. Explain the invariant, enforcement point, and recovery behavior. Distinguish a worked study example from an incident you personally handled.

---

## Phase 3 — Architecture & System Design *(Weeks 6–7, the senior differentiator)*

| Order | Topic | Flow inside |
| ----- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3.1 | [Design patterns](30-architecture/30.1-design-patterns/INDEX.md) | SOLID → Gang of Four (GoF) patterns (Strategy, Observer...) → modern architectural patterns (Repository, DI, CQRS) |
| 3.2 | [SD method](30-architecture/30.2-system-design/01-theory/30.2.1.15-how-to-approach.md) | clarify requirements → estimate workload → propose boundaries → trace a critical path and its failures |
| 3.3 | [SD theory](30-architecture/30.2-system-design/01-theory/INDEX.md) | CAP theorem → consistency models → sharding → caching → queues → rate limiting → consensus → failure modes → backpressure → multi-region |
| 3.4 | [Case studies ×31](30-architecture/30.2-system-design/02-case-studies/INDEX.md) | URL shortener → WhatsApp → Uber → Netflix → payment gateway → ticket booking → notification service → hospital management… practice 5 aloud with a timer |

**Checkpoint 3:** Record two timed designs, then review their assumptions, capacity estimates, consistency boundaries, and failure recovery. Use a URL shortener and a ticket-booking system to expose different constraints; explain your reasoning clearly without narrating every keystroke.

---

## Phase 4 — Platform & Delivery *(Week 8)*

| Order | Topic | Depth needed |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| 4.1 | [Docker](40-platform/40.1-docker/INDEX.md) | images and layers → multi-stage builds → Compose → volumes and networks |
| 4.2 | [Kubernetes](40-platform/40.2-kubernetes/INDEX.md) | pods, deployments, services, and ingress → probes → Horizontal Pod Autoscaler (HPA) (concepts, not admin-level) |
| 4.3 | [CI/CD](40-platform/40.3-ci-cd/INDEX.md) | GitHub Actions → blue-green and canary → pipeline-as-code |
| 4.4 | [Observability](40-platform/40.4-observability/INDEX.md) | structured logs → metrics → tracing and OpenTelemetry → Service-Level Indicators (SLIs), Service-Level Objectives (SLOs), and alerting |
| 4.5 | [Git advanced](40-platform/40.6-git-advanced/INDEX.md) | rebase, cherry-pick, hooks, and reflog |
| 4.6 | [Serverless & edge](40-platform/40.7-serverless-edge/INDEX.md) · [Monorepo](40-platform/40.8-monorepo/INDEX.md) · [12-factor](40-platform/40.9-twelve-factor/INDEX.md) · [CDN](40-platform/40.10-cdn/INDEX.md) | JD-dependent depth |

**Checkpoint 4:** Sketch your current project's deploy pipeline end-to-end, including failure modes; define an SLO for its main endpoint.

---

## Phase 5 — Quality *(Week 9 or parallel with 4)*

| Order | Topic | Flow inside |
| ----- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.1 | [Testing](50-quality/50.1-testing/INDEX.md) | pyramid → Jest and Vitest → React Testing Library (RTL) → integration → end-to-end (E2E) with Playwright → mocking → test patterns |
| 5.2 | [Performance](50-quality/50.3-performance-monitoring/INDEX.md) | Core Web Vitals → profiling → budgets → Real User Monitoring (RUM) |
| 5.3 | [Accessibility](50-quality/50.2-accessibility/INDEX.md) | semantic HTML → keyboard and focus → Web Content Accessibility Guidelines (WCAG) → Accessible Rich Internet Applications (ARIA) when needed → testing |
| 5.4 | [Production engineering](50-quality/50.4-production-engineering/INDEX.md) | incident response → SLI, SLO, and error budgets → chaos basics |

**Checkpoint 5:** Choose tests for a critical user flow and explain why each belongs at that boundary. Demonstrate keyboard access, measure loading and interaction behavior, and explain a regression using evidence. A memorized test ratio or metric threshold is not enough.

---

## Phase 6 — Interview Toolkit *(continuous from Week 1, intensifies Week 9+)*

| Track | When | Contents |
| ------------------------------------------------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Coding patterns](70-interview-toolkit/70.2-coding-patterns/INDEX.md) | According to the confirmed coding format | sliding window → two pointers → breadth-first search (BFS) and depth-first search (DFS) → dynamic programming (DP) → heap → trie → union-find → backtracking |
| [Senior backend coding rounds](70-interview-toolkit/INDEX.md#senior-backend-coding-rounds) | For a practical implementation screen | Build a small feature, add concurrency or failure, then prove what ran, what waited and what a retry can repeat. |
| [Behavioral](70-interview-toolkit/70.1-behavioral/INDEX.md) | Weeks 1–2, then weekly reps | Situation, Task, Action, Result, Reflection (STAR+R) → leadership → conflict → failure stories |
| [Cheat sheets](70-interview-toolkit/70.3-cheatsheets/INDEX.md) | Final week | JavaScript, TypeScript, React, backend, and system-design reference sheets |

Start [00-strategy](00-strategy/INDEX.md) items here if not done in Phase 0: [resume](00-strategy/00.02-resume-tips.md) → [STAR](00-strategy/00.03-star-method.md) → [HR questions](00-strategy/00.04-hr-questions.md).

**Checkpoint 6:** Give evidence-backed stories about ownership, conflict, failure, and delivery. Solve fresh problems in the assessed format, state complexity, and test edge cases; revisiting a memorized solution does not demonstrate transfer.

---

## Phase 7 — Lane Execution *(applications and practice alongside learning)*

### Abroad/EU lane → [80-lanes-abroad-full-stack](80-lanes-abroad-full-stack/INDEX.md)
1. [Take-home playbook](80-lanes-abroad-full-stack/80.01-take-home-playbook.md) → ship one practice build ([starter prompt](80-lanes-abroad-full-stack/80.15-take-home-starter-prompt.md))
2. [System design EU patterns](80-lanes-abroad-full-stack/80.03-system-design-eu-patterns.md) + [case bank](80-lanes-abroad-full-stack/80.08-system-design-case-bank.md)
3. **Research targets against current vacancies** → [company prep sheets](80-lanes-abroad-full-stack/80.32-company-prep-sheets.md) + [domain primer: healthtech & geospatial](80-lanes-abroad-full-stack/80.34-germany-target-domain-primer.md)
4. **Weekly operating loop + application pipeline** → [Germany Target Engine](80-lanes-abroad-full-stack/80.35-germany-target-engine.md)
5. Project evidence: **Docita** → [resume defense](80-lanes-abroad-full-stack/80.16-docita-resume-defense.md) · [evidence pack](80-lanes-abroad-full-stack/80.17-docita-interview-evidence-pack.md) · [Google-level bank](80-lanes-abroad-full-stack/80.21-docita-google-level-prep.md) · [topic mapping](80-lanes-abroad-full-stack/80.22-docita-tech-topic-mapping.md)
6. Logistics: [comp benchmarking](80-lanes-abroad-full-stack/80.05-comp-eu-benchmarking.md) · [visa playbook](80-lanes-abroad-full-stack/80.06-visa-relocation-playbook.md)

### FAANG lane → [81-lanes-indian-sde-faang (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/INDEX.md)
1. [Complete guide (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/81.01-complete-guide.md) → [LeetCode study plan (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/81.06-leetcode-study-plan.md) (alongside the relevant study phases)
2. [Core CS (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/81.02-core-cs-fundamentals.md) → [advanced topics (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/81.05-advanced-topics.md)
3. Company guides: [Google (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/81.17-google-interview-guide.md) · [Amazon (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/81.18-amazon-interview-guide.md) · [Meta (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/81.19-meta-interview-guide.md) · [Microsoft (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/81.16-microsoft-azure-interview-guide.md)

**Checkpoint 7:** Complete a representative mock, check that resume claims have supporting examples, and submit suitable applications when the role and logistics match. Track feedback and change the next practice block accordingly.

---

## Two Speeds: Full vs Fast

### Full speed — 9–10 weeks (~3 h/day)
A sample plan for filling broad gaps: work through phases 0–5 while practicing phase 6 each week, then increase lane-specific mocks. Adjust the duration after testing your starting skills.

### Focused plan — 4 sample weeks (~2–3 h/day)

| Week | Do | Skip |
| ---- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| 1 | Phase 0 + Phase 1 (skim 1.1–1.2, full 1.3–1.5) + 8 STAR stories | specialist animation or mobile topics unless required |
| 2 | Phase 2.2–2.3 (APIs + data) + **auth track** + start coding patterns | GraphQL unless required by the JD |
| 3 | Phase 2.5 + Phase 3 + one accessibility or tested user flow + assessed coding format | cluster administration unless required |
| 4 | Phase 4 skim (Docker, CI/CD, observability) + Phase 6 drills + Phase 7 mocks; continue suitable applications | monorepo, Content Delivery Network (CDN), chaos |

### Emergency — 1 week
Prioritize the confirmed assessment: one fresh implementation or coding exercise, one relevant design, two mocks, and supported project stories. Review authorization, failure recovery, and the tests for your critical flow. Use the [lane 80 index](80-lanes-abroad-full-stack/INDEX.md) for practical full-stack exercises. One week cannot close every fundamental gap; spend it on the most consequential ones.

---

## Checkpoints — Do Not Skip

Use these as self-assessment checks. A weak result tells you where to practice next; completing the table does not guarantee an employer's decision.

| # | Gate | Pass condition |
| --- | ------------- | ------------------------------------------------------------------------- |
| 0 | Lane chosen | Responsibilities, format, tools, and logistical constraints confirmed |
| 1 | Frontend core | Event-loop ordering puzzle solved live; generic utility written live |
| 2 | Backend core | Multi-tenant auth whiteboarded in 10 min; MVCC explained with example |
| 3 | System design | 2 recorded 45-min designs reviewed against 4-phase rubric |
| 4 | Platform | Deploy pipeline sketched, including failure modes, plus one SLO defined |
| 5 | Quality | Critical-flow tests justified; keyboard behavior and performance measured |
| 6 | Toolkit | Supported ownership stories; fresh problems solved with edge-case tests |
| 7 | Lane | Representative mock reviewed; suitable applications and feedback tracked |

---

## Sample Weekly Rhythm

| Day | Block 1 (90') | Block 2 (60') |
| ------- | ------------------------------------------------ | -------------------------------------------------------- |
| Mon–Thu | Current phase material | Fresh exercise in the confirmed interview format |
| Fri | Catch-up and re-read flagged files | Flashcards from cheat sheets |
| Sat | Timed mock or recorded design | Story rehearsal out loud |
| Sun | Rest · 15-min weekly review against this roadmap | Update tracker |

Use this sample only when you do not already have an active timetable. Do not add its blocks above a personal plan; move its brief weekly review to the scheduled planning block when Sunday is a recovery day.

Trackers: [80.33-weekly-study-tracker](80-lanes-abroad-full-stack/80.33-weekly-study-tracker.md) · [81 daily timer (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/81.11-daily-study-timer.md)

---

## Working Method: Four Habits That Compound

Use these four habits whether you follow a guided phase, a focused week, or a lane playbook. They turn study time into evidence you can explain and defend.

### 1. Follow one work-related question under the hood

When a behavior, failure, or interview answer does not make sense, write down the exact question and trace it. Pick questions next to the job you want: how a request reaches production, why a queue retry duplicated a side effect, or why a database policy failed to block a row. Follow that thread through the canonical chapter, a runnable example, or the source; set aside unrelated trivia until the confirmed interview loop needs it. Start by tracing one failure end to end in [Refund Replay](examples/refund-replay/README.md) or turning a vague design answer into a testable question with the [system design method](30-architecture/30.2-system-design/01-theory/30.2.1.15-how-to-approach.md).

### 2. Keep the 90-minute priority block through the dip

Consistency beats intensity. Reserve 90 minutes of focused work for one difficult, important priority each day and keep that block on the calendar after the novelty fades. Say who you are before you start: "I am a professional; professionals do the work even when they do not feel like it." If a real interview or take-home arrives, replace a lower-priority block instead of stacking hours. Use the [study plan](80-lanes-abroad-full-stack/80.13-study-plan.md) and [weekly review](80-lanes-abroad-full-stack/80.33-weekly-study-tracker.md) to change the budget honestly.

### 3. Practice without a safety net

Feeling fluent after rereading notes is a weak signal. Close the chapter and write everything you remember on a blank page, explain the mechanism aloud without notes, or implement the exercise and its tests before opening the reference. Check what you missed and ask neutrally which assumption failed instead of calling yourself stupid. Make each attempt slightly harder than the real interview. Use the [revision companion](80-lanes-abroad-full-stack/REVISION.md), [mock interview script](80-lanes-abroad-full-stack/80.30-mock-interview-script.md), and [checkpoints](#checkpoints--do-not-skip) as the feedback loop.

### 4. Build where your obsessions overlap

Skills compound when they intersect. Map the areas that pull you in, such as typed product interfaces, PostgreSQL reliability, and payment or healthcare workflows, then ask which neighboring area each new rabbit hole touches. Let that overlap choose the next project, proof, or chapter. Someone who can connect the interface, the transaction, and the failure path is harder to replace than someone who studied each in isolation. That overlap is an unfair advantage: a combination that is easy to explain, hard to copy, and useful to the role. Record the intersections you notice in the [weekly study tracker](80-lanes-abroad-full-stack/80.33-weekly-study-tracker.md) and choose one adjacent question for the next week.

---

## Where Everything Lives (final structure)

```text
software-developer-bible/
├── ROADMAP.md ← you are here
├── INDEX.md ← navigation to stacks, lanes, and projects
├── 00-strategy/ ← resume · STAR · HR · communication
├── 10-frontend/ ← browser and internet → programming → HTML and CSS → JavaScript → TypeScript → React → Next.js (+ forms, animation, mobile)
├── 20-backend/ ← 11 sub-stacks:
│ ├── 20.1-node.js runtime internals
│ ├── 20.2-nestjs framework
│ ├── 20.3-rest-apis HTTP API contracts (fundamentals → production → advanced)
│ ├── 20.4-database Postgres + Prisma (Redis lives in caching)
│ ├── 20.5-security/01-auth/ the auth learning track
│ ├── 20.6-microservices single home for distributed patterns (+ event-driven, gRPC streaming)
│ ├── 20.7-graphql
│ ├── 20.8-caching cache patterns + Redis fundamentals + advanced Redis
│ ├── 20.9-message-brokers Kafka vs RabbitMQ models, delivery semantics, DLQs
│ ├── 20.12-ai-engineering LLM architecture · evals · governance
│ └── 20.13-java Java + Spring Boot
├── 30-architecture/
│ ├── 30.1-design-patterns
│ ├── 30.2-system-design/ 01-theory + 02-case-studies
│ └── 30.3-infra-patterns/ ops-only: retries, idempotency, health checks…
├── 40-platform/ ← Docker → Kubernetes → CI/CD → observability → build tools → Git → serverless → monorepo → 12-factor → CDN → reverse proxy → IaC
├── 50-quality/ ← testing · a11y · performance · production engineering
├── 60-realtime/ ← WebSockets and Server-Sent Events (SSE) (the only realtime home)
├── 70-interview-toolkit/ ← coding patterns · behavioral depth · cheat sheets
├── 80-lanes-abroad-full-stack/ ← EU lane: playbooks · Docita pack · Germany cluster
└── 81-lanes-indian-sde-faang/ ← FAANG lane
```

---

## Navigation

[ INDEX.md](INDEX.md) · [README](README.md) · Lane indexes: [Abroad and EU](80-lanes-abroad-full-stack/INDEX.md) · [Indian SDE and FAANG (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/INDEX.md)

*Updated January 2027. Use the linked stack indexes for the current learning flow.*
