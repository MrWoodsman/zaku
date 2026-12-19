import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/shared/ui/button";
import { Calendar } from "@/shared/ui/calendar";
import { useLanguage } from "@/shared/providers/LanguageProvider";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/shared/ui/popover";

interface DatePickerProps {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  // Small muted label before the date, e.g. "Otrzymany"
  label?: string;
  // Days after today can't be picked (e.g. the day a voucher was received)
  disableFuture?: boolean;
  // Extra day marked in the calendar (not selectable on its own), e.g. the expiry date
  highlightDate?: Date;
  // Legend under the calendar explaining the highlighted day, e.g. "Ważny do"
  highlightLabel?: string;
  // Own button instead of the form field, e.g. an icon in a screen header. The popover then
  // takes the calendar's width (44px cells) and lines up with the button's right edge.
  trigger?: React.ReactNode;
  // Days before this one can't be picked. Also turns month and year into lists, bounded by it,
  // so going far back takes two taps
  minDate?: Date;
}

export function DatePicker({
  value,
  onChange,
  label,
  disableFuture = false,
  highlightDate,
  highlightLabel,
  trigger,
  minDate,
}: DatePickerProps) {
  const { t, dateLocale } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {trigger ?? (
          <Button
            variant="outline"
            // dark:bg-background overrides outline's dark:bg-input/30, which looked like a disabled field
            className={`box-border h-11 w-full min-w-0 justify-start border-input bg-background dark:bg-background py-0 text-left font-normal ${
              !value ? "text-muted-foreground" : "text-foreground"
            }`}
          >
            <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
            {label && <span className="mr-1.5 text-muted-foreground">{label}</span>}
            {value ? (
              // Shorter date when sharing the row with a label
              <span className="truncate">{format(value, label ? "d MMM yyyy" : "d MMMM yyyy", { locale: dateLocale })}</span>
            ) : (
              <span>{t("deposit.validity.pickDate")}</span>
            )}
          </Button>
        )}
      </PopoverTrigger>
      {/* Trigger width so it's easy to tap on a phone - but at least 18rem when the
          trigger shares a row with another field, and at most 24rem on desktop */}
      <PopoverContent
        className={trigger ? "w-auto p-0" : "p-0"}
        align={trigger ? "end" : "start"}
        style={trigger ? undefined : { width: "min(max(var(--radix-popover-trigger-width), 18rem), 24rem)" }}
      >
        <Calendar
          mode="single"
          // required: tapping the already selected day doesn't clear the date
          required
          selected={value}
          disabled={[
            ...(minDate ? [{ before: minDate }] : []),
            ...(disableFuture ? [{ after: new Date() }] : []),
          ]}
          captionLayout={minDate ? "dropdown" : "label"}
          startMonth={minDate}
          endMonth={minDate && disableFuture ? new Date() : undefined}
          // Orange ring on the highlighted day - stays visible even when it's a disabled (future) day
          modifiers={highlightDate ? { highlighted: highlightDate } : undefined}
          modifiersClassNames={{
            highlighted:
              "rounded-(--cell-radius) opacity-100! ring-2 ring-inset ring-highlight text-highlight font-semibold",
          }}
          // Open on the selected date's month (default +30 days is usually next month)
          defaultMonth={value}
          onSelect={(date) => {
            onChange(date);
            setOpen(false);
          }}
          locale={dateLocale}
          // Day cells are flex-1 + aspect-square, so a full-width root makes them grow
          className={trigger ? "[--cell-size:--spacing(11)]" : "[--cell-size:--spacing(10)]"}
          classNames={trigger ? undefined : { root: "w-full" }}
        />
        {/* The highlighted day is often next month - say what the ring means and when it is */}
        {highlightDate && highlightLabel && (
          <div className="flex items-center gap-2 border-t border-border px-3 py-2.5 text-xs text-muted-foreground">
            <span className="size-3.5 shrink-0 rounded-sm ring-2 ring-inset ring-highlight" />
            {highlightLabel} {format(highlightDate, "d MMMM yyyy", { locale: dateLocale })}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
