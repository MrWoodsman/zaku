import { useEffect, useRef, useState } from "react";
import {
  ChevronLeftIcon,
  ListChecksIcon,
  ListTodoIcon,
  PlusIcon,
  ShoppingCartIcon,
  TicketSlashIcon,
  type LucideIcon,
} from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { DepositAddOverlay } from "@/components/overlay/deposit/depositAddOverlay";
import { UNITS } from "@/components/overlay/items/ItemAddOverlay";
import { useLanguage } from "@/components/core/LanguageProvider";
import { useAllShoppingListsQuery } from "@/hooks/useLists";
import { useAddItemMutation } from "@/hooks/useItemMutations";
import { useAddListMutation } from "@/hooks/useListMutations";
import { displayUnit } from "@/utils/displayUnit";
import { showSuccessToast } from "@/utils/toastHandler";
import { cn } from "@/lib/utils";
import type { MessageKey } from "@/i18n";

// The list products go to, remembered on this device - the next time it's already picked
const LAST_LIST_KEY = "quick-create-list";
// The sheet slides away first; opening the next drawer while it's still closing hides the page
// from screen readers while focus is still inside (same reason as the planner's menu)
const HANDOFF_MS = 350;

// What the sheet is showing: the choice, or the form for one kind
type Step = "choose" | "product" | "list";
type Choice = "product" | "list" | "deposit";

const CHOICES: { id: Choice; labelKey: MessageKey; icon: LucideIcon }[] = [
  { id: "product", labelKey: "app.create.product", icon: ShoppingCartIcon },
  { id: "list", labelKey: "app.create.list", icon: ListChecksIcon },
  { id: "deposit", labelKey: "app.create.deposit", icon: TicketSlashIcon },
];

// "Create" on the dashboard: a "+" in the thumb's reach opens one sheet. First you pick what to
// create, then the same sheet asks only for what that needs - a product's name and amount (many
// in a row, the sheet stays open), a list's name. A voucher has its own scanner, so it opens that.
export function QuickCreate() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("choose");
  // A list just created here: products go onto it next
  const [freshListId, setFreshListId] = useState<string | null>(null);
  const [depositOpen, setDepositOpen] = useState(false);
  const handoff = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (handoff.current) clearTimeout(handoff.current);
    },
    [],
  );

  const changeOpen = (next: boolean) => {
    setOpen(next);
    // Every time it opens it starts at the choice
    if (!next) {
      setStep("choose");
      setFreshListId(null);
    }
  };

  const choose = (id: Choice) => {
    if (id !== "deposit") {
      setStep(id);
      return;
    }
    changeOpen(false);
    handoff.current = setTimeout(() => setDepositOpen(true), HANDOFF_MS);
  };

  const title =
    step === "product"
      ? t("app.create.productTitle")
      : step === "list"
        ? t("app.create.listTitle")
        : t("app.create.title");

  return (
    <>
      {/* Bottom right, above the bar: where the thumb rests. A soft shadow lifts it off the
          content scrolling under it. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("app.create.title")}
        className="absolute right-4 bottom-4 z-20 flex size-14 items-center justify-center rounded-full bg-highlight text-highlight-foreground shadow-[0_8px_24px_rgb(0_0_0/0.25)] transition-transform duration-160 ease-snappy active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        <PlusIcon className="size-6" strokeWidth={2.5} />
      </button>

      <Drawer open={open} onOpenChange={changeOpen}>
        <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
          <DrawerHeader className="relative px-0 text-left">
            {/* Back on the left of the centred title, like a sheet's nav bar on iOS */}
            {step !== "choose" && (
              <button
                type="button"
                onClick={() => setStep("choose")}
                className="absolute top-1/2 left-0 flex h-11 -translate-y-1/2 items-center gap-0.5 rounded-lg pr-2 text-sm text-muted-foreground transition-opacity active:opacity-60 motion-reduce:transition-none"
              >
                <ChevronLeftIcon className="size-4" /> {t("app.create.title")}
              </button>
            )}
            <DrawerTitle className="text-xl">{title}</DrawerTitle>
          </DrawerHeader>

          {step === "choose" && (
            <>
              <div className="grid grid-cols-3 gap-2">
                {CHOICES.map(({ id, labelKey, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => choose(id)}
                    className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-xl bg-card px-1 text-sm font-medium transition-transform duration-160 ease-snappy active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
                  >
                    <Icon className="size-6 text-muted-foreground" />
                    {t(labelKey)}
                  </button>
                ))}
              </div>

              {/* Coming soon: says what's next, and isn't a button that does nothing */}
              <div className="mt-3 flex items-center gap-3 rounded-xl bg-card px-4 py-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-highlight/15 text-highlight">
                  <ListTodoIcon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-sm font-medium">
                    {t("app.create.tasksTitle")}
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {t("app.create.soon")}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                    {t("app.create.tasksDescription")}
                  </span>
                </span>
              </div>
            </>
          )}

          {step === "product" && (
            <QuickAddProducts preferListId={freshListId} onNewList={() => setStep("list")} />
          )}

          {step === "list" && (
            <QuickAddList
              onCreated={(id) => {
                setFreshListId(id);
                setStep("product");
              }}
            />
          )}
        </DrawerContent>
      </Drawer>

      <DepositAddOverlay open={depositOpen} onOpenChange={setDepositOpen} />
    </>
  );
}

// A new list by its name. Then straight on to adding products to it - that's what lists are for.
function QuickAddList({ onCreated }: { onCreated: (listId: string) => void }) {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const { mutate: addList, isPending } = useAddListMutation();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || isPending) return;
    addList(trimmed, {
      onSuccess: (data: { list?: { id: string } }) => {
        showSuccessToast(t("shopping.addList.created", { name: trimmed }));
        if (data?.list?.id) onCreated(data.list.id);
      },
    });
  };

  return (
    <form onSubmit={submit} className="flex h-12 items-center gap-2 rounded-xl bg-card pr-1.5 pl-4">
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t("shopping.addList.placeholder")}
        enterKeyHint="done"
        className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
      />
      <button
        type="submit"
        disabled={!name.trim() || isPending}
        className="h-9 shrink-0 rounded-lg bg-highlight px-3 text-sm font-semibold text-highlight-foreground transition-[transform,opacity] duration-160 ease-snappy active:scale-95 disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        {t("app.create.createList")}
      </button>
    </form>
  );
}

// Products onto a list, one after another: type, Enter (or "Add"), the field clears and keeps
// the keyboard, the sheet stays. What went in shows underneath, so there's no need for a toast
// per product.
function QuickAddProducts({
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
  const listName = lists.find((list) => list.id === listId)?.name ?? "";

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState(UNITS[0]);
  const [added, setAdded] = useState<{ key: number; name: string; amount: string; list: string }[]>(
    [],
  );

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
          list: listName,
        },
        ...previous,
      ].slice(0, 5),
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
        <span className="shrink-0 text-sm font-medium text-highlight">{t("app.create.list")}</span>
      </button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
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

      {added.length > 0 && (
        <div>
          <h3 className="px-1 pb-1.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
            {t("app.create.justAdded")}
          </h3>
          <ul className="overflow-hidden rounded-xl bg-card">
            {added.map((item, index) => (
              <li key={item.key} className="pl-4">
                <div
                  className={cn(
                    "flex min-h-11 items-center gap-3 py-2 pr-4 text-sm",
                    index > 0 && "border-t border-border/60",
                  )}
                >
                  <span className="min-w-0 flex-1 truncate font-medium">{item.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    {item.amount} · {item.list}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
