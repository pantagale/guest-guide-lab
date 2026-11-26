"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronDownIcon } from "./Icons";

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
}

interface ExclusiveAccordionProps {
  items: AccordionItem[];
  headingLevel?: "h2" | "h3";
}

function readValidHash(validIds: Set<string>): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  const rawHash = window.location.hash.replace(/^#/, "");
  if (!rawHash) {
    return null;
  }
  let decoded = rawHash;
  try {
    decoded = decodeURIComponent(rawHash);
  } catch {
    decoded = rawHash;
  }
  return validIds.has(decoded) ? decoded : null;
}

export function ExclusiveAccordion({
  items,
  headingLevel = "h2",
}: ExclusiveAccordionProps) {
  const validIds = useMemo(() => new Set(items.map((item) => item.id)), [items]);
  const [openId, setOpenId] = useState<string | null>(null);

  const syncFromLocation = useCallback(
    (scrollIntoView: boolean) => {
      const matched = readValidHash(validIds);
      setOpenId(matched);
      if (matched && scrollIntoView) {
        window.requestAnimationFrame(() => {
          const el = document.getElementById(matched);
          el?.scrollIntoView({ block: "start", behavior: "auto" });
        });
      }
    },
    [validIds],
  );

  useEffect(() => {
    // Sync initial hash after mount (never during SSR)
    const frameId = window.requestAnimationFrame(() => {
      syncFromLocation(true);
    });

    const handleHashOrPop = () => {
      syncFromLocation(false);
    };

    window.addEventListener("hashchange", handleHashOrPop);
    window.addEventListener("popstate", handleHashOrPop);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("hashchange", handleHashOrPop);
      window.removeEventListener("popstate", handleHashOrPop);
    };
  }, [syncFromLocation]);

  const toggleItem = (itemId: string) => {
    const nextId = openId === itemId ? null : itemId;
    setOpenId(nextId);

    const url = new URL(window.location.href);
    url.hash = nextId ? `#${encodeURIComponent(nextId)}` : "";
    const nextRelativeUrl = `${url.pathname}${url.search}${url.hash}`;

    // Replace history entry while preserving Next.js App Router state
    window.history.replaceState(window.history.state, "", nextRelativeUrl);
    window.dispatchEvent(new Event("guide-hash-change"));
  };

  const HeadingTag = headingLevel;

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const triggerId = `accordion-trigger-${item.id}`;
        const panelId = `accordion-panel-${item.id}`;

        return (
          <section
            key={item.id}
            id={item.id}
            className="scroll-anchor overflow-hidden rounded-xl border border-[#d4d4d4] bg-white"
          >
            <HeadingTag className="m-0">
              <button
                id={triggerId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(item.id)}
                className="flex min-h-[52px] w-full items-center justify-between gap-3 bg-white px-4 py-3.5 text-left text-base font-semibold leading-snug text-[#111111] transition-colors hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#111111]"
              >
                <span>{item.title}</span>
                <ChevronDownIcon
                  className={`h-5 w-5 shrink-0 text-[#111111] transition-transform duration-150 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </HeadingTag>

            <div id={panelId} role="region" aria-labelledby={triggerId} hidden={!isOpen}>
              <div className="border-t border-[#e5e5e5] px-4 py-4">{item.content}</div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
