import type { ComponentType } from "react";
import AppShellMatrix from "./app-shell.matrix";
import SidebarMatrix from "./sidebar.matrix";
import WorkspaceSwitcherMatrix from "./workspace-switcher.matrix";
import TopBarMatrix from "./top-bar.matrix";
import AccountMenuMatrix from "./account-menu.matrix";
import BreadcrumbsMatrix from "./breadcrumbs.matrix";
import PageHeaderMatrix from "./page-header.matrix";
import SectionHeaderMatrix from "./section-header.matrix";
import PaneHeaderMatrix from "./pane-header.matrix";
import ToolbarMatrix from "./toolbar.matrix";
import PanesMatrix from "./panes.matrix";
import InspectorMatrix from "./inspector.matrix";
import CommandPaletteMatrix from "./command-palette.matrix";
import FilterBarMatrix from "./filter-bar.matrix";
import BulkActionBarMatrix from "./bulk-action-bar.matrix";
import AvatarMatrix from "./avatar.matrix";
import TabsMatrix from "./tabs.matrix";
import SegmentedMatrix from "./segmented.matrix";
import DatePickerMatrix from "./date-picker.matrix";
import CollapsibleMatrix from "./collapsible.matrix";
import AccordionMatrix from "./accordion.matrix";
import TooltipMatrix from "./tooltip.matrix";
import ToastMatrix from "./toast.matrix";
import SheetMatrix from "./sheet.matrix";
import PopoverMatrix from "./popover.matrix";
import MenuMatrix from "./menu.matrix";
import DialogMatrix from "./dialog.matrix";
import ContextMenuMatrix from "./context-menu.matrix";
import ConfirmDialogMatrix from "./confirm-dialog.matrix";
import SwitchMatrix from "./switch.matrix";
import SliderMatrix from "./slider.matrix";
import SelectMatrix from "./select.matrix";
import RadioGroupMatrix from "./radio-group.matrix";
import NumberFieldMatrix from "./number-field.matrix";
import FormMatrix from "./form.matrix";
import ComboboxMatrix from "./combobox.matrix";
import CodeInputMatrix from "./code-input.matrix";
import CheckboxMatrix from "./checkbox.matrix";
import BadgeMatrix from "./badge.matrix";
import CopyButtonMatrix from "./copy-button.matrix";
import IdentityTileMatrix from "./identity-tile.matrix";
import KbdMatrix from "./kbd.matrix";
import ProgressMatrix from "./progress.matrix";
import ScrollAreaMatrix from "./scroll-area.matrix";
import SeparatorMatrix from "./separator.matrix";
import SkeletonMatrix from "./skeleton.matrix";
import TagMatrix from "./tag.matrix";
import ButtonMatrix from "./button.matrix";
import LayoutMatrix from "./layout.matrix";
import TextAreaMatrix from "./text-area.matrix";
import TextInputMatrix from "./text-input.matrix";
import TextLinkMatrix from "./text-link.matrix";
import ThemeSwitchMatrix from "./theme-switch.matrix";
import LineChartMatrix from "./line-chart.matrix";
import BarChartMatrix from "./bar-chart.matrix";
import DonutChartMatrix from "./donut-chart.matrix";
import SparklineMatrix from "./sparkline.matrix";
import DataTableMatrix from "./data-table.matrix";
import ListRowsMatrix from "./list-rows.matrix";
import DescriptionListMatrix from "./description-list.matrix";
import StatCardMatrix from "./stat-card.matrix";
import FiguresGridMatrix from "./figures-grid.matrix";
import UsageMeterMatrix from "./usage-meter.matrix";
import ActivityFeedMatrix from "./activity-feed.matrix";
import TreeViewMatrix from "./tree-view.matrix";
import CodeBlockMatrix from "./code-block.matrix";
import DiffViewMatrix from "./diff-view.matrix";
import LogViewerMatrix from "./log-viewer.matrix";
import MembersListMatrix from "./members-list.matrix";
import IntegrationRowMatrix from "./integration-row.matrix";
import PlanCardMatrix from "./plan-card.matrix";
import StepsMatrix from "./steps.matrix";
import EmptyStateMatrix from "./empty-state.matrix";
import NoticeStripMatrix from "./notice-strip.matrix";
import InlineAlertMatrix from "./inline-alert.matrix";
import BannerMatrix from "./banner.matrix";
import ErrorPageMatrix from "./error-page.matrix";
import UnsavedChangesGuardMatrix from "./unsaved-changes-guard.matrix";

/** Every matrix page of the lab: the route name, its title and the group of the kit it belongs to. */
export type MatrixEntry = {
  title: string;
  group: string;
  component: ComponentType<{ open?: string }>;
  /** Cases that open a popup or a dialog: each is checked as its own page, /matrix/<name>?open=<case>. */
  open?: string[];
};

export const matrices: Record<string, MatrixEntry> = {
  "theme-switch": { title: "Theme switch", group: "foundations", component: ThemeSwitchMatrix },
  button: { title: "Button", group: "basic", component: ButtonMatrix },
  "text-link": { title: "Link", group: "basic", component: TextLinkMatrix },
  "text-input": { title: "Text input", group: "basic", component: TextInputMatrix },
  "text-area": { title: "Text area", group: "basic", component: TextAreaMatrix },
  avatar: { title: "Avatar and group", group: "basic", component: AvatarMatrix },
  badge: { title: "Badge and status pill", group: "basic", component: BadgeMatrix },
  "copy-button": { title: "Copy button", group: "basic", component: CopyButtonMatrix },
  "identity-tile": { title: "Identity tile", group: "basic", component: IdentityTileMatrix },
  kbd: { title: "Keyboard key", group: "basic", component: KbdMatrix },
  progress: { title: "Progress, meter and ring", group: "basic", component: ProgressMatrix },
  "scroll-area": { title: "Scroll area", group: "basic", component: ScrollAreaMatrix },
  separator: { title: "Separator", group: "basic", component: SeparatorMatrix },
  skeleton: { title: "Skeleton and spinner", group: "basic", component: SkeletonMatrix },
  tag: { title: "Tag", group: "basic", component: TagMatrix },
  checkbox: { title: "Checkbox and group", group: "basic", component: CheckboxMatrix },
  "code-input": { title: "Code input", group: "basic", component: CodeInputMatrix },
  combobox: { title: "Combobox", group: "basic", component: ComboboxMatrix, open: ["list", "in-dialog", "in-sheet"] },
  form: { title: "Form, field and fieldset", group: "basic", component: FormMatrix },
  "number-field": { title: "Number field", group: "basic", component: NumberFieldMatrix },
  "radio-group": { title: "Radio group", group: "basic", component: RadioGroupMatrix },
  select: { title: "Select", group: "basic", component: SelectMatrix, open: ["list", "in-dialog", "in-sheet"] },
  slider: { title: "Slider", group: "basic", component: SliderMatrix },
  switch: { title: "Switch", group: "basic", component: SwitchMatrix },
  "confirm-dialog": { title: "Confirm dialog", group: "basic", component: ConfirmDialogMatrix, open: ["confirm"] },
  "context-menu": { title: "Context menu", group: "basic", component: ContextMenuMatrix },
  dialog: { title: "Dialog", group: "basic", component: DialogMatrix, open: ["sm", "md", "lg", "form"] },
  menu: { title: "Menu", group: "basic", component: MenuMatrix, open: ["menu", "in-dialog", "in-sheet"] },
  popover: { title: "Popover", group: "basic", component: PopoverMatrix, open: ["panel", "in-dialog", "in-sheet"] },
  sheet: { title: "Side sheet", group: "basic", component: SheetMatrix, open: ["sheet"] },
  toast: { title: "Toast", group: "basic", component: ToastMatrix, open: ["toasts", "working", "ready", "crowded"] },
  tooltip: { title: "Tooltip", group: "basic", component: TooltipMatrix, open: ["tip"] },
  accordion: { title: "Accordion", group: "basic", component: AccordionMatrix },
  collapsible: { title: "Collapsible", group: "basic", component: CollapsibleMatrix },
  "date-picker": { title: "Date field, date picker and range", group: "basic", component: DatePickerMatrix, open: ["single", "range", "in-dialog", "in-sheet"] },
  segmented: { title: "Segmented control", group: "basic", component: SegmentedMatrix },
  tabs: { title: "Tabs", group: "basic", component: TabsMatrix },
  "app-shell": { title: "App shell", group: "structure", component: AppShellMatrix, open: ["menu"] },
  sidebar: { title: "Sidebar", group: "structure", component: SidebarMatrix },
  "workspace-switcher": { title: "Workspace switcher", group: "structure", component: WorkspaceSwitcherMatrix, open: ["menu"] },
  "top-bar": { title: "Top bar", group: "structure", component: TopBarMatrix },
  "account-menu": { title: "Account menu", group: "structure", component: AccountMenuMatrix, open: ["menu"] },
  breadcrumbs: { title: "Breadcrumbs", group: "structure", component: BreadcrumbsMatrix },
  "page-header": { title: "Page header", group: "structure", component: PageHeaderMatrix },
  "section-header": { title: "Section header", group: "structure", component: SectionHeaderMatrix },
  "pane-header": { title: "Pane header", group: "structure", component: PaneHeaderMatrix },
  toolbar: { title: "Toolbar", group: "structure", component: ToolbarMatrix },
  panes: { title: "Workspace panes", group: "structure", component: PanesMatrix },
  inspector: { title: "Inspector panel", group: "structure", component: InspectorMatrix },
  "command-palette": { title: "Command palette", group: "structure", component: CommandPaletteMatrix, open: ["palette"] },
  "filter-bar": { title: "Filter bar and saved views", group: "structure", component: FilterBarMatrix },
  "bulk-action-bar": { title: "Bulk action bar", group: "structure", component: BulkActionBarMatrix },
  layout: { title: "Layout primitives", group: "structure", component: LayoutMatrix },
  "line-chart": { title: "Line and area chart", group: "charts", component: LineChartMatrix },
  "bar-chart": { title: "Bar and stacked bar chart", group: "charts", component: BarChartMatrix },
  "donut-chart": { title: "Donut chart", group: "charts", component: DonutChartMatrix },
  sparkline: { title: "Sparkline", group: "charts", component: SparklineMatrix },
  "data-table": { title: "Data table", group: "data", component: DataTableMatrix },
  "list-rows": { title: "List rows", group: "data", component: ListRowsMatrix },
  "description-list": { title: "Description list", group: "data", component: DescriptionListMatrix },
  "stat-card": { title: "Stat card", group: "data", component: StatCardMatrix },
  "figures-grid": { title: "Figures grid", group: "data", component: FiguresGridMatrix },
  "usage-meter": { title: "Usage meter", group: "data", component: UsageMeterMatrix },
  "activity-feed": { title: "Activity feed", group: "data", component: ActivityFeedMatrix },
  "tree-view": { title: "Tree view", group: "data", component: TreeViewMatrix, open: ["naming"] },
  "code-block": { title: "Code block", group: "data", component: CodeBlockMatrix },
  "diff-view": { title: "Diff view", group: "data", component: DiffViewMatrix },
  "log-viewer": { title: "Log viewer", group: "data", component: LogViewerMatrix },
  "members-list": { title: "Members list", group: "data", component: MembersListMatrix },
  "integration-row": { title: "Integration row", group: "data", component: IntegrationRowMatrix },
  "plan-card": { title: "Plan card", group: "data", component: PlanCardMatrix },
  steps: { title: "Timeline and steps", group: "data", component: StepsMatrix },
  "empty-state": { title: "Empty state and drawings", group: "feedback", component: EmptyStateMatrix },
  "notice-strip": { title: "Notice strip", group: "feedback", component: NoticeStripMatrix },
  "inline-alert": { title: "Inline alert", group: "feedback", component: InlineAlertMatrix },
  banner: { title: "Blocking banner", group: "feedback", component: BannerMatrix },
  "error-page": { title: "Error page", group: "feedback", component: ErrorPageMatrix },
  "unsaved-changes-guard": { title: "Unsaved changes guard", group: "feedback", component: UnsavedChangesGuardMatrix, open: ["dialog"] },
};
