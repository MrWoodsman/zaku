import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { EllipsisIcon, GripVerticalIcon, PencilIcon, CheckIcon } from "lucide-react";
import { Reorder, useDragControls } from "framer-motion";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { MAX_PINNED_TABS, type NavTab } from "@/config/navTabs";
import { useNavTabs } from "@/hooks/useNavTabs";
import { useLanguage } from "@/components/core/LanguageProvider";

const itemClassName =
  "w-full flex flex-col items-center -space-y-1.5 transition-transform duration-160 ease-snappy active:scale-95 motion-reduce:active:scale-100";

// Icon + label, orange when active - shared by the links and the "More" button
function NavItemContent({
  label,
  isActive,
  children,
}: {
  label: string;
  isActive: boolean;
  children: React.ReactNode;
}) {
  return (
    <>
      <div className={`[&>svg]:size-6 ${isActive ? "text-highlight" : "text-neutral-400"}`}>
        {children}
      </div>
      <span className={`text-[10px] ${isActive ? "text-highlight font-medium" : "text-neutral-400"}`}>
        {label}
      </span>
    </>
  );
}

// One pinned tab in the customizer. The grip starts the drag (so the list can still scroll and
// the drawer can still be swiped away from anywhere else); arrow keys on the grip reorder too.
function PinnedRow({
  tab,
  label,
  dragLabel,
  isLocked,
  onToggle,
  onMove,
}: {
  tab: NavTab;
  label: string;
  dragLabel: string;
  isLocked: boolean;
  onToggle: () => void;
  onMove: (direction: -1 | 1) => void;
}) {
  const controls = useDragControls();

  return (
    <Reorder.Item
      as="div"
      value={tab.id}
      dragListener={false}
      dragControls={controls}
      whileDrag={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 500, damping: 40 }}
      data-vaul-no-drag
      className="relative flex h-14 items-center gap-1 rounded-xl bg-card pr-3"
    >
      <button
        type="button"
        aria-label={dragLabel}
        onPointerDown={(event) => {
          event.preventDefault();
          controls.start(event);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            onMove(event.key === "ArrowUp" ? -1 : 1);
          }
        }}
        className="flex size-11 shrink-0 cursor-grab touch-none items-center justify-center text-muted-foreground active:cursor-grabbing"
      >
        <GripVerticalIcon className="size-5" />
      </button>
      <tab.icon className="size-5 shrink-0 text-muted-foreground" />
      <span className="ml-2 flex-1 truncate text-sm font-medium">{label}</span>
      <Switch checked disabled={isLocked} aria-label={label} onCheckedChange={onToggle} />
    </Reorder.Item>
  );
}

export function BottomNav() {
  const path = useLocation().pathname;
  const { t } = useLanguage();
  const { pinnedTabs, moreTabs, toggle, move, reorder, canPinMore } = useNavTabs();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // "More" lights up when you're on a screen that lives inside it
  const isMoreActive = moreTabs.some((tab) => tab.isActive(path));

  const handleOpenChange = (open: boolean) => {
    setIsMoreOpen(open);
    if (!open) setIsEditing(false);
  };

  // A tab that is not on the bar: plain row, the switch pins it (to the end of the bar)
  const renderMoreRow = (tab: NavTab) => (
    <div
      key={tab.id}
      className={`flex h-14 items-center gap-3 rounded-xl bg-card px-3 ${
        canPinMore ? "" : "opacity-50"
      }`}
    >
      <tab.icon className="size-5 shrink-0 text-muted-foreground" />
      <span className="flex-1 truncate text-sm font-medium">{t(tab.labelKey)}</span>
      <Switch
        checked={false}
        disabled={!canPinMore}
        aria-label={t(tab.labelKey)}
        onCheckedChange={() => toggle(tab.id)}
      />
    </div>
  );

  return (
    <nav className="border-t border-border/60 bg-background pt-3 pb-[max(8px,var(--safe-bottom))] px-4">
      <div className="flex justify-around items-center">
        {pinnedTabs.map((tab) => (
          <Link key={tab.id} to={tab.to} className={itemClassName}>
            <NavItemContent label={t(tab.labelKey)} isActive={tab.isActive(path)}>
              <tab.icon />
            </NavItemContent>
          </Link>
        ))}

        <Drawer open={isMoreOpen} onOpenChange={handleOpenChange}>
          <DrawerTrigger asChild>
            <button type="button" className={itemClassName}>
              <NavItemContent label={t("nav.more")} isActive={isMoreActive}>
                <EllipsisIcon />
              </NavItemContent>
            </button>
          </DrawerTrigger>

          <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
            <DrawerHeader className="px-0 text-left">
              <DrawerTitle>{isEditing ? t("nav.customizeTitle") : t("nav.more")}</DrawerTitle>
              <DrawerDescription>
                {isEditing
                  ? t("nav.customizeDescription", { max: MAX_PINNED_TABS })
                  : t("nav.moreDescription")}
              </DrawerDescription>
            </DrawerHeader>

            {isEditing ? (
              <div className="flex max-h-[55vh] flex-col gap-2 overflow-y-auto py-2">
                <p className="px-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t("nav.onBar")}
                </p>
                <Reorder.Group
                  as="div"
                  axis="y"
                  values={pinnedTabs.map((tab) => tab.id)}
                  onReorder={reorder}
                  className="flex flex-col gap-2"
                >
                  {pinnedTabs.map((tab) => (
                    <PinnedRow
                      key={tab.id}
                      tab={tab}
                      label={t(tab.labelKey)}
                      dragLabel={t("nav.dragHandle", { label: t(tab.labelKey) })}
                      // A lone tab can't be taken off the bar
                      isLocked={pinnedTabs.length === 1}
                      onToggle={() => toggle(tab.id)}
                      onMove={(direction) => move(tab.id, direction)}
                    />
                  ))}
                </Reorder.Group>

                {moreTabs.length > 0 && (
                  <>
                    <p className="mt-2 px-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {t("nav.inMore")}
                    </p>
                    {moreTabs.map(renderMoreRow)}
                  </>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 py-2">
                {moreTabs.map((tab) => (
                  <Link
                    key={tab.id}
                    to={tab.to}
                    onClick={() => handleOpenChange(false)}
                    className={`flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl py-4 transition-transform duration-160 ease-snappy active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100 ${
                      tab.isActive(path) ? "bg-highlight/15 text-highlight" : "bg-card"
                    }`}
                  >
                    <tab.icon className="size-6" />
                    <span className="text-xs font-medium">{t(tab.labelKey)}</span>
                  </Link>
                ))}
                {moreTabs.length === 0 && (
                  <p className="col-span-3 py-4 text-center text-sm text-muted-foreground">
                    {t("nav.allOnBar")}
                  </p>
                )}
              </div>
            )}

            <Button
              variant="surface"
              className="mt-2 h-11 w-full"
              onClick={() => setIsEditing((editing) => !editing)}
            >
              {isEditing ? (
                <>
                  <CheckIcon /> {t("common.done")}
                </>
              ) : (
                <>
                  <PencilIcon /> {t("nav.customize")}
                </>
              )}
            </Button>
          </DrawerContent>
        </Drawer>
      </div>
    </nav>
  );
}
