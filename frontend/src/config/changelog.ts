// Release history shown in VersionBadge (Settings) and WhatsNewOverlay.
// The newest release MUST always be the FIRST entry - LATEST_VERSION comes from it.
// Written only when releasing (rules in CLAUDE.md, "Releases")
export type ChangeType = "new" | "improved" | "fix";

export interface Change {
  type: ChangeType;
  pl: string;
  en: string;
}

export interface Release {
  version: string;
  date: string;
  // Plain strings are releases from before types and English - Polish only, shown as they are
  changes: Change[] | string[];
}

export const CHANGELOG: Release[] = [
  {
    version: "0.66.0",
    date: "19.12.2026",
    changes: [
      {
        type: "new",
        pl: "Zadanie dodasz też z przycisku „+” na ekranie głównym, w tym samym oknie",
        en: "You can now add a task from the “+” button on the home screen, in the same sheet",
      },
      {
        type: "new",
        pl: "Na ekranie głównym widzisz zadania i odhaczasz je na miejscu, z filtrem: wszystkie, prywatne albo wspólne",
        en: "The home screen now shows your tasks and you can tick them off right there, filtered by all, private or shared",
      },
      {
        type: "new",
        pl: "Na listach i w historii zakupów widać, kto kupił produkt",
        en: "Lists and shopping history now show who bought each item",
      },
      {
        type: "new",
        pl: "W historii zakupów wybierzesz datę, żeby od razu przejść do tego dnia",
        en: "You can pick a date in the shopping history to jump straight to that day",
      },
      {
        type: "improved",
        pl: "Ekran główny jest prostszy: liczbę rzeczy do kupienia widać w nagłówku list, a puste listy i kafelek kuponów bez kuponów się nie pokazują",
        en: "The home screen is simpler: the number of items to buy sits in the lists header, and finished lists and an empty coupon tile are hidden",
      },
      {
        type: "improved",
        pl: "Komunikaty odsuniesz palcem w górę lub w bok, także gdy otwarte jest okienko",
        en: "You can swipe notifications up or sideways, even while a sheet is open",
      },
      {
        type: "improved",
        pl: "Historia zmian jest pogrupowana na nowości, ulepszenia i poprawki, a nowe wpisy są też po angielsku",
        en: "The change history is grouped into new, improved and fixed, and new entries are in English too",
      },
      {
        type: "fix",
        pl: "Przy szybkim dodawaniu produktów okno nie przesuwa się już na boki",
        en: "The quick add products sheet no longer slides sideways",
      },
      {
        type: "fix",
        pl: "Po powrocie na ekran główny jesteś w tym samym miejscu co wcześniej",
        en: "Going back to the home screen keeps your scroll position",
      },
      {
        type: "fix",
        pl: "Na iOS 27.3 klawiatura nie przesuwa już strony pod otwartym okienkiem",
        en: "On iOS 27.3 the keyboard no longer shifts the page behind an open sheet",
      },
      {
        type: "fix",
        pl: "Edycja kupionego produktu nie zmienia już godziny zakupu",
        en: "Editing a bought item no longer changes the time it was bought",
      },
    ],
  },
  {
    version: "0.65.0",
    date: "16.12.2026",
    changes: [
      "Nowe pierwsze uruchomienie - najpierw wybierasz język (angielski albo polski), potem w kilku ekranach widzisz, co potrafi aplikacja",
      "Nowy ekran dołączania do grupy: duży kod pod kulkami domowników zmienia się w trakcie pisania, a przełączanie między „Dołącz” i „Utwórz” niczego nie przesuwa",
      "„Losuj” zmienia końcówkę kodu, zamiast doklejać kolejne",
    ],
  },
  {
    version: "0.64.1",
    date: "16.12.2026",
    changes: [
      "Na iPhonie z iOS 27.3 zniknął niepotrzebny odstęp nad nagłówkami. Na starszych wersjach iOS zostaje, żeby rozmycie u góry ekranu nie zasłaniało treści",
    ],
  },
  {
    version: "0.64.0",
    date: "09.12.2026",
    changes: [
      "Nowe Zadania - zapisuj domowe sprawy, np. „wynieś śmieci”, z opisem, datą i godziną albo bez terminu",
      "Zadania osobiste widzisz tylko ty, wspólne - cała grupa. Przełącznikiem na górze wybierasz: wszystkie, osobiste albo wspólne",
      "Zadania są ułożone według dni, a zaległe czekają przy dzisiejszych z informacją, ile dni minęło. Starsze, już zrobione, wczytasz przyciskiem „Pokaż wcześniejsze”",
      "Przy zrobionym zadaniu wspólnym widać, kto je wykonał, a gdy po terminie - kiedy było planowane",
      "Kliknij zadanie, żeby zobaczyć szczegóły: możesz je poprawić, odhaczyć, przywrócić albo usunąć przytrzymaniem",
      "Okienka na telefonie nie uciekają już poza górę ekranu, gdy wysunie się klawiatura - to, co się nie mieści, przewiniesz w środku",
    ],
  },
  {
    version: "0.63.0",
    date: "28.11.2026",
    changes: [
      "Nowy wygląd całej aplikacji - spokojniejsze kolory, karty bez ramek i ten sam styl na każdym ekranie. Pomarańczowy zostaje tam, gdzie coś jest ważne",
      "Aplikacja otwiera się na ekranie głównym. Na górze powitanie z twoim imieniem, a pod nim kafelki: kupony, ile zostało do kupienia i najbliższy posiłek",
      "Kafelek kuponów robi się pomarańczowy, gdy coś wygasa dziś lub jutro - a gdy kilka naraz, pokazuje ile i na jaką kwotę",
      "Listy zakupów mają przy sobie kółko postępu, a na liście „Kupione” jest domyślnie zwinięte. Po odhaczeniu od razu widać ✓, zanim produkt się przeniesie",
      "Kupony są podzielone na sekcje: do wykorzystania, po terminie i wykorzystane - każdą możesz zwinąć",
      "Menu i przyciski są większe, łatwiej trafić w nie palcem",
      "Opcje listy pokazują, ile produktów usuniesz, zanim przytrzymasz przycisk",
      "Nowy przycisk „+” na ekranie głównym - jednym miejscem dodasz produkt, nową listę albo kupon. Najpierw wybierasz, co tworzysz, potem wpisujesz tylko to, co potrzebne",
      "Produkty dodasz z „+” jeden po drugim, bez zamykania okna - wybierasz listę, wpisujesz nazwę i ilość, a na górze widać, co już dodałeś. Aplikacja pamięta ostatnią listę",
      "Nowa lista utworzona z „+” od razu przechodzi do dodawania na nią produktów",
      "Wkrótce: zadania dla domowników, np. „wynieś śmieci” - zapowiedź jest już w oknie „+”",
    ],
  },
  {
    version: "0.62.0",
    date: "28.11.2026",
    changes: [
      "Przypomnienia o kończących się kuponach kaucji - raz dziennie o 9:00: tydzień, 3 dni i dzień przed końcem ważności oraz w ostatnim dniu. Włączasz je w Ustawieniach, osobno na każdym telefonie",
      "Nowa sekcja Powiadomienia w Ustawieniach - osobno włączysz powiadomienia o nowych produktach na listach i przypomnienia o kuponach",
      "Kliknięcie w powiadomienie otwiera od razu właściwe miejsce: listę, do której coś dodano, albo ekran kaucji",
      "Powiadomienia o listach mają poprawną polską odmianę, np. „Dodano 2 nowe produkty”",
      "„Dzisiaj” i wygasłe kupony liczą się zawsze według czasu polskiego, niezależnie od ustawień serwera",
      "Domownicy - po dołączeniu do grupy wybierasz, kim jesteś, albo dodajesz siebie. Planer od razu pokazuje twoje posiłki",
      "Ustawienia mają nowy układ: na górze ty, potem to, co dotyczy tylko tego telefonu, i to, co widzi cała grupa",
      "W Ustawieniach jest lista domowników - dodasz też kogoś bez telefonu, np. dziecko, zmienisz imię i kolor albo to, kim jesteś na tym telefonie",
    ],
  },
  {
    version: "0.61.0",
    date: "28.11.2026",
    changes: [
      "Aplikacja jest teraz po angielsku - język zmienisz w Ustawieniach. Po angielsku są wszystkie ekrany, powiadomienia, komunikaty błędów, daty i kwoty",
      "Waluta grupy - wybierasz ją w Ustawieniach (np. złoty, euro, funt) i dotyczy wszystkich w grupie, np. kuponów kaucji. Zmiana nie przelicza kwot, zmienia tylko ich oznaczenie",
      "W „Dostosuj pasek” ustawisz kolejność zakładek - łapiesz uchwyt i przeciągasz w górę lub w dół",
      "Lista sklepów jest ułożona według alfabetu wybranego języka, więc „Żabka” nie ląduje już na końcu",
    ],
  },
  {
    version: "0.60.0",
    date: "07.11.2026",
    changes: [
      "Nowa zakładka Planer - zaplanuj śniadanie, obiad i kolację na każdy dzień tygodnia",
      "Do planu dodasz przepis z aplikacji albo wpiszesz własny posiłek, np. „pizza na mieście”",
      "Osoby z własnym kolorem - dodaj domowników, przełączaj się między nimi i zobacz, kto co je. Wspólne posiłki widać u wszystkich",
      "Lista zakupów z planu jednym kliknięciem - na ten lub następny tydzień (od piątku aplikacja podpowiada następny), 7 dni, miesiąc albo własny zakres wybrany w kalendarzu. Składniki z zaplanowanych przepisów sumują się, a to, co już masz, możesz odznaczyć",
      "Kolor osoby wybierzesz z gotowych albo ustawisz własny",
      "Dni przewijasz palcem jak rolkę - wybrany dzień jest większy i ustawia się na środku, a pod paskiem treść łagodnie znika w tle",
      "Więcej posiłków w ciągu dnia: drugie śniadanie i przekąska. Każda osoba wybiera, które posiłki chce widzieć",
      "Lista zakupów i ustawienia posiłków są w menu „⋯” w nagłówku planera",
      "Dolne menu ma przycisk „Więcej”, pod którym chowają się pozostałe zakładki. W „Dostosuj pasek” wybierasz, które zakładki (do 4) mają być zawsze na wierzchu - ustawienie jest osobne na każdym telefonie",
      "Własne wpisy w planerze mają ikonę ołówka i podpis „bez składników”, a przy tworzeniu listy zakupów aplikacja ostrzega, ile posiłków nie doda żadnych składników",
      "Przepisy mają liczbę porcji - wpiszesz ją w edytorze, a widać ją na ekranie przepisu i na kartach w listach przepisów. Starsze przepisy uzupełnisz przy okazji edycji, nic się w nich nie psuje",
      "Na ekranie przepisu zmienisz liczbę porcji przyciskami „−” i „+” - ilości składników przeliczą się same. Trójkąt z ostrzeżeniem przypomina, że ilości są przybliżone, i pozwala wrócić do oryginału",
      "Liczbę porcji możesz zmienić też przy dodawaniu składników do listy zakupów - na listę trafią już przeliczone ilości",
      "Przy dodawaniu przepisu do planera wybierasz, na ile porcji go planujesz. W planie widać tę liczbę, a kliknięcie otwiera przepis od razu przeliczony. Lista zakupów z planu uwzględnia porcje każdego posiłku",
      "Drobne poprawki: informacje pod tytułem przepisu zawijają się czytelnie, a liczba porcji ma poprawną polską odmianę",
      "Grupę tworzysz i dołączasz do niej osobno. „Dołącz do grupy” nie założy już przypadkiem nowej grupy po literówce ani nie wpuści do cudzej, np. po wpisaniu „DOM” - gdy kodu nie ma, zobaczysz „Nie ma takiej grupy”, a przy tworzeniu zajętego kodu „Taki kod już istnieje”",
      "Jeśli Twojej grupy już nie ma, aplikacja wraca na ekran startowy zamiast pokazywać puste ekrany",
      "Podczas wczytywania zamiast kręcącego się kółka widać zarys ekranu, który za chwilę się wypełni. Przy szybkim wczytaniu nic nie miga",
    ],
  },
  {
    version: "0.59.4",
    date: "25.10.2026",
    changes: [
      "Poprawka dla iOS 27: system rozmywał górną krawędź ekranu, przez co wyszukiwarka i przyciski wyglądały na nieostre - treść jest teraz odsunięta od góry i pozostaje wyraźna",
      "Na iOS 27 dolne menu nie zostawia już pustego pasa pod spodem i przylega do krawędzi ekranu",
    ],
  },
  {
    version: "0.59.3",
    date: "24.10.2026",
    changes: [
      "Dodawanie wielu produktów z rzędu: okienko nie chowa się już pod klawiaturą i nie skacze w dół i w górę po kliknięciu „Zapisz produkt”",
      "Zdjęcie kuponu po przybliżeniu jest ostre - wcześniej przybliżone zdjęcie zostawało rozmyte, nawet po wczytaniu pełnej jakości",
    ],
  },
  {
    version: "0.59.2",
    date: "03.10.2026",
    changes: [
      "Przy dodawaniu i edycji kuponu podajesz datę otrzymania i liczbę dni ważności - data ważności liczy się sama i jest zaznaczona w kalendarzu",
      "Kwotę kuponu wpiszesz z przecinkiem - na iPhonie pokazuje się klawiatura numeryczna z przecinkiem",
      "Okienko „Co nowego?” pokazuje do 3 ostatnich wersji, jeśli ominąłeś kilka aktualizacji",
    ],
  },
  {
    version: "0.59.1",
    date: "03.10.2026",
    changes: [
      "Naprawiono odczyt kodu z kuponów, np. z Lidla - w numerze pojawiały się nawiasy, których nie ma na kuponie, a kod kreskowy w aplikacji mógł nie działać przy kasie. Już dodane kupony poprawią się same",
    ],
  },
  {
    version: "0.59.0",
    date: "03.10.2026",
    changes: [
      "Nowa zakładka Kaucja - trzymaj kupony za butelki w jednym miejscu, a przy kasie pokaż kod kreskowy prosto z telefonu",
      "Dodawanie kuponu ze zdjęcia - kod odczytuje się sam, wystarczy dopisać kwotę, datę ważności i sklep",
      "Podsumowanie, ile pieniędzy czeka do odebrania, oraz wyraźne oznaczenie kuponów, które wkrótce wygasną lub są po terminie",
      "Sortowanie kuponów po dacie ważności, kwocie, sklepie lub dacie dodania i ukrywanie wykorzystanych",
      "Ulubione i ukryte sklepy wspólne dla całej grupy - ulubione pokazują się na górze listy",
      "Zdjęcie kuponu na pełnym ekranie z przybliżaniem, edycja i usuwanie kuponu",
      "Ważne akcje (wykorzystanie kuponu, usuwanie list, produktów i przepisów) wymagają teraz przytrzymania - koniec z przypadkowym usunięciem",
      "Odświeżony wygląd głównych przycisków",
      "Zdjęcia ładują się szybciej - najpierw lżejsza wersja, potem pełna jakość",
      "Okienko „Co nowego?” po każdej aktualizacji aplikacji - można je też otworzyć w Ustawieniach, a historia zmian ma nowy wygląd",
      "Nowa ikona aplikacji",
      "Poprawiony rozmiar tekstu w całej aplikacji",
      "Z dolnego menu zniknęła zakładka, która jeszcze nic nie robiła",
      "Drobne poprawki: większy kalendarz, wyszukiwanie sklepów, przyciski w nagłówkach nie przeskakują między zakładkami",
      "Dokładniejsze logi błędów na serwerze - problemy będą szybciej znajdowane i naprawiane",
    ],
  },
  {
    version: "0.58.0-beta.1",
    date: "09.09.2026",
    changes: [
      "Wersja testowa (beta) - jeśli coś nie działa jak trzeba, daj znać",
      "Dodano powiadomienia push - dostaniesz powiadomienie, gdy ktoś inny doda produkty do wspólnej listy (włącz/wyłącz w Ustawieniach)",
      "Naprawiono odstępy w przeglądarce mobilnej (Safari/Chrome) - treść nie chowała się już pod górnym paskiem ani nie było pustego miejsca nad dolnym menu",
    ],
  },
  {
    version: "0.57.1",
    date: "05.09.2026",
    changes: ["Naprawiono błąd builda blokujący aktualizację aplikacji na serwerze"],
  },
  {
    version: "0.57.0",
    date: "05.09.2026",
    changes: [
      "Odświeżenie wyglądu całej aplikacji - nowy kolor akcentu (pomarańczowy) na przyciskach, plakietkach i zaznaczonych produktach",
      "Przebudowa list zakupowych - pasek postępu i wyraźne oznaczenie ukończonej listy zamiast samych liczb",
      "Przebudowa ekranu historii zakupów - czytelniejsze karty produktów zamiast gołego tekstu",
      "Przebudowa ekranu ustawień na prostszą listę oraz dodanie wyboru języka interfejsu (na razie samo przełączanie, bez tłumaczenia treści)",
      "Nowe ilustracje na ekranie powitalnym i w samouczku (wcześniej były tam puste placeholdery)",
      "Poprawki drobnych błędów wizualnych (nierówne obrysy i odstępy na kartach, cień dający wrażenie krzywych rogów)",
      "Naprawiono lukę bezpieczeństwa pozwalającą zresetować lub skasować cudzą listę bez dostępu do grupy",
    ],
  },
  {
    version: "0.56.1",
    date: "31.08.2026",
    changes: ["Naprawiono spowolnienie przy odznaczaniu produktów na dużych listach zakupów"],
  },
  {
    version: "0.56.0",
    date: "31.08.2026",
    changes: [
      "Dodanie histori zakupionych prduktów, z grupowaniem na dni dzięki czemu łatwo można sprawdzić co ostatnio było zakupione",
    ],
  },
  {
    version: "0.55.0",
    date: "08.08.2026",
    changes: [
      "Dodanie ekranów ładowania oraz ekranów jeśli żadana rzecz nie zostanie znaleziona",
    ],
  },
  {
    version: "0.54.0",
    date: "08.08.2026",
    changes: [
      "Dodanie przekierownia na ekran list po dodaniu składników z przepisu do listy",
      "Dodanie komunikatuów (toast) sukcesu oraz informacyjnego",
      "Poprawienie komunikatu (toast) error",
      "Dodanie komunikatów (toast) to większej ilośći cznośći, dla lepszej przejrzystośći co sie stało",
    ],
  },
  {
    version: "0.53.1",
    date: "05.08.2026",
    changes: ["Naprawienie problemu ze startowaniem serwera"],
  },
  {
    version: "0.53.0",
    date: "03.08.2026",
    changes: [
      "Dodanie ekranu wyświetlającego wszystkie twoje przepisy dla łatwiejszego zarządzania",
      "Poprawienie wychodzenia z edycji przepisów, teraz wraca do ostatniej karty",
    ],
  },
  {
    version: "0.52.1",
    date: "02.08.2026",
    changes: ["Naprawienie błędu podczas scrolowani listy przepisów"],
  },
  {
    version: "0.52.0",
    date: "31.07.2026",
    changes: ["Opcja importowania składników z przepisu prosto do listy"],
  },
  {
    version: "0.51.1",
    date: "30.07.2026",
    changes: ["Naprawienie błędu podczas próby zapisania przepisu ze zdjęciem"],
  },
  {
    version: "0.51.0",
    date: "30.07.2026",
    changes: [
      "Dodanie informacji o tym że przepis jest twój",
      "Ulepszenie UI overlaya dla lepszej czytelności, wraz z wyświetlaniem ilości przepisów do dokończenia",
      "Naprawiono otwieranie się pustego formularza podczas edycji przepisu",
    ],
  },
  {
    version: "0.5.0",
    date: "29.07.2026",
    changes: [
      "Dodanie modułu przepisów, z możliwościa tworzenia przepisów",
      "Poprawienie UI na elementach do wybierania",
    ],
  },
  {
    version: "0.4.1",
    date: "15.07.2026",
    changes: [
      "Naprawiono wyświetlanie fałszywych komunikatów o braku połączenia; aplikacja pokazuje teraz precyzyjne informacje o błędach.",
    ],
  },
  {
    version: "0.4.0",
    date: "14.07.2026",
    changes: [
      "Dodano menu grupowych zmian (zaznacz/odznacz wszystko, usuwanie).",
      "Wdrożono błyskawiczne optymistyczne UI dla akcji masowych.",
      "Wprowadzono moduł motywów wizualnych i dostosowano kolory komponentów.",
      "Zabezpieczono formularze przed błędami spacji z autokorekty na telefonach.",
      "Zaktualizowano ikony w aplikacji na bardziej spójne.",
      "Dodano widok wersji i historii zmian (Changelog) w ustawieniach.",
    ],
  },
  {
    version: "0.3.0",
    date: "08.07.2026",
    changes: [
      "Całkowita migracja bazy danych na SQLite – większa szybkość i niezawodność.",
      "Wprowadzono system Grup Współdzielonych (dołączanie, opuszczanie, pamięć ostatnich grup).",
      "Rozbudowano produkty o podawanie ilości oraz jednostek miary.",
      "Zmieniono interfejs przycisków na wygodne, wysuwane z dołu menu (Drawers).",
      "Poprawiono płynność animacji rozwijania list i przechodzenia między ekranami.",
    ],
  },
  {
    version: "0.2.0",
    date: "01.07.2026",
    changes: [
      "Dodano system powiadomień na ekranie (Toasty) o sukcesie lub błędzie operacji.",
      "Wdrożono odświeżanie list i produktów w tle na żywo (Live Update).",
      "Naprawiono irytujący błąd z chowającą się klawiaturą podczas wpisywania.",
      "Dodano błyskawiczną reakcję interfejsu przy odhaczaniu produktów (Optimistic Update).",
      "Poprawiono podświetlanie elementów i automatyczne łapanie ostrości (focus) przez formularze.",
    ],
  },
  {
    version: "0.1.0",
    date: "25.06.2026",
    changes: [
      "Pierwsza działająca wersja PWA naszej aplikacji zakupowej.",
      "Podstawowy system zarządzania listami: przeglądanie, tworzenie, edycja i wyszukiwanie.",
      "Połączenie interfejsu (TanStack Query) z autorskim API backendowym.",
      "Uporządkowanie architektury projektu i komponentów interfejsu użytkownika.",
    ],
  },
];

export const LATEST_VERSION = CHANGELOG[0].version;
