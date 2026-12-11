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
3. Connect the parent-facing slot list to the database. Keep school and teacher identity scoped to the booking link.
4. Run integration tests for a staff member’s own records, a second school's records, and a reused connection with no tenant context.

**Pass when** staff can publish a trial, the parent sees its slots, and the restricted database role keeps the schools isolated.

## Week 4 · Keep the last slot safe

1. Make PostgreSQL the authority for a hold. Put the slot lock, stale-hold handling and write in the same transaction.
2. Run two requests on independent database connections for the same slot. Assert one active booking in the database.
3. Check identical retries and changed-slot reuse of an idempotency key.
4. Save before-and-after query plans for the same seeded data. Check that a Redis outage leaves the hold decision available.

**Pass when** one successful response corresponds to one active booking and retries return the prior result without creating another hold.

## Week 5 · Add test checkout and payment review

1. Add a hosted checkout adapter in the provider's test mode. Bind the provider reference to the booking and quoted amount.
2. Verify captures in the server adapter before calling the domain. A browser redirect prompts a status check.
3. Store the confirmation and notification work together. Add a staff view for late and mismatched payments.
4. Test an unpaid expiry, payment replay, out-of-order events and a worker crash after the receiver accepts a notice.

**Pass when** one eligible capture confirms the lesson, late or mismatched captures are visible to staff, and a retried notification has one receiver-side effect.

## Week 6 · Rehearse the pilot

1. Set up the product from an empty checkout and database. Document the command, migration and synthetic seed.
2. Ask a second person to publish a trial, book from their phone and find a payment awaiting review.
3. Stop the worker, confirm a synthetic booking, inspect the backlog and restore delivery.
4. Rehearse the school’s refund workflow in the provider's test mode. Check payment ownership, policy text and the support contact before any live money.
5. Collect feedback from schools who already sell trials and present the same priced offer to two of them.

**Pass when** a second person can run the workflow, the payment results agree with the provider log, and you have evidence to decide whether to run a paid pilot.

See the [product brief](../../slotledger-product.html) for the screen states, pilot design and price experiment, and the [engineering roadmap](../../dedicated-roadmap.html) for the weekly lab references.
