import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { ShoppingItem } from "@shared/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ItemCard } from "@/components/shopping-lists/ItemCard";
import { useLanguage } from "@/components/core/LanguageProvider";

type Item = ShoppingItem & { list_name?: string };

interface ItemSectionsProps {
  items: Item[];
  // Which list an item belongs to (one list: always the same id; all lists: the item's own)
  listIdOf: (item: Item) => string;
  onToggle: (item: Item, completed: boolean) => void;
}

// "To buy" and "Bought", each a grey section label that folds, over one card with a row per
// item (docs/DESIGN.md: a collection is one card with rows). Used by a single list and by the
// combined "everything to buy" screen.
// Which sections are open, remembered on this device for every list. "Bought" starts folded -
// on a long list it only pushes what's still to buy off the screen.
const OPEN_SECTIONS_KEY = "shopping-open-sections";
const DEFAULT_OPEN = ["to_buy"];

function readOpenSections(): string[] {
  try {
    const stored = JSON.parse(localStorage.getItem(OPEN_SECTIONS_KEY) ?? "null");
    return Array.isArray(stored) ? stored : DEFAULT_OPEN;
  } catch {
    return DEFAULT_OPEN;
  }
}

export function ItemSections({ items, listIdOf, onToggle }: ItemSectionsProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState<string[]>(readOpenSections);
  const reduceMotion = useReducedMotion();

  const changeOpen = (next: string[]) => {
    setOpen(next);
    localStorage.setItem(OPEN_SECTIONS_KEY, JSON.stringify(next));
  };

  const toBuy = items.filter((item) => !item.completed);
  const bought = items.filter((item) => item.completed);
  const sections = [
    { value: "to_buy", label: t("shopping.toBuy", { count: toBuy.length }), items: toBuy },
    { value: "purchased", label: t("shopping.purchased", { count: bought.length }), items: bought },
  ];

  return (
    <Accordion type="multiple" value={open} onValueChange={changeOpen} className="gap-4">
      {sections.map((section) => (
        <AccordionItem key={section.value} value={section.value} className="border-0">
          <AccordionTrigger className="min-h-11 items-center px-1 py-2 text-xs font-medium tracking-wider text-muted-foreground uppercase hover:no-underline">
            {section.label}
          </AccordionTrigger>
          <AccordionContent className="h-fit pt-0 pb-0">
            {section.items.length > 0 && (
              // Rows separated by a hairline inset from the card edge, none above the first
              <div className="overflow-hidden rounded-xl bg-card [&>*:not(:first-child)_[data-row]]:border-t">
                <AnimatePresence initial={false}>
                  {section.items.map((item) => (
                    // Only the row that comes or goes animates: a short fold (no "layout" on every
                    // row - that re-measured the whole list on each tick). Reduced motion: a fade.
                    <motion.div
                      key={item.id}
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      style={{ overflow: "hidden" }}
                    >
                      <ItemCard
                        listId={listIdOf(item)}
                        item={item}
                        onToggle={(completed) => onToggle(item, completed)}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
