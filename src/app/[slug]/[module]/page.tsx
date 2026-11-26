import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { GuideShell } from "@/components/GuideShell";
import { AccessView } from "@/components/modules/AccessView";
import { ContactsView } from "@/components/modules/ContactsView";
import { EmergencyView } from "@/components/modules/EmergencyView";
import { GettingHereView } from "@/components/modules/GettingHereView";
import { HouseView } from "@/components/modules/HouseView";
import { NearbyView } from "@/components/modules/NearbyView";
import { ReviewView } from "@/components/modules/ReviewView";
import { TipsView } from "@/components/modules/TipsView";
import { WifiView } from "@/components/modules/WifiView";
import { buildLocalizedHref, resolveLang } from "@/lib/i18n";
import { loadProperty } from "@/lib/property-loader";
import { isModuleVisible } from "@/lib/property-rules";
import { MODULE_IDS, type ModuleId } from "@/lib/schema";

interface ModulePageProps {
  params: Promise<{ slug: string; module: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function isKnownModuleId(value: string): value is ModuleId {
  return (MODULE_IDS as readonly string[]).includes(value);
}

export async function generateMetadata({
  params,
  searchParams,
}: ModulePageProps): Promise<Metadata> {
  const { slug, module: moduleSlug } = await params;
  const query = await searchParams;
  const bundle = loadProperty(slug);

  if (!bundle || !isKnownModuleId(moduleSlug)) {
    return { title: "404 — Guest Guide Lab" };
  }

  const lang = resolveLang(query.lang);
  const t = bundle.translations[lang];
  const modT = t.modules[moduleSlug];

  return {
    title: `${modT.title} — ${bundle.config.property.brandName}`,
    description: modT.intro,
  };
}

export default async function PropertyModulePage({ params, searchParams }: ModulePageProps) {
  const { slug, module: moduleSlug } = await params;
  const query = await searchParams;
  const bundle = loadProperty(slug);

  if (!bundle) {
    notFound();
  }

  const lang = resolveLang(query.lang);

  // Legacy route redirect: /<slug>/assistenza -> /<slug>/contatti?lang=...
  if (moduleSlug === "assistenza") {
    redirect(buildLocalizedHref(`/${bundle.config.property.slug}/contatti`, lang, query));
  }

  if (!isKnownModuleId(moduleSlug)) {
    notFound();
  }

  const { config, translations } = bundle;

  // Disabled or empty module redirects back to property home preserving language
  if (!isModuleVisible(moduleSlug, config)) {
    redirect(buildLocalizedHref(`/${config.property.slug}`, lang));
  }

  const t = translations[lang];

  return (
    <GuideShell config={config} t={t} lang={lang} showBackToHome={true}>
      {moduleSlug === "come-arrivare" && <GettingHereView config={config} t={t} />}
      {moduleSlug === "accesso" && <AccessView config={config} t={t} />}
      {moduleSlug === "wifi" && <WifiView config={config} t={t} />}
      {moduleSlug === "la-casa" && <HouseView config={config} t={t} />}
      {moduleSlug === "dintorni" && <NearbyView config={config} t={t} />}
      {moduleSlug === "consigli" && <TipsView config={config} t={t} />}
      {moduleSlug === "emergenze" && <EmergencyView config={config} t={t} />}
      {moduleSlug === "contatti" && <ContactsView config={config} t={t} lang={lang} />}
      {moduleSlug === "recensione" && <ReviewView config={config} t={t} />}
    </GuideShell>
  );
}
