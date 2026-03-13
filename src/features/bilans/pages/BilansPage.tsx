import { useTranslation } from "react-i18next";

export function BilansPage() {
  const { t } = useTranslation();

  return (
    <div>
      <h1 className="text-2xl font-bold">{t("nav.bilans")}</h1>
      <p className="mt-2 text-muted-foreground">Coming soon...</p>
    </div>
  );
}
