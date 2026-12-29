// An offline, scripted provider. One commit represents one actual refund.
// In this model keys are global and retained for the entire simulation.
export type Refund = Readonly<{
  tenant: string;
  orderId: string;
  refundId: string;
  cents: number;
  deliveryId: string;
}>;
export type Send = (job: Refund, key: string) => Promise<string>;
type Fault = "before" | "after" | "ok";

export class Conflict extends Error {}
export class Timeout extends Error {}

export function provider(...script: Fault[]) {
  const ledger = new Map<string, { body: string; receipt: string }>();
  const trace: string[] = [];
  let sends = 0;
  const send: Send = async (job, key) => {
    const { deliveryId: d, tenant, orderId, refundId, cents } = job;
    const body = JSON.stringify([tenant, orderId, refundId, cents]);
    const fault = script[sends++] ?? "ok";
    trace.push(d + "  request sent");
    await Promise.resolve(); // Let a second caller enter before the first reply.
    if (fault === "before") {
      trace.push(d + "  request lost before commit");
      throw new Timeout("no reply");
    }
    const previous = ledger.get(key);
    if (previous && previous.body !== body) {
      trace.push(d + "  conflicting payload");
      throw new Conflict("key reused for a different refund");
    }
    const receipt = previous?.receipt ?? "receipt-" + (ledger.size + 1);
    if (!previous) ledger.set(key, { body, receipt });
    trace.push(d + (previous ? "  replay " : "  COMMIT ") + receipt);
    if (fault === "after") {
      trace.push(d + "  reply lost after commit");
      throw new Timeout("no reply");
    }
    trace.push(d + "  returned " + receipt);
    return receipt;
  };
  return { send, trace, get commits() { return ledger.size; }, get sends() { return sends; } };
}

export function request(deliveryId: string, overrides: Partial<Refund> = {}): Refund {
  return Object.freeze({
    tenant: "shop-a", orderId: "order-10", refundId: "refund-1", cents: 2500,
    deliveryId, ...overrides,
  });
}
