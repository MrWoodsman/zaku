import { useRef, useState } from "react";
import { Button } from "../../ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Plus } from "lucide-react";
import { Checkbox } from "../../ui/checkbox";
// import { showSuccessToast } from "@/utils/toastHandler";
import { useLanguage } from "@/components/core/LanguageProvider";

export function TaskAddOverlay() {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [keepOpen, setKeepOpen] = useState(false);

  const fieldClass =
    "h-11 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground outline-none focus:ring-2 focus:ring-primary";

  // Dodajemy e: React.FormEvent, żeby móc użyć preventDefault()
  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (newItemName.trim() === "") return;
  };

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <Button
          variant={"accent"}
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

        {/* ZMIANA: Zamiast <div>, używamy <form onSubmit={...}> */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 py-2">
          <input
            ref={inputRef}
            type="text"
            placeholder={t("tasks.addTask.namePlaceholder")}
            value={newItemName}
            onChange={(e) => setNewItemName(e.target.value)}
            // USUNIĘTO onKeyDown! Formularz HTML sam wie, że "Enter" na klawiaturze to "Submit"
            className={fieldClass}
          />
          <Button
            type="submit"
            onMouseDown={(e) => {
              if (keepOpen) e.preventDefault();
            }}
            variant="raised"
            className="w-full h-11 mt-2"
          >
            Dodaj zadanie
          </Button>
          {/* <Button
            type="submit" // ZMIANA: Dodano typ submit
            // Keep focus in the name input so the keyboard doesn't close and reopen on tap
            onMouseDown={(e) => {
              if (keepOpen) e.preventDefault();
            }}
            variant="raised"
            className="w-full h-11 mt-2"
            disabled={
              (addItemMutation.isPending && !keepOpen) ||
              newItemName.length == 0
            } // Wyłączamy przycisk tylko, jeśli okienko ma się zamknąć
          >
            {addItemMutation.isPending && !keepOpen
              ? t("deposit.form.saving")
              : t("shopping.addItem.save")}
          </Button> */}
        </form>
      </DrawerContent>
    </Drawer>
  );
}
