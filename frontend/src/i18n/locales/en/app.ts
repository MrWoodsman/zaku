import type { LocaleMessages } from "../..";

export const app: LocaleMessages["app"] = {
  home: {
    createTitle: "Create a new group",
    joinTitle: "Join a group",
    createDescription: "Make up a group code and give it to the people you live with so they can join.",
    joinDescription: "Enter the code of a group someone has already created to manage shopping together.",
    chooseAction: "Choose an action",
    joinTab: "Join a group",
    createTab: "Create new",
    recent: "Recently used",
    placeholder: "e.g. {hint}",
    randomize: "Randomize",
    helpLink: "Make up a hard-to-guess name and share it with the people you live with.",
    connectFailed: "Couldn't connect to the server",
    connecting: "Connecting…",
    createSubmit: "Create group",
    joinSubmit: "Join group",
    helpTitle: "What is the group ID about?",
    helpSecurityTitle: "Security and uniqueness",
    helpSecurityText:
      'The app does not need a password to sign in, so the group ID is your only key. A simple name (e.g. "HOME") may be taken or easy to guess. Tap "Randomize" to generate a safe ending.',
    helpSharingTitle: "Sharing lists",
    helpSharingText:
      'To shop together with someone, give them exactly the same ID. When they choose "Join a group" and enter it on their phone, you will be connected in real time.',
    helpClose: "Got it, close",
  },
  onboarding: {
    welcomeTitle: "Welcome!",
    welcomeDesc: "This is your new shopping list.",
    quickAddTitle: "Quick adding",
    quickAddDesc: "Type an item and tap plus.",
    shareTitle: "Sharing",
    shareDesc: "Send the list to the people you live with.",
    accessTitle: "Quick access",
    accessDesc: "Add it to your phone's home screen.",
    back: "Back",
    start: "Let's start",
    next: "Next",
  },
  notificationPrompt: {
    title: "Stay in the loop",
    description:
      "Get a notification when someone else adds items to a shared list. You can turn this on or off at any time in Settings.",
    next: "Next",
  },
  whatsNew: {
    title: "What's new?",
    manual: "News in version ",
    updated: "The app was updated to ",
    gotIt: "Great, let me see!",
    historyHint: "The full change history is in Settings.",
  },
  version: {
    history: "Change history",
    description: "Everything that has changed in the app",
    latest: "Latest",
  },
  underConstruction: "Under construction",
};
