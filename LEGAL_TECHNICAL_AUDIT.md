# Audit Tecnico di Conformità Normativa — Studio di Logopedia

> **AVVISO IMPORTANTE (NON È CONSULENZA LEGALE):** Il presente documento e i testi delle pagine `/privacy-policy` e `/cookie-policy` costituiscono un supporto tecnico e bozze strutturali. **Devono essere revisionati, completati e validati da un consulente legale / DPO / esperto privacy** prima della messa in produzione definitiva.

---

## 1. Modifiche tecniche applicate (file per file)

### Self-hosting font ed eliminazione richieste silenti verso CDN terze
- **`frontend/index.html`**: rimossi i tag `<link>` verso `https://fonts.googleapis.com` e `https://fonts.gstatic.com`.
- **`frontend/package.json` / `frontend/src/main.tsx`**: installati e importati localmente `@fontsource-variable/fraunces`, `@fontsource-variable/plus-jakarta-sans` e `@fontsource/inter`.
- **`frontend/src/styles.scss`**: aggiornate le `font-family` per utilizzare i font locali (`Fraunces Variable`, `Plus Jakarta Sans Variable`, `Inter`).
- **`firebase.json`**, **`netlify.toml`**, **`frontend/netlify.toml`**: rimossi `https://fonts.googleapis.com` e `https://fonts.gstatic.com` dalle policy `Content-Security-Policy`.

### Blocco preventivo mappe terze parti e Banner Cookie conforme al Garante
- **`frontend/src/core/services/consent.service.ts`** *(nuovo)*: gestione del consenso tecnico in `localStorage` (`cookie_consent_v1`) senza dati personali né tracciamento, con stato granulare per `externalMaps` (disattivato di default).
- **`frontend/src/app/components/CookieConsentBanner.tsx` & `CookieConsentBanner.scss`** *(nuovi)*: banner/modale conforme alle Linee Guida del Garante:
  - Pulsanti **Rifiuta** e **Accetta** con pari evidenza grafica.
  - Pulsante di chiusura **`×`** equivalente al rifiuto dei servizi non tecnici.
  - Pannello **Personalizza** per gestire le mappe OpenStreetMap e link diretti a `/privacy-policy` e `/cookie-policy`.
- **`frontend/src/app/components/OsmMap.tsx`**: caricamento dei tile di `tile.openstreetmap.org` bloccato preventivamente finché `consent.externalMaps === false`; al suo posto viene mostrato un segnaposto informativo con pulsante di consenso esplicito e link esterno (`rel="noopener noreferrer"`).

### Obblighi informativi nel Footer & Pagine Legali
- **`frontend/src/App.tsx`**:
  - Integrato `<CookieConsentBanner />`.
  - Aggiornato il footer (visibile su tutte le pagine) con: Nome e Cognome (`Dott.ssa Eleonora Mariotti`), qualifica (`Logopedista`), `P.IVA 02062460429`, iscrizione Albo (`Albo TSRM-PSTRP AN-AP-FM-MC n. 415`), segnaposto PEC (`[DA COMPILARE: Indirizzo PEC]`), sedi operative e contatti, link a `/privacy-policy`, `/cookie-policy` e pulsante **Preferenze Cookie**.
- **`frontend/src/pages/privacy/PrivacyPage.tsx`** *(aggiornato)* e **`frontend/src/pages/cookie/CookiePage.tsx`** *(nuovo)*:
  - Rotte registrate in `frontend/src/main.tsx`: `/privacy-policy` e `/cookie-policy` (con redirect da `/privacy` a `/privacy-policy`).

### Hardening GDPR del Form Contatti (Art. 9 GDPR)
- **`frontend/src/pages/contatti/ContattiPage.tsx`**:
  - Inserito avviso visibile prima del campo messaggio che invita l'utente a **non inserire diagnosi, referti o dati clinici dettagliati** (principio di minimizzazione ex Art. 9 GDPR).
  - Checkbox obbligatoria e **non preselezionata** collegata a `/privacy-policy` con blocco del submit finché non spuntata.
  - Rimosso `console.warn` dal blocco `catch` (zero log di dati utente in console lato client).
  - Invio verso `/api/contacts` su HTTPS in produzione.

### Isolamento Assistente IA Locale (Ollama / Proxy Clinico)
- Verificato che **`frontend/vite.config.ts`** e **`frontend/src/**`** non importano né includono codice di `ai-engine/` o `clinical-app/`.
- Verificato in **`beckend/index.js`** che `/api/clinical` è montato solo se presente `routes/clinicalRoutes.js` ed è protetto dal middleware `requireClinicalAccess` (solo loopback locale senza header di proxy esterni, oppure `CLINICAL_API_TOKEN` timing-safe).

---

## 2. Elenco completo dei `[DA COMPILARE]` prima di andare online

1. **`[DA COMPILARE: Indirizzo PEC]`** — in `frontend/src/App.tsx` (footer) e `frontend/src/pages/privacy/PrivacyPage.tsx` (art. 1 Titolare e art. 6 Diritti).
2. **`[DA COMPILARE: Indirizzo sede legale/fiscale]`** — in `frontend/src/pages/privacy/PrivacyPage.tsx` (se diverso dalle sedi operative già indicate).
3. **`[DA COMPILARE: indicare il provider effettivo in uso tra Netlify / Vercel / Firebase Hosting]`** — in `frontend/src/pages/privacy/PrivacyPage.tsx` (sezione 4, in base al servizio di deploy effettivamente attivo).
4. **`[DA COMPILARE: nome provider SMTP, es. Gmail / SMTP dedicato]`** — in `frontend/src/pages/privacy/PrivacyPage.tsx` (sezione 4).
5. **`[DA COMPILARE: es. 12 mesi dall'ultimo contatto]`** — in `frontend/src/pages/privacy/PrivacyPage.tsx` (sezione 5, periodo di conservazione delle richieste di contatto).

---

## 3. Elenco esatto dei fornitori esterni rilevati nel codice

| Fornitore / Servizio | Dove è usato | Finalità / Note tecniche | Azione richiesta (DPA / Extra-UE) |
|---|---|---|---|
| **Hosting SPA** (`Netlify` / `Vercel` / `Firebase Hosting`) | Configurazioni deploy (`netlify.toml`, `vercel.json`, `firebase.json`) | Erogazione sito statico e Serverless Functions | Scegliere il provider definitivo, verificare DPA (art. 28 GDPR) e trasferimenti extra-UE |
| **Server SMTP / Email** (`Nodemailer` in `beckend/controllers/contactController.js`, `netlify/functions/contacts.js`, `frontend/netlify/functions/contact.js`) | Invio email dal form contatti | Recapito richiesta alla casella dello studio | Verificare DPA con il provider SMTP utilizzato |
| **Google Places API** (`beckend/services/googleReviewsService.js`, `netlify/functions/reviews.js`) | Chiamata **lato server** per `/api/reviews` | Recupero recensioni senza chiamate dirette dal browser | Verificare termini Google Cloud / Places e policy di caching |
| **OpenStreetMap** (`tile.openstreetmap.org` in `frontend/src/app/components/OsmMap.tsx`) | Pagina `/sedi` | Mappe interattive (**bloccate fino a consenso esplicito**) | Mantenuto blocco preventivo; linkata Privacy Policy OSM |
| **Instagram** (`instagram.com` in `frontend/src/App.tsx`) | Link esterno nel footer (`rel="noopener noreferrer"`) | Semplice collegamento ipertestuale (nessun widget/pixel) | Nessun caricamento automatico al render della pagina |

*Nota: Google Fonts CDN è stato completamente rimosso e sostituito con font self-hosted.*

---

## 4. Checklist verifiche legali e deontologiche a carico del professionista

- [ ] **Revisione legale completa** di `/privacy-policy` e `/cookie-policy` da parte di un consulente privacy/legale.
- [ ] **Compilazione di tutti i `[DA COMPILARE]`** (PEC, sede legale/fiscale, provider hosting effettivo, provider SMTP, tempi di conservazione).
- [ ] **Verifica DPA (Art. 28 GDPR)** e clausole di trasferimento dati extra-UE (SCC / Data Privacy Framework) per hosting e provider email/SMTP.
- [ ] **Verifica deontologica (Legge 145/2018 commi 525 e 536)**: dalla scansione tecnica attuale non emergono offerte promozionali, sconti, "prime visite gratuite" o promesse di risultati garantiti; si raccomanda comunque la validazione finale dei testi di Home, Chi sono, Servizi, FAQ, Blog e Testimonianze con l'Ordine TSRM-PSTRP / consulente deontologico.
- [ ] **Verifica consenso sanitario separato**: raccogliere il consenso al trattamento dei dati particolari ex Art. 9 GDPR su modulistica dedicata in sede di presa in carico clinica (non tramite modulo web).
- [ ] **Verifica post-deploy**: controllare in produzione che gli header CSP/HTTP siano attivi, che il sito risponda solo su HTTPS e che `OsmMap` resti bloccato fino al consenso.
