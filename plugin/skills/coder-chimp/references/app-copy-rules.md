# App copy rules

The rules for the words in an application: titles, buttons, labels, messages and empty states. `copy_lint.py` counts every
rule below; a rule marked FAIL blocks the finish and a rule marked WARN is a prompt to read the string again. Numbers: T2.1
A §14 (placeholder data, the tells of generated screens) and T2.5 (the model phrases and rhetorical devices that mark
generated text).

A screen's copy is one file, `.agent/copy/<screen>.md`: a table of every string the screen can show, in every state. The
product's terms are one file, `.agent/copy/terms.md`. The shapes are in the templates of the copywriter skill.

## The shape of a copy file

```text
| State | Where | Kind | Text |
| ----- | ----- | ---- | ---- |
| all | Page title | title | Create |
| all | Primary action | button | New skill |
| empty | Drafts list | empty | No drafts yet. Start a skill above. |
| error | Drafts list | error | Your drafts could not be read from this browser. Reload the page and try again. |
```

`State` is `all`, `empty`, `loading`, `error` or `filled`. `Kind` is one of `title`, `button`, `link`, `label`, `helper`,
`placeholder`, `empty`, `error`, `success`, `toast`, `loading`, `tooltip`, `confirm`, `body`.

## The terms file

```text
| Term | Instead of | Means |
| ---- | ---------- | ----- |
| draft | document, file, item | A skill that is being written and has not been exported |

keep: Skill Builder, MDXEditor
```

One term names one thing. A word listed under "Instead of" must not appear in any string: the term must. A `keep:` line lists
names that are written as they are (a product's name keeps its capitals).

## The rules

| Rule | Level | What it finds | Instead |
| ---- | ----- | ------------- | ------- |
| `format` | FAIL | A row that is not four cells, an unknown kind or state, or a file with no table | Use the shape above |
| `empty-text` | FAIL | A string with no text | Write it, or delete the row |
| `no-title` | FAIL | A screen with no string of kind `title` | Give the screen its title: a noun |
| `no-empty-state` | WARN | A screen with no string of kind `empty` | Say what an empty block says. If nothing on the screen can be empty, say so in the screen report |
| `no-error-state` | WARN | A screen with no string of kind `error` | Say what a failed block says |
| `no-terms` | WARN | No terms file beside the copy | Write `terms.md`: one term for one thing |
| `placeholder-text` | FAIL | Lorem ipsum, TODO, TBD, a name like John Doe, Acme, User 1, example.com | Real text for this product |
| `emoji` | FAIL | An emoji in any string | None: a screen of an application has no emoji |
| `greeting` | FAIL | A title that greets ("Welcome back, Alex") | A noun: "Overview" |
| `interjection` | FAIL | "Oops", "Whoops", "Uh-oh" | Say what happened |
| `exclamation` | WARN | An exclamation mark; FAIL in a title, a button or an error | A full stop, or none |
| `model-phrase` | FAIL | Delve, unlock, elevate, leverage, seamless, empower, supercharge, game-changing, cutting-edge, "in today's", "it's important to note", "look no further" | Plain words for what the product does |
| `soft-model-phrase` | WARN | Robust, streamline, effortless, powerful, "dive in", "navigate the" | Say what it does, with a fact |
| `filler` | WARN | Simply, easily, very, really, actually, basically, "in order to", kindly, and "please" in an error or a button | Cut it |
| `em-dash` | WARN | A long dash | A full stop, a comma or a colon |
| `not-just` | WARN | "Not just X but Y", "more than just" | Say Y |
| `all-caps` | FAIL | A word of six or more letters in capitals | Sentence case. Acronyms of up to five letters are kept |
| `title-case` | WARN | A title, button, link or label with three or more words that each start with a capital | Sentence case: "Create a draft" |
| `punctuation` | WARN | A title, button, link, label, placeholder or tooltip that ends with a full stop; a sentence of four or more words that does not | Phrases have no full stop; sentences do |
| `length` | WARN, FAIL | A string over the length of its kind: a button 4 words (FAIL at 7), a title 5, a label 4, a link 5, a placeholder 6, a helper 20, an error 30, an empty state 25, a toast 12, a tooltip 10, a body 45 | Shorter |
| `generic-button` | FAIL | A button or link that is Submit, OK, Okay, Yes, No, Click here, Go, More, Read more | A verb and its object: "Save changes" |
| `weak-button` | WARN | Confirm, Done, Proceed, Learn more | Name what happens |
| `button-verb` | WARN | A button that does not start with a verb ("New" is allowed) | Start with the verb |
| `button-object` | WARN | A one-word button that is not Save, Cancel, Retry, Close, Back, Next, Edit, Copy, Download, Search, Reset, Clear, Apply, Undo, Redo or Refresh | Name the object: "Delete draft" |
| `error-vague` | FAIL | An error that is only "Something went wrong", "An error occurred", "Error", "Failed", "Invalid input", "Unknown error" | Say what happened, to what |
| `error-short` | WARN | An error of fewer than six words | What happened and what to do |
| `error-no-next-step` | WARN | An error with no step the person can take (try, check, reload, choose, enter, contact) | Say what to do |
| `blame` | WARN | An error that blames the person: "You entered", "your mistake", "you failed" | Describe the problem, not the person |
| `empty-vague` | FAIL | An empty state that is only "No data", "Nothing here", "No results", "Empty" | Say what is missing and what to do |
| `empty-no-next-step` | WARN | An empty state with no next step | Start with the action |
| `loading-text` | WARN | A loading string such as "Please wait" | A skeleton in the final layout needs no words |
| `term-synonym` | FAIL | A word the terms file lists under "Instead of" | The term |
| `generic-noun` | WARN | Item, record, entry, element, stuff, thing, unless the terms file defines it | The product's own word: draft, skill, workflow |
| `map-screen` | FAIL, WARN | With `--map`: a screen of the screen map has no copy file; a copy file that is no screen of the map (WARN) | One file for each screen, named as the map names it |
| `map-state` | FAIL | With `--map`: the map lists an empty or error state and the file has no words for it | Write what that state says |
