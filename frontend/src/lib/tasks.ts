import type { Task } from "@shared/types";
import { format, isBefore, isToday, parseISO, startOfDay, startOfToday } from "date-fns";

export type TaskSectionType = "archive-day" | "day" | "no-deadline";

export interface TaskSection {
  key: string;
  type: TaskSectionType;
  date?: Date;
  tasks: Task[];
}

export interface GroupedTasksResult {
  sections: TaskSection[];
  todayCount: number;
  overdueCount: number;
}

// Planned for a day before today (done or not)
export function isPlannedBeforeToday(task: Task): boolean {
  if (!task.plannedDate) return false;
  return isBefore(parseISO(task.plannedDate), startOfToday());
}

// Not done and planned for a day before today
export function isTaskOverdue(task: Task): boolean {
  return !task.completedAt && isPlannedBeforeToday(task);
}

// Done on a later day than planned
export function isDoneLate(task: Task): boolean {
  if (!task.completedAt || !task.plannedDate) return false;
  return format(parseISO(task.completedAt), "yyyy-MM-dd") > task.plannedDate;
}

// Splits tasks into the day sections of the screen:
//   archive days (done earlier) -> no deadline -> today (old tasks first) -> later days
export function groupTasks(tasks: Task[]): GroupedTasksResult {
  const todayStart = startOfToday();
  const todayKey = format(todayStart, "yyyy-MM-dd");

  const archiveByDay = new Map<string, { date: Date; tasks: Task[] }>();
  const oldBlock: Task[] = []; // old tasks: still to do, or done today
  const todayTasks: Task[] = [];
  const futureByDay = new Map<string, { date: Date; tasks: Task[] }>();
  const noDeadlineTasks: Task[] = [];

  let todayCount = 0;
  let overdueCount = 0;

  // Chronological: by day, then by time (tasks without a time come first in their day).
  // "YYYY-MM-DD" and "HH:mm" sort correctly as plain strings.
  const sorted = [...tasks].sort((a, b) => {
    if (!a.plannedDate && !b.plannedDate) return 0;
    if (!a.plannedDate) return 1;
    if (!b.plannedDate) return -1;
    if (a.plannedDate !== b.plannedDate) {
      return a.plannedDate < b.plannedDate ? -1 : 1;
    }
    return (a.plannedTime ?? "").localeCompare(b.plannedTime ?? "");
  });

  // A done task from before today sits in the day it was DONE, not the planned one,
  // so ticking an overdue task never throws it back into the past.
  // Returns true when it was placed (archive or the old block of today).
  const placeDoneInThePast = (task: Task, completedAt: string): boolean => {
    const doneDay = startOfDay(parseISO(completedAt));

    // Done today: stays in place at the top of today (not counted as overdue)
    if (!isBefore(doneDay, todayStart)) {
      oldBlock.push(task);
      return true;
    }

    const doneKey = format(doneDay, "yyyy-MM-dd");
    const existing = archiveByDay.get(doneKey);
    if (existing) {
      existing.tasks.push(task);
    } else {
      archiveByDay.set(doneKey, { date: doneDay, tasks: [task] });
    }
    return true;
  };

  for (const task of sorted) {
    if (!task.plannedDate) {
      // Done on an earlier day without ever having a deadline -> that day's archive
      if (task.completedAt && isBefore(parseISO(task.completedAt), todayStart)) {
        placeDoneInThePast(task, task.completedAt);
      } else {
        noDeadlineTasks.push(task);
      }
      continue;
    }

    const dayKey = task.plannedDate;
    const day = parseISO(dayKey);
    const isPastDay = isBefore(day, todayStart);

    if (isPastDay && !task.completedAt) {
      oldBlock.push(task);
      overdueCount++;
      continue;
    }

    if (isPastDay && task.completedAt) {
      placeDoneInThePast(task, task.completedAt);
      continue;
    }

    if (isToday(day)) {
      if (!task.completedAt) todayCount++;
      todayTasks.push(task);
      continue;
    }

    const existing = futureByDay.get(dayKey);
    if (existing) {
      existing.tasks.push(task);
    } else {
      futureByDay.set(dayKey, { date: day, tasks: [task] });
    }
  }

  const sections: TaskSection[] = [];

  // Archive days, oldest first (tasks arrive ordered by planned day, which can differ)
  const archiveDays = [...archiveByDay.entries()].sort(([a], [b]) => a.localeCompare(b));
  for (const [dayKey, group] of archiveDays) {
    sections.push({
      key: `archive-${dayKey}`,
      type: "archive-day",
      date: group.date,
      tasks: group.tasks,
    });
  }

  if (noDeadlineTasks.length > 0) {
    sections.push({ key: "no-deadline", type: "no-deadline", tasks: noDeadlineTasks });
  }

  // Today: the old block first, then today's own tasks
  const combinedTodayTasks = [...oldBlock, ...todayTasks];
  if (combinedTodayTasks.length > 0) {
    sections.push({
      key: todayKey,
      type: "day",
      date: todayStart,
      tasks: combinedTodayTasks,
    });
  }

  for (const [dayKey, group] of futureByDay.entries()) {
    sections.push({ key: dayKey, type: "day", date: group.date, tasks: group.tasks });
  }

  return { sections, todayCount, overdueCount };
}
