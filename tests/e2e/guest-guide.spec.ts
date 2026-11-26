import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOTS_DIR = path.join(process.cwd(), "test-results", "screenshots");

test.describe("Guest Guide Lab — Core SSR, i18n, Layout & Routing", () => {
  test("renders matching <html lang> directly in initial server HTML without hydration errors", async ({
    request,
    page,
  }) => {
    const cases: Array<{ query: string; expectedLang: string }> = [
      { query: "", expectedLang: "it" },
      { query: "?lang=it", expectedLang: "it" },
      { query: "?lang=en", expectedLang: "en" },
      { query: "?lang=es", expectedLang: "es" },
      { query: "?lang=fr", expectedLang: "fr" },
      { query: "?lang=", expectedLang: "it" },
      { query: "?lang=de", expectedLang: "it" },
    ];

    for (const c of cases) {
      const response = await request.get(`/demo${c.query}`);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(`<html lang="${c.expectedLang}"`);
    }

    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" || msg.text().toLowerCase().includes("hydration")) {
        consoleErrors.push(msg.text());
      }
    });
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.goto("/demo?lang=fr");
    expect(await page.locator("html").getAttribute("lang")).toBe("fr");
    expect(consoleErrors).toEqual([]);
  });

  test("handles redirects (/assistenza, disabled /consigli) and 404 routes", async ({ request }) => {
    const assistenzaRes = await request.get("/demo/assistenza?lang=es", { maxRedirects: 0 });
    expect([307, 308]).toContain(assistenzaRes.status());
    expect(assistenzaRes.headers()["location"]).toBe("/demo/contatti?lang=es");

    const consigliRes = await request.get("/demo/consigli?lang=fr", { maxRedirects: 0 });
    expect([307, 308]).toContain(consigliRes.status());
    expect(consigliRes.headers()["location"]).toBe("/demo?lang=fr");

    const unknownSlug = await request.get("/proprieta-inesistente");
    expect(unknownSlug.status()).toBe(404);

    const unknownModule = await request.get("/demo/modulo-inesistente");
    expect(unknownModule.status()).toBe(404);
  });

  test("displays 8 uniform home tiles across 320/375/390px, desktop, 4 languages, and 150% zoomed text with zero overflow", async ({
    page,
  }) => {
    const viewports = [
      { width: 320, height: 640 },
      { width: 375, height: 812 },
      { width: 390, height: 844 },
      { width: 1280, height: 800 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const lang of ["it", "en", "es", "fr"]) {
        await page.goto(`/demo?lang=${lang}`);

        // Persistent demo badge visible
        await expect(page.getByTestId("demo-banner")).toBeVisible();

        // Exactly 8 visible tiles (Consigli hidden, no Assistenza tile)
        const tiles = page.locator('a[data-testid^="home-tile-"]');
        await expect(tiles).toHaveCount(8);
        await expect(page.getByTestId("home-tile-consigli")).toHaveCount(0);

        // Zero horizontal overflow
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(overflow, `Horizontal overflow at ${vp.width}px (${lang})`).toBe(false);

        // Uniform tile dimensions on the same screen
        const boxes = await tiles.evaluateAll((els) =>
          els.map((el) => {
            const rect = el.getBoundingClientRect();
            return { width: rect.width, height: rect.height };
          }),
        );
        const first = boxes[0];
        for (const box of boxes) {
          expect(Math.abs(box.width - first.width)).toBeLessThanOrEqual(1.5);
          expect(Math.abs(box.height - first.height)).toBeLessThanOrEqual(1.5);
        }

        if (vp.width === 375) {
          expect(first.width).toBeGreaterThanOrEqual(155);
          expect(first.width).toBeLessThanOrEqual(170);
          expect(first.height).toBeGreaterThanOrEqual(130);
        }

        if (vp.width === 1280) {
          const mainWidth = await page
            .locator("main")
            .evaluate((el) => el.getBoundingClientRect().width);
          expect(mainWidth).toBeLessThanOrEqual(580);
        }
      }
    }

    // Zoomed text check (150% root font size) at 375px
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/demo?lang=fr");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "150%";
    });

    const zoomOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(zoomOverflow).toBe(false);

    const zoomBoxes = await page
      .locator('a[data-testid^="home-tile-"]')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    for (const h of zoomBoxes) {
      expect(Math.abs(h - zoomBoxes[0])).toBeLessThanOrEqual(1.5);
    }
  });
});

test.describe("Guest Guide Lab — Accordions, History & Language Switching", () => {
  test("Home -> La casa -> multiple open/close -> language switch -> Back returns to Home, Forward restores state", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    await page.goto("/demo?lang=it");
    await page.getByTestId("home-tile-la-casa").click();
    await expect(page).toHaveURL(/\/demo\/la-casa\?lang=it$/);

    // Initially all closed and Lavastoviglie hidden
    await expect(page.locator("#lavastoviglie")).toHaveCount(0);
    await expect(page.locator("#accordion-trigger-climatizzatore")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(page.locator("#accordion-panel-climatizzatore")).toBeHidden();

    // Open climatizzatore, then forno (exclusive), close forno, open rifiuti
    await page.locator("#accordion-trigger-climatizzatore").click();
    await expect(page.locator("#accordion-trigger-climatizzatore")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(page).toHaveURL(/#climatizzatore$/);

    await page.locator("#accordion-trigger-forno").click();
    await expect(page.locator("#accordion-trigger-climatizzatore")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await expect(page.locator("#accordion-panel-climatizzatore")).toBeHidden();
    await expect(page.locator("#accordion-trigger-forno")).toHaveAttribute("aria-expanded", "true");
    await expect(page).toHaveURL(/#forno$/);

    await page.locator("#accordion-trigger-forno").click();
    await expect(page.locator("#accordion-trigger-forno")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(new URL(page.url()).hash).toBe("");

    await page.locator("#accordion-trigger-rifiuti").click();
    await expect(page).toHaveURL(/#rifiuti$/);

    // Language selector href already includes current hash for Ctrl/Cmd-click new tab
    const enLink = page.getByRole("link", { name: /Inglese \(EN\)/ });
    await expect(enLink).toHaveAttribute("href", /\/demo\/la-casa\?lang=en#rifiuti$/);

    // Switch language to EN (must replace history entry, keeping #rifiuti)
    await enLink.click();
    await expect(page).toHaveURL(/\/demo\/la-casa\?lang=en#rifiuti$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("#accordion-trigger-rifiuti")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(page.locator("h1")).toHaveText("The home");

    // Browser Back must go straight back to Home!
    await page.goBack();
    await expect(page).toHaveURL(/\/demo\?lang=it$/);
    await expect(page.getByTestId("home-tile-grid")).toBeVisible();

    // Browser Forward restores La casa in EN with #rifiuti open
    await page.goForward();
    await expect(page).toHaveURL(/\/demo\/la-casa\?lang=en#rifiuti$/);
    await expect(page.locator("#accordion-trigger-rifiuti")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  test("ignores unknown, empty, or hidden hashes without errors", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));

    await page.goto("/demo/la-casa#lavastoviglie");
    await expect(page.locator('[aria-expanded="true"]')).toHaveCount(0);

    await page.goto("/demo/la-casa#non-esiste");
    await expect(page.locator('[aria-expanded="true"]')).toHaveCount(0);

    await page.goto("/demo/dintorni#drinks");
    await expect(page.locator("#drinks")).toHaveCount(0);
    await expect(page.locator('[aria-expanded="true"]')).toHaveCount(0);
    expect(pageErrors).toEqual([]);
  });
});

test.describe("Guest Guide Lab — Module Functionality", () => {
  test("Wi-Fi copies actual password to clipboard and updates button state", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const page = await context.newPage();

    await page.goto("/demo/wifi?lang=it");
    await expect(page.getByTestId("wifi-ssid")).toHaveText("GuestGuide-DEMO");
    await expect(page.getByTestId("wifi-password")).toHaveText("SoloEsempio-1234");

    const copyBtn = page.getByTestId("wifi-copy-button");
    await expect(copyBtn).toContainText("Copia password");
    await copyBtn.click();

    await expect(copyBtn).toContainText("Copiato");
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toBe("SoloEsempio-1234");

    await context.close();
  });

  test("Video player makes zero preloaded requests, plays on demand without autoplay, stops audio on close, and restarts at 0", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const videoRequests: string[] = [];
    page.on("request", (req) => {
      if (req.url().endsWith(".mp4")) {
        videoRequests.push(req.url());
      }
    });

    await page.goto("/demo/la-casa?lang=it");
    await page.locator("#accordion-trigger-climatizzatore").click();
    await expect(page.locator("#accordion-panel-climatizzatore")).toBeVisible();

    // Zero video requests on page load or opening accordion
    expect(videoRequests).toEqual([]);
    await expect(page.locator("video")).toHaveCount(0);

    // Open video dialog
    const watchBtn = page
      .locator("#accordion-panel-climatizzatore")
      .getByRole("button", { name: "Guarda il video" });
    await watchBtn.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const video = dialog.locator("video");
    await expect(video).toBeVisible();

    // Wait for metadata to load; verify no autoplay and valid 16:9 dimensions
    await page.waitForFunction(() => {
      const v = document.querySelector("video");
      return Boolean(v && v.readyState >= 1 && v.videoWidth > 0);
    });
    expect(videoRequests.length).toBeGreaterThan(0);

    const initialProps = await video.evaluate((v: HTMLVideoElement) => ({
      paused: v.paused,
      autoplay: v.autoplay,
      width: v.videoWidth,
      height: v.videoHeight,
      playsInline: v.playsInline,
    }));
    expect(initialProps.paused).toBe(true);
    expect(initialProps.autoplay).toBe(false);
    expect(initialProps.playsInline).toBe(true);
    expect(initialProps.width).toBe(640);
    expect(initialProps.height).toBe(360);

    // Verify playback works (muted in headless Chrome policy to avoid autoplay block if needed, still decoding audio/video)
    await video.evaluate(async (v: HTMLVideoElement) => {
      v.muted = true;
      await v.play();
    });
    await page.waitForTimeout(400);
    const playedTime = await video.evaluate((v: HTMLVideoElement) => v.currentTime);
    expect(playedTime).toBeGreaterThan(0.1);

    // Close via Escape: dialog closes, video unmounts/stops, background inert cleared, focus returns to trigger
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(page.locator("video")).toHaveCount(0);
    const shellInert = await page
      .locator("#guide-page-shell")
      .evaluate((el) => el.hasAttribute("inert"));
    expect(shellInert).toBe(false);
    await expect(watchBtn).toBeFocused();

    // Reopening starts from 0
    await watchBtn.click();
    await page.waitForFunction(() => {
      const v = document.querySelector("video");
      return Boolean(v && v.readyState >= 1);
    });
    const reopenTime = await dialog
      .locator("video")
      .evaluate((v: HTMLVideoElement) => v.currentTime);
    expect(reopenTime).toBe(0);
    await page.keyboard.press("Escape");

    // Also verify vertical video dimensions on Accesso
    await page.goto("/demo/accesso?lang=it");
    await expect(page.getByTestId("access-address")).toContainText("Via Esempio 7, Roma");
    await page.locator("#portone").getByRole("button", { name: "Guarda il video" }).click();
    await page.waitForFunction(() => {
      const v = document.querySelector("video");
      return Boolean(v && v.readyState >= 1 && v.videoWidth > 0);
    });
    const verticalDims = await page.locator("video").evaluate((v: HTMLVideoElement) => ({
      width: v.videoWidth,
      height: v.videoHeight,
    }));
    expect(verticalDims).toEqual({ width: 360, height: 640 });
  });

  test("Dintorni renders 4 categories, hides drinks, sorts recommended first, and sets safe external Maps links", async ({
    page,
  }) => {
    await page.goto("/demo/dintorni?lang=it");

    await expect(page.locator("#drinks")).toHaveCount(0);
    await page.locator("#accordion-trigger-dining").click();

    const diningPlaces = page.locator("#accordion-panel-dining li[data-place-id]");
    await expect(diningPlaces).toHaveCount(7);

    const placeOrder = await diningPlaces.evaluateAll((els) =>
      els.map((el) => ({
        id: el.getAttribute("data-place-id"),
        recommended: el.getAttribute("data-recommended"),
      })),
    );
    expect(placeOrder).toEqual([
      { id: "trattoria-demo-01", recommended: "true" },
      { id: "pizzeria-demo-03", recommended: "true" },
      { id: "taverna-demo-05", recommended: "true" },
      { id: "forno-demo-07", recommended: "true" },
      { id: "osteria-demo-02", recommended: "false" },
      { id: "bistrot-demo-04", recommended: "false" },
      { id: "cucina-demo-06", recommended: "false" },
    ]);

    const firstMapLink = diningPlaces.first().locator("a");
    await expect(firstMapLink).toHaveAttribute("target", "_blank");
    await expect(firstMapLink).toHaveAttribute("rel", "noopener noreferrer");
    await expect(firstMapLink).toHaveAttribute("aria-label", /Trattoria Demo 01/);
  });

  test("Emergenze 112 dialog focuses Annulla, blocks real calls in demoMode, and stays readable without JS", async ({
    page,
    browser,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/demo/emergenze?lang=it");

    // No tel: link anywhere
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
    await expect(page.getByTestId("emergency-number")).toHaveText("112");

    const trigger = page.getByTestId("emergency-call-trigger");
    await trigger.click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(page.getByTestId("emergency-dialog-cancel")).toBeFocused();

    // Escape cancels and returns focus to trigger
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();

    // Reopen, wait past double-tap guard, confirm -> simulation notice, no navigation
    await trigger.click();
    await page.waitForTimeout(400);
    await page.getByTestId("emergency-dialog-confirm").click();
    await expect(page.getByTestId("emergency-demo-confirmed")).toBeVisible();
    expect(page.url()).toContain("/demo/emergenze");

    // Verify without JavaScript: 112 readable and zero tel: links
    const noJsContext = await browser.newContext({ javaScriptEnabled: false });
    const noJsPage = await noJsContext.newPage();
    await noJsPage.goto("/demo/emergenze?lang=it");
    await expect(noJsPage.getByTestId("emergency-number")).toHaveText("112");
    await expect(noJsPage.locator('a[href^="tel:"]')).toHaveCount(0);
    await noJsContext.close();
  });

  test("Contatti preserves language to Emergenze and Recensione simulates review CTA", async ({
    page,
  }) => {
    await page.goto("/demo/contatti?lang=fr");
    const emergLink = page.getByRole("link", { name: "Aller à Urgences" });
    await expect(emergLink).toHaveAttribute("href", "/demo/emergenze?lang=fr");

    await page.goto("/demo/recensione?lang=en");
    const reviewBtn = page.getByTestId("review-demo-trigger");
    await expect(reviewBtn).toContainText("Try the review button");
    await reviewBtn.click();
    await expect(page.getByTestId("review-demo-confirmed")).toBeVisible();
  });
});

test.describe("Guest Guide Lab — Isolated Fixtures (Consigli & Lavastoviglie)", () => {
  test("enabled-but-empty Consigli fixture hides tile and redirects to Home preserving language", async ({
    page,
    request,
  }) => {
    await page.goto("/demo-tips-empty-enabled?lang=en");
    await expect(page.locator('a[data-testid^="home-tile-"]')).toHaveCount(8);
    await expect(page.getByTestId("home-tile-consigli")).toHaveCount(0);

    const res = await request.get("/demo-tips-empty-enabled/consigli?lang=en", {
      maxRedirects: 0,
    });
    expect([307, 308]).toContain(res.status());
    expect(res.headers()["location"]).toBe("/demo-tips-empty-enabled?lang=en");
  });

  test("populated Consigli (3 items) & reactivated Lavastoviglie fixtures work end-to-end", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    // Home shows 9 tiles including Consigli
    await page.goto("/demo-tips-active?lang=it");
    await expect(page.locator('a[data-testid^="home-tile-"]')).toHaveCount(9);
    await page.getByTestId("home-tile-consigli").click();
    await expect(page).toHaveURL(/\/demo-tips-active\/consigli\?lang=it$/);

    // 3 flat exclusive accordion items in order
    const tipButtons = page.locator('button[id^="accordion-trigger-"]');
    await expect(tipButtons).toHaveCount(3);

    // Deep link to 2nd tip + language switch + Back to Home
    await page.goto("/demo-tips-active/consigli?lang=it#passeggiata-demo-02");
    await expect(page.locator("#accordion-trigger-passeggiata-demo-02")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await page.getByRole("link", { name: /Francese \(FR\)/ }).click();
    await expect(page).toHaveURL(/\/demo-tips-active\/consigli\?lang=fr#passeggiata-demo-02$/);
    await expect(page.locator("#accordion-trigger-passeggiata-demo-02")).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    // Reactivated Lavastoviglie appears between forno and macchina-caffe
    await page.goto("/demo-tips-active/la-casa?lang=it#lavastoviglie");
    const sectionIds = await page
      .locator("main section[id]")
      .evaluateAll((els) => els.map((el) => el.id));
    expect(sectionIds.indexOf("lavastoviglie")).toBe(sectionIds.indexOf("forno") + 1);
    expect(sectionIds.indexOf("macchina-caffe")).toBe(sectionIds.indexOf("lavastoviglie") + 1);
    await expect(page.locator("#accordion-trigger-lavastoviglie")).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  });

  test("captures real visual verification screenshots at 375px mobile", async ({ page }) => {
    fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
    await page.setViewportSize({ width: 375, height: 812 });

    await page.goto("/demo?lang=it");
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "home-375-it.png"), fullPage: true });

    await page.goto("/demo/la-casa?lang=it#climatizzatore");
    await expect(page.locator("#accordion-panel-climatizzatore")).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, "la-casa-375-it.png"),
      fullPage: true,
    });

    await page
      .locator("#accordion-panel-climatizzatore")
      .getByRole("button", { name: "Guarda il video" })
      .click();
    await page.waitForFunction(() => {
      const v = document.querySelector("video");
      return Boolean(v && v.readyState >= 1);
    });
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "video-dialog-375-it.png") });
    await page.keyboard.press("Escape");

    await page.goto("/demo/emergenze?lang=it");
    await page.getByTestId("emergency-call-trigger").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, "emergenze-dialog-375-it.png") });
  });
});
