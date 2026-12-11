# Recipes

One recipe per component. Read the recipe of every component before using it: it says when to use it, its variants,
its measured numbers, its states and its keyboard behaviour. A recipe is the contract; the component file is its
implementation.

## Foundations

| Component | Use it for |
| --------- | ---------- |
| [ThemeSwitch](foundations/theme-switch.md) | Choosing system, light or dark, remembered, with the script that sets it before paint |

## Basic components

### Actions and links

| Component | Use it for |
| --------- | ---------- |
| [Button](basic/button.md) | Any action; one filled primary per screen |
| [Link](basic/text-link.md) | Anything that goes somewhere, inline or standalone |
| [Copy button](basic/copy-button.md) | Copying a value, with the change announced |
| [Menu](basic/menu.md) | A list of actions on a control |
| [Context menu](basic/context-menu.md) | The menu of the thing under the pointer, as a shortcut |

### Fields

| Component | Use it for |
| --------- | ---------- |
| [Text input](basic/text-input.md) | One line of text, with a label, help, an error, a prefix and a suffix |
| [Text area](basic/text-area.md) | More than one line of text; grows with its content |
| [Select](basic/select.md) | One choice from six or more |
| [Combobox](basic/combobox.md) | Search a long list and pick one value or several |
| [Checkbox and group](basic/checkbox.md) | A yes or no saved with a form, or several answers to one question |
| [Radio group](basic/radio-group.md) | One choice out of a few, all visible; as a list or as cards |
| [Switch](basic/switch.md) | A setting that applies the moment it is flipped |
| [Slider](basic/slider.md) | A value or a range chosen by dragging |
| [Number field](basic/number-field.md) | An exact number with a minus and a plus |
| [Code input](basic/code-input.md) | A one-time code in separate boxes |
| [Date field, date picker and range](basic/date-picker.md) | One date or a range, typed or picked |
| [Form, field and fieldset](basic/form.md) | Stacking fields, grouping them, validating on submit |

### Overlays

| Component | Use it for |
| --------- | ---------- |
| [Tooltip](basic/tooltip.md) | A short hint on hover and focus |
| [Popover](basic/popover.md) | A small task anchored to a control |
| [Dialog](basic/dialog.md) | One task that needs the whole of a person's attention |
| [Confirm dialog](basic/confirm-dialog.md) | A question before something that cannot be undone |
| [Side sheet](basic/sheet.md) | Details or a short task beside the work |
| [Toast](basic/toast.md) | A short report of what just happened |

### Navigation and disclosure

| Component | Use it for |
| --------- | ---------- |
| [Tabs](basic/tabs.md) | Several views of one thing, one shown at a time |
| [Segmented control](basic/segmented.md) | Two to five modes of the same content |
| [Accordion](basic/accordion.md) | A list of sections that each open and close |
| [Collapsible](basic/collapsible.md) | One section that opens and closes |

### Display

| Component | Use it for |
| --------- | ---------- |
| [Avatar and group](basic/avatar.md) | A person, or a stack of people |
| [Identity tile](basic/identity-tile.md) | The mark of a workspace, a project or an object with no picture |
| [Badge and status pill](basic/badge.md) | A small label, or the state of a row |
| [Tag](basic/tag.md) | A chosen value you can remove |
| [Keyboard key](basic/kbd.md) | A keyboard shortcut |
| [Separator](basic/separator.md) | A 1px rule |
| [Scroll area](basic/scroll-area.md) | A region that scrolls on its own |
| [Progress, meter and ring](basic/progress.md) | Work toward a goal, a reading inside a limit, a share of a whole |
| [Skeleton and spinner](basic/skeleton.md) | Loading, with and without a known shape |

## App structure

| Component | Use it for |
| --------- | ---------- |
| [Layout primitives](structure/layout.md) | The width of a block and the space between components: Container, Stack, Cluster, Grid |
| [App shell](structure/app-shell.md) | The frame of every app screen: navigation, a top bar, a canvas that scrolls; five shells, folded below 1100px |
| [Sidebar](structure/sidebar.md) | The destinations of an app, with groups, counts, a fold and a rail form |
| [Workspace switcher](structure/workspace-switcher.md) | The workspace or account a person works in, at the head of the sidebar |
| [Top bar, search and notifications](structure/top-bar.md) | A bar that holds where you are, one search and who you are |
| [Account menu](structure/account-menu.md) | The signed-in person: their pages, the theme, sign out |
| [Breadcrumbs](structure/breadcrumbs.md) | Where a person is in a product that nests, with a long trail folded into a menu |
| [Page header](structure/page-header.md) | The title of a screen and its actions, in plain, identity and work forms |
| [Section header](structure/section-header.md) | The title of one block: a heading, a count, one action |
| [Pane header](structure/pane-header.md) | The 48px head of a pane, with icon actions |
| [Toolbar](structure/toolbar.md) | Grouped icon actions with names, on one tab stop |
| [Workspace panes](structure/panes.md) | A list and a detail, with an inspector; resizable; one region at a time on a phone |
| [Inspector panel](structure/inspector.md) | The details of the selected object beside the work |
| [Command palette](structure/command-palette.md) | Search and actions in one window, keyboard first |
| [Filter bar and saved views](structure/filter-bar.md) | What a list is narrowed by: views, search, filter chips |
| [Bulk action bar](structure/bulk-action-bar.md) | What can be done to the selected rows |


## Data display

| Component | Use it for |
| --------- | ---------- |
| [Data table](data/data-table.md) | A full list of records: sort, choose columns, select for bulk actions, page |
| [List rows](data/list-rows.md) | A short list of objects on an overview or in a panel, capped with "View all" |
| [Description list](data/description-list.md) | The facts of one object, as rows or a grid, with copyable IDs |
| [Stat card](data/stat-card.md) | One figure with its change and window; as a tab that picks a chart |
| [Figures grid](data/figures-grid.md) | One to six figures in one divided container |
| [Usage meter](data/usage-meter.md) | How much of a plan's limit is used, near and at the limit |
| [Activity feed](data/activity-feed.md) | Who did what to which object, grouped by day |
| [Members list](data/members-list.md) | The people in a workspace and the invites out, with roles and actions |
| [Integration row](data/integration-row.md) | A product this one connects to: its real mark, state and one action |
| [Plan card](data/plan-card.md) | One plan on a billing screen: price, features, current or recommended |
| [Timeline and steps](data/steps.md) | Progress through a flow: a checklist, a run, the steps of a create flow |
| [Tree view](data/tree-view.md) | Files and folders, opened and chosen by keyboard |
| [Code block](data/code-block.md) | Code a person reads or copies, highlighted, with line numbers |
| [Diff view](data/diff-view.md) | What changed between two versions of a text, line by line |
| [Log viewer](data/log-viewer.md) | Output that arrives line by line, filtered by level, following the end |


## Feedback and states

| Component | Use it for |
| --------- | ---------- |
| [Empty state](feedback/empty-state.md) | Where data will be but is not yet: illustrated, icon or one inline line; the 12 drawings |
| [Notice strip](feedback/notice-strip.md) | One line of news about a page or a section, dismissible |
| [Inline alert](feedback/inline-alert.md) | A message beside what it is about: a block that failed, a form that could not be saved |
| [Blocking banner](feedback/banner.md) | The whole product limited: offline, read only, trial ended |
| [Error page](feedback/error-page.md) | A page that cannot be shown: 404, 500, no access |
| [Unsaved changes guard](feedback/unsaved-changes-guard.md) | Asking before a person leaves changes that are not saved |

## Charts

Every chart draws in the `Chart` frame (`components/charts/Chart.tsx`): ECharts loaded after the page, drawn in SVG
with the dealt tokens, redrawn on a theme change, read by keyboard point by point. Use `Chart` directly only for a
chart type the kit does not have, building its option from `echarts-theme.ts`.

| Component | Use it for |
| --------- | ---------- |
| [Line and area chart](charts/line-chart.md) | A value moving over time: one line, with an earlier period, events, a target or a forecast |
| [Bar and stacked bar chart](charts/bar-chart.md) | How much per period, who ranks, or what a total is made of |
| [Donut chart](charts/donut-chart.md) | The share of three to five parts of one whole, with a table beside it |
| [Sparkline](charts/sparkline.md) | The shape of a trend beside one figure |

## Screen templates

Whole screens to start from, each a folder in `templates/` with the template, `contract.ts` (its words and its data,
as types) and `sample.ts` (words and data for its filled, empty, loading and error states). `add.mjs <template>`
copies one into `components/screens/` as the project's own code.

| Template | Use it for |
| -------- | ---------- |
| [Overview dashboard](templates/overview-dashboard.md) | The first screen: figures, one trend, what needs doing, recent activity |
| [List and table](templates/list-table.md) | The full list of one kind of record: views, search, filters, a table with bulk actions |
| [Record detail](templates/record-detail.md) | One record: its identity, figures, facts, related rows and history |
| [Editor workspace](templates/editor-workspace.md) | Making or changing one thing among many: a list, the document, its settings |
| [Settings frame](templates/settings.md) | The frame every settings view shares: the menu, sections of label and panel, one save model |
| [Settings: General](templates/settings-general.md) | The workspace, the profile and preferences |
| [Settings: Members](templates/settings-members.md) | Seats, people, invites and roles |
| [Settings: Billing](templates/settings-billing.md) | Usage, plans, the payment method and past invoices |
| [Settings: API keys](templates/settings-api-keys.md) | Keys, creating one with its secret shown once, revoking |
| [Settings: Integrations](templates/settings-integrations.md) | Connected products and the ones that can be |
| [Settings: Notifications](templates/settings-notifications.md) | Which events reach the person, by channel |
| [Settings: Danger zone](templates/settings-danger-zone.md) | Export, transfer ownership, delete |
| [Sign in, sign up, reset, two-step code](templates/auth.md) | Getting a person into the product, outside the shell |
| [Onboarding checklist](templates/onboarding.md) | The setup steps, true progress, the one thing to do next |
| [Create flow](templates/create-flow.md) | Making one thing in a few steps, with what is being made beside the form |
| [Search results](templates/search.md) | Matches across kinds, counted and marked |
| [Notifications](templates/notifications.md) | The inbox of what a person should know or act on |
| [First run](templates/first-run.md) | The home screen before there is any data |
