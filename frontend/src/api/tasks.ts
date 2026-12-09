import type {
  AddTaskPayload,
  Task,
  TasksArchivePage,
  TaskView,
  UpdateTaskPayload,
} from "@shared/types";
import { fetchWithGroup } from "./api";
import { apiErrorMessage, tNow } from "@/i18n";
import * as mock from "./tasks.mock";

// Flip to false once the backend serves /api/v1/tasks (api/tasks.mock.ts then goes away).
// The contract the backend should meet is described on each function below.
const USE_MOCK = true;

// POBIERANIE ZADAŃ
// GET /api/v1/tasks?view=all|personal|shared
// -> Task[]: every task still to do, plus done tasks that belong to today or later.
// "personal" = the caller's private tasks, "shared" = the group's, "all" = both.
// Private tasks of other members are NEVER returned, whatever the view.
export const fetchTasksApi = async (view: TaskView): Promise<Task[]> => {
  if (USE_MOCK) return mock.fetchTasks(view);

  const response = await fetchWithGroup(`/api/v1/tasks?view=${view}`);
  if (!response.ok) throw new Error(tNow("errors.api.fetch"));
  return response.json();
};

// POBIERANIE ARCHIWUM (starsze, zrobione dni, stronami)
// GET /api/v1/tasks/archive?view=...&before=yyyy-MM-dd
// -> { tasks, nextCursor }: done tasks from the few nearest days before `before`
// (default: today). `nextCursor` is the oldest day returned, to pass as `before` next;
// null when there is nothing older.
export const fetchTasksArchiveApi = async (
  view: TaskView,
  before: string | null,
): Promise<TasksArchivePage> => {
  if (USE_MOCK) return mock.fetchTasksArchive(view, before);

  const params = new URLSearchParams({ view });
  if (before) params.set("before", before);
  const response = await fetchWithGroup(`/api/v1/tasks/archive?${params}`);
  if (!response.ok) throw new Error(tNow("errors.api.fetch"));
  return response.json();
};

// ZMIANA STANU ZADANIA
// PUT /api/v1/tasks/:id  body { completed: boolean }
// -> Task. The server sets/clears completedAt (so the time comes from one clock).
export const toggleTaskApi = async (id: string, completed: boolean): Promise<Task> => {
  if (USE_MOCK) return mock.toggleTask(id, completed);

  const response = await fetchWithGroup(`/api/v1/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData, "errors.api.update"));
  }

  return response.json();
};

// DODAWANIE ZADANIA
// POST /api/v1/tasks  body AddTaskPayload -> Task
// The server sets createdBy (the member this device is) and createdAt. A private task needs
// the device to be linked to a member - otherwise 400.
export const addTaskApi = async (payload: AddTaskPayload): Promise<Task> => {
  if (USE_MOCK) return mock.addTask(payload);

  const response = await fetchWithGroup("/api/v1/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData, "errors.api.addTask"));
  }

  return response.json();
};

// EDYCJA ZADANIA
// PATCH /api/v1/tasks/:id  body UpdateTaskPayload -> Task
// Replaces title, description, visibility and the planned day / time (null clears one).
// Does not touch completion (that is the PUT above). A private task can only be edited by its
// owner, and only its owner can change its visibility.
export const updateTaskApi = async (id: string, payload: UpdateTaskPayload): Promise<Task> => {
  if (USE_MOCK) return mock.updateTask(id, payload);

  const response = await fetchWithGroup(`/api/v1/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData, "errors.api.updateTask"));
  }

  return response.json();
};

// USUWANIE ZADANIA
// DELETE /api/v1/tasks/:id -> 204. A private task can only be deleted by its owner.
export const deleteTaskApi = async (id: string): Promise<void> => {
  if (USE_MOCK) return mock.deleteTask(id);

  const response = await fetchWithGroup(`/api/v1/tasks/${id}`, { method: "DELETE" });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(apiErrorMessage(errorData, "errors.api.deleteTask"));
  }
};
