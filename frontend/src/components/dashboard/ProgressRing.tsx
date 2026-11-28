import { CheckIcon } from "lucide-react";

// A list's progress as a ring - the leading 40px element of a row, in the same spot as a dish
// photo in the meals card, so both cards line up. Full = a check mark instead.
export function ProgressRing({ done, total }: { done: number; total: number }) {
  const size = 40;
  const stroke = 3.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = total > 0 ? Math.min(done / total, 1) : 0;

  if (total > 0 && done >= total) {
    return (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-highlight/15 text-highlight">
        <CheckIcon className="size-5" />
      </span>
    );
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0 -rotate-90" aria-hidden="true">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        strokeWidth={stroke}
        className="stroke-secondary"
      />
      {progress > 0 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - progress)}
          className="stroke-highlight"
        />
      )}
    </svg>
  );
}
