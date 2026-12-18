import { useState } from "react";
import type { MealSlot, PlannerPerson } from "@shared/types";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/shared/ui/drawer";
import { SlotToggles } from "@/features/planner/components/SlotToggles";
import { useUpdatePlannerPersonMutation } from "@/features/planner/hooks/usePlanner";
import { useLanguage } from "@/shared/providers/LanguageProvider";


interface PlannerSlotsOverlayProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  person: PlannerPerson | null;
}

// Quick switch for the meals of the day this person sees - saved on every tap
export function PlannerSlotsOverlay({ open, onOpenChange, person }: PlannerSlotsOverlayProps) {
  const { t } = useLanguage();

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="bg-background border-border px-4 pb-[max(24px,var(--safe-bottom))]">
        <DrawerHeader className="px-0 text-left">
          <DrawerTitle>{t("planner.slotsOverlay.title")}</DrawerTitle>
          <DrawerDescription>
            {person
              ? t("planner.slotsOverlay.forPerson", { name: person.name })
              : t("planner.slotsOverlay.pickPerson")}
          </DrawerDescription>
        </DrawerHeader>

        {/* Remounted per person, so the toggles start from that person's saved meals */}
        {open && person && <SlotsEditor key={person.id} person={person} />}
      </DrawerContent>
    </Drawer>
  );
}

function SlotsEditor({ person }: { person: PlannerPerson }) {
  const [slots, setSlots] = useState<MealSlot[]>(person.slots);
  const { mutate: updatePerson } = useUpdatePlannerPersonMutation();

  return (
    <div className="py-2">
      <SlotToggles
        value={slots}
        onChange={(next) => {
          setSlots(next);
          updatePerson({ id: person.id, name: person.name, color: person.color, slots: next });
        }}
      />
    </div>
  );
}
