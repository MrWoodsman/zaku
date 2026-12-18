import { useState } from "react";
import { ChevronRight, UserRound } from "lucide-react";
import { Skeleton } from "@/shared/ui/skeleton";
import { MemberAvatar } from "@/features/members/components/MemberAvatar";
import { WhoAreYouOverlay } from "@/features/members/overlays/WhoAreYouOverlay";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { useMe, useMembersQuery } from "@/features/members/hooks/useMembers";

// Top of Settings: who this phone is in the group. Tapping it picks someone else, adds
// yourself or says "not anyone". Without a pick yet it asks the question instead.
export function MeCard({ groupId }: { groupId: string }) {
  const { t } = useLanguage();
  const { isLoading } = useMembersQuery();
  const me = useMe();
  const [open, setOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
        <Skeleton className="size-11 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-40" />
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-xl border border-border bg-card p-4 text-left transition-transform duration-160 ease-snappy active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        {me ? (
          <MemberAvatar name={me.name} color={me.color} className="size-11 text-lg" />
        ) : (
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-highlight/10 text-highlight">
            <UserRound className="size-5" />
          </span>
        )}

        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-semibold">
            {me ? me.name : t("settings.members.whoAreYou")}
          </span>
          <span className="block text-xs leading-snug text-muted-foreground">
            {me ? t("settings.me.inGroup", { group: groupId }) : t("settings.me.pickHint")}
          </span>
        </span>

        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
      </button>

      <WhoAreYouOverlay open={open} onOpenChange={setOpen} footer="unlink" />
    </>
  );
}
