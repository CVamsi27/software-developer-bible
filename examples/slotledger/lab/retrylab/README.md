# RetryLab · One refund, two receipts

A customer requested a single refund. The worker timed out, the queue delivered the job again, and support can see two receipts. **Can you explain how every individual component appeared to work and the customer still got two refunds?**

This is your technical-depth exercise for TypeScript, Node.js and PostgreSQL. Use one interview practice block. Keep applications, interview deadlines and recruiter replies on their existing schedule. All events here are synthetic. The provider is in memory, no external accounts or money are involved, and a new worker instance simulates loss of process state.

The starter in [`worker.ts`](worker.ts) is intentionally faulty. The learner run starts with **3 passing checks and 8 failing checks**. The meta-test [`../retrylab.test.ts`](../retrylab.test.ts) asserts that starter state so the normal starter checks stay green while `npm run retrylab` shows your real progress.

## First session · 60 minutes

**Minutes 0–10.** Read [the starter](worker.ts) and [the two deliveries](demo.ts). Predict both traces on paper, including sends, commits and receipts. Run these from `examples/slotledger` with Node 24 or newer. The starter already has its dependencies installed after `npm ci`.

```bash
npm run retrylab:demo
npm run retrylab
```

The starter deliberately passes 3 checks and fails 8. The demo can show internal provider events. Your worker sees only a reply or an exception. Circle the first point where those views diverge.

**Minutes 10–35.** Make a fresh attempt at the body of `makeWorker` in [`worker.ts`](worker.ts). Start with the lost reply across a restart. For each change, predict which tests will change and why. Work without generated code for this first attempt. Read the provider contract and use the debugger. You can run one case at a time.

```bash
node --test --test-name-pattern="restart" lab/retrylab/lab.test.ts
node --test --test-name-pattern="simultaneous|shared" lab/retrylab/lab.test.ts
```

**Minutes 35–50.** Run [all tests](lab.test.ts). Resolve concurrency, failure recovery, payload conflicts and tenant isolation. If stuck, ask for one counterexample to your current reasoning. Keep your failed attempt and record what you learned. Leave the supplied tests and [provider](provider.ts) intact.

**Minutes 50–60.** Add a twelfth test of your own. Show that a deliberately broken version fails it. Record a 90-second explanation of the bug, the smallest repair and the first assumption that would break it. If time expires, keep the smallest failing case for the next practice block.

## Contract

- A tenant chooses a refund ID for each separate refund. One order can have multiple partial refunds. IDs may include punctuation and may recur in different tenants. Each queue delivery gets a new delivery ID.
- Repeating the same logical refund with the same order and amount must return the original receipt. Reusing that identity for a different order or amount must reject with `Conflict`. Requests are immutable.
- A provider call takes a request and a string key. It atomically stores the first committed payload and receipt for that key. The same key and payload replay the receipt. A different payload under a committed key conflicts. Keys are global and retained throughout this exercise.
- A timeout can occur before or after a commit. Propagate it. Only the queue initiates another delivery. Never generate a fake receipt. Let a subsequent delivery recover.
- Simultaneous identical calls on one worker should send one request. Successful repeats in the same worker should be free. A rejected call must allow later recovery. Different workers have no shared application memory.
- Pass all checks without sharing module state between workers, adding sleeps, serializing unrelated refunds or inspecting the provider's trace inside the worker.

## The harder interview

Once your tests pass, close the editor and draw the timeline again from memory. Explain what the operator should see when a refund might have happened. Then change one fact at a time.

1. The provider expires keys after 24 hours. A retry arrives on day three. Which old assumption did you rely on? What evidence would make another send safe?
2. The provider offers neither keys nor a status lookup. Construct two executions that look identical to your worker and require different actions. What can your system honestly promise? Give support a safe next step.
3. A refund stays pending for an hour. A second tenant submits a different refund. What state grows, how do you limit it, and what work can still proceed?

## Six weeks of engineering depth

Use four existing 45–60 minute practice blocks each week. Build a minimal version, force a failure, repair it with a test, then defend it with one changed condition. Spend the first 25 minutes of each block making your own prediction and attempt. Read the linked reference after the attempt. Use AI to challenge your reasoning or review the smallest patch. Rebuild the tricky part independently the following day.

| Week | Build or investigate | Evidence to keep |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 1 · Retries | Finish this worker, then rebuild it from a blank file. Change the retention rule. [Retry design](../../../../30-architecture/30.3-infra-patterns/02-failure-and-recovery/30.3.2.06-idempotency-retry-deep-dive.md) | Two annotated timelines, 11 passing checks, your regression and an example of an unsafe retry. |
| 2 · Runtime | Write a bounded async worker pool with no queue library. Test it with manually released promises. Pause one job, reject a second and cancel one waiting job. [Node event loop](../../../../20-backend/20.1-node.js/01-runtime-and-async/20.1.1.01-event-loop.md) | A trace proving the concurrency cap, progress after rejection and no start for a cancelled queued job. |
| 3 · SQL | Using two local PostgreSQL sessions and synthetic rows, race two inserts for the same refund. Change one amount, then abort one transaction. [Transactions](../../../../20-backend/20.4-database/03-transactions-and-replication/20.4.3.01-transactions.md) | A repeatable two-session script, the blocking query and the final rows. Explain where the database guarantee ends. |
| 4 · Recovery | Save a refund request and outbox record together. Stop a separate worker immediately after the simulated provider commit and before local acknowledgment. Restart it. [Outbox](../../../../20-backend/20.6-microservices/03-data-and-consistency/20.6.3.06-transactional-outbox.md) | A crash test and recovery log. Show attempts, commits and unresolved outcomes separately. |
| 5 · Debugging | In a separate scratch example, run a three-attempt wrapper over a three-attempt mock SDK. Predict traffic before checking it with the project's retry probe. Read its collector and trace a late send. [Retry patterns](../../../../30-architecture/30.3-infra-patterns/02-failure-and-recovery/30.3.2.02-retry-patterns.md) | A failing budget test, a passing recovery test and a one-page analysis of which layer owns retries. |
| 6 · Product | Build one React support screen for the same simulated incident. Resolve requests out of order, change tenants while a reply is in flight, and decide when an operator can safely act. [Query state](../../../../10-frontend/10.3-react/03-advanced-hooks-and-patterns/10.3.3.07-tanstack-query.md) | A keyboard-usable view, a regression for a stale response, and a three-minute walkthrough that starts with the user's problem. |

## Measure your own progress

For each unfamiliar case, record **prediction → failing example → fix → changed constraint → explanation**. Use the [STAR method](../../../../00-strategy/00.03-star-method.md) and [interview rubric](../../../../70-interview-toolkit/70.1-behavioral/INDEX.md). Leave untouched skills unassessed. An independent solution to the normal case earns 2. A 3 requires handling a new constraint unaided and explaining the trade-offs.

At the end, try a 45-minute cold exercise with a different domain, such as duplicate shipping labels. Keep only the problem statement. If you struggle, return to the smallest mechanism that failed. The exercise is practice. Describe any results as local experiments and reserve professional claims for work you actually did.

## Related reading

- [Diagnose a duplicate refund with Refund Replay](../../../refund-replay/README.md) for the SQLite crash-boundary experiment and 24 recorded runs.
- [SlotLedger starter](../../README.md) for the booking rules and 42-day study path.
- [Resume tips](../../../../00-strategy/00.02-resume-tips.md) for turning a reproducible failure into an honest interview claim.
