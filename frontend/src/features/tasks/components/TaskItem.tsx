import { Fragment, useState, type ReactNode } from "react";
import { differenceInCalendarDays, format, parseISO, startOfToday, type Locale } from "date-fns";
import { ClockAlertIcon, LockIcon, TextAlignStartIcon } from "lucide-react";
import type { Task } from "@shared/types";
import { Checkbox } from "@/shared/ui/checkbox";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { MemberAvatar } from "@/features/members/components/MemberAvatar";
import { TaskDetailsOverlay } from "@/features/tasks/overlays/TaskDetailsOverlay";
import { useMembersQuery } from "@/features/members/hooks/useMembers";
import { cn } from "@/shared/lib/utils";
import { isDoneLate, isTaskOverdue } from "@/features/tasks/tasks";

// "wt 6 gru"
const shortDay = (date: Date, locale: Locale) =>
  format(date, "eee d MMM", { locale }).replace(".", "");

// Who ticked off a shared task: a small avatar (their color and first letter) and the name.
// The id comes from the API, the name and color from the members cached for the whole app.
function TaskCompletedBy({ memberId, visible }: { memberId: string; visible: boolean }) {
  const { t } = useLanguage();
  const { data: members } = useMembersQuery();
  const member = members?.find((candidate) => candidate.id === memberId);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 animate-in fade-in-0 duration-160 transition-opacity ease-snappy motion-reduce:animate-none motion-reduce:transition-none",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <MemberAvatar
        name={member?.name ?? "?"}
        color={member?.color ?? "var(--muted-foreground)"}
        className="size-3.5 text-[9px]"
      />
      {member?.name ?? t("tasks.item.someone")}
    </span>
  );
}

interface TaskItemProps {
  task: Task;
  onToggle: (task: Task) => void;
}

export function TaskItem({ task, onToggle }: TaskItemProps) {
  const { t, dateLocale } = useLanguage();
  const isChecked = Boolean(task.completedAt);

  const isPrivate = task.visibility === "private";
  const hasDescription = Boolean(task.description?.trim());

  // Remember who ticked it, so the name does not flash to "removed" while the line fades out
  const [lastCompletedBy, setLastCompletedBy] = useState(task.completedBy);
  if (task.completedBy && task.completedBy !== lastCompletedBy) {
    setLastCompletedBy(task.completedBy);
  }

  // The info line holds: private marker, description marker, who ticked a shared task
  const showInfo = isPrivate || hasDescription || isChecked;
  const infoParts: ReactNode[] = [];
  if (isPrivate) {
    infoParts.push(
      <span className="inline-flex items-center gap-1">
        <LockIcon size={10} className="shrink-0" />
        {t("tasks.item.private")}
      </span>,
    );
  }
  if (hasDescription) {
    infoParts.push(
      <span className="inline-flex items-center gap-1">
        <TextAlignStartIcon size={10} className="shrink-0" />
        {t("tasks.item.description")}
      </span>,
    );
  }
  if (!isPrivate && lastCompletedBy) {
    infoParts.push(<TaskCompletedBy memberId={lastCompletedBy} visible={isChecked} />);
  }

  // A finished task is never "overdue", even if its date has passed
  const isOverdue = isTaskOverdue(task);
  const plannedDay = task.plannedDate ? parseISO(task.plannedDate) : null;

  const daysOverdue =
    isOverdue && plannedDay ? differenceInCalendarDays(startOfToday(), plannedDay) : 0;

  return (
    <div className="flex items-start gap-2">
      <Checkbox
        checked={isChecked}
        onCheckedChange={() => onToggle(task)}
        // 16px box; the pseudo-element stretches the tap area to 44px
        className="mt-0.5 h-4 w-4 shrink-0 after:-inset-3.5"
      />

      {/* The text part opens the details; the checkbox next to it only ticks */}
      <TaskDetailsOverlay task={task} onToggle={onToggle}>
        <button
          type="button"
          className="details flex w-full min-w-0 flex-col gap-0.5 text-left transition-opacity duration-160 ease-snappy active:opacity-60 motion-reduce:transition-none"
        >
        <div className="flex items-start justify-between gap-2">
          <p
            className={`title text-sm font-medium leading-snug ${
              isChecked ? "line-through text-foreground/70" : ""
            }`}
          >
            {task.title}
          </p>

          {task.plannedTime && (
            <span
              className={`shrink-0 text-sm font-medium leading-snug tabular-nums ${
                isOverdue ? "text-highlight" : "text-foreground/60"
              }`}
            >
              {task.plannedTime}
            </span>
          )}
        </div>

        {isOverdue && plannedDay && (
          <p className="text-xs font-semibold leading-tight text-highlight">
            {t("tasks.overdueDays", { count: daysOverdue })} • {shortDay(plannedDay, dateLocale)}
          </p>
        )}

        {isDoneLate(task) && plannedDay && (
          <p className="inline-flex items-center gap-1 text-xs leading-tight text-muted-foreground">
            <ClockAlertIcon size={12} className="shrink-0" aria-hidden="true" />
            <span className="sr-only">{t("tasks.details.doneLate")}, </span>
            {t("tasks.item.plannedFor", { date: shortDay(plannedDay, dateLocale) })}
          </p>
        )}

        {/* The line opens and closes smoothly (grid 0fr <-> 1fr), so ticking a task
            never makes the list jump. -mt-0.5 cancels the parent's gap while it is shut. */}
        <div
          aria-hidden={!showInfo}
          className={cn(
            "grid transition-[grid-template-rows,margin-top,opacity] duration-200 ease-snappy motion-reduce:transition-none",
            showInfo ? "grid-rows-[1fr] opacity-100" : "-mt-0.5 grid-rows-[0fr] opacity-0",
          )}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="info inline-flex items-center gap-1.5 text-xs leading-tight text-foreground/60">
              {infoParts.map((part, index) => (
                <Fragment key={index}>
                  {index > 0 && <span></span>}
                  {part}
                </Fragment>
              ))}
            </div>
          </div>
        </div>
        </button>
      </TaskDetailsOverlay>
    </div>
  );
}
