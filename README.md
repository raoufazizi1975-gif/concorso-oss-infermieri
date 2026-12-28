# ConcorsoCare — concorsi-oss-infermieri.it

Sito statico (HTML/CSS/JS vanilla, nessun build step) di preparazione ai concorsi OSS e Infermieri: quiz gratuiti per materia con spiegazioni, simulazione d'esame (20 domande, 20 minuti, correzione solo alla fine), lezioni brevi, sezione concorsi con link ufficiali e vetrina prodotti non ancora attiva.

## Struttura
- `index.html` — home con hero, percorsi, quiz, simulazione, lezioni, concorsi, prodotti
- `style.css` — stili (mobile-first)
- `app.js` — logica quiz/simulazione/progressi (localStorage)
- `data-domande-oss.js` — banca domande OSS (`window.DOMANDE_OSS`)
- `data-domande-infermieri.js` — banca domande Infermieri (`window.DOMANDE_INFERMIERI`)
- `data-lezioni.js` — lezioni (`window.LEZIONI`)
- `chi-siamo.html`, `privacy.html`, `cookie.html`, `termini.html` — pagine legali con segnaposto `[DA COMPILARE]`
- `404.html`, `robots.txt`, `sitemap.xml` — SEO e pagina errore personalizzata

## Collegare Vercel al repository
1. Carica questi file nel repository GitHub `raoufazizi1975-gif/concorso-oss-infermieri` (branch `main`).
2. Su Vercel: **Add New → Project → Import** del repository.
3. Framework Preset: **Other** (sito statico). Nessun comando di build, nessuna cartella di output da impostare: la root del repo è la root del sito.
4. In **Settings → Domains** collega `www.concorsi-oss-infermieri.it` (e il dominio senza www con redirect) seguendo le istruzioni DNS di Vercel.
5. Imposta un **tetto di spesa** (Spend Management) prima di passare a un piano a pagamento.
6. Ogni push su `main` pubblicherà automaticamente una nuova versione; le pull request generano anteprime.

## Aggiornare domande e lezioni
- Domande: aggiungi oggetti ai file `data-domande-*.js` nel formato
  `{materia:"...", domanda:"...", opzioni:["...","...","...","..."], corretta:0, spiegazione:"..."}`
  (`corretta` è l'indice 0-3 dell'opzione giusta). I contatori in home si aggiornano da soli.
- Banca domande generale al 27/12/2026: **113 OSS + 110 Infermieri = 223 domande** con spiegazione; con le 63 domande da concorsi veri il totale in home è **286**. Aggiornare i conteggi statici (home, pagine quiz/SEO, chi-siamo) quando la banca cambia.
- Lezioni: aggiungi oggetti a `data-lezioni.js` con `{percorso:"OSS"|"Infermieri", titolo:"...", testo:"<p>...</p>"}`.
- Dopo ogni modifica: `node --check` sui file JS modificati e prova locale con `python3 -m http.server` nella cartella.

## Prima di vendere (checklist obbligatoria)
- [ ] **Revisione professionale delle domande e delle lezioni** da parte di un OSS/infermiere esperto o formatore: i contenuti attuali sono originali e di studio generale, ma vanno validati prima di farli pagare.
- [ ] Dati legali reali al posto dei `[DA COMPILARE]` (gestore, partita IVA, sede, contatti, PEC) e revisione di privacy/cookie/termini/rimborsi.
- [ ] Inquadramento fiscale verificato con commercialista/CAF (partita IVA, regime, contributi) in base alla situazione personale.
- [ ] Pagamenti: account Stripe (o equivalente), integrazione checkout, fatture/ricevute, gestione rimborsi e recesso. Nel sito non ci sono chiavi né pagamenti attivi: la sezione prodotti è solo una vetrina "in arrivo".
- [ ] Account utenti e protezione dei contenuti a pagamento (oggi i progressi sono solo in localStorage e tutto il contenuto è pubblico).
- [ ] Vercel Pro (uso commerciale) con tetto di spesa impostato.
- [ ] Banca domande ampliata (obiettivo 300+ per percorso) e lezioni complete prima di promettere un "pacchetto completo".
- [ ] Nessuna promessa di superamento del concorso in testi e pubblicità.

## Note
- Nessun dato personale viene raccolto dalla versione attuale; nessun cookie di profilazione.
- I link ai bandi puntano alle fonti ufficiali (inPA, Ministero della Salute, FNOPI).

## Foto, favicon e icone (restyling 2026-12-27)
- `hero.jpg` — gruppo di tre giovani operatori sanitari in divisa blu in azione in laboratorio di simulazione su manichino (elettrodi/ECG), licenza libera Pexels foto 35645530, ritagliata in locale 1280×900. Credito: Foto Pexels 35645530 (licenza Pexels, uso gratuito anche commerciale, attribuzione non richiesta). Fonte: https://images.pexels.com/photos/35645530/pexels-photo-35645530.jpeg — Limite: non scattata in Italia; sul petto di una divisa resta un piccolo logo parziale non interamente leggibile alla dimensione hero.
- `favicon.svg` — favicon originale creata per il sito: libro aperto bianco con croce medica corallo su fondo teal (studio + professioni sanitarie). Collegata in tutte le pagine.
- `apple-touch-icon.png` — icona 180×180 con lo stesso motivo, per iPhone/iPad.
- Icone accanto a titoli e sottotitoli: SVG inline originali in stile unico (tratto, `currentColor`, `aria-hidden="true"`), nessun emoji come icona.
- Colori titoli: petrolio scuro `#06333d` su fondi chiari (contrasto >12:1), bianco solo su hero teal scuro (≥5,2:1), accenti ambra `#f4b942` e corallo `#c2410c`.

## Domande da concorsi veri (aggiornamento 2026-12-27)
- `data-concorsi-veri.js` contiene `window.CONCORSI_VERI` e `window.DOMANDE_CONCORSI_VERI`, separati dall'allenamento generale originale.
- Categorie: **A Sanitari** (ospedali, USL, ASL, SSR) e **B RSA/case di riposo/strutture per anziani e invalidi** (ASP/IPAB, CRA, centri diurni). Filtri per categoria e profilo OSS/Infermieri; schede con ente, città, data, numero domande e link fonte.
- Fonti solo ufficiali enti/inPA. La risposta è marcata ufficiale solo con chiave pubblicata dall'ente (`verificata:true`). Se la chiave manca: `verificata:false`, etichetta «risposta da verificare», nessun punteggio ed esclusione dalla simulazione con punteggio (la simulazione usa solo l'allenamento generale).
- Concorsi caricati: SSR Umbria/Azienda Ospedaliera di Perugia, Infermieri, prove a Foligno 16–18/09/2025, 30 domande prova scritta Busta 8 con chiave inPA (escluse 2 riserve annullate); ASP Circondario Imolese, OSS, Imola 23/09/2025, 19 domande con soluzioni evidenziate nella fonte inPA (esclusa domanda 9: due lettere evidenziate); Centro Servizi Sociali Villa Serena, OSS, Valdagno 04/11/2025, 8 domande senza chiave pubblicata; ASP Opus Civium, Infermieri, Castelnovo di Sotto, bando 18/12/2025 e tracce 11/03/2026, 6 domande senza chiave etichettata.
- Totale caricato: 63 domande da concorsi veri, 49 con chiave ufficiale verificata e 14 da verificare. Categoria A: 30 verificate. Categoria B: 33 caricate, 19 verificate e 14 da verificare. Il limite B dipende dalle fonti: molte ASP/RSA pubblicano tracce senza chiave testuale; non sono state inventate risposte.
- Esclusi/non caricati: AUSL Romagna e AUSL Bologna OSS (domande ufficiali senza chiave), ASST Garda (tracce aperte), ASL1 Liguria (tracce non reperite), ASC InSieme (chiave Busta 3 senza testo domande recuperato), ASP Parma questionari senza chiave verificabile nelle fonti consultate, banche commerciali/Docsity/Scribd.
- Copyright/metodo: tracce ufficiali pubblicate per trasparenza, con fonte e link su ogni scheda/domanda; spiegazioni brevi originali ConcorsoCare distinte dalla risposta ufficiale. Prima della vendita serve comunque revisione professionale e verifica diritti/aggiornamenti.
- Foto home (aggiornata 2026-12-27, Task A): gruppo di tre giovani operatori sanitari adulti in divisa blu generica in azione in laboratorio di simulazione, mani sul manichino con elettrodi. Fonte Pexels foto 35645530 (https://images.pexels.com/photos/35645530/pexels-photo-35645530.jpeg), licenza libera Pexels, ritagliata in locale 1280×900 come `hero.jpg`. Alt/didascalia in `index.html` da aggiornare di conseguenza (non modificati in questo task). Limite: non è una foto scattata in Italia; piccolo logo parziale sulla divisa centrale, non interamente leggibile alla dimensione hero.
- Header mobile: menu a scorrimento orizzontale su una riga, header opaco, ancore con scroll-margin-top; titolo hero in tre colori (bianco, ambra, corallo chiaro) con icona per riga.

## Arricchimento 2026-12-27: concorsi aperti, novità, lavoro, libri, estero, extra
- Foto home: GRUPPO di tre giovani operatori sanitari in divisa blu in azione in laboratorio di simulazione su manichino con elettrodi ECG. Fonte Pexels foto 35645530, licenza libera Pexels, credito in didascalia/footer. Limiti: non scattata in Italia; piccolo logo parziale sulla divisa centrale sfocato in locale per non mostrare scritte straniere.
- `data-concorsi-aperti.js` (`window.CONCORSI_APERTI`): 29 concorsi aperti verificati il 28/12/2026 su inPA/Gazzetta Ufficiale/siti enti (8 OSS, 21 Infermieri; 16 Sanitari, 13 RSA/ASP; 2.545 posti complessivi), ordinati per scadenza, filtri profilo/categoria, badge scade oggi/presto, download scadenze .ics. Ogni scheda: ente, città/luogo, posti, profilo, categoria, scadenza+ora, note, fonte ufficiale, data verifica. Escluse procedure con URL ufficiale non recuperato (Ca' Arnaldi, ASP Ragusa, Scalabrin), mobilità riservate a dipendenti PA, stabilizzazione riservata, incarichi libero-professionali e avvisi senza scadenza definita. Correzioni verificate: ASST Rhodense scadenza bando integrale 28/12/2026 23:59 (non 27/12 Gazzetta); ASP Siena 31/12 12:00 da bando (non 3/1 Gazzetta); Liguria 600 posti da bando (scheda inPA errata 300).
- Sezione Novità: CCNL Sanità 2025-2027 (ipotesi ARAN 29/7/2026, parere Governo condizionato 3/12/2026, certificazione Corte dei conti 18/12/2026, firma definitiva attesa 4/1/2027 non ancora avvenuta al 27/12/2026; tabellari per area, OSS 112,60 € e infermieri 130,20 € a regime 2027, specificità infermieristica totale 181,14 € dal 2026, medie/arretrati con distinzione perimetri), CCNL Funzioni Locali 2025-2027 definitivo 28/10/2026 (medie 152/141 €, arretrati medi 1.136 €, tabellari per area, indennità comparto 2027), nuovo profilo OSS DPCM 25/3/2025, Assistente Infermiere DPCM 28/2/2025. Fonti ARAN/Corte dei conti/Gazzetta linkate in pagina.
- Sezione Lavoro: canali veri (inPA/avvisi, Centri per l'impiego, SIISL, EURES, agenzie autorizzate/cooperative/RSA/cliniche), CV, anti-truffa, bacheca cerco/offro lavoro predisposta ma NON attiva e senza raccolta dati personali.
- Sezione Libri nostri: 3 schede segnaposto (quiz OSS, quiz Infermieri, guida RSA) badge in arrivo, nessun prezzo, nessun pagamento, predisposta per link Amazon futuri.
- Sezione Dall'estero all'Italia: studiare Infermieristica/Medicina (Universitaly, diploma 12 anni, dichiarazione di valore/CIMEA, italiano B2, semestre filtro Medicina, test professioni sanitarie, visto/permesso studio, tasse indicative, crediti), infermiere qualificato all'estero (riconoscimento Ministero Salute UE 3 mesi/extra-UE 4 mesi da pratica completa, documenti, traduzioni/apostille, bollo 16 €, PEC, misure compensative, OPI+B2, scadenza 2 anni extra-UE, permesso lavoro, divieto esercizio prima del riconoscimento), OSS dall'estero (qualifica regionale 1.000 ore, procedura Ministero F5 per UE, equipollenza/integrazione regionale per extra-UE, italiano B1). Fonti ufficiali linkate; avviso non consulenza legale.
- Idee extra realizzate: domanda del giorno, percorso da zero a OSS/infermiere in 6 passi, checklist documenti, calcolatore stipendio lordo/netto indicativo con disclaimer, glossario sigle, FAQ, calendario scadenze .ics.
- Navigazione aggiornata (menu mobile a scorrimento orizzontale), icone SVG vicino a ogni titolo, contatore concorsi aperti dai dati.

### Aggiornamento periodico obbligatorio (settimanale)
1. Concorsi aperti: ogni settimana rimuovere scaduti da `data-concorsi-aperti.js`, cercare nuovi bandi OSS/Infermieri su inPA + Gazzetta 4ª serie + siti ASL/ASP, verificare proroghe/rettifiche sul bando integrale (non solo estratto Gazzetta), aggiornare data «Aggiornato il…» in pagina e campo `verificato`.
2. Novità: controllare firma definitiva CCNL Sanità attesa 4/1/2027 e testo definitivo (parere Governo condizionato a indicazioni MEF: fondi/indennità possono differire dall'ipotesi); aggiornare scheda appena firmato e quando aumenti/arretrati arrivano in busta.
3. Estero: aggiornare ogni anno circolare MUR/MAECI Universitaly, decreti semestre filtro e test professioni sanitarie (date, posti, contributi), modulistica Ministero Salute riconoscimento e costi OPI.
4. Lavoro: non pubblicare annunci scaduti; bacheca solo dopo privacy, moderazione e verifica datori.


## Foto hero reparto italiano (aggiornata 2026-12-27)
- `hero.jpg` — corridoio di reparto dell'ospedale San Salvatore di Pesaro con operatrice sanitaria in divisa blu, marzo 2020, periodo Covid. Autore: Alberto Giuliani. Licenza: CC BY-SA 4.0. Fonte: https://commons.wikimedia.org/wiki/File:Covid-19_San_Salvatore_09.jpg — ritagliata in locale a 1280×900. Credito in didascalia e footer. Limite onesto: è una foto italiana vera e libera, ma del periodo Covid, con una sola operatrice stanca a fine turno, non un gruppo giovane in azione; le foto italiane libere trovate sono quasi tutte di quel periodo, mentre foto di giornali/enti senza licenza libera non sono state usate.


## SEO e pubblicazione su Google (Search Console) — passi per Azizi

Aggiornato il 27 dicembre 2026. Nessuna promessa di prima posizione: Google decide in base a qualità, pertinenza e autorevolezza; questi passi servono a far trovare e indicizzare il sito correttamente.

### Cosa è già pronto nel sito
- Title e meta description ottimizzati per ricerche reali (concorso OSS, concorso infermieri, quiz OSS, domande concorsi veri, concorsi aperti, lavorare in RSA, riconoscimento titolo infermiere estero), canonical, Open Graph/Twitter, robots meta, theme-color.
- Dati strutturati JSON-LD: WebSite, Organization, FAQPage (solo FAQ visibili), ItemList guide; sulle pagine guida anche WebPage/BreadcrumbList/FAQPage.
- Pagine guida indicizzabili: quiz-oss.html, quiz-infermieri.html, concorsi-aperti.html, domande-concorsi-veri.html, lavorare-rsa.html, infermiere-estero-italia.html, linkate dal footer.
- sitemap.xml completa con lastmod e robots.txt con riferimento alla sitemap.

### Cosa deve fare Azizi con i suoi account (dopo la pubblicazione su Vercel)
1. Vai su search.google.com/search-console e accedi con il tuo account Google.
2. Aggiungi proprietà di tipo **Dominio**: concorsi-oss-infermieri.it. Google ti darà un record TXT da inserire nel DNS del dominio (presso il registrar/DNS, es. Cloudflare): copialo esattamente, salvalo, poi premi Verifica. Alternativa più semplice: proprietà **Prefisso URL** https://www.concorsi-oss-infermieri.it/ e verifica con file HTML da caricare nella radice del sito (chiedi a Muse di inserirlo nel repository prima della pubblicazione) o con meta tag.
3. Dopo la verifica: menu **Sitemap** → inserisci `sitemap.xml` → Invia. Controlla che lo stato diventi «Riuscita».
4. Menu **Controllo URL**: incolla la home e ogni pagina guida, premi «Richiedi indicizzazione» una per una (con calma, poche al giorno).
5. Nei giorni seguenti controlla **Pagine** (indicizzate/escluse e motivi) e **Rendimento** (query e clic). Segnala a Muse eventuali errori: li correggiamo nel codice.
6. Ripeti su **Bing Webmaster Tools** (bing.com/webmasters): puoi importare la proprietà da Search Console o verificare con lo stesso DNS, poi invia la stessa sitemap.
7. Aggiorna contenuti e concorsi aperti ogni settimana: Google premia pagine fresche e utili; aggiorna anche la data «Aggiornato il» e lastmod in sitemap.

### Cosa può fare Muse
Preparare meta tag/file di verifica nel codice, correggere errori di indicizzazione segnalati, aggiornare sitemap/contenuti, controllare che le pagine rispondano. Muse non può accedere al tuo account Google né garantire posizioni.

## Lingue del sito
Selettore nel menù: Italiano, English, Français, Română, Shqip, العربية, Español, Українська, اردو. Traduzione propria client-side (nessun servizio esterno che traccia gli utenti) di navigazione, hero, titoli, pulsanti, filtri e footer; arabo/urdu RTL. Domande e guide dettagliate restano in italiano, lingua dei concorsi, con avviso tradotto. Scelta salvata in localStorage.

## Strumenti unici
Piano di studio personalizzato stampabile, analisi punti deboli per materia, ripasso errori salvati, confronto contratti Sanità/Enti locali/RSA, glossario sanitario multilingue, percorso guidato «Da dove parto?». Tutto in locale (localStorage), nessuna raccolta dati personali.

## Redesign compatto a card (27 dicembre 2026)
- Home compatta: quick-nav scorrevole, griglie di card con icona/foto, elenchi lunghi limitati alle prime 6 card con pulsante «Mostra tutti/Mostra meno» (concorsi aperti, lezioni, problematiche, corsi); novità e lavoro ripiegati con «Leggi tutto»; guida estero chiusa di default in home. Logica in `compact.js`, stili in fondo a `style.css`. Contenuto completo sempre nel DOM e nelle pagine guida indicizzabili.
- Nuova sezione «Problematiche e storie vere»: 12 card (8 dati verificati, 3 storie documentate, 1 esempio collettivo documentato) con badge distinti, numero grande, «cosa può aiutare» e fonte linkata con anno (FNOPI, ONSEPS/Ministero Salute, INAIL, studio BENE, ARAN, OCSE, ISTAT, Regione Puglia, ANSA). Nessuna cifra inventata; distinzioni segnalazioni/infortuni e presidi/RSA esplicitate in card.
- Nuova sezione «Corsi e lezioni da istituti e università»: 8 card con filtri OSS/Infermieri/Università/Didattica, corsi OSS accreditati 1.000 ore con tirocinio (fonti Regioni Emilia-Romagna, Friuli Venezia Giulia, Campania), laurea Infermieristica L/SNT1 e test (FNOPI/MUR), master universitari reali (Padova area critica, Firenze wound care 2.300 € da bando), ECM FNOPI, lezioni gratuite del sito. Avviso anti-truffa: nessun corso serio garantisce assunzione o concorso.
- Foto card in `img/` (licenza libera Pexels, verificate visivamente, adulti, nessuna scritta straniera leggibile): card-oss.jpg (Pexels 16364306), card-infermieri.jpg (6129242), card-rsa.jpg (18459198), card-team.jpg (6129657), card-studenti.jpg (3985149). Credito in footer. Hero reparto Pesaro invariata, senza didascalia.
- Traduzioni: 68 chiavi complete in 9 lingue (aggiunte problematiche, corsi, mostra tutti/meno, leggi tutto).

## Homepage hub + Servizi ponte famiglie-professionisti (27 dicembre 2026)
- Hero gioiosa: due giovani operatrici sorridenti, foto immagine generata con intelligenza artificiale a scopo illustrativo
- Homepage hub (`hub.js`): hero breve + 14 card cliccabili con foto, titolo e sottotitolo di una riga; card Servizi in evidenza. Tutte le sezioni dettaglio chiuse di default e aperte solo al clic (o da menu/footer/hash), con pulsante «Torna alle card»; contenuto completo resta nel DOM per SEO e nelle 8 pagine guida. Senza JavaScript le sezioni restano visibili.
- Sezione `#servizi` «ConcorsoCare Servizi»: tre ingressi (infermiere privato, OSS per famiglie/anziani/disabili, famiglia cerca aiuto), servizi tipici, come funzionerà in 4 passi, fiducia/sicurezza (identità, OPI, attestato OSS, referenze, recensioni solo post-servizio, pagamenti tracciabili, RC, anti-abuso), 6 schede di esempio chiaramente dimostrative con filtri tipo/città funzionanti in locale, pulsante interesse disabilitato: nessun dato personale raccolto, servizio non attivo.
- Modello contributo proposto (non attivo): iscrizione professionisti gratuita, piccolo contributo di piattaforma solo a servizio concluso, dichiarato prima, nessuna promessa di guadagno.

### Materia prima: perché arrivano e perché restano
I professionisti arrivano gratis per concorsi aperti con scadenze, quiz, domande vere, stipendi/contratti, storie e diritti; le famiglie arrivano cercando aiuto concreto per anziani e disabili. Il differenziale unico è il ponte multilingue in 9 lingue: lavoratori e famiglie straniere in Italia trovano qui spiegazioni nella propria lingua e professionisti che le capiscono, cosa che i siti solo in italiano non danno. La fiducia costruita dai contenuti gratuiti verificati è l'asset che rende credibile la sezione servizi; senza aggiornamento settimanale concorsi e senza identità/contatto reali, quell'asset si consuma.

### Verità legale Servizi (ricognizione orientativa, non consulenza legale)
- Intermediazione domanda/offerta di lavoro: attività riservata ad agenzie autorizzate dal Ministero del Lavoro e iscritte all'Albo nazionale delle Agenzie per il lavoro (D.Lgs 276/2003 artt. 4-6; requisiti giuridici/finanziari art. 5; regimi speciali art. 6 per soggetti senza fini di lucro ecc.). Fonte ufficiale: https://lavoro.gov.it/strumenti-e-servizi/pagine/albo-nazionale-delle-agenzie-il-lavoro . Una bacheca annunci/contatto senza selezione, abbinamento gestito né contributo è diversa dall'intermediazione, ma il confine va validato da un avvocato prima di attivare richieste reali: se la piattaforma seleziona, propone e incassa a servizio concluso, il rischio di intermediazione non autorizzata è concreto.
- Prestazioni infermieristiche a domicilio (terapia, medicazioni, iniezioni): riservate a infermieri con titolo abilitante e iscrizione all'albo OPI in qualunque forma di esercizio (L. 42/1999 profilo, L. 43/2006, L. 3/2018). OSS: operatore di interesse sanitario, assistenza di base in collaborazione/supervisione del professionista responsabile (profilo aggiornato DPCM 25 marzo 2025); non autonomia su terapia e atti riservati. In sezione è già dichiarato.
- Fiscale: professionisti con partita IVA fatturano; lavoro autonomo occasionale ha limiti/ritenuta e soglia INPS 5.000 € annui da verificare col commercialista; contributo piattaforma = ricavo da fatturare con IVA secondo regime. Niente contributo incassabile oggi.
- Privacy: bisogni di cura di anziani/disabili sono dati relativi alla salute, categorie particolari art. 9 GDPR: minimizzazione, base giuridica, consenso esplicito dove richiesto, informativa, sicurezza, DPIA da valutare. Oggi: zero raccolta.
- Responsabilità: verifica titoli, RC professionale richiesta, contratti chiari tra famiglia e professionista, pagamenti tracciabili, tutela fragili e anti-abuso.
- Via graduale: fase 1 bacheca informativa gratuita senza intermediazione né contributo e senza dati salute; fase 2 parere scritto avvocato+commercialista, forma giuridica, eventuali autorizzazioni/partner autorizzato, privacy e contratti; fase 3 solo dopo, contributo trasparente a servizio concluso.

### Dettagli legali verificati (fonti ufficiali, ricognizione orientativa)
- Definizione ampia di intermediazione (art. 2 D.Lgs 276/2003): raccolta CV, preselezione, banca dati, promozione/gestione incontro. Autorizzazione ordinaria intermediazione: capitale versato ≥50.000 € e ambito ≥4 regioni (art. 5 c.4). Regime speciale siti internet senza finalità di lucro (art. 6 c.1 lett. f): legale rappresentante pubblico, iscrizione/interconnessione Cliclavoro; un contributo fa venir meno l'assenza di lucro. Sanzioni esercizio non autorizzato art. 18: arresto fino a 6 mesi e ammenda 1.500-7.500 € (senza lucro: fino a 2 mesi o 600-3.000 €). Divieto compensi dal lavoratore art. 11: contributo eventuale fatturato alla famiglia, mai al professionista per l'avviamento.
- Infermieri: abilitazione previa iscrizione albo (DM 739/1994), campo attività L.42/1999, codice deontologico FNOPI 2025; esercizio abusivo art. 348 c.p. OSS: operatore interesse sanitario, profilo revisionato Accordo 3/10/2024 e DPCM 25/3/2025, assistenza base non atti riservati.
- Fisco: attività abituale = partita IVA; occasionale redditi diversi, ritenuta 20% solo con sostituto d'imposta, INPS Gestione Separata oltre franchigia 5.000 €/anno; assistenza continuativa in famiglia può essere lavoro domestico subordinato (comunicazione INPS preventiva) o Libretto Famiglia se occasionale nei limiti; contributo piattaforma ≠ prestazione sanitaria esente, IVA da validare (ordinaria 22%).
- GDPR art. 9: dati salute categorie particolari, consenso esplicito, minimizzazione, niente diffusione negli annunci, DPIA da valutare. RC infermieri liberi professionisti L.24/2017 art.10 e DM 232/2023 (massimale minimo 1.000.000 €/sinistro per attività non chirurgica).
- Fonti: Ministero Lavoro Albo agenzie; Normattiva D.Lgs 276/2003 artt. 6/11/18 e L.42/1999; FNOPI deontologia; INPS autonomi occasionali; Garante Privacy art. 9 GDPR. URL complete nella ricerca legale riportata al coordinatore il 27/12/2026.

- Hero: immagine generata con intelligenza artificiale a scopo illustrativo (equipe in reparto ospedaliero italiano).

## Avvisi scadenza email — pronti ma NON attivi (27 dicembre 2026, punto 4)
- In home, sezione Concorsi aperti: blocco «Non perdere una scadenza» con card calendario .ics già attivo (secondo pulsante, stessa logica filtrata, promemoria 3 giorni/1 giorno) e card «Avvisi scadenza via email: in arrivo» con form completamente DISABILITATO (fieldset/input/pulsante disabled, nessuna action, nessun name): non raccoglie e non invia nulla. Stesso blocco onesto, senza form, in `concorsi-aperti.html` con link all'elenco home per il .ics. Privacy aggiornata per dichiarare il form disabilitato.
- Nuove etichette tradotte in 9 lingue in `i18n.js` (146 chiavi complete, RTL arabo/urdu verificato con jsdom); anche la card hub Concorsi aperti ora cita il calendario .ics. Corretto il pulsante .ics: il testo non viene più sovrascritto in italiano da `app-extra.js`, quindi resta tradotto.
- Confronto provider (dicembre 2026) e bozza consenso/informativa privacy con placeholder in `~/workspace/proactivity/avvisi-email-consenso-privacy-bozza-2026-12-27.txt`. Raccomandazione: MailerLite gratis per partire (250 iscritti, 2.500 email/mese, double opt-in di default, dati UE, segmenti OSS/Infermieri gratis); alternative Brevo/Buttondown, Mailchimp sconsigliato. Nessun account creato, nessuna spesa.
- BLOCCATO dal punto 2 (rinviato da Azizi): identità titolare, indirizzo postale, email del sito e PEC vera. Senza questi niente account provider, niente form vero, niente raccolta email. All'attivazione: SPF/DKIM/DMARC sul dominio mittente (la PEC non è il mittente newsletter), informativa pubblicata prima del form, tracking aperture/clic spento, test iscrizione→conferma→disiscrizione.

- Nuove card «Casi particolari» e «Doveri e diritti» (27 dic 2026): guide pratiche con accordion, fonti INAIL/INPS/ARAN/Ministero Salute, pagine SEO casi-particolari.html e doveri-diritti.html, titoli/sottotitoli tradotti 9 lingue. Home hub ora 14 card.
- Nuova card «🌙 Il turno che non dimentico» (27 dic 2026): bacheca narrativa anonima locale, tema della settimana, spunti, compositore con bozza solo localStorage, controllo privacy locale, checklist, cartolina PNG canvas e copia/condivisione testo. Nessun invio/raccolta: pubblicazione vera solo dopo email sito/PEC, moderazione e consenso. Pagina SEO raccontaci-la-tua-storia.html, sitemap 14 URL, home hub 15 card, i18n 156 chiavi x 9 lingue.
