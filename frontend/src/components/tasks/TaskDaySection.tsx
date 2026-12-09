import React from "react";
import { format, isToday, isTomorrow } from "date-fns";
import { pl } from "date-fns/locale";
import type { Task } from "@shared/types";
import { isPlannedBeforeToday, type TaskSection } from "@/lib/tasks";
import { TaskItem } from "./TaskItem";

interface TaskDaySectionProps {
  section: TaskSection;
  onToggle: (task: Task) => void;
}

// One day: the big day number on the left, a card with its tasks on the right
export function TaskDaySection({ section, onToggle }: TaskDaySectionProps) {
  const { type, date, tasks } = section;
  const today = date ? isToday(date) : false;

  let topLabel = "—";
  let bottomLabel = "brak";

  if ((type === "day" || type === "archive-day") && date) {
    topLabel = String(date.getDate());
    if (today) {
      bottomLabel = "dziś";
    } else if (isTomorrow(date)) {
      bottomLabel = "jutro";
    } else {
      bottomLabel = format(date, "eeee", { locale: pl }).slice(0, 3);
    }
  }

  return (
    <div
      className={`flex w-full items-start ${
        type === "archive-day"
          ? "animate-in fade-in-0 duration-200 motion-reduce:animate-none"
          : ""
      }`}
    >
      <div
        className={`w-16 shrink-0 flex flex-col items-center justify-center ${
          today ? "text-highlight" : "text-foreground/80"
        }`}
      >
        <p className="text-2xl font-semibold leading-none">{topLabel}</p>
        <p className="text-xs mt-1">{bottomLabel}</p>
      </div>

      <div className="flex flex-col gap-4 w-full bg-card p-4 rounded-xl">
        {tasks.map((task, index) => {
          // The "old" block at the top of today also holds old tasks done today
          const isCurrentOld = today && isPlannedBeforeToday(task);

          const prevTask = index > 0 ? tasks[index - 1] : null;
          const isPrevOld = today && prevTask !== null && isPlannedBeforeToday(prevTask);

          // Divider only on the border: the previous one is old, the current one is today's
          const showDivider = isPrevOld && !isCurrentOld;

          return (
            <React.Fragment key={task.id}>
              {showDivider && <hr className="border-border" />}
              <TaskItem task={task} onToggle={onToggle} />
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
