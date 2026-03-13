import { createHashRouter } from "react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { SignupPage } from "@/features/auth/pages/SignupPage";
import { DashboardPage } from "@/features/auth/pages/DashboardPage";
import { BankrollListPage } from "@/features/bankroll/pages/BankrollListPage";
import { BankrollDetailPage } from "@/features/bankroll/pages/BankrollDetailPage";
import { BetListPage } from "@/features/bets/pages/BetListPage";
import { BetFormPage } from "@/features/bets/pages/BetFormPage";
import { AnalyzerPage } from "@/features/analyzer/pages/AnalyzerPage";
import { OptimybetPage } from "@/features/optimybet/pages/OptimybetPage";
import { MontantePage } from "@/features/montante/pages/MontantePage";
import { BilansPage } from "@/features/bilans/pages/BilansPage";
import { SettingsPage } from "@/features/settings/pages/SettingsPage";

export const router = createHashRouter([
  {
    path: "/auth",
    children: [
      { path: "login", element: <LoginPage /> },
      { path: "signup", element: <SignupPage /> },
    ],
  },
  {
    path: "/",
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "bankrolls", element: <BankrollListPage /> },
          { path: "bankrolls/:id", element: <BankrollDetailPage /> },
          { path: "bets", element: <BetListPage /> },
          { path: "bets/new", element: <BetFormPage /> },
          { path: "bets/:id/edit", element: <BetFormPage /> },
          { path: "analyzer", element: <AnalyzerPage /> },
          { path: "optimybet", element: <OptimybetPage /> },
          { path: "montante", element: <MontantePage /> },
          { path: "bilans", element: <BilansPage /> },
          { path: "settings", element: <SettingsPage /> },
        ],
      },
    ],
  },
]);
