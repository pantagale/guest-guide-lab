import { redirect } from "next/navigation";
import { buildLocalizedHref, resolveLang } from "@/lib/i18n";

interface RootPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function RootPage({ searchParams }: RootPageProps) {
  const params = await searchParams;
  const hasExplicitLang = typeof params.lang === "string" && params.lang.trim().length > 0;
  if (hasExplicitLang) {
    const lang = resolveLang(params.lang);
    redirect(buildLocalizedHref("/demo", lang, params));
  }
  redirect("/demo");
}
