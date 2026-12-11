# kit-app

A one-screen Next.js app built from the kit, for the planted fault test of the screen checks. The folder holds only the project's
own files: the test copies it, adds the kit parts with `add.mjs`, deals a look with `deal.mjs`, and takes its packages from
`lab/node_modules`, so it needs no install of its own. The screen is clean; each test plants one fault in its copy. It also has one unit test and a type check, for the faults that are not on a screen.
