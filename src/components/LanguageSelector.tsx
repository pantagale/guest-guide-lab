"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { buildLocalizedHref, SUPPORTED_LANGS, type Lang } from "@/lib/i18n";
import type { PropertyTranslation } from "@/lib/schema";

interface LanguageSelectorProps {
  currentLang: Lang;
  labels: PropertyTranslation["common"]["languages"];
  ariaLabel: string;
}

export function LanguageSelector({ currentLang, labels, ariaLabel }: LanguageSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [currentHash, setCurrentHash] = useState("");

  useEffect(() => {
    if (document.documentElement.lang !== currentLang) {
      document.documentElement.lang = currentLang;
    }
  }, [currentLang]);

  useEffect(() => {
    const syncHash = () => {
      setCurrentHash(window.location.hash || "");
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    window.addEventListener("guide-hash-change", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
      window.removeEventListener("guide-hash-change", syncHash);
    };
  }, [pathname, searchParams]);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, targetLang: Lang) => {
    // Allow native browser behavior for modified clicks (new tab, window, etc.)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    const liveHash = typeof window !== "undefined" ? window.location.hash : currentHash;
    const params = new URLSearchParams(searchParams.toString());
    const href = buildLocalizedHref(pathname, targetLang, params, liveHash);

    if (targetLang === currentLang) {
      return;
    }

    router.replace(href, { scroll: false });
  };

  const baseParams = new URLSearchParams(searchParams.toString());

  return (
    <nav aria-label={ariaLabel} className="shrink-0">
      <ul className="inline-flex items-center rounded-lg border border-[#d4d4d4] bg-white p-0.5">
        {SUPPORTED_LANGS.map((langCode) => {
          const isCurrent = langCode === currentLang;
          const langInfo = labels[langCode];
          const href = buildLocalizedHref(pathname, langCode, baseParams, currentHash);

          return (
            <li key={langCode}>
              <a
                href={href}
                hrefLang={langCode}
                aria-label={`${langInfo.name} (${langInfo.short})`}
                aria-current={isCurrent ? "page" : undefined}
                onClick={(event) => handleClick(event, langCode)}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md px-2 text-sm tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#111111] ${
                  isCurrent
                    ? "bg-[#f0f0f0] font-bold text-[#111111] underline decoration-2 underline-offset-4"
                    : "font-medium text-[#4a4a4a] hover:bg-[#f5f5f5] hover:text-[#111111]"
                }`}
              >
                {langInfo.short}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
