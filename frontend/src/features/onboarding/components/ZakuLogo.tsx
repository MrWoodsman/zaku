import { cn } from "@/shared/lib/utils";

// The bag from the app icon without its white tile, for showing right on the screen background.
// The icon files keep the tile - that's how it should look on a home screen.
export function ZakuLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="90 30 332 436"
      aria-hidden="true"
      className={cn("drop-shadow-[0_6px_10px_rgb(120_80_40/0.3)] dark:drop-shadow-none", className)}
    >
      <defs>
        <linearGradient id="zaku-bag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f8f0e6" />
          <stop offset="1" stopColor="#e6d3bd" />
        </linearGradient>
        <linearGradient id="zaku-letter" gradientUnits="userSpaceOnUse" x1="256" y1="245" x2="256" y2="395">
          <stop offset="0" stopColor="#f47b33" />
          <stop offset="1" stopColor="#d63a30" />
        </linearGradient>
      </defs>

      {/* Back handle, behind the fruit */}
      <path d="M222 190V100C222 62 242 44 275 44s53 18 53 56v90" fill="none" stroke="#c9b59c" strokeWidth="18" />

      {/* Leaf and fruit */}
      <path d="M122 92c28-12 60 0 66 28-30 10-58 0-66-28Z" fill="#d94432" />
      <circle cx="195" cy="166" r="56" fill="#ee5535" />
      <circle cx="240" cy="160" r="52" fill="#d8362f" />
      <circle cx="316" cy="166" r="56" fill="#f8961f" />

      {/* Bag */}
      <path d="M108 182h296l10 250c1 15-9 25-24 25H122c-15 0-25-10-24-25Z" fill="url(#zaku-bag)" stroke="#d5bc9c" strokeWidth="3" />

      {/* Front handle */}
      <path d="M180 232V128c0-42 23-66 58-66s58 24 58 66v104" fill="none" stroke="#e3cfb5" strokeWidth="20" />

      {/* Z */}
      <path
        d="M205 282c6-30 32-36 56-27s40 10 50-4L210 372c18-18 36-12 56-4s44 10 52-22"
        fill="none"
        stroke="url(#zaku-letter)"
        strokeWidth="28"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
