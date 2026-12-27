/* ============================================================
   ConcorsoCare — Biblioteca «Errori da evitare» + «Corsi giusti»
   ------------------------------------------------------------
   Modulo autonomo, senza dipendenze e senza chiamate di rete.
   Uso in pagina:
     <div id="cc-errori"></div>
     <script src="errori.js"></script>
     <script>window.ConcorsoCareErrori.init(document.getElementById('cc-errori'));</script>
   init() accetta un elemento DOM oppure un selettore CSS stringa.

   Contenuti originali ConcorsoCare, orientativi: non sostituiscono
   bando ufficiale, CCNL, procedure aziendali, indicazioni cliniche,
   sindacato/patronato o consulenza legale. Nessun corso, ente o
   prodotto è sponsorizzato o raccomandato a pagamento in questo
   modulo e nessun percorso promette assunzione o vittoria di un
   concorso: prima di pagare verifica sempre accreditamento e titolo
   rilasciato sulle fonti ufficiali linkate.

   Stili iniettati una sola volta, classi scoped cc-err-*,
   proprietà logiche CSS (margin-inline, padding-inline,
   text-align:start) per funzionare anche in RTL (arabo/urdu).
   Nessun dato raccolto, nessun cookie, nessun localStorage.

   API per test (Node, senza DOM):
     const E = require('./errori.js');
     E.SCHEDE, E.CATEGORIE, E.RUOLI, E.OBIETTIVI, E.PERCORSI,
     E.SEGNALI_SOLDI_BUTTATI, E.CHECKLIST_PRIMA_DI_PAGARE, E.FONTI,
     E.normalizzaTesto(t), E.filtraSchede(schede, filtri),
     E.conteggiPerCategoria(schede), E.conteggiPerRuolo(schede),
     E.percorsoPerObiettivo(idObiettivo)
   ============================================================ */
(function () {
  "use strict";

  /* ---------------- Fonti ufficiali (solo enti pubblici) ---------------- */
  var FONTI = [
    { id: "inpa", label: "inPA — Portale unico del reclutamento", url: "https://www.inpa.gov.it/" },
    { id: "ministero-salute", label: "Ministero della Salute", url: "https://www.salute.gov.it/" },
    { id: "fnopi", label: "FNOPI — Federazione Ordini Professioni Infermieristiche", url: "https://www.fnopi.it/" },
    { id: "agenas-ecm", label: "Agenas — ECM Educazione Continua in Medicina", url: "https://www.agenas.gov.it/aree-tematiche/formazione-e-supporto-al-programma-nazionale-ecm/formazione?view=category&id=94" },
    { id: "inps", label: "INPS", url: "https://www.inps.it/" },
    { id: "inail", label: "INAIL", url: "https://www.inail.it/" },
    { id: "gazzetta-oss", label: "Gazzetta Ufficiale — DPCM 25 marzo 2025, profilo OSS", url: "https://www.gazzettaufficiale.it/eli/id/2025/06/21/25A03429/SG" },
    { id: "regione-er-oss", label: "Regione Emilia-Romagna — formazione OSS (esempio di pagina regionale)", url: "https://formazionelavoro.regione.emilia-romagna.it/formazione-regolamentata/profili-regolamentati/operatore-socio-sanitario-oss" },
    { id: "aran-sanita", label: "ARAN — CCNL Sanità 2022-2024", url: "https://www.aranagenzia.it/documento_pubblico/contratto-collettivo-nazionale-di-lavoro-relativo-al-personale-del-comparto-sanita-triennio-2022-2024/" },
    { id: "normattiva", label: "Normattiva — testi di legge vigenti", url: "https://www.normattiva.it/" }
  ];
  function fonte(id) {
    for (var i = 0; i < FONTI.length; i++) if (FONTI[i].id === id) return FONTI[i];
    return null;
  }

  var CATEGORIE = [
    { id: "concorsi", label: "Concorsi" },
    { id: "colloquio", label: "Colloquio e contratto" },
    { id: "reparto", label: "Reparto" },
    { id: "rsa", label: "RSA e strutture" },
    { id: "domicilio", label: "Domicilio" }
  ];
  var RUOLI = [
    { id: "oss", label: "OSS" },
    { id: "infermiere", label: "Infermiere" }
  ];
  var GRAVITA = { alta: "Gravità alta", media: "Gravità media", bassa: "Gravità bassa" };

  /* ---------------- Biblioteca schede ----------------
     Ogni scheda: id, categoria, ruoli[], titolo, errore,
     fare[] (cosa fare), nonFare[] (cosa non fare),
     percheTipo (sicurezza|privacy|legge|contratto), perche,
     gravita (alta|media|bassa), fonteId (facoltativa). */
  var SCHEDE = [
    /* ===== CONCORSI ===== */
    { id: "conc-01", categoria: "concorsi", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "legge",
      titolo: "Presentare la domanda l'ultimo giorno senza SPID, CIE o PEC pronti",
      errore: "Aspetti la scadenza per attivare identità digitale e PEC, poi la piattaforma si blocca o l'attivazione richiede giorni e resti fuori.",
      fare: ["Attiva SPID o CIE e una PEC intestata a te settimane prima, non il giorno della scadenza.", "Invia la domanda con alcuni giorni di anticipo e conserva ricevuta e codice candidatura."],
      nonFare: ["Non usare l'identità digitale di un familiare: la domanda è personale.", "Non considerare «inviata» una domanda solo compilata o solo pagata: conta la ricevuta finale."],
      perche: "I concorsi pubblici si presentano quasi sempre online (spesso su inPA) entro un termine perentorio: scaduto il termine, la piattaforma chiude e non esiste una proroga personale.",
      fonteId: "inpa" },
    { id: "conc-02", categoria: "concorsi", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "legge",
      titolo: "Dichiarare titoli o esperienze che non hai (o non ancora)",
      errore: "Nel curriculum inPA o nella domanda dichiari una qualifica, un voto o un servizio che non possiedi, sperando di «sistemare dopo».",
      fare: ["Dichiara solo titoli già conseguiti alla data indicata dal bando, con ente e data esatti.", "Se un titolo è in corso, scrivilo come tale solo se il bando lo prevede."],
      nonFare: ["Non gonfiare mesi di servizio, voti o crediti formativi.", "Non copiare il curriculum di un collega cambiando il nome."],
      perche: "Il curriculum inPA vale come dichiarazione sostitutiva: dichiarazioni false fanno decadere dai benefici e possono avere conseguenze penali, oltre all'esclusione.",
      fonteId: "inpa" },
    { id: "conc-03", categoria: "concorsi", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "contratto",
      titolo: "Non leggere il bando integrale e fidarsi del riassunto sui social",
      errore: "Ti candidi in base a un post o a un video: requisiti, prove, titoli valutabili e scadenze veri sono solo nel bando dell'ente.",
      fare: ["Scarica il bando integrale dalla scheda ufficiale e annota requisiti, prove, materie e data/ora di scadenza.", "Controlla rettifiche e avvisi successivi sulla stessa pagina ufficiale."],
      nonFare: ["Non dare per scontato che «OSS» o «infermiere» basti: alcuni bandi chiedono requisiti aggiuntivi o specifici.", "Non confondere la data dell'estratto con quella del bando integrale se differiscono: chiedi all'ente."],
      perche: "Il bando è la regola della procedura: chi non ha un requisito alla data prevista viene escluso anche con il punteggio più alto.",
      fonteId: "inpa" },
    { id: "conc-04", categoria: "concorsi", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "legge",
      titolo: "Pagare chi promette un posto, una graduatoria o le domande in anticipo",
      errore: "Qualcuno chiede soldi per «sistemarti», farti salire in graduatoria o passarti le prove prima degli altri.",
      fare: ["Interrompi i contatti e conserva messaggi e prove di pagamento se hai già pagato.", "Segnala all'ente che bandisce il concorso e, se c'è una truffa, alle forze dell'ordine."],
      nonFare: ["Non pagare mai per un posto pubblico: nessun intermediario può assegnarlo.", "Non consegnare documenti e credenziali SPID a chi «fa la domanda per te»."],
      perche: "Nel pubblico si entra per concorso e graduatoria: chi promette scorciatoie a pagamento sta truffando o proponendo un illecito.",
      fonteId: "inpa" },
    { id: "conc-05", categoria: "concorsi", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "contratto",
      titolo: "Curriculum inPA vecchio, allegati mancanti, pagamento non registrato",
      errore: "Apri la candidatura con un curriculum non aggiornato, dimentichi un allegato obbligatorio o la tassa di concorso risulta non pagata.",
      fare: ["Aggiorna e completa il curriculum prima di aprire la candidatura: i dati passano nelle domande aperte dopo.", "Prima dell'invio ricontrolla sezioni, allegati e stato del pagamento; scarica il PDF finale."],
      nonFare: ["Non inviare «intanto» sperando di integrare dopo, se il bando non lo consente.", "Non buttare ricevute di pagamento e codice candidatura."],
      perche: "Molte esclusioni nascono da errori formali, non dalla preparazione: allegato o pagamento mancanti possono rendere la domanda incompleta.",
      fonteId: "inpa" },
    { id: "conc-06", categoria: "concorsi", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "sicurezza",
      titolo: "Studiare solo quiz a memoria, senza le materie del bando",
      errore: "Ripeti risposte a memoria senza capire igiene, sicurezza, privacy e procedure: alla prova orale o pratica crolli.",
      fare: ["Parti dalle materie elencate nel bando e alterna studio, quiz con spiegazioni e simulazioni a tempo.", "Per ogni errore annota il concetto da ripassare, non solo la lettera giusta."],
      nonFare: ["Non comprare «domande sicure del tuo concorso»: ogni ente prepara prove nuove.", "Non trascurare logica, informatica o inglese se il bando li prevede."],
      perche: "Capire il perché serve due volte: superi prove diverse da quelle memorizzate e lavori più sicuro dal primo turno.",
      fonteId: null },
    { id: "conc-07", categoria: "concorsi", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "legge",
      titolo: "Arrivare alla prova senza documento, convocazione o con il telefono acceso",
      errore: "Ti presenti in ritardo, senza documento valido o con dispositivi vietati: la commissione può escluderti.",
      fare: ["La sera prima prepara documento, convocazione/codice candidatura e percorso per la sede.", "Arriva in anticipo e segui le istruzioni su telefoni e materiali ammessi."],
      nonFare: ["Non portare appunti, smartwatch o telefoni accesi se il bando li vieta.", "Non dare per scontata la sede: può cambiare con avviso ufficiale."],
      perche: "Le regole di svolgimento della prova valgono per tutti: violarle, anche in buona fede, può costare l'esclusione.",
      fonteId: "inpa" },
    { id: "conc-08", categoria: "concorsi", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "contratto",
      titolo: "Non controllare graduatoria, PEC e scadenze dopo la prova",
      errore: "Fai la prova e smetti di guardare: perdi convocazioni, richieste di documenti o termini per accettare il posto.",
      fare: ["Controlla regolarmente pagina ufficiale dell'ente, inPA e PEC indicata in domanda.", "Annota scadenze per documenti, visita di idoneità e accettazione."],
      nonFare: ["Non usare una PEC che non apri mai o un recapito sbagliato.", "Non rifiutare o accettare a voce senza leggere condizioni e sede assegnata."],
      perche: "Graduatorie e assunzioni hanno termini brevi: una comunicazione persa può far scorrere la graduatoria oltre il tuo nome.",
      fonteId: "inpa" },

    { id: "conc-09", categoria: "concorsi", ruoli: ["infermiere"], gravita: "alta", percheTipo: "legge",
      titolo: "Candidarsi da infermiere con albo non attivo, sospeso o da trasferire",
      errore: "Ti candidi dando per scontata l'iscrizione all'albo OPI, ma è sospesa, cancellata o in trasferimento tra Ordini e non risulta attiva alla data del bando.",
      fare: ["Verifica iscrizione attiva e Ordine di appartenenza prima di candidarti e conserva la ricevuta.", "Se cambi provincia/Ordine, avvia il trasferimento per tempo e chiedi conferma scritta dei tempi."],
      nonFare: ["Non dichiarare un'iscrizione «in corso» come già attiva se il bando richiede l'iscrizione posseduta.", "Non esercitare in attesa di iscrizione: la laurea da sola non basta."],
      perche: "Per esercitare da infermiere serve iscrizione all'albo: nei concorsi è in genere requisito di ammissione, e la sua assenza comporta esclusione.",
      fonteId: "fnopi" },

    /* ===== COLLOQUIO E CONTRATTO ===== */
    { id: "coll-01", categoria: "colloquio", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "contratto",
      titolo: "Accettare senza chiedere CCNL, livello, ore e tipo di contratto",
      errore: "Dici sì a «1.200 euro circa» senza sapere contratto applicato, livello, ore settimanali, durata e sede.",
      fare: ["Chiedi per iscritto: CCNL, livello/inquadramento, ore, tempo determinato o indeterminato, sede e turni.", "Confronta l'offerta con il CCNL dichiarato prima di firmare."],
      nonFare: ["Non fidarti del solo netto promesso a voce: contano lordo, ore e maggiorazioni.", "Non iniziare «in prova» senza un contratto o una lettera chiara."],
      perche: "Stesso lavoro con CCNL diversi significa paga, ferie, malattia e riposi diversi: senza questi dati non puoi valutare l'offerta.",
      fonteId: "aran-sanita" },
    { id: "coll-02", categoria: "colloquio", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "contratto",
      titolo: "Firmare in fretta, in bianco o senza ricevere copia",
      errore: "Firmi moduli non letti, dimissioni in bianco o un contratto di cui non ti danno copia.",
      fare: ["Leggi tutto con calma e chiedi copia firmata di contratto e allegati.", "Se qualcosa non è chiaro, chiedi tempo e fallo vedere a sindacato o patronato."],
      nonFare: ["Non firmare mai fogli in bianco o dimissioni anticipate.", "Non accettare clausole che rinunciano a ferie, riposi o paga degli straordinari."],
      perche: "La firma impegna: clausole illegittime vanno contestate, ma prevenirle è più semplice che rimediare dopo mesi di lavoro.",
      fonteId: "inps" },
    { id: "coll-03", categoria: "colloquio", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "sicurezza",
      titolo: "Esagerare competenze: «faccio anche terapie e medicazioni complesse»",
      errore: "Per fare colpo dichiari atti che non rientrano nel tuo profilo o che non hai mai fatto davvero.",
      fare: ["Descrivi con precisione cosa sai fare, dove lo hai imparato e con quale supervisione.", "Di' apertamente cosa devi ancora imparare: è un segnale di affidabilità."],
      nonFare: ["L'OSS non deve proporsi per somministrazione di farmaci o atti infermieristici fuori attribuzione.", "L'infermiere non deve dichiarare specializzazioni o corsi mai frequentati."],
      perche: "Competenze gonfiate mettono a rischio pazienti e te: al primo turno reale l'errore può diventare un danno e una responsabilità.",
      fonteId: "ministero-salute" },
    { id: "coll-04", categoria: "colloquio", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "sicurezza",
      titolo: "Non chiedere rapporto operatori/assistiti, notti e riposi",
      errore: "Non chiedi quanti assistiti seguirai per turno, quante notti al mese e come vengono garantiti riposi e pause.",
      fare: ["Chiedi organico per turno, notti, weekend, pause, riposo settimanale e gestione delle assenze.", "Chiedi chi è il responsabile di turno e a chi segnalare i problemi."],
      nonFare: ["Non accettare «siamo una famiglia» come risposta a domande su turni e carichi.", "Non dare per scontato che gli straordinari siano sempre volontari e pagati: chiedi come sono registrati."],
      perche: "Carichi impossibili e riposi saltati aumentano errori, infortuni e burnout: vanno valutati prima, non dopo l'assunzione.",
      fonteId: "inail" },
    { id: "coll-05", categoria: "colloquio", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "privacy",
      titolo: "Raccontare casi riconoscibili di pazienti o sparlare del vecchio datore",
      errore: "Al colloquio racconti storie con dettagli identificabili o critichi pesantemente la struttura precedente.",
      fare: ["Parla di esperienze in modo generale: tipo di servizio, compiti, cosa hai imparato.", "Se segnali un problema passato, descrivi fatti e soluzioni, senza nomi."],
      nonFare: ["Mai nomi, foto, diagnosi o dettagli che rendono riconoscibile una persona assistita.", "Non presentare conflitti personali come motivo principale del cambio lavoro."],
      perche: "Privacy e segreto professionale valgono anche dopo aver cambiato lavoro, e chi seleziona valuta la tua discrezione futura.",
      fonteId: "fnopi" },
    { id: "coll-06", categoria: "colloquio", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "contratto",
      titolo: "«Prova gratuita» di giorni o settimane senza contratto",
      errore: "Lavori turni veri senza contratto, assicurazione né paga, in attesa di una promessa di assunzione.",
      fare: ["Chiedi un contratto regolare fin dal primo turno, anche a tempo determinato.", "Se ti propongono un tirocinio, verifica ente promotore, convenzione e progetto formativo."],
      nonFare: ["Non lavorare in nero «per farti conoscere»: senza copertura, un infortunio diventa un problema tuo.", "Non pagare per lavorare: corsi o divise imposte come condizione vanno chiariti per iscritto."],
      perche: "Senza contratto mancano contributi, tutela INAIL e prova del rapporto: il rischio è tutto del lavoratore.",
      fonteId: "inail" },
    { id: "coll-07", categoria: "colloquio", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "contratto",
      titolo: "Non chiarire straordinari, reperibilità, trasferte e uso dell'auto",
      errore: "Scopri dopo che notti, chiamate a riposo, spostamenti tra sedi o domicilio sono «compresi» senza regole.",
      fare: ["Chiedi come si registrano e pagano straordinari, reperibilità, trasferte e chilometri.", "Fatti scrivere orari, sedi possibili e preavviso per i cambi turno."],
      nonFare: ["Non accettare reperibilità permanente non retribuita e non prevista dal contratto.", "Non usare la tua auto per trasportare assistiti senza accordo e copertura chiari."],
      perche: "Tempo e spostamenti sono lavoro: se non sono regolati prima, diventano ore gratuite e rischi assicurativi scoperti.",
      fonteId: "inps" },
    { id: "coll-08", categoria: "colloquio", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "legge",
      titolo: "Presentarsi senza qualifica, albo o attestati verificabili",
      errore: "Arrivi senza attestato di qualifica OSS, senza iscrizione all'albo OPI (infermieri) o con attestati scaduti e non ritrovabili.",
      fare: ["Porta copie di qualifica/laurea, iscrizione albo se richiesta, documento e attestati pertinenti con date.", "Tieni un fascicolo digitale ordinato: titolo, ente, data, scadenza."],
      nonFare: ["Non dichiarare un BLSD o un corso «in corso» come già conseguito.", "L'infermiere non può esercitare senza iscrizione all'albo: non iniziare prima."],
      perche: "Chi assume deve verificare i requisiti: documenti pronti e veri accelerano l'assunzione e evitano esclusioni.",
      fonteId: "fnopi" },

    /* ===== REPARTO ===== */
    { id: "rep-01", categoria: "reparto", ruoli: ["oss"], gravita: "alta", percheTipo: "sicurezza",
      titolo: "OSS che somministra farmaci «per aiutare» fuori attribuzione",
      errore: "Dai compresse, insulina o terapie preparate da altri perché il reparto è in ritardo e «tanto è sempre lo stesso farmaco».",
      fare: ["Segnala subito all'infermiere responsabile ritardi o richieste fuori dal tuo profilo.", "Collabora solo nelle attività attribuite e previste da profilo, piano e procedure."],
      nonFare: ["Non somministrare farmaci, non preparare dosi, non decidere sospensioni o modifiche.", "Non nascondere farmaci nel cibo senza valutazione clinica, etica e legale specifica."],
      perche: "La terapia è responsabilità infermieristica/medica: un errore di farmaco, dose o persona può essere gravissimo e l'atto fuori profilo espone anche te.",
      fonteId: "ministero-salute" },
    { id: "rep-02", categoria: "reparto", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "sicurezza",
      titolo: "Guanti come sostituto dell'igiene delle mani",
      errore: "Tieni gli stessi guanti tra un paziente e l'altro o salti l'igiene delle mani perché «ho i guanti».",
      fare: ["Igiene delle mani nei momenti previsti dalla procedura, prima e dopo il contatto e dopo rimozione guanti.", "Cambia guanti tra attività pulite e sporche e tra persone diverse."],
      nonFare: ["Non toccare con guanti usati maniglie, telefono, cartelle e poi il paziente.", "Non usare guanti quando non servono al posto del lavaggio/frizione."],
      perche: "Le mani sono il principale veicolo di infezioni correlate all'assistenza: i guanti sporchi proteggono solo chi li indossa, e male.",
      fonteId: "ministero-salute" },
    { id: "rep-03", categoria: "reparto", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "privacy",
      titolo: "Foto, video o racconti di pazienti su social e chat personali",
      errore: "Pubblichi una foto «senza nome», un video del reparto o racconti riconoscibili in chat e social.",
      fare: ["Tieni telefono e social fuori dall'assistenza, secondo regolamento aziendale.", "Se serve documentare clinicamente, usa solo strumenti e canali aziendali autorizzati."],
      nonFare: ["Mai immagini di pazienti, letti, cartelle, schermi o familiari senza autorizzazione specifica.", "Non raccontare casi riconoscibili nemmeno in gruppi «privati» o chiusi."],
      perche: "Una persona può essere riconoscibile anche senza nome: violare privacy e segreto professionale comporta sanzioni disciplinari, civili e penali.",
      fonteId: "fnopi" },
    { id: "rep-04", categoria: "reparto", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "legge",
      titolo: "Non documentare, o documentare opinioni invece di fatti",
      errore: "Non registri cadute, rifiuti, lesioni o cambiamenti; oppure scrivi «paziente agitato e maleducato» senza fatti e orari.",
      fare: ["Registra fatti osservati: cosa, quando, chi era presente, chi hai avvisato e cosa è stato fatto.", "Usa consegne e incident reporting secondo procedura, senza attribuire colpe."],
      nonFare: ["Non scrivere diagnosi o supposizioni fuori dal tuo ruolo.", "Non correggere registrazioni in modo non tracciabile o a posteriori senza indicarlo."],
      perche: "La documentazione protegge paziente, équipe e te: ciò che non è scritto è difficile da ricostruire e da difendere.",
      fonteId: "ministero-salute" },
    { id: "rep-05", categoria: "reparto", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "sicurezza",
      titolo: "Movimentare da solo una persona non autosufficiente senza ausili",
      errore: "Sollevi o trasferisci da solo chi non collabora, senza sollevatore, telo o aiuto, per fare prima.",
      fare: ["Valuta autonomia e peso, usa ausili e numero di operatori previsti dal piano.", "Se mancano ausili o personale, fermati e segnala al responsabile prima di rischiare."],
      nonFare: ["Non tirare per le braccia, non improvvisare prese, non ignorare dolore o capogiri.", "Non nascondere un infortunio alla schiena «perché passa»."],
      perche: "Movimentazioni scorrette causano cadute del paziente e infortuni muscoloscheletrici agli operatori, tra i più frequenti in sanità.",
      fonteId: "inail" },
    { id: "rep-06", categoria: "reparto", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "sicurezza",
      titolo: "Nascondere un errore o un quasi errore (near miss)",
      errore: "Sbagli persona, presidio o procedura e non dici nulla sperando che nessuno se ne accorga.",
      fare: ["Proteggi subito la persona, avvisa infermiere/responsabile e segui il monitoraggio indicato.", "Compila l'incident reporting con fatti e orari: serve a correggere il sistema."],
      nonFare: ["Non alterare confezioni, registrazioni o consegne per coprire l'errore.", "Non incolpare colleghi o paziente senza verifica."],
      perche: "Segnalare presto riduce il danno e previene ripetizioni: nascondere trasforma un errore gestibile in un rischio clinico e disciplinare.",
      fonteId: "ministero-salute" },
    { id: "rep-07", categoria: "reparto", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "sicurezza",
      titolo: "Lasciare sola in bagno o doccia una persona instabile",
      errore: "Accompagni in bagno chi ha capogiri, ipotensione o rischio caduta e te ne vai «un attimo».",
      fare: ["Resta a portata di voce/vista secondo valutazione, con campanello e ausili a portata di mano.", "Prima di mobilizzare controlla dolore, capogiri, scarpe e percorso libero."],
      nonFare: ["Non chiudere a chiave la porta del bagno con persona a rischio dentro.", "Non far alzare di fretta chi è stato a lungo a letto senza valutazione."],
      perche: "Bagno e doccia concentrano cadute con fratture e traumi cranici: la sorveglianza va calibrata sul rischio, non sull'abitudine.",
      fonteId: "inail" },
    { id: "rep-08", categoria: "reparto", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "privacy",
      titolo: "Dare informazioni cliniche a chiunque telefona o si presenta",
      errore: "Comunichi diagnosi, terapie o condizioni a familiari non autorizzati, conoscenti o al telefono senza verifica.",
      fare: ["Verifica identità e autorizzazione secondo procedura; rimanda le informazioni cliniche a medico/infermiere competente.", "Registra richieste particolari e avvisa il responsabile in caso di dubbi o conflitti."],
      nonFare: ["Non confermare nemmeno la presenza in reparto se la procedura o la volontà del paziente lo vietano.", "Non discutere casi in corridoio, ascensore o davanti ad altri pazienti."],
      perche: "I dati sanitari sono particolarmente protetti: una telefonata gentile non è un'autorizzazione a divulgare.",
      fonteId: "fnopi" },

    { id: "rep-09", categoria: "reparto", ruoli: ["infermiere"], gravita: "alta", percheTipo: "sicurezza",
      titolo: "Infermiere che delega all'OSS atti infermieristici senza supervisione",
      errore: "Per carico di lavoro affidi all'OSS terapia, valutazioni o medicazioni complesse e non verifichi l'esito, come se la responsabilità passasse a lui.",
      fare: ["Attribuisci solo attività coerenti con profilo OSS, piano assistenziale e competenze verificate, con indicazioni chiare.", "Supervisiona, verifica l'esito e documenta decisioni e controlli secondo procedura."],
      nonFare: ["Non delegare somministrazione farmaci, valutazioni cliniche o atti che richiedono giudizio infermieristico.", "Non usare la carenza di personale come giustificazione abituale: segnalala per iscritto."],
      perche: "L'infermiere resta responsabile dell'assistenza infermieristica e delle attribuzioni all'équipe: una delega impropria espone paziente, OSS e infermiere.",
      fonteId: "fnopi" },

    /* ===== RSA E STRUTTURE ===== */
    { id: "rsa-01", categoria: "rsa", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "legge",
      titolo: "Contenzione improvvisata: legare, bloccare o sedare «per sicurezza»",
      errore: "Usi cinghie, sponde, tavolini bloccanti o richieste di sedazione senza prescrizione, valutazione e procedura.",
      fare: ["Cerca cause di agitazione (dolore, bagno, fame, paura, delirium) e avvisa infermiere/medico.", "Applica solo misure previste da piano, prescrizione e procedura, con monitoraggio e documentazione."],
      nonFare: ["Mai contenzione fai-da-te, mai come punizione o per comodità del turno.", "Non lasciare una persona contenuta senza sorveglianza prevista."],
      perche: "La contenzione limita la libertà personale e può causare lesioni e traumi: è ammessa solo in condizioni rigorose e documentate.",
      fonteId: "ministero-salute" },
    { id: "rsa-02", categoria: "rsa", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "sicurezza",
      titolo: "Forzare igiene o pasto a una persona con demenza che rifiuta",
      errore: "Insisti fisicamente o con toni duri perché «deve lavarsi/mangiare adesso», aumentando paura e opposizione.",
      fare: ["Fermati, ascolta, proponi alternative di orario, luogo, operatore o sequenza più semplice.", "Avvisa infermiere/responsabile, registra rifiuto e tentativi, riprova secondo piano."],
      nonFare: ["Non spogliare o imboccare con la forza, non minacciare conseguenze.", "Non interpretare ogni rifiuto come «capriccio»: può essere dolore o paura."],
      perche: "Forzare viola dignità e consenso e aumenta aggressioni, cadute e aspirazione di cibo: la relazione è parte della cura.",
      fonteId: "ministero-salute" },
    { id: "rsa-03", categoria: "rsa", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "sicurezza",
      titolo: "Non segnalare arrossamenti, lesioni da pressione o calo di appetito",
      errore: "Vedi cute arrossata, piaghe iniziali, edema o pasti saltati e pensi «lo dirà il prossimo turno».",
      fare: ["Osserva durante igiene e cambi postura, riferisci subito e documenta sede e aspetto.", "Collabora a prevenzione: mobilizzazione, igiene, asciugatura pieghe, nutrizione/idratazione secondo piano."],
      nonFare: ["Non applicare prodotti o medicazioni fuori piano/attribuzione.", "Non minimizzare cambiamenti rapidi: febbre, dispnea, confusione nuova vanno segnalati subito."],
      perche: "Le lesioni da pressione e la malnutrizione peggiorano in fretta negli anziani fragili: la segnalazione precoce cambia l'esito.",
      fonteId: "ministero-salute" },
    { id: "rsa-04", categoria: "rsa", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "legge",
      titolo: "Accettare denaro, regali importanti o «favori» da ospiti e familiari",
      errore: "Accetti soldi, oggetti di valore, prestiti o incarichi privati a pagamento dagli ospiti che assisti.",
      fare: ["Rifiuta con gentilezza e rimanda a regole della struttura; segnala offerte insistenti al responsabile.", "Per bisogni extra usa canali ufficiali e ricevute, mai accordi personali opachi."],
      nonFare: ["Non gestire portafogli, carte, PIN o eredità di ospiti.", "Non promettere attenzioni speciali in cambio di regali."],
      perche: "Regali e denaro creano conflitto di interessi e sospetti di approfittamento di persone vulnerabili, anche senza cattive intenzioni.",
      fonteId: "fnopi" },
    { id: "rsa-05", categoria: "rsa", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "sicurezza",
      titolo: "Dare cibo o liquidi di consistenza sbagliata a chi ha disfagia",
      errore: "Offri acqua, biscotti o pasto normale a una persona con dieta modificata perché «ha sete» o lo chiede la famiglia.",
      fare: ["Segui piano alimentare e indicazioni su consistenze, postura e supervisione durante il pasto.", "Se tosse, voce bagnata o affanno: fermati, metti in sicurezza e chiama infermiere/medico."],
      nonFare: ["Non modificare consistenze o addensanti di tua iniziativa.", "Non imboccare una persona sonnolenta o sdraiata."],
      perche: "La disfagia espone ad aspirazione e polmonite: consistenza e postura non sono dettagli, sono prescrizioni di sicurezza.",
      fonteId: "ministero-salute" },
    { id: "rsa-06", categoria: "rsa", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "contratto",
      titolo: "Ignorare PAI e piano assistenziale perché «lo conosco io»",
      errore: "Lavori per abitudine senza leggere piano assistenziale individualizzato, allergie, ausili e obiettivi aggiornati.",
      fare: ["Leggi consegne e piano a inizio turno, soprattutto dopo assenze o cambiamenti.", "Segnala se il piano non corrisponde più alla persona: va aggiornato dall'équipe."],
      nonFare: ["Non cambiare ausili, diete, mobilizzazione o sorveglianza senza condivisione.", "Non dare per scontato che «ieri stava bene» equivalga a oggi."],
      perche: "Il piano coordina professionisti diversi e documenta scelte: ignorarlo crea incoerenze, rischi e responsabilità.",
      fonteId: "ministero-salute" },
    { id: "rsa-07", categoria: "rsa", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "legge",
      titolo: "Chiudere a chiave, impedire uscite o limitare visite senza procedura",
      errore: "Blocchi porte o impedisci a un ospite di uscire/vedere familiari per gestire meglio il turno.",
      fare: ["Segui piano personalizzato e procedura per allontanamento: allarme, ricerca, responsabile, famiglia/forze dell'ordine secondo rischio.", "Valuta bisogni insoddisfatti che spingono a uscire: bagno, dolore, noia, ricerca di casa."],
      nonFare: ["Non chiudere persone in stanza o in reparto fuori da regole e sicurezza antincendio.", "Non inseguire da solo mettendo a rischio te, l'ospite o altri assistiti."],
      perche: "Libertà di movimento e relazioni sono diritti: limitarli richiede base giuridica, valutazione e misure proporzionate.",
      fonteId: "normattiva" },
    { id: "rsa-08", categoria: "rsa", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "sicurezza",
      titolo: "Doppi turni e riposi saltati senza segnalare stanchezza e rischio",
      errore: "Accumuli straordinari e notti, lavori esausto e non segnali che non sei più in condizione di assistere in sicurezza.",
      fare: ["Registra ore reali, riposi e straordinari; segnala per iscritto carichi non sostenibili a responsabile, RLS e sindacato.", "Se sei malato o infortunato, segui procedura di assenza invece di presentarti comunque."],
      nonFare: ["Non coprire sistematicamente carenze di organico rinunciando a riposi obbligatori.", "Non guidare o movimentare assistiti in condizioni di grave affaticamento senza segnalarlo."],
      perche: "Fatica e privazione di sonno aumentano errori e infortuni: riposo e limiti di orario sono tutele di sicurezza, non privilegi.",
      fonteId: "inail" },

    /* ===== DOMICILIO ===== */
    { id: "dom-01", categoria: "domicilio", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "contratto",
      titolo: "Lavorare a domicilio in nero, senza contratto né contributi",
      errore: "Accetti assistenza continuativa pagata in contanti, senza contratto, busta paga o copertura assicurativa.",
      fare: ["Chiedi contratto regolare (domestico/assistenza o tramite ente/cooperativa) con ore, mansioni, paga e riposi scritti.", "Controlla posizione contributiva INPS e conserva buste paga e comunicazioni."],
      nonFare: ["Non accettare «ti paghiamo di più senza contratto»: perdi pensione, malattia, maternità e tutela infortuni.", "Non firmare ricevute per somme diverse da quelle ricevute."],
      perche: "Il lavoro sommerso lascia senza tutele proprio quando servono: infortunio, malattia, gravidanza o fine del rapporto.",
      fonteId: "inps" },
    { id: "dom-02", categoria: "domicilio", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "legge",
      titolo: "Gestire soldi, spesa e farmaci senza ricevute e registro",
      errore: "Fai spesa, paghi bollette o ritiri farmaci con denaro della famiglia senza scontrini né annotazioni.",
      fare: ["Usa un registro semplice condiviso: data, somma ricevuta, spesa, resto e ricevuta allegata.", "Consegna farmaci e documenti alla persona/familiare designato e annota la consegna."],
      nonFare: ["Non usare carte, PIN o conti dell'assistito, anche se «si fida».", "Non mescolare denaro tuo e della famiglia o anticipare somme senza accordo scritto."],
      perche: "Trasparenza documentale protegge la persona fragile e te da accuse di appropriazione, anche nate da semplici dimenticanze.",
      fonteId: "inps" },
    { id: "dom-03", categoria: "domicilio", ruoli: ["oss"], gravita: "alta", percheTipo: "sicurezza",
      titolo: "Fare a domicilio atti infermieristici senza titolo o prescrizione",
      errore: "A casa, lontano dall'équipe, fai iniezioni, medicazioni complesse, gestione cateteri o terapie perché la famiglia lo chiede.",
      fare: ["Chiarisci da subito mansioni OSS e limiti; per atti sanitari rimanda a infermiere/medico e servizi territoriali.", "Se una richiesta è urgente e fuori ruolo, chiama familiari designati, medico o 112 secondo gravità."],
      nonFare: ["Non somministrare terapie, non decidere dosi, non rimuovere dispositivi senza indicazioni professionali.", "Non farti pagare extra per atti che non puoi legalmente svolgere."],
      perche: "A domicilio manca la supervisione immediata: atti fuori profilo espongono la persona a danni e te a responsabilità e esercizio abusivo.",
      fonteId: "ministero-salute" },
    { id: "dom-04", categoria: "domicilio", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "privacy",
      titolo: "Chiavi di casa, foto e racconti: trattare la casa come uno spazio tuo",
      errore: "Tieni chiavi senza accordo, fai foto in casa, racconti abitudini e conflitti familiari ad altri.",
      fare: ["Concorda per iscritto chiavi, accessi, allarmi, animali, stanze non accessibili e restituzione a fine rapporto.", "Rispetta privacy e riservatezza su salute, beni e vita familiare, anche dopo la fine del lavoro."],
      nonFare: ["Mai foto/video in casa o dell'assistito per social e chat.", "Non portare in casa persone estranee senza autorizzazione."],
      perche: "Entri nello spazio più privato della persona: fiducia, privacy e sicurezza domestica sono parte essenziale del servizio.",
      fonteId: "fnopi" },
    { id: "dom-05", categoria: "domicilio", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "sicurezza",
      titolo: "Non valutare i rischi della casa: cadute, scale, fumo, animali, igiene",
      errore: "Inizi senza guardare tappeti, bagno senza maniglie, illuminazione, stufe, animali o prodotti pericolosi.",
      fare: ["Fai una ricognizione con famiglia/ente: percorsi liberi, ausili, bagno, letto, emergenze e numeri utili visibili.", "Segnala rischi e concorda modifiche semplici prima che accada una caduta."],
      nonFare: ["Non movimentare su scale o in spazi stretti improvvisando prese pericolose.", "Non usare prodotti chimici sconosciuti mescolandoli tra loro."],
      perche: "A domicilio l'ambiente non è progettato per l'assistenza: prevenire cadute e infortuni richiede adattamenti espliciti.",
      fonteId: "inail" },
    { id: "dom-06", categoria: "domicilio", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "contratto",
      titolo: "Mansioni che crescono senza limiti: pulizie pesanti, notte, reperibilità h24",
      errore: "Da assistenza alla persona passi a pulizie di tutta la casa, cucina per la famiglia, notti e chiamate continue non pattuite.",
      fare: ["Definisci mansioni, orari, pause, riposi, notti e reperibilità nel contratto o accordo scritto.", "Ogni ampliamento stabile va rinegoziato con ore e paga adeguate."],
      nonFare: ["Non accettare disponibilità permanente gratuita «perché abiti qui».", "Non svolgere lavori pericolosi (scale alte, carichi pesanti) fuori mansioni e sicurezza."],
      perche: "Senza confini, il lavoro domiciliare diventa illimitato e non retribuito, con esaurimento e conflitti prevedibili.",
      fonteId: "inps" },
    { id: "dom-07", categoria: "domicilio", ruoli: ["oss", "infermiere"], gravita: "alta", percheTipo: "sicurezza",
      titolo: "Aspettare troppo a chiamare aiuto quando la persona peggiora",
      errore: "Davanti a dispnea, dolore toracico, caduta con trauma, confusione improvvisa o febbre alta aspetti che «passi» o chiami solo un familiare lontano.",
      fare: ["Conosci in anticipo piano di emergenza, farmaci/allergie essenziali, medico e familiari da avvisare.", "In emergenza chiama 112, resta con la persona e segui le istruzioni dell'operatore."],
      nonFare: ["Non somministrare farmaci «di scorta» o di altri senza prescrizione.", "Non trasportare da solo in auto una persona con sintomi gravi se il 112 indica di attendere."],
      perche: "A domicilio sei spesso l'unico presente: riconoscere segnali di allarme e attivare subito soccorsi può salvare la vita.",
      fonteId: "ministero-salute" },
    { id: "dom-08", categoria: "domicilio", ruoli: ["oss", "infermiere"], gravita: "media", percheTipo: "contratto",
      titolo: "Usare la tua auto per trasportare l'assistito senza accordo e copertura",
      errore: "Accompagni visite e commissioni con auto tua, senza rimborso, assicurazione chiarita o valutazione della sicurezza.",
      fare: ["Concorda per iscritto trasporti, rimborso chilometri, tempi e chi risponde in caso di incidente.", "Verifica patente, assicurazione, ausili per salire/scendere e idoneità della persona al trasporto."],
      nonFare: ["Non trasportare chi non può stare seduto in sicurezza o richiede barella/ambulanza.", "Non accettare responsabilità mediche durante il viaggio fuori dal tuo ruolo."],
      perche: "Un incidente con un assistito a bordo solleva problemi assicurativi e legali che vanno chiariti prima, non dopo.",
      fonteId: "inail" }
  ];

  /* ---------------- Corsi giusti: obiettivi e percorsi ----------------
     Nessun ente nominato, nessun endorsement: solo tipi di percorso
     e verifiche da fare sulle fonti ufficiali. */
  var OBIETTIVI = [
    { id: "diventare-oss", label: "Diventare OSS e lavorare in RSA, ospedale o domicilio", ruolo: "oss" },
    { id: "concorso-oss", label: "Sono già OSS: prepararmi a concorsi e aggiornarmi", ruolo: "oss" },
    { id: "domicilio-oss", label: "Sono OSS: lavorare meglio a domicilio", ruolo: "oss" },
    { id: "diventare-infermiere", label: "Diventare infermiere", ruolo: "infermiere" },
    { id: "ecm-infermiere", label: "Sono infermiere: crediti ECM e aggiornamento obbligatorio", ruolo: "infermiere" },
    { id: "specializzarsi-infermiere", label: "Sono infermiere: specializzarmi o fare carriera", ruolo: "infermiere" }
  ];

  var PERCORSI = {
    "diventare-oss": {
      titolo: "Percorso consigliato per diventare OSS",
      passi: [
        { titolo: "1. Qualifica OSS regionale (il titolo che conta)", testo: "Serve l'attestato di qualifica OSS rilasciato al termine di un percorso riconosciuto dalla Regione: in base al profilo nazionale aggiornato (DPCM 25 marzo 2025) sono almeno 1.000 ore in 9-18 mesi, con 450 ore di tirocinio, accesso in genere a 18 anni con licenza media. Controlla sul sito della tua Regione elenco enti accreditati, bandi, costi e borse: alcune Regioni finanziano corsi gratuiti.", fonteId: "gazzetta-oss" },
        { titolo: "2. Tirocinio vero, in strutture vere", testo: "Il tirocinio in contesti sanitari e socio-assistenziali è parte obbligatoria della qualifica, non un optional: se un'offerta lo salta, non è la qualifica OSS.", fonteId: "regione-er-oss" },
        { titolo: "3. BLSD come competenza aggiuntiva utile", testo: "Il BLSD (supporto vitale di base e defibrillazione) è spesso richiesto o apprezzato da datori e bandi, ma non sostituisce la qualifica OSS e ha validità/aggiornamenti secondo ente erogatore e regole regionali: verifica chi lo eroga e come viene registrato.", fonteId: "ministero-salute" },
        { titolo: "4. HACCP solo se pertinente", testo: "La formazione igiene alimenti/HACCP serve se manipoli o somministri alimenti secondo mansioni e regole regionali/aziendali: utile in RSA e domicilio, ma non è una qualifica sanitaria e non abilita ad atti assistenziali.", fonteId: "ministero-salute" },
        { titolo: "5. Aggiornamenti mirati dopo l'assunzione", testo: "Sicurezza sul lavoro, movimentazione, demenza, prevenzione lesioni e privacy: molta formazione obbligatoria deve fornirla il datore. Per l'OSS non esiste obbligo ECM né albo professionale: diffida di chi vende «crediti ECM per OSS» come obbligo di legge.", fonteId: "inail" }
      ],
      evita: "«Diploma OSS online senza tirocinio», attestati di frequenza spacciati per qualifica, promesse di assunzione garantita a fine corso."
    },
    "concorso-oss": {
      titolo: "Percorso consigliato per OSS già qualificati",
      passi: [
        { titolo: "1. Verifica qualifica e requisiti del bando", testo: "Controlla che la tua qualifica sia quella richiesta e, se conseguita all'estero, avvia per tempo riconoscimento/equipollenza secondo Ministero e Regione.", fonteId: "ministero-salute" },
        { titolo: "2. Preparazione sulle materie del bando", testo: "Studio mirato più quiz con spiegazioni e simulazioni: la preparazione si misura sulle prove reali, non su pacchetti «domande sicure».", fonteId: "inpa" },
        { titolo: "3. BLSD e aggiornamenti spendibili", testo: "Rinnova BLSD se richiesto dai bandi che ti interessano e scegli aggiornamenti coerenti con il servizio desiderato (RSA, ospedale, domicilio), verificando ente e attestato rilasciato.", fonteId: "regione-er-oss" },
        { titolo: "4. Assistente infermiere solo con disciplina regionale chiara", testo: "Il nuovo profilo per OSS richiede formazione aggiuntiva regolata a livello regionale: prima di iscriverti verifica atti regionali, requisiti, sbocchi reali nei bandi e titolo rilasciato.", fonteId: "gazzetta-oss" }
      ],
      evita: "Corsi che promettono punti in graduatoria senza base nel bando, «master OSS» non universitari presentati come titoli di concorso, pagamenti per segnalazioni di posti."
    },
    "domicilio-oss": {
      titolo: "Percorso consigliato per OSS a domicilio",
      passi: [
        { titolo: "1. Qualifica OSS e contratto regolare prima di tutto", testo: "A domicilio contano qualifica, contratto, contributi e confini di mansione: la formazione non compensa un rapporto in nero.", fonteId: "inps" },
        { titolo: "2. Competenze pratiche mirate", testo: "Movimentazione in spazi domestici, demenza, prevenzione cadute, igiene e nutrizione: scegli aggiornamenti brevi e verificabili, coerenti con le persone che assisti.", fonteId: "inail" },
        { titolo: "3. BLSD e gestione emergenze", testo: "A casa sei spesso solo: BLSD aggiornato e piano di emergenza condiviso con famiglia e medico valgono più di attestati generici.", fonteId: "ministero-salute" },
        { titolo: "4. HACCP se prepari pasti", testo: "Se cucini o manipoli alimenti per l'assistito, la formazione igiene alimenti può essere richiesta da ente/famiglia e regole regionali: verificala prima di pagarla.", fonteId: "ministero-salute" }
      ],
      evita: "Corsi che ti «abilitano» a iniezioni e terapie a domicilio senza titolo infermieristico: è un rischio legale e clinico, non una competenza in più."
    },
    "diventare-infermiere": {
      titolo: "Percorso consigliato per diventare infermiere",
      passi: [
        { titolo: "1. Laurea triennale in Infermieristica abilitante", testo: "In Italia si diventa infermieri con la laurea in Infermieristica (classe L/SNT1), a numero programmato con prova di ammissione: la prova finale ha valore di esame di Stato abilitante. Verifica bandi e posti sui siti delle università.", fonteId: "fnopi" },
        { titolo: "2. Iscrizione all'albo OPI", testo: "Dopo la laurea serve iscrizione all'albo dell'Ordine delle Professioni Infermieristiche per esercitare, in ospedale, RSA, domicilio o libera professione.", fonteId: "fnopi" },
        { titolo: "3. Titolo estero: riconoscimento ministeriale", testo: "Con titolo conseguito all'estero serve riconoscimento del Ministero della Salute prima dell'iscrizione all'albo: eventuali deroghe temporanee hanno scadenze e procedure regionali.", fonteId: "ministero-salute" },
        { titolo: "4. BLSD e competenze di base", testo: "BLSD aggiornato è spesso richiesto dai datori; altre certificazioni (PBLSD, ALS, triage) hanno senso in base al reparto desiderato, non come raccolta indiscriminata di attestati.", fonteId: "ministero-salute" }
      ],
      evita: "«Lauree» online non universitarie, scorciatoie estere presentate senza riconoscimento italiano, corsi che promettono iscrizione all'albo senza laurea abilitante."
    },
    "ecm-infermiere": {
      titolo: "Percorso consigliato per ECM e aggiornamento infermieristico",
      passi: [
        { titolo: "1. Obbligo ECM per triennio: verifica la tua posizione", testo: "Per i professionisti sanitari l'obbligo standard è 150 crediti ECM per triennio (triennio in corso 2026-2028), salvo esoneri, esenzioni e riduzioni individuali. La posizione ufficiale si verifica su Co.Ge.A.P.S.; la certificazione spetta all'Ordine. Raggiungere il 70% rileva per l'efficacia assicurativa, ma non equivale ad aver assolto l'intero obbligo.", fonteId: "agenas-ecm" },
        { titolo: "2. Solo eventi accreditati ECM", testo: "I crediti valgono se l'evento è accreditato e il provider è riconosciuto nel sistema ECM (Commissione nazionale/Regioni, supporto Agenas): verifica provider, crediti assegnati e registrazione prima di pagare.", fonteId: "agenas-ecm" },
        { titolo: "3. Piano coerente, non crediti a caso", testo: "Scegli formazione coerente con reparto e obiettivi (anche FAD accreditata, nei limiti previsti): dossier formativo e coerenza professionale contano più della quantità scontata.", fonteId: "fnopi" },
        { titolo: "4. Conserva attestati e controlla la registrazione", testo: "I crediti possono comparire con ritardo: conserva attestati e ricontrolla Co.Ge.A.P.S. prima della chiusura del triennio.", fonteId: "agenas-ecm" }
      ],
      evita: "Corsi «ECM» senza provider accreditato verificabile, crediti promessi senza test/frequenza previsti, pacchetti che garantiscono di «sistemare» debiti di trienni passati fuori dalle regole."
    },
    "specializzarsi-infermiere": {
      titolo: "Percorso consigliato per specializzarsi da infermiere",
      passi: [
        { titolo: "1. Parti dall'obiettivo, non dal catalogo corsi", testo: "Area critica, wound care, coordinamento, cure primarie, pediatria: il master giusto dipende da reparto desiderato, bandi e requisiti di accesso ai ruoli.", fonteId: "fnopi" },
        { titolo: "2. Master universitari veri, se servono", testo: "Un master di I livello ha senso se è universitario, con crediti formativi, programma, tirocinio quando previsto e titolo riconoscibile: verifica ateneo, bando, costi totali e valore nei concorsi che ti interessano. Senza obiettivo specifico, può essere solo una spesa.", fonteId: "fnopi" },
        { titolo: "3. Laurea magistrale per ruoli avanzati/dirigenziali", testo: "Per coordinamento, formazione, ricerca e dirigenza valuta la laurea magistrale in Scienze infermieristiche e ostetriche e i requisiti dei bandi di riferimento.", fonteId: "fnopi" },
        { titolo: "4. ECM sempre in parallelo", testo: "Master e magistrale possono generare esoneri/crediti secondo regole ECM vigenti, ma non cancellano automaticamente l'obbligo: verifica posizione su Co.Ge.A.P.S. e indicazioni Agenas/Ordine.", fonteId: "agenas-ecm" }
      ],
      evita: "«Master» privati non universitari venduti come titoli accademici, promesse di passaggio automatico di livello o stipendio, specializzazioni senza sbocco nei bandi reali."
    }
  };

  var SEGNALI_SOLDI_BUTTATI = [
    "Promette assunzione, posto in graduatoria o vittoria del concorso: nessuno può garantirlo.",
    "«Diploma OSS online senza tirocinio» o qualifica in poche settimane: la qualifica OSS richiede percorso regionale con tirocinio ed esame.",
    "Corso «ECM» senza provider accreditato verificabile, crediti non dichiarati o registrazione non spiegata.",
    "Titolo vago: «riconosciuto ovunque / in Europa / dal Ministero» senza atto, delibera o pagina ufficiale da controllare.",
    "Master o laurea non universitari presentati come titoli accademici o come punteggio sicuro in concorso.",
    "BLSD o HACCP venduti come se fossero la qualifica OSS o un'abilitazione infermieristica.",
    "Prezzo «solo oggi», sconto che scade a ogni visita, pagamento solo in contanti o su conto personale, niente contratto e fattura.",
    "Nessun programma dettagliato: ore, tirocinio, esame, docenti, sede e titolo esatto rilasciato non sono scritti.",
    "Testimonianze anonime e numeri di assunti senza fonte, ente o periodo verificabile.",
    "Ti chiede credenziali SPID, documenti originali o deleghe per «fare tutto noi»."
  ];

  var CHECKLIST_PRIMA_DI_PAGARE = [
    "Ho verificato l'ente sull'elenco ufficiale: Regione (qualifica OSS), provider ECM accreditato, università (master/laurea) o Ordine.",
    "So esattamente quale titolo rilascia: qualifica, attestato di frequenza, crediti ECM, master universitario — e cosa NON rilascia.",
    "Programma scritto: ore totali, tirocinio, esame finale, modalità (presenza/FAD) e frequenza obbligatoria.",
    "Costo totale scritto: iscrizione, rate, esame, materiali, rinnovi e cosa succede se abbandono o non supero l'esame.",
    "Contratto e fattura/ricevuta regolari, con diritto di recesso e tempi chiari prima della firma.",
    "Ho controllato che il titolo serva davvero: requisito in bando, richiesta del datore o obbligo ECM — non solo promessa del venditore.",
    "Nessuna promessa di assunzione, graduatoria o stipendio è stata usata per convincermi.",
    "Ho confrontato almeno un'alternativa pubblica o gratuita (Regione, datore, Ordine, università) prima di pagare."
  ];

  /* ---------------- Funzioni pure (testabili) ---------------- */
  function normalizzaTesto(t) {
    return String(t == null ? "" : t)
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ").trim();
  }
  function etichettaCategoria(id) {
    for (var i = 0; i < CATEGORIE.length; i++) if (CATEGORIE[i].id === id) return CATEGORIE[i].label;
    return id || "";
  }
  function testoScheda(s) {
    return [s.titolo, s.errore, (s.fare || []).join(" "), (s.nonFare || []).join(" "),
      s.perche, s.percheTipo, etichettaCategoria(s.categoria), (s.ruoli || []).join(" ")].join(" ");
  }
  /* filtraSchede(schede, {testo, categoria, ruolo, gravita})
     Accetta anche filtraSchede({testo,...}) usando SCHEDE. */
  function filtraSchede(schede, filtri) {
    if (!Array.isArray(schede)) { filtri = schede || {}; schede = SCHEDE; }
    filtri = filtri || {};
    var testo = normalizzaTesto(filtri.testo || "");
    var parole = testo ? testo.split(" ") : [];
    return schede.filter(function (s) {
      if (filtri.categoria && s.categoria !== filtri.categoria) return false;
      if (filtri.ruolo && (s.ruoli || []).indexOf(filtri.ruolo) === -1) return false;
      if (filtri.gravita && s.gravita !== filtri.gravita) return false;
      if (parole.length) {
        /* Match a inizio parola (niente falsi positivi tipo «pec» in
           «speciali»); per parole lunghe tollera l'ultima lettera
           diversa (farmaci/farmaco, caduta/cadute). */
        var paroleScheda = normalizzaTesto(testoScheda(s)).split(/[^a-z0-9]+/);
        for (var i = 0; i < parole.length; i++) {
          var q = parole[i], trovato = false;
          for (var j = 0; j < paroleScheda.length; j++) {
            var w = paroleScheda[j];
            if (w.indexOf(q) === 0 || (q.length >= 5 && w.indexOf(q.slice(0, q.length - 1)) === 0)) { trovato = true; break; }
          }
          if (!trovato) return false;
        }
      }
      return true;
    });
  }
  function conteggiPerCategoria(schede) {
    schede = Array.isArray(schede) ? schede : SCHEDE;
    var out = {};
    CATEGORIE.forEach(function (c) { out[c.id] = 0; });
    schede.forEach(function (s) { if (out.hasOwnProperty(s.categoria)) out[s.categoria]++; });
    out.totale = schede.length;
    return out;
  }
  function conteggiPerRuolo(schede) {
    schede = Array.isArray(schede) ? schede : SCHEDE;
    var out = { oss: 0, infermiere: 0, totale: schede.length };
    schede.forEach(function (s) {
      (s.ruoli || []).forEach(function (r) { if (out.hasOwnProperty(r)) out[r]++; });
    });
    return out;
  }
  function percorsoPerObiettivo(idObiettivo) {
    var p = PERCORSI[idObiettivo];
    if (!p) return null;
    var obiettivo = null;
    OBIETTIVI.forEach(function (o) { if (o.id === idObiettivo) obiettivo = o; });
    return { obiettivo: obiettivo, titolo: p.titolo, passi: p.passi.slice(), evita: p.evita };
  }

  /* ---------------- Rendering ---------------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>\"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function linkFonte(id) {
    var f = fonte(id);
    if (!f) return "";
    return ' <a class="cc-err-fonte" href="' + esc(f.url) + '" target="_blank" rel="noopener">Fonte ufficiale: ' + esc(f.label) + "</a>";
  }
  function badgeRuoli(ruoli) {
    return (ruoli || []).map(function (r) {
      return '<span class="cc-err-badge cc-err-badge-ruolo">' + esc(r === "oss" ? "OSS" : "Infermiere") + "</span>";
    }).join(" ");
  }
  function schedaHTML(s) {
    var fare = (s.fare || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    var nonFare = (s.nonFare || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    return '<details class="cc-err-scheda" data-cc-err-id="' + esc(s.id) + '">' +
      '<summary class="cc-err-summary"><span class="cc-err-titolo">' + esc(s.titolo) + "</span>" +
      '<span class="cc-err-badges"><span class="cc-err-badge cc-err-badge-cat">' + esc(etichettaCategoria(s.categoria)) + "</span> " +
      badgeRuoli(s.ruoli) +
      ' <span class="cc-err-badge cc-err-badge-grav cc-err-grav-' + esc(s.gravita) + '">' + esc(GRAVITA[s.gravita] || s.gravita) + "</span></span></summary>" +
      '<div class="cc-err-corpo">' +
      '<p class="cc-err-errore"><strong>L\u2019errore:</strong> ' + esc(s.errore) + "</p>" +
      '<div class="cc-err-cols"><div class="cc-err-col cc-err-col-fare"><h4>Cosa fare</h4><ul>' + fare + "</ul></div>" +
      '<div class="cc-err-col cc-err-col-non"><h4>Cosa non fare</h4><ul>' + nonFare + "</ul></div></div>" +
      '<p class="cc-err-perche"><strong>Perché conta (' + esc(s.percheTipo) + "):</strong> " + esc(s.perche) + linkFonte(s.fonteId) + "</p>" +
      "</div></details>";
  }
  function percorsoHTML(idObiettivo) {
    var p = percorsoPerObiettivo(idObiettivo);
    if (!p) return '<p class="cc-err-vuoto">Scegli un obiettivo per vedere il percorso consigliato.</p>';
    var passi = p.passi.map(function (passo) {
      return '<li class="cc-err-passo"><strong>' + esc(passo.titolo) + "</strong><p>" + esc(passo.testo) + linkFonte(passo.fonteId) + "</p></li>";
    }).join("");
    return '<h4 class="cc-err-percorso-titolo">' + esc(p.titolo) + '</h4><ol class="cc-err-passi">' + passi + "</ol>" +
      '<p class="cc-err-evita"><strong>Da evitare:</strong> ' + esc(p.evita) + "</p>";
  }

  var CSS = [
    ".cc-err{--cc-err-ink:#102a33;--cc-err-muted:#33505c;--cc-err-brand:#065a60;--cc-err-blu:#0a4d8c;--cc-err-ambra:#f4b942;--cc-err-coral:#c2410c;--cc-err-line:#c9d9de;color:var(--cc-err-ink);text-align:start}",
    ".cc-err *{box-sizing:border-box}",
    ".cc-err h3{color:#06333d;margin:1.2em 0 .4em}",
    ".cc-err-lead{color:var(--cc-err-muted);max-width:760px}",
    ".cc-err-avviso{background:#fff8e6;border:1px solid var(--cc-err-ambra);border-radius:14px;padding:13px 16px;margin:14px 0;max-width:820px}",
    ".cc-err-controls{display:flex;flex-wrap:wrap;gap:14px;align-items:end;margin:16px 0}",
    ".cc-err-campo{display:flex;flex-direction:column;gap:4px;flex:1 1 180px;min-width:0}",
    ".cc-err-campo-largo{flex:2 1 260px}",
    ".cc-err-label{font-weight:700;color:#06333d}",
    ".cc-err-input,.cc-err-select{width:100%;padding:11px;border:1px solid #9db8c0;border-radius:10px;font-size:1rem;font-family:inherit;background:#fff;color:var(--cc-err-ink);min-height:48px;text-align:start}",
    ".cc-err-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:11px 18px;border-radius:999px;border:2px solid var(--cc-err-brand);background:#fff;color:var(--cc-err-brand);font-weight:700;font-size:1rem;cursor:pointer;font-family:inherit}",
    ".cc-err-btn:hover{background:#e6f2f2}",
    ".cc-err-count{font-weight:700;color:var(--cc-err-brand);min-height:1.5em;margin:8px 0}",
    ".cc-err-lista{display:grid;gap:12px;margin:12px 0 24px}",
    ".cc-err-scheda{background:#fff;border:1px solid var(--cc-err-line);border-inline-start:6px solid var(--cc-err-brand);border-radius:16px;box-shadow:0 6px 20px rgba(6,51,61,.07);min-width:0}",
    ".cc-err-summary{cursor:pointer;padding:16px 18px;font-weight:700;color:#06333d;list-style-position:outside}",
    ".cc-err-summary:focus-visible,.cc-err-btn:focus-visible,.cc-err-input:focus-visible,.cc-err-select:focus-visible,.cc-err a:focus-visible,.cc-err-check input:focus-visible{outline:3px solid var(--cc-err-ambra);outline-offset:2px}",
    ".cc-err-titolo{display:block;font-size:1.05rem;margin-bottom:8px}",
    ".cc-err-badges{display:flex;flex-wrap:wrap;gap:6px}",
    ".cc-err-badge{display:inline-block;padding:3px 10px;border-radius:999px;font-size:.78rem;font-weight:700;letter-spacing:.02em}",
    ".cc-err-badge-cat{background:#d9efee;color:#05484d}",
    ".cc-err-badge-ruolo{background:#e3edf7;color:var(--cc-err-blu)}",
    ".cc-err-grav-alta{background:#fdecea;color:#b3261e}",
    ".cc-err-grav-media{background:#fff3d6;color:#8a5a00}",
    ".cc-err-grav-bassa{background:#e6f4ea;color:#137333}",
    ".cc-err-corpo{padding:0 18px 18px}",
    ".cc-err-cols{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:12px 0}",
    ".cc-err-col{border:1px solid var(--cc-err-line);border-radius:12px;padding:12px 16px;min-width:0}",
    ".cc-err-col h4{margin:.1em 0 .5em}",
    ".cc-err-col-fare{background:#f2f8f3}.cc-err-col-non{background:#fdf3f2}",
    ".cc-err-col ul,.cc-err-segnali{margin:0;padding-inline-start:1.25em}",
    ".cc-err-col li,.cc-err-segnali li{margin:.35em 0}",
    ".cc-err-perche{background:#eef6f5;border-radius:12px;padding:12px 16px}",
    ".cc-err-fonte{font-weight:600;white-space:normal}",
    ".cc-err-vuoto{background:#eef4f6;border:1px dashed #9db8c0;border-radius:14px;padding:16px}",
    ".cc-err-corsi{background:#fff;border:1px solid var(--cc-err-line);border-top:6px solid var(--cc-err-blu);border-radius:20px;padding:22px;box-shadow:0 6px 20px rgba(6,51,61,.08);margin:24px 0;min-width:0}",
    ".cc-err-passi{margin:12px 0;padding-inline-start:1.4em}",
    ".cc-err-passo{margin:0 0 14px}.cc-err-passo p{margin:.35em 0}",
    ".cc-err-evita{background:#fdf3f2;border:1px solid #f0c6c0;border-radius:12px;padding:12px 16px}",
    ".cc-err-checklist{border:1px solid var(--cc-err-line);border-radius:14px;padding:16px;margin:16px 0}",
    ".cc-err-checklist legend{font-weight:800;color:#06333d;padding:0 8px}",
    ".cc-err-check{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid #e4edf0;cursor:pointer}",
    ".cc-err-check:first-of-type{border-top:0}",
    ".cc-err-check input{flex:0 0 auto;width:22px;height:22px;margin-top:2px;accent-color:var(--cc-err-brand)}",
    ".cc-err-progresso{font-weight:700;color:var(--cc-err-brand);min-height:1.5em}",
    ".cc-err-fonti{display:flex;flex-wrap:wrap;gap:8px 16px;padding:0;list-style:none;margin:10px 0}",
    "@media(max-width:640px){.cc-err-cols{grid-template-columns:1fr}.cc-err-controls{flex-direction:column;align-items:stretch}.cc-err-corsi{padding:18px}}"
  ].join("\n");

  function iniettaStili() {
    if (typeof document === "undefined") return;
    if (document.getElementById("cc-err-style")) return;
    var style = document.createElement("style");
    style.id = "cc-err-style";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  var uid = 0;
  function init(container) {
    if (typeof document === "undefined") return null;
    var root = typeof container === "string" ? document.querySelector(container) : container;
    if (!root) return null;
    iniettaStili();
    uid++;
    var p = "cc-err-" + uid + "-";
    var conteggi = conteggiPerCategoria(SCHEDE);
    var opzioniCategorie = '<option value="">Tutte le categorie (' + conteggi.totale + ")</option>" +
      CATEGORIE.map(function (c) {
        return '<option value="' + esc(c.id) + '">' + esc(c.label) + " (" + conteggi[c.id] + ")</option>";
      }).join("");
    var opzioniObiettivi = OBIETTIVI.map(function (o) {
      return '<option value="' + esc(o.id) + '">' + esc(o.label) + "</option>";
    }).join("");
    var segnali = SEGNALI_SOLDI_BUTTATI.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
    var checklist = CHECKLIST_PRIMA_DI_PAGARE.map(function (x, i) {
      return '<label class="cc-err-check"><input type="checkbox" data-cc-err-check="' + i + '"><span>' + esc(x) + "</span></label>";
    }).join("");
    var fonti = FONTI.map(function (f) {
      return '<li><a href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(f.label) + "</a></li>";
    }).join("");

    root.innerHTML =
      '<div class="cc-err">' +
      '<p class="cc-err-lead">Biblioteca pratica di <strong>' + SCHEDE.length + ' schede</strong> su errori frequenti di OSS e infermieri in concorsi, colloquio, reparto, RSA e domicilio. Cerca una parola, filtra per categoria e ruolo, apri la scheda: cosa fare, cosa non fare e perché conta.</p>' +
      '<div class="cc-err-avviso"><strong>Nessun endorsement, nessuna promessa.</strong> ConcorsoCare non vende e non raccomanda a pagamento corsi o enti in questa pagina e nessun percorso garantisce assunzione o vittoria di un concorso. Le schede orientano: fanno fede bando ufficiale, CCNL, procedure aziendali e indicazioni cliniche.</div>' +
      '<div class="cc-err-controls" role="search">' +
      '<div class="cc-err-campo cc-err-campo-largo"><label class="cc-err-label" for="' + p + 'cerca">Cerca nelle schede</label>' +
      '<input class="cc-err-input" id="' + p + 'cerca" type="search" placeholder="Es. farmaci, PEC, caduta, contratto\u2026" autocomplete="off"></div>' +
      '<div class="cc-err-campo"><label class="cc-err-label" for="' + p + 'categoria">Categoria</label>' +
      '<select class="cc-err-select" id="' + p + 'categoria">' + opzioniCategorie + "</select></div>" +
      '<div class="cc-err-campo"><label class="cc-err-label" for="' + p + 'ruolo">Ruolo</label>' +
      '<select class="cc-err-select" id="' + p + 'ruolo"><option value="">OSS e infermieri</option><option value="oss">Solo OSS</option><option value="infermiere">Solo infermieri</option></select></div>' +
      '<button class="cc-err-btn" type="button" id="' + p + 'reset">Mostra tutte</button></div>' +
      '<p class="cc-err-count" id="' + p + 'count" aria-live="polite"></p>' +
      '<div class="cc-err-lista" id="' + p + 'lista"></div>' +

      '<section class="cc-err-corsi" aria-labelledby="' + p + 'corsi-titolo">' +
      '<h3 id="' + p + 'corsi-titolo">Corsi giusti: scegli in base all\u2019obiettivo, non alla pubblicità</h3>' +
      '<p class="cc-err-lead">Prima l\u2019obiettivo, poi il percorso: qualifica regionale per l\u2019OSS, laurea e albo per l\u2019infermiere, ECM accreditata per chi già esercita, master solo se serve a un ruolo preciso. Seleziona il tuo obiettivo.</p>' +
      '<div class="cc-err-controls"><div class="cc-err-campo cc-err-campo-largo"><label class="cc-err-label" for="' + p + 'obiettivo">Il tuo obiettivo</label>' +
      '<select class="cc-err-select" id="' + p + 'obiettivo">' + opzioniObiettivi + "</select></div></div>" +
      '<div id="' + p + 'percorso" aria-live="polite"></div>' +
      "<h4>Segnali di soldi buttati</h4><ul class=\"cc-err-segnali\">" + segnali + "</ul>" +
      '<fieldset class="cc-err-checklist"><legend>Checklist prima di pagare un corso</legend>' + checklist +
      '<p class="cc-err-progresso" id="' + p + 'progresso" aria-live="polite"></p></fieldset>' +
      "<h4>Fonti ufficiali da verificare</h4><ul class=\"cc-err-fonti\">" + fonti + "</ul>" +
      '<p class="cc-err-lead">Aggiornato il 27 dicembre 2026. Regole regionali, bandi e obblighi ECM possono cambiare: verifica sempre sulla fonte ufficiale prima di decidere o pagare.</p>' +
      "</section></div>";

    var inputCerca = root.querySelector("#" + p + "cerca");
    var selectCategoria = root.querySelector("#" + p + "categoria");
    var selectRuolo = root.querySelector("#" + p + "ruolo");
    var btnReset = root.querySelector("#" + p + "reset");
    var countEl = root.querySelector("#" + p + "count");
    var listaEl = root.querySelector("#" + p + "lista");
    var selectObiettivo = root.querySelector("#" + p + "obiettivo");
    var percorsoEl = root.querySelector("#" + p + "percorso");
    var progressoEl = root.querySelector("#" + p + "progresso");
    var checks = root.querySelectorAll("[data-cc-err-check]");

    function aggiornaLista() {
      var risultati = filtraSchede(SCHEDE, {
        testo: inputCerca.value, categoria: selectCategoria.value, ruolo: selectRuolo.value
      });
      countEl.textContent = risultati.length === 1
        ? "1 scheda trovata su " + SCHEDE.length + "."
        : risultati.length + " schede trovate su " + SCHEDE.length + ".";
      listaEl.innerHTML = risultati.length
        ? risultati.map(schedaHTML).join("")
        : '<p class="cc-err-vuoto">Nessuna scheda corrisponde alla ricerca. Prova una parola più semplice o premi «Mostra tutte».</p>';
    }
    function aggiornaPercorso() {
      percorsoEl.innerHTML = percorsoHTML(selectObiettivo.value || OBIETTIVI[0].id);
    }
    function aggiornaProgresso() {
      var fatte = 0;
      checks.forEach(function (c) { if (c.checked) fatte++; });
      progressoEl.textContent = fatte === checks.length
        ? "Checklist completa (" + fatte + "/" + checks.length + "): hai le verifiche essenziali prima di pagare."
        : "Verifiche fatte: " + fatte + " su " + checks.length + ". Completa la checklist prima di pagare.";
    }
    inputCerca.addEventListener("input", aggiornaLista);
    selectCategoria.addEventListener("change", aggiornaLista);
    selectRuolo.addEventListener("change", aggiornaLista);
    btnReset.addEventListener("click", function () {
      inputCerca.value = ""; selectCategoria.value = ""; selectRuolo.value = "";
      aggiornaLista(); inputCerca.focus();
    });
    selectObiettivo.addEventListener("change", aggiornaPercorso);
    checks.forEach(function (c) { c.addEventListener("change", aggiornaProgresso); });
    aggiornaLista(); aggiornaPercorso(); aggiornaProgresso();
    return root;
  }

  var api = {
    SCHEDE: SCHEDE, CATEGORIE: CATEGORIE, RUOLI: RUOLI, FONTI: FONTI,
    OBIETTIVI: OBIETTIVI, PERCORSI: PERCORSI,
    SEGNALI_SOLDI_BUTTATI: SEGNALI_SOLDI_BUTTATI,
    CHECKLIST_PRIMA_DI_PAGARE: CHECKLIST_PRIMA_DI_PAGARE,
    normalizzaTesto: normalizzaTesto, filtraSchede: filtraSchede,
    conteggiPerCategoria: conteggiPerCategoria, conteggiPerRuolo: conteggiPerRuolo,
    percorsoPerObiettivo: percorsoPerObiettivo, init: init
  };
  if (typeof window !== "undefined") window.ConcorsoCareErrori = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
