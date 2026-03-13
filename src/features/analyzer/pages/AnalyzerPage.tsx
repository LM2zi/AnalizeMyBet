import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "@/store/useAuthStore";
import { useBankrollStore } from "@/store/useBankrollStore";
import { useBetStore } from "@/store/useBetStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { BarChart3 } from "lucide-react";

export function AnalyzerPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { bankrolls, fetchBankrolls } = useBankrollStore();
  const { bets, loading, selectedBankrollId, setSelectedBankrollId, fetchBets } = useBetStore();

  useEffect(() => {
    if (user) fetchBankrolls(user.id);
  }, [user, fetchBankrolls]);

  useEffect(() => {
    if (bankrolls.length > 0 && !selectedBankrollId) {
      setSelectedBankrollId(bankrolls[0].id);
    }
  }, [bankrolls, selectedBankrollId, setSelectedBankrollId]);

  useEffect(() => {
    if (selectedBankrollId) fetchBets(selectedBankrollId);
  }, [selectedBankrollId, fetchBets]);

  const selectedBankroll = bankrolls.find((b) => b.id === selectedBankrollId);

  const stats = useMemo(() => {
    const settled = bets.filter((b) => b.result && b.result !== "pending");
    const won = settled.filter((b) => b.result === "won");
    const totalBets = settled.length;
    const winRate = totalBets > 0 ? (won.length / totalBets) * 100 : 0;
    const totalStaked = settled.reduce((sum, b) => sum + b.stake, 0);
    const totalReturns = settled.reduce((sum, b) => {
      if (b.result === "won") return sum + (b.potential_gain ?? 0);
      if (b.result === "cashout") return sum + b.stake + (b.profit_loss ?? 0);
      return sum;
    }, 0);
    const netPL = totalReturns - totalStaked;
    const roi = totalStaked > 0 ? (netPL / totalStaked) * 100 : 0;
    const avgOdds = totalBets > 0 ? settled.reduce((sum, b) => sum + b.odds, 0) / totalBets : 0;

    return { totalBets, winRate, roi, netPL, totalStaked, totalReturns, avgOdds };
  }, [bets]);

  const chartData = useMemo(() => {
    if (!selectedBankroll) return [];
    const sorted = [...bets]
      .filter((b) => b.result && b.result !== "pending")
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    let balance = selectedBankroll.initial_capital;
    return sorted.map((bet) => {
      if (bet.result === "won") {
        balance += (bet.potential_gain ?? 0) - bet.stake;
      } else if (bet.result === "lost") {
        balance -= bet.stake;
      } else if (bet.result === "cashout") {
        balance += bet.profit_loss ?? 0;
      }
      return {
        date: new Date(bet.created_at).toLocaleDateString(),
        balance: parseFloat(balance.toFixed(2)),
      };
    });
  }, [bets, selectedBankroll]);

  const currency = selectedBankroll?.currency || "";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("analyzer.title")}</h1>
      </div>

      <div className="flex items-center gap-4">
        <label className="text-sm font-medium">{t("analyzer.selectBankroll")}</label>
        <select
          value={selectedBankrollId || ""}
          onChange={(e) => setSelectedBankrollId(e.target.value || null)}
          className="flex h-8 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {bankrolls.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} ({b.currency})
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-muted-foreground">{t("common.loading")}</p>
      ) : stats.totalBets === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <BarChart3 className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">{t("analyzer.noData")}</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("analyzer.totalBets")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalBets}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("analyzer.winRate")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.winRate.toFixed(1)}%</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("analyzer.roi")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${stats.roi >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {stats.roi >= 0 ? "+" : ""}{stats.roi.toFixed(1)}%
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("analyzer.netProfitLoss")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${stats.netPL >= 0 ? "text-green-600" : "text-red-600"}`}>
                  {stats.netPL >= 0 ? "+" : ""}{stats.netPL.toFixed(2)} {currency}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("analyzer.totalStaked")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">{stats.totalStaked.toFixed(2)} {currency}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("analyzer.totalReturns")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">{stats.totalReturns.toFixed(2)} {currency}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {t("analyzer.avgOdds")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold">{stats.avgOdds.toFixed(2)}</div>
              </CardContent>
            </Card>
          </div>

          {chartData.length > 1 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("analyzer.bankrollEvolution")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="date" className="text-xs" tick={{ fontSize: 11 }} />
                      <YAxis className="text-xs" tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="balance"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
