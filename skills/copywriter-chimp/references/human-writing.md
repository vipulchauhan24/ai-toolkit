# Copy that sounds like a person wrote it

Read this before drafting (Step 4) and again when editing (Step 5). The goal is copy a good human copywriter would sign. Beating a detector is not the goal, and rewriting only to dodge one makes the writing worse.

## How to read this guide

- A sign is a clue, not a verdict. One "robust" means nothing. A page full of them, plus stock openers and neat triplets, is a pattern.
- Scrubbing surface patterns is not enough. Generic copy comes from not knowing the product. The fix is a fact sheet and a speaker, not a synonym swap.
- Wikipedia's editors list many of these signs for encyclopedia text, and their guide warns that humans are poor at spotting AI and that detectors are unreliable. Use the signs to check your own draft, never to judge someone else's.
- `scripts/check_copy.py` counts what a script can count. The rest is for you.

## Why model text sounds like model text

A language model writes the most probable sentence for this kind of page. That sentence is smooth, positive and balanced, and it fits a thousand other products. It flattens rare, specific facts into generic praise. A person who knows the product reaches for what happened last Tuesday.

Copy that sounds human usually has four things:

1. **Knowledge from being there:** how the work is really done, what went wrong, a limit.
2. **A speaker.** Remove the logo and you could still tell whose page it is.
3. **A choice that costs something:** a customer it turns away, a feature it admits it lacks.
4. **Unequal attention.** More words where the writer has most to say, none where there is nothing.

## The signs, and what to do instead

### Words that stand in for facts

| Sign | Examples | Instead | Script id |
|---|---|---|---|
| Hype words | seamless, robust, powerful, cutting-edge, unlock, elevate, empower, streamline, transformative | Write the fact the word replaces. "Seamless" becomes the setup steps. "Robust" becomes what happens when it fails | `ai-word` |
| Model vocabulary | delve, tapestry, testament, pivotal, underscore, showcase, intricate, multifaceted, vibrant, garner, foster, crucial, comprehensive | The plain word, or nothing | `ai-word` |
| Puffed-up "is" | serves as, stands as, boasts, plays a key role, marks a milestone, refers to | "is", "has" | `puffery` |
| Stock lines | "In today's fast-paced world", "Look no further", "Say goodbye to", "Whether you're a ... or a ..." | Delete it. The next sentence is usually where the copy starts | `stock-phrase` |
| Résumé clichés | passionate, results-driven, detail-oriented, team player, proven track record | The project that shows it | `ai-word`, `stock-phrase` |
| Dead metaphors | landscape, ecosystem, journey, "in the heart of", "where X meets Y" | The street, the tool, the thing | partly |
| Virtue claims | honest, genuine, truly, simply, actually, thoughtful | Show it. A line that calls itself honest convinces no one | `virtue` |
| Vague association | "associated with", "connected to", "in connection with" | State the actual relationship | no |
| Vague authority | "Experts agree", "Industry leaders say", "Studies show" | Name the source, or cut it | no |

Keep a word when it is the literal name of something (a climbing harness, bespoke tailoring). Add it to the allow list and say why.

### Sentence shapes

| Sign | Example | Instead | Script id |
|---|---|---|---|
| Negative parallelism | "Not just a calendar, a way of working." "Useful rather than flashy." "Without the hassle." | Say the positive fact alone. Nobody raised the misconception you are rebutting | `contrast` |
| Trailing "-ing" clause | "We rebuilt the API, ensuring a smooth experience." | Stop at the fact: "We rebuilt the API." | `ing-rider` |
| Reflex threes | "Fast, reliable, and secure." | List as many items as there are | `triple` |
| Clipped threes | "Bold. Clear. Yours." | One phrase that names the thing | `tricolon` |
| Announcing the point | "It's important to note that", "Here's the thing", "The result? Happier staff." | Make the point | `stock-phrase` |
| Filler openers | Additionally, Furthermore, Moreover, Notably | Start with the point. Weak evidence alone, so the script only counts them in bulk | `transition` |
| Summing up | "In summary", "Overall", a closing line that repeats the section | End on information | `stock-phrase` |
| The text describing itself | "This section shows", "Below you'll find" | Delete it | `process-talk` |
| Even rhythm | Every sentence about 14 words, every card the same length | Let length follow meaning | `even-rhythm` |
| Rotating synonyms | "the platform ... the tool ... the solution" | One word, repeated | no |
| Formulaic conclusion | "Despite challenges, the future looks bright" | End on the next step | no |

### Invented detail

These look like good writing, so they get through.

| Sign | Instead | Script id |
|---|---|---|
| Made-up specifics: an exact hour, "41% less rework", a round count | Only details from the fact sheet. Without one, write a plainer line | `number` |
| Polished testimonials, always three, each with a number and a punchline | Real quotes word for word. None is fine | `quote` |
| Stock names: Sarah Chen, Priya, Acme, John Doe | Names from the fact sheet | `stock-name` |
| An invented founding story | The real story, or no story section | no |
| "Trusted by thousands", "10,000+ teams" | The real number, who counted it and when, or nothing | `number` |
| Padding about being covered or recognised ("featured in", "award-winning") | Name the one that is real, or cut | `claim-word` |

### Markup and chat leftovers

| Sign | Instead | Script id |
|---|---|---|
| "Certainly!", "I hope this helps", "Would you like me to", "Here's a draft" | Delete. Copy contains no conversation | `residue` |
| Placeholders: lorem ipsum, `{{name}}`, "[Describe the section]", "Your text here" | Write the line or drop the section | `residue`, `placeholder` |
| Bold lead-ins on every list item, headings in Title Case, emoji before headings or bullets | Plain lists, sentence case, emoji only if it is the client's own voice | no |
| Several top-level headings on one page | One h1 | no |

### Page habits

| Sign | Instead |
|---|---|
| Every section is label, claim heading, short intro, three cards | Pick the shape from the content: a list, a table, one paragraph, one line |
| A strip of three stats under the hero on every page | Put each number beside the claim it supports. Keep a strip only for real figures that matter together |
| A small label above every heading | One or two a page, when the heading needs it |
| A dry one-liner closing every paragraph | End on information. Spend humor in the small text: the 404, the empty state, the sent message |
| A witty sign-off in the footer | Facts: name, year, legal links |
| The brand name's metaphor in every section | Once or never |
| Every paragraph hedged | Commit. If a fact is uncertain, check it or cut it |

## What to do while drafting

- **Start from a fact, not a frame.** For each section, pick the most interesting true thing in the fact sheet and write the sentence around it.
- **Say it the way the client would say it to a friend.** Then tidy it, and resist making it impressive.
- **Use names.** The tool, the street, the file format. Proper nouns are hard to fake and hard to move to another company.
- **Explain how.** "Drop in the CSV. It flags duplicate customers and asks which to keep." A mechanism persuades better than a superlative.
- **Admit one limit** if the fact sheet has one. "English and Spanish only for now."
- **Use plain "is" and "has".** Plain verbs ("wrote", not "authored") read as human.
- **Let sentences differ** because they do different jobs, not to manufacture variety.
- **Write the small text in the same voice:** labels, errors, the confirmation, the 404.

### Before and after

| Model draft | Rewritten from facts |
|---|---|
| "Passionate full-stack developer delivering robust, scalable solutions that drive results." | "I build the parts of web apps that have to stay fast: 10 million rows in a timetable, six states at once." |
| "Elevate your team's workflow with our seamless, AI-powered scheduling platform." | "Rosters for care homes. It checks each shift against staffing ratios before you publish." |
| "Nestled in the heart of the city, our cozy cafe offers a vibrant atmosphere." | "Filter coffee and cinnamon toast opposite the tram depot. Open from eight." |
| "We don't just build websites. We craft digital experiences that inspire." | "We build sites for museums. Our last four opened on time." |
| "Something went wrong. Please try again later." | "We couldn't save your changes because the connection dropped. Your text is still here. Try again." |

These clients are made up. They show the move from filler to fact, not wording to copy.

## When the rules backfire

Each rule breeds its own habit. After editing, look for the replacement tic.

| The edit | The new problem | Better |
|---|---|---|
| Dropped every em dash | Sentences glued with commas | Split the sentence, or use a colon |
| Banned the contrast frame | The same idea as "rather than" or "instead of" | Say only what is true of this client. The script counts every form together |
| Removed hype | Soft vocabulary: quietly, steady, practical | Put a measurement where the adjective was |
| Stopped using three items | Pairs everywhere | Count the real items |
| Made lines specific | Numbers nobody measured | Go back to the fact sheet |
| Shortened everything | Choppy, breathless fragments | Keep one sentence per section that takes its time |
| Added personality | A quip in each section | Keep humor for the small text |

If following a rule makes a sentence worse, break the rule.

## What is not a sign

Leave these alone.

- Correct spelling and grammar. People who write for a living have both.
- Formal or bland wording alone. Only particular words and patterns are overused.
- A single "however", "also" or "additionally". Transition words mean something only in bulk.
- Three items, when the client really has three.
- Mixed formal and casual registers. They can reflect a real person's voice.
- Asking for the sale. Copy is meant to persuade, as long as the claims are real.
- Anything the client wrote themselves. Keep it and use the allow list.
- Curly quotes and apostrophes. They are correct on a finished web page, whatever they signal in plain-text wikis.

## Checks before you finish

1. **Run the script.** Fix every ERROR. A WARN may stay with a reason.
2. **The swap test.** Replace the product name with a competitor's. Any headline or heading that stays true is empty.
3. **The trace test.** Point to the fact behind every claim. If you cannot, cut the claim.
4. **Read it aloud.** Imagine the client saying it across a table. Cut anything that would embarrass them.
5. **The stranger test.** Read only the first screen. Can you tell what is offered, who it is for and the next step?
6. **The replacement test.** Look for the tic that replaced the one you removed.
7. **Sameness.** If you wrote other pieces in this project or session, read their headlines side by side. A shared rhythm or joke is a tic.
