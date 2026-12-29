import { provider, request, Timeout } from "./provider.ts";
import { makeWorker } from "./worker.ts";

for (const fault of ["before", "after"] as const) {
  const remote = provider(fault);
  const run = makeWorker(remote.send);
  try {
    await run(request("delivery-1"));
  } catch (error) {
    if (!(error instanceof Timeout)) throw error;
  }
  await makeWorker(remote.send)(request("delivery-2"));
  console.log("\nTimeout " + fault + " commit. The queue redelivers to a fresh worker.");
  console.log(remote.trace.join("\n"));
  console.log("1 refund requested | " + remote.sends + " sends | " + remote.commits + " committed");
}
