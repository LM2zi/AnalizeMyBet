import { Navigate, Outlet } from "react-router";
import { useAuthStore } from "@/store/useAuthStore";

export function ProtectedRoute() {
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return <Navigate to="/auth/login" replace />;
  }

  return <Outlet />;
}
