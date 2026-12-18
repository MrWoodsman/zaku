// A card for a section with nothing in it yet: what's missing on the left, what to do about it
// on the right (the only orange in it). The whole card is the button.
export function EmptyInvite({
  label,
  action,
  onClick,
}: {
  label: string;
  action: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 w-full items-center gap-3 rounded-xl bg-card px-4 py-3 text-left transition-colors active:bg-muted motion-reduce:transition-none"
    >
      <span className="min-w-0 flex-1 text-sm text-muted-foreground">{label}</span>
      <span className="shrink-0 text-sm font-medium text-highlight">{action}</span>
    </button>
  );
}
