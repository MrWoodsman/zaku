import { ChevronUpIcon, Loader2Icon } from "lucide-react";
import { useLanguage } from "@/shared/providers/LanguageProvider";

interface LoadEarlierButtonProps {
  loading: boolean;
  onClick: () => void;
}

// Quiet text link above the list that pulls in the earlier (done) days
export function LoadEarlierButton({ loading, onClick }: LoadEarlierButtonProps) {
  const { t } = useLanguage();

  return (
    <button
      type="button"
      disabled={loading}
      onClick={onClick}
      className="mx-auto flex min-h-11 items-center gap-1.5 px-3 text-sm font-medium text-muted-foreground transition-opacity duration-160 ease-snappy active:opacity-60 disabled:opacity-60 motion-reduce:transition-none"
    >
      {loading ? (
        <Loader2Icon className="size-4 animate-spin motion-reduce:animate-none" />
      ) : (
        <ChevronUpIcon className="size-4" />
      )}
      {t("tasks.loadEarlier")}
    </button>
  );
}
