import { ExternalMapsLink, actionClassName } from "@/components/ActionButton";
import { ModuleHeader } from "@/components/ModuleHeader";
import { requireTranslationEntry } from "@/lib/property-rules";
import type { PropertyConfig, PropertyTranslation } from "@/lib/schema";

interface GettingHereViewProps {
  config: PropertyConfig;
  t: PropertyTranslation;
}

export function GettingHereView({ config, t }: GettingHereViewProps) {
  const mod = t.modules["come-arrivare"];

  return (
    <div className="space-y-5">
      <ModuleHeader title={mod.title} intro={mod.intro} />

      <p className="rounded-xl border border-[#d4d4d4] bg-[#f5f5f5] p-3.5 text-sm leading-relaxed text-[#333333]">
        {t.gettingHere.mapsDemoNote}
      </p>

      <div className="space-y-4">
        {config.gettingHere.blocks.map((block) => {
          const blockT = requireTranslationEntry(
            t.gettingHere.blocks[block.id],
            `gettingHere.blocks.${block.id}`,
          );
          const mapUrl = config.mapsCatalog[block.mapId];
          const transitUrl = block.transitMapId ? config.mapsCatalog[block.transitMapId] : null;

          return (
            <section
              key={block.id}
              id={block.id}
              className="scroll-anchor space-y-3.5 rounded-xl border border-[#d4d4d4] bg-white p-4"
            >
              <h2 className="text-lg font-semibold leading-snug text-[#111111]">
                {blockT.title}
              </h2>
              <p className="text-[15px] leading-relaxed text-[#333333]">{blockT.description}</p>

              <div className="flex flex-col gap-2.5 pt-1">
                {mapUrl && (
                  <ExternalMapsLink
                    href={mapUrl}
                    label={blockT.mapLabel}
                    accessibleLabel={blockT.mapAria}
                    newTabSuffix={t.common.openInNewTabSuffix}
                    className="w-full"
                  />
                )}

                {transitUrl && blockT.transitLabel && blockT.transitAria && (
                  <ExternalMapsLink
                    href={transitUrl}
                    label={blockT.transitLabel}
                    accessibleLabel={blockT.transitAria}
                    newTabSuffix={t.common.openInNewTabSuffix}
                    showPin={false}
                    className="w-full"
                  />
                )}

                {block.showTerminiJump && (
                  <a
                    href="#termini"
                    className={actionClassName("secondary", "w-full")}
                  >
                    {t.gettingHere.jumpToTermini}
                  </a>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
