# Articles checklist

For blog posts, articles, reports, essays, emails and other prose written for a reader. This kind gets the fullest noise list. Read it fully before the first edit.

Allowed edits are only: delete, swap a padded phrase for a shorter one with the same meaning, and stitch the join. In the examples, the After column uses nothing else.

## Noise to cut

- **Throat-clearing intros:** "In this post we will...", "Before we begin...", "Let us first understand...", "As we all know...".
- **Cliche openers:** "In today's fast-paced world...", "In the age of AI...". Let the first concrete claim open.
- **Hedge habits:** "it is important to note that", "needless to say", "to be honest" when they only soften a claim the author makes anyway.
- **Compressible frames:** "It is important to understand that X" to "X", "The way this works is X" to "It works by X".
- **Empty subject openers:** "There are many teams that..." to "Many teams...".
- **Filler words:** basically, essentially, really, actually, quite, very, just, simply, literally, when they add nothing.
- **Padded phrases:** "in order to" to "to", "due to the fact that" to "because", "a large number of" to "many", "the majority of" to "most", "in the event that" to "if", "with regard to" to "about".
- **Nominalisations:** "make a decision" to "decide", "perform an analysis" to "analyze", "give consideration to" to "consider".
- **Redundant pairs:** "end result", "future plans", "completely eliminate", "added bonus".
- **Filler transitions:** "Now that we understand X, let us look at Y", "With that said", "Moving on".
- **Meta-references:** "as we will see in the next section", "as mentioned above", "more on this later".
- **Restatement in the same section:** a sentence that says again what the one before it said.
- **Rhetorical tails and ceremonial closers:** "Right?", "Thanks for reading", "Hope this helps", "Stay tuned".

## Bad sentences and their trimmed form

| Category | Before change | After change | Why this is safe |
|---|---|---|---|
| Throat-clearing | "In this post, we are going to explore how caching works. Caching stores copies of data close to the reader." | "Caching stores copies of data close to the reader." | The first sentence announces and states no fact. |
| Hedge habit | "It is important to note that cache invalidation is hard." | "Cache invalidation is hard." | The claim is made plainly with or without the frame. |
| Filler words | "We just simply restarted the service." | "We restarted the service." | "just simply" adds no information here. |
| Padded phrase | "In order to reduce latency, we added a cache due to the fact that reads dominate." | "To reduce latency, we added a cache because reads dominate." | Both swaps keep the same meaning and the same reason. |
| Nominalisation | "We made a decision to carry out an evaluation of three vendors." | "We decided to evaluate three vendors." | Same action and same number of vendors. |
| Redundant pair | "The end result was a smaller bill." | "The result was a smaller bill." | "end" repeats what "result" already means. |
| Empty subject | "There are many teams that struggle with retries." | "Many teams struggle with retries." | The quantifier "many" and the claim are unchanged. |
| Filler transition | "Now that we understand the problem, let us look at the fix. The fix is a queue." | "The fix is a queue." | The transition only announces; the fact stays. |
| Restatement | "The queue absorbs bursts. Put differently, bursts are absorbed by the queue." | "The queue absorbs bursts." | The second sentence says the same thing in the passive. |
| Meta-reference | "As we will see in the next section, the lock is held only briefly." | "The lock is held only briefly." | "only" and the claim stay. Check that no later text points to "the next section". |
| Compressible frame | "It is important to understand that retries must be idempotent." | "Retries must be idempotent." | "must" is kept. |
| Ceremonial closer | "Thanks for reading, and I hope you found this useful!" | (removed) | Carries no information. |

## Good sentences: leave unchanged

Do not edit text like this. Each looks like filler or a repeat but carries meaning.

| Sentence | Why it stays |
|---|---|
| "We think the cause is the cache, but we have not confirmed it." | A real hedge. Cutting it turns a guess into a claim. |
| "I just wanted to see if it would work." | "just" here is the author's voice and means "merely". |
| "Do not restart the service before the backup finishes." | Negation and a condition. |
| "The first request is slow; every later request is fast." | "every" is a quantifier. |
| "Only the owner can delete a project." | "Only" changes who is allowed. |
| "It is actually the second query that is slow, not the first." | "actually" marks a contrast with an expected answer. |
| "Honestly, I expected it to fail." | Voice word in personal writing. |
| "See section 3 for the retry limits." | A working cross-reference. |
| "Retry after 1 s. Retry after 2 s. Retry after 4 s." | Parallel items that teach a pattern, not a restatement. |
| "A hot key is a key that gets far more traffic than the rest." | A definition used once. |
