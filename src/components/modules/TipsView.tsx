import { ExternalMapsLink } from "@/components/ActionButton";
import { ExclusiveAccordion, type AccordionItem } from "@/components/ExclusiveAccordion";
import { ModuleHeader } from "@/components/ModuleHeader";
import { formatTemplate, requireTranslationEntry } from "@/lib/property-rules";
import type { PropertyConfig, PropertyTranslation } from "@/lib/schema";

interface TipsViewProps {
  config: PropertyConfig;
  t: PropertyTranslation;
}

export function TipsView({ config, t }: TipsViewProps) {
  const mod = t.modules.consigli;

  const items: AccordionItem[] = config.tips.items.map((tip) => {
    const tipT = requireTranslationEntry(t.tips.items[tip.id], `tips.items.${tip.id}`);
    const mapUrl = config.mapsCatalog[tip.mapId];
    const accessibleMapLabel = formatTemplate(t.tips.mapsAriaTemplate, {
      name: tipT.name,
    });

    return {
      id: tip.id,
      title: tipT.name,
      content: (
        <div className="space-y-3.5">
          <p className="text-[15px] leading-relaxed text-[#222222]">{tipT.description}</p>
          {mapUrl && (
            <ExternalMapsLink
              href={mapUrl}
              label={t.common.openInMaps}
              accessibleLabel={accessibleMapLabel}
              newTabSuffix={t.common.openInNewTabSuffix}
              className="w-full sm:w-auto"
            />
          )}
        </div>
      ),
    };
  });

  return (
    <div className="space-y-5">
      <ModuleHeader title={mod.title} intro={mod.intro} />
      <ExclusiveAccordion items={items} />
    </div>
  );
}
