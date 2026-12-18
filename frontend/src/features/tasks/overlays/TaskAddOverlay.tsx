import { useState } from "react";
import { Plus } from "lucide-react";
import type { TaskVisibility } from "@shared/types";
import { Button } from "@/shared/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/ui/drawer";
import { TaskForm } from "@/features/tasks/components/TaskForm";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { useAddTaskMutation } from "@/features/tasks/hooks/useTaskMutations";
import { showSuccessToast } from "@/shared/utils/toastHandler";

interface TaskAddFormProps {
  // What the form starts with (the view the user is on: personal -> private)
  defaultVisibility: TaskVisibility;
  onCreated: () => void;
}

// Adding a task, without a drawer of its own - for a sheet that is already open
export function TaskAddForm({
  defaultVisibility,
  onCreated,
}: TaskAddFormProps) {
  const { t } = useLanguage();
  const { mutate: addTask, isPending } = useAddTaskMutation();

  return (
    <TaskForm
      defaultVisibility={defaultVisibility}
      submitLabel={t("tasks.addTask.submit")}
      isPending={isPending}
      onSubmit={(payload) =>
        addTask(payload, {
          onSuccess: () => {
            showSuccessToast(
              t("tasks.addTask.added", { title: payload.title }),
            );
            onCreated();
          },
        })
      }
    />
  );
}

interface TaskAddOverlayProps {
  defaultVisibility: TaskVisibility;
}

export function TaskAddOverlay({ defaultVisibility }: TaskAddOverlayProps) {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <Button
          variant="accent"
          size="lg"
          onClick={(e) => e.currentTarget.blur()}
        >
          {t("common.add")} <Plus className="size-4" />
        </Button>
      </DrawerTrigger>

      <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
        <DrawerHeader className="px-0 text-left">
          <DrawerTitle>{t("tasks.addTask.title")}</DrawerTitle>
        </DrawerHeader>

        {/* The drawer content unmounts on close, so every opening starts with an empty form */}
        <TaskAddForm
          defaultVisibility={defaultVisibility}
          onCreated={() => setIsOpen(false)}
        />
      </DrawerContent>
    </Drawer>
  );
}
