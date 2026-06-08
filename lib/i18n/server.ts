import { cookies } from "next/headers";
import { translations, type Locale, type T } from "./translations";

export async function getTranslations(): Promise<{ t: T; locale: Locale }> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("locale")?.value;
  const locale: Locale =
    raw === "en" || raw === "fr" ? (raw as Locale) : "en";
  return { t: translations[locale], locale };
}
