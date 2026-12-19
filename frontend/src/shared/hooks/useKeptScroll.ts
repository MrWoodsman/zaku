import { useLayoutEffect, useRef, type UIEvent } from "react";

// Lives as long as the app is open: a fresh start begins at the top again
const positions = new Map<string, number>();

// Keeps the scroll position of a screen's own scrolling element while you're away from it, like
// a tab in iOS apps. A screen is mounted anew on the way back, so without this it starts at the
// top. Put both on the element that scrolls: <div ref={ref} onScroll={onScroll}>.
export function useKeptScroll(key: string) {
  const ref = useRef<HTMLDivElement>(null);

  // Before the first paint, so the top of the screen never flashes
  useLayoutEffect(() => {
    if (ref.current) ref.current.scrollTop = positions.get(key) ?? 0;
  }, [key]);

  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    positions.set(key, event.currentTarget.scrollTop);
  };

  return { ref, onScroll };
}
