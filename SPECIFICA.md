# SPECIFICA — Guest Guide Lab

Documento tecnico-funzionale dell'implementazione realizzata per la prova personale **Guest Guide Lab**.

> **Nota di isolamento**: tutti i contenuti, le credenziali Wi-Fi (`GuestGuide-DEMO` / `SoloEsempio-1234`), l'indirizzo (`Via Esempio 7, Roma — indirizzo dimostrativo`), gli esercizi di `Dintorni` e i due video sintetici sono dati puramente dimostrativi. Questa applicazione non è collegata ad alcuna struttura reale e non è pronta per ospiti reali senza sostituzione completa dei dati e dei media.

## 1. Architettura e stack

- **Framework**: Next.js 16 (App Router) + React 19 + TypeScript strict + Tailwind CSS 4.
- **Tipografia**: `@fontsource-variable/inter` (bundle locale offline, nessuna richiesta a font esterni).
- **Configurazione file-based**: nessun database, CMS, autenticazione, pannello admin, chatbot, pagamento o AI a runtime.
- **Struttura per proprietà**:
  - `properties/<slug>/config.json`: identità, indirizzo singolo, elenco autorevole dei moduli (ordine + flag `enabled`), catalogo video (`media.videos`), catalogo URL Maps (`mapsCatalog`, senza URL duplicati), configurazione dei 9 moduli, modalità `demoMode` per Emergenze e Recensione.
  - `properties/<slug>/translations/{it,en,es,fr}.json`: tutti i testi visibili, etichette accessibili, avvisi demo, titoli video ed errori nelle quattro lingue.
  - `public/properties/<slug>/images/logo.svg`: logo SVG lineare originale.
  - `public/properties/<slug>/videos/`: due MP4 sintetici (`demo-vertical.mp4` 360×640 e `demo-horizontal.mp4` 640×360, codec H.264 `yuv420p` + audio AAC moderato, 4s ciascuno, con scritta `Video dimostrativo` e quadrato animato), riusati nei 10 punti configurati.

## 2. Validazione e integrità dei dati

Definita in `src/lib/schema.ts` ed eseguibile con `npm run validate:data` (oltre che nei test Vitest):

- Verifica schema Zod di `config.json` e di tutti e 4 i file `translations/*.json`.
- Blocca **ID duplicati** in moduli, blocchi `come-arrivare`, step `accesso`, sezioni `la-casa`, categorie e luoghi `dintorni`, voci `consigli`.
- Blocca **URL non ammessi** (richiede esclusivamente `https://` per URL esterni e percorsi sicuri `/properties/...` per asset locali).
- Blocca **URL duplicati** in `mapsCatalog`.
- Verifica l'esistenza su disco di `logoPath` e di tutti i file dichiarati in `media.videos`.
- Verifica la completezza delle traduzioni in `it`, `en`, `es`, `fr` per ogni modulo, blocco, step, sezione, categoria, luogo, consiglio e titolo video. Un ID tecnico non viene mai mostrato silenziosamente al posto di una traduzione mancante.

## 3. Lingue, `html lang` e navigazione

- Lingue supportate: `it`, `en`, `es`, `fr` tramite query string `?lang=it|en|es|fr`.
- Risoluzione unica in `src/lib/i18n.ts` (`resolveLang`): default `it` per parametro assente, vuoto o sconosciuto.
- `src/proxy.ts` risolve la lingua lato server e la propaga via header `x-guest-guide-lang` a `src/app/layout.tsx`, garantendo `<html lang="...">` corretto già nell'HTML SSR iniziale senza `suppressHydrationWarning`.
- `LanguageSelector` renderizza link `<a>` reali con `href` aggiornato (incluso l'hash della sezione aperta e gli altri parametri query), supportando Ctrl/Cmd-clic e apertura in nuova scheda. Sul clic normale usa `router.replace(..., { scroll: false })` per sostituire la voce corrente della cronologia.
- Rotte e redirect:
  - `/` -> redirect a `/demo` (conservando `?lang=` se presente).
  - `/demo` -> Home a due colonne (8 tessere visibili inizialmente).
  - `/demo/assistenza` -> redirect a `/demo/contatti?lang=...`.
  - Modulo disattivato o `consigli` vuoto -> redirect a `/demo?lang=...`.
  - Slug proprietà o modulo sconosciuto -> HTTP `404`.

## 4. Grafica, accessibilità e interazione

- Stile sobrio bianco e nero (`#FFFFFF` / `#111111` / `#4A4A4A` / `#F5F5F5`), icone lineari SVG uniformi, bordi netti, angoli arrotondati, larghezza desktop limitata (`max-w-[560px]`).
- **Home**: griglia a 2 colonne (`auto-rows-fr`), tutte le tessere con identiche dimensioni sulla stessa schermata, altezza minima `130px`, icone `56px`, etichette `16px` complete senza ellissi né tagli, espansione uniforme con traduzioni lunghe e testo ingrandito.
- **CTA primari**: sfondo nero e testo bianco con target minimo `44×44 px` e focus evidente (`:focus-visible`) per Maps, trasporti, Guarda il video, Copia, Recensione e conferma chiamata 112.
- **Barra `Torna alla Home`**: fissa in basso nei moduli con `safe-area-inset-bottom`, spazio riservato su `<main>` e `z-20` sotto i dialog (`z-50`).
- **Accordion esclusivi** (`La casa`, `Dintorni`, `Consigli`):
  - Uno aperto per volta, richiudibile, inizialmente chiusi senza hash valido.
  - Aggiornamento hash tramite `history.replaceState(window.history.state, "", nextUrl)` senza accumulare voci nella cronologia.
  - `[hidden] { display: none !important; }` garantisce che i pannelli chiusi non siano visibili né raggiungibili con `Tab`.
  - Hash sconosciuti, categorie vuote (`drinks`) e sezioni nascoste (`lavastoviglie`) non aprono nulla e non generano errori.

## 5. Riepilogo moduli implementati

1. **Come arrivare**: blocchi Fiumicino, Ciampino, Termini, link Maps generici dichiaratamente dimostrativi, collegamento interno a `#termini` con `scroll-margin-top`.
2. **Accesso**: indirizzo dimostrativo letto dal config, nota sull'assenza di codici reali, 6 step sequenziali leggibili anche senza video, 4 associazioni video (`portone`, `scale-ascensore`, `porta-esterno`, `porta-interno`).
3. **Wi-Fi**: SSID `GuestGuide-DEMO`, password `SoloEsempio-1234`, pulsante Copia con verifica reale su `navigator.clipboard.writeText`, feedback `Copiato` (testo + inversione cromatica) e gestione errori, avviso modem/gateway + 1 video (`modem-gateway`).
4. **La casa**: 10 sezioni nell'ordine previsto; `lavastoviglie` vuota e nascosta ma predisposta con ID stabile tra `forno` e `macchina-caffe`; 5 associazioni video (`climatizzatore`, `riscaldamento`, `lavatrice`, `tv-netflix`, `finestre-persiane`).
5. **Dintorni**: 15 esercizi chiaramente fittizi su 4 categorie attive (`dining` 7 di cui 4 consigliati, `sweetBreaks` 4, `groceries` 2, `usefulServices` 2 di cui 1 consigliato); `drinks` vuota e nascosta; ordinamento stabile consigliati-prima; link Maps generici con `target="_blank" rel="noopener noreferrer"` e `aria-label` distintivo.
6. **Consigli**: predisposto ma `enabled: false` e vuoto in `properties/demo/config.json`; testato con fixture isolate in `tests/fixtures/properties/`.
7. **Emergenze**: solo `112`, indirizzo/città/piano di esempio, pulsante `<button>` (nessun `tel:`), dialog con focus iniziale su `Annulla`, `Escape`, protezione doppio tap, `demoMode: true` con conferma di simulazione; adattatore reale separato in `src/lib/emergency-call.ts` verificato solo con mock; numero leggibile senza JS.
8. **Contatti**: spiega il gruppo WhatsApp del soggiorno gestito dai due host nello scenario demo (nessun link/numero/form/promessa 24/7), richiamo condizionale a Emergenze con lingua preservata.
9. **Recensione**: invito neutrale a raccontare l'esperienza su Google e sulla piattaforma di prenotazione, nota separata per suggerimenti nel gruppo WhatsApp, CTA dimostrativo localizzato (`Prova il pulsante recensione`) + campo configurabile `reviewUrl`.

## 6. Player video condiviso

- Nessuna richiesta `.mp4` al caricamento pagina o all'apertura di un accordion: il tag `<video>` viene montato solo all'apertura del dialog.
- Nessun autoplay; controlli nativi, `playsInline`, proporzioni preservate (`object-contain`), fullscreen nativo, layout compatibile con orientamento orizzontale e `Chiudi` sempre raggiungibile.
- Pausa, azzeramento `currentTime` e scaricamento sorgente alla chiusura o navigazione; riapertura sempre da `0:00`.
- Link diretto di fallback visibile solo in caso di errore di riproduzione.
