import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { useLanguage } from "@/components/core/LanguageProvider";


interface Step {
  id: string;
  title: string;
  description: string;
}

interface RecipeStepsFormProps {
  steps: Step[];
  addStep: () => void;
  updateStep: (id: string, field: string, value: string) => void;
  removeStep: (id: string) => void;
}

export function RecipeStepsForm({ steps, addStep, updateStep, removeStep }: RecipeStepsFormProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col gap-3">
      <h2 className="font-semibold text-lg">{t("recipes.editor.steps.title")}</h2>
      <div className="flex flex-col gap-4">
        {steps.map((step, index) => (
          <div
            key={step.id}
            className="relative flex flex-col gap-2 rounded-xl bg-card p-3"
          >
            <div className="flex items-center justify-between">
              <span className="flex size-7 items-center justify-center rounded-full bg-secondary text-sm font-semibold tabular-nums">
                {t("recipes.editor.steps.step", { number: index + 1 })}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeStep(step.id)}
                disabled={steps.length === 1}
                className="h-8 w-8 disabled:opacity-30 bg-destructive/15 text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 size={16} />
              </Button>
            </div>
            <input
              type="text"
              placeholder={t("recipes.editor.steps.titlePlaceholder")}
              value={step.title}
              onChange={(e) => updateStep(step.id, "title", e.target.value)}
              className="w-full bg-secondary rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 font-medium"
            />
            <textarea
              placeholder={t("recipes.editor.steps.descriptionPlaceholder")}
              value={step.description}
              onChange={(e) => updateStep(step.id, "description", e.target.value)}
              rows={5}
              className="w-full bg-secondary rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none"
            />
          </div>
        ))}
      </div>
      <Button
        variant="outline"
        className="mt-1 h-11 w-full gap-2 border-0 bg-card"
        onClick={addStep}
      >
        <Plus size={16} /> {t("recipes.editor.steps.addAnother")}
      </Button>
    </div>
  );
}
