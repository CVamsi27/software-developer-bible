import assert from "node:assert/strict";
import test from "node:test";
import { applyVerifiedPayment, createHold } from "../src/booking.ts";

const deadline = Date.parse("2026-12-17T10:05:00Z");
const hold = createHold({
  bookingId: "SL-001",
  slotId: "piano-1630",
  pricePaise: 60_000,
  expiresAt: deadline,
});
const payment = {
  bookingId: "SL-001",
  paymentId: "sample-payment-1",
  amountPaise: 60_000,
  currency: "INR",
};

test("an eligible payment confirms the booking one millisecond before expiry", () => {
  const result = applyVerifiedPayment(hold, payment, deadline - 1);
  assert.equal(result.outcome, "confirmed");
  assert.equal(result.booking.status, "confirmed");
  assert.equal(hold.status, "held");
});

test("a payment at the exact deadline needs review", () => {
  const result = applyVerifiedPayment(hold, payment, deadline);
  assert.equal(result.outcome, "review");
  assert.equal(result.booking.status, "expired");
  assert.ok("reason" in result && result.reason === "hold-expired");
});

test("replaying the same payment after expiry preserves the original confirmation", () => {
  const first = applyVerifiedPayment(hold, payment, deadline - 1);
  const replay = applyVerifiedPayment(first.booking, payment, deadline + 10);
  assert.equal(replay.outcome, "already-confirmed");
  assert.equal(replay.booking, first.booking);
});

test("a second payment for a confirmed booking goes to review", () => {
  const first = applyVerifiedPayment(hold, payment, deadline - 1);
  const second = applyVerifiedPayment(first.booking, {
    ...payment,
    paymentId: "sample-payment-2",
  }, deadline - 1);
  assert.equal(second.outcome, "review");
  assert.ok("reason" in second && second.reason === "additional-payment");
  assert.equal(second.booking, first.booking);
});

test("a wrong booking reference, amount, or currency never confirms the hold", () => {
  for (const invalid of [
    { ...payment, bookingId: "another-booking" },
    { ...payment, amountPaise: 60_001 },
    { ...payment, currency: "USD" },
  ]) {
    const result = applyVerifiedPayment(hold, invalid, deadline - 1);
    assert.equal(result.outcome, "review");
    assert.ok("reason" in result && result.reason === "payment-mismatch");
    assert.equal(result.booking, hold);
  }
});

test("a malformed hold or processing timestamp is rejected", () => {
  assert.throws(() => createHold({
    bookingId: "SL-002", slotId: "piano-1630", pricePaise: 12.5, expiresAt: deadline,
  }), RangeError);
  assert.throws(() => createHold({
    bookingId: "SL-002", slotId: "piano-1630", pricePaise: 60_000, expiresAt: NaN,
  }), RangeError);
  assert.throws(() => applyVerifiedPayment(hold, payment, Infinity), RangeError);
});
