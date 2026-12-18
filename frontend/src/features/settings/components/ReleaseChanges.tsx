import { CheckCircle2 } from "lucide-react";
import type { Change, ChangeType, Release } from "@/config/changelog";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import type { MessageKey } from "@/i18n";
import { cn } from "@/shared/lib/utils";

// In the order the groups are shown
const GROUPS: { type: ChangeType; labelKey: MessageKey }[] = [
  { type: "new", labelKey: "app.version.types.new" },
  { type: "improved", labelKey: "app.version.types.improved" },
  { type: "fix", labelKey: "app.version.types.fix" },
];

function ChangeList({ texts, highlighted }: { texts: string[]; highlighted: boolean }) {
  return (
    <ul className="flex flex-col gap-2">
      {texts.map((text, index) => (
        <li
          key={index}
          className={cn(
            "flex items-start text-sm leading-relaxed",
            highlighted ? "text-foreground/85" : "text-foreground/70",
          )}
        >
          <CheckCircle2
            className={cn(
              "mt-0.5 mr-2 size-4 shrink-0",
              highlighted ? "text-highlight" : "text-muted-foreground",
            )}
          />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

// What changed in one release: grouped by type, in the app's language. `highlighted` is for the
// newest release, older ones are toned down.
export function ReleaseChanges({
  changes,
  highlighted = false,
}: {
  changes: Release["changes"];
  highlighted?: boolean;
}) {
  const { t, language } = useLanguage();

  const plain = changes.filter((change): change is string => typeof change === "string");
  if (plain.length > 0) return <ChangeList texts={plain} highlighted={highlighted} />;

  const typed = changes as Change[];

  return (
    <div className="flex flex-col gap-3">
      {GROUPS.map(({ type, labelKey }) => {
        const texts = typed.filter((change) => change.type === type).map((c) => c[language]);
        if (texts.length === 0) return null;

        return (
          <div key={type} className="flex flex-col gap-1.5">
            <span className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              {t(labelKey)}
            </span>
            <ChangeList texts={texts} highlighted={highlighted} />
          </div>
        );
      })}
    </div>
  );
}
