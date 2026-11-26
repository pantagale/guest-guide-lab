import type { ModuleId, PropertyConfig, PropertyTranslation } from "./schema";

export function isModuleVisible(moduleId: ModuleId, config: PropertyConfig): boolean {
  const entry = config.modules.find((mod) => mod.id === moduleId);
  if (!entry || !entry.enabled) {
    return false;
  }
  if (moduleId === "consigli") {
    return config.tips.items.length > 0;
  }
  return true;
}

export function getVisibleModules(config: PropertyConfig): ModuleId[] {
  return config.modules
    .filter((mod) => isModuleVisible(mod.id, config))
    .map((mod) => mod.id);
}

export function isHouseSectionVisible(
  section: PropertyConfig["house"]["sections"][number],
  translation: PropertyTranslation["house"]["sections"][string] | undefined,
  config: PropertyConfig,
): boolean {
  if (!translation) {
    return false;
  }
  const hasBody = translation.body.trim().length > 0;
  const hasNote = Boolean(translation.note && translation.note.trim().length > 0);
  const hasExtra = Boolean(
    translation.extra && translation.extra.some((item) => item.trim().length > 0),
  );
  const hasValidVideo = Boolean(section.videoId && section.videoId in config.media.videos);
  const hasValidMap = Boolean(section.mapId && section.mapId in config.mapsCatalog);

  return hasBody || hasNote || hasExtra || hasValidVideo || hasValidMap;
}

export interface NearbyPlaceItem {
  id: string;
  recommended: boolean;
  mapId: string;
}

export function sortNearbyPlaces<T extends NearbyPlaceItem>(places: readonly T[]): T[] {
  const recommended: T[] = [];
  const regular: T[] = [];

  for (const place of places) {
    if (place.recommended) {
      recommended.push(place);
    } else {
      regular.push(place);
    }
  }

  return [...recommended, ...regular];
}

export function getVisibleNearbyCategories(config: PropertyConfig) {
  return config.nearby.categories.filter((category) => category.places.length > 0);
}

export function formatDemoAddress(config: PropertyConfig, t: PropertyTranslation): string {
  const { street, city } = config.property.address;
  return `${street}, ${city} — ${t.common.addressDemoSuffix}`;
}

export function formatTemplate(template: string, values: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(values)) {
    result = result.replaceAll(`{${key}}`, value);
  }
  return result;
}

export function requireTranslationEntry<T>(value: T | undefined, keyPath: string): T {
  if (value === undefined) {
    throw new Error(`Missing required translation entry: ${keyPath}`);
  }
  return value;
}
