import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useAuthStore } from "@/store/useAuthStore";
import { useBankrollStore } from "@/store/useBankrollStore";
import { useBetStore } from "@/store/useBetStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Receipt } from "lucide-react";
import type { BetResult } from "@/types/bet";

const RESULT_VARIANT: Record<BetResult, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  won: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  lost: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  void: "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400",
  cashout: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
};

export function BetListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { bankrolls, fetchBankrolls } = useBankrollStore();
  const { bets, loading, selectedBankrollId, setSelectedBankrollId, fetchBets } = useBetStore();

  useEffect(() => {
    if (user) {
      fetchBankrolls(user.id);
    }
  }, [user, fetchBankrolls]);

  useEffect(() => {
    if (bankrolls.length > 0 && !selectedBankrollId) {
      setSelectedBankrollId(bankrolls[0].id);
    }
  }, [bankrolls, selectedBankrollId, setSelectedBankrollId]);

  useEffect(() => {
    if (selectedBankrollId) {
      fetchBets(selectedBankrollId);
    }
  }, [selectedBankrollId, fetchBets]);

  const selectedBankroll = bankrolls.find((b) => b.id === selectedBankrollId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("bet.title")}</h1>
        <Button
          onClick={() => navigate(`/bets/new?bankroll=${selectedBankrollId || ""}`)}
          disabled={!selectedBankrollId}
        >
          <Plus className="mr-2 h-4 w-4" />
          {t("bet.create")}
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <label className="text-sm font-medium">{t("bet.selectBankroll")}</label>
        <select
          value={selectedBankrollId || ""}
          onChange={(e) => setSelectedBankrollId(e.target.value || null)}
          className="flex h-8 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {bankrolls.length === 0 && (
            <option value="">{t("bankroll.noBankrolls")}</option>
          )}
          {bankrolls.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} ({b.current_balance.toFixed(2)} {b.currency})
            </option>
          ))}
        </select>
      </div>

      {!selectedBankrollId ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Receipt className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">{t("bet.noBankrollSelected")}</p>
        </div>
      ) : loading ? (
        <p className="text-muted-foreground">{t("common.loading")}</p>
      ) : bets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Receipt className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">{t("bet.noBets")}</p>
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("bet.date")}</TableHead>
                <TableHead>{t("bet.description")}</TableHead>
                <TableHead>{t("bet.betType")}</TableHead>
                <TableHead>{t("bet.direction")}</TableHead>
                <TableHead className="text-right">{t("bet.stake")}</TableHead>
                <TableHead className="text-right">{t("bet.odds")}</TableHead>
                <TableHead className="text-right">{t("bet.potentialGain")}</TableHead>
                <TableHead>{t("bet.result")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bets.map((bet) => (
                <TableRow key={bet.id}>
                  <TableCell className="text-sm">
                    {new Date(bet.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="max-w-48 truncate">
                    {bet.description || "—"}
                  </TableCell>
                  <TableCell>{t(`bet.types.${bet.bet_type}`)}</TableCell>
                  <TableCell>{t(`bet.directions.${bet.bet_direction}`)}</TableCell>
                  <TableCell className="text-right font-medium">
                    {bet.stake.toFixed(2)} {selectedBankroll?.currency}
                  </TableCell>
                  <TableCell className="text-right">{bet.odds.toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    {bet.potential_gain?.toFixed(2) ?? "—"} {selectedBankroll?.currency}
                  </TableCell>
                  <TableCell>
                    <Badge className={RESULT_VARIANT[(bet.result ?? "pending") as BetResult]}>
                      {t(`bet.results.${bet.result ?? "pending"}`)}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
