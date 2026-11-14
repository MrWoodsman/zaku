import { Wand2 } from "lucide-react";
import { useLanguage } from "@/components/core/LanguageProvider";

export function AutoListScreen() {
  const { t } = useLanguage();

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 text-center pt-[max(16px,var(--safe-top))] bg-background">
      <div className="relative mb-6">
        <div className="absolute inset-0 bg-highlight/20 blur-xl rounded-full" />
        <div className="relative p-5 bg-highlight/10 rounded-full border border-highlight/20">
          <Wand2 className="size-12 text-highlight" />
        </div>
      </div>

      <h1 className="text-2xl font-bold tracking-tight text-foreground mb-3">{t("shopping.auto.title")}</h1>

      <p className="text-sm text-muted-foreground max-w-70 leading-relaxed">
        {t("shopping.auto.description")}
      </p>

      <div className="mt-8 px-4 py-1.5 bg-secondary/50 text-secondary-foreground text-xs font-semibold rounded-full uppercase tracking-widest border border-border">
        {t("shopping.auto.soon")}
      </div>
    </div>
  );
}
