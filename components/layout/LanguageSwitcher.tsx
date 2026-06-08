"use client";

import { useLocale } from "@/lib/i18n/context";
import { Button } from "@/components/ui/button";

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLocale(locale === "en" ? "fr" : "en")}
      className="font-semibold text-sm px-2 min-w-[2.5rem]"
      aria-label="Switch language"
    >
      {locale === "en" ? "FR" : "EN"}
    </Button>
  );
}
