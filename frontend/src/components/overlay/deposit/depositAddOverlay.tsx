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
import { showErrorToast, showSuccessToast } from "@/utils/toastHandler";
import { HashIcon, Loader2Icon, LockIcon, TicketSlashIcon } from "lucide-react";
import {
  useCreateDepositMutation,
  useScanPhotoMutation,
} from "@/hooks/useDepositMutations";
import { DepositValidityFields } from "@/components/deposit/DepositValidityFields";
import {
  DEFAULT_VALID_DAYS,
  computeExpiryDate,
  formatAmountInput,
  parseAmount,
  sanitizeAmountInput,
} from "@/components/deposit/depositStatus";
import { format } from "date-fns";
import { DepositShopSelect } from "@/components/deposit/DepositShopSelect";
import { useShopsQuery } from "@/hooks/useShops";
import type { DepositCodeFormat } from "@shared/types";
import { apiErrorMessage } from "@/i18n";
import { useLanguage } from "@/components/core/LanguageProvider";
import { useCurrency } from "@/hooks/useGroupSettings";



interface DepositAddOverlayProps {
  children?: React.ReactNode;
  // Optional: open it from elsewhere (the dashboard's "Create" sheet) instead of a trigger
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function DepositAddOverlay({ children, open, onOpenChange }: DepositAddOverlayProps) {
  const { t, locale } = useLanguage();
  const currency = useCurrency();
  // OTWARCIE / ZAMKNIECIE
  const [internalOpen, setInternalOpen] = useState<boolean>(false);
  const isOpen = open ?? internalOpen;
  const setIsOpen = onOpenChange ?? setInternalOpen;
  // DANE DEPOZYTU
  const [depositImage, setDepositImage] = useState<File | null>(null);
  const [depositNumber, setDepositNumber] = useState<string>("");
  // "gs1" when the scanned barcode is GS1-128 - needed to regenerate it correctly
  const [depositCodeFormat, setDepositCodeFormat] = useState<DepositCodeFormat>(null);
  const [depositValue, setDepositValue] = useState<string>("");
  const [depositShop, setDepositShop] = useState<number | null>(null);
  // The voucher shows the day it was printed and how long it's valid - so the form asks
  // for those two and works out the expiry date (only that is saved)
  const [receivedDate, setReceivedDate] = useState<Date | undefined>(() => new Date());
  const [validDays, setValidDays] = useState<number | string>(DEFAULT_VALID_DAYS);
  const depositDate = computeExpiryDate(receivedDate, validDays);
  // POMOCNICZE
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  // API ODCZYTYWANIA Z KUPONU
  const scanMutation = useScanPhotoMutation();
  // API DODAWANIA DEPOZYTU
  const { mutate: createDeposit, isPending: isCreating } =
    useCreateDepositMutation();
  // LISTA SKLEPÓW
  const { data: shops = [], isLoading: isLoadingShops } = useShopsQuery();

  // Swaps the preview, revoking the old object URL so it doesn't leak memory
  const replacePreview = (url: string | null) => {
    setPreviewUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return url;
    });
  };

  const clearImage = () => {
    setDepositImage(null);
    replacePreview(null);
    setIsProcessing(false);
  };

  const resetForm = () => {
    clearImage();
    setDepositNumber("");
    setDepositCodeFormat(null);
    setDepositValue("");
    setDepositShop(null);
    setReceivedDate(new Date());
    setValidDays(DEFAULT_VALID_DAYS);
  };

  const handleAdd = () => {
    // Zabezpieczenie, żeby TypeScript wiedział, że te wartości istnieją
    if (!depositDate || !depositImage || depositShop === null) return;

    createDeposit(
      {
        depositNumber: depositNumber,
        depositCodeFormat: depositCodeFormat,
        depositValue: parseAmount(depositValue),
        // Local date only - toISOString() would convert to UTC and could shift the day back
        depositDate: format(depositDate, "yyyy-MM-dd"),
        depositShop: depositShop,
        image: depositImage,
      },
      {
        onSuccess() {
          setIsOpen(false);
          showSuccessToast(
            t("deposit.addOverlay.created", { value: `${depositValue} ${currency}` }),
          );
          resetForm();
        },
      },
    );
  };

  const canSubmit =
    !!depositImage &&
    !!depositDate &&
    depositNumber.trim() !== "" &&
    parseAmount(depositValue) > 0 &&
    depositShop !== null &&
    !isProcessing &&
    !isCreating;

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      {children && <DrawerTrigger asChild>{children}</DrawerTrigger>}

      <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
        <DrawerHeader className="px-0 text-left">
          <DrawerTitle>{t("deposit.addOverlay.title")}</DrawerTitle>
          <DrawerDescription>
            {t("deposit.addOverlay.description")}
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col gap-4 py-2">
          {/* ZDJECIE KUPONU */}
          <div className="box-border flex h-11 w-full items-center rounded-lg border border-input bg-background p-1 focus-within:ring-2 focus-within:ring-primary">
            <label className="flex h-full w-full flex-1 cursor-pointer items-center overflow-hidden">
              <div className="flex h-full shrink-0 items-center justify-center rounded-md bg-foreground/10 px-4 font-semibold text-foreground">
                {t("deposit.addOverlay.choosePhoto")}
              </div>

              <span className="ml-3 text-sm text-foreground truncate">
                {depositImage ? depositImage.name : t("deposit.addOverlay.noFile")}
              </span>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  // Clear the input so picking the same file again still fires onChange
                  e.target.value = "";
                  if (file) {
                    setDepositImage(file);
                    replacePreview(URL.createObjectURL(file));
                    setDepositNumber("");
                    setDepositCodeFormat(null);
                    setIsProcessing(true);
                    // sendRequestToProcesPhoto(file);
                    scanMutation.mutate(file, {
                      onSuccess: (data) => {
                        if (data.success) {
                          setDepositNumber(String(data.code));
                          setDepositCodeFormat(data.codeFormat === "gs1" ? "gs1" : null);
                          setIsProcessing(false);
                        } else {
                          clearImage();
                          showErrorToast(
                            apiErrorMessage(data, "errors.server.codeNotFound"),
                          );
                        }
                      },
                      onError: (error) => {
                        clearImage();
                        showErrorToast(error.message);
                      },
                    });
                  }
                }}
                className="hidden"
              />
            </label>

            {/* Nasz własny podgląd, teraz będzie jedynym na ekranie */}
            {previewUrl && (
              <div className="relative ml-2 h-9 w-9 shrink-0">
                {/* Sam obrazek */}
                <img
                  src={previewUrl}
                  alt={t("deposit.addOverlay.previewAlt")}
                  className="w-full h-full rounded-md object-cover border border-border"
                />
                {/* Nakładka ładująca - renderuj tylko gdy serwer pracuje */}
                {isProcessing && (
                  <div className="absolute inset-0 bg-black/60 rounded-md flex items-center justify-center">
                    <Loader2Icon className="w-5 h-5 text-highlight animate-spin" />
                  </div>
                )}
              </div>
            )}
          </div>
          {/* NUMER KUPONU */}
          <div className="relative w-full">
            <HashIcon
              size={14}
              className="text-foreground/50 absolute top-1/2 left-3 -translate-y-1/2"
            />
            <input
              disabled
              type="text"
              value={depositNumber}
              onChange={(e) => setDepositNumber(e.target.value)}
              className="box-border h-11 w-full rounded-lg border bg-background px-10 py-0 text-center text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:border-dashed disabled:border-foreground/25 disabled:bg-transparent disabled:text-muted-foreground"
            />
            <LockIcon
              size={14}
              className="text-foreground/50 absolute top-1/2 right-3 -translate-y-1/2"
            />
          </div>

          {/* DATA OTRZYMANIA + DNI WAŻNOŚCI -> obliczona data ważności */}
          <DepositValidityFields
            receivedDate={receivedDate}
            onReceivedDateChange={setReceivedDate}
            validDays={validDays}
            onValidDaysChange={setValidDays}
          />

          <div className="grid grid-cols-2 gap-2 items-stretch">
            {/* WARTOSC */}
            <div className="box-border flex h-11 w-full items-center overflow-hidden rounded-lg border border-input bg-background focus-within:ring-2 focus-within:ring-primary">
              <input
                // text + inputMode="decimal": iPhone shows digits WITH a comma
                // (type="number" gives a keypad without one)
                type="text"
                inputMode="decimal"
                placeholder={formatAmountInput(0.5, locale)}
                value={depositValue}
                onChange={(e) => setDepositValue(sanitizeAmountInput(e.target.value))}
                className="h-full w-full flex-1 border-none bg-transparent px-3 py-0 text-center text-base text-foreground outline-none shadow-none focus:ring-0"
              />

              <div className="h-full px-4 border-l border-input flex items-center justify-center text-sm font-medium text-foreground/60 bg-foreground/5">
                {currency}
              </div>
            </div>

            {/* SKLEP */}
            <DepositShopSelect
              value={depositShop}
              onChange={setDepositShop}
              shops={shops}
              isLoading={isLoadingShops}
            />
          </div>
          <Button
            variant="raised"
            className="w-full h-11"
            disabled={!canSubmit}
            onClick={handleAdd}
          >
            {isCreating ? (
              t("deposit.addOverlay.adding")
            ) : (
              <>
                {t("deposit.addOverlay.submit")}
                <TicketSlashIcon size={18} className="ml-1" />
              </>
            )}
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
