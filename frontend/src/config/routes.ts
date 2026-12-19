export const ROUTES = {
  HOME: "/",
  DASHBOARD: "/dashboard",
  SHOPPING_LISTS: "/shopping",
  SHOPPING_ALL: "/shopping/all",
  SHOPPING_HISTORY: "/shopping/history",
  AUTO_LIST: "/auto-list",
  RECIPES: "/recipes",
  RECIPES_ALL_MY: "/recipes/all",
  RECIPES_VIEW: (id: string) => `/recipes/view/${id}`,
  RECIPES_EDITOR: "/recipes/editor",
  RECIPES_DRAFTS: "/recipes/drafts",
  DEPOSIT_SCREEN: "/deposit",
  TASKS_SCREEN: "/tasks",
  PLANNER: "/planner",
  SETTINGS: "/settings",
  SETTINGS_MEMBERS: "/settings/members",

  // SCIEZKI DYNAMICZNE
  LIST_DETAIL: (id: string) => `/shopping/${id}`,
} as const;
