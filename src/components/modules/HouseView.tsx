import { ExternalMapsLink } from "@/components/ActionButton";
import { ExclusiveAccordion, type AccordionItem } from "@/components/ExclusiveAccordion";
import { ModuleHeader } from "@/components/ModuleHeader";
import { VideoPlayerTrigger } from "@/components/VideoPlayerTrigger";
import { getVideoLabels, resolveVideoForKey } from "@/lib/page-helpers";
import { isHouseSectionVisible, requireTranslationEntry } from "@/lib/property-rules";
import type { PropertyConfig, PropertyTranslation } from "@/lib/schema";

interface HouseViewProps {
  config: PropertyConfig;
  t: PropertyTranslation;
}

export function HouseView({ config, t }: HouseViewProps) {
  const mod = t.modules["la-casa"];
  const videoLabels = getVideoLabels(t);

  const visibleItems: AccordionItem[] = [];

  for (const section of config.house.sections) {
    const sectionT = requireTranslationEntry(
      t.house.sections[section.id],
      `house.sections.${section.id}`,
    );

    if (!isHouseSectionVisible(section, sectionT, config)) {
      continue;
    }

    const video = resolveVideoForKey(section.videoId, section.id, config, t);
    const mapUrl = section.mapId ? config.mapsCatalog[section.mapId] : undefined;

    visibleItems.push({
      id: section.id,
      title: sectionT.title,
      content: (
        <div className="space-y-3.5">
          {sectionT.body.trim().length > 0 && (
            <p className="text-[15px] leading-relaxed text-[#222222]">{sectionT.body}</p>
          )}

          {sectionT.note && sectionT.note.trim().length > 0 && (
            <p className="rounded-lg border border-[#d4d4d4] bg-[#f5f5f5] px-3 py-2.5 text-sm leading-relaxed text-[#333333]">
              {sectionT.note}
            </p>
          )}

          {sectionT.extra && sectionT.extra.length > 0 && (
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#333333]">
              {sectionT.extra.map((line, index) => (
                <li key={`${section.id}-extra-${index}`}>{line}</li>
              ))}
            </ul>
          )}

          {video && (
            <div className="pt-1">
              <VideoPlayerTrigger
                src={video.src}
                orientation={video.orientation}
                title={video.title}
                labels={videoLabels}
              />
            </div>
          )}

          {mapUrl && (
            <div className="pt-1">
              <ExternalMapsLink
                href={mapUrl}
                label={sectionT.mapLabel ?? t.common.openInMaps}
                accessibleLabel={`${sectionT.mapLabel ?? t.common.openInMaps} — ${sectionT.title}`}
                newTabSuffix={t.common.openInNewTabSuffix}
                className="w-full sm:w-auto"
              />
            </div>
          )}
        </div>
      ),
    });
  }

  return (
    <div className="space-y-5">
      <ModuleHeader title={mod.title} intro={mod.intro} />
      <ExclusiveAccordion items={visibleItems} />
    </div>
  );
}
