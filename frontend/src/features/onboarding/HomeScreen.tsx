import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Dices, Clock, Info } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { createGroupApi, joinGroupApi, GroupApiError } from "@/shared/api/groups";
import { cn } from "@/shared/lib/utils";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { GroupArt } from "@/features/onboarding/components/Illustrations";

type Mode = "join" | "create";

const randomSuffix = () => Math.random().toString(36).substring(2, 6).toUpperCase();

interface HomeScreenProps {
  onJoin: (id: string) => void;
}

export function HomeScreen({ onJoin }: HomeScreenProps) {
  const { t } = useLanguage();
  // The word a random code starts with
  const codeWord = t("app.home.codeWord");
  const navigate = useNavigate();
  const [groupId, setGroupId] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  const [mode, setMode] = useState<Mode>("join");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Drawn once, on the first render
  const [hintSuffix] = useState(randomSuffix);
  const randomHint = `${codeWord}-${hintSuffix}`;

  // To samo dla historii z localStorage
  const [recentGroups, setRecentGroups] = useState<string[]>(() => {
    const saved = localStorage.getItem("recentGroups");
    return saved ? JSON.parse(saved) : [];
  });

  // The ending added by the last tap, so the next tap swaps it instead of adding another one
  const addedSuffix = useRef("");

  const handleRandomize = () => {
    const suffix = `-${randomSuffix()}`;
    const previous = addedSuffix.current;
    const typed = groupId.trim();
    const base = previous && typed.endsWith(previous) ? typed.slice(0, -previous.length) : typed;
    addedSuffix.current = suffix;
    setGroupId(`${base.replace(/-+$/, "") || codeWord}${suffix}`);
    setError(null);
  };

  const storeRecents = (list: string[]) => {
    localStorage.setItem("recentGroups", JSON.stringify(list));
    setRecentGroups(list);
  };

  const changeMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    setError(null);
  };

  // Create and join are separate actions: the backend only creates a group on "create"
  const submit = async (rawId: string, action: Mode) => {
    if (pending || rawId.trim().length === 0) return;
    setPending(true);
    setError(null);
    try {
      // The backend normalizes the code and returns it
      const id = await (action === "create" ? createGroupApi(rawId) : joinGroupApi(rawId));
      storeRecents([id, ...recentGroups.filter((r) => r !== id)].slice(0, 3));
      onJoin(id);
      navigate(ROUTES.HOME, { replace: true });
    } catch (err) {
      // A saved "recent" group that no longer exists is dropped from the list
      if (action === "join" && err instanceof GroupApiError && err.status === 404) {
        const normalized = rawId.trim().toUpperCase().replace(/\s+/g, "-");
        storeRecents(recentGroups.filter((r) => r !== normalized));
      }
      setError(err instanceof Error ? err.message : t("app.home.connectFailed"));
      setPending(false);
    }
  };

  const isCreate = mode === "create";

  return (
    <>
      {/* GŁÓWNY EKRAN */}
      <div className="w-full h-full flex flex-col p-4 pt-[max(16px,var(--safe-top))] relative z-10">
        {/* Gives way (and hides) when the keyboard or a short screen leaves no room */}
        <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden [container-type:size]">
          <div className="flex max-w-full justify-center px-2 [@container(min-height:261px)_and_(max-height:330px)]:scale-80 [@container(min-height:181px)_and_(max-height:260px)]:scale-60 [@container(max-height:180px)]:scale-45 [@container(max-height:120px)]:hidden">
            {/* Shows the code as it is typed, in the form the server will save it */}
            <GroupArt code={groupId.trim().toUpperCase().replace(/\s+/g, "-") || randomHint} />
          </div>
        </div>

        <div className="flex flex-col gap-6 pb-[max(8px,var(--safe-bottom))]">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-2xl font-semibold tracking-tight">
                {isCreate ? t("app.home.createTitle") : t("app.home.joinTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setShowHelp(true)}
                aria-label={t("app.home.helpLink")}
                className="-my-2 -mr-2 flex size-11 shrink-0 cursor-pointer items-center justify-center text-muted-foreground transition-opacity duration-160 ease-snappy active:opacity-60 motion-reduce:transition-none"
              >
                <Info size={20} />
              </button>
            </div>
            {/* Both texts share one cell, so the longer one sets the height for both tabs */}
            <div className="grid text-sm text-muted-foreground *:col-start-1 *:row-start-1">
              <p className={cn(!isCreate && "invisible")}>{t("app.home.createDescription")}</p>
              <p className={cn(isCreate && "invisible")}>{t("app.home.joinDescription")}</p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label={t("app.home.chooseAction")}
            className="grid grid-cols-2 gap-1 rounded-xl bg-card p-1"
          >
            {(["join", "create"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => changeMode(m)}
                className={cn(
                  "h-11 rounded-lg text-sm font-medium transition-[transform,background-color,color] duration-160 ease-snappy active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
                  mode === m ? "bg-secondary text-foreground shadow-sm" : "text-muted-foreground",
                )}
              >
                {m === "join" ? t("app.home.joinTab") : t("app.home.createTab")}
              </button>
            ))}
          </div>

          {recentGroups.length > 0 && (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2 px-1 text-xs font-medium tracking-wider text-muted-foreground uppercase">
                <Clock size={14} />
                <span>{t("app.home.recent")}</span>
              </div>
              <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {recentGroups.map((recentId) => (
                  <button
                    key={recentId}
                    disabled={pending}
                    onClick={() => submit(recentId, "join")}
                    className="min-h-11 shrink-0 rounded-full bg-card px-4 py-2 text-sm font-medium tabular-nums transition-transform duration-160 ease-snappy active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
                  >
                    {recentId}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2">
            <div className="relative">
              <Input
                placeholder={t("app.home.placeholder", { hint: randomHint })}
                className={cn("h-12 rounded-xl border-0 bg-card text-lg uppercase placeholder:normal-case dark:bg-card", isCreate && "pr-28")}
                aria-invalid={error ? true : undefined}
                value={groupId}
                onChange={(e) => {
                  setGroupId(e.target.value);
                  setError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") submit(groupId, mode);
                }}
              />
              {isCreate && (
                <button
                  type="button"
                  onClick={handleRandomize}
                  className="absolute top-1/2 right-1.5 flex h-9 -translate-y-1/2 items-center gap-1.5 rounded-lg bg-secondary px-3 text-xs font-medium transition-transform duration-160 ease-snappy after:absolute after:-inset-1 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100"
                >
                  <Dices size={14} />
                  {t("app.home.randomize")}
                </button>
              )}
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>

          <Button
            variant="raised"
            size="lg"
            className="w-full h-12 text-base font-semibold"
            disabled={groupId.trim().length === 0 || pending}
            onClick={() => submit(groupId, mode)}
          >
            {pending
              ? t("app.home.connecting")
              : isCreate
                ? t("app.home.createSubmit")
                : t("app.home.joinSubmit")}
          </Button>
        </div>
      </div>

      {/* WYSUWANA SZUFLADA Z INFORMACJAMI (BOTTOM DRAWER) */}

      {/* Tło przyciemniające (Overlay) */}
      {showHelp && (
        <div
          className="fixed inset-0 bg-black/60 z-40 animate-in fade-in duration-200"
          onClick={() => setShowHelp(false)}
        />
      )}

      {/* Sam panel wyjeżdżający z dołu */}
      <div
        className={`fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-2xl p-6 pb-[max(32px,var(--safe-bottom))] transition-transform duration-300 ease-out motion-reduce:transition-none shadow-[0_-10px_40px_rgba(0,0,0,0.5)] ${
          showHelp ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {/* Mały "uchwyt" na górze szuflady (częsty motyw w iOS/Android) */}
        <div className="mx-auto mb-6 h-1.5 w-12 rounded-full bg-muted-foreground/30" />

        <h3 className="mb-4 flex items-center gap-2 text-xl font-semibold">
          <Info size={20} className="text-muted-foreground" />
          {t("app.home.helpTitle")}
        </h3>

        <div className="space-y-4">
          <div>
            <h4 className="mb-1 text-sm font-medium">
              {t("app.home.helpSecurityTitle")}
            </h4>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("app.home.helpSecurityText")}
            </p>
          </div>

          <div>
            <h4 className="mb-1 text-sm font-medium">
              {t("app.home.helpSharingTitle")}
            </h4>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("app.home.helpSharingText")}
            </p>
          </div>
        </div>

        <Button variant="surface" className="w-full mt-6 h-12" onClick={() => setShowHelp(false)}>
          {t("app.home.helpClose")}
        </Button>
      </div>
    </>
  );
}
