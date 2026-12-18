import { useRef, useState } from "react";
import { CheckIcon } from "lucide-react";
import { UNITS } from "@/features/shopping/overlays/ItemAddOverlay";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { useAllShoppingListsQuery } from "@/features/shopping/hooks/useLists";
import { useAddItemMutation } from "@/features/shopping/hooks/useItemMutations";
import { displayUnit } from "@/shared/utils/displayUnit";
import { cn } from "@/shared/lib/utils";

// The list products go to, remembered on this device - the next time it's already picked
const LAST_LIST_KEY = "quick-create-list";

// Products onto a list, one after another: type, Enter (or "Add"), the field clears and keeps
// the keyboard, the sheet stays. What went in shows underneath, so there's no need for a toast
// per product.
export function QuickAddProducts({
  preferListId,
  onNewList,
}: {
  // A list just created in this sheet wins over the remembered one
  preferListId: string | null;
  onNewList: () => void;
}) {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const { data: lists = [] } = useAllShoppingListsQuery();

  const [chosenListId, setChosenListId] = useState<string | null>(
    () => preferListId ?? localStorage.getItem(LAST_LIST_KEY),
  );
  // The remembered list may have been deleted since - then the first one
  const listId = lists.some((list) => list.id === chosenListId)
    ? chosenListId
    : (lists[0]?.id ?? null);

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState(UNITS[0]);
  const [added, setAdded] = useState<
    { key: number; name: string; amount: string }[]
  >([]);

  const { mutate: addItem } = useAddItemMutation(listId ?? "");

  const pickList = (id: string) => {
    setChosenListId(id);
    localStorage.setItem(LAST_LIST_KEY, id);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || !listId) return;

    const qty = parseFloat(quantity.replace(",", ".")) || 1;
    addItem({ name: trimmed, quantity: qty, unit });
    setAdded((previous) =>
      [
        {
          key: Date.now(),
          name: trimmed,
          amount: `${qty} ${displayUnit(unit, t)}`,
        },
        ...previous,
      ].slice(0, 10),
    );
    // Ready for the next one: same list and unit, fresh name and amount, keyboard stays up
    setName("");
    setQuantity("1");
    inputRef.current?.focus();
  };

  if (lists.length === 0) {
    return (
      <button
        type="button"
        onClick={onNewList}
        className="flex min-h-12 w-full items-center gap-3 rounded-xl bg-card px-4 py-3 text-left transition-colors active:bg-muted motion-reduce:transition-none"
      >
        <span className="min-w-0 flex-1 text-sm text-muted-foreground">
          {t("app.create.noLists")}
        </span>
        <span className="shrink-0 text-sm font-medium text-highlight">
          {t("app.create.list")}
        </span>
      </button>
    );
  }

  // Top to bottom: what went in, which list, then the fields - last, so they sit right above
  // the keyboard. "Added" is one line that scrolls sideways: the sheet never grows with it and
  // never pushes the field off the screen.
  return (
    <div className="flex flex-col gap-3">
      <div className="-mx-4 flex min-h-8 items-center gap-2 overflow-x-auto px-4 text-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {added.length === 0 ? (
          <span className="text-muted-foreground">
            {t("app.create.addedHint")}
          </span>
        ) : (
          <>
            <span className="shrink-0 text-xs text-muted-foreground">
              {t("app.create.justAdded")}:
            </span>
            {added.map((item) => (
              <span
                key={item.key}
                className="flex shrink-0 items-center gap-1 rounded-full bg-card px-2.5 py-1 text-xs font-medium motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200"
              >
                <CheckIcon className="size-3.5 text-highlight" />
                {item.name}
                <span className="font-normal text-muted-foreground tabular-nums">
                  {item.amount}
                </span>
              </span>
            ))}
          </>
        )}
      </div>

      {/* Which list: pills, the picked one orange (a selection) */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {lists.map((list) => (
          <button
            key={list.id}
            type="button"
            onClick={() => pickList(list.id)}
            aria-pressed={list.id === listId}
            className={cn(
              "min-h-9 shrink-0 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors motion-reduce:transition-none",
              list.id === listId
                ? "bg-highlight text-highlight-foreground"
                : "bg-card active:bg-muted",
            )}
          >
            {list.name}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="flex flex-col gap-2">
        <div className="flex h-12 items-center gap-2 rounded-xl bg-card pr-1.5 pl-4">
          <input
            ref={inputRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            placeholder={t("app.create.productPlaceholder")}
            enterKeyHint="send"
            className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={!name.trim()}
            // Keeps the focus (and the keyboard) in the field
            onMouseDown={(e) => e.preventDefault()}
            className="h-9 shrink-0 rounded-lg bg-highlight px-3 text-sm font-semibold text-highlight-foreground transition-[transform,opacity] duration-160 ease-snappy active:scale-95 disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            {t("common.add")}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            inputMode="decimal"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            aria-label={t("app.create.quantity")}
            className="h-11 rounded-xl bg-card px-3 text-center text-base tabular-nums outline-none focus:ring-2 focus:ring-highlight/50"
          />
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            aria-label={t("app.create.unit")}
            className="h-11 appearance-none rounded-xl bg-card px-3 text-center text-base outline-none focus:ring-2 focus:ring-highlight/50"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {displayUnit(u, t)}
              </option>
            ))}
          </select>
        </div>
      </form>
    </div>
  );
}
