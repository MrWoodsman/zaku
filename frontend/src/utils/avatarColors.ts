// A soft tint of the person's color behind a stronger version of it. Both are mixed in CSS, so they
// follow light / dark by themselves: the text blends with --foreground (dark in light mode, light in
// dark mode), the background is a wash of the color. Tweak the two percentages to taste.
//
// `base` is what the wash is mixed into: "transparent" (default) lets what's behind show through;
// pass a solid color (e.g. "var(--secondary)") when avatars overlap, so they don't look doubled.
export function avatarColors(color: string, base = "transparent") {
  return {
    backgroundColor: `color-mix(in oklab, ${color} 22%, ${base})`,
    color: `color-mix(in oklab, ${color} 75%, var(--foreground))`,
  };
}
