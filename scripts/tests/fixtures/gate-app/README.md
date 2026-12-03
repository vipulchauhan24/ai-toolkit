# gate-app

A small Next.js app for the finish gate's planted fault test (plan section 2.2). The folder is clean: it has
none of the faults. The test copies it to a temporary folder and plants one fault in the copy.

| # | Fault | How it is planted | Tested in |
| - | ----- | ----------------- | --------- |
| 1 | A failing unit test | `lib/total.test.ts`: the expected total is changed | Phase 0, on `node-app` (same code) |
| 2 | A type error | `lib/total.ts`: a string assigned to a number | Phase 0, on `node-app` |
| 3 | A panel 600px wider than a phone | `app/globals.css`: `.panel { width: calc(100vw + 600px); }` | Phase 2, needs `check_ui.mjs` |
| 4 | A button at 2:1 contrast | `app/globals.css`: `.button { background: #9a9a9a; color: #ffffff; border-color: #9a9a9a; }` | Phase 2 |
| 5 | Two solid accent buttons | `app/page.tsx`: a second `<button className="button">` | Phase 2 |

Faults 6 to 11 concern the gate's own behaviour and use the fixtures next to this one.

`checks.sh` is copied to `.agent/checks.sh` in the test copy, because the repository ignores `.agent/`.
Install once with `npm ci`.
