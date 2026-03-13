import { useState, useMemo, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";
import { useAuthStore } from "@/store/useAuthStore";
import { useBankrollStore } from "@/store/useBankrollStore";
import { useBetStore } from "@/store/useBetStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";

export function BetFormPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useAuthStore((s) => s.user);
  const { bankrolls } = useBankrollStore();
  const { createBet, loading } = useBetStore();

  const [bankrollId, setBankrollId] = useState(searchParams.get("bankroll") || "");
  const [betType, setBetType] = useState("simple");
  const [betDirection, setBetDirection] = useState("back");
  const [stake, setStake] = useState("");
  const [odds, setOdds] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const potentialGain = useMemo(() => {
    const s = parseFloat(stake);
    const o = parseFloat(odds);
    if (!isNaN(s) && !isNaN(o) && s > 0 && o > 0) {
      return (s * o).toFixed(2);
    }
    return "—";
  }, [stake, odds]);

  const selectedBankroll = bankrolls.find((b) => b.id === bankrollId);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!bankrollId || !stake || !odds) {
      setError(t("auth.error.requiredField"));
      return;
    }

    const stakeNum = parseFloat(stake);
    const oddsNum = parseFloat(odds);

    if (isNaN(stakeNum) || stakeNum <= 0 || isNaN(oddsNum) || oddsNum <= 0) {
      setError(t("auth.error.requiredField"));
      return;
    }

    try {
      await createBet({
        bankrollId,
        userId: user!.id,
        betType,
        betDirection,
        stake: stakeNum,
        odds: oddsNum,
        description: description || undefined,
      });
      navigate("/bets");
    } catch {
      setError(t("auth.error.generic"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate("/bets")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("bet.title")}
        </Button>
        <h1 className="text-2xl font-bold">{t("bet.create")}</h1>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>{t("bet.create")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <div className="space-y-2">
              <Label htmlFor="bet-bankroll">{t("bet.selectBankroll")}</Label>
              <select
                id="bet-bankroll"
                value={bankrollId}
                onChange={(e) => setBankrollId(e.target.value)}
                className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">{t("bet.selectBankroll")}</option>
                {bankrolls.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.current_balance.toFixed(2)} {b.currency})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bet-type">{t("bet.betType")}</Label>
                <select
                  id="bet-type"
                  value={betType}
                  onChange={(e) => setBetType(e.target.value)}
                  className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="simple">{t("bet.types.simple")}</option>
                  <option value="combined">{t("bet.types.combined")}</option>
                  <option value="system">{t("bet.types.system")}</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bet-direction">{t("bet.direction")}</Label>
                <select
                  id="bet-direction"
                  value={betDirection}
                  onChange={(e) => setBetDirection(e.target.value)}
                  className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="back">{t("bet.directions.back")}</option>
                  <option value="lay">{t("bet.directions.lay")}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="bet-stake">{t("bet.stake")}</Label>
                <Input
                  id="bet-stake"
                  type="number"
                  step="0.01"
                  min="0"
                  value={stake}
                  onChange={(e) => setStake(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bet-odds">{t("bet.odds")}</Label>
                <Input
                  id="bet-odds"
                  type="number"
                  step="0.01"
                  min="1"
                  value={odds}
                  onChange={(e) => setOdds(e.target.value)}
                />
              </div>
            </div>

            <div className="rounded-lg bg-muted p-3 text-sm">
              <span className="text-muted-foreground">{t("bet.potentialGain")}:</span>{" "}
              <span className="font-bold text-lg">
                {potentialGain} {selectedBankroll?.currency || ""}
              </span>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bet-desc">{t("bet.description")}</Label>
              <Input
                id="bet-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={loading}>
                {loading ? t("common.loading") : t("common.save")}
              </Button>
              <Button type="button" variant="outline" onClick={() => navigate("/bets")}>
                {t("common.cancel")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
