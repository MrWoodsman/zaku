import { useState } from "react";
// DODAJ IMPORT TOASTERA TUTAJ (zmień "sonner" na Twoją bibliotekę, jeśli używasz innej, np. "react-hot-toast" lub z shadcn)
import { Toaster } from "sonner";

import { ROUTES } from "@/config/routes";
import { Routes, Route, Navigate } from "react-router-dom";
import { useGroup } from "./hooks/useGroup";
import { useDeviceId } from "./hooks/useDeviceId";
import { usePushNotifications } from "./hooks/usePushNotifications";
import { useWhatsNew } from "./hooks/useWhatsNew";

// COMPONENTS
import { OnBoardingOverlay } from "./components/overlay/OnBoardingOverlay";
import { NotificationPromptOverlay } from "./components/overlay/NotificationPromptOverlay";
import { WhatsNewOverlay } from "./components/overlay/WhatsNewOverlay";
import { WhoAreYouPrompt } from "./components/members/WhoAreYouPrompt";
import { AppLayout } from "./components/layout/AppLayout";

// SCREENS
import { ShoppingListsScreen } from "./pages/ShoppingListsScreen";
import { HomeScreen } from "./pages/HomeScreen";
import { ShoppingScreen } from "./pages/ShoppingScreen";
import { SettingsScreen } from "./pages/SettingsScreen";
import { MembersScreen } from "./pages/MembersScreen";
import { RecipesScreen } from "./pages/RecipesScreen";
import { AutoListScreen } from "./pages/AutoListScreen";
import { ShoppingAllScreen } from "./pages/ShoppingAllScreen";
import { RecipesDraftsScreen } from "./pages/RecipesDraftsScreen";
import { RecipeEditorScreen } from "./pages/RecipeEditorScreen";
import { RecipeViewScreen } from "./pages/RecipeViewScreen";
import { RecipesAllScreen } from "./pages/RecipesAllScreen";
import { LogsScreen } from "./pages/LogsScreen";
import { DepositVouchersScreen } from "./pages/DepositVouchersScreen";
import { PlannerScreen } from "./pages/PlannerScreen";
import { DashboardScreen } from "./pages/DashboardScreen";
import { TaskScreen } from "./pages/TasksScreen";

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
        <OnBoardingOverlay onComplete={handleCompleteOnboarding} />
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
          <Route path={ROUTES.LOGS} element={<LogsScreen />} />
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
        toastOptions={{ style: { marginTop: "var(--safe-top)" } }}
      />
    </>
  );
}

export default App;
