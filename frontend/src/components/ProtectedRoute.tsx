import { Navigate } from "react-router-dom";
import { useAppState } from "../state";
import type { PropsWithChildren } from "react";

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { currentUser } = useAppState();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  return children;
}
