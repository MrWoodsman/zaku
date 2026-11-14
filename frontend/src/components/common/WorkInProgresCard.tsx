import { Hammer } from "lucide-react";
import { useLanguage } from "@/components/core/LanguageProvider";

export const WorkInProgresCard = () => {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col w-full h-full items-center justify-center">
      <Hammer className="size-16" />
      <h2 className="text-lg font-semibold">{t("app.underConstruction")}</h2>
    </div>
  );
};
