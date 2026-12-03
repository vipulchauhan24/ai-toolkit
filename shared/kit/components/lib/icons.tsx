// The Lucide icons the kit uses, in one place. A component imports its icons from here, so the set stays small and
// every icon is drawn the same way: outline, 16px, a 1.5px stroke.
export {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  CircleCheck,
  CircleX,
  Copy,
  Ellipsis,
  Info,
  Minus,
  Monitor,
  Moon,
  Plus,
  Search,
  Sun,
  TriangleAlert,
  X,
} from "lucide-react";

/** Props for every icon: 16px, a 1.5px stroke, hidden from screen readers (the control carries the name). */
export const iconProps = { size: 16, strokeWidth: 1.5, "aria-hidden": true } as const;
