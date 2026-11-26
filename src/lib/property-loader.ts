import fs from "node:fs";
import path from "node:path";
import { SUPPORTED_LANGS, type Lang } from "./i18n";
import {
  PropertyValidationError,
  validatePropertyBundle,
  type ValidatedPropertyBundle,
} from "./schema";

const SAFE_SLUG_PATTERN = /^[a-z0-9-]+$/;

function resolvePropertyDir(slug: string): string | null {
  if (!SAFE_SLUG_PATTERN.test(slug)) {
    return null;
  }

  const primaryDir = path.join(process.cwd(), "properties", slug);
  if (fs.existsSync(path.join(primaryDir, "config.json"))) {
    return primaryDir;
  }

  const extra = process.env.GUEST_GUIDE_EXTRA_PROPERTIES_DIR;
  if (extra && extra.trim().length > 0) {
    const extraRoot = path.isAbsolute(extra)
      ? extra
      : path.resolve(/*turbopackIgnore: true*/ process.cwd(), extra);
    const extraDir = path.join(/*turbopackIgnore: true*/ extraRoot, slug);
    if (fs.existsSync(path.join(/*turbopackIgnore: true*/ extraDir, "config.json"))) {
      return extraDir;
    }
  }

  return null;
}

function readJsonFile(filePath: string): unknown {
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as unknown;
}

export function loadPropertyFromDir(
  propertyDir: string,
  slug: string,
  publicDir = path.join(process.cwd(), "public"),
): ValidatedPropertyBundle {
  const configPath = path.join(propertyDir, "config.json");
  const rawConfig = readJsonFile(configPath);

  const rawTranslations: Partial<Record<Lang, unknown>> = {};
  for (const lang of SUPPORTED_LANGS) {
    const trPath = path.join(propertyDir, "translations", `${lang}.json`);
    if (fs.existsSync(trPath)) {
      rawTranslations[lang] = readJsonFile(trPath);
    }
  }

  const result = validatePropertyBundle(rawConfig, rawTranslations, { publicDir });
  if (!result.ok || !result.data) {
    throw new PropertyValidationError(slug, result.errors);
  }

  if (result.data.config.property.slug !== slug) {
    throw new PropertyValidationError(slug, [
      `config.property.slug ("${result.data.config.property.slug}") does not match folder slug ("${slug}")`,
    ]);
  }

  return result.data;
}

export function loadProperty(slug: string): ValidatedPropertyBundle | null {
  const propertyDir = resolvePropertyDir(slug);
  if (!propertyDir) {
    return null;
  }
  return loadPropertyFromDir(propertyDir, slug);
}

export function listPropertySlugs(): string[] {
  const root = path.join(process.cwd(), "properties");
  if (!fs.existsSync(root)) {
    return [];
  }
  return fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && SAFE_SLUG_PATTERN.test(entry.name))
    .map((entry) => entry.name)
    .sort();
}
