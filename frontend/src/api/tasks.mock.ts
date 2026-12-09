import { addDays, format, startOfToday } from "date-fns";
import type {
  AddTaskPayload,
  Member,
  Task,
  TasksArchivePage,
  TaskView,
  UpdateTaskPayload,
} from "@shared/types";
import { fetchMembersApi } from "./members";

// Stand-in for the backend until /api/v1/tasks exists (see api/tasks.ts).
// It follows the same rules the real endpoints should:
//   - list:    every task still to do + done tasks whose "day" is today or later
//   - archive: done tasks whose "day" is before today, a few days per page
// where the "day" of a done task is its planned day if that is today or later,
// otherwise the day it was ticked off.

const LATENCY_MS = 250;
const ARCHIVE_DAYS_PER_PAGE = 3;

// "YYYY-MM-DD" for `offset` days from today
const day = (offset: number) =>
  format(addDays(startOfToday(), offset), "yyyy-MM-dd");

// ISO timestamp for `offset` days from today at the given hour
const doneAt = (offset: number, hour = 12) => {
  const date = addDays(startOfToday(), offset);
  date.setHours(hour, 0, 0, 0);
  return date.toISOString();
};

const seed = (): Task[] => [
  {
    id: "1",
    title: "Oddać książki do biblioteki",
    description: "Karta biblioteczna leży w przedpokoju na komodzie.",
    visibility: "private",
    plannedDate: day(-3), // overdue
    plannedTime: "18:00",
  },
  {
    id: "2",
    title: "Opłacić rachunek za internet",
    visibility: "shared",
    plannedDate: day(-3), // overdue, no time
  },
  {
    id: "3",
    title: "Uporządkować szafę",
    description: "Odkładamy zimowe kurtki na górną półkę.",
    visibility: "shared",
    plannedDate: day(0), // today
    plannedTime: "14:30",
  },
  {
    id: "4",
    title: "Odebrać paczkę z paczkomatu",
    visibility: "private",
    plannedDate: day(0), // today, no time, already done
    completedAt: new Date().toISOString(),
  },
  {
    id: "5",
    title: "Kupić żwirek dla kotów i karmę",
    description: "Najlepiej w zooplusie albo po drodze z pracy.",
    visibility: "shared",
    plannedDate: day(0),
    plannedTime: "19:00",
  },
  {
    id: "6",
    title: "Przegląd techniczny samochodu",
    description: "Zabrać dowód rejestracyjny.",
    visibility: "private",
    plannedDate: day(2), // upcoming
    plannedTime: "10:00",
  },
  {
    id: "7",
    title: "Wyczyścić filtry w odkurzaczu",
    visibility: "shared", // no deadline
  },
  {
    id: "8",
    title: "Zrobić backup serwera domowego",
    description: "Sprawdzić migawki kontenerów przed aktualizacją.",
    visibility: "private", // no deadline
  },
  {
    id: "9",
    title: "Zrobić backup serwera domowego",
    description: "Sprawdzić migawki kontenerów przed aktualizacją.",
    visibility: "private",
    plannedDate: day(1), // tomorrow
    plannedTime: "15:00",
  },

  // Earlier days: only done tasks live here, they come through the archive endpoint
  {
    id: "a1",
    title: "Wynieść gruz do kontenera",
    visibility: "private",
    plannedDate: day(-1),
    plannedTime: "09:00",
    completedAt: doneAt(-1, 9),
  },
  {
    id: "a2",
    title: "Zapłacić za prąd",
    visibility: "shared",
    plannedDate: day(-1),
    completedAt: doneAt(-1, 11),
  },
  {
    id: "a3",
    title: "Umówić wizytę u dentysty",
    description: "Najlepiej na popołudnie, po pracy.",
    visibility: "private",
    plannedDate: day(-2),
    plannedTime: "12:00",
    completedAt: doneAt(-2, 12),
  },
  {
    id: "a4",
    title: "Zrobić backup serwera domowego",
    description: "Sprawdzić migawki kontenerów przed aktualizacją.",
    visibility: "private",
    plannedDate: day(-6), // planned earlier than done -> "done after deadline"
    plannedTime: "15:00",
    completedAt: doneAt(-4, 16),
  },
  {
    id: "a5",
    title: "Wymienić żarówkę w przedpokoju",
    visibility: "shared",
    plannedDate: day(-4),
    completedAt: doneAt(-4, 18),
  },
  {
    id: "a6",
    title: "Odnowić abonament na siłownię",
    visibility: "private",
    plannedDate: day(-7),
    completedAt: doneAt(-7, 10),
  },
  {
    id: "a7",
    title: "Przeprać zasłony w salonie",
    visibility: "shared",
    plannedDate: day(-12),
    plannedTime: "17:00",
    completedAt: doneAt(-12, 17),
  },
];

// Lives for the page session, so ticking a task and refetching behaves like the real thing.
// Created lazily because it needs the real members of the group (to hand out createdBy /
// completedBy): private tasks belong to the member this device is, shared ones rotate.
let store: Task[] | null = null;
let me: Member | null = null;

async function getStore(): Promise<Task[]> {
  if (store) return store;

  const members = await fetchMembersApi().catch(() => [] as Member[]);
  me = members.find((member) => member.isMe) ?? members[0] ?? null;

  store = seed().map((task, index) => {
    const shared = task.visibility === "shared";
    const pick = (shift: number) => members[(index + shift) % members.length]?.id ?? null;
    return {
      ...task,
      createdAt: doneAt(-20 + (index % 5), 10),
      createdBy: shared ? pick(0) : (me?.id ?? null),
      completedBy: task.completedAt ? (shared ? pick(1) : (me?.id ?? null)) : null,
    };
  });
  return store;
}

const wait = <T>(value: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), LATENCY_MS));

const matchesView = (task: Task, view: TaskView) => {
  if (view === "personal") return task.visibility === "private";
  if (view === "shared") return task.visibility === "shared";
  return true;
};

// The day a done task belongs to (see the note at the top)
const doneDay = (task: Task) => {
  const ticked = format(new Date(task.completedAt!), "yyyy-MM-dd");
  return task.plannedDate && task.plannedDate >= day(0) ? task.plannedDate : ticked;
};

const isArchived = (task: Task) => Boolean(task.completedAt) && doneDay(task) < day(0);

export async function fetchTasks(view: TaskView): Promise<Task[]> {
  const tasks = await getStore();
  return wait(tasks.filter((task) => matchesView(task, view) && !isArchived(task)));
}

export async function fetchTasksArchive(
  view: TaskView,
  before: string | null,
): Promise<TasksArchivePage> {
  const limit = before ?? day(0);
  const older = (await getStore()).filter(
    (task) => matchesView(task, view) && isArchived(task) && doneDay(task) < limit,
  );
  const days = [...new Set(older.map(doneDay))].sort();
  const page = days.slice(-ARCHIVE_DAYS_PER_PAGE);

  return wait({
    tasks: older.filter((task) => page.includes(doneDay(task))),
    nextCursor: days.length > page.length ? page[0] : null,
  });
}

export async function toggleTask(id: string, completed: boolean): Promise<Task> {
  const tasks = await getStore();
  const completedAt = completed ? new Date().toISOString() : null;
  const completedBy = completed ? (me?.id ?? null) : null;
  store = tasks.map((task) =>
    task.id === id ? { ...task, completedAt, completedBy } : task,
  );
  return wait(store.find((task) => task.id === id)!);
}

export async function addTask(payload: AddTaskPayload): Promise<Task> {
  const tasks = await getStore();
  const task: Task = {
    id: `t${Date.now()}`,
    title: payload.title,
    description: payload.description || null,
    visibility: payload.visibility,
    plannedDate: payload.plannedDate ?? null,
    plannedTime: payload.plannedDate ? (payload.plannedTime ?? null) : null,
    createdAt: new Date().toISOString(),
    createdBy: me?.id ?? null,
    completedAt: null,
    completedBy: null,
  };
  store = [...tasks, task];
  return wait(task);
}

export async function updateTask(id: string, payload: UpdateTaskPayload): Promise<Task> {
  const tasks = await getStore();
  store = tasks.map((task) =>
    task.id === id
      ? {
          ...task,
          title: payload.title,
          description: payload.description || null,
          visibility: payload.visibility,
          plannedDate: payload.plannedDate ?? null,
          plannedTime: payload.plannedDate ? (payload.plannedTime ?? null) : null,
        }
      : task,
  );
  return wait(store.find((task) => task.id === id)!);
}

export async function deleteTask(id: string): Promise<void> {
  const tasks = await getStore();
  store = tasks.filter((task) => task.id !== id);
  return wait(undefined);
}
