/* ConcorsoCare — CV su misura per OSS e infermieri.
   100% locale: nessun dato viene inviato a un server, nessun pagamento,
   nessun account. La bozza (se salvata) resta solo in localStorage
   su questo dispositivo, con chiave "concorsocare-cv-draft".
   Uso: <div id="cc-cv"></div><script src="cv.js"></script>
        <script>ConcorsoCareCV.init(document.getElementById('cc-cv'));</script>
   Le funzioni pure sono esportate anche per i test in Node (module.exports). */
(function (global) {
'use strict';

var CHIAVE_BOZZA = 'concorsocare-cv-draft';

/* ---------- Configurazione obiettivi ---------- */
/* L'ordine delle sezioni e le competenze in evidenza cambiano con
   l'obiettivo: in ospedale contano prima esperienza e competenze cliniche,
   a domicilio disponibilità, patente e relazione con la famiglia, ecc. */
var OBIETTIVI = {
  ospedale: {
    label: 'Ospedale / struttura sanitaria',
    titoloCv: 'Candidatura per struttura ospedaliera',
    sezioni: ['profilo', 'esperienze', 'competenze', 'corsi', 'lingue', 'disponibilita'],
    competenzeEvidenza: ['parametri-vitali', 'controllo-infezioni', 'cartella', 'urgenze', 'equipe', 'medicazioni', 'terapia'],
    consiglio: 'In ospedale metti in primo piano reparto, tipo di pazienti, turni e procedure che sai fare davvero, nei limiti della tua qualifica.'
  },
  rsa: {
    label: 'RSA / casa di riposo',
    titoloCv: 'Candidatura per RSA / struttura residenziale',
    sezioni: ['profilo', 'esperienze', 'competenze', 'disponibilita', 'corsi', 'lingue'],
    competenzeEvidenza: ['demenza', 'igiene-mobilizzazione', 'prevenzione-cadute', 'alimentazione', 'fine-vita', 'famiglie', 'ausili'],
    consiglio: 'In RSA contano continuità, demenza, prevenzione delle cadute, igiene e mobilizzazione, e il rapporto con ospiti e famiglie.'
  },
  cooperativa: {
    label: 'Cooperativa / agenzia',
    titoloCv: 'Candidatura per cooperativa / agenzia',
    sezioni: ['disponibilita', 'esperienze', 'competenze', 'profilo', 'corsi', 'lingue'],
    competenzeEvidenza: ['equipe', 'igiene-mobilizzazione', 'ausili', 'cartella', 'famiglie', 'domicilio'],
    consiglio: 'Una cooperativa deve capire subito dove puoi andare, con quali turni e in quali contesti hai già lavorato: disponibilità e flessibilità in alto.'
  },
  domicilio: {
    label: 'Assistenza a domicilio (famiglie)',
    titoloCv: 'Assistenza a domicilio',
    sezioni: ['profilo', 'disponibilita', 'competenze', 'esperienze', 'corsi', 'lingue'],
    competenzeEvidenza: ['domicilio', 'famiglie', 'igiene-mobilizzazione', 'alimentazione', 'demenza', 'prevenzione-cadute', 'ausili'],
    consiglio: 'A domicilio la famiglia cerca fiducia, orari chiari, patente/auto se servono spostamenti, e cosa sai fare in casa senza promettere atti fuori dalla tua qualifica.'
  }
};

var COMPETENZE = [
  { id: 'igiene-mobilizzazione', label: 'Igiene, vestizione e mobilizzazione' },
  { id: 'parametri-vitali', label: 'Rilevazione parametri vitali' },
  { id: 'medicazioni', label: 'Medicazioni semplici (nei limiti della qualifica)' },
  { id: 'terapia', label: 'Somministrazione / supporto alla terapia (nei limiti della qualifica)' },
  { id: 'prevenzione-cadute', label: 'Prevenzione cadute e sicurezza' },
  { id: 'demenza', label: 'Assistenza a persone con demenza / Alzheimer' },
  { id: 'fine-vita', label: 'Accompagnamento nel fine vita' },
  { id: 'cartella', label: 'Cartella clinica / documentazione assistenziale' },
  { id: 'equipe', label: 'Lavoro in équipe e consegne' },
  { id: 'urgenze', label: 'Gestione urgenze / primo soccorso' },
  { id: 'ausili', label: 'Ausili per sollevamento e trasferimenti' },
  { id: 'alimentazione', label: 'Assistenza ai pasti e idratazione' },
  { id: 'famiglie', label: 'Comunicazione con famiglie e caregiver' },
  { id: 'controllo-infezioni', label: 'Controllo infezioni, DPI e igiene delle mani' },
  { id: 'domicilio', label: 'Assistenza domiciliare e organizzazione in casa' },
  { id: 'riabilitazione', label: 'Supporto a riabilitazione e recupero funzionale' }
];

var DISPONIBILITA = [
  { id: 'turni', label: 'Turni (mattina / pomeriggio)' },
  { id: 'notti', label: 'Turni di notte' },
  { id: 'festivi', label: 'Festivi e fine settimana' },
  { id: 'patente', label: 'Patente di guida' },
  { id: 'auto', label: 'Auto propria' }
];

var ETICHETTE_SEZIONI = {
  profilo: 'Profilo',
  esperienze: 'Esperienze',
  competenze: 'Competenze',
  corsi: 'Corsi e certificazioni',
  lingue: 'Lingue',
  disponibilita: 'Disponibilità'
};

/* Frasi generiche che, senza prove concrete, non dicono nulla a chi assume. */
var FRASI_DEBOLI = [
  'sono una persona seria', 'persona seria e', 'sono una persona dinamica',
  'persona dinamica', 'sono molto motivato', 'sono molto motivata',
  'persona motivata', 'ottime capacita relazionali', 'ottime capacità relazionali',
  'eccellenti doti', 'grande spirito di squadra', 'team player',
  'orientato ai risultati', 'orientata ai risultati', 'persona affidabile e precisa',
  'massima serieta', 'massima serietà', 'forte motivazione', 'buona volonta',
  'buona volontà', 'imparo in fretta', 'lavoro bene sotto pressione'
];

/* Dati che in un CV non servono e non vanno diffusi. */
var PATTERN_SENSIBILI = [
  { re: /\b[A-Z]{6}\d{2}[A-EHLMPRST]\d{2}[A-Z]\d{3}[A-Z]\b/i, cosa: 'un codice fiscale' },
  { re: /codice\s+fiscale/i, cosa: 'il codice fiscale' },
  { re: /carta\s+d['’]identit/i, cosa: 'il numero di carta d’identità' },
  { re: /\bIBAN\b/i, cosa: 'un IBAN' },
  { re: /tessera\s+sanitaria/i, cosa: 'la tessera sanitaria' },
  { re: /\bdiagnosi\b/i, cosa: 'una diagnosi' },
  { re: /paziente\s+si\s+chiama|ospite\s+si\s+chiama|assistito\s+si\s+chiama/i, cosa: 'il nome di un paziente/assistito' },
  { re: /\bHIV\b|\btumore\b|\bmalattia\s+di\b/i, cosa: 'dettagli di salute' }
];

/* ---------- Utilità pure ---------- */
function testo(v) { return v == null ? '' : String(v).trim(); }
function righe(v) {
  if (Array.isArray(v)) return v.map(testo).filter(Boolean);
  return testo(v).split(/\r?\n/).map(function (s) { return s.replace(/^[-•*]\s*/, '').trim(); }).filter(Boolean);
}
function lista(v) {
  if (Array.isArray(v)) return v.map(testo).filter(Boolean);
  return testo(v).split(/[,;\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
}
function escapeHtml(s) {
  return testo(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function normalizzaDati(input) {
  input = input || {};
  var disp = input.disponibilita || {};
  var dispArr = Array.isArray(disp) ? disp : DISPONIBILITA.filter(function (d) { return !!disp[d.id]; }).map(function (d) { return d.id; });
  var anni = parseFloat(String(input.anniEsperienza == null ? '' : input.anniEsperienza).replace(',', '.'));
  return {
    obiettivo: OBIETTIVI[input.obiettivo] ? input.obiettivo : '',
    nome: testo(input.nome),
    citta: testo(input.citta),
    email: testo(input.email),
    telefono: testo(input.telefono),
    titolo: testo(input.titolo),
    anniEsperienza: isFinite(anni) && anni >= 0 ? anni : null,
    esperienze: righe(input.esperienze),
    competenze: lista(input.competenze),
    competenzeLibere: lista(input.competenzeLibere),
    corsi: righe(input.corsi),
    lingue: lista(input.lingue),
    disponibilita: dispArr.filter(function (id) {
      return DISPONIBILITA.some(function (d) { return d.id === id; });
    }),
    profilo: testo(input.profilo)
  };
}
function validaEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(testo(email));
}
function validaTelefono(tel) {
  var pulito = testo(tel).replace(/[\s.\-()]/g, '');
  return /^\+?\d{8,15}$/.test(pulito);
}
function haProve(t) {
  /* Una prova concreta: numeri, durate, quantità, contesti nominati. */
  return /\d/.test(t) || /\b(anni|mesi|reparto|RSA|ospedale|domicilio|turni|notti|pazienti|ospiti)\b/i.test(t);
}
function rilevaFrasiDeboli(t) {
  var basso = testo(t).toLowerCase();
  if (!basso || haProve(basso)) return [];
  return FRASI_DEBOLI.filter(function (f) { return basso.indexOf(f) !== -1; });
}
function rilevaDatiSensibili(t) {
  var s = testo(t);
  if (!s) return [];
  var trovati = [];
  PATTERN_SENSIBILI.forEach(function (p) {
    if (p.re.test(s) && trovati.indexOf(p.cosa) === -1) trovati.push(p.cosa);
  });
  return trovati;
}
function etichettaCompetenza(id) {
  for (var i = 0; i < COMPETENZE.length; i++) if (COMPETENZE[i].id === id) return COMPETENZE[i].label;
  return id; /* competenza libera scritta a mano */
}
function ordinaCompetenze(competenze, obiettivo) {
  var evidenza = (OBIETTIVI[obiettivo] || {}).competenzeEvidenza || [];
  return (competenze || []).slice().sort(function (a, b) {
    var ia = evidenza.indexOf(a), ib = evidenza.indexOf(b);
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
}
function tutteLeCompetenze(d) {
  var viste = {}, out = [];
  ordinaCompetenze(d.competenze, d.obiettivo).concat(d.competenzeLibere).forEach(function (c) {
    var k = c.toLowerCase();
    if (!viste[k]) { viste[k] = 1; out.push(c); }
  });
  return out;
}

/* ---------- Controllo errori ---------- */
function controlla(input) {
  var d = normalizzaDati(input);
  var errori = [], avvisi = [], mancanti = [];
  function manca(campo, messaggio) { mancanti.push({ campo: campo, messaggio: messaggio }); }
  function errore(campo, messaggio) { errori.push({ campo: campo, messaggio: messaggio }); }
  function avviso(campo, messaggio) { avvisi.push({ campo: campo, messaggio: messaggio }); }

  if (!d.obiettivo) manca('obiettivo', 'Scegli l’obiettivo (ospedale, RSA, cooperativa o domicilio): il CV si adatta a quello.');
  if (!d.titolo) manca('titolo', 'Indica titolo o qualifica (es. OSS, infermiere/a, OSS con qualifica regionale).');
  if (!d.citta) manca('citta', 'Indica la città o la zona dove cerchi lavoro.');
  if (!d.esperienze.length) manca('esperienze', 'Aggiungi almeno un’esperienza: dove, in che ruolo, per quanto tempo.');
  if (!tutteLeCompetenze(d).length) manca('competenze', 'Seleziona o scrivi almeno qualche competenza concreta.');
  if (!d.profilo) manca('profilo', 'Scrivi un profilo breve: chi sei professionalmente, in 2–4 righe con fatti, non aggettivi.');
  if (!d.disponibilita.length) avviso('disponibilita', 'Nessuna disponibilità indicata: turni, notti, festivi, patente e auto aiutano chi assume a capire se puoi coprire il servizio.');
  if (d.anniEsperienza == null) avviso('anniEsperienza', 'Anni di esperienza non indicati: anche “prima esperienza / tirocinio” è un’informazione utile, se è vera.');
  if (!d.email && !d.telefono) avviso('contatti', 'Nessun contatto inserito: senza email o telefono chi legge il CV non può richiamarti. Il nome invece è facoltativo in questa bozza.');
  if (d.email && !validaEmail(d.email)) errore('email', 'L’email non sembra valida: controlla che ci siano @ e un dominio (es. nome@esempio.it).');
  if (d.telefono && !validaTelefono(d.telefono)) errore('telefono', 'Il telefono non sembra valido: usa solo cifre, spazi ed eventuale +39 iniziale.');
  if (d.esperienze.length === 1 && d.esperienze[0].length < 30) {
    avviso('esperienze', 'L’unica esperienza è molto breve: aggiungi struttura/contesto, mansioni e periodo.');
  }
  if (d.profilo && d.profilo.length < 60) {
    avviso('profilo', 'Profilo molto corto: aggiungi contesto, anni o tipo di assistiti, e cosa cerchi.');
  }
  ['profilo', 'esperienze', 'corsi', 'competenzeLibere'].forEach(function (campo) {
    var valore = Array.isArray(d[campo]) ? d[campo].join('\n') : d[campo];
    rilevaFrasiDeboli(valore).forEach(function (frase) {
      avviso(campo, 'Frase debole «' + frase + '» senza prove: sostituiscila con un fatto (dove, quanto, con chi, con che risultato).');
    });
  });
  var tuttoIlTesto = [d.nome, d.citta, d.titolo, d.profilo, d.esperienze.join('\n'),
    d.corsi.join('\n'), d.competenzeLibere.join(', '), d.lingue.join(', ')].join('\n');
  rilevaDatiSensibili(tuttoIlTesto).forEach(function (cosa) {
    avviso('privacy', 'Attenzione privacy: sembra esserci ' + cosa + '. In un CV non serve e non va diffuso: toglilo. Mai dati di salute o nomi di pazienti/assistiti.');
  });
  return { errori: errori, avvisi: avvisi, mancanti: mancanti, dati: d };
}

/* ---------- Punteggio di completezza (criteri trasparenti, max 100) ---------- */
function punteggio(input) {
  var d = normalizzaDati(input);
  var criteri = [];
  function criterio(id, label, punti, max, dettaglio) {
    criteri.push({ id: id, label: label, punti: Math.max(0, Math.min(max, punti)), max: max, dettaglio: dettaglio });
  }
  criterio('obiettivo', 'Obiettivo scelto', d.obiettivo ? 10 : 0, 10,
    d.obiettivo ? OBIETTIVI[d.obiettivo].label : 'Scegli ospedale, RSA, cooperativa o domicilio.');
  criterio('titolo', 'Titolo / qualifica', d.titolo ? 10 : 0, 10,
    d.titolo || 'Es. OSS, infermiere/a, qualifica e anno se utili.');
  criterio('citta', 'Città / zona', d.citta ? 5 : 0, 5, d.citta || 'Dove cerchi lavoro.');
  var puntiContatto = (d.email && validaEmail(d.email) ? 5 : 0) + (d.telefono && validaTelefono(d.telefono) ? 5 : 0);
  criterio('contatti', 'Contatti validi (email 5 + telefono 5)', puntiContatto, 10,
    puntiContatto === 10 ? 'Email e telefono presenti e validi.' : 'Aggiungi email e/o telefono validi per essere richiamato/a.');
  criterio('anni', 'Anni di esperienza', d.anniEsperienza != null ? 5 : 0, 5,
    d.anniEsperienza != null ? d.anniEsperienza + ' anni indicati.' : 'Indica gli anni, anche 0 se è la prima esperienza.');
  var puntiEsp = 0;
  if (d.esperienze.length >= 1) puntiEsp = 10;
  if (d.esperienze.length >= 2) puntiEsp = 15;
  if (d.esperienze.length >= 3 || (d.esperienze.length >= 2 && d.esperienze.some(haProve))) puntiEsp = 20;
  criterio('esperienze', 'Esperienze (1 riga 10, 2 righe 15, 3 righe o dettagli concreti 20)', puntiEsp, 20,
    d.esperienze.length + ' esperienze elencate.');
  var nComp = tutteLeCompetenze(d).length;
  criterio('competenze', 'Competenze (fino a 6 o più per il massimo)', Math.min(15, nComp * 3), 15,
    nComp + ' competenze: quelle in evidenza per l’obiettivo vengono messe per prime.');
  criterio('corsi', 'Corsi / certificazioni', d.corsi.length ? 5 : 0, 5,
    d.corsi.length ? d.corsi.length + ' voci.' : 'Es. BLSD, sicurezza, ECM, aggiornamenti: solo se veri e, se possibile, con anno.');
  criterio('lingue', 'Lingue', d.lingue.length ? 5 : 0, 5,
    d.lingue.length ? d.lingue.join(', ') : 'Indica le lingue e il livello reale.');
  criterio('disponibilita', 'Disponibilità (turni/notti/festivi/patente/auto)', Math.min(5, d.disponibilita.length * 2), 5,
    d.disponibilita.length ? d.disponibilita.length + ' disponibilità indicate.' : 'Segna turni, notti, festivi, patente, auto.');
  var puntiProfilo = 0;
  if (d.profilo.length >= 60) puntiProfilo = 5;
  if (d.profilo.length >= 140) puntiProfilo = 8;
  if (d.profilo.length >= 220) puntiProfilo = 10;
  if (puntiProfilo > 0 && rilevaFrasiDeboli(d.profilo).length) puntiProfilo = Math.max(0, puntiProfilo - 3);
  criterio('profilo', 'Profilo breve con fatti (frasi deboli senza prove: −3)', puntiProfilo, 10,
    d.profilo ? d.profilo.length + ' caratteri.' : '2–4 righe con contesto e fatti.');
  var totale = criteri.reduce(function (s, c) { return s + c.punti; }, 0);
  return { totale: totale, max: 100, criteri: criteri };
}

/* ---------- Costruzione CV (testo e HTML) ---------- */
function righeSezione(d, sezione) {
  switch (sezione) {
    case 'profilo': return d.profilo ? [d.profilo] : [];
    case 'esperienze': return d.esperienze.slice();
    case 'competenze': return tutteLeCompetenze(d).map(etichettaCompetenza);
    case 'corsi': return d.corsi.slice();
    case 'lingue': return d.lingue.slice();
    case 'disponibilita':
      return DISPONIBILITA.filter(function (x) { return d.disponibilita.indexOf(x.id) !== -1; })
        .map(function (x) { return x.label; });
    default: return [];
  }
}
function intestazione(d) {
  var righeInt = [];
  righeInt.push(d.nome || 'Curriculum vitae');
  var sotto = [];
  if (d.titolo) sotto.push(d.titolo);
  if (d.obiettivo) sotto.push(OBIETTIVI[d.obiettivo].titoloCv);
  if (sotto.length) righeInt.push(sotto.join(' — '));
  var contatti = [];
  if (d.citta) contatti.push(d.citta);
  if (d.telefono) contatti.push(d.telefono);
  if (d.email) contatti.push(d.email);
  if (d.anniEsperienza != null) contatti.push('Esperienza: ' + d.anniEsperienza + (d.anniEsperienza === 1 ? ' anno' : ' anni'));
  if (contatti.length) righeInt.push(contatti.join(' · '));
  return righeInt;
}
function costruisciTestoCV(input) {
  var d = normalizzaDati(input);
  var ordine = d.obiettivo ? OBIETTIVI[d.obiettivo].sezioni
    : ['profilo', 'esperienze', 'competenze', 'corsi', 'lingue', 'disponibilita'];
  var out = intestazione(d).slice();
  ordine.forEach(function (sezione) {
    var righeSez = righeSezione(d, sezione);
    if (!righeSez.length) return;
    out.push('', ETICHETTE_SEZIONI[sezione].toUpperCase());
    if (sezione === 'profilo') out.push(righeSez[0]);
    else righeSez.forEach(function (r) { out.push('- ' + r); });
  });
  return out.join('\n');
}
function costruisciHtmlCV(input) {
  var d = normalizzaDati(input);
  var ordine = d.obiettivo ? OBIETTIVI[d.obiettivo].sezioni
    : ['profilo', 'esperienze', 'competenze', 'corsi', 'lingue', 'disponibilita'];
  var int = intestazione(d);
  var html = '<article class="cc-cv-doc"><h3 class="cc-cv-doc-nome">' + escapeHtml(int[0]) + '</h3>';
  if (int[1]) html += '<p class="cc-cv-doc-sotto">' + escapeHtml(int[1]) + '</p>';
  if (int[2]) html += '<p class="cc-cv-doc-contatti">' + escapeHtml(int[2]) + '</p>';
  ordine.forEach(function (sezione) {
    var righeSez = righeSezione(d, sezione);
    if (!righeSez.length) return;
    html += '<section class="cc-cv-doc-sezione"><h4>' + escapeHtml(ETICHETTE_SEZIONI[sezione]) + '</h4>';
    if (sezione === 'profilo') html += '<p>' + escapeHtml(righeSez[0]) + '</p>';
    else html += '<ul>' + righeSez.map(function (r) { return '<li>' + escapeHtml(r) + '</li>'; }).join('') + '</ul>';
    html += '</section>';
  });
  return html + '</article>';
}

/* ---------- Stili (iniettati una sola volta, RTL-safe) ---------- */
var CSS = [
  '.cc-cv{font:inherit;color:inherit;text-align:start}',
  '.cc-cv *{box-sizing:border-box}',
  '.cc-cv-nota{background:#eef6f6;border:1px solid #bcdcdc;border-radius:12px;padding:14px 16px;margin-block:0 18px;line-height:1.55}',
  '.cc-cv fieldset{border:1px solid #cfd8dc;border-radius:12px;padding:16px;margin-block:0 16px;margin-inline:0}',
  '.cc-cv legend{font-weight:700;padding-inline:6px}',
  '.cc-cv-campo{margin-block-end:14px}',
  '.cc-cv label{display:block;font-weight:600;margin-block-end:6px}',
  '.cc-cv .cc-cv-hint{font-weight:400;font-size:.92em;opacity:.85;display:block;margin-block-start:2px}',
  '.cc-cv input[type="text"],.cc-cv input[type="email"],.cc-cv input[type="tel"],.cc-cv input[type="number"],.cc-cv select,.cc-cv textarea{width:100%;min-height:48px;padding:10px 12px;border:1px solid #9fb3b8;border-radius:10px;font:inherit;background:#fff;color:#14232a}',
  '.cc-cv textarea{min-height:96px;line-height:1.5}',
  '.cc-cv input:focus,.cc-cv select:focus,.cc-cv textarea:focus,.cc-cv button:focus{outline:3px solid #0a7c86;outline-offset:2px}',
  '.cc-cv-check{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid #d7e2e5;border-radius:10px;margin-block-end:8px;cursor:pointer;font-weight:400}',
  '.cc-cv-check input{width:22px;height:22px;flex:0 0 auto;margin-block-start:1px}',
  '.cc-cv-grid{display:grid;grid-template-columns:1fr;gap:0 16px}',
  '@media(min-width:720px){.cc-cv-grid{grid-template-columns:1fr 1fr}}',
  '.cc-cv-punteggio{background:#f4f8f8;border:1px solid #cfd8dc;border-radius:12px;padding:16px;margin-block-end:16px}',
  '.cc-cv-barra{height:16px;background:#e0e8ea;border-radius:999px;overflow:hidden;margin-block:8px}',
  '.cc-cv-barra>div{height:100%;background:#065a60;transition:width .2s}',
  '.cc-cv-criteri{margin:8px 0 0;padding-inline-start:20px;line-height:1.55}',
  '.cc-cv-avvisi{border-radius:12px;padding:14px 16px;margin-block-end:16px;line-height:1.55}',
  '.cc-cv-avvisi:empty{display:none}',
  '.cc-cv-avvisi-errori{background:#fdf0ef;border:1px solid #e5b4b0}',
  '.cc-cv-avvisi-consigli{background:#fff8e6;border:1px solid #ecd9a0}',
  '.cc-cv-avvisi ul{margin:6px 0 0;padding-inline-start:20px}',
  '.cc-cv-azioni{display:flex;flex-wrap:wrap;gap:10px;margin-block:16px}',
  '.cc-cv-btn{min-height:52px;padding:12px 20px;border-radius:999px;border:2px solid #065a60;background:#065a60;color:#fff;font:inherit;font-weight:700;cursor:pointer}',
  '.cc-cv-btn-secondario{background:#fff;color:#065a60}',
  '.cc-cv-btn-pericolo{background:#fff;color:#8c2b24;border-color:#8c2b24}',
  '.cc-cv-anteprima{border:1px solid #cfd8dc;border-radius:12px;padding:20px;background:#fff;color:#14232a}',
  '.cc-cv-doc-nome{margin:0 0 4px;font-size:1.5em}',
  '.cc-cv-doc-sotto{margin:0 0 4px;font-weight:700;color:#065a60}',
  '.cc-cv-doc-contatti{margin:0 0 14px;opacity:.85}',
  '.cc-cv-doc-sezione h4{margin:16px 0 6px;text-transform:uppercase;letter-spacing:.04em;font-size:.95em;color:#065a60;border-block-end:1px solid #d7e2e5;padding-block-end:4px}',
  '.cc-cv-doc-sezione ul{margin:0;padding-inline-start:20px;line-height:1.55}',
  '.cc-cv-doc-sezione p{margin:0;line-height:1.6}',
  '.cc-cv-stato{min-height:1.4em;font-weight:600}'
].join('\n');

function iniettaStili(doc) {
  if (doc.getElementById('cc-cv-style')) return;
  var style = doc.createElement('style');
  style.id = 'cc-cv-style';
  style.textContent = CSS;
  doc.head.appendChild(style);
}

/* ---------- Interfaccia ---------- */
function opzioniObiettivo() {
  return '<option value="">— Scegli l’obiettivo —</option>' + Object.keys(OBIETTIVI).map(function (id) {
    return '<option value="' + id + '">' + escapeHtml(OBIETTIVI[id].label) + '</option>';
  }).join('');
}
function checkboxHtml(gruppo, voci) {
  return voci.map(function (v) {
    return '<label class="cc-cv-check"><input type="checkbox" name="' + gruppo + '" value="' + v.id + '">'
      + '<span>' + escapeHtml(v.label) + '</span></label>';
  }).join('');
}
function templateForm() {
  return ''
  + '<p class="cc-cv-nota"><strong>I tuoi dati restano su questo dispositivo.</strong> '
  + 'Niente viene inviato a un server, non serve un account e non c’è nessun pagamento. '
  + 'La bozza viene salvata solo nella memoria locale del browser (puoi cancellarla con il pulsante in basso). '
  + 'Non inserire codice fiscale, documenti, IBAN o dati di salute tuoi o di pazienti: in un CV non servono.</p>'
  + '<form class="cc-cv-form" novalidate>'
  + '<fieldset><legend>1. Obiettivo e qualifica</legend>'
  + '<div class="cc-cv-campo"><label for="cc-cv-obiettivo">Per chi è questo CV?'
  + '<span class="cc-cv-hint">L’ordine delle sezioni e le competenze in evidenza cambiano in base alla scelta.</span></label>'
  + '<select id="cc-cv-obiettivo" name="obiettivo">' + opzioniObiettivo() + '</select></div>'
  + '<p class="cc-cv-hint" id="cc-cv-consiglio" aria-live="polite"></p>'
  + '<div class="cc-cv-grid">'
  + '<div class="cc-cv-campo"><label for="cc-cv-titolo">Titolo / qualifica</label>'
  + '<input type="text" id="cc-cv-titolo" name="titolo" autocomplete="organization-title" placeholder="Es. OSS — qualifica regionale 2021"></div>'
  + '<div class="cc-cv-campo"><label for="cc-cv-anni">Anni di esperienza</label>'
  + '<input type="number" id="cc-cv-anni" name="anniEsperienza" min="0" max="60" step="0.5" inputmode="decimal" placeholder="Es. 3"></div>'
  + '</div></fieldset>'
  + '<fieldset><legend>2. Chi sei e come contattarti</legend>'
  + '<div class="cc-cv-grid">'
  + '<div class="cc-cv-campo"><label for="cc-cv-nome">Nome e cognome <span class="cc-cv-hint">(facoltativo in questa bozza)</span></label>'
  + '<input type="text" id="cc-cv-nome" name="nome" autocomplete="name"></div>'
  + '<div class="cc-cv-campo"><label for="cc-cv-citta">Città / zona di lavoro</label>'
  + '<input type="text" id="cc-cv-citta" name="citta" autocomplete="address-level2" placeholder="Es. Bologna e provincia"></div>'
  + '<div class="cc-cv-campo"><label for="cc-cv-email">Email</label>'
  + '<input type="email" id="cc-cv-email" name="email" autocomplete="email" placeholder="nome@esempio.it"></div>'
  + '<div class="cc-cv-campo"><label for="cc-cv-telefono">Telefono</label>'
  + '<input type="tel" id="cc-cv-telefono" name="telefono" autocomplete="tel" placeholder="+39 333 0000000"></div>'
  + '</div></fieldset>'
  + '<fieldset><legend>3. Profilo breve</legend>'
  + '<div class="cc-cv-campo"><label for="cc-cv-profilo">Profilo (2–4 righe, fatti non aggettivi)'
  + '<span class="cc-cv-hint">Es. «OSS con 4 anni in RSA, nucleo demenze da 20 ospiti, turni di notte. Cerco…». Evita «sono una persona seria/dinamica» senza prove.</span></label>'
  + '<textarea id="cc-cv-profilo" name="profilo" rows="4"></textarea></div></fieldset>'
  + '<fieldset><legend>4. Esperienze</legend>'
  + '<div class="cc-cv-campo"><label for="cc-cv-esperienze">Una esperienza per riga'
  + '<span class="cc-cv-hint">Dove, ruolo, periodo, tipo di assistiti. Es. «2022–oggi, RSA (60 posti): igiene, mobilizzazione, pasti, consegne». Tirocini inclusi, dichiarati come tali.</span></label>'
  + '<textarea id="cc-cv-esperienze" name="esperienze" rows="5"></textarea></div></fieldset>'
  + '<fieldset><legend>5. Competenze</legend>'
  + '<div class="cc-cv-campo"><span class="cc-cv-hint" id="cc-cv-comp-hint">Segna solo quelle che sai fare davvero, nei limiti della tua qualifica.</span>'
  + '<div role="group" aria-describedby="cc-cv-comp-hint">' + checkboxHtml('competenze', COMPETENZE) + '</div></div>'
  + '<div class="cc-cv-campo"><label for="cc-cv-comp-libere">Altre competenze (separate da virgola)</label>'
  + '<input type="text" id="cc-cv-comp-libere" name="competenzeLibere" placeholder="Es. gestione stomie (supporto), lingua dei segni"></div></fieldset>'
  + '<fieldset><legend>6. Corsi, lingue e disponibilità</legend>'
  + '<div class="cc-cv-campo"><label for="cc-cv-corsi">Corsi e certificazioni (uno per riga, con anno se possibile)</label>'
  + '<textarea id="cc-cv-corsi" name="corsi" rows="3" placeholder="BLSD 2025&#10;Sicurezza sul lavoro 2024"></textarea></div>'
  + '<div class="cc-cv-campo"><label for="cc-cv-lingue">Lingue (separate da virgola, con livello reale)</label>'
  + '<input type="text" id="cc-cv-lingue" name="lingue" placeholder="Es. Italiano madrelingua, Arabo madrelingua, Inglese base"></div>'
  + '<div class="cc-cv-campo"><span class="cc-cv-hint">Disponibilità</span>'
  + '<div role="group" aria-label="Disponibilità">' + checkboxHtml('disponibilita', DISPONIBILITA) + '</div></div>'
  + '</fieldset>'
  + '</form>'
  + '<section class="cc-cv-punteggio" aria-labelledby="cc-cv-punteggio-titolo">'
  + '<h3 id="cc-cv-punteggio-titolo">Completezza del CV</h3>'
  + '<p aria-live="polite"><strong class="cc-cv-punteggio-numero">0 / 100</strong> — misura solo quanto il CV è completo e chiaro, non le tue probabilità di assunzione.</p>'
  + '<div class="cc-cv-barra" role="progressbar" aria-label="Punteggio di completezza" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div style="width:0%"></div></div>'
  + '<details><summary>Come viene calcolato il punteggio (criteri trasparenti)</summary><ul class="cc-cv-criteri"></ul></details>'
  + '</section>'
  + '<div class="cc-cv-avvisi cc-cv-avvisi-errori" aria-live="polite"></div>'
  + '<div class="cc-cv-avvisi cc-cv-avvisi-consigli" aria-live="polite"></div>'
  + '<h3>Anteprima CV</h3>'
  + '<div class="cc-cv-anteprima"></div>'
  + '<div class="cc-cv-azioni">'
  + '<button type="button" class="cc-cv-btn cc-cv-copia">Copia testo del CV</button>'
  + '<button type="button" class="cc-cv-btn cc-cv-stampa">Stampa / salva PDF</button>'
  + '<button type="button" class="cc-cv-btn cc-cv-btn-pericolo cc-cv-cancella">Cancella bozza da questo dispositivo</button>'
  + '</div>'
  + '<p class="cc-cv-stato" aria-live="polite"></p>'
  + '<p class="cc-cv-hint">Questo strumento ti aiuta a scrivere un CV più chiaro: non promette assunzioni, colloqui o punteggi in graduatoria. '
  + 'Per i concorsi pubblici valgono bando e requisiti ufficiali; verifica sempre titolo, iscrizioni e documenti richiesti.</p>';
}

function leggiForm(root) {
  function val(id) { var e = root.querySelector('#' + id); return e ? e.value : ''; }
  function checked(name) {
    return Array.prototype.slice.call(root.querySelectorAll('input[name="' + name + '"]:checked'))
      .map(function (e) { return e.value; });
  }
  return normalizzaDati({
    obiettivo: val('cc-cv-obiettivo'),
    nome: val('cc-cv-nome'), citta: val('cc-cv-citta'),
    email: val('cc-cv-email'), telefono: val('cc-cv-telefono'),
    titolo: val('cc-cv-titolo'), anniEsperienza: val('cc-cv-anni'),
    profilo: val('cc-cv-profilo'), esperienze: val('cc-cv-esperienze'),
    competenze: checked('competenze'), competenzeLibere: val('cc-cv-comp-libere'),
    corsi: val('cc-cv-corsi'), lingue: val('cc-cv-lingue'),
    disponibilita: checked('disponibilita')
  });
}
function scriviForm(root, d) {
  function set(id, v) { var e = root.querySelector('#' + id); if (e) e.value = v == null ? '' : v; }
  set('cc-cv-obiettivo', d.obiettivo); set('cc-cv-nome', d.nome); set('cc-cv-citta', d.citta);
  set('cc-cv-email', d.email); set('cc-cv-telefono', d.telefono); set('cc-cv-titolo', d.titolo);
  set('cc-cv-anni', d.anniEsperienza); set('cc-cv-profilo', d.profilo);
  set('cc-cv-esperienze', d.esperienze.join('\n'));
  set('cc-cv-comp-libere', d.competenzeLibere.join(', '));
  set('cc-cv-corsi', d.corsi.join('\n')); set('cc-cv-lingue', d.lingue.join(', '));
  Array.prototype.forEach.call(root.querySelectorAll('input[name="competenze"]'), function (e) {
    e.checked = d.competenze.indexOf(e.value) !== -1;
  });
  Array.prototype.forEach.call(root.querySelectorAll('input[name="disponibilita"]'), function (e) {
    e.checked = d.disponibilita.indexOf(e.value) !== -1;
  });
}
function salvaBozza(d) {
  try { global.localStorage.setItem(CHIAVE_BOZZA, JSON.stringify(d)); } catch (e) { /* storage non disponibile */ }
}
function caricaBozza() {
  try {
    var raw = global.localStorage.getItem(CHIAVE_BOZZA);
    return raw ? normalizzaDati(JSON.parse(raw)) : null;
  } catch (e) { return null; }
}
function cancellaBozza() {
  try { global.localStorage.removeItem(CHIAVE_BOZZA); } catch (e) { /* noop */ }
}

function init(container) {
  if (!container || typeof document === 'undefined') return null;
  if (container.getAttribute('data-cc-cv-init') === '1') return container;
  container.setAttribute('data-cc-cv-init', '1');
  iniettaStili(document);
  container.classList.add('cc-cv');
  container.innerHTML = templateForm();

  var stato = container.querySelector('.cc-cv-stato');
  var bozza = caricaBozza();
  if (bozza) {
    scriviForm(container, bozza);
    stato.textContent = 'Bozza ritrovata su questo dispositivo: puoi continuare da dove eri.';
  }

  function aggiorna(salva) {
    var d = leggiForm(container);
    var controllo = controlla(d);
    var punti = punteggio(d);
    var consiglio = container.querySelector('#cc-cv-consiglio');
    consiglio.textContent = d.obiettivo ? OBIETTIVI[d.obiettivo].consiglio : '';
    container.querySelector('.cc-cv-punteggio-numero').textContent = punti.totale + ' / 100';
    var barra = container.querySelector('.cc-cv-barra');
    barra.setAttribute('aria-valuenow', String(punti.totale));
    barra.firstElementChild.style.width = punti.totale + '%';
    container.querySelector('.cc-cv-criteri').innerHTML = punti.criteri.map(function (c) {
      return '<li><strong>' + escapeHtml(c.label) + ':</strong> ' + c.punti + '/' + c.max
        + ' — ' + escapeHtml(c.dettaglio) + '</li>';
    }).join('');
    var boxErrori = container.querySelector('.cc-cv-avvisi-errori');
    var problemi = controllo.errori.concat(controllo.mancanti);
    boxErrori.innerHTML = problemi.length
      ? '<strong>Da sistemare prima di inviare il CV:</strong><ul>'
        + problemi.map(function (p) { return '<li>' + escapeHtml(p.messaggio) + '</li>'; }).join('') + '</ul>'
      : '';
    var boxConsigli = container.querySelector('.cc-cv-avvisi-consigli');
    boxConsigli.innerHTML = controllo.avvisi.length
      ? '<strong>Consigli e avvisi:</strong><ul>'
        + controllo.avvisi.map(function (p) { return '<li>' + escapeHtml(p.messaggio) + '</li>'; }).join('') + '</ul>'
      : '';
    container.querySelector('.cc-cv-anteprima').innerHTML = costruisciHtmlCV(d);
    if (salva !== false) salvaBozza(d);
    return d;
  }

  container.addEventListener('input', function () { aggiorna(true); });
  container.addEventListener('change', function () { aggiorna(true); });
  container.querySelector('.cc-cv-form').addEventListener('submit', function (ev) { ev.preventDefault(); });

  container.querySelector('.cc-cv-copia').addEventListener('click', function () {
    var testoCv = costruisciTestoCV(leggiForm(container));
    function fatto() { stato.textContent = 'Testo del CV copiato: puoi incollarlo in email, WhatsApp o in un documento.'; }
    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      global.navigator.clipboard.writeText(testoCv).then(fatto, function () { copiaFallback(testoCv); fatto(); });
    } else { copiaFallback(testoCv); fatto(); }
  });
  function copiaFallback(t) {
    var ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* l’utente può copiare dall’anteprima */ }
    document.body.removeChild(ta);
  }

  container.querySelector('.cc-cv-stampa').addEventListener('click', function () {
    var d = leggiForm(container);
    var finestra = global.open('', '_blank');
    if (!finestra) {
      stato.textContent = 'Il browser ha bloccato la finestra di stampa: consenti i popup per questo sito, oppure copia il testo del CV.';
      return;
    }
    var cssPrint = 'body{font-family:Georgia,serif;color:#14232a;margin:40px;line-height:1.55}'
      + 'h3{font-size:26px;margin:0 0 4px}.cc-cv-doc-sotto{font-weight:bold;color:#065a60;margin:0 0 4px}'
      + '.cc-cv-doc-contatti{margin:0 0 16px;color:#444}'
      + 'h4{text-transform:uppercase;letter-spacing:.04em;color:#065a60;border-bottom:1px solid #ccc;padding-bottom:4px;margin:20px 0 8px}'
      + 'ul{margin:0;padding-inline-start:20px}p{margin:0}'
      + '@media print{body{margin:16mm}}';
    finestra.document.write('<!DOCTYPE html><html lang="it"><head><meta charset="UTF-8">'
      + '<title>CV — ' + escapeHtml(d.titolo || 'OSS / infermiere') + '</title>'
      + '<style>' + cssPrint + '</style></head><body>'
      + costruisciHtmlCV(d)
      + '<script>window.onload=function(){window.print();};<\/script>'
      + '</body></html>');
    finestra.document.close();
    stato.textContent = 'Finestra di stampa aperta: da lì puoi stampare o salvare in PDF.';
  });

  container.querySelector('.cc-cv-cancella').addEventListener('click', function () {
    cancellaBozza();
    scriviForm(container, normalizzaDati({}));
    aggiorna(false);
    stato.textContent = 'Bozza cancellata da questo dispositivo.';
  });

  aggiorna(false);
  return container;
}

var api = {
  init: init,
  OBIETTIVI: OBIETTIVI,
  COMPETENZE: COMPETENZE,
  DISPONIBILITA: DISPONIBILITA,
  CHIAVE_BOZZA: CHIAVE_BOZZA,
  normalizzaDati: normalizzaDati,
  validaEmail: validaEmail,
  validaTelefono: validaTelefono,
  rilevaFrasiDeboli: rilevaFrasiDeboli,
  rilevaDatiSensibili: rilevaDatiSensibili,
  ordinaCompetenze: ordinaCompetenze,
  controlla: controlla,
  punteggio: punteggio,
  costruisciTestoCV: costruisciTestoCV,
  costruisciHtmlCV: costruisciHtmlCV,
  escapeHtml: escapeHtml
};

if (typeof module !== 'undefined' && module.exports) module.exports = api;
if (global && typeof global === 'object') global.ConcorsoCareCV = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
