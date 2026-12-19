import * as React from "react";
import { Drawer as DrawerPrimitive } from "vaul";

import { cn } from "@/shared/lib/utils";

// Browsers that honour `interactive-widget=resizes-content` (index.html) shrink the whole layout
// above the keyboard, so a drawer needs no help there. iOS has no way to ask for that support;
// corner-shape shipped in the same Safari (27.3), as in index.css.
const LAYOUT_FOLLOWS_KEYBOARD =
  typeof CSS !== "undefined" && CSS.supports("corner-shape", "squircle");

// Elsewhere the on-screen keyboard shrinks only the visual viewport: vh / dvh stay as tall as
// before, so a drawer lifted above the keyboard would stick out over the top of the screen. We follow
// visualViewport ourselves (vaul's own input repositioning goes stale when the keyboard
// flickers) and report:
//   inset         - how much of the bottom of the layout viewport the keyboard covers
//   visibleHeight - the room left above the keyboard, or null while it is closed
// Only an open drawer listens (a list renders one closed drawer per row).
function useKeyboard(enabled: boolean) {
  const [keyboard, setKeyboard] = React.useState<{ inset: number; visibleHeight: number | null }>({
    inset: 0,
    visibleHeight: null,
  });

  React.useEffect(() => {
    const vv = window.visualViewport;
    if (!vv || !enabled) return;

    // The tallest the viewport has been at this width: some browsers shrink innerHeight
    // together with the keyboard, then the inset alone stays 0
    let width = vv.width;
    let tallest = Math.max(window.innerHeight, vv.height);

    const update = () => {
      if (vv.scale > 1) return;
      if (vv.width !== width) {
        // rotated: start measuring again
        width = vv.width;
        tallest = vv.height;
      }
      tallest = Math.max(tallest, vv.height);

      const inset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      const isOpen = inset > 0 || tallest - vv.height > 150;
      const visibleHeight = isOpen ? Math.round(vv.height) : null;

      setKeyboard((previous) =>
        previous.inset === inset && previous.visibleHeight === visibleHeight
          ? previous
          : { inset, visibleHeight },
      );
    };

    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    window.addEventListener("focusin", update);
    window.addEventListener("focusout", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      window.removeEventListener("focusin", update);
      window.removeEventListener("focusout", update);
    };
  }, [enabled]);

  return keyboard;
}

// With the keyboard up iOS lets a swipe pan the whole page, drawer included, on top of the
// drawer's own scrolling. So a vertical swipe is only let through when something under the
// finger can still scroll that way.
function usePageScrollLock(locked: boolean) {
  React.useEffect(() => {
    if (!locked) return;
    let startX = 0;
    let startY = 0;

    const onStart = (event: TouchEvent) => {
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    };

    const onMove = (event: TouchEvent) => {
      if (event.touches.length > 1 || !event.cancelable) return;
      const dx = event.touches[0].clientX - startX;
      const dy = event.touches[0].clientY - startY;
      if (Math.abs(dx) > Math.abs(dy)) return; // sideways rows keep working

      let element = event.target instanceof Element ? event.target : null;
      while (element && element !== document.body) {
        const { overflowY } = getComputedStyle(element);
        const scrolls =
          (overflowY === "auto" || overflowY === "scroll" || element.tagName === "TEXTAREA") &&
          element.scrollHeight > element.clientHeight + 1;
        if (scrolls) {
          const atTop = element.scrollTop <= 0;
          const atBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 1;
          if (!(dy > 0 && atTop) && !(dy < 0 && atBottom)) return;
        }
        element = element.parentElement;
      }
      event.preventDefault();
    };

    document.addEventListener("touchstart", onStart, { passive: true });
    document.addEventListener("touchmove", onMove, { passive: false });
    return () => {
      document.removeEventListener("touchstart", onStart);
      document.removeEventListener("touchmove", onMove);
    };
  }, [locked]);
}

// On focusing a field iOS first pushes the page to bring it into view, then corrects itself once
// the layout has shrunk - that's the jump. A field that is (for one frame) far above the screen
// when focused gets no push.
const TEXT_FIELD =
  'textarea, input:not([type="checkbox"], [type="radio"], [type="file"], [type="button"], [type="submit"], [type="range"], [type="date"], [type="time"])';

function useFocusWithoutJump(content: HTMLElement | null, enabled: boolean) {
  React.useEffect(() => {
    if (!content || !enabled) return;
    let startX = 0;
    let startY = 0;

    const onStart = (event: TouchEvent) => {
      startX = event.touches[0].clientX;
      startY = event.touches[0].clientY;
    };

    const onEnd = (event: TouchEvent) => {
      const field = event.target;
      if (!(field instanceof HTMLElement) || !field.matches(TEXT_FIELD)) return;
      if (field === document.activeElement || !event.cancelable) return;
      const { clientX, clientY } = event.changedTouches[0];
      // a swipe that started on the field, not a tap
      if (Math.hypot(clientX - startX, clientY - startY) > 10) return;

      event.preventDefault();
      field.style.transform = "translateY(-2000px)";
      field.focus();
      requestAnimationFrame(() => {
        field.style.transform = "";
      });
    };

    content.addEventListener("touchstart", onStart, { passive: true });
    content.addEventListener("touchend", onEnd, { passive: false });
    return () => {
      content.removeEventListener("touchstart", onStart);
      content.removeEventListener("touchend", onEnd);
    };
  }, [content, enabled]);
}

function Drawer({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root data-slot="drawer" repositionInputs={false} {...props} />;
}

function DrawerTrigger({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerPortal({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />;
}

function DrawerClose({ ...props }: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn(
        // reaches below the screen, so the dimming stays put while the keyboard resizes the layout
        "fixed inset-0 -bottom-[50lvh] z-50 bg-black/40 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className,
      )}
      {...props}
    />
  );
}

function DrawerContent({
  className,
  children,
  style,
  onPointerDownOutside,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  // set only while the drawer is open - the content is not in the page otherwise
  const [content, setContent] = React.useState<HTMLDivElement | null>(null);
  const { inset, visibleHeight } = useKeyboard(content !== null && !LAYOUT_FOLLOWS_KEYBOARD);
  useFocusWithoutJump(content, LAYOUT_FOLLOWS_KEYBOARD);
  const keyboardOpen = content !== null && visibleHeight !== null;
  usePageScrollLock(keyboardOpen);

  // The drawer just got shorter: keep the field being typed in on screen
  React.useEffect(() => {
    if (!keyboardOpen) return;
    const frame = requestAnimationFrame(() => {
      const field = document.activeElement;
      if (field?.closest('[data-slot="drawer-body"]')) field.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [keyboardOpen, visibleHeight]);

  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        ref={setContent}
        data-slot="drawer-content"
        className={cn(
          "group/drawer-content fixed z-50 flex h-auto flex-col bg-popover text-sm text-popover-foreground data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:max-h-[calc(100dvh-env(safe-area-inset-top,0px)-3rem)] data-[vaul-drawer-direction=bottom]:rounded-t-xl data-[vaul-drawer-direction=bottom]:border-t data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:rounded-r-xl data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:rounded-l-xl data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-xl data-[vaul-drawer-direction=top]:border-b data-[vaul-drawer-direction=left]:sm:max-w-sm data-[vaul-drawer-direction=right]:sm:max-w-sm",
          className,
        )}
        style={
          keyboardOpen
            ? {
                bottom: inset,
                // never taller than what is left above the keyboard
                maxHeight: `calc(${visibleHeight}px - env(safe-area-inset-top, 0px) - 8px)`,
                ...style,
              }
            : style
        }
        // touching a toast is not "outside": it must not close the drawer
        onPointerDownOutside={(event) => {
          onPointerDownOutside?.(event);
          const target = event.target;
          if (target instanceof Element && target.closest("[data-sonner-toast]")) {
            event.preventDefault();
          }
        }}
        {...props}
      >
        <div className="mx-auto mt-4 hidden h-1 w-25 shrink-0 rounded-full bg-muted group-data-[vaul-drawer-direction=bottom]/drawer-content:block" />
        {/* What doesn't fit scrolls here, under the handle (-mx / -mb leave room for focus
            rings and button shadows). While typing, swiping the body only scrolls: the drawer
            can't be dragged away together with what was typed - the handle still closes it. */}
        <div
          data-slot="drawer-body"
          data-vaul-no-drag={keyboardOpen ? "" : undefined}
          className="-mx-1 -mb-1 flex min-h-0 flex-col overflow-y-auto overscroll-contain px-1 pb-1"
        >
          {children}
        </div>
      </DrawerPrimitive.Content>
    </DrawerPortal>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex flex-col gap-0.5 p-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:gap-0.5 md:text-left",
        className,
      )}
      {...props}
    />
  );
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  );
}

function DrawerTitle({ className, ...props }: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("font-heading text-base font-medium text-foreground", className)}
      {...props}
    />
  );
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};
