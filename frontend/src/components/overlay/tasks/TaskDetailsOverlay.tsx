import { useState, type ReactNode } from "react";
import {
  differenceInCalendarDays,
  format,
  isToday,
  isTomorrow,
  isYesterday,
  parseISO,
  startOfToday,
} from "date-fns";
import { pl } from "date-fns/locale";
import {
  CheckIcon,
  ClockAlertIcon,
  LockIcon,
  PencilIcon,
  RotateCcwIcon,
  UsersIcon,
} from "lucide-react";
import type { Task } from "@shared/types";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { HoldToConfirmButton } from "@/components/common/HoldToConfirmButton";
import { MemberAvatar } from "@/components/members/MemberAvatar";
import { TaskForm } from "@/components/tasks/TaskForm";
import { useMembersQuery } from "@/hooks/useMembers";
import { useDeleteTaskMutation, useUpdateTaskMutation } from "@/hooks/useTaskMutations";
import { isDoneLate, isTaskOverdue } from "@/lib/tasks";
import { showSuccessToast } from "@/utils/toastHandler";

// "wt 6 gru"
const shortDay = (day: Date) => format(day, "eee d MMM", { locale: pl }).replace(".", "");

// "wt 6 gru, 18:00"
const dayAndTime = (day: Date, time: string) => `${shortDay(day)}, ${time}`;

// "Dziś" / "Jutro" / "Wczoraj", or null when the day has no special name
const relativeDay = (day: Date) => {
  if (isToday(day)) return "Dziś";
  if (isTomorrow(day)) return "Jutro";
  if (isYesterday(day)) return "Wczoraj";
  return null;
};

// "Utworzył(a) Mikołaj • sob 21 lis": a small avatar and a muted line (a removed member stays neutral)
function PersonLine({
  memberId,
  caption,
  at,
}: {
  memberId?: string | null;
  caption: string;
  at: string;
}) {
  const { data: members } = useMembersQuery();
  const member = members?.find((candidate) => candidate.id === memberId);

  return (
    <p className="flex items-center gap-2 text-xs text-muted-foreground">
      <MemberAvatar
        name={member?.name ?? "?"}
        color={member?.color ?? "var(--muted-foreground)"}
        className="size-5 text-[10px]"
      />
      <span className="min-w-0">
        {caption} {member?.name ?? "usunięta osoba"} • {at}
      </span>
    </p>
  );
}

interface TaskDetailsOverlayProps {
  task: Task;
  onToggle: (task: Task) => void;
  children: ReactNode; // the trigger (the task row)
}

// Task details. The "when" is the hero (big time), under it one card with the title,
// description and who made / finished it. The pencil switches the same drawer into the edit
// form (like the voucher drawer), the primary button ticks / unticks, deleting needs a hold.
export function TaskDetailsOverlay({ task, onToggle, children }: TaskDetailsOverlayProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const { mutate: updateTask, isPending: isSaving } = useUpdateTaskMutation();
  const { mutate: deleteTask, isPending: isDeleting } = useDeleteTaskMutation();

  const isDone = Boolean(task.completedAt);
  const isPrivate = task.visibility === "private";
  const hasDescription = Boolean(task.description?.trim());
  const plannedDay = task.plannedDate ? parseISO(task.plannedDate) : null;
  const overdueDays =
    isTaskOverdue(task) && plannedDay
      ? differenceInCalendarDays(startOfToday(), plannedDay)
      : 0;

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) setTimeout(() => setIsEditing(false), 300); // wait for the closing animation
  };

  // The hero is two lines: a title and the date under it. A time, when there is one,
  // stands big in front; without a time the same two lines simply start at the left edge.
  // The lines never write the same date twice.
  const relative = plannedDay ? relativeDay(plannedDay) : null;
  const doneLate = isDoneLate(task);
  const heroTitle = !plannedDay
    ? null
    : overdueDays > 0
      ? overdueDays === 1
        ? "1 dzień po terminie"
        : `${overdueDays} dni po terminie`
      : (relative ?? format(plannedDay, "eeee", { locale: pl }));
  // The title is a weekday only for an ordinary day - then the date is just "11 grudnia"
  const heroDate = !plannedDay
    ? null
    : overdueDays > 0 || relative || doneLate
      ? format(plannedDay, "eeee, d MMMM", { locale: pl })
      : format(plannedDay, "d MMMM", { locale: pl });

  const handleToggle = () => {
    onToggle(task);
    handleOpenChange(false);
  };

  const handleDelete = () => {
    deleteTask(task.id, {
      onSuccess: () => {
        handleOpenChange(false);
        showSuccessToast(`Usunięto zadanie: ${task.title}`);
      },
    });
  };

  return (
    <Drawer open={isOpen} onOpenChange={handleOpenChange}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>

      <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
        {isEditing ? (
          <>
            <div className="flex flex-col gap-1 pt-5 pb-3 text-left">
              <DrawerTitle className="text-xl leading-snug font-semibold tracking-tight">
                Edytuj zadanie
              </DrawerTitle>
              <DrawerDescription>Zmień dane i zapisz.</DrawerDescription>
            </div>

            <TaskForm
              task={task}
              submitLabel="Zapisz"
              isPending={isSaving}
              onCancel={() => setIsEditing(false)}
              onSubmit={(payload) =>
                updateTask({ id: task.id, payload }, { onSuccess: () => setIsEditing(false) })
              }
            />
          </>
        ) : (
          <div className="flex flex-col overflow-y-auto pt-5">
            <span className="mb-3 flex items-center gap-1.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
              {isPrivate ? <LockIcon className="size-3" /> : <UsersIcon className="size-3" />}
              {isPrivate ? "Zadanie osobiste" : "Zadanie wspólne"}
            </span>

            {/* Hero: when it is due is usually the first question */}
            <div
              className={`flex items-end gap-3 pt-1 pb-4 ${
                overdueDays > 0 ? "text-highlight" : ""
              }`}
            >
              {plannedDay ? (
                <>
                  {task.plannedTime && (
                    <span className="text-4xl leading-none font-semibold tracking-[-0.03em] tabular-nums">
                      {task.plannedTime}
                    </span>
                  )}
                  <span className={`flex min-w-0 flex-col ${task.plannedTime ? "pb-1" : ""}`}>
                    {/* Done after its day: say so here, calmly (it is done, so no orange) */}
                    <span
                      className={`flex items-center gap-1 text-[15px] font-semibold ${
                        doneLate ? "text-muted-foreground" : ""
                      }`}
                    >
                      {doneLate && <ClockAlertIcon className="size-4 shrink-0" aria-hidden="true" />}
                      {doneLate ? "Wykonane po terminie" : heroTitle}
                    </span>
                    <span className={`text-xs ${overdueDays > 0 ? "" : "text-muted-foreground"}`}>
                      {heroDate}
                    </span>
                  </span>
                </>
              ) : (
                <span className="text-xl leading-none font-semibold tracking-tight text-muted-foreground">
                  Bez terminu
                </span>
              )}
            </div>

            <div className="flex flex-col gap-3 rounded-xl bg-card p-4">
              <div className="flex flex-col gap-1">
                <DrawerTitle className="text-xl leading-snug font-semibold tracking-tight break-words">
                  {task.title}
                </DrawerTitle>
                <DrawerDescription
                  className={`whitespace-pre-wrap break-words ${hasDescription ? "" : "sr-only"}`}
                >
                  {hasDescription ? task.description : "Szczegóły zadania"}
                </DrawerDescription>
              </div>

              {(task.createdAt || task.completedAt) && <hr className="border-border/60" />}

              {(task.createdAt || task.completedAt) && (
                <div className="flex flex-col gap-2">
                  {task.createdAt && (
                    <PersonLine
                      memberId={task.createdBy}
                      caption="Utworzył(a)"
                      at={shortDay(parseISO(task.createdAt))}
                    />
                  )}
                  {task.completedAt && (
                    <PersonLine
                      memberId={task.completedBy}
                      caption="Zrobił(a)"
                      at={dayAndTime(
                        parseISO(task.completedAt),
                        format(parseISO(task.completedAt), "HH:mm"),
                      )}
                    />
                  )}
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <div className="flex gap-2">
                <Button
                  variant="surface"
                  size="icon"
                  className="size-11 shrink-0"
                  aria-label="Edytuj zadanie"
                  onClick={() => setIsEditing(true)}
                >
                  <PencilIcon />
                </Button>

                <Button variant="raised" className="h-11 flex-1" onClick={handleToggle}>
                  {isDone ? (
                    <>
                      <RotateCcwIcon /> Przywróć do zrobienia
                    </>
                  ) : (
                    <>
                      <CheckIcon /> Oznacz jako zrobione
                    </>
                  )}
                </Button>
              </div>

              {/* Away from the everyday button and needs a hold, so it can't happen by a tap */}
              <HoldToConfirmButton
                variant="destructive"
                className="h-11 w-full"
                duration="delete"
                hint="Przytrzymaj, aby usunąć zadanie"
                disabled={isDeleting}
                onConfirm={handleDelete}
                holdingLabel="Usuwanie…"
                doneLabel="Usunięto"
              >
                Przytrzymaj, aby usunąć
              </HoldToConfirmButton>
            </div>
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}
