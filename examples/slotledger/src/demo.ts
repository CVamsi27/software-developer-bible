import { applyVerifiedPayment, createHold } from "./booking.ts";

const expiresAt = Date.parse("2026-12-17T10:05:00Z");
const sample = createHold({
  bookingId: "SL-001",
  slotId: "piano-1630",
  pricePaise: 60_000,
  expiresAt,
});
const payment = {
  bookingId: sample.bookingId,
  paymentId: "sample-payment-1",
  amountPaise: sample.pricePaise,
  currency: "INR",
};
const onTime = applyVerifiedPayment(sample, payment, expiresAt - 1);
const atExpiry = applyVerifiedPayment(sample, payment, expiresAt);
const replay = applyVerifiedPayment(onTime.booking, payment, expiresAt + 1);

console.log("One millisecond before expiry:", onTime.outcome);
console.log("At expiry:", atExpiry.outcome);
console.log("Replayed confirmation:", replay.outcome);
