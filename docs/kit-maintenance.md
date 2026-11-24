# Kit maintenance guide

The kit is a folder of sourced, tested HTML, CSS and JS effects. Skills choose entries from it and never invent an effect of their own. This guide explains how to add an entry and how to keep the kit consistent.

Everything here is enforced by scripts. If a script and this guide disagree, the script is right: fix the guide.

## What is in the kit

```text
plugin/
  kit/
    index.json            generated: id, version, hash, marker, files of every entry
    SOURCES.md            generated: every source and licence, one table per entry
    templates/entry.md    the skeleton that new entries start from
    motion/<id>/          click, hover, scroll and other animation entries
    look/<id>/            section and styling entries
  skills/                 the skills that read the kit
scripts/                  maintainer tools; not part of the plugin
  new_kit_entry.py      creates an entry skeleton
  check_kit.py          checks every entry and the index (read-only)
  build_index.py        rewrites index.json and SOURCES.md
  kit_lib.py            shared code
  tests/test_kit.py     tests for the three scripts
```

The kit lives inside `plugin/` so it ships with the skills, and the scripts live outside it because only maintainers run them. Skills read the kit as `${CLAUDE_PLUGIN_ROOT}/kit/...`.

Never edit `index.json` or `SOURCES.md` by hand. `build_index.py` writes both.

One entry is one folder:

| File | Purpose |
|---|---|
| `entry.md` | Front matter (the facts) plus six sections (the guidance). |
| `<id>.css`, `<id>.js`, `demo.html` | The effect. Only `.html`, `.css` and `.js` are allowed. |
| `proof.png` (or `.webm`, `.mp4`, ...) | A screenshot or recording of the effect working in a browser. |

Entry ids are kebab-case and unique across all categories. The folder name must equal the `id`.

## The rules an entry must meet

An entry is admitted only when all of these hold. `check_kit.py` checks each one it can.

1. **A primary source.** At least one entry in `sources`: a spec, MDN, library documentation or a published case study. The line lists the URL, author, date accessed, the source's licence, and what was taken.
2. **Real use.** At least one product in `shipped-by` that ships the effect, with the date you observed it.
3. **A safe licence.** Code is taken only from MIT, Apache-2.0, CC0-1.0, BSD-2-Clause, BSD-3-Clause, ISC or Unlicense sources. Anything else may inform the technique, and you write the code yourself (`licence: own`). Never copy code from a proprietary site: record what you observed in DevTools (properties, timing, easing) and implement it.
4. **A reduced-motion path.** Motion entries say what the user sees when they ask for reduced motion, and the code contains `prefers-reduced-motion`. An entry with no motion at all may say `not-applicable`.
5. **Proof.** A recording or screenshot from a real browser, saved in the entry folder.
6. **Self-contained code.** No network imports, fonts or scripts. A library is vendored into the entry folder with its licence.
7. **No placeholders.** A `TODO` anywhere in `entry.md` fails the check.

The code in an entry also follows these motion rules. The script flags each one:

- No `transition: all`. Name the properties.
- Animate `transform` and `opacity`. Do not transition or keyframe `width`, `height`, `top`, `left`, `right`, `bottom`, `inset`, `margin` or `padding`.
- `:hover` rules sit inside `@media (hover: hover)`.
- Every `var(--x)` that the CSS does not define itself is listed under `tokens`, and the other way round.
- A duration over one second warns unless the animation loops forever.

Research and expert writing (for example NN/g duration guidance or WCAG) is cited the same way as any source, and only paraphrased. No text or code is copied from it.

## Add a new entry

1. **Find the source and check its licence.** Open the page that documents the technique. Write down the URL, the author, today's date and the licence. If you cannot find a licence, treat the code as closed and write your own.
2. **Check that a real product ships it.** Find it on a live site. Note the product, URL and today's date.
3. **Create the skeleton.**

   ```bash
   python3 scripts/new_kit_entry.py motion hover-lift --kind hover
   ```

   Kinds for `motion`: press, hover, focus, reveal, scroll-linked, parallax, transition, loading, text, cursor, feedback. Kinds for `look`: hero, features, proof, pricing, cta, nav, footer, typography, depth, texture, layout. The script refuses an id that is taken or a folder that exists.
4. **Write the effect.** Edit `<id>.css` (and add a `.js` file only if CSS cannot do it). The first line of every `.css` and `.js` file carries the marker, for example `/* kit:hover-lift@1 */`. Read durations and easing from tokens such as `var(--duration-hover)`. Keep the effect small: one idea per entry.
5. **Fill in `entry.md`.** Replace every `TODO`. The front matter fields are:

   | Field | Meaning |
   |---|---|
   | `id`, `version`, `kind` | Folder name, a whole number from 1, one of the kinds above. |
   | `intensity` | The lowest dial setting allowed to use it: `calm`, `expressive` or `showpiece`. A calm effect is allowed at every setting. |
   | `needs-js` | `true` only if a `.js` file is listed. The check compares the two. |
   | `licence` | One of the open licences, or `own`. |
   | `browser-support` | Plain words, for example "Chrome 115+, Safari 18+; falls back to no animation". |
   | `reduced-motion` | `removed`, `static`, `instant`, `opacity-only` or `not-applicable` (motion entries). |
   | `proof` | File name of the recording in the entry folder. |
   | `files` | Every `.html`, `.css` and `.js` file in the entry. |
   | `tokens` | CSS variables the code reads but does not define. |
   | `sources` | `url \| author \| YYYY-MM-DD \| licence \| technique, code or values` |
   | `shipped-by` | `name \| url \| observed YYYY-MM-DD \| what it does there` |

   The sections must each have content: **Use when**, **Avoid when**, **Behavior contract**, **Reduced motion** (motion entries) and **Changelog**.

   Write the **Behavior contract** for someone porting the effect to another stack who has never seen the CSS. State the trigger and states, which properties change and for how long, which tokens it reads, what the script does (listeners, observers, cleanup), and what must not change. Use plain words and no framework names.
6. **Record the proof.** Open `demo.html` in a browser, trigger the effect, and save a screenshot or short recording as the file named in `proof`.
7. **Check and index.**

   ```bash
   python3 scripts/check_kit.py
   python3 scripts/build_index.py
   python3 scripts/check_kit.py
   ```

   The first run lists everything still wrong. Fix each `ERROR` and run again until it prints `OK`. Then `build_index.py` records the entry in `index.json` and `SOURCES.md`, and the last run confirms the kit is consistent.
8. **Run the tests and commit.** `python3 -m unittest discover -s scripts/tests`. Commit the entry folder, `index.json` and `SOURCES.md` together.

## Keep the kit consistent

### Versions and markers

The `version` in `entry.md` is the single source of truth. The marker `kit:<id>@<version>` in each `.css` and `.js` file is a copy, and `check_kit.py` fails when the two differ. Builders copy the marker from `index.json`, so nobody types one by hand.

The index stores a hash of every listed code file plus the **Behavior contract** text. Sources, proof, use-when text and the changelog are left out of the hash because they do not change what a builder copies.

### When to bump the version

Change the code or the Behavior contract, and the check fails until you decide:

| Change | Do this |
|---|---|
| New easing, duration, trigger, property, markup structure or reduced-motion behavior | Bump `version`, update the marker in every `.css` and `.js` file, add a Changelog line, then run `build_index.py`. Add `breaking` to the line if a port from the old version would behave differently. |
| A comment, a typo, whitespace | Run `build_index.py --accept <id> --reason "comment only"`. The reason is stored in `index.json` under `no_bump`. |
| A mistake you want to undo | Revert the file. The hash matches again. |

Changelog lines look like this, oldest first, and the last one must match `version`:

```markdown
- v1: first version
- v2 breaking: lift is 4px, not 2px
```

Old versions are not kept as copies. Git history holds them.

### Remove or rename an entry

Delete the folder, run `build_index.py`, and read its `WARN ... dropped from the index` line. Skills that name the entry's id will now fail the marker check, so search for the id first (`grep -r "kit:<id>@" .`) and change those users.

To rename, create a new entry and remove the old one. An id never changes meaning.

### Change a source

Source lines do not affect the hash. Edit the line, run `build_index.py` to refresh `SOURCES.md`, and mention the reason in the commit message.

## Commands

| Command | What it does |
|---|---|
| `python3 scripts/new_kit_entry.py <category> <id> --kind <kind>` | Create the skeleton. |
| `python3 scripts/check_kit.py` | Check every entry and that the index matches. Read-only. Exit 1 on any `ERROR`. |
| `python3 scripts/build_index.py` | Validate, then rewrite `index.json` and `SOURCES.md`. Writes nothing when an entry has an error. |
| `python3 scripts/build_index.py --accept <id> --reason "..."` | Accept a same-version change that cannot alter behavior. |
| `python3 -m unittest discover -s scripts/tests` | Run the script tests. |

All scripts use only the Python standard library. Add `--kit <folder>` to run them against another kit folder.

## Common errors

| Message | Fix |
|---|---|
| `a TODO placeholder is still in entry.md` | Replace every `TODO`, including those in the sources line. |
| `file 'x.ts' is not .html, .css or .js` | The kit holds only those three types. Port to TSX in the builder skill, not here. |
| `must contain the marker 'kit:id@N'` | Update the marker comment in that file to the current `version`. |
| `files or Behavior contract changed but the version is still vN` | Bump the version (see above) or revert the change. |
| `css uses var(--x) but the front matter 'tokens' does not list it` | Add `--x` to `tokens`, or define it inside the CSS. |
| `uses :hover outside @media (hover: hover)` | Wrap every hover rule in `@media (hover: hover)`. |
| `code taken from ... under 'X'` | Code may only come from an open licence. Write your own and change `took` to `technique`. |
| `index.json lists 'x' but its folder is gone` | Run `build_index.py`. |
| `kit/SOURCES.md is out of date` | Run `build_index.py`. Never edit the file by hand. |

## Not in the kit yet

The first twelve motion entries, the `look` section entries, and the slop catalogue are still to come. The kit's checks for TSX and Tailwind output belong to the skill that checks built pages, not to this folder.
