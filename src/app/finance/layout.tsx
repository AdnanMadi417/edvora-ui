"use client";
import RoleGuard from "components/guard/RoleGuard";
import { ToastProvider } from "components/ub/feedback/notifications/ToastContext";
import AppShell from "components/ub/navigation/layout/AppShell";
import routes from "routes/financeRoutes";
const ROLES = ["finance"];
export default function FinanceLayout({ children }: { children: React.ReactNode }) {
  return <RoleGuard allowedRoles={ROLES}><ToastProvider><AppShell routes={routes}>{children}</AppShell></ToastProvider></RoleGuard>;
}
