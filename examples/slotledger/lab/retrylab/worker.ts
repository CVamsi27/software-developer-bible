// Deliberately faulty starter. Change this file first.
import type { Refund, Send } from "./provider.ts";

export function makeWorker(send: Send) {
  const done = new Map<string, string>();

  return async (job: Refund): Promise<string> => {
    const cached = done.get(job.refundId);
    if (cached) return cached;

    const receipt = await send(job, job.deliveryId);
    done.set(job.refundId, receipt);
    return receipt;
  };
}
