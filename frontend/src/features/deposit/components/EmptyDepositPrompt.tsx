import { TicketSlash } from "lucide-react";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/shared/ui/empty";

export function EmptyDepositPrompt() {
  const { t } = useLanguage();

  return (
    <div className="h-full w-full px-4 pb-4">
        <Empty className="h-full rounded-xl bg-card">
          <EmptyHeader>
            <EmptyMedia className="size-14 rounded-full bg-secondary text-muted-foreground">
              <TicketSlash className="size-6" />
            </EmptyMedia>
            <EmptyTitle>{t("deposit.empty.title")}</EmptyTitle>
            <EmptyDescription>{t("deposit.empty.description")}</EmptyDescription>
          </EmptyHeader>
        </Empty>
    </div>
  );
}
