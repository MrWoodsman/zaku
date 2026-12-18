import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/ui/drawer";
import { Settings, CheckCheck, RotateCcw, Copy, Trash2, Trash } from "lucide-react";
import { type ShoppingItem } from "@shared/types";

// IMPORTUJEMY NOWE HOOKI
import {
  useMarkAllMutation,
  useResetAllMutation,
  useDeleteCompletedMutation,
  useDeleteAllMutation,
} from "@/features/shopping/hooks/useItemMutations";
import { showErrorToast, showSuccessToast } from "@/shared/utils/toastHandler";
import { HoldToConfirmButton } from "@/shared/components/HoldToConfirmButton";
import { displayUnit } from "@/shared/utils/displayUnit";
import { useLanguage } from "@/shared/providers/LanguageProvider";


interface ItemsInListOverlayProps {
  listID: string;
  items?: ShoppingItem[];
}

export function ItemsInListOverlay({ listID, items = [] }: ItemsInListOverlayProps) {
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);

  const totalItems = items.length;
  const completedItems = items.filter((item) => item.completed).length;
  const uncompletedItems = totalItems - completedItems;

  const isListEmpty = totalItems === 0;
  const isEverythingBought = isListEmpty || uncompletedItems === 0;
  const isNothingBought = isListEmpty || completedItems === 0;

  // WSPÓLNA FUNKCJA PO ZAKOŃCZENIU MUTACJI
  const onSuccessAction = (message: string) => {
    showSuccessToast(message);
    setIsOpen(false);
  };

  // INICJALIZACJA HOOKÓW
  const markAllMutation = useMarkAllMutation(listID);
  const resetAllMutation = useResetAllMutation(listID);
  const deleteCompletedMutation = useDeleteCompletedMutation(listID);
  const deleteAllMutation = useDeleteAllMutation(listID);

  const handleCopyList = () => {
    if (isListEmpty) {
      toast.error(t("shopping.listOptions.copyEmpty"));
      return;
    }

    const textToCopy = items
      .map(
        (item) =>
          `${item.completed ? "☑" : "☐"} ${item.name} (${item.quantity} ${displayUnit(item.unit, t)})`,
      )
      .join("\n");

    const finalString = `${t("shopping.listOptions.copyHeader")}\n\n${textToCopy}`;

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(finalString);
      onSuccessAction(t("shopping.listOptions.copied"));
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = finalString;
      textArea.style.position = "absolute";
      textArea.style.left = "-999999px";
      document.body.prepend(textArea);
      textArea.select();

      try {
        document.execCommand("copy");
        onSuccessAction(t("shopping.listOptions.copied"));
      } catch {
        // The browser's own message isn't for people - say it in the app's words
        showErrorToast(t("shopping.listOptions.copyFailed"));
      } finally {
        textArea.remove();
        setIsOpen(false);
      }
    }
  };

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <Button
          variant="surface"
          size="icon-lg"
          aria-label={t("shopping.listOptions.title")}
          onClick={(e: React.MouseEvent<HTMLButtonElement>) => e.currentTarget.blur()}
        >
          <Settings className="size-4" />
        </Button>
      </DrawerTrigger>

      <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
        <DrawerHeader className="px-0 text-left pb-4">
          <DrawerTitle className="text-xl">{t("shopping.listOptions.title")}</DrawerTitle>
        </DrawerHeader>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col overflow-hidden rounded-xl bg-card">
            {/* Bulk but easy to undo (one undoes the other) -> short hold */}
            <HoldToConfirmButton
              variant="ghost"
              layout="row"
              duration="short"
              hint={t("shopping.listOptions.holdMarkAll")}
              className="justify-start h-13 rounded-none border-b border-border/60 font-medium"
              onConfirm={() =>
                markAllMutation.mutate(undefined, {
                  onSuccess: () => onSuccessAction(t("shopping.listOptions.markedAll")),
                })
              }
              disabled={markAllMutation.isPending || isEverythingBought}
            >
              <CheckCheck className="mr-3 size-5 text-highlight" />
              {t("shopping.listOptions.markAll")}
            </HoldToConfirmButton>

            <HoldToConfirmButton
              variant="ghost"
              layout="row"
              duration="short"
              hint={t("shopping.listOptions.holdUnmark")}
              className="justify-start h-13 rounded-none border-b border-border/60 font-medium"
              onConfirm={() =>
                resetAllMutation.mutate(undefined, {
                  onSuccess: () => onSuccessAction(t("shopping.listOptions.unmarkedAll")),
                })
              }
              disabled={resetAllMutation.isPending || isNothingBought}
            >
              <RotateCcw className="mr-3 size-5 text-muted-foreground" />
              {t("shopping.listOptions.unmarkAll")}
            </HoldToConfirmButton>

            <Button
              variant="ghost"
              className="justify-start h-13 rounded-none font-medium"
              onClick={handleCopyList}
              disabled={isListEmpty}
            >
              <Copy className="mr-3 size-5 text-muted-foreground" />
              {t("shopping.listOptions.copy")}
            </Button>
          </div>

          {/* Deleting: the same card as above, red only in the words and icons. Each row says how
              many products it removes, so it's clear before the hold starts. */}
          <div className="flex flex-col">
            <h3 className="px-1 pb-1.5 text-xs font-medium tracking-wider text-muted-foreground uppercase">
              {t("shopping.listOptions.deletingData")}
            </h3>

            <div className="flex flex-col overflow-hidden rounded-xl bg-card">
              {/* Can't be undone in the app -> long, red hold */}
              <HoldToConfirmButton
                variant="ghost"
                tone="destructive"
                layout="row"
                duration="delete"
                hint={t("shopping.listOptions.holdDeleteBought")}
                className="justify-start h-13 rounded-none border-b border-border/60 font-medium text-destructive hover:bg-destructive/10 hover:text-destructive"
                onConfirm={() =>
                  deleteCompletedMutation.mutate(undefined, {
                    onSuccess: () => onSuccessAction(t("shopping.listOptions.deletedBought")),
                  })
                }
                disabled={deleteCompletedMutation.isPending || isNothingBought}
              >
                <Trash2 className="mr-3 size-5" />
                {t("shopping.listOptions.deleteBought")}
                <span className="ml-1.5 font-normal text-destructive/70 tabular-nums">· {completedItems}</span>
              </HoldToConfirmButton>

              <HoldToConfirmButton
                variant="ghost"
                tone="destructive"
                layout="row"
                duration="delete"
                hint={t("shopping.listOptions.holdDeleteAll")}
                className="justify-start h-13 rounded-none font-medium text-destructive hover:bg-destructive/10 hover:text-destructive"
                onConfirm={() =>
                  deleteAllMutation.mutate(undefined, {
                    onSuccess: () => onSuccessAction(t("shopping.listOptions.deletedAll")),
                  })
                }
                disabled={deleteAllMutation.isPending || isListEmpty}
              >
                <Trash className="mr-3 size-5" />
                {t("shopping.listOptions.deleteAll")}
                <span className="ml-1.5 font-normal text-destructive/70 tabular-nums">· {totalItems}</span>
              </HoldToConfirmButton>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
