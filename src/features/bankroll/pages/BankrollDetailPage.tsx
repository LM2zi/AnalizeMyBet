import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useParams, Link } from "react-router";
import { useAuthStore } from "@/store/useAuthStore";
import { useBankrollStore } from "@/store/useBankrollStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

export function BankrollDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);
  const { bankrolls, fetchBankrolls } = useBankrollStore();

  useEffect(() => {
    if (user && bankrolls.length === 0) {
      fetchBankrolls(user.id);
    }
  }, [user, bankrolls.length, fetchBankrolls]);

  const bankroll = bankrolls.find((b) => b.id === id);

  if (!bankroll) {
    return (
      <div className="space-y-4">
        <Link to="/bankrolls">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("bankroll.back")}
          </Button>
        </Link>
        <p className="text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  const profit = bankroll.current_balance - bankroll.initial_capital;
  const profitPercent = bankroll.initial_capital > 0
    ? ((profit / bankroll.initial_capital) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/bankrolls">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {t("bankroll.back")}
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">{bankroll.name}</h1>
      </div>

      {bankroll.description && (
        <p className="text-muted-foreground">{bankroll.description}</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("bankroll.balance")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {bankroll.current_balance.toFixed(2)} {bankroll.currency}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("bankroll.capital")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {bankroll.initial_capital.toFixed(2)} {bankroll.currency}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Profit / Loss
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${profit >= 0 ? "text-green-600" : "text-red-600"}`}>
              {profit >= 0 ? "+" : ""}{profit.toFixed(2)} {bankroll.currency}
              <span className="text-sm font-normal ml-2">({profitPercent}%)</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted-foreground">{t("bankroll.currency")}</dt>
              <dd className="font-medium">{bankroll.currency}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">{t("bankroll.createdAt")}</dt>
              <dd className="font-medium">
                {new Date(bankroll.created_at).toLocaleDateString()}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
