import { useState } from "react";
import { Button } from "@/shared/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/ui/drawer";
import { useAddListMutation } from "@/features/shopping/hooks/useListMutations";
import { showSuccessToast } from "@/shared/utils/toastHandler";
import { useLanguage } from "@/shared/providers/LanguageProvider";


interface ListAddOverlayProps {
  children: React.ReactNode;
}

export function ListAddOverlay({ children }: ListAddOverlayProps) {
  const { t } = useLanguage();
  const addListMutation = useAddListMutation();
  const [newListName, setNewListName] = useState("");
  const [isOpen, setIsOpen] = useState(false);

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
      <DrawerTrigger asChild>{children}</DrawerTrigger>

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
