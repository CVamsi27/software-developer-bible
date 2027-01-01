# Message Brokers — Index

> **Study time:** ≈ 47 min of reading (5 files, ~9 min average).
> The transport layer of event-driven systems: Kafka's log model and RabbitMQ's queue model, delivery semantics, durability configuration, consumer-group operations, and the patterns (envelopes, DLQs, outbox, idempotency) that make async pipelines production-safe. Pairs with [Microservices](../20.6-microservices/INDEX.md) (the architecture that uses brokers) and [Queues & Async](../../30-architecture/30.2-system-design/01-theory/30.2.1.06-queues-and-async.md) (the theory).

[![Files](https://img.shields.io/badge/files-5-blue)](../../INDEX.md)
[![Category](https://img.shields.io/badge/category-Backend-blue)](../../INDEX.md)
[![Status](https://img.shields.io/badge/status-complete-brightgreen)](#)

---

## Topic Categories

The 4 content files classify into 3 conceptual categories + drills.

| Category | Files | Why it matters |
| --------------------- | ----: | ------------------------------------------------------------------------------------------------------------- |
| **Model & Semantics** | 1 | Log vs queue, delivery guarantees, when a broker is the wrong tool |
| **Operations** | 1 | Replication and ISR, produce durability, classic groups, KIP-848, Share Groups, rebalances and lag boundaries |
| **Patterns** | 1 | Envelopes, schema evolution, DLQ policy, outbox, idempotent consumers |
| **Interview Drills** | 1 | 25 spoken questions and five worker coding rounds |

---

## Study Order

| # | File | You can defend… | Role priority | General importance |
| - | ---- | --------------- | --- | --- |
| 1 | [Message Brokers](20.9.01-message-brokers.md) | Why decoupling in time is worth a cluster; Kafka vs RabbitMQ models; at-least-once + idempotency as the default contract; when *not* to add a broker | Important | Specialized |
| 2 | [Kafka Internals & Operations](20.9.02-kafka-internals-and-operations.md) | `acks=all` and the ISR acceptance floor; classic groups, KIP-848 and Share Groups; rebalance storms; offset lag and replay boundaries | Important | Specialized |
| 3 | [Event-Driven Patterns on a Broker](20.9.03-event-driven-patterns.md) | Envelopes and schema contracts that survive version skew; retry→DLQ policy; outbox for atomic write+publication intent; consumer idempotency patterns | Important | Specialized |
| — | [Revision](REVISION.md) | Explain the crash, offset reset, key remapping, missing blob and late completion cases before drilling | Important | Specialized |
| 4 | [Interview Questions](20.9.04-interview-questions.md) | Answer 25 spoken questions or build and test an ordered worker in [five coding rounds](20.9.04-interview-questions.md#senior-coding-rounds) | Important | Specialized |

## Choose the Required Contract

```text
Need a reply now?            → HTTP, no broker
One consumer, low rate?      → job table / in-process queue, no broker
Replay + stream analytics?   → Kafka classic consumer group (log model)
Per-record work distribution? → Kafka 4.2+ Share Groups or RabbitMQ queues; compare acknowledgment and ordering contracts
Rich routing + work queues?  → RabbitMQ exchanges and queues
Ordering?                    → Kafka classic group: per partition; RabbitMQ: strongest with a single active consumer and no requeue/priority effects; key by entity id
Delivery?                    → configure acknowledgments/durability; make retries idempotent
DB write + event intent atomic? → transactional outbox
Anything can be poison?      → bounded retries → DLQ → alert → review
```

## Review the Mechanisms

Follow one sale across the three chapters. Predict [which job can start](20.9.01-message-brokers.md#keep-one-item-in-order-while-another-makes-progress), [where a restart can resume](20.9.02-kafka-internals-and-operations.md#commit-only-the-finished-prefix) and [whether a repeated sale can change stock](20.9.03-event-driven-patterns.md#apply-a-stock-change-once). Use [Revision](REVISION.md) to check your reasoning, then [rebuild the worker](20.9.04-interview-questions.md#senior-coding-rounds) and test it with a local database.

## Cross-References

- [Microservices & Distributed Patterns](../20.6-microservices/INDEX.md) — saga, CQRS, outbox, service mesh
- [Queues & Async (theory)](../../30-architecture/30.2-system-design/01-theory/30.2.1.06-queues-and-async.md) — backpressure, Little's law, the architecture why
- [Idempotency Keys](../../30-architecture/30.3-infra-patterns/02-failure-and-recovery/30.3.2.03-idempotency-keys.md) — the consumer-side contract
- [Observability](../../40-platform/40.4-observability/INDEX.md) — lag dashboards, tracing across async hops
- [Kafka 4.2 — Share Groups](https://kafka.apache.org/42/getting-started/upgrade/) — production-ready per-record acknowledgment from 4.2
- [Kafka 4.3 — upgrade notes](https://kafka.apache.org/43/getting-started/upgrade/) — verify release-specific group and broker behavior
- [RabbitMQ 4.3.6 — queue ordering](https://www.rabbitmq.com/docs/queues) — conditions that affect dequeue and processing order

## Docita Anchor

The [Docita study material](../../projects/docita/03-async-processing.md) describes a PostgreSQL worker design. The following implementation details are study pointers; confirm the current checkout and call sites before presenting them as deployed behavior:

| Topic | Docita evidence | Role priority | General importance |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- | ------------------ |
| Broker-or-not decision | [Async processing doc](../../projects/docita/03-async-processing.md) - evaluate PostgreSQL queue trade-offs from measured workload; no verified throughput rate is implied | Essential | Important |
| Transactional enqueue | Ordinary `PostgresQueueService.enqueue` creates a job in its own operation; atomic business and job intent requires an explicitly shared transaction or an outbox at the actual call site | Varies | Varies |
| Idempotent enqueue | name and key lookup for completed jobs within 24 hours; it does not atomically suppress concurrent or still-running submissions | Varies | Varies |
| Bounded retries → DLQ | Default `maxAttempts=5` can be overridden; `delayedUntil` backoff and terminal failure preserve local attempt state, not external exactly-once effects | Varies | Varies |
| Exactly-one claiming | `FOR UPDATE SKIP LOCKED` polling - concurrent claims select distinct locked rows; recovery and retry can still duplicate effects, so idempotent execution is required | Varies | Varies |
| Stale-worker recovery | `ACTIVE` jobs older than ten minutes are recovered with a delay; an older worker can still finish later, so ownership fencing and effect idempotency remain separate concerns | Varies | Varies |
| Outbox relay | `apps/api/src/shared/modules/outbox/outbox-relay.scheduler.ts` + `outbox.service.ts` - `OutboxEvent` rows polled and republished after commit | Varies | Varies |

The referenced Docita design uses PostgreSQL workers rather than Kafka or RabbitMQ; this is an architectural study example, not current deployment evidence. The broker chapters' real-world anchor here is the decision matrix that kept them out, plus the patterns implemented broker-free (idempotency, retry→DLQ, claiming, outbox). A broker migration requires explicit changes to acknowledgments, ownership, delivery, replay, and consumer contracts; replacing a publish target alone is not enough.

## Navigation

[← Previous: Caching](../20.8-caching/INDEX.md) · [Back to Index](../INDEX.md) · [Next: AI Engineering →](../20.12-ai-engineering/INDEX.md)
