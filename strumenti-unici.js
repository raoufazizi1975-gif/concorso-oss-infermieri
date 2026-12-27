/* ============================================================
   ConcorsoCare — Strumenti unici (strumenti-unici.js)
   ------------------------------------------------------------
   Inietta in <main>, subito prima di #strumenti (o in fondo a
   <main> se #strumenti non c'è), la sezione #strumenti-unici
   con sei funzioni gratuite:
     1) Piano di studio personalizzato stampabile
     2) Analisi dei punti deboli
     3) Ripasso degli errori (automatico + registro manuale)
     4) Confronto contratti Sanità / Funzioni Locali / RSA privata
     5) Glossario multilingue dei termini chiave
     6) Percorso guidato «Da dove parto?»

   PRIVACY: nessuna raccolta dati, nessuna chiamata di rete,
   nessun cookie. Tutto resta in localStorage sul dispositivo:
     - legge  'concorsocare-progressi' (scritto da app.js:
              {OSS:{corrette,totale}, Infermieri:{corrette,totale}})
     - scrive 'concorsocare-errori'  (domande sbagliate)
     - scrive 'concorsocare-materie' (conteggi ok/totale per
              materia, ricavati dai feedback dei quiz, perché
              app.js salva solo i totali per percorso)
     - scrive 'concorsocare-piano'   (ultime scelte del piano)
     - scrive 'concorsocare-profilo-guida' (profilo scelto)

   INTEGRAZIONE (in index.html, senza toccare altro):
     <link rel="stylesheet" href="strumenti-unici.css">  in <head>
     <script src="strumenti-unici.js"></script>          prima di
     </body>, DOPO app.js e app-extra.js (così le banche domande
     window.DOMANDE_OSS / window.DOMANDE_INFERMIERI sono già
     caricate e l'intercettazione dei feedback vede i quiz).
   ============================================================ */
(function () {
  "use strict";

  /* ---------- utilità ---------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function leggiJSON(chiave, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(chiave));
      return (v && typeof v === "object") ? v : fallback;
    } catch (e) { return fallback; }
  }
  /* Oggetto "vero" (non array): un array salvato per errore farebbe perdere
     le proprietà nominate a ogni JSON.stringify, in silenzio. */
  function leggiOggetto(chiave) {
    var v = leggiJSON(chiave, {});
    return (v && !Array.isArray(v)) ? v : {};
  }
  function leggiArray(chiave) {
    var v = leggiJSON(chiave, []);
    return Array.isArray(v) ? v : [];
  }
  function numeroSano(v, max) {
    v = Math.floor(Number(v));
    if (!isFinite(v) || v < 0) return 0;
    return max ? Math.min(v, max) : v;
  }
  function testoSano(v, max) {
    return (typeof v === "string" ? v : "").slice(0, max || 1000);
  }
  function salvaJSON(chiave, valore) {
    try { localStorage.setItem(chiave, JSON.stringify(valore)); return true; }
    catch (e) { return false; }
  }
  function icona(path, classe) {
    return '<span class="cc-icon ' + (classe || "cc-icon-teal") + '" aria-hidden="true">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" focusable="false">' + path + "</svg></span>";
  }
  var ICO = {
    strumenti: '<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18v3h3l5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3z"/>',
    calendario: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    grafico: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>',
    ripasso: '<path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5"/>',
    contratto: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
    lingua: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/>',
    bussola: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    lucchetto: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    cuore: '<path d="M12 20s-7-4.3-9.3-9A5.2 5.2 0 0 1 12 6.4 5.2 5.2 0 0 1 21.3 11C19 15.7 12 20 12 20z"/>',
    libro: '<path d="M12 6c-2-1.6-4.8-2.3-8-2.3v14c3.2 0 6 .7 8 2.3 2-1.6 4.8-2.3 8-2.3v-14c-3.2 0-6 .7-8 2.3z"/><path d="M12 6v14"/>',
    mondo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/>',
    lavoro: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a3 3 0 0 1 6 0v2M3 13h18"/>'
  };
  function svgNudo(path) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + path + "</svg>";
  }

  /* ---------- materie reali dalle banche domande ---------- */
  var MATERIE_RISERVA = {
    OSS: ["Igiene", "Mobilizzazione", "Sicurezza", "Privacy", "Primo soccorso", "Assistenza", "Organizzazione"],
    Infermieri: ["Infermieristica di base", "Infezioni", "Documentazione", "Deontologia", "Emergenza", "Farmacologia di base"]
  };
  function materieDi(percorso) {
    var banca = percorso === "OSS" ? window.DOMANDE_OSS : window.DOMANDE_INFERMIERI;
    if (banca && banca.length) {
      var viste = {}, elenco = [];
      banca.forEach(function (q) {
        if (q && q.materia && !viste[q.materia]) { viste[q.materia] = 1; elenco.push(q.materia); }
      });
      if (elenco.length) return elenco;
    }
    return MATERIE_RISERVA[percorso].slice();
  }
  function domandeDi(percorso, materia) {
    var banca = percorso === "OSS" ? window.DOMANDE_OSS : window.DOMANDE_INFERMIERI;
    if (!banca) return 0;
    return banca.filter(function (q) { return q.materia === materia; }).length;
  }

  /* ============================================================
     4) CONFRONTO CONTRATTI — tabella statica.
     Cifre prese SOLO da quelle già pubblicate sul sito
     (sezione #novita, aggiornata il 27 dicembre 2026).
     Per la RSA privata nessuna cifra: i CCNL sono diversi a
     seconda del gestore e vanno verificati sul contratto.
     ============================================================ */
  function htmlContratti() {
    return '' +
    '<div class="cc-tab-wrap"><table class="cc-tab">' +
    "<caption>Sanità pubblica, Funzioni Locali e RSA privata a confronto (importi lordi, dati del sito aggiornati il 27 dicembre 2026)</caption>" +
    "<thead><tr><th scope=\"col\">Voce</th>" +
    '<th scope="col"><span class="cc-t-teal">Sanità pubblica</span><br><span class="cc-badge">CCNL Sanità 2025-2027</span></th>' +
    '<th scope="col"><span class="cc-t-blu">Funzioni Locali</span><br><span class="cc-badge cc-badge-blu">CCNL Funzioni Locali 2025-2027</span></th>' +
    '<th scope="col"><span class="cc-t-corallo">RSA privata</span><br><span class="cc-badge cc-badge-corallo">CCNL diversi</span></th></tr></thead><tbody>' +

    '<tr><th scope="row">Dove si applica</th>' +
    "<td>Ospedali, ASL/USL/AUSL e aziende del Servizio sanitario nazionale.</td>" +
    "<td>Comuni, Province, Regioni e altri enti locali: riguarda anche gli OSS di RSA comunali e ASP con questo contratto.</td>" +
    "<td>RSA e case di riposo private, cooperative sociali, cliniche e strutture socio-sanitarie private: il contratto dipende dal gestore.</td></tr>" +

    '<tr><th scope="row">Stato del rinnovo</th>' +
    "<td>Ipotesi firmata all'ARAN il 29 luglio 2026, certificata dalla Corte dei conti il 18 dicembre 2026; <strong>firma definitiva attesa il 4 gennaio 2027</strong>: fino ad allora resta in vigore il CCNL 2022-2024.</td>" +
    "<td><strong>Firmato in via definitiva il 28 ottobre 2026</strong>: nuovi tabellari e arretrati in genere nel cedolino di dicembre 2026 (alcuni enti a novembre, altri possono slittare a gennaio 2027).</td>" +
    "<td>Non esiste un unico rinnovo: ogni CCNL ha le sue scadenze. <strong>Verifica sempre quale contratto è scritto nella proposta o nel contratto di lavoro.</strong></td></tr>" +

    '<tr><th scope="row">Aumento tabellare a regime dal 1/1/2027 (lordo mensile, 13 mensilità)</th>' +
    '<td><span class="cc-num">OSS (area Operatori): +112,60 €</span><br><span class="cc-num">Infermieri (Professionisti della salute): +130,20 €</span></td>' +
    '<td><span class="cc-num">Operatori enti locali: +108,95 €</span><br>Operatori esperti: +113,53 €</td>' +
    "<td>Nessuna cifra unica: tabellare, livello e indennità cambiano con il CCNL applicato. Non confrontare annunci senza il nome del contratto.</td></tr>" +

    '<tr><th scope="row">Incremento medio complessivo a regime</th>' +
    "<td><strong>209 € lordi/mese</strong> per il comparto, <strong>240 € per gli infermieri</strong>, comprese risorse extra-contrattuali.</td>" +
    "<td><strong>152 € lordi/mese</strong> per i Comuni, <strong>141 €</strong> per gli altri enti (13 mensilità).</td>" +
    "<td>Dipende da CCNL, livello, ore settimanali e turni: chiedi una simulazione scritta del lordo annuo.</td></tr>" +

    '<tr><th scope="row">Arretrati medi stimati</th>' +
    "<td><strong>1.226 €</strong> comparto, <strong>2.300 €</strong> infermieri (stime al 31 ottobre 2026).</td>" +
    "<td><strong>1.136 € lordi</strong> (calcolati a ottobre 2026, al netto dell'indennità di vacanza già percepita).</td>" +
    "<td>Solo se il tuo CCNL prevede un rinnovo con arretrati: controlla buste paga e comunicazioni del datore.</td></tr>" +

    '<tr><th scope="row">Indennità da conoscere</th>' +
    "<td>Indennità di specificità infermieristica: <strong>181,14 € lordi/mese</strong> dal 1/1/2026 (nuovo totale). Indennità di tutela del malato fino a <strong>102,01 €</strong> per gli operatori aventi diritto, tra cui gli OSS.</td>" +
    "<td>Indennità di comparto in aumento dal 1/7/2027: operatori da 22,68 € a <strong>32,42 €</strong> (altre aree sul sito, sezione Novità).</td>" +
    "<td>Turni, notturni, festivi e reperibilità sono regolati dal CCNL applicato: falli mettere per iscritto prima di firmare.</td></tr>" +

    '<tr><th scope="row">Cosa controllare tu</th>' +
    "<td>Area di inquadramento e differenziali nel cedolino; le tranche 2025/2026/2027 <strong>non si sommano</strong>: ogni colonna è l'incremento rispetto al tabellare precedente.</td>" +
    "<td>L'<strong>area di inquadramento</strong> nel contratto/cedolino: è quella che determina aumento e arretrati.</td>" +
    "<td>Nome esatto del CCNL, livello, ore, sede, turni, tredicesima (ed eventuale quattordicesima se prevista), periodo di prova. Mai pagare per essere selezionati.</td></tr>" +

    "</tbody></table></div>" +
    '<div class="cc-avviso"><strong>Avvertenza:</strong> confronto orientativo con i dati già pubblicati su ConcorsoCare ' +
    '(sezione <a href="#novita">Novità normative e contrattuali</a>, aggiornata il 27 dicembre 2026, fonti ARAN e Corte dei conti). ' +
    "Tutti gli importi sono <strong>lordi</strong>: il netto in busta dipende da inquadramento, differenziali, turni, part-time e situazione fiscale. " +
    'Per una stima del netto usa il <a href="#strumenti">calcolatore indicativo</a>; per le regole anti-truffa leggi la sezione ' +
    '<a href="#lavoro">Lavoro</a>. Fanno sempre fede il testo del CCNL, il contratto firmato e il cedolino.</div>';
  }

  /* ============================================================
     5) GLOSSARIO MULTILINGUE — termini chiave dei concorsi.
     Traduzioni orientative per capire il bando: nei documenti
     ufficiali valgono sempre i termini italiani.
     ============================================================ */
  var LINGUE = [
    { cod: "it", nome: "Italiano" }, { cod: "en", nome: "English" },
    { cod: "fr", nome: "Français" }, { cod: "ro", nome: "Română" },
    { cod: "sq", nome: "Shqip" }, { cod: "ar", nome: "العربية" },
    { cod: "es", nome: "Español" }, { cod: "uk", nome: "Українська" },
    { cod: "ur", nome: "اردو" }
  ];
  /* ogni termine: [italiano, significato breve, {en,fr,ro,sq,ar,es,uk,ur}] */
  var GLOSSARIO = [
    ["OSS (operatore socio-sanitario)", "Assiste la persona nelle attività quotidiane, in ospedale, RSA e domicilio. Non ha un albo.",
      { en: "healthcare support worker", fr: "aide-soignant / auxiliaire de soins", ro: "îngrijitor (operator socio-sanitar)", sq: "kujdestar social-shëndetësor", ar: "عامل الرعاية الاجتماعية والصحية", es: "auxiliar de enfermería", uk: "молодший медичний працівник", ur: "سماجی و صحت نگہداشت کارکن" }],
    ["Infermiere / infermiera", "Professione sanitaria con laurea e iscrizione all'albo OPI: responsabile dell'assistenza infermieristica.",
      { en: "nurse", fr: "infirmier / infirmière", ro: "asistent medical", sq: "infermier / infermiere", ar: "ممرض / ممرضة", es: "enfermero / enfermera", uk: "медбрат / медична сестра", ur: "نرس" }],
    ["Concorso pubblico", "Selezione pubblica per un posto di lavoro nella Pubblica Amministrazione, con prove e graduatoria.",
      { en: "public competitive exam", fr: "concours public", ro: "concurs public", sq: "konkurs publik", ar: "مسابقة توظيف عمومية", es: "oposición / concurso público", uk: "конкурс на державну службу", ur: "سرکاری مقابلے کا امتحان" }],
    ["Bando", "Documento ufficiale del concorso: requisiti, prove, materie, scadenza e come fare domanda.",
      { en: "official call / notice", fr: "avis de concours", ro: "anunț de concurs", sq: "shpallje konkursi", ar: "إعلان المسابقة", es: "convocatoria", uk: "оголошення про конкурс", ur: "اشتہار / نوٹس" }],
    ["Scadenza", "Ultimo giorno (e ora) utile per presentare la domanda: dopo, la domanda non è più accettata.",
      { en: "deadline", fr: "date limite", ro: "termen limită", sq: "afati i fundit", ar: "الموعد النهائي", es: "plazo / fecha límite", uk: "крайній термін", ur: "آخری تاریخ" }],
    ["RSA (residenza sanitaria assistenziale)", "Struttura residenziale per anziani non autosufficienti, pubblica o privata.",
      { en: "nursing home / residential care home", fr: "maison de retraite médicalisée (EHPAD)", ro: "cămin de bătrâni / centru rezidențial", sq: "shtëpi për të moshuar", ar: "دار رعاية المسنين", es: "residencia de mayores", uk: "будинок для літніх людей", ur: "بزرگوں کا نگہداشت گھر" }],
    ["Albo professionale (OPI)", "Registro ufficiale degli infermieri: senza iscrizione non si può lavorare come infermiere in Italia.",
      { en: "professional register", fr: "registre professionnel / ordre", ro: "registru profesional", sq: "regjistri profesional", ar: "السجل المهني", es: "registro / colegio profesional", uk: "професійний реєстр", ur: "پیشہ ورانہ رجسٹر" }],
    ["Riconoscimento del titolo", "Procedura per far valere in Italia un titolo di studio o professionale ottenuto all'estero.",
      { en: "recognition of qualification", fr: "reconnaissance du diplôme", ro: "recunoașterea diplomei", sq: "njohja e diplomës", ar: "الاعتراف بالمؤهل / معادلة الشهادة", es: "reconocimiento del título", uk: "визнання диплома", ur: "ڈگری کی تسلیم شدگی" }],
    ["Graduatoria", "Classifica finale dei candidati idonei: le assunzioni avvengono in ordine di punteggio.",
      { en: "ranking list", fr: "classement / liste d'aptitude", ro: "clasament", sq: "renditja / lista e fituesve", ar: "قائمة الترتيب", es: "lista de aprobados", uk: "рейтинговий список", ur: "میرٹ لسٹ" }],
    ["Requisiti", "Condizioni obbligatorie per partecipare (titolo, età, cittadinanza o permesso, ecc.): sono nel bando.",
      { en: "requirements", fr: "conditions requises", ro: "cerințe", sq: "kërkesat", ar: "المتطلبات", es: "requisitos", uk: "вимоги", ur: "شرائط / اہلیت" }],
    ["Domanda di partecipazione", "La candidatura ufficiale al concorso, quasi sempre online su inPA con SPID o CIE.",
      { en: "application", fr: "candidature / demande de participation", ro: "cerere de participare", sq: "kërkesa për pjesëmarrje", ar: "طلب المشاركة", es: "solicitud de participación", uk: "заява на участь", ur: "شرکت کی درخواست" }],
    ["Prova d'esame (scritta, pratica, orale)", "Le prove del concorso: domande a risposta multipla, prova pratica e colloquio orale, secondo il bando.",
      { en: "exam test (written, practical, oral)", fr: "épreuve d'examen", ro: "probă de examen", sq: "provimi", ar: "اختبار الامتحان", es: "prueba de examen", uk: "іспит", ur: "امتحان" }],
    ["Tirocinio", "Periodo di formazione pratica in ospedale o struttura, parte del corso OSS e della laurea infermieristica.",
      { en: "internship / traineeship", fr: "stage", ro: "stagiu de practică", sq: "praktikë", ar: "التدريب العملي", es: "prácticas", uk: "стажування / практика", ur: "انٹرن شپ / عملی تربیت" }],
    ["Turno di lavoro", "Orario di lavoro a rotazione (mattina, pomeriggio, notte, festivi), tipico di ospedali e RSA.",
      { en: "work shift", fr: "poste / quart de travail", ro: "tură de lucru", sq: "turni i punës", ar: "نوبة عمل", es: "turno de trabajo", uk: "робоча зміна", ur: "کام کی شفٹ" }],
    ["Busta paga (cedolino)", "Documento mensile con stipendio lordo, trattenute e netto pagato.",
      { en: "payslip", fr: "fiche de paie", ro: "fluturaș de salariu", sq: "fletëpagesa", ar: "كشف الراتب", es: "nómina", uk: "розрахунковий лист", ur: "تنخواہ کی پرچی" }],
    ["CCNL (contratto collettivo nazionale)", "Contratto nazionale che fissa stipendi, orari e diritti per un comparto (Sanità, Funzioni Locali, ecc.).",
      { en: "collective labour agreement", fr: "convention collective", ro: "contract colectiv de muncă", sq: "kontrata kolektive e punës", ar: "اتفاقية العمل الجماعية", es: "convenio colectivo", uk: "колективний договір", ur: "اجتماعی ملازمت معاہدہ" }]
  ];

  /* ============================================================
     6) PERCORSO GUIDATO «Da dove parto?» — 4 profili.
     I link puntano alle sezioni già presenti sul sito e alle
     schede di questa sezione.
     ============================================================ */
  var PROFILI = [
    {
      id: "titolo", icona: ICO.cuore, classe: "cc-chip-corallo",
      titolo: "Ho già il titolo",
      desc: "Sono OSS o infermiere e voglio vincere un concorso.",
      passi: [
        ["Trova il concorso giusto", "Controlla i <a href=\"#concorsi-aperti\">concorsi aperti</a> e leggi il bando intero: requisiti, prove, materie, scadenza.", "#concorsi-aperti"],
        ["Fai il piano di studio", "Inserisci data dell'esame e ore al giorno nel <a href=\"#cc-piano\">piano personalizzato</a> qui sopra e stampalo.", "#cc-piano"],
        ["Allenati per materia", "Quiz con spiegazioni nella sezione <a href=\"#quiz\">Allenamento</a>, partendo dalle materie deboli dell'<a href=\"#cc-analisi\">analisi</a>.", "#quiz"],
        ["Prova le tracce vere", "Esercitati sulle <a href=\"#concorsi-veri\">domande da concorsi veri</a> del tuo profilo, sanitari o RSA.", "#concorsi-veri"],
        ["Simula l'esame e ripassa gli errori", "Una <a href=\"#simulazione\">simulazione a tempo</a> a settimana e <a href=\"#cc-errori\">ripasso degli errori</a> salvati finché spariscono.", "#simulazione"]
      ]
    },
    {
      id: "zero", icona: ICO.libro, classe: "cc-chip-teal",
      titolo: "Parto da zero",
      desc: "Non ho ancora il titolo e voglio diventare OSS o infermiere.",
      passi: [
        ["Capisci la strada", "Leggi il percorso <a href=\"#da-zero\">Da zero a OSS o Infermiere</a>: professione, titolo, esperienza, concorsi.", "#da-zero"],
        ["Scegli la professione", "Confronta i due <a href=\"#percorsi\">percorsi OSS e Infermieri</a>: corso regionale di 1.000 ore oppure laurea triennale.", "#percorsi"],
        ["Assaggia le materie", "Leggi le <a href=\"#lezioni\">lezioni brevi</a> e prova la <a href=\"#domanda-del-giorno\">domanda del giorno</a> per capire se il lavoro ti piace.", "#lezioni"],
        ["Impara le parole del settore", "Usa il <a href=\"#cc-glossario\">glossario multilingue</a> e la checklist documenti negli <a href=\"#strumenti\">strumenti gratuiti</a>.", "#cc-glossario"],
        ["Poi guarda avanti", "Quando avrai il titolo, segui i <a href=\"#concorsi-aperti\">concorsi aperti</a> e le offerte nella sezione <a href=\"#lavoro\">Lavoro</a>.", "#lavoro"]
      ]
    },
    {
      id: "estero", icona: ICO.mondo, classe: "cc-chip-blu",
      titolo: "Ho un titolo estero",
      desc: "Sono infermiere o OSS formato fuori dall'Italia.",
      passi: [
        ["Parti dalla guida dedicata", "La sezione <a href=\"#estero\">Dall'estero all'Italia</a> spiega riconoscimento del titolo, italiano e iscrizione all'albo.", "#estero"],
        ["Chiarisci le parole chiave", "Bando, scadenza, albo, riconoscimento: traduci i termini nel <a href=\"#cc-glossario\">glossario multilingue</a> nella tua lingua.", "#cc-glossario"],
        ["Non farti truffare", "Nella sezione <a href=\"#lavoro\">Lavoro</a> trovi le regole anti-truffa: mai pagare per un posto, mai «infermiere» prima di riconoscimento e albo.", "#lavoro"],
        ["Allena l'italiano professionale", "Quiz e lezioni qui sul sito servono anche come italiano tecnico: <a href=\"#quiz\">allenamento</a> e <a href=\"#lezioni\">lezioni brevi</a>.", "#quiz"],
        ["Quando sei in regola, candidati", "Con titolo riconosciuto e albo (infermieri) segui i <a href=\"#concorsi-aperti\">concorsi aperti</a> e fai il <a href=\"#cc-piano\">piano di studio</a>.", "#concorsi-aperti"]
      ]
    },
    {
      id: "cambio", icona: ICO.lavoro, classe: "cc-chip-ambra",
      titolo: "Lavoro già, voglio cambiare",
      desc: "Sono in RSA o in un ente e valuto un altro contratto o concorso.",
      passi: [
        ["Confronta i contratti", "Guarda il <a href=\"#cc-contratti\">confronto Sanità / Funzioni Locali / RSA privata</a> e le <a href=\"#novita\">novità contrattuali</a> aggiornate.", "#cc-contratti"],
        ["Stima il netto", "Usa il <a href=\"#strumenti\">calcolatore indicativo</a> per capire quanto resta in tasca da un lordo diverso.", "#strumenti"],
        ["Cerca il posto migliore", "Concorsi e avvisi nella sezione <a href=\"#concorsi-aperti\">Concorsi aperti</a>, canali veri e CV che funziona in <a href=\"#lavoro\">Lavoro</a>.", "#lavoro"],
        ["Preparati senza mollare il lavoro", "Poche ore al giorno ma costanti: <a href=\"#cc-piano\">piano di studio</a> su misura e <a href=\"#cc-errori\">ripasso errori</a> nei ritagli di tempo.", "#cc-piano"],
        ["Verifica prima di firmare", "CCNL, livello, ore, turni e sede per iscritto: le regole sono nella sezione <a href=\"#lavoro\">Lavoro</a>.", "#lavoro"]
      ]
    }
  ];

  /* ---------- scheletro della sezione ---------- */
  function htmlSezione() {
    var chips = [
      ["#cc-piano", ICO.calendario, "cc-chip-teal", "Piano di studio"],
      ["#cc-analisi", ICO.grafico, "cc-chip-blu", "Punti deboli"],
      ["#cc-errori", ICO.ripasso, "cc-chip-corallo", "Ripasso errori"],
      ["#cc-contratti", ICO.contratto, "cc-chip-ambra", "Confronto contratti"],
      ["#cc-glossario", ICO.lingua, "cc-chip-teal", "Glossario multilingue"],
      ["#cc-percorso", ICO.bussola, "cc-chip-blu", "Da dove parto?"]
    ].map(function (c) {
      return '<li><a class="cc-chip ' + c[2] + '" href="' + c[0] + '">' + svgNudo(c[1]) + esc(c[3]) + "</a></li>";
    }).join("");

    return '' +
    '<h2 class="cc-h2">' + icona(ICO.strumenti, "") +
      '<span><span class="cc-t-teal">Strumenti</span> <span class="cc-t-blu">unici</span> ' +
      '<span class="cc-t-corallo">ConcorsoCare</span></span></h2>' +
    '<p class="cc-lead">Sei strumenti gratuiti che trovi solo qui: piano di studio su misura, analisi dei punti deboli, ' +
      "ripasso automatico degli errori, confronto tra contratti, glossario in 9 lingue e percorso guidato per iniziare.</p>" +
    '<div class="cc-privacy">' + icona(ICO.lucchetto, "cc-icon-teal") +
      "<p><strong>Nessuna registrazione, nessuna raccolta dati.</strong> Piano, progressi ed errori restano salvati " +
      "solo in questo browser, sul tuo dispositivo: se cambi telefono o cancelli i dati del browser, riparti da zero.</p></div>" +
    '<ul class="cc-chips" aria-label="Indice degli strumenti unici">' + chips + "</ul>" +
    '<div class="cc-grid">' +

    /* 1) Piano di studio */
    '<article class="cc-card" id="cc-piano" aria-labelledby="cc-piano-titolo">' +
      '<h3 class="cc-h3" id="cc-piano-titolo">' + icona(ICO.calendario, "cc-icon-teal") +
        '<span><span class="cc-t-teal">Piano di studio</span> <span class="cc-t-corallo">personalizzato</span></span></h3>' +
      "<p>Dimmi quando è l'esame e quante ore hai al giorno: costruisco un calendario settimana per settimana " +
        "sulle materie vere del tuo percorso, con le materie deboli (dai tuoi errori salvati) messe in evidenza. Poi lo stampi e lo attacchi al muro.</p>" +
      '<form class="cc-form" id="cc-piano-form">' +
        '<div class="cc-campo"><label class="cc-label" for="cc-piano-percorso">Percorso</label>' +
          '<select class="cc-select" id="cc-piano-percorso"><option value="OSS">OSS</option>' +
          '<option value="Infermieri">Infermieri</option></select></div>' +
        '<div class="cc-campo"><label class="cc-label" for="cc-piano-data">Data dell\'esame</label>' +
          '<input class="cc-input" type="date" id="cc-piano-data" required></div>' +
        '<div class="cc-campo"><label class="cc-label" for="cc-piano-ore">Ore di studio al giorno</label>' +
          '<input class="cc-input" type="number" id="cc-piano-ore" min="0.5" max="10" step="0.5" value="2" required></div>' +
        '<div class="cc-campo"><label class="cc-label" for="cc-piano-giorni">Giorni a settimana</label>' +
          '<select class="cc-select" id="cc-piano-giorni">' +
          '<option value="3">3 giorni</option><option value="4">4 giorni</option>' +
          '<option value="5">5 giorni</option><option value="6" selected>6 giorni</option>' +
          '<option value="7">7 giorni</option></select></div>' +
        '<button class="cc-btn" type="submit">Crea il mio piano</button>' +
      "</form>" +
      '<p class="cc-stato" id="cc-piano-stato" role="status" aria-live="polite"></p>' +
      '<div class="cc-piano-stampabile" id="cc-piano-output"></div>' +
    "</article>" +

    /* 2) Analisi punti deboli */
    '<article class="cc-card cc-card-blu" id="cc-analisi" aria-labelledby="cc-analisi-titolo">' +
      '<h3 class="cc-h3" id="cc-analisi-titolo">' + icona(ICO.grafico, "cc-icon-blu") +
        '<span><span class="cc-t-blu">Analisi dei</span> <span class="cc-t-corallo">punti deboli</span></span></h3>' +
      "<p>Leggo i progressi salvati su questo dispositivo e ti dico dove perdi punti, materia per materia, " +
        "con il consiglio pratico per recuperare. Il dettaglio per materia si costruisce dai quiz che fai da ora in poi su questo sito.</p>" +
      '<div id="cc-analisi-output" aria-live="polite"></div>' +
      '<div class="cc-azioni"><button class="cc-btn cc-btn-secondario" type="button" id="cc-analisi-aggiorna">Aggiorna analisi</button></div>' +
    "</article>" +

    /* 3) Ripasso errori */
    '<article class="cc-card cc-card-corallo" id="cc-errori" aria-labelledby="cc-errori-titolo">' +
      '<h3 class="cc-h3" id="cc-errori-titolo">' + icona(ICO.ripasso, "cc-icon-corallo") +
        '<span><span class="cc-t-corallo">Ripasso</span> <span class="cc-t-teal">degli errori</span></span></h3>' +
      "<p>Quando sbagli una domanda nei quiz, nella domanda del giorno o nelle domande da concorsi veri, la salvo qui in automatico " +
        "(solo su questo dispositivo) con risposta giusta e spiegazione. Rivedile finché non le sai: poi eliminale.</p>" +
      '<p class="cc-stato" id="cc-errori-stato" role="status" aria-live="polite"></p>' +
      '<div id="cc-errori-output"></div>' +
      '<details class="cc-dettagli"><summary>Aggiungi un errore a mano (da un libro, da un corso, da una prova vera)</summary>' +
        '<form class="cc-form" id="cc-errore-manuale-form">' +
          '<div class="cc-campo"><label class="cc-label" for="cc-manuale-percorso">Percorso</label>' +
            '<select class="cc-select" id="cc-manuale-percorso"><option value="OSS">OSS</option>' +
            '<option value="Infermieri">Infermieri</option></select></div>' +
          '<div class="cc-campo"><label class="cc-label" for="cc-manuale-materia">Materia</label>' +
            '<select class="cc-select" id="cc-manuale-materia"></select></div>' +
          '<div class="cc-campo cc-campo-largo"><label class="cc-label" for="cc-manuale-domanda">Domanda o argomento sbagliato</label>' +
            '<textarea class="cc-textarea" id="cc-manuale-domanda" required maxlength="600" ' +
            'placeholder="Es. Differenza tra disinfezione e sterilizzazione"></textarea></div>' +
          '<div class="cc-campo cc-campo-largo"><label class="cc-label" for="cc-manuale-nota">Risposta giusta / nota per ricordarla (facoltativo)</label>' +
            '<textarea class="cc-textarea" id="cc-manuale-nota" maxlength="600" ' +
            'placeholder="Es. La sterilizzazione elimina anche le spore"></textarea></div>' +
          '<button class="cc-btn cc-btn-secondario" type="submit">Salva nel ripasso</button>' +
        "</form></details>" +
    "</article>" +

    /* 4) Confronto contratti */
    '<article class="cc-card cc-card-ambra" id="cc-contratti" aria-labelledby="cc-contratti-titolo">' +
      '<h3 class="cc-h3" id="cc-contratti-titolo">' + icona(ICO.contratto, "cc-icon-ambra") +
        '<span><span class="cc-t-ambra">Confronto contratti:</span> <span class="cc-t-teal">Sanità</span>, ' +
        '<span class="cc-t-blu">Funzioni Locali</span>, <span class="cc-t-corallo">RSA privata</span></span></h3>' +
      "<p>Stesso lavoro, contratti diversi: aumenti, arretrati e indennità cambiano molto. Ecco il confronto onesto, " +
        "con le cifre già pubblicate sul sito e senza numeri inventati per il privato.</p>" +
      htmlContratti() +
    "</article>" +

    /* 5) Glossario multilingue */
    '<article class="cc-card" id="cc-glossario" aria-labelledby="cc-glossario-titolo">' +
      '<h3 class="cc-h3" id="cc-glossario-titolo">' + icona(ICO.lingua, "cc-icon-teal") +
        '<span><span class="cc-t-teal">Glossario</span> <span class="cc-t-blu">multilingue</span> ' +
        '<span class="cc-t-corallo">dei concorsi</span></span></h3>' +
      "<p>Le parole che trovi in ogni bando, tradotte in 9 lingue con il significato spiegato in italiano semplice. " +
        "Utile soprattutto se hai un titolo estero o stai imparando l'italiano professionale.</p>" +
      '<div class="cc-form">' +
        '<div class="cc-campo"><label class="cc-label" for="cc-glossario-lingua">Lingua della traduzione</label>' +
          '<select class="cc-select" id="cc-glossario-lingua"></select></div>' +
        '<div class="cc-campo cc-campo-largo"><label class="cc-label" for="cc-glossario-cerca">Cerca un termine</label>' +
          '<input class="cc-input" type="search" id="cc-glossario-cerca" placeholder="Es. bando, albo, scadenza…"></div>' +
      "</div>" +
      '<div id="cc-glossario-output"></div>' +
      '<p class="cc-small">Traduzioni orientative per capire: nei bandi e nei contratti ufficiali valgono sempre i termini italiani. ' +
        'Per il percorso completo con titolo estero leggi la sezione <a href="#estero">Dall\'estero all\'Italia</a>.</p>' +
    "</article>" +

    /* 6) Percorso guidato */
    '<article class="cc-card cc-card-viola" id="cc-percorso" aria-labelledby="cc-percorso-titolo">' +
      '<h3 class="cc-h3" id="cc-percorso-titolo">' + icona(ICO.bussola, "cc-icon-blu") +
        '<span><span class="cc-t-blu">Da dove parto?</span> <span class="cc-t-corallo">Percorso guidato</span></span></h3>' +
      "<p>Scegli la situazione più vicina alla tua: ti mostro i passi in ordine, con i link alle sezioni giuste del sito. " +
        "Niente giri a vuoto, niente promesse: solo la strada.</p>" +
      '<div class="cc-profili" id="cc-profili" role="group" aria-label="Scegli il tuo profilo"></div>' +
      '<div id="cc-percorso-output" aria-live="polite"></div>' +
    "</article>" +

    "</div>";
  }

  /* ============================================================
     Dati locali condivisi: errori, statistiche per materia,
     progressi (sola lettura, scritti da app.js).
     ============================================================ */
  var MAX_ERRORI = 200;
  function caricaErrori() {
    /* Una voce corrotta (null, stringa, numeri come testo HTML) non deve
       rompere il ripasso né finire stampata nella pagina. */
    return leggiArray("concorsocare-errori").filter(function (e) {
      return e && typeof e === "object" && typeof e.domanda === "string" && e.domanda.trim();
    }).slice(0, MAX_ERRORI).map(function (e) {
      return {
        id: testoSano(e.id, 60),
        percorso: (e.percorso === "OSS" || e.percorso === "Infermieri") ? e.percorso : testoSano(e.percorso, 40),
        materia: testoSano(e.materia, 120) || "Senza materia",
        domanda: testoSano(e.domanda, 600),
        sbagliata: testoSano(e.sbagliata, 600),
        corretta: testoSano(e.corretta, 600),
        spiegazione: testoSano(e.spiegazione, 1200),
        nota: testoSano(e.nota, 600),
        data: testoSano(e.data, 40),
        manuale: !!e.manuale,
        volte: Math.max(1, numeroSano(e.volte, 999))
      };
    });
  }
  function salvaErrori(e) { return salvaJSON("concorsocare-errori", e.slice(0, MAX_ERRORI)); }
  function caricaMaterieStats() {
    var grezze = leggiOggetto("concorsocare-materie"), pulite = {};
    ["OSS", "Infermieri"].forEach(function (percorso) {
      var perMateria = grezze[percorso];
      if (!perMateria || typeof perMateria !== "object" || Array.isArray(perMateria)) return;
      pulite[percorso] = {};
      Object.keys(perMateria).slice(0, 60).forEach(function (materia) {
        var v = perMateria[materia];
        if (!v || typeof v !== "object") return;
        var tot = numeroSano(v.tot, 100000);
        if (tot > 0) pulite[percorso][testoSano(materia, 120)] =
          { ok: Math.min(numeroSano(v.ok, 100000), tot), tot: tot };
      });
    });
    return pulite;
  }
  function caricaProgressi() {
    var grezzi = leggiOggetto("concorsocare-progressi"), puliti = {};
    ["OSS", "Infermieri"].forEach(function (percorso) {
      var v = grezzi[percorso];
      if (!v || typeof v !== "object" || Array.isArray(v)) return;
      var totale = numeroSano(v.totale, 1000000);
      if (totale > 0) puliti[percorso] =
        { corrette: Math.min(numeroSano(v.corrette, 1000000), totale), totale: totale };
    });
    return puliti;
  }
  function chiaveDomanda(testo) {
    return String(testo || "").toLowerCase().replace(/\s+/g, " ").trim().slice(0, 300);
  }
  function chiaveErrore(e) {
    return (e.percorso || "") + "|" + (e.materia || "") + "|" + chiaveDomanda(e.domanda);
  }
  /* Aggiunge (o aggiorna) un errore. Ritorna {nuovo, salvato}: salvato è
     false se localStorage è pieno o non disponibile, così chi chiama può
     dirlo invece di promettere un salvataggio mai avvenuto. */
  function registraErrore(errore) {
    if (!errore || !errore.domanda) return { nuovo: false, salvato: false };
    errore = {
      percorso: testoSano(errore.percorso, 40), materia: testoSano(errore.materia, 120) || "Senza materia",
      domanda: testoSano(errore.domanda, 600), sbagliata: testoSano(errore.sbagliata, 600),
      corretta: testoSano(errore.corretta, 600), spiegazione: testoSano(errore.spiegazione, 1200),
      nota: testoSano(errore.nota, 600), data: testoSano(errore.data, 40), manuale: !!errore.manuale
    };
    var errori = caricaErrori(), chiave = chiaveErrore(errore), nuovo = true;
    for (var i = 0; i < errori.length; i++) {
      if (chiaveErrore(errori[i]) === chiave) {
        errori[i].volte = Math.min(999, (errori[i].volte || 1) + 1);
        errori[i].data = errore.data || errori[i].data;
        if (errore.spiegazione) errori[i].spiegazione = errore.spiegazione;
        if (errore.corretta) errori[i].corretta = errore.corretta;
        if (errore.sbagliata) errori[i].sbagliata = errore.sbagliata;
        if (errore.nota) errori[i].nota = errore.nota;
        if (errore.manuale) errori[i].manuale = true;
        nuovo = false;
        break;
      }
    }
    if (nuovo) {
      errore.volte = 1;
      errore.id = "e" + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
      errori.unshift(errore);
    }
    return { nuovo: nuovo, salvato: salvaErrori(errori) };
  }
  function registraRisposta(percorso, materia, giusta) {
    if (!percorso || !materia) return;
    var stats = caricaMaterieStats();
    stats[percorso] = stats[percorso] || {};
    var m = stats[percorso][materia] = stats[percorso][materia] || { ok: 0, tot: 0 };
    m.tot++; if (giusta) m.ok++;
    salvaJSON("concorsocare-materie", stats);
  }
  /* Materie deboli di un percorso: percentuale bassa o molti errori salvati. */
  function materieDeboli(percorso) {
    var stats = (caricaMaterieStats()[percorso] || {}), deboli = {};
    Object.keys(stats).forEach(function (m) {
      var s = stats[m];
      if (s.tot >= 3 && s.ok / s.tot < 0.6) deboli[m] = true;
    });
    var conteggio = {};
    caricaErrori().forEach(function (e) {
      if (e.percorso === percorso && e.materia) conteggio[e.materia] = (conteggio[e.materia] || 0) + (e.volte || 1);
    });
    Object.keys(conteggio).forEach(function (m) { if (conteggio[m] >= 2) deboli[m] = true; });
    return deboli;
  }

  /* ============================================================
     1) PIANO DI STUDIO PERSONALIZZATO
     ============================================================ */
  function fmtData(d) {
    return d.toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" });
  }
  function aggiungiGiorni(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function oreTesto(h) {
    var intere = Math.floor(h), minuti = Math.round((h - intere) * 60);
    if (!intere) return minuti + " min";
    return intere + " h" + (minuti ? " " + minuti + " min" : "");
  }

  function generaPiano(percorso, dataEsame, oreGiorno, giorniSettimana) {
    var oggi = new Date(); oggi.setHours(0, 0, 0, 0);
    var giorni = Math.round((dataEsame - oggi) / 86400000);
    var materie = materieDi(percorso);
    var deboli = materieDeboli(percorso);
    /* Le materie deboli vanno studiate per prime e più spesso. */
    var ordinate = materie.slice().sort(function (a, b) {
      return (deboli[b] ? 1 : 0) - (deboli[a] ? 1 : 0);
    });
    var settimane = Math.max(1, Math.ceil(giorni / 7));
    var oreSettimana = oreGiorno * giorniSettimana;
    var domandeGiorno = Math.max(10, Math.round(oreGiorno * 15 / 10) * 10);
    var righe = [], i, inizio, fine, fase, focus, attivita;

    if (giorni <= 7) {
      /* Ultima settimana: piano giorno per giorno. */
      for (i = 0; i < giorni; i++) {
        inizio = aggiungiGiorni(oggi, i);
        var ultima = i >= giorni - 2;
        var materiaA = ordinate[i % ordinate.length], materiaB = ordinate[(i + 1) % ordinate.length];
        focus = ultima ? "Ripasso errori + schemi" :
          (materiaA === materiaB ? materiaA : materiaA + " + " + materiaB);
        attivita = ultima
          ? "Solo ripasso leggero: errori salvati, schemi, niente argomenti nuovi. La sera prima: documenti pronti e a letto presto."
          : "Quiz mirati sulle due materie (" + domandeGiorno + " domande), correggi subito e salva gli errori nel ripasso.";
        righe.push({ periodo: fmtData(inizio), fase: ultima ? "Finale" : "Consolidamento",
          focus: focus, attivita: attivita, ore: oreGiorno });
      }
    } else {
      for (i = 0; i < settimane; i++) {
        inizio = aggiungiGiorni(oggi, i * 7);
        fine = aggiungiGiorni(inizio, 6);
        if (fine > dataEsame) fine = aggiungiGiorni(dataEsame, -1);
        var quota = (i + 1) / settimane;
        var m1 = ordinate[(i * 2) % ordinate.length];
        var m2 = ordinate[(i * 2 + 1) % ordinate.length];
        if (quota <= 0.6) {
          fase = "Base";
          focus = m1 === m2 ? m1 : m1 + " + " + m2;
          attivita = "Studia le lezioni brevi delle materie focus, poi quiz mirati (" + domandeGiorno +
            " domande al giorno). Ogni errore finisce nel ripasso: rileggilo il giorno dopo.";
        } else if (quota <= 0.85) {
          fase = "Consolidamento";
          focus = (m1 === m2 ? m1 : m1 + " + " + m2) + " (quiz misti)";
          attivita = "Quiz misti su tutte le materie e domande da concorsi veri; 1 simulazione a tempo. " +
            "Dedica un giorno solo alle materie deboli dell'analisi.";
        } else {
          fase = "Finale";
          focus = "Simulazioni + ripasso errori";
          attivita = "2 simulazioni a tempo a settimana, correzione completa e ripasso degli errori salvati. " +
            "Ultimi 2 giorni: solo ripasso leggero e documenti pronti.";
        }
        if (deboli[m1] || deboli[m2]) focus += " ★";
        /* Ultima settimana parziale: non promettere una settimana intera di ore. */
        var giorniSettimanaReali = Math.min(7, giorni - i * 7);
        var oreRiga = giorniSettimanaReali >= 7 ? oreSettimana
          : Math.max(oreGiorno, Math.round(oreSettimana * giorniSettimanaReali / 7 * 2) / 2);
        righe.push({ periodo: fmtData(inizio) + " – " + fmtData(fine), fase: fase,
          focus: focus, attivita: attivita, ore: oreRiga });
      }
    }

    var nomiDeboli = Object.keys(deboli).filter(function (m) { return materie.indexOf(m) >= 0; });
    var html = '<h4 class="cc-h3">' + icona(ICO.calendario, "cc-icon-teal") +
      "<span>Il tuo piano " + esc(percorso) + " — esame il " + esc(fmtData(dataEsame)) + "</span></h4>" +
      '<div class="cc-piano-sintesi">' +
        '<div class="cc-piano-stat"><b>' + giorni + "</b><span>giorni all'esame</span></div>" +
        '<div class="cc-piano-stat"><b>' + settimane + "</b><span>settimane di studio</span></div>" +
        '<div class="cc-piano-stat"><b>' + esc(oreTesto(oreSettimana)) + "</b><span>a settimana (" +
          esc(oreTesto(oreGiorno)) + " × " + giorniSettimana + " giorni)</span></div>" +
        '<div class="cc-piano-stat"><b>' + materie.length + "</b><span>materie del percorso</span></div>" +
      "</div>" +
      "<p><strong>Come dividere ogni giornata:</strong> circa il 60% studio della materia (lezioni e schemi), " +
        "il 30% quiz con correzione immediata, il 10% ripasso degli errori salvati. " +
        "Un giorno a settimana resta libero o di recupero: il piano deve reggere fino all'esame, non bruciarti prima.</p>" +
      (nomiDeboli.length
        ? '<p><span class="cc-badge cc-badge-rosso">Materie deboli ★</span> Dai tuoi quiz ed errori salvati: <strong>' +
          esc(nomiDeboli.join(", ")) + "</strong>. Nel calendario sono marcate con ★ e studiate per prime.</p>"
        : '<p class="cc-small">Non ho ancora dati sulle tue materie deboli: fai qualche quiz e rigenera il piano, ' +
          "le materie dove sbagli di più verranno marcate con ★ e messe per prime.</p>") +
      '<div class="cc-tab-wrap"><table class="cc-tab">' +
      "<caption>Calendario di studio " + esc(percorso) + " fino al " + esc(fmtData(dataEsame)) + "</caption>" +
      "<thead><tr><th scope=\"col\">" + (giorni <= 7 ? "Giorno" : "Settimana") + "</th>" +
      '<th scope="col">Fase</th><th scope="col">Materie focus</th>' +
      '<th scope="col">Cosa fare</th><th scope="col">Ore</th></tr></thead><tbody>' +
      righe.map(function (r, idx) {
        var classeFase = r.fase === "Base" ? "cc-fase-base" : r.fase === "Finale" ? "cc-fase-finale" : "cc-fase-cons";
        return "<tr><td>" + (giorni <= 7 ? "" : "<strong>" + (idx + 1) + ".</strong> ") + esc(r.periodo) + "</td>" +
          '<td class="cc-fase ' + classeFase + '">' + esc(r.fase) + "</td>" +
          "<td><strong>" + esc(r.focus) + "</strong></td><td>" + esc(r.attivita) + "</td>" +
          '<td class="cc-num">' + esc(oreTesto(r.ore)) + "</td></tr>";
      }).join("") +
      "</tbody></table></div>" +
      '<p class="cc-small">Materie dal percorso ' + esc(percorso) + " di ConcorsoCare: " +
        materie.map(function (m) {
          var n = domandeDi(percorso, m);
          return esc(m) + (n ? " (" + n + " domande)" : "");
        }).join(" · ") +
        ". Controlla sempre le materie ufficiali nel bando del tuo concorso: possono essercene altre (legislazione, logica, inglese).</p>" +
      '<p class="cc-small">Piano generato il ' + esc(fmtData(oggi)) + " con ConcorsoCare — strumenti unici. " +
        "È un aiuto per organizzarti, non una promessa di superamento: conta la costanza.</p>";
    return html;
  }

  function initPiano() {
    var form = $("cc-piano-form"); if (!form) return;
    var selPercorso = $("cc-piano-percorso"), inpData = $("cc-piano-data"),
        inpOre = $("cc-piano-ore"), selGiorni = $("cc-piano-giorni"),
        stato = $("cc-piano-stato"), output = $("cc-piano-output");
    var oggi = new Date(); oggi.setHours(0, 0, 0, 0);
    function isoLocale(d) {
      function pad(n) { return (n < 10 ? "0" : "") + n; }
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    }
    inpData.min = isoLocale(aggiungiGiorni(oggi, 1));
    inpData.max = isoLocale(aggiungiGiorni(oggi, 366));

    function crea(salva) {
      var percorso = selPercorso.value;
      var ore = parseFloat(String(inpOre.value).replace(",", "."));
      var giorniSett = parseInt(selGiorni.value, 10) || 6;
      if (!inpData.value) { stato.textContent = "Scegli la data dell'esame per creare il piano."; inpData.focus(); return false; }
      var dataEsame = new Date(inpData.value + "T00:00:00");
      if (isNaN(dataEsame) || dataEsame <= oggi) {
        stato.textContent = "La data dell'esame deve essere nel futuro: controllala e riprova."; inpData.focus(); return false;
      }
      if ((dataEsame - oggi) / 86400000 > 366) {
        stato.textContent = "Data troppo lontana per un piano utile: il piano copre al massimo 12 mesi. Quando l'esame si avvicina, rigeneralo."; inpData.focus(); return false;
      }
      if (!ore || ore < 0.5 || ore > 10) {
        stato.textContent = "Indica le ore al giorno, da mezz'ora a 10: anche 1 ora costante vale molto."; inpOre.focus(); return false;
      }
      output.innerHTML = generaPiano(percorso, dataEsame, ore, giorniSett) +
        '<div class="cc-azioni"><button class="cc-btn" type="button" id="cc-piano-stampa">Stampa il piano</button>' +
        '<a class="cc-btn cc-btn-secondario" href="#quiz">Inizia dai quiz</a>' +
        '<a class="cc-btn cc-btn-secondario" href="#lezioni">Leggi le lezioni</a></div>';
      var salvato = true;
      if (salva) salvato = salvaJSON("concorsocare-piano",
        { percorso: percorso, data: inpData.value, ore: ore, giorni: giorniSett });
      stato.textContent = "Piano creato: " + Math.round((dataEsame - oggi) / 86400000) +
        " giorni all'esame. Puoi stamparlo o salvarlo in PDF dalla finestra di stampa." +
        (salvato ? "" : " Attenzione: non sono riuscito a salvare le scelte su questo dispositivo (memoria del browser piena o bloccata).");
      var btnStampa = $("cc-piano-stampa");
      if (btnStampa) btnStampa.addEventListener("click", function () {
        document.body.classList.add("cc-stampa-piano");
        var pulisci = function () {
          document.body.classList.remove("cc-stampa-piano");
          window.removeEventListener("afterprint", pulisci);
        };
        window.addEventListener("afterprint", pulisci);
        window.print();
        /* Niente timeout corto: in alcuni browser rimuoveva la classe prima
           che la stampa fosse resa, stampando l'intera pagina. */
      });
      return true;
    }

    form.addEventListener("submit", function (ev) { ev.preventDefault(); crea(true); });

    /* Ripristina l'ultimo piano salvato, se la data è ancora futura. */
    var salvato = leggiOggetto("concorsocare-piano");
    if (typeof salvato.data === "string" && /^\d{4}-\d{2}-\d{2}$/.test(salvato.data)) {
      selPercorso.value = salvato.percorso === "Infermieri" ? "Infermieri" : "OSS";
      inpData.value = salvato.data;
      var oreSalvate = parseFloat(salvato.ore);
      if (isFinite(oreSalvate) && oreSalvate >= 0.5 && oreSalvate <= 10) inpOre.value = oreSalvate;
      if ([3, 4, 5, 6, 7].indexOf(parseInt(salvato.giorni, 10)) >= 0) selGiorni.value = String(parseInt(salvato.giorni, 10));
      var dataSalvata = new Date(salvato.data + "T00:00:00");
      if (dataSalvata > oggi && (dataSalvata - oggi) / 86400000 <= 366) crea(false);
    }
  }

  /* ============================================================
     2) ANALISI DEI PUNTI DEBOLI
     app.js salva solo i totali per percorso in
     'concorsocare-progressi': {OSS:{corrette,totale}, ...}.
     Il dettaglio per materia lo costruiamo noi in
     'concorsocare-materie' intercettando i feedback dei quiz,
     più gli errori salvati in 'concorsocare-errori'.
     ============================================================ */
  function barraHTML(nome, ok, tot, extra) {
    var perc = tot ? Math.round(100 * ok / tot) : 0;
    var classe = perc < 60 ? "cc-barra-debole" : perc < 80 ? "cc-barra-media" : "cc-barra-forte";
    return '<div class="cc-barra-riga"><span class="cc-barra-nome">' + esc(nome) + "</span>" +
      '<span class="cc-barra" role="img" aria-label="' + esc(nome) + ": " + perc + '% di risposte corrette">' +
      '<i class="' + classe + '" style="width:' + perc + '%"></i></span>' +
      '<span class="cc-barra-val">' + ok + "/" + tot + " · " + perc + "%" + (extra || "") + "</span></div>";
  }

  function renderAnalisi() {
    var box = $("cc-analisi-output"); if (!box) return;
    var progressi = caricaProgressi(), stats = caricaMaterieStats(), errori = caricaErrori();
    var percorsi = ["OSS", "Infermieri"];
    var haProgressi = percorsi.some(function (p) { return progressi[p] && progressi[p].totale; });
    var haMaterie = percorsi.some(function (p) { return stats[p] && Object.keys(stats[p]).length; });

    if (!haProgressi && !haMaterie && !errori.length) {
      box.innerHTML = '<div class="cc-vuoto"><p><strong>Non ho ancora dati per analizzarti: è normale, si comincia da qui.</strong></p>' +
        "<p>Come iniziare, in 3 passi:</p><ol>" +
        '<li>Fai un <a href="#quiz">quiz di allenamento</a> da 10 domande nel tuo percorso.</li>' +
        "<li>Leggi la spiegazione di ogni risposta: gli errori vengono salvati in automatico nel ripasso qui sotto.</li>" +
        "<li>Torna qui: vedrai percentuale per percorso, materie deboli e il consiglio su cosa studiare prima.</li></ol>" +
        '<p class="cc-small">I progressi restano solo su questo dispositivo: nessun account, nessun invio di dati.</p>' +
        '<div class="cc-azioni"><a class="cc-btn" href="#quiz">Fai il primo quiz</a>' +
        '<a class="cc-btn cc-btn-secondario" href="#domanda-del-giorno">Oppure la domanda del giorno</a></div></div>';
      return;
    }

    var html = "", consigli = [];
    percorsi.forEach(function (percorso) {
      var p = progressi[percorso], s = stats[percorso] || {};
      var materieStats = Object.keys(s).filter(function (m) { return s[m].tot > 0; });
      var erroriPercorso = errori.filter(function (e) { return e.percorso === percorso; });
      if ((!p || !p.totale) && !materieStats.length && !erroriPercorso.length) return;

      html += "<h4 class=\"cc-h3\">" + icona(percorso === "OSS" ? ICO.cuore : ICO.libro,
        percorso === "OSS" ? "cc-icon-corallo" : "cc-icon-blu") +
        "<span>Percorso " + esc(percorso) + "</span></h4>";
      if (p && p.totale) {
        html += barraHTML("Totale quiz " + percorso, p.corrette || 0, p.totale);
        var percTot = Math.round(100 * (p.corrette || 0) / p.totale);
        if (p.totale < 20) consigli.push(percorso + ": hai solo " + p.totale + " risposte registrate. " +
          "Fai almeno 3 quiz completi prima di fidarti delle percentuali.");
        else if (percTot >= 80) consigli.push(percorso + ": sei all'" + percTot + "% totale. " +
          "È il momento delle simulazioni a tempo e delle domande da concorsi veri.");
        else if (percTot >= 60) consigli.push(percorso + ": sei al " + percTot + "% totale, buona base. " +
          "Recupera le materie sotto il 60% e poi passa alle simulazioni.");
        else consigli.push(percorso + ": sei al " + percTot + "% totale. Niente panico: studia una materia " +
          "alla volta con le lezioni brevi, poi quiz mirati su quella materia.");
      } else {
        html += '<p class="cc-small">Nessuna risposta registrata nei progressi per ' + esc(percorso) +
          ', ma ho già dati per materia qui sotto.</p>';
      }

      if (materieStats.length) {
        materieStats.sort(function (a, b) { return (s[a].ok / s[a].tot) - (s[b].ok / s[b].tot); });
        html += materieStats.map(function (m) {
          var nErrori = erroriPercorso.filter(function (e) { return e.materia === m; })
            .reduce(function (acc, e) { return acc + (e.volte || 1); }, 0);
          return barraHTML(m, s[m].ok, s[m].tot,
            nErrori ? ' <span class="cc-badge cc-badge-rosso">' + nErrori + " errori salvati</span>" : "");
        }).join("");
        var peggiore = materieStats[0], sp = s[peggiore];
        if (sp.tot >= 3 && sp.ok / sp.tot < 0.6) {
          consigli.push("Materia da recuperare per prima (" + percorso + "): <strong>" + esc(peggiore) + "</strong> (" +
            sp.ok + "/" + sp.tot + "). Leggi la lezione breve, poi fai un quiz mirato solo su questa materia " +
            'con il pulsante qui sotto e ripassa gli errori salvati.');
          html += '<div class="cc-azioni"><button class="cc-btn cc-btn-piccolo" type="button" ' +
            'data-cc-allena="' + esc(percorso) + '" data-cc-materia="' + esc(peggiore) + '">' +
            "Allenati su " + esc(peggiore) + "</button>" +
            '<a class="cc-btn cc-btn-secondario cc-btn-piccolo" href="#lezioni">Lezioni brevi</a>' +
            '<a class="cc-btn cc-btn-secondario cc-btn-piccolo" href="#cc-errori">Ripassa gli errori</a></div>';
        }
      } else if (erroriPercorso.length) {
        var perMateria = {};
        erroriPercorso.forEach(function (e) {
          perMateria[e.materia || "Senza materia"] = (perMateria[e.materia || "Senza materia"] || 0) + (e.volte || 1);
        });
        html += "<p>Dagli errori salvati, le materie dove sbagli di più:</p><ul class=\"cc-consigli\">" +
          Object.keys(perMateria).sort(function (a, b) { return perMateria[b] - perMateria[a]; })
            .map(function (m) { return "<li><strong>" + esc(m) + "</strong>: " + perMateria[m] + " errori</li>"; }).join("") +
          "</ul>";
      }
    });

    if (consigli.length) {
      html += "<h4>Consigli per te</h4><ul class=\"cc-consigli\">" +
        consigli.map(function (c) { return "<li>" + c + "</li>"; }).join("") + "</ul>";
    }
    html += '<p class="cc-small">Come leggere i dati: il totale per percorso viene dai quiz completati; ' +
      "il totale per percorso conta le risposte dei quiz e le simulazioni consegnate; " +
      "il dettaglio per materia si costruisce risposta dopo risposta (quiz, domanda del giorno, concorsi veri, simulazioni). " +
      "Con poche risposte le percentuali ballano: guarda l'andamento dopo almeno 30-50 domande.</p>";
    box.innerHTML = html;

    /* Pulsanti «Allenati su…»: preimpostano i selettori del quiz esistente. */
    Array.prototype.forEach.call(box.querySelectorAll("[data-cc-allena]"), function (btn) {
      btn.addEventListener("click", function () {
        var percorso = btn.getAttribute("data-cc-allena"), materia = btn.getAttribute("data-cc-materia");
        var selP = $("quiz-percorso"), selM = $("quiz-materia"), start = $("quiz-start");
        if (selP && selM) {
          selP.value = percorso;
          selP.dispatchEvent(new Event("change", { bubbles: true }));
          selM.value = materia;
          if (selM.value !== materia) {
            selM.value = "";
            window.alert("La materia «" + materia + "» non è più tra quelle del quiz: ho impostato tutte le materie.");
          }
        }
        var quiz = $("quiz");
        if (quiz) quiz.scrollIntoView({ behavior: "smooth" });
        if (start) setTimeout(function () { start.focus(); }, 600);
      });
    });
  }

  /* ============================================================
     3) RIPASSO ERRORI — elenco, flashcard, registro manuale.
     ============================================================ */
  var flashIndice = 0, flashMostraRisposta = false, filtroMateria = "";

  function renderErrori() {
    var box = $("cc-errori-output"); if (!box) return;
    var errori = caricaErrori();
    if (!errori.length) {
      box.innerHTML = '<div class="cc-vuoto"><p><strong>Nessun errore salvato: ottimo, o devi ancora iniziare.</strong></p>' +
        '<p>Quando sbagli una domanda in un <a href="#quiz">quiz</a>, nella <a href="#domanda-del-giorno">domanda del giorno</a> ' +
        'o nelle <a href="#concorsi-veri">domande da concorsi veri</a>, la trovi qui con risposta giusta e spiegazione. ' +
        "Puoi anche aggiungere a mano gli errori fatti su libri o in prove vere, con il modulo qui sotto.</p>" +
        '<div class="cc-azioni"><a class="cc-btn" href="#quiz">Fai un quiz</a></div></div>';
      return;
    }
    var materie = {};
    errori.forEach(function (e) { materie[e.materia || "Senza materia"] = 1; });
    /* Filtro rimasto su una materia senza più errori: azzerarlo, altrimenti
       l'elenco resta vuoto e il menu mostra "Tutte" senza poterlo riselezionare. */
    if (filtroMateria && !materie[filtroMateria]) { filtroMateria = ""; flashIndice = 0; flashMostraRisposta = false; }
    var visibili = errori.filter(function (e) {
      return !filtroMateria || (e.materia || "Senza materia") === filtroMateria;
    });
    if (flashIndice >= visibili.length) flashIndice = 0;

    var html = '<div class="cc-form">' +
      '<div class="cc-campo"><label class="cc-label" for="cc-errori-filtro">Filtra per materia</label>' +
      '<select class="cc-select" id="cc-errori-filtro"><option value="">Tutte le materie (' + errori.length + " errori)</option>" +
      Object.keys(materie).sort().map(function (m) {
        return '<option value="' + esc(m) + '"' + (m === filtroMateria ? " selected" : "") + ">" + esc(m) + "</option>";
      }).join("") + "</select></div>" +
      '<div class="cc-azioni"><button class="cc-btn cc-btn-pericolo cc-btn-piccolo" type="button" id="cc-errori-svuota">' +
      "Elimina tutti gli errori</button></div></div>";

    if (visibili.length) {
      var e = visibili[flashIndice];
      html += '<div class="cc-flash" aria-live="polite">' +
        '<div class="cc-errore-meta"><span class="cc-badge">' + esc(e.percorso || "") + "</span>" +
        '<span class="cc-badge cc-badge-blu">' + esc(e.materia || "Senza materia") + "</span>" +
        ((e.volte || 1) > 1 ? '<span class="cc-badge cc-badge-rosso">sbagliata ' + e.volte + " volte</span>" : "") +
        '<span class="cc-small">Scheda ' + (flashIndice + 1) + " di " + visibili.length + "</span></div>" +
        '<p class="cc-errore-domanda">' + esc(e.domanda) + "</p>" +
        (flashMostraRisposta
          ? (e.sbagliata ? '<p class="cc-sbagliata">La tua risposta: ' + esc(e.sbagliata) + "</p>" : "") +
            (e.corretta ? '<p class="cc-giusta">Risposta corretta: ' + esc(e.corretta) + "</p>" : "") +
            (e.spiegazione ? "<p>" + esc(e.spiegazione) + "</p>" : "") +
            (e.nota ? "<p><strong>La tua nota:</strong> " + esc(e.nota) + "</p>" : "") +
            '<div class="cc-azioni">' +
            '<button class="cc-btn cc-btn-piccolo" type="button" id="cc-flash-so">La so ora: eliminala</button>' +
            '<button class="cc-btn cc-btn-secondario cc-btn-piccolo" type="button" id="cc-flash-avanti">Ancora da ripassare: avanti</button></div>'
          : "<p>Pensaci un attimo, poi scopri la risposta.</p>" +
            '<div class="cc-azioni"><button class="cc-btn cc-btn-piccolo" type="button" id="cc-flash-mostra">' +
            "Mostra risposta corretta e spiegazione</button>" +
            '<button class="cc-btn cc-btn-secondario cc-btn-piccolo" type="button" id="cc-flash-avanti">Salta questa scheda</button></div>') +
        "</div>";
    }

    html += '<ul class="cc-errori-lista">' + visibili.map(function (e) {
      return '<li class="cc-errore"><div class="cc-errore-meta">' +
        '<span class="cc-badge">' + esc(e.percorso || "") + "</span>" +
        '<span class="cc-badge cc-badge-blu">' + esc(e.materia || "Senza materia") + "</span>" +
        ((e.volte || 1) > 1 ? '<span class="cc-badge cc-badge-rosso">' + e.volte + " volte</span>" : "") +
        (e.manuale ? '<span class="cc-badge cc-badge-ambra">aggiunta a mano</span>' : "") +
        (e.data ? '<span class="cc-small">' + esc(e.data) + "</span>" : "") + "</div>" +
        '<p class="cc-errore-domanda">' + esc(e.domanda) + "</p>" +
        (e.sbagliata ? '<p class="cc-sbagliata">La tua risposta: ' + esc(e.sbagliata) + "</p>" : "") +
        (e.corretta ? '<p class="cc-giusta">Risposta corretta: ' + esc(e.corretta) + "</p>" : "") +
        (e.spiegazione ? '<p class="cc-small">' + esc(e.spiegazione) + "</p>" : "") +
        (e.nota ? "<p><strong>Nota:</strong> " + esc(e.nota) + "</p>" : "") +
        '<div class="cc-azioni"><button class="cc-btn cc-btn-secondario cc-btn-piccolo" type="button" ' +
        'data-cc-elimina="' + esc(e.id || chiaveErrore(e)) + '">Elimina questa</button></div></li>';
    }).join("") + "</ul>";
    box.innerHTML = html;

    var filtro = $("cc-errori-filtro");
    if (filtro) filtro.addEventListener("change", function () {
      filtroMateria = filtro.value; flashIndice = 0; flashMostraRisposta = false; renderErrori();
    });
    var svuota = $("cc-errori-svuota");
    if (svuota) svuota.addEventListener("click", function () {
      if (!window.confirm("Eliminare tutti gli errori salvati su questo dispositivo?")) return;
      var okSvuota = salvaErrori([]);
      filtroMateria = ""; flashIndice = 0; flashMostraRisposta = false;
      renderErrori(); renderAnalisi();
      var st = $("cc-errori-stato");
      if (st) st.textContent = okSvuota ? "Tutti gli errori eliminati. Riparti dai quiz."
        : "Non sono riuscito a cancellare gli errori salvati (memoria del browser bloccata).";
    });
    var mostra = $("cc-flash-mostra");
    if (mostra) mostra.addEventListener("click", function () { flashMostraRisposta = true; renderErrori(); });
    var avanti = $("cc-flash-avanti");
    if (avanti) avanti.addEventListener("click", function () {
      flashIndice = visibili.length ? (flashIndice + 1) % visibili.length : 0;
      flashMostraRisposta = false; renderErrori();
    });
    var so = $("cc-flash-so");
    if (so) so.addEventListener("click", function () {
      var okElimina = eliminaErrore(visibili[flashIndice]);
      flashMostraRisposta = false; renderErrori(); renderAnalisi();
      var st = $("cc-errori-stato");
      if (st) st.textContent = okElimina ? "Bravo: errore eliminato dal ripasso. Continua così."
        : "Non sono riuscito a eliminare l'errore salvato (memoria del browser bloccata).";
    });
    Array.prototype.forEach.call(box.querySelectorAll("[data-cc-elimina]"), function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-cc-elimina");
        var target = caricaErrori().filter(function (x) {
          return (x.id || chiaveErrore(x)) === id;
        })[0];
        if (target) eliminaErrore(target);
        renderErrori(); renderAnalisi();
      });
    });
  }
  function eliminaErrore(target) {
    if (!target) return false;
    /* Elimina solo questa voce (per id, o per chiave completa), non ogni
       errore con lo stesso testo di domanda. */
    var restanti = caricaErrori().filter(function (x) {
      return target.id ? x.id !== target.id : chiaveErrore(x) !== chiaveErrore(target);
    });
    return salvaErrori(restanti);
  }

  function initErroriManuali() {
    var form = $("cc-errore-manuale-form"); if (!form) return;
    var selPercorso = $("cc-manuale-percorso"), selMateria = $("cc-manuale-materia");
    function riempiMaterie() {
      selMateria.innerHTML = materieDi(selPercorso.value).map(function (m) {
        return '<option value="' + esc(m) + '">' + esc(m) + "</option>";
      }).join("") + '<option value="Altro">Altro / legislazione / logica</option>';
    }
    selPercorso.addEventListener("change", riempiMaterie);
    riempiMaterie();
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var domanda = $("cc-manuale-domanda").value.trim();
      var nota = $("cc-manuale-nota").value.trim();
      if (!domanda) return;
      var esito = registraErrore({
        percorso: selPercorso.value, materia: selMateria.value, domanda: domanda,
        corretta: "", sbagliata: "", spiegazione: "", nota: nota, manuale: true,
        data: fmtData(new Date())
      });
      if (!esito.salvato) {
        var stErr = $("cc-errori-stato");
        if (stErr) stErr.textContent = "Non sono riuscito a salvare: memoria del browser piena o bloccata. Il testo resta nel modulo, non l'ho cancellato.";
        return;
      }
      $("cc-manuale-domanda").value = ""; $("cc-manuale-nota").value = "";
      filtroMateria = ""; flashIndice = 0; flashMostraRisposta = false;
      renderErrori(); renderAnalisi();
      var st = $("cc-errori-stato");
      if (st) st.textContent = esito.nuovo
        ? "Errore salvato nel ripasso: lo trovi nella scheda qui sopra."
        : "Errore già presente nel ripasso: ho aggiornato nota e conteggio.";
    });
  }

  /* ============================================================
     5) GLOSSARIO MULTILINGUE — rendering con lingua e ricerca.
     ============================================================ */
  function initGlossario() {
    var sel = $("cc-glossario-lingua"), cerca = $("cc-glossario-cerca"), box = $("cc-glossario-output");
    if (!sel || !box) return;
    sel.innerHTML = LINGUE.map(function (l) {
      return '<option value="' + l.cod + '"' + (l.cod === "en" ? " selected" : "") + ">" + esc(l.nome) + "</option>";
    }).join("");
    function normalizza(t) {
      return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }
    function render() {
      var cod = sel.value, q = normalizza(cerca.value);
      var nomeLingua = LINGUE.filter(function (l) { return l.cod === cod; })[0].nome;
      var rtl = (cod === "ar" || cod === "ur");
      var righe = GLOSSARIO.filter(function (t) {
        if (!q) return true;
        var trad = cod === "it" ? t[0] : (t[2][cod] || "");
        return normalizza(t[0] + " " + t[1] + " " + trad).indexOf(q) >= 0;
      });
      if (!righe.length) {
        box.innerHTML = '<div class="cc-vuoto"><p>Nessun termine trovato per «' + esc(cerca.value) +
          "». Prova con: bando, albo, scadenza, graduatoria.</p></div>";
        return;
      }
      box.innerHTML = '<div class="cc-tab-wrap"><table class="cc-tab cc-glossario">' +
        "<caption>" + righe.length + " termini chiave dei concorsi — traduzione in " + esc(nomeLingua) + "</caption>" +
        '<thead><tr><th scope="col">Termine italiano</th><th scope="col">' +
        (cod === "it" ? "Termine" : esc(nomeLingua)) +
        '</th><th scope="col">Cosa significa</th></tr></thead><tbody>' +
        righe.map(function (t) {
          var trad = cod === "it" ? t[0] : (t[2][cod] || "—");
          return '<tr><td class="cc-termine-it" lang="it">' + esc(t[0]) + "</td>" +
            '<td lang="' + cod + '"' + (rtl ? ' dir="rtl"' : "") + ">" + esc(trad) + "</td>" +
            "<td>" + esc(t[1]) + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    sel.addEventListener("change", render);
    cerca.addEventListener("input", render);
    render();
  }

  /* ============================================================
     6) PERCORSO GUIDATO — scelta profilo e passi con link.
     ============================================================ */
  function initPercorso() {
    var boxProfili = $("cc-profili"), box = $("cc-percorso-output");
    if (!boxProfili || !box) return;
    var scelto = null;
    try { scelto = localStorage.getItem("concorsocare-profilo-guida"); } catch (e) { scelto = null; }
    if (!PROFILI.some(function (p) { return p.id === scelto; })) scelto = PROFILI[0].id;

    function render() {
      boxProfili.innerHTML = PROFILI.map(function (p) {
        return '<button type="button" class="cc-profilo" data-cc-profilo="' + p.id + '" aria-pressed="' +
          (p.id === scelto) + '"><span class="cc-profilo-titolo ' + p.classe + '">' + svgNudo(p.icona) +
          esc(p.titolo) + '</span><span class="cc-profilo-desc">' + esc(p.desc) + "</span></button>";
      }).join("");
      Array.prototype.forEach.call(boxProfili.querySelectorAll("[data-cc-profilo]"), function (btn) {
        btn.addEventListener("click", function () {
          scelto = btn.getAttribute("data-cc-profilo");
          try { localStorage.setItem("concorsocare-profilo-guida", scelto); } catch (e) {}
          render();
        });
      });
      var profilo = PROFILI.filter(function (p) { return p.id === scelto; })[0];
      box.innerHTML = "<h4>La tua strada: " + esc(profilo.titolo.toLowerCase()) + "</h4>" +
        '<ol class="cc-passi">' + profilo.passi.map(function (passo) {
          return '<li class="cc-passo"><strong>' + esc(passo[0]) + "</strong><p>" + passo[1] + "</p></li>";
        }).join("") + "</ol>" +
        '<p class="cc-small">Un passo alla volta, in ordine: quando uno è fatto, passa al successivo. ' +
        "La scelta del profilo resta salvata solo su questo dispositivo.</p>";
    }
    render();
  }

  /* ============================================================
     INTERCETTAZIONE NON INVASIVA DEI FEEDBACK
     Osserviamo (MutationObserver) i feedback che app.js e
     app-extra.js già mostrano: .feedback.ok / .feedback.bad in
     #quiz-box, #domanda-giorno, #veri-box, e la correzione
     .review-item della simulazione. Non tocchiamo i loro
     pulsanti né il loro comportamento: leggiamo solo il testo
     già visibile a schermo per salvare errori e statistiche
     per materia in localStorage.
     Limiti onesti: se in futuro cambiano classi o struttura
     HTML dei quiz, l'intercettazione smette di registrare
     (resta il registro manuale) senza rompere nulla.
     ============================================================ */
  var toastTimer = null;
  function mostraToast() {
    var vecchio = document.querySelector(".cc-toast");
    if (vecchio) vecchio.remove();
    var toast = document.createElement("div");
    toast.className = "cc-toast";
    toast.setAttribute("role", "status");
    toast.innerHTML = "<span>Errore salvato nel ripasso, solo su questo dispositivo.</span>" +
      '<a href="#cc-errori">Rivedilo</a>' +
      '<button type="button" aria-label="Chiudi avviso">×</button>';
    toast.querySelector("button").addEventListener("click", function () { toast.remove(); });
    document.body.appendChild(toast);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (toast.parentNode) toast.remove(); }, 6000);
  }

  function contestoQuiz(feedback) {
    var box = feedback.closest ? feedback.closest(".quiz-box") : null;
    if (!box) return null;
    var h3 = box.querySelector("h3");
    var meta = box.querySelector(".meta");
    var metaTesto = meta ? meta.textContent.replace(/\s+/g, " ").trim() : "";
    var percorso = "", materia = "";
    if (box.id === "quiz-box") {
      var sel = $("quiz-percorso");
      percorso = sel ? sel.value : "";
      var parti = metaTesto.split("·");
      if (parti.length > 1) materia = parti[1].replace(/Domanda.*$/, "").trim();
      if (!percorso && parti.length) percorso = parti[0].trim();
    } else if (box.id === "domanda-giorno") {
      var p2 = metaTesto.split("·");
      percorso = (p2[0] || "").trim();
      materia = (p2[1] || "").replace(/\d{1,2}\s.*$/, "").trim();
    } else if (box.id === "veri-box") {
      materia = "Concorsi veri";
      var badge = box.querySelectorAll(".badge");
      Array.prototype.forEach.call(badge, function (b) {
        var t = b.textContent.trim();
        if (t === "OSS" || t === "Infermieri") percorso = t;
      });
    } else {
      return null;
    }
    if (percorso !== "OSS" && percorso !== "Infermieri") percorso = "OSS";
    var sbagliata = box.querySelector(".opt.wrong");
    var corretta = box.querySelector(".opt.correct");
    return {
      percorso: percorso,
      materia: materia || "Senza materia",
      domanda: h3 ? h3.textContent.trim() : "",
      sbagliata: sbagliata ? sbagliata.textContent.trim() : "",
      corretta: corretta ? corretta.textContent.trim() : "",
      spiegazione: feedback.textContent.replace(/\s+/g, " ").trim()
        .replace(/^(Risposta corretta\.|Risposta sbagliata\.|Esatto!|Non è questa\.|Corretta\.|Sbagliata\.)\s*/, "")
    };
  }

  function gestisciFeedback(feedback) {
    if (!feedback || feedback.dataset.ccVisto) return;
    var giusta = feedback.classList.contains("ok");
    var sbagliata = feedback.classList.contains("bad");
    if (!giusta && !sbagliata) return; /* es. «risposta da verificare»: niente punteggio */
    feedback.dataset.ccVisto = "1";
    var ctx = contestoQuiz(feedback);
    if (!ctx || !ctx.domanda) return;
    registraRisposta(ctx.percorso, ctx.materia, giusta);
    if (sbagliata) {
      ctx.data = fmtData(new Date());
      if (registraErrore(ctx).salvato) mostraToast();
    }
    renderAnalisi();
    renderErrori();
  }

  function gestisciReviewItem(item) {
    if (!item || item.dataset.ccVisto) return;
    item.dataset.ccVisto = "1";
    try {
      var testo = item.textContent;
      var giusta = testo.indexOf("✅") >= 0, sbagliata = testo.indexOf("❌") >= 0;
      if (!giusta && !sbagliata) return;
      var badge = item.querySelector(".badge");
      var materia = badge ? badge.textContent.trim() : "Senza materia";
      var sel = $("sim-percorso");
      var percorso = sel ? sel.value : "OSS";
      var strong = item.querySelector("strong");
      var domanda = strong ? strong.textContent.replace(/^\d+\.\s*/, "").trim() : "";
      registraRisposta(percorso, materia, giusta);
      if (sbagliata && domanda) {
        var paragrafi = item.querySelectorAll("p");
        var dettaglio = paragrafi.length > 1 ? paragrafi[1].textContent.replace(/\s+/g, " ").trim() : "";
        var mCorretta = dettaglio.match(/Risposta corretta:\s*(.+)$/);
        var mTua = dettaglio.match(/La tua risposta:\s*(.+?)\s*(?:✅|❌)/);
        registraErrore({
          percorso: percorso, materia: materia, domanda: domanda,
          sbagliata: mTua ? mTua[1].trim() : "",
          corretta: mCorretta ? mCorretta[1].trim() : "",
          spiegazione: paragrafi.length > 2 ? paragrafi[2].textContent.trim() : "",
          data: fmtData(new Date())
        });
      }
    } catch (e) { /* correzione simulazione cambiata: si salta senza rompere */ }
  }

  function avviaIntercettazione() {
    if (!window.MutationObserver || !document.body) return;
    var observer = new MutationObserver(function (mutazioni) {
      var nuoviErrori = false;
      mutazioni.forEach(function (m) {
        /* I nostri render (analisi, errori, glossario, piano) non contengono
           feedback da intercettare: saltarli evita lavoro e possibili loop. */
        if (m.target && m.target.closest && m.target.closest("#strumenti-unici")) return;
        Array.prototype.forEach.call(m.addedNodes, function (nodo) {
          if (nodo.nodeType !== 1) return;
          var feedbacks = [];
          if (nodo.classList && nodo.classList.contains("feedback")) feedbacks.push(nodo);
          if (nodo.querySelectorAll) {
            Array.prototype.forEach.call(nodo.querySelectorAll(".feedback"), function (f) { feedbacks.push(f); });
            Array.prototype.forEach.call(nodo.querySelectorAll(".review-item"), function (r) {
              var prima = caricaErrori().length;
              gestisciReviewItem(r);
              if (caricaErrori().length !== prima) nuoviErrori = true;
            });
          }
          feedbacks.forEach(gestisciFeedback);
        });
      });
      if (nuoviErrori) { renderAnalisi(); renderErrori(); mostraToast(); }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  /* ============================================================
     AVVIO: iniezione della sezione in <main> prima di
     #strumenti (o in fondo a <main> se #strumenti manca).
     ============================================================ */
  function avvia() {
    if ($("strumenti-unici")) return;
    var main = document.querySelector("main");
    if (!main) return;
    var sezione = document.createElement("section");
    sezione.id = "strumenti-unici";
    sezione.className = "cc-sezione";
    sezione.setAttribute("aria-label", "Strumenti unici ConcorsoCare");
    sezione.innerHTML = htmlSezione();
    var strumenti = $("strumenti");
    if (strumenti && strumenti.parentNode === main) main.insertBefore(sezione, strumenti);
    else main.appendChild(sezione);

    [initPiano, renderAnalisi, renderErrori, initErroriManuali,
     initGlossario, initPercorso, avviaIntercettazione].forEach(function (fn) {
      try { fn(); } catch (e) { /* uno strumento guasto non blocca gli altri */ }
    });

    var btnAggiorna = $("cc-analisi-aggiorna");
    if (btnAggiorna) btnAggiorna.addEventListener("click", function () {
      renderAnalisi(); renderErrori();
    });
    /* Se i progressi cambiano in un'altra scheda, aggiorna. */
    window.addEventListener("storage", function (ev) {
      if (ev.key && ev.key.indexOf("concorsocare-") === 0) { renderAnalisi(); renderErrori(); }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", avvia);
  } else {
    avvia();
  }
})();
