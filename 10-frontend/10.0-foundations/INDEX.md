# Web and computing foundations

> **Study time:** ≈ 1 h 2 m of reading (13 files, ~5 min average).
> Start with a browser and an ordinary page. Learn to follow an action through the internet, read the program behind it and prove what went wrong when two people use it at once. You can start without a development environment.

[![Files](https://img.shields.io/badge/files-13-blue)](../../INDEX.md)
[![Category](https://img.shields.io/badge/category-Core-blue)](#)
[![Status](https://img.shields.io/badge/status-complete-brightgreen)](#)

## Start in the tab you already have

Every topic here is [Essential for the role and Foundational in general](../../docs/topic-importance.md). Use the experiments below to decide where you need more practice.

Read [What happens when you open a web page?](10.0.01-open-a-web-page.md) with the [weekend studio](../../examples/first-request/index.html) open beside it on the study site. On GitHub, use a familiar public page first. Come back to the lab when you can run it locally. The studio is a read-only teaching example with invented data. The later booking exercises add writes.

Keep a short notebook. Before each experiment predict what will change. Afterward record what you actually saw, where you saw it and which explanation that rules out. Read the chapters in order on your first pass. On later passes, start with the question you cannot answer.

## Follow the page out and back

| # | Start with | Do this before moving on | Read time |
| --: | --- | --- | ---: |
| 01 | [The browser and the web](10.0.01-open-a-web-page.md) | Separate the address, document, schedule and visible list. | 5 min |
| 02 | [How the internet delivers a packet](10.0.02-internet-routing.md) | Draw a local link, gateway and remote endpoint. Predict the effect of one more round trip. | 5 min |
| 03 | [The HTTP exchange](10.0.03-http-exchange.md) | Explain a redirect, a fresh response and a validation that transfers no body. | 5 min |
| 04 | [Inside a browser tab](10.0.04-document-lifecycle.md) | Find a row in the live tree that was absent from the original document. Explain what created it. | 5 min |

## Make the program yours

| # | Build on the page | Keep this evidence | Read time |
| --: | --- | --- | ---: |
| 05 | [First program](10.0.05-first-program.md) | Trace the filtering loop on paper. Change it to return the first opening and test empty input. | 5 min |
| 06 | [Local tools and Git](10.0.06-local-development.md) | Start the loopback server, match requests to log entries, change a fixture and restore a passing test. | 5 min |
| 07 | [Bytes, numbers and time](10.0.07-data-representation.md) | Use a name, a large booking ID and a recurring local time to show three ways data can change meaning. | 5 min |
| 08 | [Algorithms and cost](10.0.08-algorithms-and-cost.md) | Defend a scan or an index for a specified mix of searches and edits. | 5 min |

## Explain what happens under load

| # | Investigate | Show that you understand the cause | Read time |
| --: | --- | --- | ---: |
| 09 | [Operating system resources](10.0.09-operating-system.md) | Identify a processor wait, a socket, a memory page and a write that has yet to become durable. | 5 min |
| 10 | [Two buyers and the last place](10.0.10-concurrent-updates.md) | Force both buyers to read the same state. Count winners as well as inventory. | 5 min |
| 11 | [Debug a request](10.0.11-debug-a-request.md) | Produce a valid empty result, invalid data and a failed request. Explain what evidence distinguishes them. | 4 min |

## Check recall, then transfer the idea

Use [Revision](REVISION.md) first. Draw a fresh visit and a repeat visit from memory and verify them in the browser. Then try the [interview questions](10.0.12-interview-questions.md) with different data. A useful answer makes a prediction someone else can check.

Continue to [the full engineering path](../../ROADMAP.md#learn-full-stack-engineering). Build the first working feature without a framework, then add concurrency, persistence, deployment and operational responsibility as the requirements change.

**Cross-references:** [HTML and CSS](../10.7-html-css/INDEX.md) | [System design](../../30-architecture/30.2-system-design/INDEX.md)

## Navigation

[Frontend stack](../INDEX.md) · [Back to Index](../../INDEX.md) · [Next: JavaScript →](../10.1-javascript/INDEX.md)
