type HoldDetails = {
  bookingId: string;
  slotId: string;
  pricePaise: number;
  expiresAt: number;
};

export type Booking = HoldDetails & (
  | { status: "held" | "expired" }
  | { status: "confirmed"; paymentId: string }
);

export type VerifiedPayment = {
  bookingId: string;
  paymentId: string;
  amountPaise: number;
  currency: string;
};

type PaymentDecision =
  | { outcome: "confirmed" | "already-confirmed"; booking: Booking }
  | {
      outcome: "review";
      booking: Booking;
      reason: "hold-expired" | "payment-mismatch" | "additional-payment";
    };

export function createHold(details: HoldDetails): Booking {
  if (
    !details.bookingId.trim() ||
    !details.slotId.trim() ||
    !Number.isSafeInteger(details.pricePaise) ||
    details.pricePaise < 1 ||
    !Number.isSafeInteger(details.expiresAt)
  ) {
    throw new RangeError("A hold requires a booking, slot, positive price and expiry.");
  }

  return { ...details, status: "held" };
}

/** The payment adapter verifies identity and capture before calling this function. */
export function applyVerifiedPayment(
  booking: Booking,
  payment: VerifiedPayment,
  processedAt: number,
): PaymentDecision {
  if (!Number.isSafeInteger(processedAt)) {
    throw new RangeError("Use a valid processing timestamp in milliseconds.");
  }

  if (
    payment.bookingId !== booking.bookingId ||
    !payment.paymentId.trim() ||
    payment.amountPaise !== booking.pricePaise ||
    payment.currency !== "INR"
  ) {
    return { outcome: "review", booking, reason: "payment-mismatch" };
  }

  if (booking.status === "confirmed") {
    return payment.paymentId === booking.paymentId
      ? { outcome: "already-confirmed", booking }
      : { outcome: "review", booking, reason: "additional-payment" };
  }

  if (booking.status === "expired" || processedAt >= booking.expiresAt) {
    return {
      outcome: "review",
      booking: { ...booking, status: "expired" },
      reason: "hold-expired",
    };
  }

  return {
    outcome: "confirmed",
    booking: { ...booking, status: "confirmed", paymentId: payment.paymentId },
  };
}
