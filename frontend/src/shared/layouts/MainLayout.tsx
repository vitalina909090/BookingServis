import { Outlet, useLocation } from "react-router";
import { Footer } from "@/shared/layouts/Footer";
import { Header } from "@/shared/layouts/Header";
import { HelpButton } from "@/shared/ui/HelpButton";
import { cn } from "@/shared/lib/cn";

export function MainLayout() {
  const { pathname } = useLocation();
  const designed = pathname === "/" || pathname === "/stays" || pathname.startsWith("/stays/");

  return (
    <>
      <Header />
      <main className={cn(!designed && "min-h-[60vh] bg-gray-50 p-6 text-gray-900")}>
        <Outlet />
      </main>
      <Footer />
      <HelpButton />
    </>
  );
}
