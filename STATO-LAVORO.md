# STATO-LAVORO — Guest Guide Lab

Documento operativo per riprendere il lavoro da un altro computer senza dipendere dalla memoria della chat.

- **Repository personale**: `pantagale/guest-guide-lab`
- **Branch di lavoro**: `antigravity/guest-guide-demo`
- **Stato generale**: implementazione dimostrativa completa, validata, compilata e verificata con test automatici unitari ed E2E.

---

## 1. Lavoro completato

- **Architettura Next.js 16 App Router + TypeScript strict + Tailwind CSS 4**:
  - Configurazione interamente file-based in `properties/demo/config.json` e `properties/demo/translations/{it,en,es,fr}.json`.
  - Validazione rigorosa (`src/lib/schema.ts`, `scripts/validate-properties.ts`): controlla schema Zod, ID duplicati, URL ammessi (`https://`), assenza di URL duplicati in `mapsCatalog`, integrità dei riferimenti `videoId`/`mapId`, esistenza su disco degli asset in `public/` e copertura traduzioni su tutte e 4 le lingue senza fallback silenziosi agli ID tecnici.
  - `src/proxy.ts` + `src/app/layout.tsx`: risoluzione unica di `?lang=it|en|es|fr` (default `it`) con `<html lang="...">` coerente già nell'HTML SSR iniziale, senza `suppressHydrationWarning`.
- **Grafica e accessibilità**:
  - Stile sobrio bianco e nero con font `@fontsource-variable/inter` in bundle locale, logo SVG originale (`public/properties/demo/images/logo.svg` + `src/app/icon.svg`), icone lineari SVG uniformi.
  - Home a 2 colonne (`auto-rows-fr`) con 8 tessere uniformi (Consigli nascosto inizialmente), etichette complete senza ellissi, espansione uniforme per traduzioni lunghe e testo ingrandito, larghezza desktop limitata (`max-w-[560px]`).
  - CTA principali neri con target `>= 44×44 px` e focus evidente; barra `Torna alla Home` fissa con gestione safe-area e `z-20` sotto i dialog (`z-50`).
  - Dialog portati su `document.body` (`ModalDialog.tsx`) con sfondo inerte (`inert` + `aria-hidden`), focus trap, `Escape`, ripristino focus e sblocco scroll alla chiusura/navigazione.
- **Moduli completi**:
  - `Come arrivare`, `Accesso`, `Wi-Fi` (copia reale negli appunti + gestione errori), `La casa` (`lavastoviglie` nascosta con ID stabile), `Dintorni` (15 esercizi fittizi su 4 categorie attive, `drinks` vuota/nascosta, ordinamento stabile consigliati-prima), `Consigli` (predisposto vuoto e disattivato), `Emergenze` (solo `112`, conferma con focus su `Annulla`, guardia doppio tap, `demoMode: true`, adattatore reale separato in `src/lib/emergency-call.ts`, leggibile senza JS), `Contatti`, `Recensione` (`demoMode: true` + `reviewUrl` predisposto).
  - Redirect `/demo/assistenza` -> `/demo/contatti?lang=...`, redirect moduli disattivati/vuoti -> `/demo?lang=...`, `404` su slug/moduli sconosciuti.
- **Video sintetici e player condiviso**:
  - Generati nel cloud con `ffmpeg` due file MP4 leggeri (H.264 `yuv420p` + AAC mono 64 kbps, 4 s, `+faststart`, scritta `Video dimostrativo`, elemento quadrato animato e tono moderato):
    - `public/properties/demo/videos/demo-vertical.mp4` (`360×640`, ~46 KB)
    - `public/properties/demo/videos/demo-horizontal.mp4` (`640×360`, ~49 KB)
  - Riusati nei 10 punti configurati (4 Accesso, 1 Wi-Fi, 5 La casa; nessuno su Lavastoviglie).
  - Zero richieste `.mp4` al caricamento pagina o all'apertura di un accordion; nessun autoplay; stop/reset alla chiusura e riapertura da `0:00`; link diretto di fallback solo su errore.
- **Fixture isolate (senza modificare `properties/demo/`)**:
  - `tests/fixtures/properties/demo-tips-active/`: `Consigli` abilitato con 3 voci demo + `Lavastoviglie` popolata tra `Forno` e `Macchina del caffè`.
  - `tests/fixtures/properties/demo-tips-empty-enabled/`: `Consigli` abilitato ma vuoto (verifica assenza tessera e redirect alla Home).

---

## 2. Verifiche eseguite (distinzione tra automatico/emulazione e non eseguito)

### Eseguite nel cloud (automatiche / headless Chrome)
- **Installazione riproducibile**: `npm ci` da `package-lock.json`.
- **Validazione dati e asset**: `npm run validate:data` (`properties/demo`, 4 lingue, 9 moduli, 2 asset video su disco).
- **Typecheck e Lint**: `npm run typecheck` (0 errori) e `npm run lint` (0 errori, 0 warning).
- **Test unitari e di componente (`npm run test`, Vitest + jsdom)**: 4 file, 20 test:
  - validazione schema, ID duplicati, traduzioni mancanti, URL non ammessi/duplicati, asset mancanti;
  - risoluzione `lang`, costruzione href con hash e query params, ordinamento consigliati, regole visibilità `Consigli` e `Lavastoviglie`;
  - adattatore `executeEmergencyCallAction` in `demoMode: true` e `demoMode: false` (verificato esclusivamente con mock `vi.fn()`, nessuna chiamata reale);
  - comportamento `WifiCopyCard` (successo e fallimento clipboard), `VideoPlayerTrigger` (no `<video>` prima del clic, fallback solo su errore), `EmergencyCallCard` (guardia doppio tap, assenza `tel:`).
- **Build di produzione (`npm run build`)**: compilazione Next.js 16 Turbopack riuscita senza errori né warning.
- **Test E2E su browser Google Chrome reale in emulazione (`npm run test:e2e`, Playwright)**: 13 test contro `next start`:
  - `<html lang>` SSR su tutte le 4 lingue + fallback `it` + 0 errori console/hydration;
  - redirect `/demo/assistenza`, `/demo/consigli`, e HTTP `404` su slug/moduli sconosciuti;
  - layout Home 8 tessere uniformi a `320px`, `375px`, `390px`, `1280px` desktop su tutte e 4 le lingue e con testo ingrandito al 150%, con 0 overflow orizzontale;
  - cronologia reale: `Home -> La casa -> aperture/chiusure accordion -> cambio lingua -> Indietro (torna a Home) -> Avanti (ripristina modulo e stato)` + hash ignoti/nascosti;
  - copia reale della password Wi-Fi negli appunti (`navigator.clipboard.readText()`);
  - video player: 0 richieste `.mp4` prima del clic, no autoplay, caricamento e riproduzione effettiva di entrambi i formati (`640×360` e `360×640`), chiusura con `Escape`, rimozione `inert`, riapertura da `0`;
  - `Dintorni` (4 categorie, `drinks` assente, ordine consigliati, `rel="noopener noreferrer"` e `aria-label` distintivi);
  - `Emergenze 112` (focus iniziale su `Annulla`, `Escape`, conferma simulata, leggibilità senza JavaScript);
  - `Contatti` (link a Emergenze con lingua preservata) e `Recensione` (simulazione CTA);
  - fixture isolate `demo-tips-empty-enabled` e `demo-tips-active` (`Consigli` e `Lavastoviglie`);
  - **Screenshot reali ottenuti** (in Chromium emulazione `375×812`, ispezionati visivamente): Home IT, La casa con accordion aperto, dialog Video, dialog Emergenze 112.

### NON eseguite / Limiti espliciti
- **Dispositivi fisici reali (iOS Safari / Android Chrome)**: non testati dal cloud (gesture swipe back hardware, safe-area su notch reali, altoparlanti fisici per verifica uditiva dell'audio, fullscreen nativo iOS).
- **Anteprima remota pubblica**: non attivata (nessun deploy, hosting o tunnel pubblico come richiesto). Un eventuale server `localhost` avviato nella VM cloud non è apribile dal PC locale.
- **Contenuti reali**: intenzionalmente assenti. L'app è un ambiente dimostrativo isolato e non è pronta per ospiti reali.

---

## 3. Problemi aperti

- Nessun bug bloccante noto nei test automatici.
- Verifica manuale consigliata su telefono fisico iOS/Android prima di qualsiasi uso oltre la valutazione del laboratorio.

---

## 4. Prossimo passo per riprendere da un altro computer

1. Clonare il repository `pantagale/guest-guide-lab` ed effettuare il checkout del branch `antigravity/guest-guide-demo`.
2. Eseguire `npm ci && npm run check && npm run build`.
3. Avviare in locale con `npm run dev` (oppure `npm run start` dopo la build) e aprire `http://localhost:3000/demo`.
4. (Opzionale) Eseguire `npm run test:e2e` avendo Chrome/Chromium installato.
5. Valutare UX, grafica e struttura dei file `properties/demo/`; decidere poi separatamente se procedere con un eventuale deploy di prova o con ulteriori iterazioni.
