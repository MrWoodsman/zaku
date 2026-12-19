# Wygląd Zaku - standard

Jedno miejsce z zasadami wyglądu, żeby każdy ekran wyglądał tak samo i nie trzeba było
zgadywać. Styl: **„Grafit dopracowany”** - czysto, premium, wygodnie. Wzorcem jest ekran
główny (`features/dashboard/DashboardScreen.tsx`) i Ustawienia.

Zanim zmienisz UI: przeczytaj to, potem skill `apple-design` (dotyk, ruch, dostępność).
Jeśli coś tu nie pasuje do nowej potrzeby - najpierw zmień ten plik, potem kod.

## 1. Trzy zasady

1. **Powierzchnie zamiast obramowań.** Karta odcina się od tła jaśniejszym kolorem, nie ramką.
   Linie tylko jako cienkie separatory wierszy w środku karty.
2. **Pomarańczowy tylko tam, gdzie coś znaczy** (najwyżej ~10% ekranu): aktywna zakładka,
   akcja („Zaplanuj”, „Dodaj kupon”), zaznaczenie, postęp, pilny status. Nigdy jako ozdoba
   (kolorowe tło karty, kafelek pod ikoną, kolorowy nagłówek).
3. **Hierarchia typografią.** Najważniejsza jest wartość (kwota, liczba, nazwa), etykieta jest
   mała i szara. „150” ważniejsze niż „Do kupienia”.

## 2. Kolory (tokeny z `index.css`)

| Do czego | Klasa | Uwagi |
|---|---|---|
| Tło ekranu | `bg-background` | jasny: ciepła szarość, ciemny: prawie czarny |
| Karta, kafelek | `bg-card` | jasny: biała, ciemny: grafit |
| Tekst główny / drugorzędny | `text-foreground` / `text-muted-foreground` | bez `opacity` na tekście |
| Separator w karcie | `border-border/60` | zawsze wcięty od krawędzi karty |
| Akcent (tekst, ikona, postęp) | `text-highlight`, `stroke-highlight`, `bg-highlight` | |
| Wypełniona pilna karta | `bg-highlight-strong text-white` | głębszy pomarańcz - biały tekst czytelny |
| Delikatne tło akcentu | `bg-highlight/15` | tylko małe elementy (np. ✓ ukończonej listy) |

Przyciski drugorzędne leżące wprost na tle ekranu albo drawera: `variant="surface"` (kolor
karty). `secondary` / `outline` tylko w środku karty - na szarym tle znikają.

Zakazane w nowym kodzie: `border border-border` na kartach, `bg-highlight/10` + `border-highlight/20`
jako tło sekcji, `bg-secondary` na samym tle ekranu (w jasnym motywie znika - użyj `bg-card`).

## 3. Kształt i odstępy

- **Rogi: jeden promień dla kart i kafelków - `rounded-xl` (14 px).** Nie `rounded-2xl` (18 px).
  W środku karty mniejsze: zdjęcia/miniatury `rounded-lg`, okrągłe rzeczy `rounded-full`.
- Siatka 4/8 px. Wnętrze karty `px-4`, kafelka `p-4`. Odstęp między sekcjami `gap-6`,
  między kafelkami `gap-3`, pod nagłówkiem ekranu `pb-5`.
- Ekran: `p-4 pt-[max(16px,var(--safe-top))]`.

## 4. Typografia

Font: **Inter** (bez zmian). Najwyżej 4 rozmiary na ekranie:

| Rola | Klasy |
|---|---|
| Tytuł ekranu | `text-3xl font-semibold tracking-tight` (dashboard) / `text-2xl font-bold tracking-tight` |
| Duża wartość (kwota, liczba) | `text-3xl font-semibold leading-none tracking-[-0.03em] tabular-nums` |
| Tekst w wierszu | `text-sm font-medium` (nazwa), `text-xs text-muted-foreground` (dopisek) |
| Etykieta sekcji | `text-xs font-medium tracking-wider uppercase text-muted-foreground` |

Liczby, kwoty, „2 z 12” - zawsze `tabular-nums`.

## 5. Gotowe klocki - używaj zamiast pisać od nowa

| Klocek | Plik | Kiedy |
|---|---|---|
| Nagłówek sekcji | `features/dashboard/components/DashboardCardHeader.tsx` | szara etykieta + link „Planer ›” nad kartą |
| Kafelek | `features/dashboard/components/DashboardTile.tsx` | etykieta + duża wartość + 1 linia; `urgent` tylko dla dziś/jutro |
| Pusty stan | `features/dashboard/components/EmptyInvite.tsx` | karta: opis po lewej, jedna pomarańczowa akcja po prawej |
| Postęp listy | `shared/components/ProgressRing.tsx` | 40 px po lewej w wierszu listy |
| Avatar domownika | `features/members/components/MemberAvatar.tsx` | kolor + pierwsza litera |
| Ustawienia | `features/settings/components/SettingsSection.tsx`, `SettingsRow.tsx` | sekcje i wiersze ustawień |
| Ładowanie ekranu | `shared/components/ScreenSkeleton.tsx`, `shared/ui/skeleton.tsx` | zamiast spinnera |

## 6. Wzorce

**Karta z wierszami** (listy, posiłki):
- `rounded-xl bg-card overflow-hidden`, bez ramki.
- Wiersz: `min-h-14`, `px-4`, element 40 px po lewej (zdjęcie / kółko postępu / avatar),
  nazwa + dopisek, po prawej strzałka `ChevronRight` `text-muted-foreground opacity-60`.
- Separator wcięty: na wewnętrznym elemencie `border-t border-border/60`, nie nad pierwszym
  wierszem. Wszystko w karcie zaczyna się od tej samej lewej linii.
- Grupy w karcie (np. pory dnia): mała etykieta `text-xs`, separator tylko między grupami.

**Układ ekranu głównego**: każda rzecz jest na nim tylko raz. Od góry: kafelek kuponów (tylko
gdy są kupony), „Posiłki na dziś”, „Zadania”, listy zakupów. Nie ma kafelka z tym samym, co
pokazuje sekcja niżej. W nagłówku list stoi liczba do kupienia, a wiersze mają tylko listy, na
których coś zostało (gdy wszystko kupione - jedna linia).

**Kafelek** (kupony): pełny pomarańczowy tylko gdy coś wymaga uwagi **dziś/jutro**
(`DASHBOARD_URGENT_DAYS`). Kilka pilnych rzeczy naraz - podsumuj („2 kupony na 7,00 zł
wygasają jutro”), nie pokazuj tylko pierwszej.

**Zadania na ekranie głównym** (`features/dashboard/components/DashboardTasks.tsx`): karta
z wierszami, tymi samymi co na ekranie zadań (`TaskItem`). Na górze jedna mała linia „N do
zrobienia” (i ile po terminie), niżej jedna lista, najwyżej 3 wiersze: zaległe i dzisiejsze, przy
czym jedno miejsce jest dla zadania bez terminu. Reszta pod „Jeszcze N”. Zadania na później
zostają na ekranie zadań. Odhaczony wiersz zostaje na swoim miejscu.
Filtr wszystkie / prywatne / wspólne to pigułka w nagłówku sekcji, zapamiętany i wspólny
z ekranem zadań.

**Nagłówek ekranu głównego**: data (mała, szara), pod nią tytuł i avatar w jednym wierszu,
wyśrodkowane względem siebie.

**Nagłówek każdego innego ekranu** (`shared/components/ScreenHeader.tsx`): duży tytuł
(`text-3xl font-semibold`) jak w Ustawieniach, akcje po prawej w tym samym wierszu, wyszukiwarka
(`SearchField`) pod tytułem. Bez kolorowego kafelka z ikoną obok tytułu. Przyciski-ikony w
nagłówku: `Button variant="surface" size="icon-lg"`; jedna główna akcja („Dodaj +”) może być
`variant="accent"`.

**Historia i skok do daty** (`features/shopping/ShoppingHistoryScreen.tsx`): w nagłówku przycisk
z kalendarzem (`variant="surface"`) jako `trigger` w `shared/components/DatePicker.tsx` (z `minDate`:
rok i miesiąc z listy, tylko dni od pierwszego wpisu do dziś). Wybrany dzień pokazuje pigułka pod tytułem „Do 5 marca 2026 ✕”,
która wraca do najnowszych. W wierszu po prawej godzina, a kto kupił - w dopisku, tak jak na liście;
gdy nie wiadomo, kto - nic (żadnego zastępczego kółka).

**Kto kupił na liście** (`features/shopping/components/ItemCard.tsx`): w dopisku kupionego produktu,
po ilości: `·`, małe kółko `MemberAvatar` (16 px) i imię. Gdy nie wiadomo, kto - nic.

**Kolekcje rzeczy** (listy zakupów, kupony): jedna karta z wierszami, nie osobna karta na każdą
rzecz. Gdy rzeczy mają stany (kupony: do wykorzystania / po terminie / wykorzystane) - osobna
sekcja z etykietą na każdy stan. Stan pokazuje tekst w wierszu (pomarańczowy „wygasa jutro”),
nie ramka.

**Przycisk „Utwórz”** (`features/dashboard/components/QuickCreate.tsx`): jedyny pływający przycisk, tylko
na ekranie głównym, prawy dolny róg nad paskiem. Arkusz: najpierw wybór (siatka 2×2: Produkt,
Lista, Kupon, Zadanie), potem w tym samym arkuszu pole tylko na to, czego wybór
potrzebuje. Produkty seriami (arkusz się nie zamyka), nowa lista przechodzi od razu do produktów,
kupon i zadanie to ich formularze wprost w arkuszu (bez
drugiego drawera). Wstecz po lewej w linii wyśrodkowanego tytułu.

**Lista zmian** (`features/settings/components/ReleaseChanges.tsx`): w „Co nowego” i historii wersji wpisy
są pogrupowane pod małymi etykietami Nowe / Ulepszone / Poprawki, w języku aplikacji.

**Nowe wydanie** (`features/settings/components/NewReleaseCard.tsx`): gdy na GitHubie jest nowsze
wydanie niż zainstalowane, w Ustawieniach pod tytułem stoi osobna karta (`rounded-xl bg-card`):
pomarańczowa ikona na `bg-highlight/15`, „Dostępna wersja vX.Y.Z”, w dopisku, że aktualizuje
administrator, po prawej strzałka na zewnątrz. Otwiera opis wydania. Bez okienek, toastów i
przycisku aktualizacji; gdy nie da się sprawdzić - nic.

**Wybór osoby** (planer, ekran główny): szara pigułka (`bg-card`), w kolorze osoby tylko gdy
jest wybrana. Nigdy pełny pomarańczowy przycisk.

**Puste stany**: zawsze mówią, czego brakuje, i dają jedną akcję. Nie duplikuj tego samego
zaproszenia w dwóch miejscach, chyba że inaczej znikłaby kontrolka (np. wybór osoby).

**Nie chowaj kontrolek razem z treścią.** Jeśli filtr (np. wybór osoby) może dać pusty wynik,
karta z filtrem zostaje, z pustym stanem w środku.

**Drawer i klawiatura** (`shared/ui/drawer.tsx`): może być wysoki (prawie cały ekran), przy
otwartej klawiaturze sam skraca się do miejsca nad nią, a treść przewija się w środku. Nie
ustawiaj w nakładkach własnej obsługi klawiatury ani `bottom`. Od iOS 27.3 układ zmniejsza
sama przeglądarka (`interactive-widget=resizes-content`), a kod drawera działa tylko na
starszych.

## 7. Dotyk i ruch

- Cel dotyku min. **44 px** (mniejsze przyciski: `after:absolute after:-inset-…`).
- Wciśnięcie: karty/kafelki `active:scale-[0.98]`, małe okrągłe `active:scale-95`, wiersze
  `active:bg-muted`, linki tekstowe `active:opacity-60`. Zawsze z `transition-…
  duration-160 ease-snappy` i `motion-reduce:transition-none` (+ `motion-reduce:active:scale-100`).
- Animujemy tylko `transform` i `opacity`. Nigdy `transition: all`.

## 8. Teksty

- Wszystko przez `t()` (PL i EN, `frontend/src/i18n`). Polska odmiana przez formy plural
  (`one / few / many / other`).
- Krótko i konkretnie: „Cześć, Mikołaj”, „Nic w planie”, „Zaplanuj”. Bez „proszę”,
  bez wykrzykników w komunikatach systemu.
- Etykiety bez kropki na końcu, opisy z kropką.

## 8a. Pierwsze uruchomienie

Kolejność: **język → funkcje → grupa → powiadomienia**.

- Pierwsze uruchomienie startuje po angielsku, wybór języka jest na pierwszym ekranie i działa od
  razu. Kto używał apki wcześniej, zostaje przy swoim języku.
- Ekrany funkcji przewija się palcem albo przyciskiem. Zawsze jest „Wstecz” i „Pomiń”, a jeden
  główny przycisk (`variant="raised"`, `h-12`) na dole.
- **Ilustracje to mini-ekrany apki** (`features/onboarding/components/Illustrations.tsx`): te same karty,
  avatary i kółka postępu co w środku, na tle ekranu. Bez dużych ikon w świecących kółkach i bez
  plików graficznych. Teksty przez `t()`, całość `aria-hidden`.
- Ilustracja pokazuje tylko to, co apka naprawdę robi.
- Ruch: co najwyżej jeden element ilustracji „dojeżdża”, gdy ekran staje się aktywny.

## 9. Stan przejścia na nowy wygląd

Zrobione: wszystkie ekrany, nakładki (drawery), okno potwierdzenia, onboarding, „Co nowego”,
komunikaty (toasty: neutralna karta, kolor tylko w ikonie).
Świadomie zostawione: bilet kuponu (`DepositTicket`) - biały „papierowy” wygląd jak prawdziwy
kupon; font o stałej szerokości tylko dla kodów (kod kreskowy, kod grupy).

**Komunikaty (toasty)**: zawsze `showSuccessToast / showErrorToast / showInfoToast`, tekst przez
`t()`. Nigdy surowy błąd z przeglądarki czy serwera (`error.message`) - zamiast tego co się stało
i co zrobić.

**Zwijane sekcje**: etykieta sekcji jest przyciskiem (min. 44 px, strzałka po prawej). Stan
zapamiętany w `localStorage`. „Kupione” na liście domyślnie zwinięte, sekcje kuponów rozwinięte.
