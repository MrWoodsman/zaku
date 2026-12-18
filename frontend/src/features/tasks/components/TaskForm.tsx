import { useState } from "react";
import { format, parseISO } from "date-fns";
import { ClockIcon, XIcon } from "lucide-react";
import type { AddTaskPayload, Task, TaskVisibility } from "@shared/types";
import { Button } from "@/shared/ui/button";
import { DatePicker } from "@/shared/components/DatePicker";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { useMe } from "@/features/members/hooks/useMembers";
import { FILTER_LABEL_KEYS } from "@/features/tasks/hooks/useTaskFilter";
import { cn } from "@/shared/lib/utils";

const fieldClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground outline-none focus:ring-2 focus:ring-primary";

// Same words as the view filter ("private" tasks are the "personal" view)
const VISIBILITY_OPTIONS = [
  { value: "private", labelKey: FILTER_LABEL_KEYS.personal },
  { value: "shared", labelKey: FILTER_LABEL_KEYS.shared },
] as const;

// Two-way switch: the orange pill slides between the options (transform only)
function VisibilityToggle({
  value,
  onChange,
  privateDisabled,
}: {
  value: TaskVisibility;
  onChange: (value: TaskVisibility) => void;
  privateDisabled: boolean;
}) {
  const { t } = useLanguage();

  return (
    <div role="radiogroup" className="relative grid grid-cols-2 rounded-xl bg-card p-1">
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-lg bg-highlight shadow-xs transition-transform duration-200 ease-snappy motion-reduce:transition-none"
        style={{ transform: value === "shared" ? "translateX(100%)" : "translateX(0)" }}
      />
      {VISIBILITY_OPTIONS.map((option) => {
        const isActive = value === option.value;
        const disabled = option.value === "private" && privateDisabled;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative z-10 h-10 rounded-lg text-sm font-medium transition-[transform,color] duration-160 ease-snappy active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
              isActive ? "text-background" : "text-foreground/60",
              disabled && "opacity-40",
            )}
          >
            {t(option.labelKey)}
          </button>
        );
      })}
    </div>
  );
}

// The native time input (iOS gets its wheel, Android its clock), but an empty one is a blank box
// on iPhone. So the field has an icon, and while empty a word in it, like the date button next to
// it; the input's own "--:--" (desktop) is transparent until focused with a mouse.
function TimeField({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  const { t } = useLanguage();

  return (
    <div
      className={cn(
        "relative flex h-11 min-w-0 items-center rounded-lg border border-input bg-background focus-within:ring-2 focus-within:ring-primary",
        disabled && "opacity-50",
      )}
    >
      <ClockIcon className="pointer-events-none ml-2.5 size-4 shrink-0 text-muted-foreground" />
      <input
        type="time"
        aria-label={t("tasks.form.time")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        // opens the picker from a click anywhere, not only on the browser's tiny clock icon
        onClick={(e) => {
          try {
            e.currentTarget.showPicker?.();
          } catch {
            // not allowed here - the input still works the usual way
          }
        }}
        className={cn(
          // Covers the whole field, so a tap anywhere hits it. h-full is needed: inset-0 does not
          // stretch an input, and an empty one on iPhone would be (almost) zero high.
          "peer absolute inset-0 h-full w-full min-w-0 appearance-none bg-transparent pr-2 pl-9 text-left text-base text-foreground tabular-nums outline-none [&::-webkit-date-and-time-value]:text-left",
          !value && "text-transparent pointer-fine:focus:text-foreground",
        )}
      />
      {!value && (
        <span
          aria-hidden
          className="pointer-events-none ml-3 truncate text-sm text-muted-foreground pointer-fine:peer-focus:hidden"
        >
          {t("tasks.form.time")}
        </span>
      )}
    </div>
  );
}

interface TaskFormProps {
  // Editing: the fields start from this task
  task?: Task;
  // Adding: what the form starts with (the view the user is on: personal -> private)
  defaultVisibility?: TaskVisibility;
  submitLabel: string;
  isPending: boolean;
  onSubmit: (payload: AddTaskPayload) => void;
  // Shows a "Cancel" button next to the submit one
  onCancel?: () => void;
}

// The fields of a task, shared by the add drawer and the edit mode of the details drawer.
// Its state starts from the props, so mount it fresh (the drawer content does) for each use.
export function TaskForm({
  task,
  defaultVisibility = "shared",
  submitLabel,
  isPending,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const { t } = useLanguage();
  const me = useMe();

  // A private task belongs to a person - without "who are you" there is nobody to give it to
  const canBePrivate = me !== null;
  // Only the author can change the visibility of an existing task (the server enforces it)
  const isSomeoneElses = Boolean(task) && task?.createdBy !== me?.id;
  const privateDisabled = task?.visibility !== "private" && (!canBePrivate || isSomeoneElses);

  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [visibility, setVisibility] = useState<TaskVisibility>(
    task?.visibility ?? (canBePrivate ? defaultVisibility : "shared"),
  );
  const [date, setDate] = useState<Date | undefined>(
    task?.plannedDate ? parseISO(task.plannedDate) : undefined,
  );
  const [time, setTime] = useState(task?.plannedTime ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = title.trim();
    if (!name) return;

    onSubmit({
      title: name,
      description: description.trim() || null,
      visibility,
      plannedDate: date ? format(date, "yyyy-MM-dd") : null,
      plannedTime: date && time ? time : null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 py-2">
      <input
        type="text"
        placeholder={t("tasks.addTask.namePlaceholder")}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className={fieldClass}
      />

      <textarea
        placeholder={t("tasks.form.descriptionPlaceholder")}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={2}
        className={`${fieldClass} h-auto min-h-20 resize-none py-2.5`}
      />

      <div className="flex flex-col gap-1.5">
        <VisibilityToggle
          value={visibility}
          onChange={setVisibility}
          privateDisabled={privateDisabled}
        />
        <p className="px-1 text-xs text-muted-foreground">
          {privateDisabled
            ? canBePrivate
              ? t("tasks.form.hintAuthorOnly")
              : t("tasks.form.hintPickMember")
            : visibility === "private"
              ? t("tasks.form.hintPrivate")
              : t("tasks.form.hintShared")}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <DatePicker value={date} onChange={setDate} />
        <TimeField value={time} onChange={setTime} disabled={!date} />
      </div>

      {date && (
        <button
          type="button"
          onClick={() => {
            setDate(undefined);
            setTime("");
          }}
          className="-mt-2 flex min-h-11 items-center gap-1.5 self-start px-1 text-sm font-medium text-muted-foreground transition-opacity duration-160 ease-snappy active:opacity-60 motion-reduce:transition-none"
        >
          <XIcon className="size-4" />
          {t("tasks.form.noDeadline")}
        </button>
      )}

      <div className={cn("mt-2 grid gap-2", onCancel ? "grid-cols-2" : "grid-cols-1")}>
        {onCancel && (
          <Button type="button" variant="surface" className="h-11" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
        )}
        <Button
          type="submit"
          variant="raised"
          className="h-11"
          disabled={isPending || title.trim().length === 0}
        >
          {isPending ? t("deposit.form.saving") : submitLabel}
        </Button>
      </div>
    </form>
  );
}
