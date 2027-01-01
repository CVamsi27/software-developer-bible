<!-- section: Web and Computing Foundations | category: Reference | tags: revision | role-priority: essential | general-importance: foundational -->
[![Section](https://img.shields.io/badge/section-Web%20and%20Computing%20Foundations-blue)](#)
[![Category](https://img.shields.io/badge/category-Reference-orange)](#)
[![Tags](https://img.shields.io/badge/tags-revision-lightgrey)](#)
[![Read time](https://img.shields.io/badge/read--time-3_min-informational)](#)
[![Role priority](https://img.shields.io/badge/role--priority-Essential-brightgreen)](../../docs/topic-importance.md)
[![General importance](https://img.shields.io/badge/general--importance-Foundational-blueviolet)](../../docs/topic-importance.md)

# Web and computing foundations — Revision

Draw the request path from memory. For each answer, identify one observation that would change your mind. Reopen only the section you need.

## From address to document

Source: [From address to document](10.0.01-open-a-web-page.md)

**Q:** Open a new article at a heading. Which part of the address helps the browser find that heading?

**A:** The fragment beginning with a hash identifies the target within the document. The browser can scroll there after fetching the path and query. A script can also read the fragment.

**Q:** Do two paths on the same HTTPS host need cross-origin permissions to read each other?

**A:** With the same effective port they share an origin. Different paths alone leave the scheme, host and port unchanged. Application authorization still decides which records a particular user may read.

## The trip through the internet

Source: [The trip through the internet](10.0.02-internet-routing.md)

**Q:** The router learns a route for only one remote network. Why might other sites continue to work normally?

**A:** The specific prefix wins for matching destinations in that routing table. Traffic to unrelated addresses can continue to use the default gateway.

**Q:** When could a faster link barely improve the time to show the first result?

**A:** A small request chain may spend most of its time waiting for earlier replies. More throughput reduces serialization time but leaves distance and those dependencies in place.

## Request and reply

Source: [Request and reply](10.0.03-http-exchange.md)

**Q:** What should a client keep if it sends the previous entity tag on a read?

**A:** Keep the matching representation as well as the validator. A successful validation can return 304 without any replacement content.

**Q:** A row shows no new connection setup. What could still have crossed the network?

**A:** A new request and its response can travel over an open connection. Look at cache status, response transfer and server evidence before deciding that nothing was sent.

## A live document

Source: [A live document](10.0.04-document-lifecycle.md)

**Q:** How can an element be present in the inspector and missing from the document response?

**A:** A program can create it after data arrives. The parser can also repair the original markup. Compare the response with the live tree and the triggering requests.

**Q:** Why refresh a displayed price when returning with Back?

**A:** The browser can restore a previous document with the old value still in memory. Refreshing improves what the user sees. The service must check the price when accepting an order.

## Reading a program

Source: [Reading a program](10.0.05-first-program.md)

**Q:** What should the filter have produced after processing the first four of nine records?

**A:** Exactly the open times among those first four records, in encounter order. The remaining five records should have no influence yet.

**Q:** Why might two independent calls produce a combined list?

**A:** If both append to an array created outside the function, they share earlier entries. Create the result inside the call and check a nonempty case followed by an empty one.

## Tools and processes

Source: [Tools and processes](10.0.06-local-development.md)

**Q:** Why can the right command fail when entered in another terminal?

**A:** The other shell can start in a different folder or find a different runtime. Compare the working directory, resolved executable, version and relative path before editing code.

**Q:** You saved a different status code in the local server handler. Which part should you restart?

**A:** Restart the Node process that loaded that handler, then visit the newly printed address. A browser reload alone can reach the previous running instructions.

## Bytes and meaning

Source: [Bytes and meaning](10.0.07-data-representation.md)

**Q:** Can two equal-looking names require different amounts of storage?

**A:** Yes. An accented letter can use one code point or a base and combining mark. Check normalization and encoded byte counts against the field contract.

**Q:** A client rounds a numeric identifier before sending it back. Can a later string conversion recover it?

**A:** Multiple integers can map to the same floating-point number. Once the distinction disappears, only a source that still has the exact digits can restore it.

## Counting work

Source: [Counting work](10.0.08-algorithms-and-cost.md)

**Q:** Why can a one-pass duplicate detector be a bad fit for an endless stream?

**A:** Remembering every distinct identifier grows without bound. Define a replay horizon, use an appropriate durable store or choose a different guarantee with explicit consequences.

**Q:** When does a time-sorted array fail to justify binary search by booking ID?

**A:** Ordering by time gives no basis for discarding half the IDs after one comparison. An ID search requires a compatible order or a separate index.

## Operating system resources

Source: [Operating system resources](10.0.09-operating-system.md)

**Q:** Does a socket becoming readable mean a whole request is available?

**A:** The program can make progress or observe an end condition. It still has to parse the bytes and keep incomplete messages until more input arrives.

**Q:** A service cannot accept new clients even with spare memory and processor time. What finite resource would you check?

**A:** Compare the process's open descriptor count with its allowance. Check whether accepted connections and files release their handles after normal completion, errors and disconnects.

## Conflicting changes

Source: [Conflicting changes](10.0.10-concurrent-updates.md)

**Q:** How can two successful sales hide behind an accurate-looking counter?

**A:** Both callers can observe one place and write back zero. Count successful replies and durable owners for the same slot as well as remaining inventory.

**Q:** What changes if a competitor releases the locked slot by rolling back?

**A:** In the conditional update example, the waiting transaction can proceed against the uncommitted winner's original row once the rollback restores it. Check its returned row and commit before confirming.

## Diagnosis

Source: [Diagnosis](10.0.11-debug-a-request.md)

**Q:** How do you separate a genuinely empty Sunday from a broken response?

**A:** Check the day, status, representation and field types. A valid list with no open times is different from failed delivery or a rejected field type.

**Q:** Which evidence separates slow data transfer from delayed processing in the tab?

**A:** Compare the time the body finished arriving with the start of the handler and the next frame. A long main-thread task after arrival can delay display even with a quick response.

## Summary

Explain the path in both directions. Start with an action and predict the evidence, then start with a symptom and work back to the earliest point where the prediction failed.

---

## See Also

- [Foundation index](INDEX.md) — rebuild a missing prerequisite before moving on.
- [Interview questions](10.0.12-interview-questions.md) — practice the same mechanisms under changed constraints.

## References & Learn More

Each group links to its source chapter, the runnable examples and the technical references used there.
