import { useState } from "react";
import { useLanguage } from "@/shared/providers/LanguageProvider";
import { useAddListMutation } from "@/features/shopping/hooks/useListMutations";
import { showSuccessToast } from "@/shared/utils/toastHandler";

// A new list by its name. Then straight on to adding products to it - that's what lists are for.
export function QuickAddList({ onCreated }: { onCreated: (listId: string) => void }) {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const { mutate: addList, isPending } = useAddListMutation();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || isPending) return;
    addList(trimmed, {
      onSuccess: (data: { list?: { id: string } }) => {
        showSuccessToast(t("shopping.addList.created", { name: trimmed }));
        if (data?.list?.id) onCreated(data.list.id);
      },
    });
  };

  return (
    <form
      onSubmit={submit}
      className="flex h-12 items-center gap-2 rounded-xl bg-card pr-1.5 pl-4"
    >
      <input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t("shopping.addList.placeholder")}
        enterKeyHint="done"
        className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
      />
      <button
        type="submit"
        disabled={!name.trim() || isPending}
        className="h-9 shrink-0 rounded-lg bg-highlight px-3 text-sm font-semibold text-highlight-foreground transition-[transform,opacity] duration-160 ease-snappy active:scale-95 disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        {t("app.create.createList")}
      </button>
    </form>
  );
}
