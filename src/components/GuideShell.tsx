import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { buildLocalizedHref, type Lang } from "@/lib/i18n";
import type { PropertyConfig, PropertyTranslation } from "@/lib/schema";
import { ArrowLeftIcon } from "./Icons";
import { LanguageSelector } from "./LanguageSelector";

interface GuideShellProps {
  config: PropertyConfig;
  t: PropertyTranslation;
  lang: Lang;
  showBackToHome?: boolean;
  children: ReactNode;
}

export function GuideShell({
  config,
  t,
  lang,
  showBackToHome = false,
  children,
}: GuideShellProps) {
  const homeHref = buildLocalizedHref(`/${config.property.slug}`, lang);

  return (
    <div id="guide-page-shell" className="min-h-dvh bg-white text-[#111111]">
      <header className="sticky top-0 z-10 border-b border-[#d4d4d4] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto w-full max-w-[560px] px-4 py-2">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
            <Link
              href={homeHref}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg pr-1 text-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              {/* Local original SVG logo stored in public/properties/demo/images/logo.svg */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={config.property.logoPath}
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 shrink-0"
              />
              <span className="text-sm font-semibold tracking-tight whitespace-nowrap">
                {config.property.brandName}
              </span>
            </Link>

            <Suspense fallback={<div className="h-[46px] w-[180px]" aria-hidden="true" />}>
              <LanguageSelector
                currentLang={lang}
                labels={t.common.languages}
                ariaLabel={t.common.languageSwitcherLabel}
              />
            </Suspense>
          </div>

          <p
            data-testid="demo-banner"
            className="mt-1.5 rounded-md border border-[#d4d4d4] bg-[#f5f5f5] px-2.5 py-1 text-xs font-medium text-[#333333]"
          >
            {t.common.demoBadge}
          </p>
        </div>
      </header>

      <main
        className={`mx-auto w-full max-w-[560px] px-4 pt-5 ${
          showBackToHome ? "pb-28" : "pb-10"
        }`}
      >
        {children}
      </main>

      {showBackToHome && (
        <div
          data-testid="back-to-home-bar"
          className="safe-bottom-bar fixed inset-x-0 bottom-0 z-20 border-t border-[#d4d4d4] bg-white/95 px-4 pt-3 backdrop-blur-xs"
        >
          <div className="mx-auto w-full max-w-[560px]">
            <Link
              href={homeHref}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-[#111111] bg-white px-4 py-2.5 text-[15px] font-medium text-[#111111] transition-colors hover:bg-[#f5f5f5] active:bg-[#ebebeb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              <ArrowLeftIcon className="h-4 w-4 shrink-0" />
              <span>{t.common.backToHome}</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
