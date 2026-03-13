import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useAuthStore } from "@/store/useAuthStore";
import { useBankrollStore } from "@/store/useBankrollStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Wallet } from "lucide-react";

const CURRENCIES = ["EUR", "USD", "GBP", "CHF"];

export function BankrollListPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { bankrolls, loading, fetchBankrolls, createBankroll } = useBankrollStore();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [capital, setCapital] = useState("");
  const [currency, setCurrency] = useState("EUR");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      fetchBankrolls(user.id);
    }
  }, [user, fetchBankrolls]);

  const resetForm = () => {
    setName("");
    setCapital("");
    setCurrency("EUR");
    setDescription("");
    setError("");
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name || !capital) {
      setError(t("auth.error.requiredField"));
      return;
    }

    const capitalNum = parseFloat(capital);
    if (isNaN(capitalNum) || capitalNum <= 0) {
      setError(t("auth.error.requiredField"));
      return;
    }

    try {
      await createBankroll(
        user!.id,
        name,
        capitalNum,
        currency,
        description || undefined
      );
      resetForm();
      setOpen(false);
    } catch {
      setError(t("auth.error.generic"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t("bankroll.title")}</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                {t("bankroll.create")}
              </Button>
            }
          />
          <DialogContent>
            <form onSubmit={handleCreate}>
              <DialogHeader>
                <DialogTitle>{t("bankroll.create")}</DialogTitle>
                <DialogDescription>{""}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {error && (
                  <p className="text-sm text-destructive text-center">{error}</p>
                )}
                <div className="space-y-2">
                  <Label htmlFor="br-name">{t("bankroll.name")}</Label>
                  <Input
                    id="br-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoFocus
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="br-capital">{t("bankroll.capital")}</Label>
                  <Input
                    id="br-capital"
                    type="number"
                    step="0.01"
                    min="0"
                    value={capital}
                    onChange={(e) => setCapital(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="br-currency">{t("bankroll.currency")}</Label>
                  <select
                    id="br-currency"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="br-desc">{t("bankroll.description")}</Label>
                  <Input
                    id="br-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={loading}>
                  {loading ? t("common.loading") : t("common.save")}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading && bankrolls.length === 0 ? (
        <p className="text-muted-foreground">{t("common.loading")}</p>
      ) : bankrolls.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Wallet className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="text-muted-foreground">{t("bankroll.noBankrolls")}</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bankrolls.map((br) => (
            <Link key={br.id} to={`/bankrolls/${br.id}`}>
              <Card className="hover:border-primary/50 transition-colors cursor-pointer">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">{br.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {br.current_balance.toFixed(2)} {br.currency}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t("bankroll.capital")}: {br.initial_capital.toFixed(2)} {br.currency}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
