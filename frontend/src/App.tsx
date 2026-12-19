import { useState } from "react";
// DODAJ IMPORT TOASTERA TUTAJ (zmień "sonner" na Twoją bibliotekę, jeśli używasz innej, np. "react-hot-toast" lub z shadcn)
import { Toaster } from "sonner";

import { ROUTES } from "@/config/routes";
import { Routes, Route, Navigate } from "react-router-dom";
import { useGroup } from "@/shared/hooks/useGroup";
import { useDeviceId } from "@/shared/hooks/useDeviceId";
import { usePushNotifications } from "@/features/notifications/hooks/usePushNotifications";
import { useWhatsNew } from "@/features/settings/hooks/useWhatsNew";

// COMPONENTS
import { OnBoardingScreen } from "@/features/onboarding/OnBoardingScreen";
import { NotificationPromptOverlay } from "@/features/notifications/overlays/NotificationPromptOverlay";
import { WhatsNewOverlay } from "@/features/settings/overlays/WhatsNewOverlay";
import { WhoAreYouPrompt } from "@/features/members/components/WhoAreYouPrompt";
import { AppLayout } from "@/app/layout/AppLayout";

// SCREENS
import { ShoppingListsScreen } from "@/features/shopping/ShoppingListsScreen";
import { HomeScreen } from "@/features/onboarding/HomeScreen";
import { ShoppingScreen } from "@/features/shopping/ShoppingScreen";
import { SettingsScreen } from "@/features/settings/SettingsScreen";
import { MembersScreen } from "@/features/members/MembersScreen";
import { RecipesScreen } from "@/features/recipes/RecipesScreen";
import { AutoListScreen } from "@/features/shopping/AutoListScreen";
import { ShoppingAllScreen } from "@/features/shopping/ShoppingAllScreen";
import { RecipesDraftsScreen } from "@/features/recipes/RecipesDraftsScreen";
import { RecipeEditorScreen } from "@/features/recipes/RecipeEditorScreen";
import { RecipeViewScreen } from "@/features/recipes/RecipeViewScreen";
import { RecipesAllScreen } from "@/features/recipes/RecipesAllScreen";
import { ShoppingHistoryScreen } from "@/features/shopping/ShoppingHistoryScreen";
import { DepositVouchersScreen } from "@/features/deposit/DepositVouchersScreen";
import { PlannerScreen } from "@/features/planner/PlannerScreen";
import { DashboardScreen } from "@/features/dashboard/DashboardScreen";
import { TaskScreen } from "@/features/tasks/TasksScreen";

function App() {
  const { groupId, joinGroup, leaveGroup } = useGroup();
  useDeviceId(); // ensures a deviceId exists in localStorage from app start
  const { isSupported: isPushSupported } = usePushNotifications();
  const whatsNew = useWhatsNew();

  const [showOnboarding, setShowOnboarding] = useState(() => {
    return !localStorage.getItem("has-seen-onboarding");
  });

  const [showNotificationPrompt, setShowNotificationPrompt] = useState(() => {
    return !localStorage.getItem("has-seen-notification-prompt");
  });

  const handleCompleteOnboarding = () => {
    localStorage.setItem("has-seen-onboarding", "true");
    setShowOnboarding(false);
  };

  const handleCompleteNotificationPrompt = () => {
    localStorage.setItem("has-seen-notification-prompt", "true");
    setShowNotificationPrompt(false);
  };

  // 1. STRAŻNIK: ONBOARDING
  if (showOnboarding) {
    return (
      <div className="fixed inset-0 z-50 bg-background w-full h-full">
        <OnBoardingScreen onComplete={handleCompleteOnboarding} />
      </div>
    );
  }

  // 2. STRAŻNIK: GRUPA
  if (!groupId) {
    return <HomeScreen onJoin={joinGroup} />;
  }

  // 3. STRAŻNIK: PROŚBA O POWIADOMIENIA (po dołączeniu do grupy, bo subskrypcja
  // push wymaga już znanego groupId; pomijamy calkiem, jesli przegladarka
  // i tak nie wspiera push - patrz usePushNotifications)
  if (showNotificationPrompt && isPushSupported) {
    return (
      <div className="fixed inset-0 z-50 bg-background w-full h-full">
        <NotificationPromptOverlay
          onComplete={handleCompleteNotificationPrompt}
        />
      </div>
    );
  }

  // 4. GŁÓWNA APLIKACJA
  return (
    <>
      <Routes>
        {/* Przekierowanie */}
        <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />

        {/* Sciezki aplikacji */}
        <Route path={ROUTES.RECIPES_EDITOR} element={<RecipeEditorScreen />} />

        <Route element={<AppLayout />}>
          {/* === DASHBOARD === */}
          <Route path={ROUTES.DASHBOARD} element={<DashboardScreen />} />
          {/* === LISTY ZAKUPÓW === */}
          <Route
            path={ROUTES.SHOPPING_LISTS}
            element={<ShoppingListsScreen />}
          />
          <Route path={ROUTES.SHOPPING_ALL} element={<ShoppingAllScreen />} />
          <Route
            path={ROUTES.LIST_DETAIL(":id")}
            element={<ShoppingScreen />}
          />
          {/* === PRZEPISY === */}
          <Route path={ROUTES.RECIPES} element={<RecipesScreen />} />
          <Route path={ROUTES.RECIPES_ALL_MY} element={<RecipesAllScreen />} />
          <Route
            path={ROUTES.RECIPES_DRAFTS}
            element={<RecipesDraftsScreen />}
          />
          <Route
            path={ROUTES.RECIPES_VIEW(":id")}
            element={<RecipeViewScreen />}
          />
          {/* DEPOSIT */}
          <Route
            path={ROUTES.DEPOSIT_SCREEN}
            element={<DepositVouchersScreen />}
          />
          {/* PLANNER */}
          <Route path={ROUTES.PLANNER} element={<PlannerScreen />} />
          {/* TASKS */}
          <Route path={ROUTES.TASKS_SCREEN} element={<TaskScreen />} />
          {/* LOGS */}
          <Route
            path={ROUTES.SHOPPING_HISTORY}
            element={<ShoppingHistoryScreen />}
          />
          {/* === ???? === */}
          <Route path={ROUTES.AUTO_LIST} element={<AutoListScreen />} />
          {/* === USTAWIENIA === */}
          <Route
            path={ROUTES.SETTINGS}
            element={<SettingsScreen groupId={groupId} onLeave={leaveGroup} />}
          />
          <Route path={ROUTES.SETTINGS_MEMBERS} element={<MembersScreen />} />
        </Route>
      </Routes>
      {/* "Who are you?" once per group - after "what's new", never on top of it */}
      <WhoAreYouPrompt
        key={groupId}
        groupId={groupId}
        blocked={whatsNew.releases.length > 0}
      />
      {/* Once after an update - only here, so it never stacks on onboarding / group / push prompt */}
      <WhatsNewOverlay
        releases={whatsNew.releases}
        onClose={whatsNew.markSeen}
      />
      {/* <--- GLOBALNY TOASTER ---> */}
      <Toaster
        position="top-center"
        // a toast goes away with a swipe up or to either side
        swipeDirections={["top", "left", "right"]}
        toastOptions={{ style: { marginTop: "var(--safe-top)" } }}
      />
    </>
  );
}

export default App;
