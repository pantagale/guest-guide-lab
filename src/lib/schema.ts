import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { SUPPORTED_LANGS, type Lang } from "./i18n";

export const MODULE_IDS = [
  "come-arrivare",
  "accesso",
  "wifi",
  "la-casa",
  "dintorni",
  "consigli",
  "emergenze",
  "contatti",
  "recensione",
] as const;

export type ModuleId = (typeof MODULE_IDS)[number];

export function isAllowedExternalUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isAllowedAssetPath(value: string): boolean {
  if (!value.startsWith("/properties/")) {
    return false;
  }
  if (value.includes("..") || value.includes("\\") || value.includes("?") || value.includes("#")) {
    return false;
  }
  return /^\/properties\/[a-z0-9/_.-]+$/i.test(value);
}

const nonEmptyString = z.string().trim().min(1);
const stableIdSchema = z
  .string()
  .trim()
  .min(1)
  .regex(/^[a-zA-Z0-9-]+$/, "ID must contain only letters, digits, and hyphens");

const externalHttpsUrlSchema = z
  .string()
  .trim()
  .refine(isAllowedExternalUrl, "URL must be a valid https:// URL");

const assetPathSchema = z
  .string()
  .trim()
  .refine(isAllowedAssetPath, "Asset path must be a safe /properties/... path");

export const propertyConfigSchema = z.object({
  property: z.object({
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, digits, and hyphens"),
    brandName: nonEmptyString,
    logoPath: assetPathSchema,
    address: z.object({
      street: nonEmptyString,
      city: nonEmptyString,
      floor: nonEmptyString,
    }),
  }),
  modules: z
    .array(
      z.object({
        id: z.enum(MODULE_IDS),
        enabled: z.boolean(),
      }),
    )
    .length(MODULE_IDS.length),
  media: z.object({
    videos: z.record(
      stableIdSchema,
      z.object({
        src: assetPathSchema,
        orientation: z.enum(["vertical", "horizontal"]),
      }),
    ),
  }),
  mapsCatalog: z.record(stableIdSchema, externalHttpsUrlSchema),
  gettingHere: z.object({
    blocks: z.array(
      z.object({
        id: stableIdSchema,
        mapId: stableIdSchema,
        transitMapId: stableIdSchema.optional(),
        showTerminiJump: z.boolean().optional(),
      }),
    ),
  }),
  access: z.object({
    steps: z.array(
      z.object({
        id: stableIdSchema,
        videoId: stableIdSchema.optional(),
      }),
    ),
  }),
  wifi: z.object({
    ssid: nonEmptyString,
    password: nonEmptyString,
    modemVideoId: stableIdSchema.optional(),
  }),
  house: z.object({
    sections: z.array(
      z.object({
        id: stableIdSchema,
        videoId: stableIdSchema.optional(),
        mapId: stableIdSchema.optional(),
      }),
    ),
  }),
  nearby: z.object({
    categories: z.array(
      z.object({
        id: stableIdSchema,
        places: z.array(
          z.object({
            id: stableIdSchema,
            recommended: z.boolean(),
            mapId: stableIdSchema,
          }),
        ),
      }),
    ),
  }),
  tips: z.object({
    items: z.array(
      z.object({
        id: stableIdSchema,
        mapId: stableIdSchema,
      }),
    ),
  }),
  emergency: z.object({
    number: z
      .string()
      .trim()
      .regex(/^[0-9]{3,6}$/, "Emergency number must contain only digits"),
    demoMode: z.boolean(),
  }),
  review: z.object({
    demoMode: z.boolean(),
    reviewUrl: externalHttpsUrlSchema.nullable(),
  }),
});

export type PropertyConfig = z.infer<typeof propertyConfigSchema>;

const languageLabelSchema = z.object({
  short: nonEmptyString,
  name: nonEmptyString,
});

const houseSectionTranslationSchema = z.object({
  title: nonEmptyString,
  body: z.string(),
  note: z.string().optional(),
  extra: z.array(nonEmptyString).optional(),
  mapLabel: nonEmptyString.optional(),
});

export const propertyTranslationSchema = z.object({
  meta: z.object({
    siteDescription: nonEmptyString,
  }),
  common: z.object({
    demoBadge: nonEmptyString,
    backToHome: nonEmptyString,
    openInMaps: nonEmptyString,
    openInNewTabSuffix: nonEmptyString,
    watchVideo: nonEmptyString,
    close: nonEmptyString,
    cancel: nonEmptyString,
    recommendedBadge: nonEmptyString,
    languageSwitcherLabel: nonEmptyString,
    languages: z.object({
      it: languageLabelSchema,
      en: languageLabelSchema,
      es: languageLabelSchema,
      fr: languageLabelSchema,
    }),
    addressDemoSuffix: nonEmptyString,
    floorLabel: nonEmptyString,
    floorExampleValue: nonEmptyString,
    cityLabel: nonEmptyString,
    addressLabel: nonEmptyString,
    notFoundTitle: nonEmptyString,
    notFoundBody: nonEmptyString,
    notFoundAction: nonEmptyString,
  }),
  video: z.object({
    demoDisclaimer: nonEmptyString,
    closeLabel: nonEmptyString,
    errorMessage: nonEmptyString,
    openFileFallback: nonEmptyString,
    titles: z.record(stableIdSchema, nonEmptyString),
  }),
  home: z.object({
    subtitle: nonEmptyString,
    gridLabel: nonEmptyString,
  }),
  modules: z.record(
    z.enum(MODULE_IDS),
    z.object({
      title: nonEmptyString,
      intro: nonEmptyString,
    }),
  ),
  gettingHere: z.object({
    mapsDemoNote: nonEmptyString,
    jumpToTermini: nonEmptyString,
    blocks: z.record(
      stableIdSchema,
      z.object({
        title: nonEmptyString,
        description: nonEmptyString,
        mapLabel: nonEmptyString,
        mapAria: nonEmptyString,
        transitLabel: nonEmptyString.optional(),
        transitAria: nonEmptyString.optional(),
      }),
    ),
  }),
  access: z.object({
    codesNotice: nonEmptyString,
    steps: z.record(
      stableIdSchema,
      z.object({
        title: nonEmptyString,
        body: nonEmptyString,
      }),
    ),
  }),
  wifi: z.object({
    networkLabel: nonEmptyString,
    passwordLabel: nonEmptyString,
    copyButton: nonEmptyString,
    copiedButton: nonEmptyString,
    copiedAnnouncement: nonEmptyString,
    copyError: nonEmptyString,
    modemWarningTitle: nonEmptyString,
    modemWarningBody: nonEmptyString,
  }),
  house: z.object({
    sections: z.record(stableIdSchema, houseSectionTranslationSchema),
  }),
  nearby: z.object({
    mapsAriaTemplate: nonEmptyString,
    categories: z.record(
      stableIdSchema,
      z.object({
        title: nonEmptyString,
        places: z.record(
          stableIdSchema,
          z.object({
            name: nonEmptyString,
            description: nonEmptyString,
          }),
        ),
      }),
    ),
  }),
  tips: z.object({
    mapsAriaTemplate: nonEmptyString,
    items: z.record(
      stableIdSchema,
      z.object({
        name: nonEmptyString,
        description: nonEmptyString,
      }),
    ),
  }),
  emergency: z.object({
    scopeWarning: nonEmptyString,
    numberLabel: nonEmptyString,
    addressCardTitle: nonEmptyString,
    callButton: nonEmptyString,
    noJsNotice: nonEmptyString,
    dialog: z.object({
      title: nonEmptyString,
      description: nonEmptyString,
      realDescription: nonEmptyString,
      confirmButton: nonEmptyString,
      demoConfirmedTitle: nonEmptyString,
      demoConfirmedBody: nonEmptyString,
      closeAfterDemo: nonEmptyString,
    }),
  }),
  contacts: z.object({
    groupTitle: nonEmptyString,
    groupBody: nonEmptyString,
    responseNote: nonEmptyString,
    emergencyTitle: nonEmptyString,
    emergencyBody: nonEmptyString,
    emergencyAction: nonEmptyString,
  }),
  review: z.object({
    heading: nonEmptyString,
    paragraph1: nonEmptyString,
    paragraph2: nonEmptyString,
    demoButton: nonEmptyString,
    realButton: nonEmptyString,
    demoConfirmedTitle: nonEmptyString,
    demoConfirmedBody: nonEmptyString,
    feedbackTitle: nonEmptyString,
    feedbackBody: nonEmptyString,
  }),
});

export type PropertyTranslation = z.infer<typeof propertyTranslationSchema>;

export interface ValidatedPropertyBundle {
  config: PropertyConfig;
  translations: Record<Lang, PropertyTranslation>;
}

export class PropertyValidationError extends Error {
  readonly issues: string[];

  constructor(slug: string, issues: string[]) {
    super(`Invalid property configuration for "${slug}":\n- ${issues.join("\n- ")}`);
    this.name = "PropertyValidationError";
    this.issues = issues;
  }
}

function collectDuplicateIds(ids: string[], scope: string, errors: string[]): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) {
      errors.push(`Duplicate ID "${id}" in ${scope}`);
    } else {
      seen.add(id);
    }
  }
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  data?: ValidatedPropertyBundle;
}

export function validatePropertyBundle(
  rawConfig: unknown,
  rawTranslations: Partial<Record<Lang, unknown>>,
  options?: { publicDir?: string },
): ValidationResult {
  const errors: string[] = [];

  const parsedConfig = propertyConfigSchema.safeParse(rawConfig);
  if (!parsedConfig.success) {
    for (const issue of parsedConfig.error.issues) {
      errors.push(`config.${issue.path.join(".")}: ${issue.message}`);
    }
    return { ok: false, errors };
  }

  const config = parsedConfig.data;

  // Duplicate ID checks across all sections
  collectDuplicateIds(
    config.modules.map((m) => m.id),
    "modules",
    errors,
  );
  for (const requiredModule of MODULE_IDS) {
    if (!config.modules.some((m) => m.id === requiredModule)) {
      errors.push(`Missing module "${requiredModule}" in config.modules`);
    }
  }

  collectDuplicateIds(
    config.gettingHere.blocks.map((b) => b.id),
    "gettingHere.blocks",
    errors,
  );
  collectDuplicateIds(
    config.access.steps.map((s) => s.id),
    "access.steps",
    errors,
  );
  collectDuplicateIds(
    config.house.sections.map((s) => s.id),
    "house.sections",
    errors,
  );
  collectDuplicateIds(
    config.nearby.categories.map((c) => c.id),
    "nearby.categories",
    errors,
  );
  const allNearbyPlaceIds = config.nearby.categories.flatMap((c) => c.places.map((p) => p.id));
  collectDuplicateIds(allNearbyPlaceIds, "nearby.places", errors);
  collectDuplicateIds(
    config.tips.items.map((item) => item.id),
    "tips.items",
    errors,
  );

  // Check duplicate URLs in mapsCatalog
  const seenUrls = new Map<string, string>();
  for (const [mapId, url] of Object.entries(config.mapsCatalog)) {
    const existing = seenUrls.get(url);
    if (existing) {
      errors.push(`Duplicate URL in mapsCatalog: "${mapId}" duplicates "${existing}"`);
    } else {
      seenUrls.set(url, mapId);
    }
  }

  // Check review mode consistency
  if (!config.review.demoMode && !config.review.reviewUrl) {
    errors.push("review.reviewUrl is required when review.demoMode is false");
  }

  // Reference integrity: mapsCatalog and media.videos
  const requireMapRef = (mapId: string, context: string) => {
    if (!(mapId in config.mapsCatalog)) {
      errors.push(`Unknown mapId "${mapId}" referenced in ${context}`);
    }
  };
  const requireVideoRef = (videoId: string, context: string) => {
    if (!(videoId in config.media.videos)) {
      errors.push(`Unknown videoId "${videoId}" referenced in ${context}`);
    }
  };

  for (const block of config.gettingHere.blocks) {
    requireMapRef(block.mapId, `gettingHere.blocks.${block.id}`);
    if (block.transitMapId) {
      requireMapRef(block.transitMapId, `gettingHere.blocks.${block.id}.transitMapId`);
    }
  }

  for (const step of config.access.steps) {
    if (step.videoId) {
      requireVideoRef(step.videoId, `access.steps.${step.id}`);
    }
  }

  if (config.wifi.modemVideoId) {
    requireVideoRef(config.wifi.modemVideoId, "wifi.modemVideoId");
  }

  for (const section of config.house.sections) {
    if (section.videoId) {
      requireVideoRef(section.videoId, `house.sections.${section.id}`);
    }
    if (section.mapId) {
      requireMapRef(section.mapId, `house.sections.${section.id}`);
    }
  }

  for (const category of config.nearby.categories) {
    for (const place of category.places) {
      requireMapRef(place.mapId, `nearby.categories.${category.id}.places.${place.id}`);
    }
  }

  for (const tip of config.tips.items) {
    requireMapRef(tip.mapId, `tips.items.${tip.id}`);
  }

  // Check asset files on disk when publicDir is provided
  if (options?.publicDir) {
    const checkAssetExists = (assetPath: string, label: string) => {
      const relative = assetPath.replace(/^\/+/, "");
      const fullPath = path.join(options.publicDir!, relative);
      if (!fs.existsSync(fullPath)) {
        errors.push(`Missing media asset on disk for ${label}: ${assetPath}`);
      }
    };

    checkAssetExists(config.property.logoPath, "property.logoPath");
    for (const [videoId, media] of Object.entries(config.media.videos)) {
      checkAssetExists(media.src, `media.videos.${videoId}`);
    }
  }

  // Parse and cross-validate all 4 translations
  const parsedTranslations = {} as Record<Lang, PropertyTranslation>;

  for (const lang of SUPPORTED_LANGS) {
    const rawLang = rawTranslations[lang];
    if (!rawLang) {
      errors.push(`Missing translation file for language "${lang}"`);
      continue;
    }

    const parsed = propertyTranslationSchema.safeParse(rawLang);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        errors.push(`translations.${lang}.${issue.path.join(".")}: ${issue.message}`);
      }
      continue;
    }

    const tr = parsed.data;
    parsedTranslations[lang] = tr;

    // Every module has translation
    for (const mod of config.modules) {
      if (!tr.modules[mod.id]) {
        errors.push(`translations.${lang}: missing module translation for "${mod.id}"`);
      }
    }

    // Getting here blocks
    for (const block of config.gettingHere.blocks) {
      const bt = tr.gettingHere.blocks[block.id];
      if (!bt) {
        errors.push(`translations.${lang}: missing gettingHere block "${block.id}"`);
      } else if (block.transitMapId && (!bt.transitLabel || !bt.transitAria)) {
        errors.push(
          `translations.${lang}: missing transitLabel/transitAria for gettingHere block "${block.id}"`,
        );
      }
    }

    // Access steps and video titles
    for (const step of config.access.steps) {
      if (!tr.access.steps[step.id]) {
        errors.push(`translations.${lang}: missing access step "${step.id}"`);
      }
      if (step.videoId && !tr.video.titles[step.id]) {
        errors.push(`translations.${lang}: missing video title for access step "${step.id}"`);
      }
    }

    // Wi-Fi video title
    if (config.wifi.modemVideoId && !tr.video.titles["modem-gateway"]) {
      errors.push(`translations.${lang}: missing video title for "modem-gateway"`);
    }

    // House sections and video titles
    for (const section of config.house.sections) {
      const st = tr.house.sections[section.id];
      if (!st) {
        errors.push(`translations.${lang}: missing house section "${section.id}"`);
      }
      if (section.videoId && !tr.video.titles[section.id]) {
        errors.push(`translations.${lang}: missing video title for house section "${section.id}"`);
      }
    }

    // Nearby categories and places
    for (const category of config.nearby.categories) {
      const ct = tr.nearby.categories[category.id];
      if (!ct) {
        errors.push(`translations.${lang}: missing nearby category "${category.id}"`);
        continue;
      }
      for (const place of category.places) {
        if (!ct.places[place.id]) {
          errors.push(
            `translations.${lang}: missing nearby place "${place.id}" in category "${category.id}"`,
          );
        }
      }
    }

    // Tips items
    for (const tip of config.tips.items) {
      if (!tr.tips.items[tip.id]) {
        errors.push(`translations.${lang}: missing tip translation for "${tip.id}"`);
      }
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: [],
    data: {
      config,
      translations: parsedTranslations,
    },
  };
}
