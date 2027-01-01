// Track a single nonempty fetch for one partition with no earlier work outstanding.
// The client supplies the position after the fetch. This code never commits it.
export function partitionBatch(offsets, nextPosition) {
  const order = [...offsets];
  const done = new Map();
  let previous = -1n;
  for (const offset of order) {
    if (typeof offset !== "bigint" || offset <= previous) {
      throw new RangeError("expected increasing nonnegative BigInt offsets");
    }
    done.set(offset, false);
    previous = offset;
  }
  if (!order.length || typeof nextPosition !== "bigint" || nextPosition <= previous) {
    throw new RangeError("expected a batch and its next position");
  }

  let firstOpen = 0;
  let revoked = false;
  return {
    complete(offset) {
      if (revoked) return false;
      if (!done.has(offset)) throw new RangeError("offset outside this batch");
      if (done.get(offset)) return false;
      done.set(offset, true);
      while (firstOpen < order.length && done.get(order[firstOpen])) firstOpen++;
      return true;
    },
    candidate() {
      if (revoked) return null;
      return order[firstOpen] ?? nextPosition;
    },
    revoke() {
      revoked = true;
    },
  };
}
