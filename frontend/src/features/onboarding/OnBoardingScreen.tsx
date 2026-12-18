import { useRef, useState } from "react";
import { CheckIcon, ChevronLeftIcon } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import {
  DepositArt,
  InstallArt,
  ListsArt,
  MealsArt,
  TasksArt,
} from "@/features/onboarding/components/Illustrations";
import { ZakuLogo } from "@/features/onboarding/components/ZakuLogo";
import { LANGUAGES, type MessageKey } from "@/i18n";
import { cn } from "@/shared/lib/utils";

interface Slide {
  title: MessageKey;
  desc: MessageKey;
  Art: (props: { active: boolean }) => React.ReactNode;
}

const FEATURES: Slide[] = [
  { title: "app.onboarding.listsTitle", desc: "app.onboarding.listsDesc", Art: ListsArt },
  { title: "app.onboarding.mealsTitle", desc: "app.onboarding.mealsDesc", Art: MealsArt },
  { title: "app.onboarding.depositTitle", desc: "app.onboarding.depositDesc", Art: DepositArt },
  { title: "app.onboarding.tasksTitle", desc: "app.onboarding.tasksDesc", Art: TasksArt },
];

// The last screen asks to install the app - only in a browser tab, an installed one is done
const getSlides = (): Slide[] => {
  if (window.matchMedia("(display-mode: standalone)").matches) return FEATURES;
  const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent);
  return [
    ...FEATURES,
    {
      title: "app.onboarding.installTitle",
      desc: isIos ? "app.onboarding.installIosDesc" : "app.onboarding.installDesc",
      Art: InstallArt,
    },
  ];
};

const SCREEN =
  "flex h-full w-full flex-col bg-background pt-[max(16px,var(--safe-top))] pb-[max(16px,var(--safe-bottom))]";
const MAIN_BUTTON = "h-12 w-full text-base font-semibold";

export function OnBoardingScreen({ onComplete }: { onComplete: () => void }) {
  const [showFeatures, setShowFeatures] = useState(false);

  return showFeatures ? (
    <Features onBack={() => setShowFeatures(false)} onComplete={onComplete} />
  ) : (
    <Welcome onContinue={() => setShowFeatures(true)} />
  );
}

// Language first, so everything after it is already readable
function Welcome({ onContinue }: { onContinue: () => void }) {
  const { t, language, setLanguage } = useLanguage();
  // English first: it is what a fresh install starts in
  const languages = [...LANGUAGES].sort((a, b) => Number(b.code === "en") - Number(a.code === "en"));

  return (
    <div className={cn(SCREEN, "animate-in px-6 fade-in duration-300 motion-reduce:animate-none")}>
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 text-center">
        <ZakuLogo className="h-32 w-auto" />
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">Zaku</h1>
          <p className="text-muted-foreground text-balance">{t("app.onboarding.tagline")}</p>
        </div>
      </div>

      <div className="space-y-6">
        <div
          role="radiogroup"
          aria-label={t("app.onboarding.languageLabel")}
          className="max-h-50 overflow-y-auto overscroll-contain rounded-xl bg-card"
        >
          {languages.map(({ code, flag, label }) => (
            <button
              key={code}
              type="button"
              role="radio"
              aria-checked={language === code}
              lang={code}
              onClick={() => setLanguage(code)}
              className="flex w-full items-center gap-3 px-4 transition-colors duration-160 ease-snappy not-first:[&>span:last-child]:border-t active:bg-muted motion-reduce:transition-none"
            >
              <span className={`fi fi-${flag} shrink-0 rounded-sm`} aria-hidden="true" />
              <span className="flex min-h-14 flex-1 items-center justify-between border-border/60 text-sm font-medium">
                {label}
                {language === code && <CheckIcon className="size-5 text-highlight" />}
              </span>
            </button>
          ))}
        </div>

        <Button variant="raised" className={MAIN_BUTTON} onClick={onContinue}>
          {t("app.onboarding.next")}
        </Button>
      </div>
    </div>
  );
}

// A swipeable pager on native scroll snapping: it follows the finger 1:1, keeps its momentum
// and can be grabbed mid-way, with no gesture code of our own
function Features({ onBack, onComplete }: { onBack: () => void; onComplete: () => void }) {
  const { t } = useLanguage();
  const [slides] = useState(getSlides);
  const [index, setIndex] = useState(0);
  const pager = useRef<HTMLDivElement>(null);
  const isLast = index === slides.length - 1;

  const goTo = (next: number) => {
    const el = pager.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: next * el.clientWidth, behavior: reduced ? "instant" : "smooth" });
  };

  return (
    <div className={cn(SCREEN, "animate-in fade-in duration-300 motion-reduce:animate-none")}>
      <div className="flex shrink-0 items-center justify-between px-4">
        <Button
          variant="surface"
          size="icon-lg"
          className="relative after:absolute after:-inset-1"
          aria-label={t("app.onboarding.back")}
          onClick={() => (index === 0 ? onBack() : goTo(index - 1))}
        >
          <ChevronLeftIcon />
        </Button>
        <button
          type="button"
          onClick={onComplete}
          className="min-h-11 px-2 text-sm font-medium text-muted-foreground transition-opacity duration-160 ease-snappy active:opacity-60 motion-reduce:transition-none"
        >
          {t("app.onboarding.skip")}
        </button>
      </div>

      <div
        ref={pager}
        onScroll={(e) =>
          setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
        }
        className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map(({ title, desc, Art }, i) => (
          <section
            key={title}
            aria-hidden={i !== index}
            className="flex w-full shrink-0 snap-center snap-always flex-col px-6"
          >
            {/* Shorter screens shrink the illustration instead of cutting it off */}
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden py-4 [@media(max-height:600px)]:*:scale-70 [@media(min-height:601px)_and_(max-height:700px)]:*:scale-85 [@media(min-height:800px)_and_(min-width:390px)]:*:scale-110">
              <Art active={i === index} />
            </div>
            <div className="min-h-28 shrink-0 space-y-2 text-center">
              <h2 className="text-2xl font-bold tracking-tight text-balance">{t(title)}</h2>
              <p className="text-muted-foreground text-pretty">{t(desc)}</p>
            </div>
          </section>
        ))}
      </div>

      <div className="flex shrink-0 flex-col items-center gap-4 px-6 pt-4">
        <div className="flex gap-2" aria-hidden="true">
          {slides.map(({ title }, i) => (
            <span
              key={title}
              className={cn(
                "size-2 rounded-full transition-[transform,background-color] duration-200 ease-snappy motion-reduce:transition-none",
                i === index ? "scale-125 bg-highlight" : "bg-muted-foreground/30",
              )}
            />
          ))}
        </div>
        <Button
          type="button"
          variant="raised"
          className={MAIN_BUTTON}
          onClick={() => (isLast ? onComplete() : goTo(index + 1))}
        >
          {isLast ? t("app.onboarding.start") : t("app.onboarding.next")}
        </Button>
      </div>
    </div>
  );
}
