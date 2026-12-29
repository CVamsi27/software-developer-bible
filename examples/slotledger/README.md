---
layout: page
title: SlotLedger starter
---

# SlotLedger starter

SlotLedger helps independent music schools sell paid trial lessons. This starter contains the booking decision for one synthetic lesson. Use it to learn the rules before adding the browser, database and server.

## Run the first slice

Copy this starter directory into your own SlotLedger repository before building features or adding pilot configuration. Use Node.js 24.12 or newer. To try the original starter from the Bible checkout, run these commands.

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

## Week 1 · Own the booking rules

1. Write down what should happen when payment arrives one millisecond before expiry, at expiry and twice for the same booking.
2. Run the test suite. Trace the decision you predicted on paper.
3. Add a cancellation test for an unconfirmed booking and a replay after cancellation. Implement the transition using the same clock and state rules.
4. Save the failing output, passing output and one changed-case result.

**Pass when** attempting to cancel a confirmed booking leaves it confirmed and directs staff to the refund workflow. A late capture creates a review outcome.

## Week 2 · Build mobile booking

1. Add `apps/web` with React and TypeScript. Show school, lesson, teacher, price and timezone.
2. Populate the slot picker from a fixture data source with loading, empty and retry states.
3. Write a test that finishes an older search after a newer one. Test switching dates while the old request fails.
4. Use a phone-width viewport and keyboard to complete a simulated booking.

**Pass when** the current date owns its results, and the parent can see the price and choose a slot without contacting staff.

## Week 3 · Give the school a workspace

1. Add `apps/api` and a PostgreSQL migration directory. Run the migration against a fresh local database.
2. Seed two fictional schools. Let an authorized staff member publish slots for one paid trial.
3. Verify tenant and customer isolation on the authenticated API. Run integration tests for allowed reads, cross-school reads, another customer's booking, and a reused connection with no tenant context.
4. Connect the parent-facing slot list to a guest route for the published trial. Check that it exposes the lesson details, price and availability for the school in the link. Keep staff and booking records behind authorization.

**Pass when** staff can publish a trial, the parent sees its slots, and the restricted database role keeps the schools isolated.

## Week 4 · Keep the last slot safe

1. Make PostgreSQL the authority for a hold. Put the slot lock, stale-hold handling and write in the same transaction.
2. Run two requests on independent database connections for the same slot. Assert one active booking in the database.
3. Check identical retries and changed-slot reuse of an idempotency key.
4. Save before-and-after query plans for the same seeded data. If you add Redis, check that its outage leaves the hold decision available.

**Pass when** one successful response corresponds to one active booking and retries return the prior result without creating another hold.

## Week 5 · Add test checkout and payment review

1. Start with simulated events. Verify the capture before calling the domain. Store the confirmation and notification work in the same transaction.
2. Test an unpaid expiry, payment replay, out-of-order events and a worker crash after the receiver accepts a notice.
3. Connect hosted test checkout. Bind the provider reference to the booking and quoted amount. Use a booking-scoped credential to load status from the server after refresh or checkout return.
4. Add a staff view for late and mismatched payments. Test that status access for one booking cannot read another booking.

**Pass when** one eligible capture confirms the lesson, late or mismatched captures are visible to staff, and a retried notification has one receiver-side effect.

## Week 6 · Rehearse the pilot

1. Set up the product from an empty checkout and database. Document the command, migration and synthetic seed.
2. Ask a second person to publish a trial, book from their phone and find a payment awaiting review.
3. Stop the worker, confirm a synthetic booking, inspect the backlog and restore delivery.
4. Rehearse the school’s refund workflow in the provider's test mode. Check payment ownership, policy text and the support contact before any live money.
5. Collect feedback from schools who already sell trials and present the same priced offer to two of them.

**Pass when** a second person can run the workflow, the payment results agree with the provider log, and you have evidence to decide whether to run a paid pilot.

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
