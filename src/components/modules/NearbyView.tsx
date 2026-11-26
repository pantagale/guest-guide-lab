import { ExternalMapsLink } from "@/components/ActionButton";
import { ExclusiveAccordion, type AccordionItem } from "@/components/ExclusiveAccordion";
import { ModuleHeader } from "@/components/ModuleHeader";
import {
  formatTemplate,
  getVisibleNearbyCategories,
  requireTranslationEntry,
  sortNearbyPlaces,
} from "@/lib/property-rules";
import type { PropertyConfig, PropertyTranslation } from "@/lib/schema";

interface NearbyViewProps {
  config: PropertyConfig;
  t: PropertyTranslation;
}

export function NearbyView({ config, t }: NearbyViewProps) {
  const mod = t.modules.dintorni;
  const visibleCategories = getVisibleNearbyCategories(config);

  const items: AccordionItem[] = visibleCategories.map((category) => {
    const categoryT = requireTranslationEntry(
      t.nearby.categories[category.id],
      `nearby.categories.${category.id}`,
    );
    const sortedPlaces = sortNearbyPlaces(category.places);

    return {
      id: category.id,
      title: categoryT.title,
      content: (
        <ul className="space-y-3">
          {sortedPlaces.map((place) => {
            const placeT = requireTranslationEntry(
              categoryT.places[place.id],
              `nearby.categories.${category.id}.places.${place.id}`,
            );
            const mapUrl = config.mapsCatalog[place.mapId];
            const accessibleMapLabel = formatTemplate(t.nearby.mapsAriaTemplate, {
              name: placeT.name,
            });

            return (
              <li
                key={place.id}
                data-place-id={place.id}
                data-recommended={place.recommended ? "true" : "false"}
                className="space-y-2.5 rounded-lg border border-[#d4d4d4] bg-[#fafafa] p-3.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold leading-snug text-[#111111]">
                    {placeT.name}
                  </h3>
                  {place.recommended && (
                    <span className="inline-flex items-center rounded-full border border-[#111111] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#111111]">
                      {t.common.recommendedBadge}
                    </span>
                  )}
                </div>

                <p className="text-sm leading-relaxed text-[#333333]">{placeT.description}</p>

                {mapUrl && (
                  <div className="pt-0.5">
                    <ExternalMapsLink
                      href={mapUrl}
                      label={t.common.openInMaps}
                      accessibleLabel={accessibleMapLabel}
                      newTabSuffix={t.common.openInNewTabSuffix}
                      className="w-full sm:w-auto"
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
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
