---
# Copy this file with scripts/new_kit_entry.py. Every TODO must be replaced: check_kit.py fails while one is left.
# Rules and field meanings: docs/kit-maintenance.md
id: {{id}}
version: 1
kind: {{kind}}
# Lowest dial setting that may use this effect: calm, expressive or showpiece
intensity: TODO
# true only if a .js file is listed under files
needs-js: false
# MIT, Apache-2.0, CC0-1.0, BSD-2-Clause, BSD-3-Clause, ISC, Unlicense, or own
licence: own
browser-support: TODO
# removed, static, instant, opacity-only or not-applicable (motion entries only)
reduced-motion: TODO
proof: proof.png
files:
  - {{id}}.css
  - demo.html
# CSS variables the css reads but does not define itself
tokens:
  - --duration-hover
# url | author | YYYY-MM-DD accessed | licence of the source | technique, code or values
sources:
  - TODO url | TODO author | TODO date | TODO licence | technique
# name | url | observed YYYY-MM-DD | what it does there
shipped-by:
  - TODO name | TODO url | observed TODO date | TODO what it does there
---

# {{id}}

TODO One sentence: what the effect does and what the user sees.

## Use when

- TODO

## Avoid when

- TODO

## Behavior contract

What a port to another stack must keep. Plain words, no framework.

- Trigger and states: TODO
- Properties that change, and how long: TODO
- Tokens read: TODO
- Script behavior (if needs-js): TODO listeners, observers, cleanup
- Must not change: TODO

## Reduced motion

TODO What the user sees when they ask for reduced motion.

## Changelog

- v1: first version
