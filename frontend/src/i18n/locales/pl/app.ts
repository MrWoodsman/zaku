// Screens that are not a feature of their own: start screen, onboarding, prompts, release notes
export const app = {
  home: {
    createTitle: "Utwórz nową grupę",
    joinTitle: "Dołącz do grupy",
    createDescription: "Wymyśl kod grupy i podaj go domownikom, aby mogli do niej dołączyć.",
    joinDescription:
      "Wpisz kod grupy, którą ktoś już utworzył, aby zarządzać wspólnymi zakupami.",
    chooseAction: "Wybierz akcję",
    joinTab: "Dołącz do grupy",
    createTab: "Utwórz nową",
    recent: "Ostatnio używane",
    placeholder: "np. {hint}",
    randomize: "Losuj",
    helpLink: "Wymyśl trudną nazwę i udostępnij ją domownikom.",
    connectFailed: "Nie udało się połączyć z serwerem",
    connecting: "Łączenie…",
    createSubmit: "Utwórz grupę",
    joinSubmit: "Dołącz do grupy",
    helpTitle: "O co chodzi z ID Grupy?",
    helpSecurityTitle: "Bezpieczeństwo i unikalność",
    helpSecurityText:
      'Aplikacja nie wymaga logowania hasłem, więc ID grupy to Twój jedyny klucz. Prosta nazwa (np. "DOM") może być zajęta albo łatwa do odgadnięcia. Kliknij przycisk "Losuj", aby wygenerować bezpieczną końcówkę.',
    helpSharingTitle: "Współdzielenie list",
    helpSharingText:
      'Aby robić zakupy wspólnie z drugą osobą, musisz podyktować jej dokładnie to samo ID. Kiedy wybierze "Dołącz do grupy" i wpisze je na swoim telefonie, połączycie się w czasie rzeczywistym.',
    helpClose: "Rozumiem, zamknij",
  },
  onboarding: {
    welcomeTitle: "Witaj!",
    welcomeDesc: "To Twoja nowa lista zakupów.",
    quickAddTitle: "Szybkie dodawanie",
    quickAddDesc: "Wpisz produkt i naciśnij plus.",
    shareTitle: "Udostępnianie",
    shareDesc: "Wyślij listę do domowników.",
    accessTitle: "Szybki dostęp",
    accessDesc: "Dodaj do ekranu głównego telefonu.",
    back: "Wstecz",
    start: "Zaczynamy",
    next: "Dalej",
  },
  notificationPrompt: {
    title: "Bądź na bieżąco",
    description:
      "Dostawaj powiadomienie, gdy ktoś inny doda produkty do wspólnej listy. W każdej chwili możesz to włączyć lub wyłączyć w Ustawieniach.",
    next: "Dalej",
  },
  whatsNew: {
    title: "Co nowego?",
    manual: "Nowości w wersji ",
    updated: "Aplikacja została zaktualizowana do ",
    gotIt: "Super, sprawdzam!",
    historyHint: "Pełna historia zmian jest w Ustawieniach.",
  },
  version: {
    history: "Historia zmian",
    description: "Wszystko, co zmieniło się w aplikacji",
    latest: "Najnowsza",
  },
  underConstruction: "W Trakcie budowy",
};
