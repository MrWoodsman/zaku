import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Task } from "@shared/types";
import { ROUTES } from "@/config/routes";
import { DashboardCardHeader } from "@/features/dashboard/components/DashboardCardHeader";
import { DashboardTaskFilter } from "@/features/dashboard/components/DashboardTaskFilter";
import { EmptyInvite } from "@/features/dashboard/components/EmptyInvite";
import { DASHBOARD_MAX_TASKS } from "@/features/dashboard/dashboardConfig";
import { toDateKey } from "@/features/planner/plannerDates";
import { TaskItem } from "@/features/tasks/components/TaskItem";
import { useTaskFilter } from "@/features/tasks/hooks/useTaskFilter";
import { useToggleTaskMutation } from "@/features/tasks/hooks/useTaskMutations";
import { useTasksQuery } from "@/features/tasks/hooks/useTasks";
import { groupTasks } from "@/features/tasks/tasks";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { cn } from "@/shared/lib/utils";
import { Skeleton } from "@/shared/ui/skeleton";

// The tasks to do now on the home screen: how many there are and a few of them - today's (with
// the overdue) and the ones without a day. The same rows as on the tasks screen, so they can be ticked off
// (or opened) right here. Tasks planned for later days stay on the tasks screen.
export function DashboardTasks() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  // Remembered, and the same choice as on the tasks screen
  const [view, setView] = useTaskFilter();
  const query = useTasksQuery(view);
  const toggleMutation = useToggleTaskMutation();
  // Ticked or unticked here since the screen opened: these keep their place in the card
  const [touched, setTouched] = useState<ReadonlySet<string>>(() => new Set());

  const { today, undated, overdueCount } = useMemo(() => {
    const todayKey = toDateKey(new Date());
    const { sections, overdueCount } = groupTasks(query.data ?? []);
    const tasksOf = (key: string) => sections.find((section) => section.key === key)?.tasks ?? [];
    return { today: tasksOf(todayKey), undated: tasksOf("no-deadline"), overdueCount };
  }, [query.data]);

  // Only a few fit: what's still to do goes first, already done ones fill the rest.
  // The rows keep the order of the tasks screen, and ticking one never swaps it for another.
  const pick = (tasks: Task[], limit: number) => {
    const goesFirst = (task: Task) => !task.completedAt || touched.has(task.id);
    const chosen = new Set(
      [...tasks.filter(goesFirst), ...tasks.filter((task) => !goesFirst(task))]
        .slice(0, limit)
        .map((task) => task.id),
    );
    return tasks.filter((task) => chosen.has(task.id));
  };

  // One list; one of its places is kept for a task without a day, so a busy day can't push
  // them all out
  const todayShown = pick(today, DASHBOARD_MAX_TASKS - Math.min(undated.length, 1));
  const visible = [...todayShown, ...pick(undated, DASHBOARD_MAX_TASKS - todayShown.length)];

  const total = today.length + undated.length;
  const hidden = total - visible.length;
  const toDo = [...today, ...undated].filter((task) => !task.completedAt).length;

  const handleToggle = (task: Task) => {
    setTouched((previous) => new Set(previous).add(task.id));
    toggleMutation.mutate({ id: task.id, completed: !task.completedAt });
  };

  const openTasks = () => navigate(ROUTES.TASKS_SCREEN);

  return (
    <section>
      <DashboardCardHeader
        title={t("app.dashboard.tasksCardTitle")}
        actionLabel={t("app.dashboard.tasksCardActionLabel")}
        onAction={openTasks}
      >
        <DashboardTaskFilter value={view} onChange={setView} />
      </DashboardCardHeader>

      {query.isLoading ? (
        <Skeleton className="h-36 rounded-xl" />
      ) : query.isError && !query.data ? (
        <EmptyInvite
          label={t("app.dashboard.tasksNotLoaded")}
          action={t("app.dashboard.retry")}
          onClick={() => query.refetch()}
        />
      ) : total === 0 ? (
        <EmptyInvite
          label={t("app.dashboard.tasksEmpty")}
          action={t("app.dashboard.tasksEmptyAction")}
          onClick={openTasks}
        />
      ) : (
        <div className="overflow-hidden rounded-xl bg-card">
          <p className="px-4 pt-3 pb-1 text-xs text-muted-foreground tabular-nums">
            {t("app.dashboard.tasksToDo", { count: toDo })}
            {overdueCount > 0 && (
              <>
                {" · "}
                <span className="font-medium text-highlight">
                  {t("app.dashboard.tasksOverdue", { count: overdueCount })}
                </span>
              </>
            )}
          </p>

          <ul>
            {visible.map((task, index) => (
              <li key={task.id} className="px-4">
                {/* Separator inset from the card edges, none above the first row */}
                <div
                  className={cn(
                    "grid min-h-11 content-center py-2",
                    index > 0 && "border-t border-border/60",
                  )}
                >
                  <TaskItem task={task} onToggle={handleToggle} />
                </div>
              </li>
            ))}
          </ul>

          {hidden > 0 && (
            <button
              type="button"
              onClick={openTasks}
              className="block w-full px-4 transition-colors active:bg-muted motion-reduce:transition-none"
            >
              <span className="flex min-h-11 items-center justify-center border-t border-border/60 text-sm text-muted-foreground tabular-nums">
                {t("app.dashboard.tasksMore", { count: hidden })}
              </span>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
