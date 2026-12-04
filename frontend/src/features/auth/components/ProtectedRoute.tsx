import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "@/features/auth/store";

type Props = {
  role?: string;
};

export function ProtectedRoute({ role }: Props) {
  const token = useAuthStore((s) => s.token);
  const roles = useAuthStore((s) => s.user?.roles);

  if (!token) return <Navigate to="/login" replace />;
  if (role && !roles?.includes(role)) return <Navigate to="/" replace />;

  return <Outlet />;
}
