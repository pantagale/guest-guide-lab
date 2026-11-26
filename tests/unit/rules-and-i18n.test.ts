import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildLocalizedHref, resolveLang } from "@/lib/i18n";
import { loadPropertyFromDir } from "@/lib/property-loader";
import {
  formatDemoAddress,
  isHouseSectionVisible,
  isModuleVisible,
  sortNearbyPlaces,
} from "@/lib/property-rules";

const DEMO_DIR = path.join(process.cwd(), "properties", "demo");
const PUBLIC_DIR = path.join(process.cwd(), "public");

describe("Language resolution and URL building", () => {
  it("resolves valid languages and falls back to Italian for missing, empty, or unknown values", () => {
    expect(resolveLang("it")).toBe("it");
    expect(resolveLang("en")).toBe("en");
    expect(resolveLang("ES")).toBe("es");
    expect(resolveLang(" fr ")).toBe("fr");
    expect(resolveLang("")).toBe("it");
    expect(resolveLang(null)).toBe("it");
    expect(resolveLang(undefined)).toBe("it");
    expect(resolveLang("de")).toBe("it");
    expect(resolveLang(["es", "en"])).toBe("es");
  });

  it("preserves pathname, allowed query params, and section hash when changing language", () => {
    const params = new URLSearchParams("lang=it&ref=qr");
    expect(buildLocalizedHref("/demo/la-casa", "fr", params, "#forno")).toBe(
      "/demo/la-casa?ref=qr&lang=fr#forno",
    );
    expect(buildLocalizedHref("/demo", "en", undefined, "")).toBe("/demo?lang=en");
  });
});

describe("Business visibility and ordering rules", () => {
  it("sorts recommended nearby places first while preserving config order in each group", () => {
    const bundle = loadPropertyFromDir(DEMO_DIR, "demo", PUBLIC_DIR);
    const dining = bundle.config.nearby.categories.find((c) => c.id === "dining")!;
    const sorted = sortNearbyPlaces(dining.places);

    expect(sorted.map((p) => p.id)).toEqual([
      "trattoria-demo-01",
      "pizzeria-demo-03",
      "taverna-demo-05",
      "forno-demo-07",
      "osteria-demo-02",
      "bistrot-demo-04",
      "cucina-demo-06",
    ]);
  });

  it("keeps consigli hidden when disabled OR when enabled with zero items, and shows when enabled with items", () => {
    const bundle = loadPropertyFromDir(DEMO_DIR, "demo", PUBLIC_DIR);
    expect(isModuleVisible("consigli", bundle.config)).toBe(false);

    const enabledEmpty = structuredClone(bundle.config);
    enabledEmpty.modules.find((m) => m.id === "consigli")!.enabled = true;
    expect(isModuleVisible("consigli", enabledEmpty)).toBe(false);

    const enabledWithItem = structuredClone(enabledEmpty);
    enabledWithItem.tips.items.push({ id: "tip-1", mapId: "termini" });
    expect(isModuleVisible("consigli", enabledWithItem)).toBe(true);
  });

  it("shows lavastoviglie again when body text or video is provided", () => {
    const bundle = loadPropertyFromDir(DEMO_DIR, "demo", PUBLIC_DIR);
    const section = structuredClone(
      bundle.config.house.sections.find((s) => s.id === "lavastoviglie")!,
    );
    const sectionT = structuredClone(bundle.translations.it.house.sections.lavastoviglie);

    expect(isHouseSectionVisible(section, sectionT, bundle.config)).toBe(false);

    sectionT.body = "Testo dimostrativo per la lavastoviglie.";
    expect(isHouseSectionVisible(section, sectionT, bundle.config)).toBe(true);

    sectionT.body = "";
    section.videoId = "verticalDemo";
    expect(isHouseSectionVisible(section, sectionT, bundle.config)).toBe(true);
  });

  it("formats demo address from config with localized suffix", () => {
    const bundle = loadPropertyFromDir(DEMO_DIR, "demo", PUBLIC_DIR);
    expect(formatDemoAddress(bundle.config, bundle.translations.it)).toBe(
      "Via Esempio 7, Roma — indirizzo dimostrativo",
    );
    expect(formatDemoAddress(bundle.config, bundle.translations.en)).toBe(
      "Via Esempio 7, Roma — demo address",
    );
    expect(formatDemoAddress(bundle.config, bundle.translations.fr)).toBe(
      "Via Esempio 7, Roma — adresse de démonstration",
    );
  });
});
