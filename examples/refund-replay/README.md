---
layout: page
title: Refund Replay
---

# Refund Replay

**A $25 refund produced two receipts. The worker reported success.** Kill the worker between the provider commit and the local save, then replay the same refund. Which system can tell you what the customer received?

[Open the offline viewer](demo.html) or download that single HTML file from GitHub and open it locally. Switch the retry delay from 23 to 24 hours. The browser displays database observations from 24 recorded runs. The command below reproduces them with fresh processes.

![Recorded run at hour 23. One policy refunds $50 while two others refund $25.](preview.png)

## Reproduce it in a minute

Use Node.js 24 on macOS or Linux. No install, accounts, payment credentials or network calls are needed. From the repository root, run these commands.

~~~sh
cd examples/refund-replay
node replay.mjs committed 23 delivery
node replay.mjs committed 23 refund
node replay.mjs committed 24 refund
node replay.mjs committed 24 guard
node --test replay.test.mjs
~~~

The first command should show one receipt before restart and two after it. The worker knows about only the second receipt. The last command runs all 24 combinations and compares the freshly observed records with the viewer, then checks the intended behavior independently.

## What survives a crash?

The [driver](replay.mjs) starts one worker, stops it at a chosen boundary, inspects the two ledgers and starts a fresh worker for redelivery. Each scenario uses its own temporary directory. The first child terminates itself with SIGKILL. The second child inherits no application memory. Both open the same two database files.

| Stop the worker | Provider receipts at restart | Local state |
| -------------------------------------------------------------- | ---------------------------- | ----------- |
| `before` the request | 0 | Sending |
| `inside` the provider transaction, after insertion | 0 after rollback | Sending |
| `committed` at the provider, before the worker saves a receipt | 1 | Sending |
| `saved` locally, before acknowledging the job | 1 | Settled |

The [provider](provider.mjs) stores the receipt and its lookup key in one SQLite transaction. An **idempotency key** lets a repeated request recover the original receipt while that key is retained. Reusing the key with a changed amount or invoice raises a conflict. In this model, keys expire exactly 24 logical hours after the first commit. Receipts remain. This is an experiment setting. Verify a real provider's contract separately.

The [worker](worker.mjs) tries three policies. The table shows the total recorded for a single $25 request when the provider committed before the crash.

| Policy | At hour 23 | At hour 24 |
| ----------------------------------------------------------------- | ---------- | -------------------- |
| `delivery` creates a new key on each attempt | $50 | $50 |
| `refund` keeps the tenant and refund ID stable | $25 | $50 |
| `guard` also pauses unresolved work when the key may have expired | $25 | $25, held for review |

**The dangerous case is a local success beside a duplicate payment.** A retry can finish normally while the provider has already recorded the first effect. Keeping one key helps until the provider forgets it. A worker cannot infer the provider's history from its own “sending” state.

The guard avoids a second commit in these runs. It pauses three cases, including two where no receipt exists. A reviewer must establish the original outcome before authorizing a new send. The worker has no privileged read of the provider ledger. Only the experiment observer has that view.

## Turn this into your own engineering sample

Start from the [tests](replay.test.mjs). Keep the counterexample that produces two receipts. A test suite that only checks worker success would miss the bug.

1. **First 30 minutes.** Draw the two database timelines before running anything. Predict the result of each command. Run the commands, compare receipts with worker state, and explain your biggest prediction error.
2. **Next 60 minutes.** Implement a read-only reconciliation lookup for held refunds in a separate branch. Model a matching receipt, a mismatch, an unavailable provider and a result that may still be stale. Write a failing test first. Preserve an unknown state on inconclusive evidence. A reviewer should be able to rerun your change with one command.
3. **Next session.** Race two independent workers on the same refund. Use a barrier so both reach the critical section before either can finish. Introduce a second tenant reusing the refund ID. Assert the final ledger entries, amounts and ownership. Avoid timing sleeps.
4. **Interview drill.** Give a 90-second explanation. Show a failure, the repair, a remaining risk and one user-visible decision. Then answer what would change if the provider offered no lookup and kept keys for an unknown duration.

Share the exact change you made, a test that fails without it and one observed result. Credit the starting example. Keep local results separate from production impact, customer adoption or claims of exactly-once delivery.

## Next drill: RetryLab

The [SlotLedger starter](../slotledger/lab/retrylab/README.md) carries the same failure into a TypeScript worker exercise called RetryLab. One refund produces two receipts after a timeout; the faulty starter passes 3 checks and fails 8. Use it for a second practice block after you can explain why the retry key expires at hour 24 here. RetryLab adds simultaneous deliveries, tenant-local identifiers, payload conflicts and a restart with no shared memory.

## Scope and further reading

This model exercises real process exits, transactions and file recovery. It simulates the queue, provider and passage of time. The provider runs inside the worker process with an independent database, so a crash during its transaction also kills the provider code. There is no remote network, live payment, simultaneous delivery, clock skew or completed reconciliation service here.

Run `node replay.mjs` for the full matrix. After an intentional model change, inspect the results, run `node replay.mjs --record` to refresh the embedded data and rerun the tests. Update the screenshot if the depicted run changes.

- [Retry and idempotency deep dive](../../30-architecture/30.3-infra-patterns/02-failure-and-recovery/30.3.2.06-idempotency-retry-deep-dive.md) explains the recovery rules.
- [Transactional outbox](../../20-backend/20.6-microservices/03-data-and-consistency/20.6.3.06-transactional-outbox.md) explains what the local transaction can guarantee.
- [Resume evidence](../../00-strategy/00.02-resume-tips.md) connects a reproducible change to an interview claim.
