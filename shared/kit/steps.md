# Building a screen from the kit

The steps for whoever builds an app screen: the orchestrator, the agent that builds screens, or a person. Follow them in
order. `<kit>` is the folder this file is in, with `scripts/`, `recipes/` and `components/` beside it. Run every command
in the project's own folder.

The kit is a set of plain files that are copied into the project. The project owns them after that, but it uses them as
they are: a kit file is never edited in a project (section 5 says what to do when a need is not covered).

## 1. What you need before the first screen

*   **The screen's entry** from the screen map (`.agent/screen-map.md`): its name, its one question, the kind of product, its shell and pattern,
    its template (`-` when it has none) and its states. If the one question is not written down, stop and write it.
*   **The data contract and sample data**: `lib/contracts/<screen>.ts` holds the types; `lib/contracts/<screen>.sample.ts`
    holds the data for the four states, `empty`, `loading`, `error` and `filled`. The data is real-looking, in order, and
    closes: totals are computed from the rows, never typed. A screen with a template takes its types from the template
    (section 3, "Start from a template").
*   **The copy**: the product's terms and each screen's strings. Labels and messages come from there, not from the code.
*   **A dealt look**: `styles/kit/tokens.css` exists, written by `node <kit>/scripts/deal.mjs --pick <n>`. With no look,
    deal one first: `node <kit>/scripts/deal.mjs --kind <kind> --brief "<one line>" --screens <screens>`. The deal prints
    the fonts to install.

## 2. Set up the project, once

### If the folder has no project yet

Create one first. `create-next-app` refuses a folder that already holds files, and a brief counts, so create the project in a
temporary folder and copy it in. The package manager is the one the brief names (`--use-pnpm` here):

```bash
T=$(mktemp -d)
pnpm create next-app@latest "$T/app" --yes --use-pnpm --skip-install --disable-git
cp -a "$T/app/." . && rm -rf "$T"
pnpm install
```

It sets up TypeScript, Tailwind CSS 4 and the App Router. Then:

*   Give `package.json` the product's name, and add `.agent/` to `.gitignore`: the shots and the screen reports go there.
*   Delete the starter's pictures (`public/*.svg`) and empty its page: `app/page.tsx` becomes
    `export default function Page() { return null; }` until the first screen replaces it. The starter page is full of raw
    colours and sizes, which `check_ui.mjs --project .` fails.
*   Leave tests and the rest of the stack for later: a screen needs none of them.

### In every project

1.  **Add the parts the product's frame needs.** Name every part you know the screens will use; add more later the same way.
    A part is a component file or a component it exports: `StatusPill` is in `Badge`, `Grid` and `Container` are in `Layout`
    (`node <kit>/scripts/add.mjs --list` shows them all).

    ```bash
    node <kit>/scripts/add.mjs AppShell Sidebar PageHeader Button ThemeSwitch --project .
    ```

    It copies the parts and what they import into `components/kit/`, the token files into `styles/kit/`, and prints the
    install command for the project's package manager. Run it, and install the dealt fonts the deal printed.
2.  **Import the tokens.** Replace the whole stylesheet that imports Tailwind (`app/globals.css`) with these three lines:

    ```css
    @import "tailwindcss";
    @import "../styles/kit/index.css";
    @import "../styles/kit/tokens.css";
    ```

    `index.css` holds the structure (spacing, type scale, density, layers, motion) and the page's ground and body type;
    `tokens.css` is the dealt look and replaces the default colours, fonts and corners. The starter's own `:root`,
    `@theme inline`, dark-mode query and `body` rules must go: they sit outside any layer and would beat the kit's.
3.  **Edit the root layout.** Take out the starter's `next/font` typefaces and their classes. Import the dealt typefaces (the
    packages the deal printed), set `lang` and `suppressHydrationWarning` on `<html>`, and put the theme script in the head.
    `recipes/foundations/theme-switch.md` explains the script.

    ```tsx
    import "@fontsource-variable/figtree"; // the dealt typefaces: the deal prints their packages
    import "./globals.css";
    import { themeScript } from "../components/kit/foundations/theme-script";

    export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
      return (
        <html lang="en" suppressHydrationWarning>
          <head>
            <script dangerouslySetInnerHTML={{ __html: themeScript("system") }} />
          </head>
          <body>{children}</body>
        </html>
      );
    }
    ```

4.  **Set the density** only if the deal said compact: `data-density="compact"` on `<html>`. The dealt tokens already start
    in compact; the attribute is for one area of the screen.
5.  **Check the setup** before any screen exists:

    ```bash
    node <kit>/scripts/check_ui.mjs --project .
    ```

    It must say PASS: the kit's files are unchanged, `tokens.css` is the dealt one, and no file holds a raw value. (A starter
    page left in `app/page.tsx` fails here.)

## 3. Build one screen

### Start from a template when one fits

A template is a whole screen, in its four states, that becomes the project's own code. Use the one the screen's map entry
names. With no map, use one only when the "When to use it" of its recipe describes this screen (`<kit>/recipes/index.md`,
"Screen templates"). Otherwise build from parts and skip to the numbered steps.

1.  **Add it into the screen's own folder.** It brings the kit parts it uses, `components/screens/screen-state.ts` and,
    for a settings template, the frame the settings screens share (`components/screens/settings/`):

    ```bash
    node <kit>/scripts/add.mjs <template> --to components/screens/<screen> --project .
    ```

    The four templates `sign-in`, `sign-up`, `reset-password` and `two-step-code` share one folder and one frame. Add
    them once, without `--to`: `node <kit>/scripts/add.mjs sign-in --project .` puts all four in
    `components/screens/auth/`.
2.  **Move the data types to the project's contract.** The folder's `contract.ts` holds the type of the screen's words
    (`...Copy`) and the types of its data. The data types belong in `lib/contracts/<screen>.ts`. When that file is
    already written, it wins: delete the data types from the folder's `contract.ts`. When it is not, move them there.
    Either way, re-export them, so that the template's imports still work (import them too if the words' type uses one):

    ```ts
    export type { ListData, ListRecord, ListState } from "../../../lib/contracts/invoices";
    ```

    The `auth/` folder serves four screens. Delete the ones the product does not have, with their types, words and
    samples. Each screen left has its own contract; a type that two of them use (`Provider`) is written in one contract and
    imported by the other, and the folder's `contract.ts` re-exports it once.

3.  **Replace the sample.** The data of the four states belongs in `lib/contracts/<screen>.sample.ts`, as `sample`. The
    folder's `sample.ts` keeps only the words, each replaced by the copy file's. Delete the template's sample data: none
    of its names, figures or dates may reach the product.
4.  **Adapt the screen.** The folder is the project's to edit: follow the contract's field names, remove a block the
    screen does not need, and add what its one question needs from kit parts. The rules of section 4 hold, and
    `components/kit/` stays untouched.

Then work through the numbered steps with these differences: read the template's recipe in step 1; step 4 is done
already; the page of step 5 gives the template its words and its state, such as
`<ListTable copy={listCopy} state={sample[state]} />`, with `sample.loading` in the fallback. The sign-in screens stand
alone, outside the frame of step 2.

### The steps

1.  **Read what the screen needs, and no more.** `<kit>/app-rules.md`, sections 1 to 3 (data, the shell, the canvas and the
    title), and the recipe of every component you will use: `<kit>/recipes/index.md` says which recipe is which. A recipe
    holds the variants, the numbers and the states; the component file is its implementation.
2.  **Fix the frame once.** One shell for the product, chosen from the deal: `AppShell` with its `variant`, a `Sidebar`
    with the product's mark and name at the top, and a `TopBar` only if it holds something real. Put them in one component
    of the project, `components/app-frame.tsx` (outside `components/kit/`), that takes the screen's `title` and the `current`
    destination and wraps its children in `<div className="h-dvh"><AppShell ...>`. Every screen wraps itself in it: the
    shell's `title` is the screen's own name, so it cannot live in the layout.
3.  **Build the empty frame first, and list the screen.** The shell, the page header (`PageHeader`: a noun, one line about
    today's data, the screen's one primary action) and one `Container` for the canvas, with no blocks yet. Add the screen to
    `.agent/screens.json`, which is how the check and the finish gate know what to look at:

    ```json
    { "screens": [ { "name": "<screen>", "route": "/<route>", "states": ["empty", "loading", "error", "filled"] } ] }
    ```

    A screen may also carry `"waive": [{ "check": "<check>", "reason": "<why this screen is right>" }]`; see step 7.

    Then build, and check it at 1440 and 390 before adding anything:

    ```bash
    pnpm build                      # npm run build, for npm
    node <kit>/scripts/check_ui.mjs --gate --project . --only <screen>
    ```

    `--gate` starts the built app with the project's own `start` script, checks the screen in each listed state and stops
    the app again. Start no server for it.

4.  **Put the blocks in, on the sample data.** Lay them out with `Container`, `Stack`, `Cluster` and `Grid` only: these four
    set every width and every gap. Choose the number of columns from the number of items. Add each part you use with
    `add.mjs` first. A screen that shows a real product's mark or a file-type icon (`IntegrationRow`, `TreeView`)
    fetches it with `node <kit>/scripts/icons.mjs fetch <id> --out public/icons`; `icons.mjs find <name>` gives the id.
5.  **Draw all four states.** The screen reads `?state=` and draws that state from the sample data. This is how every state
    is shot and checked, and how the person looks at each one.

    ```tsx
    type Props = { searchParams: Promise<{ state?: string }> };

    // Reading searchParams has to sit inside a Suspense (a current Next.js build refuses it otherwise); the
    // fallback is the loading state, so the first paint of a slow screen is the right one.
    export default function Page({ searchParams }: Props) {
      return (
        <Suspense fallback={<InvoicesScreen data={sample.loading} />}>
          <Chosen searchParams={searchParams} />
        </Suspense>
      );
    }

    async function Chosen({ searchParams }: Props) {
      const { state = "filled" } = await searchParams;
      return <InvoicesScreen data={sample[state === "empty" || state === "loading" || state === "error" ? state : "filled"]} />;
    }
    ```

    *   `empty`: every block keeps its frame and header and says one sentence about what to do.
    *   `loading`: the final layout with each value as a flat grey `Skeleton` at its real size, and `aria-busy` on the block.
    *   `error`: inside the block that failed, one sentence and a Retry, in an element with `role="alert"`.
    *   `filled`: the product's real-looking data at its real size.

6.  **Check the whole screen**, on a production build, at the five widths, with the screenshots:

    ```bash
    pnpm build                      # npm run build, for npm
    node <kit>/scripts/check_ui.mjs --gate --project . --only <screen> --full --shots .agent/shots/<screen>
    ```

    Besides the checks of any page, it runs the app checks, the hierarchy rules, the shared edges, the speed budget, and the
    kit, token and raw-value checks of the project. A development server cannot give the speed numbers: it sends far too much
    script.
7.  **Fix every FAIL.** Read every WARN against the screenshot: fix it, or say in the screen report why the screen is right.
    Mark what the check cannot know: a column that is no landmark gets `data-column`, a canvas whose stops have no order gets
    `data-tab-order="free"`, and code or a file shown as it is sits in `CodeBlock` (see `quality-bar.md`). A warning that is
    right for the kind of screen and has no fix goes in the screen's `waive` list in `.agent/screens.json`, with a reason, and
    in the report. A waived warning needs no second reading. Never waive a FAIL.
    For a closer look at the numbers, start the app and run `node <kit>/scripts/measure.mjs http://localhost:3000/<route> --width 1440`; stop the app after.
8.  **Read the screenshots against `<kit>/critique.md`.** Open six of the forty, as that file lists them:
    `<screen>-filled-light-1440.png` (the first screen), `<screen>-filled-light-390.png` (the phone),
    `<screen>-filled-dark-1440.png` (dark), and `<screen>-empty-light-1440.png`, `<screen>-loading-light-1440.png` and
    `<screen>-error-light-1440.png` (the states). Open another only when a WARN or FAIL names it: the check prints
    `[empty 768 dark]`, which is `<screen>-empty-dark-768.png`. Answer every question in the screen report. This reading
    guides the fixes and never counts as passing.
9.  **Go round again, three rounds at most.** A fault left after three rounds is written in the report as open.

The first screen of a product stops for the person to look at it before the others are built.

## 4. The rules that hold while you build

*   A `className` on a kit component adds layout only: a margin, a grid placement, a width. Never colour, type or padding.
*   No raw colour, size, radius, shadow or font in a screen. Use the roles (`bg-surface`, `text-text-muted`), the named
    sizes (`text-body`, `rounded-panel`, `h-(--control-h-md)`) and the density tokens. `--project` fails a raw value.
*   One filled primary button on a screen. Nothing else is solid.
*   One h1 per screen, a noun at about 24px. Cards at most two deep.
*   Real data: no placeholder names, no totals that do not add up, a unit on every figure, a baseline on every change.
*   Every control has a visible or spoken name, and a 44px target on a touch screen. Kit components already do; a control of
    your own needs it written.
*   Words come from the copy file: a button is a verb and an object, an error says what happened and what to do.

## 5. When the kit does not cover a need

*   First look again: a different variant, a different composition of the same parts, a different part.
*   A component the product needs and the kit has not got goes outside `components/kit/` (`components/<screen>/`), is built
    from the kit's roles and sizes, and is checked like the rest. `components/kit/` holds only what `add.mjs` copied.
*   A change to a kit file is a change to the kit, not to this project. Put it in the screen report as a gap, with the
    screen that needed it, and use the composition above meanwhile. `check_ui.mjs --project` fails an edited kit file.
*   A kit file that is edited by mistake is put back with `node <kit>/scripts/add.mjs <part> --force --project .`.

## 6. After the real data is wired

Swap the sample data for the real data behind the same types, then check the screen again in all four states, with the same
command as in step 3.6. The states do not change; the figures do, and a total that no longer closes shows here first.

## 7. Done

A screen is done when:

*   `check_ui.mjs` reports no FAIL on the production build, in the four states, in light and dark, at the five widths;
*   every WARN is fixed or explained in the screen report;
*   the screenshots were read against `critique.md`, and every answer is in the report;
*   the screen's one question is answered by its biggest block, on the first screen.

The report names the command that was run, its result line, and the shots' folder.
