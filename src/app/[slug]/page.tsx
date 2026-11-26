import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideShell } from "@/components/GuideShell";
import { ModuleIcon } from "@/components/Icons";
import { buildLocalizedHref, resolveLang } from "@/lib/i18n";
import { loadProperty } from "@/lib/property-loader";
import { getVisibleModules } from "@/lib/property-rules";

interface PropertyHomeProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
  searchParams,
}: PropertyHomeProps): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  const bundle = loadProperty(slug);
  if (!bundle) {
    return { title: "404 — Guest Guide Lab" };
  }
  const lang = resolveLang(query.lang);
  const t = bundle.translations[lang];
  return {
    title: bundle.config.property.brandName,
    description: t.meta.siteDescription,
  };
}

export default async function PropertyHomePage({ params, searchParams }: PropertyHomeProps) {
  const { slug } = await params;
  const query = await searchParams;
  const bundle = loadProperty(slug);

  if (!bundle) {
    notFound();
  }

  const lang = resolveLang(query.lang);
  const { config, translations } = bundle;
  const t = translations[lang];
  const visibleModules = getVisibleModules(config);

  return (
    <GuideShell config={config} t={t} lang={lang} showBackToHome={false}>
      <div className="mb-5 space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
          {config.property.brandName}
        </h1>
        <p className="text-[15px] leading-relaxed text-[#4a4a4a]">{t.home.subtitle}</p>
      </div>

      <nav aria-label={t.home.gridLabel}>
        <ul
          data-testid="home-tile-grid"
          className="grid auto-rows-fr grid-cols-2 gap-4"
        >
          {visibleModules.map((moduleId) => {
            const modT = t.modules[moduleId];
            const href = buildLocalizedHref(`/${config.property.slug}/${moduleId}`, lang);

            return (
              <li key={moduleId} className="flex">
                <Link
                  href={href}
                  data-testid={`home-tile-${moduleId}`}
                  className="flex h-full min-h-[130px] w-full flex-col items-center justify-center gap-2.5 rounded-xl border border-[#111111]/20 bg-white px-3 py-4 text-center text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#f7f7f7] active:bg-[#efefef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                >
                  <ModuleIcon id={moduleId} className="h-14 w-14 shrink-0 text-[#111111]" />
                  <span className="text-base font-medium leading-snug text-[#111111] [overflow-wrap:anywhere]">
                    {modT.title}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </GuideShell>
  );
}
