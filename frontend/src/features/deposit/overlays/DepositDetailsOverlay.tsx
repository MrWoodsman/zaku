import { useState } from "react";
import { format, parseISO } from "date-fns";
import { ImageIcon, PencilIcon, RotateCcwIcon } from "lucide-react";
import type { Deposit } from "@shared/types";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/ui/drawer";
import { Button } from "@/shared/ui/button";
import { HoldToConfirmButton } from "@/shared/components/HoldToConfirmButton";
import { ImageLightbox } from "@/features/deposit/components/ImageLightbox";
import { DepositTicket } from "@/features/deposit/components/DepositTicket";
import { DepositEditForm } from "@/features/deposit/components/DepositEditForm";
import { DepositStatusNotice } from "@/features/deposit/components/DepositStatusNotice";
import { formatDepositValue, getDepositState } from "@/features/deposit/depositStatus";
import { useDeleteDepositMutation, useSetDepositUsedMutation } from "@/features/deposit/hooks/useDepositMutations";
import { showSuccessToast } from "@/shared/utils/toastHandler";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { useCurrency } from "@/shared/hooks/useGroupSettings";


interface DepositDetailsOverlayProps {
  deposit: Deposit;
  children: React.ReactNode;
}

// Voucher details: ticket with a big barcode to scan at the till, fullscreen photo,
// hold-to-confirm "mark as used" / undo. "Edit" switches the same drawer into a form
// (like renaming in ListSettingsOverlay), where the voucher can also be deleted.
export function DepositDetailsOverlay({ deposit, children }: DepositDetailsOverlayProps) {
  const { t, locale, dateLocale } = useLanguage();
  const currency = useCurrency();
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isPhotoOpen, setIsPhotoOpen] = useState(false);
  const { mutate: setUsed, isPending: isSettingUsed } = useSetDepositUsedMutation();
  const { mutate: deleteDeposit, isPending: isDeleting } = useDeleteDepositMutation();

  const isUsed = !!deposit.used_at;

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) setTimeout(() => setIsEditing(false), 300); // Czekamy na animację zamknięcia
  };

  const markUsed = () => {
    setUsed(
      { depositId: deposit.id, used: true },
      {
        onSuccess: () => {
          // Short pause so the "Used" state is visible before the drawer closes
          window.setTimeout(() => handleOpenChange(false), 400);
          showSuccessToast(
            t("deposit.details.usedToast", { value: formatDepositValue(deposit.value, locale, currency) }),
          );
        },
      },
    );
  };

  const handleDelete = () => {
    deleteDeposit(deposit.id, {
      onSuccess: () => {
        handleOpenChange(false);
        showSuccessToast(
          t("deposit.details.deletedToast", { value: formatDepositValue(deposit.value, locale, currency) }),
        );
      },
    });
  };

  return (
    <Drawer open={isOpen} onOpenChange={handleOpenChange}>
      <DrawerTrigger asChild>{children}</DrawerTrigger>

      <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
        <DrawerHeader className="px-0 text-left">
          <DrawerTitle>{isEditing ? t("deposit.details.editTitle") : t("deposit.details.title")}</DrawerTitle>
          <DrawerDescription>
            {isEditing
              ? t("deposit.details.editDescription")
              : deposit.expiring_date
                ? t(
                    getDepositState(deposit) === "expired"
                      ? "deposit.details.wasValidUntil"
                      : "deposit.validity.validUntilDate",
                    { date: format(parseISO(deposit.expiring_date), "d MMMM yyyy", { locale: dateLocale }) },
                  )
                : t("deposit.details.noExpiry")}
          </DrawerDescription>
        </DrawerHeader>

        <div className="mx-auto flex w-full max-w-sm flex-col gap-4 py-2">
          {isEditing ? (
            <>
              <DepositEditForm deposit={deposit} onDone={() => setIsEditing(false)} />

              {/* Delete lives in edit mode, away from the everyday buttons, and needs a hold */}
              <HoldToConfirmButton
                variant="destructive"
                className="h-11 w-full"
                duration="delete"
                hint={t("deposit.details.holdToDelete")}
                disabled={isDeleting}
                onConfirm={handleDelete}
                holdingLabel={t("deposit.details.holding")}
                doneLabel={t("deposit.details.deleted")}
              >
                {t("deposit.details.holdToDelete")}
              </HoldToConfirmButton>
            </>
          ) : (
            <>
              {/* Used / expired / expiring soon - said plainly before the barcode */}
              <DepositStatusNotice deposit={deposit} />
              <DepositTicket deposit={deposit} />

              <div className="flex gap-2">
                {deposit.image_url && (
                  <Button
                    variant="surface"
                    size="icon"
                    className="size-11 shrink-0"
                    aria-label={t("deposit.details.showPhoto")}
                    onClick={() => setIsPhotoOpen(true)}
                  >
                    <ImageIcon />
                  </Button>
                )}
                <Button
                  variant="surface"
                  size="icon"
                  className="size-11 shrink-0"
                  aria-label={t("deposit.details.edit")}
                  onClick={() => setIsEditing(true)}
                >
                  <PencilIcon />
                </Button>

                {isUsed ? (
                  <Button
                    variant="surface"
                    className="h-11 flex-1"
                    disabled={isSettingUsed}
                    onClick={() => setUsed({ depositId: deposit.id, used: false })}
                  >
                    <RotateCcwIcon /> {t("deposit.details.undoUse")}
                  </Button>
                ) : (
                  <HoldToConfirmButton
                    className="h-11 flex-1"
                    disabled={isSettingUsed}
                    onConfirm={markUsed}
                    // Short enough not to hold up the till, long enough to rule out a stray tap
                    duration="normal"
                    hint={t("deposit.details.holdToUseHint")}
                    holdingLabel={t("deposit.details.holding")}
                    doneLabel={t("deposit.details.used")}
                  >
                    {t("deposit.details.holdToUse")}
                  </HoldToConfirmButton>
                )}
              </div>
            </>
          )}
        </div>

        {deposit.image_url && (
          <ImageLightbox
            src={deposit.image_url}
            fullSrc={deposit.image_original_url}
            alt={t("deposit.details.photoAlt", { shop: deposit.shop_name ?? "" })}
            open={isPhotoOpen}
            onOpenChange={setIsPhotoOpen}
          />
        )}
      </DrawerContent>
    </Drawer>
  );
}
