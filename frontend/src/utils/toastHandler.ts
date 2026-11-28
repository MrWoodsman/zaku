import { toast } from "sonner";
import { clsx } from "clsx";

// Every toast is the same quiet card (docs/DESIGN.md: surfaces, no colored boxes); only the
// icon says what kind it is - green done, red error, grey info
const baseToastStyles = clsx(
  "bg-card!",
  "text-foreground!",
  "border-0!",
  "rounded-xl!",
  "shadow-[0_8px_24px_rgb(0_0_0/0.12),0_2px_6px_rgb(0_0_0/0.08)]!",
);

const successToastStyles = clsx(baseToastStyles, "[&_[data-icon]]:text-emerald-500");

const errorToastStyles = clsx(baseToastStyles, "[&_[data-icon]]:text-destructive");

const infoToastStyles = clsx(baseToastStyles, "[&_[data-icon]]:text-muted-foreground");

export const showSuccessToast = (message: string) => {
  toast.success(message, {
    className: successToastStyles,
  });
};

export const showErrorToast = (message: Error | string) => {
  // Sprawdzamy, czy przekazano obiekt Error, czy zwykły tekst
  message = typeof message === "string" ? message : message.message;

  toast.error(message, {
    className: errorToastStyles,
  });
};

export const showInfoToast = (message: string) => {
  toast.info(message, { className: infoToastStyles });
};
