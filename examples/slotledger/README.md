---
layout: page
title: SlotLedger starter
---

# SlotLedger starter

SlotLedger helps independent music schools sell paid trial lessons. This starter contains the booking decision for one synthetic lesson. Use it to learn the rules before adding the browser, database and server.

## Run the first slice

**For the six-week project, open the [full lab setup](../../dedicated-roadmap.html).** Run the session commands in the full SlotLedger repository. This small example only has the domain demo and the optional RetryLab exercise.

For a quick look at the booking rules, use Node.js 24.12 or newer in the Bible checkout.

```bash
cd examples/slotledger
npm test
npm run demo
npm ci
npm run typecheck
```

Expect six passing tests. The demo prints `confirmed` just before expiry, `review` at expiry, and `already-confirmed` for a repeated receipt.

- `src/booking.ts` models one hold and decides what to do with an already verified payment.
- `src/demo.ts` supplies the same synthetic booking to three scenarios.
- `test/booking.test.ts` tests the deadline, retries, conflicting receipts and bad input.

Money is stored in integer paise. Time is passed as milliseconds so tests can exercise an exact deadline. The provider adapter and database transaction belong in later weeks.

## Continue in the full project

The [six-week roadmap](../../dedicated-roadmap.html) uses S1 through S36. Each week includes five builds, a cumulative review and one isolated senior mastery check (`npm run test:senior -- week-N`). See the weekly senior checks section in the [six-week roadmap](../../dedicated-roadmap.html) for what each suite proves. Run `npm run next` in SlotLedger to resume. Compare the example only after making a prediction and trying your own code. School interviews, hosted checkout and pilot work are optional extensions.

## RetryLab · one refund, two receipts

Continue the payment-reliability thread with [RetryLab](lab/retrylab/README.md), a 60-minute technical-depth exercise included in this starter. Run it from this directory:

```bash
npm run retrylab:demo
npm run retrylab
```

The deliberately faulty worker passes 3 checks and fails 8, so you start with a real duplicate-refund failure. `npm test` and `npm run typecheck` remain green; `npm run retrylab:check` verifies the starter state without treating the learner failures as a broken repository. Finish the worker, add a twelfth test, then defend the design with the changed-failure questions in the guide.

## Prepare a project sample for interviews

Publish a synthetic demo or a short recording and one link to the relevant test or pull request. Include the setup command and a brief architecture diagram that follows a request from the browser to the database. Show one failure case, the check you used and the design decision it changed. Describe your own contribution and label fixture, provider test-mode and pilot results accurately. Check that a reviewer can open every link without seeing customer data or credentials.

Use the role matches in the [six-week roadmap](../../dedicated-roadmap.html) to choose one artifact for each application. For an API role, show the request trace and authorization test. For a frontend role, show the mobile flow and stale-response test. During the walkthrough, rerun one check and explain what would happen if you changed one assumption.

See the [product brief](../../slotledger-product.html) for the screen states, pilot design and price experiment.
