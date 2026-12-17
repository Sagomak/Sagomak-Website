# Contenuti da completare (sito pubblico, ex versione tour)

Questo elenco raccoglie tutto quello che nel sito è ancora un segnaposto o un testo da confermare. Ogni voce indica dove si trova e cosa serve.

## Social e link esterni

Si cambiano tutti in `lib/site.ts`, in `SOCIAL_LINKS`: basta inserire l'indirizzo e togliere `todo: true`. Finché hanno `todo: true` non compaiono nel sito.

- [ ] Instagram: manca l'indirizzo del profilo
- [ ] X: manca l'indirizzo del profilo
- [ ] YouTube: manca l'indirizzo del canale
- [ ] TikTok: manca l'indirizzo del profilo
- [ ] LinkedIn: oggi punta ancora alla pagina MyElleLab, va aggiornato quando cambia nome
- [ ] Pagina sviluppatore App Store: `APP_STORE_DEVELOPER_URL`, al momento non è usata

## Indirizzi email

Anche questi sono in `lib/site.ts`.

- [ ] press@sagomak.com e support@sagomak.com: oggi nel sito puntano entrambe a hello@sagomak.com. Quando le caselle esistono, si rimettono in `PRESS_EMAIL` e `SUPPORT_EMAIL`

## Pagina About (`app/(tour)/(site)/about/page.tsx`)

- [ ] Personaggi del team: oggi tutti e cinque mostrano solo le iniziali (LF, DF, LC, GR, LB), senza nome, descrizione e statistiche. Da decidere cosa scrivere nella scheda di ognuno; i personaggi disegnati si possono adattare a ciascuno (capelli, colori, oggetto in mano)
- [ ] Le tre regole dello studio ("Draw it first", "Quiet technology", "Made to last"): testo da confermare
- [ ] Eventuali foto del team, al posto delle iniziali

## Pagina Contact (`app/(tour)/(site)/contact/page.tsx`)

- [ ] La frase "The studio works remotely. We usually answer within a few working days" va confermata

## Home (`app/(tour)/(site)/page.tsx`)

- [ ] Sezione "How we work" (Notice, Sketch, Build, Refine): testi da confermare

## Minigames

- [ ] Non esiste ancora nessun gioco: ci sono tre schede "coming soon"
- [ ] Il pulsante "Tell us to write" porta alla pagina Contact, perché manca una newsletter vera

## Pagine legali

Sono strutturate, con indice e sezioni, ma il testo legale va scritto dallo studio. In ogni sezione da completare c'è l'elenco di cosa deve coprire. Finché una pagina ha sezioni senza testo risponde 404 e non compare nel footer; quando è scritta va aggiunta a `LEGAL` in `components/tour/SiteFooter.tsx`. Restano escluse dai motori di ricerca.

- [ ] Privacy Policy: titolare del trattamento, dati raccolti da ogni app, SDK di terze parti, conservazione, diritti GDPR
- [ ] Terms of Use: licenza, uso consentito, abbonamenti e rimborsi, proprietà intellettuale, responsabilità, legge applicabile
- [ ] Company details: ragione sociale, sede legale, numero di registro, partita IVA
- [ ] Cookies: pubblicata con data 17 December 2026; il testo descrive quello che fa davvero il codice (tema salvato nel browser, Vercel Analytics senza cookie), va comunque confermato

## Licenze e note tecniche

- [ ] Font Excalifont: preso dal repository ufficiale di Excalidraw, licenza SIL OFL 1.1, da verificare prima della pubblicazione
- [ ] Font Caveat: Fontsource, licenza SIL OFL 1.1
- [ ] Voce del tour (ElevenLabs): verificare la licenza commerciale delle clip
- [ ] I file `public/illustrations/suite-*.svg` non sono più usati e si possono cancellare
