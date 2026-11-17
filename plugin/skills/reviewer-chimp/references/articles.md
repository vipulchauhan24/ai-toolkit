# Articles checklist

For blog posts, explainers, tutorials and technical writeups meant to teach a reader. Read it fully before writing the first row.

The test throughout is the reader model: after reading, can someone at the stated audience's level rebuild the idea, and do they believe only things the page earned? If the audience is not named and the level swings between paragraphs, that swing is itself a hole.

The examples are illustrative. In a real review, never copy their numbers into an After cell. Use `[AUTHOR: ...]` for anything the article does not state.

## What to attack

Skip any category that does not fit.

- **The skipped step:** the text goes from A to C and calls it obvious.
- **Asserted, not shown:** "this is faster", "this scales", with no mechanism traced.
- **The undefined term:** jargon, an internal name or an acronym that the rest of the piece leans on.
- **Numbers without provenance:** a benchmark with no hardware, workload, baseline or method.
- **Unearned confidence:** a tradeoff presented as a free win, or a result generalised past its setup.
- **The missing counter-case:** no word on when the approach is wrong or what it costs.
- **The analogy that breaks:** pushed past its limits with no note on where it stops holding.
- **The obvious next question:** what a sharp reader asks right after the point, raised or implied and never answered or parked.
- **The missing example:** an abstract mechanism with no worked input and output.
- **The missing why:** what was done, with no reason this and not the obvious alternative.
- **Wrong altitude:** three paragraphs on a trivial detail and one line on the hard part.

## Bad sentences and their fixes

| Category | Before change | After change | Why the change |
|---|---|---|---|
| Skipped step | "Once the index is built, queries are instant." | "Once the index is built, a query starts at the root and each level discards about half the remaining rows, so [AUTHOR: row count] rows take about [AUTHOR: number of steps] comparisons." | **serious** · skipped step: the reader is told the result but not the mechanism, so cannot tell when it stops holding. |
| Asserted, not shown | "Moving to Redis made increments lock-free, so throughput went up 40x." | "Before, every increment took a row lock and [AUTHOR: client count] clients queued on it. Redis runs commands on one thread, so there is no lock to wait for. Throughput went from [AUTHOR: before] to [AUTHOR: after] increments per second." | **serious** · asserted: the reader cannot tell whether the gain came from removing the lock, leaving disk, or batching, and may conclude Redis is 40x faster than a database. |
| Undefined term | "We shard by tenant using a consistent hash ring." (audience: beginners) | "We shard by tenant using a consistent hash ring: each tenant id maps to a point on a circle and goes to the next server clockwise, so adding a server moves only a fraction of tenants." | **serious** · undefined term: the whole rollout section depends on it, and this audience will stop reading here. |
| Numbers, no source | "Our parser is 3x faster." | "Our parser is 3x faster than version 2 on a [AUTHOR: file size] JSON file ([AUTHOR: machine], [AUTHOR: runs], median)." | **sleeper** · numbers: without hardware, input and baseline the reader cannot tell if it holds for them. |
| Unearned confidence | "Event sourcing solves audit logging." | "Event sourcing gives you an audit trail of every state change. It does not cover reads or events you did not model, and it adds replay time and event schema versioning." | **serious** · confidence: a free win is claimed and the cost the reader will pay later is hidden. |
| Missing counter-case | "Use microservices to scale your team." | "Use microservices when teams are blocked on each other's deploys. With fewer than [AUTHOR: team size] engineers the operating cost usually outweighs the gain." | **serious** · counter-case: the happy path alone teaches readers to apply it where it does not belong. |
| Analogy breaks | "A cache is like a desk drawer: the things you use most are within reach." | "A cache is like a desk drawer: the things you use most are within reach. Unlike a drawer, a cache can quietly hold an old copy of what is in the cabinet." | **sleeper** · analogy: the model fails at the hardest problem, invalidation, and the reader gets no warning. |
| Next question | "The job retries on failure." | "The job retries up to [AUTHOR: attempts] times with backoff. After that it moves to a dead-letter queue." | **serious** · next question: every reader asks what happens when the retries run out. |
| Missing example | "The reducer merges partial results by key." | "The reducer merges partial results by key. Given `(a,1) (b,2) (a,3)` it returns `(a,4) (b,2)`." | **sleeper** · example: abstract mechanism with no worked case is where readers lose the thread. |
| Missing why | "We store timestamps as integers." | "We store timestamps as integers because [AUTHOR: reason], not as strings or datetimes." | **sleeper** · why: the reader can copy the choice but cannot tell when it applies to them. |
| Wrong altitude | One line on how the lock is acquired, three paragraphs on naming the config key. | Expand the lock section; shrink or cut the naming detail. | **serious** · altitude: the hard part of the article moves fastest, exactly where the reader needs most help. |

## Good sentences: leave unchanged

Do not write rows for text like this.

| Sentence | Why it needs no fix |
|---|---|
| "In this post, 'latency' means p95 time from request received to last byte sent, measured at the load balancer." | Defines the term at first use, with the measurement point. |
| "This approach is wrong if your data fits in one machine's memory. Use a plain dictionary instead." | States when not to use it. |
| "On an M2 MacBook (16 GB), parsing a 50 MB JSON file took a median of 410 ms over 10 runs. Version 2 took 1.2 s." | The number has hardware, input, method and baseline. |
| "I find this easier to read. Your team may disagree." | An opinion labelled as one is not unearned confidence. |
| "Think of a cache as a drawer of copies. (This breaks down on invalidation, covered in section 4.)" | An analogy with its limit marked and parked. |
| "I do not cover sharding here. See the previous post." | Explicitly scoped out, and pointed to. |
| "Spoiler: it did not work." | Tone, not substance. Style is trimmer-chimp's job. |
