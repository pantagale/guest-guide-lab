import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadPropertyFromDir } from "@/lib/property-loader";
import {
  getVisibleModules,
  getVisibleNearbyCategories,
  isHouseSectionVisible,
} from "@/lib/property-rules";
import { validatePropertyBundle } from "@/lib/schema";

const DEMO_DIR = path.join(process.cwd(), "properties", "demo");
const PUBLIC_DIR = path.join(process.cwd(), "public");

function cloneBundle() {
  const bundle = loadPropertyFromDir(DEMO_DIR, "demo", PUBLIC_DIR);
  return {
    config: structuredClone(bundle.config),
    translations: structuredClone(bundle.translations),
  };
}

describe("Demo property validation and invariants", () => {
  it("validates properties/demo with all 4 languages, 10 video associations, and disk assets", () => {
    const bundle = loadPropertyFromDir(DEMO_DIR, "demo", PUBLIC_DIR);

    expect(bundle.config.property.slug).toBe("demo");
    expect(bundle.config.modules).toHaveLength(9);
    expect(getVisibleModules(bundle.config)).toEqual([
      "come-arrivare",
      "accesso",
      "wifi",
      "la-casa",
      "dintorni",
      "emergenze",
      "contatti",
      "recensione",
    ]);

    // Exactly 2 video files reused across 10 points (4 access + 1 wifi + 5 house)
    expect(Object.keys(bundle.config.media.videos)).toHaveLength(2);
    const accessVideos = bundle.config.access.steps.filter((s) => Boolean(s.videoId));
    const wifiVideos = bundle.config.wifi.modemVideoId ? 1 : 0;
    const houseVideos = bundle.config.house.sections.filter((s) => Boolean(s.videoId));
    expect(accessVideos).toHaveLength(4);
    expect(wifiVideos).toBe(1);
    expect(houseVideos).toHaveLength(5);
    expect(accessVideos.length + wifiVideos + houseVideos.length).toBe(10);

    // Lavastoviglie exists in config between forno and macchina-caffe, without video, and hidden
    const houseIds = bundle.config.house.sections.map((s) => s.id);
    expect(houseIds.indexOf("lavastoviglie")).toBe(houseIds.indexOf("forno") + 1);
    expect(houseIds.indexOf("macchina-caffe")).toBe(houseIds.indexOf("lavastoviglie") + 1);
    const lavastoviglie = bundle.config.house.sections.find((s) => s.id === "lavastoviglie")!;
    expect(lavastoviglie.videoId).toBeUndefined();
    expect(
      isHouseSectionVisible(
        lavastoviglie,
        bundle.translations.it.house.sections.lavastoviglie,
        bundle.config,
      ),
    ).toBe(false);

    // Nearby: 15 total fictional places, drinks empty & excluded
    const visibleCategories = getVisibleNearbyCategories(bundle.config);
    expect(visibleCategories.map((c) => c.id)).toEqual([
      "dining",
      "sweetBreaks",
      "groceries",
      "usefulServices",
    ]);
    const totalPlaces = visibleCategories.reduce((sum, c) => sum + c.places.length, 0);
    expect(totalPlaces).toBe(15);

    const dining = visibleCategories.find((c) => c.id === "dining")!;
    expect(dining.places).toHaveLength(7);
    expect(dining.places.filter((p) => p.recommended)).toHaveLength(4);

    const useful = visibleCategories.find((c) => c.id === "usefulServices")!;
    expect(useful.places).toHaveLength(2);
    expect(useful.places.filter((p) => p.recommended)).toHaveLength(1);
  });

  it("rejects duplicate IDs in house sections and nearby places", () => {
    const { config, translations } = cloneBundle();
    config.house.sections.push({ id: "forno" });
    config.nearby.categories[0].places.push({
      id: "trattoria-demo-01",
      recommended: false,
      mapId: "diningSearch",
    });

    const result = validatePropertyBundle(config, translations, { publicDir: PUBLIC_DIR });
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes('Duplicate ID "forno"'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Duplicate ID "trattoria-demo-01"'))).toBe(true);
  });

  it("rejects missing translations rather than allowing technical IDs to appear", () => {
    const { config, translations } = cloneBundle();
    delete translations.fr.nearby.categories.dining.places["trattoria-demo-01"];

    const result = validatePropertyBundle(config, translations, { publicDir: PUBLIC_DIR });
    expect(result.ok).toBe(false);
    expect(
      result.errors.some((e) =>
        e.includes('translations.fr: missing nearby place "trattoria-demo-01"'),
      ),
    ).toBe(true);
  });

  it("rejects disallowed URLs and duplicate URLs in mapsCatalog", () => {
    const { config, translations } = cloneBundle();
    config.mapsCatalog.badScheme = "javascript:alert(1)";
    config.mapsCatalog.dup = config.mapsCatalog.fiumicino;

    const result = validatePropertyBundle(config, translations, { publicDir: PUBLIC_DIR });
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("https://"))).toBe(true);

    const second = cloneBundle();
    second.config.mapsCatalog.dup = second.config.mapsCatalog.fiumicino;
    const dupResult = validatePropertyBundle(second.config, second.translations, {
      publicDir: PUBLIC_DIR,
    });
    expect(dupResult.ok).toBe(false);
    expect(dupResult.errors.some((e) => e.includes("Duplicate URL in mapsCatalog"))).toBe(true);
  });

  it("rejects missing media assets on disk", () => {
    const { config, translations } = cloneBundle();
    config.media.videos.verticalDemo.src = "/properties/demo/videos/non-existent.mp4";

    const result = validatePropertyBundle(config, translations, { publicDir: PUBLIC_DIR });
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes("Missing media asset on disk"))).toBe(true);
  });

  it("rejects unknown videoId or mapId references", () => {
    const { config, translations } = cloneBundle();
    config.access.steps[0].videoId = "missingVideo";
    config.gettingHere.blocks[0].mapId = "missingMap";

    const result = validatePropertyBundle(config, translations, { publicDir: PUBLIC_DIR });
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes('Unknown videoId "missingVideo"'))).toBe(true);
    expect(result.errors.some((e) => e.includes('Unknown mapId "missingMap"'))).toBe(true);
  });
});
