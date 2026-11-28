import { useState } from "react";
import { Button } from "../../ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useAddListMutation } from "@/hooks/useListMutations";
import { showSuccessToast } from "@/utils/toastHandler";
import { useLanguage } from "@/components/core/LanguageProvider";


interface ListAddOverlayProps {
  children?: React.ReactNode;
  // Optional: open it from elsewhere (the dashboard's "Create" sheet) instead of a trigger
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ListAddOverlay({ children, open, onOpenChange }: ListAddOverlayProps) {
  const { t } = useLanguage();
  const addListMutation = useAddListMutation();
  const [newListName, setNewListName] = useState("");
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setIsOpen = onOpenChange ?? setInternalOpen;

  const handleCreate = () => {
    const trimmedName = newListName.trim();
    if (!trimmedName) return;

    addListMutation.mutate(trimmedName, {
      onSuccess: () => {
        setNewListName("");
        setIsOpen(false);
        showSuccessToast(t("shopping.addList.created", { name: trimmedName }));
      },
    });
  };

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      {children && <DrawerTrigger asChild>{children}</DrawerTrigger>}

      <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
        <DrawerHeader className="px-0 text-left">
          <DrawerTitle>{t("shopping.addList.title")}</DrawerTitle>
          <DrawerDescription>{t("shopping.addList.description")}</DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col gap-4 py-2">
          <input
            type="text"
            placeholder={t("shopping.addList.placeholder")}
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreate();
            }}
            className="border p-3 rounded-lg text-base text-foreground bg-background focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <Button
            variant="raised"
            className="w-full h-11"
            disabled={addListMutation.isPending || newListName.trim() === ""}
            onClick={handleCreate}
          >
            {addListMutation.isPending ? t("shopping.addList.creating") : t("shopping.addList.submit")}
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
