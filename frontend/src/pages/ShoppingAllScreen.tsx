import { Link } from "react-router-dom";
import { ROUTES } from "@/config/routes";
import { motion, AnimatePresence } from "framer-motion";
// UI
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
// COMPONENTS
import { ItemCard } from "@/components/shopping-lists/ItemCard";
import { useUniversalToggleItemMutation } from "@/hooks/useItemMutations";
import { useAllShoppingItemsQuery } from "@/hooks/useItems";
import { ScreenSkeleton } from "@/components/common/ScreenSkeleton";
import { NotFound } from "@/components/common/NotFound";
import { useLanguage } from "@/components/core/LanguageProvider";

export function ShoppingAllScreen() {
  const { t } = useLanguage();
  const { data: items = [], isLoading, error } = useAllShoppingItemsQuery();
  const universalToggleItemMutation = useUniversalToggleItemMutation();

  if (isLoading)
    return (
      <ScreenSkeleton header="title" shape="row" rows={7} />
    );
  if (error)
    return (
      <NotFound
        title={t("shopping.itemsLoadFailedTitle")}
        description={t("shopping.loadFailedDescription")}
      />
    );

  const toBuyItems = items.filter((item) => !item.completed);
  const purchasedItems = items.filter((item) => item.completed);

  return (
    <div className="shopping-lists-list h-full flex flex-col bg-background">
      {/* TOP NAVIGATION */}
      <div className="pt-[max(8px,var(--safe-top))] px-2 pb-2 bg-background border-b z-50 flex items-center justify-between gap-3 shrink-0">
        <Breadcrumb className="flex-1 min-w-0">
          <BreadcrumbList className="flex-nowrap min-w-0 gap-1">
            <BreadcrumbItem className="shrink-0">
              <BreadcrumbLink asChild>
                <Link to={ROUTES.SHOPPING_LISTS}>{t("shopping.breadcrumbLists")}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="shrink-0" />
            <BreadcrumbItem className="min-w-0">
              {/* Statyczna nazwa zamiast nazwy konkretnej listy */}
              <BreadcrumbPage className="truncate block">{t("shopping.combinedList")}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto px-2 space-y-2 scrollbar-gutter-stable pb-4">
        <Accordion type="multiple" defaultValue={["purchased", "to_buy"]}>
          <AccordionItem value="to_buy">
            <AccordionTrigger>{t("shopping.toBuy", { count: toBuyItems.length })}</AccordionTrigger>
            <AccordionContent className="flex flex-col pt-1 pb-3 h-fit">
              <AnimatePresence initial={false}>
                {toBuyItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                    style={{ overflow: "hidden" }}
                  >
                    <ItemCard
                      listId={item.list_id}
                      item={item}
                      onToggle={(completed) =>
                        universalToggleItemMutation.mutate({
                          itemId: item.id,
                          completed,
                        })
                      }
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="purchased">
            <AccordionTrigger>{t("shopping.purchased", { count: purchasedItems.length })}</AccordionTrigger>
            <AccordionContent className="flex flex-col pt-1 pb-3 h-fit">
              <AnimatePresence initial={false}>
                {purchasedItems.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                    style={{ overflow: "hidden" }}
                  >
                    <ItemCard
                      listId={item.list_id}
                      item={item}
                      onToggle={(completed) =>
                        universalToggleItemMutation.mutate({
                          itemId: item.id,
                          completed,
                        })
                      }
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
