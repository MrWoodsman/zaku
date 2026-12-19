import type { LucideIcon } from "lucide-react";
import { CalendarDays, ChefHat, FileTextIcon, LayoutDashboardIcon, ListChecks, LogsIcon, Settings, TicketSlash } from "lucide-react";
import { ROUTES } from "@/config/routes";
import type { MessageKey } from "@/i18n";

export type NavTabId = "dashboard" | "lists" | "history" | "deposit" | "planner" | "recipes" | "settings" | "tasks";

export interface NavTab {
  id: NavTabId;
  labelKey: MessageKey;
  to: string;
  icon: LucideIcon;
  isActive: (path: string) => boolean;
}

// Every screen reachable from the bottom bar / the "More" sheet, in their natural order
export const NAV_TABS: NavTab[] = [
  {
    id: "dashboard",
    labelKey: "nav.dashboard",
    to: ROUTES.DASHBOARD,
    icon: LayoutDashboardIcon,
    isActive: (path) => path.startsWith(ROUTES.DASHBOARD),
  },
  {
    id: "lists",
    labelKey: "nav.lists",
    to: ROUTES.SHOPPING_LISTS,
    icon: ListChecks,
    // the history lives under /shopping too, but has its own tab
    isActive: (path) => path.startsWith(ROUTES.SHOPPING_LISTS) && path !== ROUTES.SHOPPING_HISTORY,
  },
  {
    id: "history",
    labelKey: "nav.history",
    to: ROUTES.SHOPPING_HISTORY,
    icon: LogsIcon,
    isActive: (path) => path === ROUTES.SHOPPING_HISTORY,
  },
  {
    id: "tasks",
    labelKey: "nav.tasks",
    to: ROUTES.TASKS_SCREEN,
    icon: FileTextIcon,
    isActive: (path) => path === ROUTES.TASKS_SCREEN,
  },
  {
    id: "deposit",
    labelKey: "nav.deposit",
    to: ROUTES.DEPOSIT_SCREEN,
    icon: TicketSlash,
    isActive: (path) => path.startsWith(ROUTES.DEPOSIT_SCREEN),
  },
  {
    id: "planner",
    labelKey: "nav.planner",
    to: ROUTES.PLANNER,
    icon: CalendarDays,
    isActive: (path) => path.startsWith(ROUTES.PLANNER),
  },
  {
    id: "recipes",
    labelKey: "nav.recipes",
    to: ROUTES.RECIPES,
    icon: ChefHat,
    isActive: (path) => path.startsWith(ROUTES.RECIPES),
  },
  {
    id: "settings",
    labelKey: "nav.settings",
    to: ROUTES.SETTINGS,
    icon: Settings,
    isActive: (path) => path.startsWith(ROUTES.SETTINGS),
  },
];

// With "More" that makes 5 buttons - the most that fit comfortably on a phone
export const MAX_PINNED_TABS = 4;

// The app opens on the dashboard, so its tab is pinned first - starting on a screen whose tab
// hides under "More" would be confusing. Only for phones that never customised the bar.
export const DEFAULT_PINNED_TABS: NavTabId[] = ["dashboard", "lists", "deposit", "planner"];
