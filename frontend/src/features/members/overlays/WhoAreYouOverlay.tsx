import { useState } from "react";
import { CheckIcon, UserPlusIcon } from "lucide-react";
import type { Member } from "@shared/types";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/ui/drawer";
import { Button } from "@/shared/ui/button";
import { PersonForm } from "@/features/planner/overlays/PlannerPersonOverlay";
import { MemberAvatar } from "@/features/members/components/MemberAvatar";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { useMembersQuery, useSetMeMutation } from "@/features/members/hooks/useMembers";
import { showSuccessToast } from "@/shared/utils/toastHandler";

interface WhoAreYouOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Shown under the list: "Skip" right after joining, "Not anyone" when switching in Settings
  footer?: "skip" | "unlink";
  onSkip?: () => void;
}

// "Who are you?" - pick yourself from the group's members or add yourself. Opens on its own
// after joining a group (see WhoAreYouPrompt) and from the card at the top of Settings.
export function WhoAreYouOverlay({ open, onOpenChange, footer, onSkip }: WhoAreYouOverlayProps) {
  const { t } = useLanguage();
  const { data: members = [] } = useMembersQuery();
  const { mutate: setMe } = useSetMeMutation();
  const [adding, setAdding] = useState(false);

  // With nobody in the group yet there's nothing to pick, so go straight to the form
  const showForm = adding || members.length === 0;

  const close = () => {
    onOpenChange(false);
    setAdding(false);
  };

  const pick = (member: Pick<Member, "id" | "name">) => {
    setMe(member.id, {
      onSuccess: () => showSuccessToast(t("settings.members.youAre", { name: member.name })),
    });
    close();
  };

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (!next) setAdding(false);
        onOpenChange(next);
      }}
    >
      <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
        {showForm ? (
          <PersonForm
            editing={null}
            canGoBack={members.length > 0}
            onBack={() => setAdding(false)}
            onSaved={pick}
            onDeleted={close}
            title={t("settings.members.whoAreYou")}
            description={t("settings.members.newMeDescription")}
            showSlots={false}
          />
        ) : (
          <>
            <DrawerHeader className="px-0 text-left">
              <DrawerTitle>{t("settings.members.whoAreYou")}</DrawerTitle>
              <DrawerDescription>{t("settings.members.whoAreYouDescription")}</DrawerDescription>
            </DrawerHeader>

            <div className="flex flex-col gap-2 py-2">
              {members.map((member) => (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => pick(member)}
                  className="flex min-h-14 items-center gap-3 rounded-xl bg-card px-3 py-2 text-left transition-colors active:bg-muted motion-reduce:transition-none"
                >
                  <MemberAvatar name={member.name} color={member.color} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{member.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      <DeviceLabel member={member} />
                    </span>
                  </span>
                  {member.isMe && <CheckIcon className="size-4 text-highlight" />}
                </button>
              ))}

              <Button
                variant="surface"
                className="mt-1 h-11 w-full"
                onClick={() => setAdding(true)}
              >
                <UserPlusIcon /> {t("settings.members.addMe")}
              </Button>

              {footer === "skip" && (
                <Button
                  variant="ghost"
                  className="h-11 w-full text-muted-foreground"
                  onClick={() => {
                    onSkip?.();
                    close();
                  }}
                >
                  {t("settings.members.skip")}
                </Button>
              )}
              {footer === "unlink" && members.some((member) => member.isMe) && (
                <Button
                  variant="ghost"
                  className="h-11 w-full text-muted-foreground"
                  onClick={() => {
                    setMe(null);
                    close();
                  }}
                >
                  {t("settings.members.notMe")}
                </Button>
              )}
            </div>
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
}

// "This phone" / "2 phones" / "No phone" - helps tell kids and guests from people with the app
export function DeviceLabel({ member }: { member: Member }) {
  const { t } = useLanguage();
  if (member.isMe) return <>{t("settings.members.thisPhone")}</>;
  if (member.deviceCount === 0) return <>{t("settings.members.noPhone")}</>;
  return <>{t("settings.members.phones", { count: member.deviceCount })}</>;
}
