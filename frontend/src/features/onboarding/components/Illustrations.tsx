import { useEffect, useState } from "react";
import { addDays, format, subDays } from "date-fns";
import { motion } from "framer-motion";
import {
  BellIcon,
  ChefHatIcon,
  EllipsisVerticalIcon,
  LockIcon,
  PlusIcon,
  ShareIcon,
  ShoppingBagIcon,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/shared/ui/avatar";
import { Checkbox } from "@/shared/ui/checkbox";
import { MemberAvatar } from "@/features/members/components/MemberAvatar";
import { ViewFilter } from "@/features/tasks/components/ViewFilter";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { avatarColors } from "@/shared/utils/avatarColors";
import { cn } from "@/shared/lib/utils";

// Small "screens" of the app for the first launch (see docs/DESIGN.md, 8a). Built from markup
// instead of image files, so they are sharp, translated and follow light / dark. Purely
// decorative: the text next to them says the same thing.

// The one element of an illustration that arrives once its screen is the active one
const arrive = (active: boolean) =>
  cn(
    "transition-[transform,opacity] delay-150 duration-500 ease-snappy motion-reduce:transition-none",
    active ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0 motion-reduce:translate-y-0",
  );

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div aria-hidden="true" inert className="flex w-full max-w-72 flex-col gap-3 text-left select-none">
      {children}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
      {children}
    </p>
  );
}

// The app's own checkbox, only to look at
function Tick({ checked, className }: { checked?: boolean; className?: string }) {
  return (
    <Checkbox checked={checked} tabIndex={-1} className={cn("pointer-events-none", className)} />
  );
}

// Same row as ItemCard: tick, name over quantity, the menu on the right
function ItemRow({ name, quantity, checked }: { name: string; quantity: string; checked?: boolean }) {
  return (
    <div className="pl-4">
      <div data-row className="flex min-h-14 items-center gap-3 border-border/60 py-2 pr-3">
        <Tick checked={checked} className="size-5 border-foreground/25 bg-foreground/2.5" />
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "block truncate text-sm font-medium",
              checked && "text-muted-foreground line-through",
            )}
          >
            {name}
          </span>
          <span className="block text-xs text-muted-foreground tabular-nums">{quantity}</span>
        </span>
        <EllipsisVerticalIcon className="size-4 text-muted-foreground" />
      </div>
    </div>
  );
}

const ROWS = "overflow-hidden rounded-xl bg-card [&>*:not(:first-child)_[data-row]]:border-t";

function Notification({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-card p-3 shadow-lg ring-1 ring-border">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-highlight text-white">
        <ShoppingBagIcon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{title}</p>
        <p className="truncate text-xs text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}

export function ListsArt({ active }: { active: boolean }) {
  const { t } = useLanguage();
  return (
    <Frame>
      <Label>{t("shopping.toBuy", { count: 2 })}</Label>
      <div className={ROWS}>
        <ItemRow name={t("app.onboarding.art.tomatoes")} quantity="1 kg" />
        <ItemRow name={t("app.onboarding.art.eggs")} quantity={t("app.onboarding.art.eggsQuantity")} />
      </div>
      <Label>{t("shopping.purchased", { count: 1 })}</Label>
      <div className={ROWS}>
        <ItemRow name={t("app.onboarding.art.milk")} quantity="2 l" checked />
      </div>
      <div className={arrive(active)}>
        <Notification
          title={t("app.onboarding.art.notifyTitle")}
          body={t("app.onboarding.art.notifyBody")}
        />
      </div>
    </Frame>
  );
}

// Same card as the meals on the home screen
export function MealsArt({ active }: { active: boolean }) {
  const { t } = useLanguage();
  const meals = [
    { slot: "breakfast", who: "Ola", color: "#8b5cf6" },
    { slot: "lunch", who: "Kuba", color: "#0ea5e9" },
    { slot: "dinner", who: "Mama", color: "#10b981" },
  ] as const;
  return (
    <Frame>
      <Label>{t("app.onboarding.art.today")}</Label>
      <div className="overflow-hidden rounded-xl bg-card">
        {meals.map(({ slot, who, color }) => (
          <div key={slot} className="border-border/60 p-4 not-first:border-t">
            <p className="pb-2 text-xs font-medium text-muted-foreground">
              {t(`app.onboarding.art.${slot}`)}
            </p>
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                <ChefHatIcon className="size-5" />
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium">
                {t(`app.onboarding.art.${slot}Dish`)}
              </span>
              <Avatar size="sm">
                <AvatarFallback style={avatarColors(color)}>{who[0]}</AvatarFallback>
              </Avatar>
            </div>
          </div>
        ))}
      </div>
      <div className={arrive(active)}>
        <div className="flex h-12 items-center justify-center gap-2 rounded-xl bg-highlight text-sm font-semibold text-white">
          <PlusIcon className="size-4" />
          {t("app.onboarding.art.toList")}
        </div>
      </div>
    </Frame>
  );
}

// Widths of the bars of a made-up barcode, alternating bar / gap
const BARS = [2, 1, 1, 3, 1, 2, 3, 1, 1, 1, 2, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 1, 3, 2, 2];

// Same paper ticket as DepositTicket: always white, with the punched tear line
export function DepositArt({ active }: { active: boolean }) {
  const { t } = useLanguage();
  return (
    <Frame>
      <div className="relative overflow-hidden rounded-2xl bg-white text-neutral-900 shadow-lg ring-1 ring-black/10">
        <div className="flex items-start justify-between gap-3 px-5 py-4">
          <div>
            <p className="text-[11px] tracking-wider text-neutral-500 uppercase">
              {t("deposit.ticket.label")}
            </p>
            <p className="text-lg font-semibold">Lidl</p>
            <p className="text-xs text-neutral-500">{t("app.onboarding.art.voucherExpires")}</p>
          </div>
          <p className="font-mono text-2xl font-semibold text-orange-600">
            {t("app.onboarding.art.voucherValue")}
          </p>
        </div>
        <div className="relative h-0">
          <span className="absolute top-1/2 -left-2.5 size-5 -translate-y-1/2 rounded-full bg-background" />
          <div className="mx-4 border-t-2 border-dashed border-neutral-200" />
          <span className="absolute top-1/2 -right-2.5 size-5 -translate-y-1/2 rounded-full bg-background" />
        </div>
        <div className="flex flex-col items-center gap-2 p-4">
          <div className="flex h-14 justify-center">
            {BARS.map((width, i) => (
              <span
                key={i}
                className={i % 2 === 0 ? "bg-neutral-900" : undefined}
                style={{ width: width * 2 }}
              />
            ))}
          </div>
          <span className="font-mono text-sm tracking-[0.3em] text-neutral-700">482913765</span>
        </div>
      </div>
      <div className={arrive(active)}>
        <div className="flex items-center gap-3 rounded-xl bg-card p-4">
          <BellIcon className="size-5 shrink-0 text-highlight" />
          <p className="text-sm font-medium">{t("app.onboarding.art.voucherReminder")}</p>
        </div>
      </div>
    </Frame>
  );
}

// One day of the tasks screen: the date on the left, a card on the right (see TaskDaySection)
function Day({ date, label, today, children }: {
  date: Date;
  label: string;
  today?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start">
      <div
        className={cn(
          "flex w-14 shrink-0 flex-col items-center",
          today ? "text-highlight" : "text-foreground/80",
        )}
      >
        <p className="text-2xl leading-none font-semibold">{date.getDate()}</p>
        <p className="mt-1 text-xs">{label}</p>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-4 rounded-xl bg-card p-4">{children}</div>
    </div>
  );
}

// The tasks screen: summary and view filter, an overdue task on top of today, then tomorrow.
// Once the screen is shown, one task ticks itself off - that's where "who did it" appears.
export function TasksArt({ active }: { active: boolean }) {
  const { t, dateLocale } = useLanguage();
  const [ticked, setTicked] = useState(false);

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setTicked(true), 900);
    return () => {
      clearTimeout(timer);
      setTicked(false);
    };
  }, [active]);

  const today = new Date();
  const lateDay = format(subDays(today, 3), "eee d MMM", { locale: dateLocale }).replace(".", "");
  const doneBy = (
    <>
      <MemberAvatar name="Ola" color="#8b5cf6" className="size-3.5 text-[9px]" />
      Ola
    </>
  );

  return (
    <Frame>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs">
          {t("tasks.summary.today", { count: ticked ? 1 : 2 })} •{" "}
          <span className="text-highlight">{t("tasks.summary.overdue", { count: 1 })}</span>
        </p>
        <ViewFilter value="all" onChange={() => {}} />
      </div>

      <Day date={today} label={t("tasks.day.today")} today>
        <TaskRow name={t("app.onboarding.art.taskOverdue")}>
          <span className="font-semibold text-highlight">
            {t("tasks.overdueDays", { count: 3 })} • {lateDay}
          </span>
        </TaskRow>
        <hr className="border-border" />
        <TaskRow name={t("app.onboarding.art.taskTrash")} time="18:00" checked={ticked}>
          {ticked && doneBy}
        </TaskRow>
        <TaskRow name={t("app.onboarding.art.taskPlants")} time="20:00">
          <LockIcon className="size-2.5 shrink-0" />
          {t("tasks.item.private")}
        </TaskRow>
      </Day>

      <Day date={addDays(today, 1)} label={t("tasks.day.tomorrow")}>
        <TaskRow name={t("app.onboarding.art.taskTomorrow")} time="08:00" />
      </Day>
    </Frame>
  );
}

function TaskRow({
  name,
  time,
  checked,
  children,
}: {
  name: string;
  time?: string;
  checked?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2">
      <Tick checked={checked} className="mt-0.5" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p
            className={cn(
              "text-sm leading-snug font-medium",
              checked && "text-foreground/70 line-through",
            )}
          >
            {name}
          </p>
          {time && (
            <span className="shrink-0 text-sm leading-snug font-medium text-foreground/60 tabular-nums">
              {time}
            </span>
          )}
        </div>
        <div
          className={cn(
            "grid transition-[grid-template-rows,opacity] duration-200 ease-snappy motion-reduce:transition-none",
            children ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <p className="flex items-center gap-1 pt-0.5 text-xs leading-tight text-foreground/60">
              {children}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InstallArt({ active }: { active: boolean }) {
  return (
    <Frame>
      <div className="grid grid-cols-4 gap-4 rounded-xl bg-card p-5">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className="aspect-square rounded-xl bg-secondary" />
        ))}
        <span className={arrive(active)}>
          <img
            src="/192x192.png"
            alt=""
            className="aspect-square w-full rounded-xl shadow-md ring-1 ring-black/10 dark:ring-0"
          />
        </span>
      </div>
      <div className="flex items-center justify-center rounded-xl bg-card p-4 text-muted-foreground">
        <ShareIcon className="size-6" />
      </div>
    </Frame>
  );
}

// The group code under a cluster of the people who share it. Positions are in px inside a
// 256 x 232 box, listed back to front; `from` is where each bubble flies in from.
// Warm member colors (see PERSON_COLORS), close to the logo. `nudge` moves a back bubble's letter away from the bubbles that overlap it
const BUBBLES = [
  { letter: "T", color: "#ec4899", size: 96, left: 6, top: 36, nudge: [-10, -10], from: { x: -60, y: -50 } },
  { letter: "A", color: "#b45309", size: 96, left: 160, top: 42, nudge: [12, -8], from: { x: 60, y: -50 } },
  { letter: "K", color: "#ca8a04", size: 128, left: 0, top: 92, nudge: [0, 0], from: { x: -90, y: 20 } },
  { letter: "M", color: "#ef4444", size: 132, left: 122, top: 100, nudge: [0, 0], from: { x: 90, y: 30 } },
  { letter: "O", color: "#f97316", size: 132, left: 68, top: 0, nudge: [0, 0], from: { x: 30, y: -90 } },
];

export function GroupArt({ code }: { code: string }) {
  return (
    <div aria-hidden="true" className="flex w-72 shrink-0 flex-col items-center gap-5 select-none">
      <div className="relative h-58 w-64">
        {BUBBLES.map(({ letter, color, size, left, top, nudge, from }, i) => (
          // Outer: flies in once (framer-motion drops the movement under reduced motion).
          // Inner: a slight bob, each bubble out of step with the others.
          <motion.span
            key={letter}
            className="absolute"
            style={{ left, top }}
            initial={{ ...from, opacity: 0, scale: 0.7 }}
            animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            transition={{ type: "spring", bounce: 0.25, duration: 0.7, delay: 0.1 + i * 0.06 }}
          >
            <span
              className="flex animate-bubble-float items-center justify-center rounded-full text-4xl font-semibold text-white ring-4 ring-background motion-reduce:animate-none"
              style={{ width: size, height: size, backgroundColor: color, animationDelay: `${i * -0.9}s` }}
            >
              <span style={{ translate: `${nudge[0]}px ${nudge[1]}px` }}>{letter}</span>
            </span>
          </motion.span>
        ))}
      </div>
      {/* One line and a fixed height, so nothing around it moves while the code changes */}
      <span
        className={cn(
          "flex h-16 max-w-full items-center rounded-xl bg-card px-6 font-mono font-semibold tracking-widest",
          code.length > 14 ? "text-lg" : code.length > 10 ? "text-2xl" : "text-3xl",
        )}
      >
        <span className="truncate">{code}</span>
      </span>
    </div>
  );
}

export function NotificationArt() {
  const { t } = useLanguage();
  return (
    <Frame>
      <div className="animate-in fade-in slide-in-from-top-3 duration-500 motion-reduce:animate-none">
        <Notification
          title={t("app.onboarding.art.notifyTitle")}
          body={t("app.onboarding.art.notifyBody")}
        />
      </div>
    </Frame>
  );
}
