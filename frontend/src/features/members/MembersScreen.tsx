import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, UserPlusIcon } from "lucide-react";
import type { Member } from "@shared/types";
import { Drawer, DrawerContent } from "@/shared/ui/drawer";
import { Button } from "@/shared/ui/button";
import { ScreenSkeleton } from "@/shared/components/ScreenSkeleton";
import { NotFound } from "@/shared/components/NotFound";
import { MemberAvatar } from "@/features/members/components/MemberAvatar";
import { DeviceLabel } from "@/features/members/overlays/WhoAreYouOverlay";
import { PersonForm } from "@/features/planner/overlays/PlannerPersonOverlay";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { useMembersQuery } from "@/features/members/hooks/useMembers";
import { ROUTES } from "@/config/routes";

// null = closed, "new" = adding, Member = editing that one
type Editing = null | "new" | Member;

// Everyone in the group - people with the app and without it (kids, guests). The same people
// the planner shows, so a change here is a change there.
export function MembersScreen() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { data: members, isLoading, error } = useMembersQuery();
  const [editing, setEditing] = useState<Editing>(null);

  if (isLoading) return <ScreenSkeleton />;
  if (error || !members) {
    return (
      <NotFound
        title={t("settings.members.loadFailedTitle")}
        description={t("settings.members.loadFailedDescription")}
      />
    );
  }

  const close = () => setEditing(null);

  return (
    <div className="p-4 space-y-4 pt-[max(16px,var(--safe-top))]">
      <button
        type="button"
        onClick={() => navigate(ROUTES.SETTINGS)}
        className="-ml-2 flex h-11 items-center gap-1 rounded-lg px-2 text-sm text-muted-foreground transition-colors active:bg-muted motion-reduce:transition-none"
      >
        <ChevronLeft className="size-4" /> {t("settings.title")}
      </button>

      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">{t("settings.members.title")}</h1>
        <p className="text-sm text-muted-foreground">{t("settings.members.description")}</p>
      </div>

      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {members.map((member) => (
          <li key={member.id}>
            <button
              type="button"
              onClick={() => setEditing(member)}
              className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left transition-colors active:bg-muted motion-reduce:transition-none"
            >
              <MemberAvatar name={member.name} color={member.color} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {member.name}
                  {member.isMe && (
                    <span className="ml-1.5 text-xs font-normal text-highlight">
                      {t("settings.members.you")}
                    </span>
                  )}
                </span>
                <span className="block text-xs text-muted-foreground">
                  <DeviceLabel member={member} />
                </span>
              </span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
          </li>
        ))}
      </ul>

      <Button variant="surface" className="h-11 w-full" onClick={() => setEditing("new")}>
        <UserPlusIcon /> {t("settings.members.add")}
      </Button>

      <Drawer open={editing !== null} onOpenChange={(open) => !open && close()}>
        <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
          {editing !== null && (
            <PersonForm
              key={editing === "new" ? "new" : editing.id}
              editing={editing === "new" ? null : editing}
              canGoBack={false}
              onBack={close}
              onSaved={close}
              onDeleted={close}
              title={
                editing === "new" ? t("settings.members.newTitle") : t("settings.members.editTitle")
              }
              description={
                editing === "new"
                  ? t("settings.members.newDescription")
                  : t("settings.members.editDescription")
              }
              showSlots={editing !== "new"}
            />
          )}
        </DrawerContent>
      </Drawer>
    </div>
  );
}
