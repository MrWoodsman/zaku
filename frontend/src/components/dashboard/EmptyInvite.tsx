// A dashed, tappable row for a section with nothing in it yet: it says what's missing and
// takes you to where you'd add it
export function EmptyInvite({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 w-full items-center justify-center rounded-xl border border-dashed border-border px-3 text-sm text-muted-foreground transition-colors active:bg-muted motion-reduce:transition-none"
    >
      {label}
    </button>
  );
}
