import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useLanguage } from "@/components/core/LanguageProvider";

interface UnsavedChangesModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function UnsavedChangesModal({ isOpen, onOpenChange, onConfirm }: UnsavedChangesModalProps) {
  const { t } = useLanguage();

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className="w-[90%] rounded-xl">
        <AlertDialogHeader>
          <AlertDialogTitle>{t("recipes.editor.unsavedTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("recipes.editor.unsavedRecipeDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-row items-center gap-3 mt-4">
          <AlertDialogCancel className="mt-0 flex-1">
            {t("recipes.editor.backToEditing")}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            variant="outline"
            className="flex-1 border-2 border-destructive/20 text-destructive bg-destructive/10 hover:bg-destructive/10 hover:text-destructive"
          >
            {t("recipes.editor.yesLeave")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
