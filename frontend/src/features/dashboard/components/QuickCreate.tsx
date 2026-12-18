import { useState } from "react";
import {
  ChevronLeftIcon,
  ListChecksIcon,
  ListTodoIcon,
  PlusIcon,
  ShoppingCartIcon,
  TicketSlashIcon,
  type LucideIcon,
} from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/ui/drawer";
import { DepositAddForm } from "@/features/deposit/overlays/DepositAddOverlay";
import { TaskAddForm } from "@/features/tasks/overlays/TaskAddOverlay";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { QuickAddList } from "@/features/dashboard/components/QuickAddList";
import { QuickAddProducts } from "@/features/dashboard/components/QuickAddProducts";
import { cn } from "@/shared/lib/utils";
import type { MessageKey } from "@/i18n";

// What the sheet is showing: the choice, or the form for one kind
type Step = "choose" | "product" | "list" | "deposit" | "task";
type Choice = "product" | "list" | "deposit" | "task";

const CHOICES: { id: Choice; labelKey: MessageKey; icon: LucideIcon }[] = [
  { id: "product", labelKey: "app.create.product", icon: ShoppingCartIcon },
  { id: "list", labelKey: "app.create.list", icon: ListChecksIcon },
  { id: "deposit", labelKey: "app.create.deposit", icon: TicketSlashIcon },
  { id: "task", labelKey: "app.create.task", icon: ListTodoIcon },
];

// "Create" on the dashboard: a "+" in the thumb's reach opens one sheet. First you pick what to
// create, then the same sheet asks only for what that needs - a product's name and amount (many
// in a row, the sheet stays open), a list's name, a voucher's photo and details, a task's fields.
// Back is always one tap away, on the title row.
export function QuickCreate() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("choose");
  // A list just created here: products go onto it next
  const [freshListId, setFreshListId] = useState<string | null>(null);

  const changeOpen = (next: boolean) => {
    setOpen(next);
    // Every time it opens it starts at the choice
    if (!next) {
      setStep("choose");
      setFreshListId(null);
    }
  };

  const choose = (id: Choice) => setStep(id);

  const title =
    step === "product"
      ? t("app.create.productTitle")
      : step === "list"
        ? t("app.create.listTitle")
        : step === "deposit"
          ? t("app.create.depositTitle")
          : step === "task"
            ? t("tasks.addTask.title")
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
        <DrawerContent className="bg-background border-border pb-[max(24px,var(--safe-bottom))]">
          {/* The side padding sits here, inside the drawer's scrolling body: rows that run edge to
              edge (-mx-4) then fit it, and only they swipe sideways, not the whole sheet */}
          <div className="px-4">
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
              {/* Kept clear of the back link on both sides, so a long title truncates instead */}
              <DrawerTitle
                className={cn(
                  "text-xl",
                  step !== "choose" && "mx-auto max-w-[calc(100%-9rem)] truncate",
                )}
              >
                {title}
              </DrawerTitle>
            </DrawerHeader>

            {step === "choose" && (
              <div className="grid grid-cols-2 gap-2">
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
            )}

            {step === "product" && (
              <QuickAddProducts
                preferListId={freshListId}
                onNewList={() => setStep("list")}
              />
            )}

            {step === "deposit" && (
              <DepositAddForm onCreated={() => changeOpen(false)} />
            )}

            {step === "list" && (
              <QuickAddList
                onCreated={(id) => {
                  setFreshListId(id);
                  setStep("product");
                }}
              />
            )}

            {step === "task" && (
              <TaskAddForm defaultVisibility="private" onCreated={() => changeOpen(false)} />
            )}
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
