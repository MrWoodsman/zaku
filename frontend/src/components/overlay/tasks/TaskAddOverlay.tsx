import { useState } from "react";
import { Plus } from "lucide-react";
import type { TaskVisibility } from "@shared/types";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { TaskForm } from "@/components/tasks/TaskForm";
import { useLanguage } from "@/components/core/LanguageProvider";
import { useAddTaskMutation } from "@/hooks/useTaskMutations";
import { showSuccessToast } from "@/utils/toastHandler";

interface TaskAddOverlayProps {
  // What the form starts with (the view the user is on: personal -> private)
  defaultVisibility: TaskVisibility;
}

export function TaskAddOverlay({ defaultVisibility }: TaskAddOverlayProps) {
  const { t } = useLanguage();
  const { mutate: addTask, isPending } = useAddTaskMutation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <Button variant="accent" size="lg" onClick={(e) => e.currentTarget.blur()}>
          {t("common.add")} <Plus className="size-4" />
        </Button>
      </DrawerTrigger>

      <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
        <DrawerHeader className="px-0 text-left">
          <DrawerTitle>{t("tasks.addTask.title")}</DrawerTitle>
        </DrawerHeader>

        {/* The drawer content unmounts on close, so every opening starts with an empty form */}
        <TaskForm
          defaultVisibility={defaultVisibility}
          submitLabel={t("tasks.addTask.submit")}
          isPending={isPending}
          onSubmit={(payload) =>
            addTask(payload, {
              onSuccess: () => {
                showSuccessToast(t("tasks.addTask.added", { title: payload.title }));
                setIsOpen(false);
              },
            })
          }
        />
      </DrawerContent>
    </Drawer>
  );
}
