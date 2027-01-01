<!-- section: Message Brokers | category: Reference | tags: revision | role-priority: important | general-importance: specialized -->
[![Section](https://img.shields.io/badge/section-Message%20Brokers-blue)](#)
[![Category](https://img.shields.io/badge/category-Reference-orange)](#)
[![Tags](https://img.shields.io/badge/tags-revision-lightgrey)](#)
[![Read time](https://img.shields.io/badge/read--time-3_min-informational)](#)
[![Role priority](https://img.shields.io/badge/role--priority-Important-blue)](../../docs/topic-importance.md)
[![General importance](https://img.shields.io/badge/general--importance-Specialized-lightgrey)](../../docs/topic-importance.md)

# Message Brokers — Revision

Use these questions after the three concept chapters. Then move to the [interview bank](20.9.04-interview-questions.md) for spoken questions and coding practice.

## Message Brokers

Source: [Message Brokers](20.9.01-message-brokers.md).

**Q:** Why is a publish acknowledgment not proof that a consumer completed its work?

**A:** It acknowledges the broker acceptance and durability contract. Consumer processing and its acknowledgment happen later, across another failure boundary.

**Q:** Which retained history disappears when a keyed Kafka topic is compacted?

**A:** Superseded values for each key may be removed. A rebuild can recover retained current state, while a complete event and audit history needs uncompacted retention or an external archive.

## Kafka Internals & Operations

Source: [Kafka Internals & Operations](20.9.02-kafka-internals-and-operations.md).

**Q:** With replication factor five, ISR size three, and minimum ISR two, how many current ISR copies does `acks=all` wait for?

**A:** The current ISR of three, including the leader. Minimum ISR two is the acceptance floor; it is not a fixed majority or the number waited for.

**Q:** Does an offset distance of 1000 imply a particular end-to-end delay?

**A:** No. It is an offset distance affected by processing and commit rate and log gaps. Measure event-to-effect latency and oldest-unprocessed age alongside lag.

**Q:** In Confluent JavaScript 1.11.0, does calling `heartbeat()` inside `eachMessage` extend the progress budget for a slow effect?

**A:** No. The compatibility callback is a no-op; librdkafka manages heartbeats. The handler can still exceed its progress budget and leave an effect in flight after reassignment, so bound or move the work and keep it idempotent.

## Event-Driven Patterns

Source: [Event-Driven Patterns](20.9.03-event-driven-patterns.md).

**Q:** What happens if the consumer advances the source offset after its dead-letter publish fails?

**A:** It loses the only durable record of that failed work. Quarantine must succeed before progress advances; a crash between quarantine and source commit can instead create duplicates that need deduplication.

**Q:** Why is a one-day dedup TTL unsafe when operators may replay a year of archived events?

**A:** Old duplicate identities can arrive after their markers expire. The dedup and effect contract must cover the supported replay horizon or make the effect inherently idempotent.

**Q:** What ordering decision is hidden in moving one entity event to a DLQ and continuing?

**A:** Later entity events can be processed without the failed predecessor. Decide whether that gap is allowed or whether the entity or partition must remain blocked until repaired.

**Q:** In RabbitMQ 4.3 quorum queues, why might repeated message returns fail to increase delayed-retry time?

**A:** The delay uses `delivery-count`, which increases only for specified failure paths such as session or channel crashes or AMQP 1.0 `modified` with `delivery_failed=true`. Choose the retry type with that behavior in mind and set a terminal delivery-limit and DLQ policy.

## Failure Traces

Sources: [broker model](20.9.01-message-brokers.md), [Kafka operations](20.9.02-kafka-internals-and-operations.md), and [event patterns](20.9.03-event-driven-patterns.md).

**Q:** A provider charged once but the worker crashed before its offset commit. What must the retry reuse?

**A:** The same effect idempotency key, within the provider's supported window. A new key can charge again; an in-memory dedup marker cannot survive the crash.

**Q:** Why can increasing partitions break the order assumed for one customer?

**A:** Hash-based mapping can move that key to a new partition. Older records remain in the original partition, so parallel readers need a migration barrier or entity-version enforcement.

**Q:** What does a committed offset of 115 mean when the log end is 120?

**A:** Recovery starts at 115, giving an offset distance of five. It does not prove five retained records or a particular delay; an invalid or reset position must remain unknown rather than zero.

**Q:** Does upgrading the broker to Kafka 4.3 put every consumer on KIP-848?

**A:** No. A compatible client explicitly selects the consumer protocol. Server heartbeat and session settings then apply, but client poll-progress limits (`max.poll.interval.ms`) still matter; check each client's protocol support instead of assuming API compatibility implies KIP-848 support.

**Q:** When should a Kafka Share Group replace a classic consumer group?

**A:** When individual records can be distributed and acknowledged independently, and strict per-partition processing order is unnecessary. A classic group remains the fit for partition ownership, ordered stream processing and offset-based replay.

**Q:** Why can a claim-check event become impossible to replay after its first successful delivery?

**A:** Its referenced object may have been deleted. Blob retention and authorization must cover every independent consumer and the entire supported retry and replay horizon, with corruption and missing-object handling.

**Q:** Does adding an optional field prove every older consumer will accept the event?

**A:** No. Compatibility depends on format, defaults, validation and semantics. A strict unknown-field reader can reject it, and changing a money unit can break meaning without changing the type.

Source: [Kafka Internals & Operations](20.9.02-kafka-internals-and-operations.md)

**Q:** What happens to an `acks=all` producer when a lagging follower exceeds `replica.lag.time.max.ms` and drops the live ISR below `min.insync.replicas`?

**A:** The lagging follower leaves the ISR, and once the ISR size falls below `min.insync.replicas`, the broker rejects `acks=all` writes with `NotEnoughReplicasException` rather than acknowledging under-replicated records.

Source: [Event-Driven Patterns](20.9.03-event-driven-patterns.md)

**Q:** How do `BACKWARD`, `FORWARD`, and `FULL` Schema Registry compatibility modes govern rollout order between producers and consumers?

**A:** `BACKWARD` allows new consumers to read old records (upgrade consumers first); `FORWARD` allows old consumers to read new records (upgrade producers first); `FULL` satisfies both directions so either side can deploy first.

## Reconstruct the worker after a failure

**Q:** Four jobs for one account arrive before another account's first job. Why can a pool with four slots leave the second account waiting?

**A:** All four slots can be occupied by jobs waiting on the same account or doing its work. [Choose among ready keys](20.9.01-message-brokers.md#keep-one-item-in-order-while-another-makes-progress) before allocating slots. Keep one running job per account and return its key to the queue behind other ready keys.

**Q:** A deploy reports zero running jobs. Is it safe to exit?

**A:** Check whether intake has stopped and whether accepted work is still queued. [Draining](20.9.01-message-brokers.md#stop-accepting-work-before-draining) covers both running and queued work. Inspect failed results and leave unfinished deliveries recoverable.

**Q:** A fetch returns 8, 11 and 15 with a next position of 19. Only 8 and 15 have durable effects. What should recovery read next?

**A:** Resume at 11. Offset 15 may replay. Once 11 finishes, the [completed prefix](20.9.02-kafka-internals-and-operations.md#commit-only-the-finished-prefix) covers the fetch, so the owner can propose 19.

**Q:** An old worker finishes item 11 after losing the partition. Which two protections still matter?

**A:** [Invalidate the old assignment's tracker](20.9.02-kafka-internals-and-operations.md#commit-only-the-finished-prefix) and let only the current owner commit progress. The old write may already have reached storage, so the replacement must also recognize an [already applied effect](20.9.03-event-driven-patterns.md#apply-a-stock-change-once).

**Q:** Why keep the details of an old inventory event if the item has already reached a higher version?

**A:** The [inbox](20.9.03-event-driven-patterns.md#apply-a-stock-change-once) distinguishes a valid redelivery from someone reusing an ID for a different change. Keeping only the latest item version loses the evidence needed to tell those cases apart.

## Next Step

Return to the [reading flow](INDEX.md) for any missed mechanism, then try a [worker coding round](20.9.04-interview-questions.md#senior-coding-rounds) without the reference implementation.

## Summary

Explain the failure boundary before naming the technique. Return to the source chapter when an answer omits the race, recovery path, or durability assumption.

## See Also

- [Stack reading flow](INDEX.md) — return to the mechanism that needs another pass.

## References & Learn More

The source chapters linked above contain the technical references for these review answers.
