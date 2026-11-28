import type { LucideIcon } from "lucide-react";

// `icon` marks who a section is for at a glance: a phone for "only this device", people for
// "the whole group".
export function SettingsSection({
  title,
  description,
  icon: Icon,
  children,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="flex items-center gap-1.5 px-1 pb-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
        {Icon && <Icon className="size-3.5" aria-hidden="true" />}
        {title}
      </h2>
      {description && <p className="px-1 pb-2 text-xs text-muted-foreground/70">{description}</p>}
      <div className="divide-y divide-border">{children}</div>
    </div>
  );
}
