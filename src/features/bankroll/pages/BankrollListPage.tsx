import { useTranslation } from "react-i18next";

export function BankrollListPage() {
  const { t } = useTranslation();

  return (
    <div>
      <h1 className="text-2xl font-bold">{t("bankroll.title")}</h1>
      <p className="mt-2 text-muted-foreground">Coming soon...</p>
    </div>
  );
}
