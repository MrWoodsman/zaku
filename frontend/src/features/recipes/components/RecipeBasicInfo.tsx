import { useRef } from "react";
import { Camera, Clock, UtensilsCrossedIcon } from "lucide-react";
import { useLanguage } from "@/shared/providers/LanguageProvider";


interface RecipeBasicInfoProps {
  name: string;
  setName: (val: string) => void;
  description: string;
  setDescription: (val: string) => void;
  timeToMake: string;
  setTimeToMake: (val: string) => void;
  imagePreview: string | null;
  setImagePreview: (url: string | null) => void;
  setImageFile: (file: File | null) => void;
  servings: string;
  setServings: (val: string) => void;
}

export function RecipeBasicInfo({
  name,
  setName,
  description,
  setDescription,
  timeToMake,
  setTimeToMake,
  imagePreview,
  setImagePreview,
  setImageFile,
  servings,
  setServings,
}: RecipeBasicInfoProps) {
  const { t } = useLanguage();
  // Referencja do ukrytego inputa
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Funkcja wywoływana po wybraniu pliku z galerii/dysku
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file); // Zapisujemy fizyczny plik do wysyłki (FormData)
      setImagePreview(URL.createObjectURL(file)); // Tworzymy tymczasowy URL do wyświetlenia podglądu
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Zdjęcie (teraz klikalne, wywołuje input) */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="relative flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl bg-card transition-transform duration-160 ease-snappy active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        {/* Ukryty input pliku */}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          ref={fileInputRef}
          onChange={handleFileChange}
        />

        {imagePreview ? (
          <img
            src={imagePreview}
            alt={t("recipes.editor.basic.previewAlt")}
            className="w-full h-full object-cover"
          />
        ) : (
          <>
            <div className="rounded-full bg-secondary p-3">
              <Camera className="text-muted-foreground" size={24} />
            </div>
            <span className="text-sm font-medium text-muted-foreground">
              {t("recipes.editor.basic.addPhoto")}
            </span>
          </>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground/80 pl-1">
          {t("recipes.editor.basic.name")}
        </label>
        <input
          type="text"
          placeholder={t("recipes.editor.basic.namePlaceholder")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-card rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-1 focus:ring-primary/50"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground/80 pl-1">
          {t("recipes.editor.basic.description")}
        </label>
        <textarea
          placeholder={t("recipes.editor.basic.descriptionPlaceholder")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="w-full bg-card rounded-xl px-4 py-3 text-base focus:outline-none focus:ring-1 focus:ring-primary/50 resize-none"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground/80 pl-1">
          {t("recipes.editor.basic.time")}
        </label>
        <div className="relative">
          <Clock
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={18}
          />
          <input
            type="number"
            placeholder={t("recipes.editor.basic.timePlaceholder")}
            value={timeToMake}
            onChange={(e) => setTimeToMake(e.target.value)}
            className="w-full bg-card rounded-xl pl-10 pr-4 py-3 text-base focus:outline-none focus:ring-1 focus:ring-primary/50"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-foreground/80 pl-1">
          {t("recipes.editor.basic.servings")}
        </label>
        <div className="relative">
          <UtensilsCrossedIcon
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={18}
          />
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={100}
            step={1}
            placeholder={t("recipes.editor.basic.servingsPlaceholder")}
            value={servings}
            onChange={(e) => setServings(e.target.value)}
            className="w-full bg-card rounded-xl pl-10 pr-4 py-3 text-base focus:outline-none focus:ring-1 focus:ring-primary/50"
          />
        </div>
      </div>
    </div>
  );
}
