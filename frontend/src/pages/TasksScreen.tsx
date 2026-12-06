import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { useLanguage } from "@/components/core/LanguageProvider";
import { TaskAddOverlay } from "@/components/overlay/tasks/TaskAddOverlay";
import { LockIcon, TextAlignStartIcon } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { format, isToday, isTomorrow } from "date-fns";
import { pl } from "date-fns/locale";
import React, { useState } from "react";
import { ViewFilter } from "@/components/tasks/ViewFilter";

export function TaskScreen() {
  const { t } = useLanguage();
  const [label, setLabel] = useState("Wszystkie");

  return (
    <div className="h-full flex flex-col bg-background">
      <ScreenHeader
        title={t("app.create.tasksTitle")}
        actions={
          <>
            <ViewFilter onValueChange={(_, newLabel) => setLabel(newLabel)} />
            <TaskAddOverlay />
          </>
        }
      />
      <div className="flex-1 flex flex-col gap-4 overflow-y-auto px-4 pb-4 scrollbar-gutter-stable">
        {/* SUB HEADING WITH / SELECTED GROUP / FOR TODAY / AFTER DEADLINE */}
        <h3 className="text-foreground text-xs">
          {label} • na dziś 3 •{" "}
          <span className="text-highlight">zaległe 2</span>
        </h3>
        {/* LIST OF ALL TASKS */}
        <div className="flex flex-col gap-2">
          <DateWithTasks data={new Date(2026, 11, 5)} />
          <DateWithTasks data={new Date(2026, 11, 6)} />
          <DateWithTasks data={new Date(2026, 11, 7)} />
          <DateWithTasks data={new Date(2026, 11, 10)} />
        </div>
      </div>
    </div>
  );
}

function DateWithTasks({ data }: { data: Date }) {
  let dayTitle;
  const today = isToday(data);

  if (isToday(data)) {
    dayTitle = "dziś";
  } else if (isTomorrow(data)) {
    dayTitle = "jutro";
  } else {
    // 'EEE' w lokalizacji 'pl' zwraca skróty typu "pon.", "wt.", "śr."
    // Jeśli chcesz dokładnie 3 litery bez kropki jak na screenie ("wto", "śro", "czw"):
    dayTitle = format(data, "eeee", { locale: pl }).slice(0, 3);
  }

  return (
    <div className="flex w-full items-start">
      <div
        className={`w-16 flex flex-col items-center justify-center ${
          today ? "text-highlight" : ""
        }`}
      >
        <h1 className="text-2xl font-semibold">{data.getDate()}</h1>
        <h2 className="text-xs">{dayTitle}</h2>
      </div>
      <DayTasksBox>
        <TaskBox title="Uporządkować szafę" isPrivate haveDescription />
        <TaskBox title="Uporządkować szafę" haveDescription />
        <TaskBox title="Uporządkować szafę" />
      </DayTasksBox>
    </div>
  );
}

function DayTasksBox({ children }: { children?: React.ReactNode }) {
  if (!children) return;

  return (
    <div className="flex flex-col gap-4 w-full bg-card p-4 rounded-xl">
      {children}
    </div>
  );
}

function TaskBox({
  title,
  isPrivate,
  haveDescription,
}: {
  title: string;
  isPrivate?: boolean;
  haveDescription?: boolean;
}) {
  const [isChecked, setIsChecked] = React.useState(false);

  return (
    <div className="flex gap-2">
      <div className="p-1">
        <Checkbox
          checked={isChecked}
          onCheckedChange={(checked) => setIsChecked(checked === true)}
          className="h-4 w-4"
        />
      </div>
      <div className="details flex flex-col gap-1">
        <h1 className="title text-sm">{title}</h1>
        <h2 className="info text-xs leading-1 inline-flex gap-1 items-center">
          2 dni po terminie • sob 5 gru{" "}
          {isPrivate && (
            <>
              {" • "}
              <LockIcon size={10} />
            </>
          )}{" "}
          {haveDescription && (
            <>
              {" • "}
              <TextAlignStartIcon size={10} />
            </>
          )}
        </h2>
      </div>
    </div>
  );
}
