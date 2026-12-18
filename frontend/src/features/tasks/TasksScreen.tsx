import React from "react";
import type { Task } from "@shared/types";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { ScreenSkeleton } from "@/shared/components/ScreenSkeleton";
import { NotFound } from "@/shared/components/NotFound";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { TaskAddOverlay } from "@/features/tasks/overlays/TaskAddOverlay";
import { ViewFilter } from "@/features/tasks/components/ViewFilter";
import { TaskDaySection } from "@/features/tasks/components/TaskDaySection";
import { LoadEarlierButton } from "@/features/tasks/components/LoadEarlierButton";
import { FILTER_LABEL_KEYS, useTaskFilter } from "@/features/tasks/hooks/useTaskFilter";
import { useTasksArchiveQuery, useTasksQuery } from "@/features/tasks/hooks/useTasks";
import { useToggleTaskMutation } from "@/features/tasks/hooks/useTaskMutations";
import { groupTasks } from "@/features/tasks/tasks";

export function TaskScreen() {
  const { t } = useLanguage();
  const [view, setView] = useTaskFilter();

  const list = useTasksQuery(view);
  const archive = useTasksArchiveQuery(view);
  const toggleMutation = useToggleTaskMutation();

  // Earlier (done) days first, then the current list; the list wins if a task is in both
  const tasks = React.useMemo(() => {
    const current = list.data ?? [];
    const known = new Set(current.map((task) => task.id));
    const earlier = (archive.data?.pages ?? [])
      .flatMap((page) => page.tasks)
      .filter((task) => !known.has(task.id));
    return [...earlier, ...current];
  }, [list.data, archive.data]);

  const { sections, todayCount, overdueCount } = React.useMemo(
    () => groupTasks(tasks),
    [tasks],
  );

  const handleToggle = (task: Task) =>
    toggleMutation.mutate({ id: task.id, completed: !task.completedAt });

  // Nothing was asked for yet (no data) or the server says there is more
  const showEarlier = !archive.data || archive.hasNextPage;

  if (list.isLoading) return <ScreenSkeleton header="title" shape="row" rows={7} />;
  if (list.error || !list.data)
    return (
      <NotFound
        title={t("tasks.loadError.title")}
        description={t("tasks.loadError.description")}
      />
    );

  return (
    <div className="h-full flex flex-col bg-background">
      <ScreenHeader
        title={t("nav.tasks")}
        actions={
          <>
            <ViewFilter value={view} onChange={setView} />
            <TaskAddOverlay defaultVisibility={view === "personal" ? "private" : "shared"} />
          </>
        }
      />

      <div className="flex-1 flex flex-col gap-4 overflow-y-auto px-4 pb-4 scrollbar-gutter-stable">
        <p className="text-foreground text-xs">
          {t(FILTER_LABEL_KEYS[view])} • {t("tasks.summary.today", { count: todayCount })} •{" "}
          <span className="text-highlight">
            {t("tasks.summary.overdue", { count: overdueCount })}
          </span>
        </p>

        <div className="flex flex-col gap-3">
          {showEarlier && (
            <LoadEarlierButton
              loading={archive.isFetchingNextPage}
              onClick={() => archive.fetchNextPage()}
            />
          )}

          {sections.map((section) => (
            <TaskDaySection key={section.key} section={section} onToggle={handleToggle} />
          ))}
        </div>
      </div>
    </div>
  );
}
