import type { Shop } from "@shared/types";

const statusRank = (shop: Shop) => (shop.status === "favorite" ? 0 : shop.status === "hidden" ? 2 : 1);

// Favorites first, hidden last, "Inny" (Other) at the end of its group, the rest alphabetical.
// Alphabetical order depends on the language: SQLite only knows ASCII order (so "Żabka" ended
// up after "Zara"), while Intl.Collator follows the rules of the given locale. Any language the
// app learns later is sorted correctly without touching this.
export function sortShops(shops: Shop[], locale: string): Shop[] {
  const collator = new Intl.Collator(locale);

  return [...shops].sort(
    (a, b) =>
      statusRank(a) - statusRank(b) ||
      Number(a.name === "Inny") - Number(b.name === "Inny") ||
      collator.compare(a.name, b.name),
  );
}
