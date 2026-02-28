import { Navigate, replace } from "react-router-dom";
import { useAuthStore } from "../store/auth.store";
import type { JSX } from "react";

export default function ProtectedRoute({
  children,
}: {
  children: JSX.Element;
}) {
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
}
