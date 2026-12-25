import { Link, NavLink, useNavigate } from "react-router";
import { LIST_PATH } from "@/features/accommodations/wizard/wizardSteps";
import { useAuthStore } from "@/features/auth/store";
import { Button, buttonVariants } from "@/shared/ui/Button";
import { DeadLink } from "@/shared/ui/DeadLink";
import { Logo } from "@/shared/ui/Logo";
import { cn } from "@/shared/lib/cn";

const navBase = "text-base font-bold transition-colors duration-200 hover:text-hover";

export function Header() {
  const user = useAuthStore((s) => s.user);
  const token = useAuthStore((s) => s.token);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-page/85 backdrop-blur">
      <div className="page-container flex h-19 items-center gap-6">
        <Link to="/" aria-label="Rumi home">
          <Logo />
        </Link>

        <nav className="flex items-center gap-6">
          <NavLink
            to="/"
            end
            className={({ isActive }) => cn(navBase, isActive ? "text-ink" : "text-ink-muted")}
          >
            Explore
          </NavLink>
          <DeadLink className={cn(navBase, "text-ink-muted")}>Trips</DeadLink>
          <NavLink
            to="/favorites"
            className={({ isActive }) => cn(navBase, isActive ? "text-ink" : "text-ink-muted")}
          >
            Wishlist
          </NavLink>
          <DeadLink className={cn(navBase, "text-ink-muted")}>Messages</DeadLink>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {token ? (
            <>
              {user?.roles.includes("Owner") && (
                <Link to={LIST_PATH} className={buttonVariants({ variant: "outline", size: "sm" })}>
                  My listings
                </Link>
              )}
              <Link to="/profile" className={buttonVariants({ variant: "dark", size: "sm" })}>
                {user?.firstName ?? "Profile"}
              </Link>
              <Button size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className={buttonVariants({ variant: "dark", size: "sm" })}>
                Log in
              </Link>
              <Link to="/register" className={buttonVariants({ variant: "primary", size: "sm" })}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
