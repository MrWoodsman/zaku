import { useState } from "react";
import { WhoAreYouOverlay } from "@/features/members/overlays/WhoAreYouOverlay";
import { useMembersQuery } from "@/features/members/hooks/useMembers";

const dismissedKey = (groupId: string) => `who-are-you-dismissed:${groupId}`;

// Asks "who are you?" once per group, after joining - until this device picks someone or
// skips. Skipping is remembered; the card at the top of Settings can still ask later.
// `blocked` holds it back while another sheet (e.g. "what's new") is on screen.
export function WhoAreYouPrompt({ groupId, blocked }: { groupId: string; blocked: boolean }) {
  const { data: members, isSuccess } = useMembersQuery();
  const [dismissed, setDismissed] = useState(() => !!localStorage.getItem(dismissedKey(groupId)));

  const hasMe = members?.some((member) => member.isMe) ?? false;
  const open = isSuccess && !hasMe && !dismissed && !blocked;

  const dismiss = () => {
    localStorage.setItem(dismissedKey(groupId), "true");
    setDismissed(true);
  };

  return (
    <WhoAreYouOverlay
      open={open}
      // Swiping it away counts as "skip" - it shouldn't come back on every start
      onOpenChange={(next) => {
        if (!next && !hasMe) dismiss();
      }}
      footer="skip"
      onSkip={dismiss}
    />
  );
}
