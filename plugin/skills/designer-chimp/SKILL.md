---
name: designer-chimp
description: >-
  Deals the look of an application (colours in light and dark, a pair of typefaces,
  corner shape, density and layout frame) from the product's kind and brief, shows
  the person 1 to 4 options on a sample screen in their own browser when they want to
  see options, applies the chosen look to the project's tokens and records the deal
  in DESIGN.md. Use when the user says "choose a look for my app", "pick colours and
  fonts", "show me some design options", "what should this product look like" or
  "write the DESIGN.md", or when the orchestrator reaches its Look stage. Not for
  building screens (use ui-chimp), not for writing copy (use copywriter-chimp), not for
  motion (use animate-chimp), and not for a marketing site or a full design system.
license: MIT
compatibility: Needs Node.js 22 or newer (standard library only) to deal and show the looks, and Python 3.8 or newer for the record check; without them the skill stops and asks the user to set them up. The person looking at the options needs a browser and internet access, to load the typefaces.
metadata:
  author: vipulchauhan24
  version: "1.0.0"
  category: design
allowed-tools: Bash(node:*) Bash(python3:*) Bash(python:*) Bash(py:*) Bash(date:*) Read Write Edit Glob Grep
---

# Designer Chimp

Gives an application one look, decided once before any screen is built: dealt from options that fit the product's kind, seen by
the person if they asked to see it, and written down so every later skill builds in it.

## When to use

- The orchestrator reaches its Look stage, or the user asks for the look of a new application.
- The user wants to see colour, type and corner options for their product before screens exist.
- A project has a look and the user wants a different one ("another set", "something warmer").

## When not to use

- Building a screen in the look -> use ui-chimp.
- Writing the text of the interface -> use copywriter-chimp.
- Choosing how things move -> use animate-chimp, which reads the motion level in the record.
- A marketing site, a landing page or a full multi-theme design system. This skill is for application screens.

## Inputs

| Input | Required | Notes |
|---|---|---|
| Project folder | Yes | Where `.agent/` and `styles/kit/` go. It may hold no project yet |
| What the product is | Yes | A one-line brief and its kind (Step 1 maps it to one of the kit's kinds) |
| Screens | No | The screen map's Kind column, so the deal can choose a pattern for each. Without them the deal still works |
| Look options | No | 0 to 4. The orchestrator input holds it (`check_input.py` prints "Look options"). Default 3. 0: deal one look and use it |

If the product or its kind is missing, ask once for everything that is missing, then continue.

## Instructions

`scripts/` is in this skill's folder, not the project's: call each script by its full path, with the project folder as the current directory.

### Step 1: Choose the kind and the screens

```bash
node scripts/deal.mjs --list kinds
```

Pick the one kind that fits the product (for a skill editor: `devtools`; for invoicing: `finance`). Read
[references/deal-guide.md](references/deal-guide.md) for what a kind decides and how to map screens to the deal's screen names.
If two kinds fit, use the one whose people spend the most time on the product's main screen.

### Step 2: Deal

Deal at least one option, and the number the person asked for:

```bash
node scripts/deal.mjs --kind <kind> --brief "<one line about the product>" --screens <a,b,c> --options <N> --project .
```

`N` is the Look options number, or 1 when it is 0. The deal avoids parts used in recent deals on this machine, and keeps no brief
and no name. It writes `.agent/kit/deal.json` and prints each option. Exit 2 means a flag is wrong: read the message and fix the flag.

### Step 3: Show the options, or go straight on

- **Look options 0:** pick option 1 (Step 5) and go on. The person sees the look for the first time on the first built screen.
- **Look options 1 to 4:** start the demo.

  ```bash
  node scripts/look-demo.mjs start --project .
  ```

  It prints an address. Give it to the person and say, in your own words, what is there: one tab per option, a light and dark switch,
  a phone width, the sample screen drawn in each look, its colours, typefaces, corners, density and layout. Then say what to do: "Look
  at each one in your browser. Tell me which you pick, for example 'I pick option 2', or ask for another set."

  **Stop here and end your turn.** Do not poll, do not take screenshots and do not pick for the person.

### Step 4: Read the answer

- "I pick option N" -> Step 5.
- "Another set", or a wish such as "something warmer" -> deal again, up to three times. Only `--theme light|dark|either` steers a deal;
  say so, and use a new set (the seed changes). `look-demo.mjs start` stops the old demo first.
- The person leaves it to you -> pick the option that fits the brief best, say which and why, and go to Step 5.

### Step 5: Apply the look and clean up

```bash
node scripts/deal.mjs --pick <N> --project .
node scripts/look-demo.mjs stop --project .
```

The first command writes `styles/kit/tokens.css` and records the part ids in the deal history. The second always runs, demo or no
demo: it stops the server and deletes the temporary folder, and says so. If it prints that nothing is running, that is right.

### Step 6: Write the record

Copy [references/design-record-template.md](references/design-record-template.md) to `.agent/DESIGN.md` and fill it from
`.agent/kit/deal.json` (the option at `pick`), word for word where the template says so. Choose the face: the deal gives one way to
take a face from the brief; use it, or one of the alternatives in the deal guide, and give the reason in one sentence.

Do not install the typefaces here: the project may not exist yet. List their packages under "Fonts to install"; ui-chimp installs them.

### Step 7: Check the record

```bash
python3 scripts/check_design.py .agent/DESIGN.md
```

Fix each ERROR and run it again. Do not report the look until it prints OK.

## Critical rules

- Never pick for the person when Look options is 1 to 4. Their pick is the only approval.
- Never leave the demo running: Step 5 runs `look-demo.mjs stop` on every path that ends the stage. If the person goes away without
  choosing, the server deletes its own folder after two hours.
- Never edit `styles/kit/tokens.css` or invent a look the deal did not deal. Another look is another deal.
- Do not take screenshots for this stage: the person judges in a browser, where hover, dark and resizing work.
- The record's "Elevation & Depth" section keeps the line `Motion level: calm`: three skills read it.

## Output

`.agent/DESIGN.md`, `.agent/kit/deal.json`, `styles/kit/tokens.css`, and nothing running. Then a short report:

```text
Look: <style>, <palette>, <sans> with <mono>, <radius> corners, <density>, <shell>
Chosen by: <the person (option N of M) | the brief (Look options 0)>
Face: <one sentence>
Fonts to install: <packages>
Record: .agent/DESIGN.md (check_design.py: OK)
Next: the plan, then ui-chimp builds in this look.
```

## Examples

### Example 1: the orchestrator, three options

**User says:** "Run this project" (the input says Look options 3; the brief is a web app for writing and checking agent skills).

**Actions:**
1. Kind `devtools`; screens `list,builder` from the screen map.
2. `deal.mjs --kind devtools --brief "..." --screens list,builder --options 3 --project .`
3. `look-demo.mjs start --project .` and the address given; the turn ends.
4. The person answers "I pick option 2". `deal.mjs --pick 2`, `look-demo.mjs stop`, the record written, `check_design.py` prints OK.

**Result:** the look is in `styles/kit/tokens.css` and `.agent/DESIGN.md`; the demo is gone.

### Example 2: no options wanted

**User says:** "Pick colours and fonts for my invoicing app, I don't need to see options."

**Actions:**
1. Kind `finance`. Look options 0 means `--options 1`.
2. `deal.mjs --pick 1`, then `look-demo.mjs stop` (nothing was running), the record, the check.

**Result:** one look applied, and the report says it was chosen from the brief.

### Example 3: another set

**User says:** "None of these, show me something calmer."

**Actions:** say that only light or dark can be steered, deal again with a new seed (`--theme light` if they asked for light), run `look-demo.mjs start` (it stops the old demo), and stop the turn again.

**Result:** a fresh set at a new address.

## Troubleshooting

**Problem:** `look-demo.mjs start` says no deal. **Solution:** run Step 2 first; the demo reads `.agent/kit/deal.json`.

**Problem:** The person says the page is blank or has no typefaces. **Solution:** the typefaces load from a public font CDN, so they need internet. The colours and corners show without it. Run `look-demo.mjs status --project .` to print the address again.

**Problem:** `check_design.py` says the tokens hash differs. **Solution:** `tokens.css` was edited, or another option was picked after the record was written. Run `deal.mjs --pick <N>` again and rewrite the record.

**Problem:** `node` is missing. **Solution:** stop and ask the user to install Node.js 22 or newer (setup-chimp lists the tools).

## Bundled resources

| File | Load when |
|---|---|
| [references/deal-guide.md](references/deal-guide.md) | Step 1, to choose the kind and screens, and Step 6, to choose the face |
| [references/design-record-template.md](references/design-record-template.md) | Step 6, to write `.agent/DESIGN.md` |
| [scripts/deal.mjs](scripts/deal.mjs) | Steps 1, 2 and 5: lists the kinds, deals options, applies the pick (it uses the files in `scripts/lib/`) |
| [scripts/look-demo.mjs](scripts/look-demo.mjs) | Steps 3 and 5: shows the options in the person's browser, then stops and deletes them |
| [scripts/lib/](scripts/lib/) | Never by hand: the palette and colour maths that `deal.mjs` uses |
| [scripts/specimen.mjs](scripts/specimen.mjs) | Never by hand: `look-demo.mjs` uses it to put a look on the sample screen |
| [scripts/check_design.py](scripts/check_design.py) | Step 7, to check the record against the deal |
| [assets/kit/](assets/kit/) | Never by hand: the kit's kinds, palettes, typefaces, corner sets and token files that `deal.mjs` reads |
| [assets/specimen/](assets/specimen/) | Never by hand: the sample screen that `look-demo.mjs` draws each look on |
