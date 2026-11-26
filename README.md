# Guest Guide Lab

Webapp dimostrativa di guida digitale per gli ospiti di un appartamento, realizzata con **Next.js App Router**, **TypeScript** e **Tailwind CSS**, con configurazione interamente file-based e supporto multilingua (`IT`, `EN`, `ES`, `FR`).

> **Ambiente dimostrativo — dati di esempio**: i testi, i dati Wi-Fi, l'indirizzo (`Via Esempio 7, Roma`), i luoghi di `Dintorni` e i video MP4 sintetici presenti in questo repository sono esclusivamente dimostrativi. Questa applicazione non è pronta per ospiti reali.

## Requisiti locali

- Node.js 22+
- npm 10+ (lockfile `package-lock.json` incluso per installazione riproducibile)
- Google Chrome / Chromium (opzionale, solo per eseguire i test E2E Playwright)

## Installazione riproducibile e avvio

```bash
npm ci
npm run dev
```

Apri `http://localhost:3000/demo` (o `/demo?lang=en`, `/demo?lang=es`, `/demo?lang=fr`).

Per eseguire la build di produzione in locale:

```bash
npm run build
npm run start
```

## Script disponibili

| Comando | Descrizione |
| --- | --- |
| `npm run dev` | Avvia il server di sviluppo Next.js |
| `npm run build` | Compila la build di produzione |
| `npm run start` | Avvia il server di produzione |
| `npm run validate:data` | Valida `properties/*/config.json`, tutte le 4 traduzioni e l'esistenza degli asset su disco |
| `npm run typecheck` | Controllo tipi TypeScript (`tsc --noEmit`) |
| `npm run lint` | Analisi statica ESLint 9 + Next.js Core Web Vitals |
| `npm run test` | Esegue i test unitari e di componente (Vitest + Testing Library) |
| `npm run test:e2e` | Esegue i test end-to-end Playwright su Chromium contro il server di produzione |
| `npm run check` | Esegue in sequenza `validate:data`, `typecheck`, `lint` e `test` |

## Struttura del repository

```text
properties/demo/
  config.json                 # Configurazione della proprietà demo
  translations/{it,en,es,fr}.json
public/properties/demo/
  images/logo.svg             # Logo SVG originale del laboratorio
  videos/demo-vertical.mp4    # Video sintetico 9:16 (H.264 + AAC)
  videos/demo-horizontal.mp4  # Video sintetico 16:9 (H.264 + AAC)
scripts/
  validate-properties.ts      # CLI di validazione dati e asset
src/
  proxy.ts                    # Propaga ?lang= all'HTML SSR iniziale (<html lang>)
  app/                        # Route App Router (/, /[slug], /[slug]/[module], 404)
  components/                 # Componenti condivisi e viste dei 9 moduli
  lib/                        # i18n, schema Zod, loader, regole visibilità, adattatore 112
tests/
  unit/                       # Test Vitest (validazione, regole, 112 mock, componenti)
  e2e/                        # Test Playwright (layout, cronologia, video, clipboard, 112, fixture)
  fixtures/properties/        # Fixture isolate per Consigli (3 voci / vuoto attivo) e Lavastoviglie
SPECIFICA.md                  # Specifica tecnica e funzionale
STATO-LAVORO.md               # Stato avanzamento, verifiche eseguite e prossimi passi
```

## Aggiungere una nuova proprietà

1. Crea `properties/<nuovo-slug>/config.json` e `properties/<nuovo-slug>/translations/{it,en,es,fr}.json`.
2. Posiziona logo e video in `public/properties/<nuovo-slug>/images/` e `public/properties/<nuovo-slug>/videos/`.
3. Esegui `npm run validate:data` per verificare l'assenza di ID duplicati, traduzioni mancanti, URL non validi o file mancanti.
4. La guida sarà raggiungibile su `/<nuovo-slug>`.

## Note sui test con fixture

Le fixture `demo-tips-active` (modulo `Consigli` abilitato con 3 voci + `Lavastoviglie` popolata) e `demo-tips-empty-enabled` (`Consigli` abilitato ma vuoto) si trovano in `tests/fixtures/properties/` e non alterano `properties/demo/`. Vengono caricate esclusivamente nei test quando è impostata la variabile d'ambiente `GUEST_GUIDE_EXTRA_PROPERTIES_DIR=tests/fixtures/properties`.