import type { LocaleMessages } from "../..";

export const settings: LocaleMessages["settings"] = {
  title: "Settings",
  madeBy: "Zaku — made by MrWoodsman",
  group: {
    title: "Group",
    description: "Share this code with the people you want to share your shopping lists with.",
    id: "Group ID",
    copied: "Code copied to clipboard!",
    leave: "Leave group",
  },
  currency: {
    title: "Currency",
    description:
      "The currency of vouchers and other amounts. Applies to the whole group. Changing it does not convert amounts, it only changes their label.",
    label: "Group currency",
    changed: "Group currency changed to {currency}",
  },
  appearance: {
    title: "Appearance",
    description: "Choose your preferred interface theme.",
    light: "Light",
    dark: "Dark",
    system: "System",
  },
  language: {
    title: "Language",
    description: "Choose the language of the app.",
    label: "Interface language",
  },
  notifications: {
    title: "Notifications",
    description: "Get a notification when someone else adds items to a shared list.",
    push: "Push notifications",
    enabled: "Notifications turned on",
    disabled: "Notifications turned off",
    noPermission: "Notifications are not allowed in the browser",
    blocked:
      "Notifications are blocked for this site - to turn them on, change it in the site settings of your browser.",
  },
  app: {
    title: "App",
    whatsNew: "What's new in v{version}",
  },
};
