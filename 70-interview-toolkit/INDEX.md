# Interview Toolkit

> **Study time:** ≈ 6 h 38 m of reading (41 files, ~10 min average).
> **Behavioral, coding patterns, cheat sheets** — the "last-mile" stack. Use it to turn studied mechanisms and real work into explanations you can test. Shared by both the [indian-sde-faang lane (repository)](https://github.com/CVamsi27/software-developer-bible/blob/main/81-lanes-indian-sde-faang/INDEX.md) and the [abroad-full-stack lane](../80-lanes-abroad-full-stack/INDEX.md).
>
> 41 files across 3 sub-stacks.

[![Files](https://img.shields.io/badge/files-41-blue)](../INDEX.md)
[![Sub-stacks](https://img.shields.io/badge/sub--stacks-3-green)](#the-3-sub-stacks-in-study-order)
[![Status](https://img.shields.io/badge/status-complete-brightgreen)](#)

---

## Reading Passes

1. **Explain a real decision.** Read behavioral chapters after the [STAR method](../00-strategy/00.03-star-method.md). Identify the constraint, your action, collaborators, and observed outcome.
2. **Explain retained state.** Follow the coding-pattern `INDEX.md`. Draw one small trace, state why a candidate can be discarded or a state reused, and check boundary cases before optimizing.
3. **Connect the parts of a system.** Use the reference sheets to follow execution, validation, rendering, a backend operation, and deployment. Return to the linked owner chapter when a component's role is unclear.
4. **Test recall separately.** Each category ends with its own `REVISION.md` companion. Use it after the reading pass, then revisit the source of any missing explanation.

## The 3 Sub-Stacks (in study order)

| Order | Sub-stack | Files | Topics |
| ----: | ------------------------------------------------ | ----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1 | [Behavioral](70.1-behavioral/INDEX.md) | 5 | Stakeholder stories, leadership questions, judgment and ambiguity, system-design behavioral, and anti-pattern drills (Situation, Task, Action, and Result (STAR) and Human Resources (HR) basics live in [00-strategy](../00-strategy/INDEX.md)) |
| 2 | [Coding Patterns](70.2-coding-patterns/INDEX.md) | 22 | Sliding window, two pointers, Breadth-First Search (BFS) and Depth-First Search (DFS), shortest paths, dynamic programming (DP), heap, trie, union find, backtracking, linked lists, and matrix simulation |
| 3 | [Cheat Sheets](70.3-cheatsheets/INDEX.md) | 7 | JavaScript, TypeScript, React and Next.js, backend, system design, Docker, Kubernetes, and CI/CD, and Structured Query Language (SQL) and data modeling |

---

## Category Map

| Category | What it covers | When to use |
| ------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| **Behavioral** | STAR answers, stakeholder and judgment stories, leadership principles, "tell me about a time..." | Use when the employer asks about past work or judgment |
| **Coding Patterns** | Algorithm mechanisms — retained windows, traversal state, recurrence, ordered candidates, and numeric contracts | Select practice from the role's actual coding format and constraints |
| **Cheat Sheets** | Focused references connecting each component to its purpose | Last-minute review the morning of |

---

## Choose a Route for the Time Available

For a planned interview, use the employer's stated format to choose the relevant category, read its learning flow, and practice explanations from your own work.

For an imminent interview, review familiar mechanisms, the results of your own stories, and a small traced example; adding a new topic at the last moment is not a substitute for understanding it. Naming an algorithm pattern is only a starting hypothesis — check its invariant, the condition that must remain true at each step, against the input constraints before treating it as a solution.

## Senior backend coding rounds

Ten callers get the right fee. Did the service calculate it once or ten times? A test that checks only the return values cannot tell. In a practical coding round, make the hidden work observable.

Pick one row. Implement the first request with standard library tools, then introduce the follow-up. Write a test that breaks the first solution before changing it. Open the linked material after your attempt.

| First request | Follow-up | What the test should show |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| [Cache a slow quote](../20-backend/20.8-caching/20.8.04-interview-questions.md#ten-callers-and-one-slow-quote) | Ten requests overlap on one cold key. A different key arrives. Then the first load fails. | Count one load for the first key. The second key finishes independently. All ten see the error and a later request can retry. |
| [Fetch a batch in input order](../10-frontend/10.1-javascript/03-async-concurrency/10.1.3.06-bounded-concurrency.md) | Allow two active jobs. Hold job A and finish B before A. | C starts after B finishes, while A is still running. Peak concurrency stays at two and the results come back in A, B, C order. |
| [Limit active database calls](../30-architecture/30.2-system-design/01-theory/30.2.1.19-resilience-patterns-deep-dive.md#2-refuse-work-the-system-cannot-serve) | One slot remains. A client takes it and disconnects while its query ignores cancellation. | The next call is rejected until the query releases its resources. A second cleanup signal cannot free the slot twice. |
| [Rate-limit each tenant](../20-backend/20.3-rest-apis/04-edge-and-scale/20.3.4.01-rate-limiting.md#3-trace-fractional-refill-correctly) | Empty a bucket that earns one token per second. Try again after 400 ms and 600 ms more. | The first retry fails and the second succeeds. A different tenant can still use its own budget. Drive the clock explicitly. |
| [Retry a refund](../examples/refund-replay/README.md) | The provider commits, the worker crashes before saving the reply, and the job returns with a new delivery ID. | Count receipts and money moved across restart. Repeat after the provider forgets the key and explain when to pause for reconciliation. |

Finish by changing the scope. If two processes now handle requests, identify which state they share, which guarantee each process can still enforce locally and which test would expose the difference.

### Build a worker that can restart

A delivery updates stock while an earlier job is still running. That job fails and the broker sends both back. Try one round on its own or carry your implementation through the [full exercise](../20-backend/20.9-message-brokers/20.9.04-interview-questions.md#senior-coding-rounds).

| First request | Follow-up | What the test should show |
| -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [Schedule jobs by key](../20-backend/20.9-message-brokers/20.9.04-interview-questions.md#schedule-jobs-by-key) | Block the first job for A. Queue another A and an independent B. | B can start. The second A waits for the first. A busy key gives others a turn. |
| [Drain a full queue](../20-backend/20.9-message-brokers/20.9.04-interview-questions.md#drain-a-full-queue) | Stop intake with work still queued. Close twice and fail the last task. | Rejected work never starts. Both callers wait for accepted jobs to settle. |
| [Track a partition checkpoint](../20-backend/20.9-message-brokers/20.9.04-interview-questions.md#track-a-partition-checkpoint) | Finish records out of order and change owners while a callback is pending. | Progress stops at the first unfinished record. A stale callback cannot move the new owner's position. |
| [Apply a stock delta](../20-backend/20.9-message-brokers/20.9.04-interview-questions.md#apply-a-stock-delta) | Deliver a sale before the goods arrive. Retry and reuse an event ID with different data. | A gap remains repairable. A duplicate changes nothing. A conflicting event raises an error. |
| [Restart after a partial batch](../20-backend/20.9-message-brokers/20.9.04-interview-questions.md#restart-after-a-partial-batch) | Save B, fail A and reopen the database with a fresh worker. | A catches up, B stays unchanged and the next position advances past the batch. |

## Cross-References

- [00 — Strategy](../00-strategy/INDEX.md) — STAR method, communication, and resume (do this first)
- [Coding Patterns INDEX](70.2-coding-patterns/INDEX.md) — learning passes and mechanism owners
- [Behavioral INDEX](70.1-behavioral/INDEX.md) — STAR, leadership, and judgment
- [Cheat Sheets INDEX](70.3-cheatsheets/INDEX.md) — one-pagers for each stack

---

## Docita Anchor

The toolkit converts knowledge into stories, and [docita](https://github.com/CVamsi27/docita) can supply artifacts to inspect: decision records, including reversals and deferrals, as possible decision-writing evidence, runbooks and playbooks as documented operational procedures, and utilities that may illustrate a particular implementation.

Check authorship and execution records before claiming personal experience; an artifact alone does not prove an incident or deployment happened.

---

## Navigation

[← Previous: Quality](../50-quality/INDEX.md) · [Back to Index](../INDEX.md) · [Next: Abroad Full-Stack Lane →](../80-lanes-abroad-full-stack/INDEX.md)
