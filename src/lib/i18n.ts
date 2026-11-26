export const SUPPORTED_LANGS = ["it", "en", "es", "fr"] as const;
export type Lang = (typeof SUPPORTED_LANGS)[number];

export const DEFAULT_LANG: Lang = "it";
export const LANG_HEADER_NAME = "x-guest-guide-lang";

export function isSupportedLang(value: string): value is Lang {
  return (SUPPORTED_LANGS as readonly string[]).includes(value);
}

export function resolveLang(input?: string | string[] | null): Lang {
  const raw = Array.isArray(input) ? input[0] : input;
  if (!raw) {
    return DEFAULT_LANG;
  }
  const normalized = raw.trim().toLowerCase();
  return isSupportedLang(normalized) ? normalized : DEFAULT_LANG;
}

const DISALLOWED_PARAM_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function buildLocalizedHref(
  pathname: string,
  lang: Lang,
  existingParams?: URLSearchParams | Record<string, string | string[] | undefined>,
  hash?: string,
): string {
  const params = new URLSearchParams();

  if (existingParams instanceof URLSearchParams) {
    existingParams.forEach((value, key) => {
      if (key !== "lang" && !DISALLOWED_PARAM_KEYS.has(key)) {
        params.append(key, value);
      }
    });
  } else if (existingParams) {
    for (const [key, rawValue] of Object.entries(existingParams)) {
      if (key === "lang" || DISALLOWED_PARAM_KEYS.has(key) || rawValue === undefined) {
        continue;
      }
      if (Array.isArray(rawValue)) {
        for (const item of rawValue) {
          params.append(key, item);
        }
      } else {
        params.set(key, rawValue);
      }
    }
  }

  params.set("lang", lang);

  const normalizedHash =
    hash && hash.trim().length > 0
      ? hash.startsWith("#")
        ? hash
        : `#${hash}`
      : "";

  const query = params.toString();
  return `${pathname}${query ? `?${query}` : ""}${normalizedHash}`;
}
