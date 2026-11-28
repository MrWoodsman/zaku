import { Outlet } from "react-router-dom";
import { BottomNav } from "@/components/layout/BottomNav";

export function AppLayout() {
  return (
    <div className="flex flex-col h-dvh">
      {/* Tu ładuje się Twoja strona (Lista, Ustawienia itp.) */}
      {/* relative: floating buttons of a screen (the dashboard's "+") anchor to this area */}
      <main className="relative flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* Navbar na samym dole, zawsze widoczny */}
      <BottomNav />
    </div>
  );
}
