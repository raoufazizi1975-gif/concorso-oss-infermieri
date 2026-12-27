/* ConcorsoCare — Simulatore colloquio OSS e infermieri.
   100% locale: nessun dato viene inviato a un server, nessun pagamento.
   Le risposte restano nel localStorage di questo dispositivo.
   Uso: window.ConcorsoCareColloquio.init(container) — container: elemento o selettore. */
(function () {
'use strict';

var OBIETTIVI = [
  { id: 'ospedale', label: 'Ospedale / clinica' },
  { id: 'rsa', label: 'RSA / casa di riposo' },
  { id: 'cooperativa', label: 'Cooperativa sociale' },
  { id: 'domicilio', label: 'Assistenza a domicilio' }
];
var RUOLI = [
  { id: 'oss', label: 'OSS' },
  { id: 'infermiere', label: 'Infermiere' }
];
var TUTTI = ['ospedale', 'rsa', 'cooperativa', 'domicilio'];
var ENTRAMBI = ['oss', 'infermiere'];
var SECONDI_CONSIGLIATI = 90;
var STORAGE_KEY = 'concorsocare-colloquio-v1';

var CHECKLIST = [
  { id: 'esempio', label: 'Esempio concreto', aiuto: 'Ho raccontato una situazione vera o realistica, non solo teoria.' },
  { id: 'sicurezza', label: 'Sicurezza prima', aiuto: 'Ho messo in sicurezza persona, colleghi e me stesso prima di tutto.' },
  { id: 'privacy', label: 'Privacy e dignità', aiuto: 'Ho protetto riservatezza, pudore e scelte della persona assistita.' },
  { id: 'collaborazione', label: 'Collaborazione', aiuto: 'Ho avvisato o coinvolto chi di dovere (infermiere, medico, responsabile, équipe).' },
  { id: 'risultato', label: 'Risultato e chiusura', aiuto: 'Ho detto come è finita: esito, documentazione, consegne o verifica successiva.' }
];

var AZIONI_PIANO = {
  esempio: 'Prepara 3 esempi veri (anche da tirocinio o volontariato) con schema: situazione, cosa hai fatto tu, risultato. Riusali adattandoli alla domanda.',
  sicurezza: 'In ogni risposta di caso inizia dalla sicurezza: fermati, valuta il rischio, chiama aiuto. Mai agire da solo oltre le tue competenze.',
  privacy: 'Cita sempre un gesto concreto di privacy: porta o tenda chiusa, scopri solo la zona necessaria, niente nomi o foto fuori dal servizio.',
  collaborazione: 'Chiudi le risposte dicendo chi avvisi e quando: infermiere, medico, coordinatore o responsabile. Al colloquio cercano chi sa lavorare in équipe.',
  risultato: 'Aggiungi la chiusura: cosa è cambiato, cosa hai scritto in documentazione o consegnato al turno dopo. Senza chiusura la risposta sembra incompleta.'
};

function q(id, tema, obiettivi, ruoli, domanda, modello, errori) {
  return { id: id, tema: tema, obiettivi: obiettivi, ruoli: ruoli, domanda: domanda, modello: modello, errori: errori };
}

/* Banca domande: temi reali da colloquio (presentazione, turni, casi, confini).
   Le risposte modello sono esempi brevi da adattare alla propria esperienza:
   non vanno imparate a memoria né presentate come esperienze non vissute. */
var DOMANDE = [
  q('presentazione', 'Presentazione', TUTTI, ENTRAMBI,
    'Mi parli di lei: chi è, che esperienza ha e perché fa questo lavoro?',
    '«Sono OSS/infermiere dal …, ho lavorato in … occupandomi di … . Mi piace questo lavoro perché … . In particolare sono bravo/a a … , come quando …» (un esempio breve). Chiudi dicendo cosa cerchi ora: stabilità, crescita, un contesto preciso.',
    ['Raccontare tutta la vita o leggere il CV a voce.', 'Parlare male del datore precedente.', 'Dire solo «mi piace aiutare le persone» senza un esempio.']),
  q('perche-noi', 'Perché noi', TUTTI, ENTRAMBI,
    'Perché vuole lavorare proprio da noi e non in un’altra struttura?',
    '«Conosco il vostro servizio per … (reparto, ospiti, territorio). La mia esperienza in … si adatta perché … . Cerco un posto dove restare e crescere, non un passaggio breve.»',
    ['«Perché siete vicini a casa / pagate di più» come unico motivo.', 'Non sapere nulla della struttura: informati prima su reparto, ospiti o servizi.']),
  q('turni-notti', 'Turni e notti', TUTTI, ENTRAMBI,
    'È disponibile a turni, notti, weekend e festivi? Come si organizza?',
    '«Sì, so che l’assistenza è continua: ho già fatto notti/festivi in … . Mi organizzo con … (trasporti, famiglia) e rispetto il riposo tra un turno e l’altro. Se ho un limite reale lo dico ora: …»',
    ['Dire «sì a tutto» e poi rifiutare i turni dopo l’assunzione.', 'Nascondere un limite vero (es. niente notti): meglio dirlo subito e proporre alternative.']),
  q('paziente-difficile', 'Paziente difficile', TUTTI, ENTRAMBI,
    'Un paziente/ospite è agitato, urla e rifiuta le cure. Cosa fa?',
    '«Metto in sicurezza lui, gli altri e me: distanza, via di uscita libera. Parlo calmo, frasi brevi, ascolto e cerco la causa: dolore, bagno, paura, confusione. Avviso infermiere/medico, non forzo e non contengo da solo. Dopo documento i fatti.»',
    ['Alzare la voce, contraddire o toccarlo senza avvisare.', 'Usare forza o contenzione fuori da prescrizione e procedura.', 'Prenderla sul personale o etichettarlo «difficile» senza cercare la causa.']),
  q('caduta', 'Caduta', TUTTI, ENTRAMBI,
    'Trova un paziente a terra dopo una caduta. Cosa fa, in ordine?',
    '«Resto con lui e chiamo aiuto. Non lo rialzo subito se ha dolore, trauma o è confuso: controllo coscienza e respiro, lo copro e lo rassicuro. Avviso infermiere/medico e responsabile, poi documento ora, dinamica, condizioni e testimoni e compilo la segnalazione.»',
    ['Rialzarlo subito «per non farlo vedere a terra».', 'Scrivere colpe o supposizioni invece dei fatti.', 'Non segnalare perché «non si è fatto niente».']),
  q('igiene-privacy', 'Igiene e privacy', TUTTI, ENTRAMBI,
    'Deve fare l’igiene a una persona che si vergogna o rifiuta. Come si comporta?',
    '«Mi presento, spiego cosa farò e chiedo consenso e preferenze. Garantisco privacy: porta/tenda, scopro solo la zona necessaria, preparo tutto prima. Se rifiuta non forzo: ascolto il motivo, propongo alternative (orario, operatore) e avviso l’infermiere, registrando il rifiuto.»',
    ['Scoprire tutta la persona o lasciare la porta aperta «per fare prima».', 'Forzare l’igiene o commentare il corpo della persona.', 'Saltare igiene delle mani e DPI per fretta.']),
  q('errore', 'Errore', TUTTI, ENTRAMBI,
    'Ha mai commesso un errore sul lavoro? Cosa ha fatto?',
    '«Sì, una volta … (errore vero ma non grave, o un quasi-errore). Me ne sono accorto/a, ho protetto subito la persona, avvisato infermiere/responsabile e documentato. Da allora faccio … per non ripeterlo.»',
    ['«Non sbaglio mai»: nessuno ci crede.', 'Nascondere un errore o dare la colpa a un collega.', 'Raccontare un errore grave senza dire cosa hai imparato.']),
  q('squadra', 'Lavoro di squadra', TUTTI, ENTRAMBI,
    'Un collega non collabora o c’è un conflitto in équipe. Come lo gestisce?',
    '«Prima parlo con lui in privato e con calma, sui fatti e non sulla persona: il problema è il turno/paziente, non noi. Se non si risolve o riguarda la sicurezza, coinvolgo coordinatore/responsabile. Davanti ai pazienti restiamo uniti.»',
    ['Litigare davanti a pazienti e famiglie.', 'Parlare male del collega con gli altri invece di affrontarlo.', 'Fare tutto da solo in silenzio e accumulare rabbia.']),
  q('emergenza', 'Emergenza', TUTTI, ENTRAMBI,
    'Un paziente peggiora all’improvviso: respira male ed è pallido. Cosa fa?',
    '«Chiamo subito aiuto e avviso infermiere/medico (118 a domicilio se serve). Resto con lui, lo metto in posizione sicura, osservo coscienza e respiro e riferisco i cambiamenti con orari precisi. Se sono formato e indicato, inizio le manovre BLSD e faccio portare il defibrillatore.»',
    ['Andare via a cercare aiuto lasciandolo solo senza chiamare nessuno.', 'Dare farmaci o ossigeno fuori da competenze e prescrizione.', 'Aspettare «per vedere se passa».']),
  q('documentazione', 'Documentazione e consegne', TUTTI, ENTRAMBI,
    'Quanto è importante per lei documentare e dare le consegne? Come lo fa?',
    '«È parte della cura: scrivo fatti, orari e osservazioni, non opinioni o diagnosi fuori dal mio ruolo. Alle consegne dico cambiamenti, rischi (cadute, cute, alimentazione) e cosa resta da fare. Se non ho scritto, per il turno dopo non è successo.»',
    ['«Prima curo, poi se ho tempo scrivo»: la documentazione saltata crea rischi veri.', 'Scrivere a memoria a fine turno confondendo orari e pazienti.']),
  q('disponibilita', 'Disponibilità', TUTTI, ENTRAMBI,
    'Quando può iniziare? È disponibile a sostituzioni e cambi turno con poco preavviso?',
    '«Posso iniziare dal … (data reale). Per le sostituzioni: se sono libero/a rispondo volentieri, ma ho bisogno di … (preavviso minimo, riposo tra turni). Preferisco essere chiaro ora che dire sì e poi mancare.»',
    ['Promettere disponibilità totale che non puoi mantenere.', 'Non sapere quando puoi iniziare o che documenti hai pronti (titolo, albo se infermiere, vaccinazioni richieste).']),
  q('limiti', 'Punti di forza e limiti', TUTTI, ENTRAMBI,
    'Qual è un suo punto di forza e un suo limite in questo lavoro?',
    '«Punto di forza: … con esempio. Limite: … reale ma gestibile; lo compenso con … (chiedo, studio, uso una checklist). So che chiedere aiuto è sicurezza, non debolezza.»',
    ['Limite travestito da pregio («sono troppo perfezionista») senza esempio.', 'Un limite che spaventa senza dire come lo gestisci (es. «perdo la pazienza»).']),
  q('famiglia-arrabbiata', 'Comunicazione con la famiglia', TUTTI, ENTRAMBI,
    'Un familiare è arrabbiato e la accusa di non aver assistito bene il paziente. Cosa risponde?',
    '«Ascolto senza interrompere e riconosco la sua preoccupazione. Spiego i fatti che posso condividere, senza dati di altri pazienti e senza promettere ciò che non dipende da me. Se serve, chiamo infermiere/responsabile e documento la segnalazione.»',
    ['Rispondere a tono o dare la colpa a colleghi e turni precedenti.', 'Promettere esami, terapie o dimissioni che decide il medico.']),
  q('sicurezza-infezioni', 'Sicurezza e infezioni', TUTTI, ENTRAMBI,
    'Come previene le infezioni e protegge sé stesso e i pazienti?',
    '«Igiene delle mani nei momenti giusti, DPI secondo procedura, materiale pulito e percorso sporco/pulito separato. Segnalo subito tagli, esposizioni o presidi rotti. La sicurezza non si salta quando c’è fretta: è proprio allora che serve.»',
    ['«Uso i guanti per tutto» senza cambiarli e senza igiene delle mani.', 'Riutilizzare materiale monouso o ignorare le procedure di isolamento.']),
  q('priorita', 'Priorità sotto pressione', TUTTI, ENTRAMBI,
    'È un turno pesante: campanelli, un paziente da mobilizzare, documentazione indietro. Come decide le priorità?',
    '«Prima sicurezza e urgenze cliniche, poi bisogni essenziali (dolore, bagno, igiene), poi il resto. Avviso l’infermiere/coordinatore se non arrivo a tutto: meglio segnalare che lasciare un rischio nascosto. Chiudo documentando cosa resta.»',
    ['Fare tutto da solo senza segnalare il sovraccarico.', 'Scegliere i compiti più facili invece dei più urgenti.']),
  q('domande-tue', 'Le tue domande', TUTTI, ENTRAMBI,
    'Ha domande da farci?',
    '«Sì: che contratto e CCNL applicate, con che livello e ore? Come sono organizzati turni e notti? Chi mi affianca all’inizio e chi è il mio referente? Come gestite formazione e sicurezza?» Domande serie mostrano interesse vero.',
    ['«No, nessuna» e basta.', 'Chiedere solo ferie e stipendio senza chiedere nulla sul lavoro (lo stipendio si chiede, ma non solo quello).']),
  q('oss-fuori-competenza', 'Confini del ruolo OSS', TUTTI, ['oss'],
    'L’infermiere o un familiare le chiede un compito fuori dalle competenze OSS, per esempio somministrare un farmaco. Cosa fa?',
    '«Spiego con garbo che non rientra nel mio ruolo e che per la sicurezza deve farlo l’infermiere. Mi offro di aiutare in ciò che posso: preparare la persona, osservare, riferire. Se la richiesta si ripete, avviso il coordinatore.»',
    ['Farle «per aiutare» rischiando per paziente e posto di lavoro.', 'Rifiutare in modo brusco davanti al paziente creando conflitto.']),
  q('oss-mobilizzazione', 'Mobilizzazione sicura', TUTTI, ['oss'],
    'Deve mobilizzare una persona pesante o poco collaborante e deve farlo da solo/a. Cosa fa?',
    '«Valuto peso, collaborazione e ausili disponibili. Se non è sicuro da solo, chiamo un collega o uso sollevatore/telo secondo procedura: un infortunio mio o una caduta sua costano più di due minuti di attesa. Spiego alla persona ogni passaggio.»',
    ['Sollevare di peso da solo «perché ho sempre fatto così».', 'Trascinare la persona per le braccia rischiando lesioni a entrambi.']),
  q('inf-delega', 'Attribuzione all’OSS', TUTTI, ['infermiere'],
    'Come attribuisce attività all’OSS e come verifica il risultato?',
    '«Attribuisco in base a competenze, piano assistenziale e condizioni del paziente, spiegando cosa osservare e riferire. Poi verifico esito e documentazione: la responsabilità della valutazione resta mia. Se qualcosa non torna, rivaluto io il paziente.»',
    ['Delegare senza spiegare cosa riferire («fai tu l’igiene e basta»).', 'Attribuire attività infermieristiche fuori dal profilo OSS.']),
  q('inf-terapia-dubbio', 'Terapia e dubbio', TUTTI, ['infermiere'],
    'Una prescrizione farmacologica le sembra sbagliata o poco chiara. Cosa fa?',
    '«Non somministro finché non ho chiarito: ricontrollo prescrizione, paziente, farmaco, dose, via e orario e chiedo al medico prescrittore. Se l’errore è già avvenuto, monitoro il paziente, avviso subito medico e responsabile e documento.»',
    ['Somministrare «perché l’ha scritto il medico» nonostante il dubbio.', 'Correggere la dose da solo senza avvisare il medico.']),

  q('osp-priorita-reparto', 'Reparto acuto', ['ospedale'], ENTRAMBI,
    'In reparto arrivano due ricoveri insieme e un paziente chiama per dolore. Come si organizza?',
    '«Valuto subito chi è più instabile o a rischio, avviso infermiere/medico e divido i compiti con i colleghi. Accolgo i nuovi pazienti con identificazione, sicurezza (letto, campanello, rischio caduta) e prime osservazioni da riferire. Comunico i tempi a chi aspetta.»',
    ['Seguire l’ordine di arrivo invece della gravità.', 'Non identificare correttamente il paziente per fretta.']),
  q('osp-isolamento', 'Isolamento infettivo', ['ospedale'], ENTRAMBI,
    'Un paziente è in isolamento per un’infezione. Come lavora senza rischiare di diffonderla?',
    '«Seguo la procedura del reparto: DPI giusti, igiene mani prima e dopo, materiale dedicato, percorso sporco separato e porta secondo indicazioni. Spiego al paziente e ai visitatori perché, senza farlo sentire colpevole.»',
    ['Entrare «un attimo» senza DPI.', 'Portare fuori materiale contaminato o parlare dell’infezione con altri pazienti.']),
  q('osp-notte-delirium', 'Notte in reparto', ['ospedale'], ENTRAMBI,
    'Di notte un paziente confuso si alza continuamente e disturba la stanza. Cosa fa?',
    '«Valuto cause: dolore, bisogno del bagno, paura, delirium. Lo accompagno, abbasso stimoli e luci, metto in sicurezza letto e percorso, avviso l’infermiere per la valutazione. Non lo lego né lo rimprovero; documento comportamento e interventi.»',
    ['Contenzione improvvisata o sponde usate come punizione.', 'Ignorarlo finché cade o sveglia tutto il reparto.']),
  q('osp-dimissione', 'Dimissione e continuità', ['ospedale'], ENTRAMBI,
    'Un paziente viene dimesso ma la famiglia non ha capito le cure a casa. Cosa fa?',
    '«Segnalo all’infermiere/medico prima della dimissione: serve spiegare con parole semplici, verificare che abbiano capito e lasciare indicazioni scritte. Controllo che documenti, farmaci e appuntamenti siano chiari e documentati.»',
    ['Lasciarlo andare «tanto capiranno a casa».', 'Dare indicazioni cliniche fuori dal proprio ruolo senza coinvolgere infermiere o medico.']),

  q('rsa-demenza', 'Demenza in RSA', ['rsa'], ENTRAMBI,
    'Un ospite con demenza vuole uscire e dice che deve andare a casa. Come risponde?',
    '«Non lo contraddico né lo prendo in giro: riconosco l’emozione («vuole tornare a casa sua»), lo accompagno in un luogo sicuro, propongo un’attività o una bevanda e avviso l’équipe. Cerco la causa: noia, bagno, dolore, orario critico.»',
    ['«Questa è casa sua ormai, si sieda» in tono duro.', 'Bloccarlo fisicamente o chiuderlo in stanza da solo.']),
  q('rsa-alimentazione', 'Alimentazione anziano', ['rsa'], ENTRAMBI,
    'Un ospite mangia poco, tossisce quando beve e perde peso. Cosa fa?',
    '«Osservo e riferisco subito all’infermiere: tosse ai liquidi può indicare disfagia. Lo aiuto in posizione seduta corretta, senza forzare e senza cambiare consistenze da solo. Registro quanto mangia e bevo e segnalo il calo di peso.»',
    ['Insistere «deve finire tutto» rischiando aspirazione.', 'Addensare o frullare di propria iniziativa senza valutazione.']),
  q('rsa-lutto', 'Relazione e lutto', ['rsa'], ENTRAMBI,
    'In RSA si crea un legame con gli ospiti: come gestisce la morte di un ospite che seguiva da tempo?',
    '«Con rispetto: curo la persona fino alla fine, sostengo famiglia e compagni di stanza con discrezione e seguo la procedura. Il dolore è normale; ne parlo con l’équipe invece di portarlo da solo o diventare freddo per difendermi.»',
    ['«Non mi affeziono a nessuno» come unico modo di lavorare.', 'Dare alla famiglia cause di morte non accertate dal medico.']),
  q('rsa-lesioni-pressione', 'Prevenzione lesioni', ['rsa'], ENTRAMBI,
    'Come previene le lesioni da pressione negli ospiti allettati?',
    '«Cambi posturali secondo piano, cute pulita e asciutta, controllo talloni e sacro, ausili antidecubito e mobilizzazione appena possibile. Segnalo subito arrossamenti che non scompaiono e documento posture e osservazioni.»',
    ['Aspettare che la lesione compaia per segnalare l’arrossamento.', 'Massaggiare con forza una zona già arrossata o lesa.']),

  q('coop-cambi-sede', 'Cambi di servizio', ['cooperativa'], ENTRAMBI,
    'In cooperativa possono chiederle di cambiare sede o servizio con poco preavviso. Come la vive?',
    '«So che è parte del lavoro in cooperativa: accetto i cambi se organizzati con comunicazione chiara su sede, orari e referente. Chiedo affiancamento o consegne scritte nel nuovo servizio per lavorare in sicurezza dal primo turno.»',
    ['«Io lavoro solo in quel posto» senza alternative.', 'Accettare tutto in silenzio anche con orari impossibili o riposi saltati.']),
  q('coop-referente', 'Referente e segnalazioni', ['cooperativa'], ENTRAMBI,
    'Nel servizio dove lavora nota un disservizio grave (materiale mancante, turni scoperti). A chi lo segnala?',
    '«Al coordinatore della cooperativa e, per la sicurezza immediata, al responsabile presente nel servizio. Segnalo fatti e rischi, non lamentele generiche, e conservo traccia scritta. Se riguarda un paziente, prima metto in sicurezza lui.»',
    ['Non segnalare «perché non è il mio datore diretto».', 'Parlarne solo con i colleghi o sui social.']),
  q('coop-orari-spezzati', 'Orari e spostamenti', ['cooperativa'], ENTRAMBI,
    'Il lavoro può avere orari spezzati e spostamenti tra servizi. È un problema per lei?',
    '«Valuto distanze e tempi reali: posso coprire … (zone/orari veri). Chiedo come vengono conteggiati spostamenti e chilometri e che contratto/CCNL viene applicato, così evito sorprese dopo.»',
    ['Dire sì senza sapere dove sono i servizi e quanto distano.', 'Non chiedere nulla su contratto, ore garantite e spostamenti.']),
  q('coop-doppio-riferimento', 'Struttura e cooperativa', ['cooperativa'], ENTRAMBI,
    'Il responsabile della struttura le chiede una cosa e il coordinatore della cooperativa un’altra. Cosa fa?',
    '«Per la sicurezza del paziente seguo la procedura del servizio e avviso subito il coordinatore del conflitto. Chiedo indicazioni chiare e, se possibile, scritte: non devo scegliere da solo tra due ordini opposti.»',
    ['Obbedire a chi grida di più senza avvisare nessuno.', 'Rifiutare tutto e lasciare scoperto il servizio.']),

  q('dom-confini-extra', 'Confini a domicilio', ['domicilio'], ENTRAMBI,
    'A domicilio la famiglia le chiede lavori extra fuori dal piano: pulizie pesanti, commissioni, stare oltre orario. Cosa risponde?',
    '«Con gentilezza spiego cosa prevede il piano di assistenza e il mio orario. Per le richieste extra rimando alla famiglia di accordarsi con il servizio/coordinatore: se accetto tutto, tolgo tempo alla cura e creo aspettative sbagliate.»',
    ['Accettare tutto per non dispiacere, poi lamentarsi o fare male la cura.', 'Rispondere male alla famiglia in casa sua.']),
  q('dom-regali-chiavi', 'Fiducia, regali e chiavi', ['domicilio'], ENTRAMBI,
    'La persona assistita le offre denaro o un regalo importante e le affida le chiavi di casa. Come si comporta?',
    '«Ringrazio ma non accetto denaro o regali di valore: è un confine professionale. Le chiavi le gestisco solo secondo le regole del servizio, senza copie o prestiti. Segnalo al coordinatore se la situazione si ripete.»',
    ['Accettare soldi «tanto me li ha dati lei» creando sospetti e conflitti familiari.', 'Entrare in casa fuori orario o dare le chiavi ad altri.']),
  q('dom-emergenza-solo', 'Emergenza da solo a domicilio', ['domicilio'], ENTRAMBI,
    'Arriva a domicilio e la persona non risponde alla porta, o la trova a terra. Cosa fa?',
    '«Se non risponde: chiamo al telefono, avviso coordinatore e familiari secondo procedura; se temo un malore chiamo il 112. Se è a terra: non la rialzo se è ferita, chiamo 112 e coordinatore, resto con lei e documento orari e fatti.»',
    ['Andarsene pensando «sarà uscita» senza avvisare nessuno.', 'Forzare la porta da solo senza emergenza accertata o senza chiamare i soccorsi.']),
  q('dom-famiglia-presente', 'Famiglia presente e privacy', ['domicilio'], ENTRAMBI,
    'I familiari sono sempre presenti, commentano il suo lavoro e chiedono informazioni riservate. Come gestisce la cosa?',
    '«Coinvolgo la famiglia in ciò che aiuta la cura, ma proteggo privacy e dignità della persona: durante igiene o cure chiedo di lasciarci lo spazio necessario. Le informazioni le condivido secondo consenso e piano, e segnalo al coordinatore i conflitti.»',
    ['Raccontare a tutti i parenti diagnosi e dettagli senza consenso.', 'Lavorare sotto pressione saltando procedure per «fare vedere che faccio presto».'])
];

/* ---------- Funzioni pure (testabili in Node) ---------- */

function contaParole(testo) {
  if (!testo) return 0;
  var parti = String(testo).trim().split(/\s+/).filter(function (p) { return p.length > 0; });
  return parti.length;
}

function filtraDomande(obiettivo, ruolo, banca) {
  var lista = banca || DOMANDE;
  return lista.filter(function (d) {
    var okObiettivo = !obiettivo || d.obiettivi.indexOf(obiettivo) !== -1;
    var okRuolo = !ruolo || d.ruoli.indexOf(ruolo) !== -1;
    return okObiettivo && okRuolo;
  });
}

function puntiParole(n) {
  n = Number(n) || 0;
  if (n >= 40 && n <= 200) return 3;
  if ((n >= 20 && n < 40) || (n > 200 && n <= 280)) return 2;
  if (n >= 10 && n < 20) return 1;
  return 0;
}

function puntiTempo(secondi) {
  secondi = Number(secondi) || 0;
  if (secondi >= 25 && secondi <= SECONDI_CONSIGLIATI) return 2;
  if ((secondi >= 10 && secondi < 25) || (secondi > SECONDI_CONSIGLIATI && secondi <= 120)) return 1;
  return 0;
}

/* Punteggio trasparente, massimo 10:
   checklist di autovalutazione 0-5 + lunghezza utile 0-3 + tempo 0-2.
   Non è un voto del datore di lavoro: è uno specchio per allenarsi. */
function punteggioRisposta(risposta) {
  risposta = risposta || {};
  var checklist = risposta.checklist || {};
  var conteggio = 0;
  CHECKLIST.forEach(function (item) { if (checklist[item.id]) conteggio += 1; });
  var parole = typeof risposta.parole === 'number' ? risposta.parole : contaParole(risposta.testo);
  var pParole = puntiParole(parole);
  var pTempo = puntiTempo(risposta.secondi);
  return {
    totale: conteggio + pParole + pTempo,
    massimo: 10,
    checklist: conteggio,
    puntiParole: pParole,
    puntiTempo: pTempo,
    parole: parole,
    secondi: Number(risposta.secondi) || 0
  };
}

function risposteValutate(risposte) {
  var lista = [];
  if (!risposte) return lista;
  if (Array.isArray(risposte)) lista = risposte;
  else lista = Object.keys(risposte).map(function (k) { return risposte[k]; });
  return lista.filter(function (r) {
    return r && (r.valutata === true || (r.valutata === undefined && !!r.checklist));
  });
}

function punteggioSessione(risposte, totaleDomande) {
  var valutate = risposteValutate(risposte);
  var punti = 0;
  var perChecklist = {};
  CHECKLIST.forEach(function (item) { perChecklist[item.id] = { si: 0, totale: valutate.length, percentuale: 0 }; });
  valutate.forEach(function (r) {
    punti += punteggioRisposta(r).totale;
    CHECKLIST.forEach(function (item) { if (r.checklist && r.checklist[item.id]) perChecklist[item.id].si += 1; });
  });
  CHECKLIST.forEach(function (item) {
    var c = perChecklist[item.id];
    c.percentuale = c.totale ? Math.round((c.si / c.totale) * 100) : 0;
  });
  var media = valutate.length ? punti / valutate.length : 0;
  return {
    risposteValutate: valutate.length,
    totaleDomande: typeof totaleDomande === 'number' ? totaleDomande : null,
    punti: punti,
    massimoPunti: valutate.length * 10,
    media: Math.round(media * 10) / 10,
    percentuale: valutate.length ? Math.round((punti / (valutate.length * 10)) * 100) : 0,
    perChecklist: perChecklist
  };
}

function pianoMiglioramento(risposte) {
  var sessione = risposte && typeof risposte === 'object' && risposte.perChecklist
    ? risposte : punteggioSessione(risposte);
  if (!sessione.risposteValutate) {
    return ['Rispondi ad almeno una domanda e fai l’autovalutazione: il piano nasce dai tuoi punti deboli reali, non da consigli generici.'];
  }
  var piano = [];
  CHECKLIST.forEach(function (item) {
    if (sessione.perChecklist[item.id].percentuale < 60) piano.push(AZIONI_PIANO[item.id]);
  });
  if (sessione.media < 5) {
    piano.push('Rifai le stesse domande ad alta voce con il timer a 90 secondi: prima struttura (esempio, sicurezza, chiusura), poi velocità.');
  } else if (sessione.media >= 8 && piano.length === 0) {
    piano.push('Buon livello di allenamento: ora cambia obiettivo (es. da RSA a domicilio) e prova le domande specifiche, dove di solito si cade sui confini del ruolo.');
  }
  if (piano.length === 0) {
    piano.push('Nessun punto debole evidente nella checklist: allena la sintesi, risposte complete entro 90 secondi senza divagare.');
  }
  return piano;
}

function formatTempo(secondi) {
  secondi = Math.max(0, Math.floor(Number(secondi) || 0));
  var m = Math.floor(secondi / 60);
  var s = secondi % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

/* ---------- Interfaccia ---------- */

var CSS = [
  '.cc-col{font-family:inherit;color:#16323a;text-align:start}',
  '.cc-col *{box-sizing:border-box}',
  '.cc-col-card{background:#fff;border:1px solid #d7e3e6;border-radius:16px;padding:20px;margin-block:16px}',
  '.cc-col-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}',
  '.cc-col label.cc-col-label{display:block;font-weight:700;margin-block-end:6px}',
  '.cc-col select,.cc-col textarea{width:100%;font:inherit;padding:12px;border:2px solid #b9cdd2;border-radius:12px;background:#fff;color:#16323a}',
  '.cc-col textarea{min-height:150px;resize:vertical;line-height:1.5}',
  '.cc-col select:focus,.cc-col textarea:focus,.cc-col button:focus-visible,.cc-col input:focus-visible{outline:3px solid #f2b705;outline-offset:2px}',
  '.cc-col-badge{display:inline-block;background:#e6f2f2;color:#065a60;font-weight:700;font-size:.8rem;padding:3px 10px;border-radius:999px;text-transform:uppercase;letter-spacing:.05em}',
  '.cc-col-domanda{font-size:1.25rem;line-height:1.4;margin-block:10px}',
  '.cc-col-meta{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;color:#45636b;font-size:.95rem;margin-block:10px}',
  '.cc-col-timer{font-weight:800;font-size:1.3rem;color:#065a60;font-variant-numeric:tabular-nums}',
  '.cc-col-timer.cc-col-over{color:#b3261e}',
  '.cc-col-progress{height:10px;background:#e8f0f1;border-radius:99px;overflow:hidden;margin-block:10px}',
  '.cc-col-progress>i{display:block;height:100%;background:#065a60;transition:width .3s}',
  '.cc-col-row{display:flex;flex-wrap:wrap;gap:10px;margin-block:14px}',
  '.cc-col-btn{display:inline-block;background:#065a60;color:#fff;font:inherit;font-weight:700;padding:12px 18px;border-radius:999px;border:2px solid #065a60;cursor:pointer;min-height:48px}',
  '.cc-col-btn.cc-col-secondary{background:#fff;color:#065a60}',
  '.cc-col-btn.cc-col-danger{background:#fff;color:#b3261e;border-color:#b3261e}',
  '.cc-col-btn:disabled{opacity:.5;cursor:not-allowed}',
  '.cc-col-note{background:#fff7e0;border:1px solid #ecd28a;border-radius:12px;padding:12px 14px;margin-block:12px}',
  '.cc-col-model{background:#eef6f6;border-inline-start:5px solid #065a60;border-radius:8px;padding:12px 14px;margin-block:12px}',
  '.cc-col-check{display:grid;gap:10px;margin-block:12px}',
  '.cc-col-check label{display:flex;gap:10px;align-items:flex-start;background:#f7fbfb;border:1px solid #d7e3e6;border-radius:12px;padding:12px;cursor:pointer}',
  '.cc-col-check input{width:22px;height:22px;flex:0 0 auto;margin-block-start:2px}',
  '.cc-col-score{font-size:1.15rem;font-weight:800;color:#065a60}',
  '.cc-col-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
  '.cc-col ul{padding-inline-start:1.3em}',
  '.cc-col fieldset{border:0;padding:0;margin:0}',
  '.cc-col legend{font-weight:800;font-size:1.05rem;padding:0;margin-block-end:6px}'
].join('\n');

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function injectStyle() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('cc-col-style')) return;
  var style = document.createElement('style');
  style.id = 'cc-col-style';
  style.textContent = CSS;
  document.head.appendChild(style);
}

function init(container) {
  if (typeof document === 'undefined') return null;
  var root = typeof container === 'string' ? document.querySelector(container) : container;
  if (!root) return null;
  injectStyle();

  var state = { obiettivo: 'rsa', ruolo: 'oss', indice: 0, risposte: {} };
  var ripristinato = false;
  try {
    var salvato = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || 'null');
    if (salvato && typeof salvato === 'object') {
      if (OBIETTIVI.some(function (o) { return o.id === salvato.obiettivo; })) state.obiettivo = salvato.obiettivo;
      if (RUOLI.some(function (r) { return r.id === salvato.ruolo; })) state.ruolo = salvato.ruolo;
      if (typeof salvato.indice === 'number') state.indice = Math.max(0, Math.floor(salvato.indice));
      if (salvato.risposte && typeof salvato.risposte === 'object') state.risposte = salvato.risposte;
      ripristinato = Object.keys(state.risposte).length > 0;
    }
  } catch (e) { /* localStorage non disponibile: si continua senza salvataggio */ }

  var fase = 'risposta'; /* risposta | valutazione | riepilogo */
  var timerId = null;
  var riconoscimento = null;
  var ascoltando = false;

  function salva() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) { /* quota o privacy mode: l’allenamento continua in memoria */ }
  }
  function coda() { return filtraDomande(state.obiettivo, state.ruolo); }
  function corrente() {
    var lista = coda();
    if (!lista.length) return null;
    if (state.indice >= lista.length) state.indice = lista.length - 1;
    return lista[state.indice];
  }
  function bozza(domanda) {
    if (!state.risposte[domanda.id]) {
      state.risposte[domanda.id] = { testo: '', secondi: 0, checklist: {}, valutata: false };
    }
    var b = state.risposte[domanda.id];
    if (!b.checklist) b.checklist = {};
    return b;
  }
  function annuncia(msg) {
    var live = root.querySelector('.cc-col-live');
    if (live) live.textContent = msg;
  }
  function fermaTimer() {
    if (timerId) { window.clearInterval(timerId); timerId = null; }
  }
  function fermaVoce() {
    if (riconoscimento && ascoltando) {
      try { riconoscimento.stop(); } catch (e) { /* già fermo */ }
    }
    ascoltando = false;
  }

  function opzioni(lista, selezionato) {
    return lista.map(function (o) {
      return '<option value="' + esc(o.id) + '"' + (o.id === selezionato ? ' selected' : '') + '>' + esc(o.label) + '</option>';
    }).join('');
  }

  function render(focusTitolo) {
    fermaTimer();
    fermaVoce();
    var lista = coda();
    var domanda = corrente();
    var risposteCorrenti = {};
    lista.forEach(function (d) { if (state.risposte[d.id]) risposteCorrenti[d.id] = state.risposte[d.id]; });
    var sessione = punteggioSessione(risposteCorrenti, lista.length);
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;

    var html = '<div class="cc-col">';
    html += '<div class="cc-col-live cc-col-sr" aria-live="polite" role="status"></div>';
    html += '<div class="cc-col-card"><div class="cc-col-grid">';
    html += '<div><label class="cc-col-label" for="cc-col-obiettivo">Obiettivo del colloquio</label>'
      + '<select id="cc-col-obiettivo">' + opzioni(OBIETTIVI, state.obiettivo) + '</select></div>';
    html += '<div><label class="cc-col-label" for="cc-col-ruolo">Il tuo ruolo</label>'
      + '<select id="cc-col-ruolo">' + opzioni(RUOLI, state.ruolo) + '</select></div>';
    html += '</div>';
    html += '<p class="cc-col-meta"><span><strong>' + lista.length + '</strong> domande per questo obiettivo e ruolo</span>'
      + '<span>Valutate: <strong>' + sessione.risposteValutate + '</strong></span>'
      + (sessione.risposteValutate ? '<span>Punteggio medio: <strong>' + String(sessione.media).replace('.', ',') + '/10</strong></span>' : '')
      + '</p>';
    if (ripristinato) html += '<p class="cc-col-meta">Progresso ripristinato da questo dispositivo. Le risposte non lasciano il tuo telefono o computer.</p>';
    html += '<div class="cc-col-row">'
      + '<button type="button" class="cc-col-btn cc-col-secondary" data-cc="riepilogo">Punteggio e piano di miglioramento</button>'
      + '<button type="button" class="cc-col-btn cc-col-danger" data-cc="ricomincia">Ricomincia da zero</button>'
      + '</div></div>';

    if (fase === 'riepilogo' || !domanda) {
      html += renderRiepilogo(lista, sessione);
    } else {
      html += renderDomanda(domanda, lista, !!SR);
    }
    html += '</div>';
    root.innerHTML = html;
    collegaEventi(domanda, lista);
    if (focusTitolo) {
      var titolo = root.querySelector('[data-cc-titolo]');
      if (titolo) titolo.focus();
    }
  }

  function renderDomanda(domanda, lista, voceDisponibile) {
    var b = bozza(domanda);
    var parole = contaParole(b.testo);
    var pct = lista.length ? Math.round(((state.indice + 1) / lista.length) * 100) : 0;
    var html = '<div class="cc-col-card">';
    html += '<span class="cc-col-badge">' + esc(domanda.tema) + '</span> '
      + '<span class="cc-col-meta">Domanda ' + (state.indice + 1) + ' di ' + lista.length + '</span>';
    html += '<div class="cc-col-progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + lista.length
      + '" aria-valuenow="' + (state.indice + 1) + '" aria-label="Avanzamento simulazione"><i style="width:' + pct + '%"></i></div>';
    html += '<h3 class="cc-col-domanda" data-cc-titolo tabindex="-1">' + esc(domanda.domanda) + '</h3>';
    html += '<p>Consiglio: rispondi ad alta voce o scrivi in circa <strong>90 secondi</strong> (40–200 parole). '
      + 'Struttura utile: esempio concreto → sicurezza → privacy → chi avvisi → risultato.</p>';
    html += '<div class="cc-col-meta"><span class="cc-col-timer' + (b.secondi > SECONDI_CONSIGLIATI ? ' cc-col-over' : '')
      + '" role="timer" aria-label="Tempo usato per questa risposta" data-cc-timer>' + formatTempo(b.secondi) + ' / ' + formatTempo(SECONDI_CONSIGLIATI) + '</span>'
      + '<span data-cc-parole>' + parole + ' parole</span>'
      + (b.valutata ? '<span>Già autovalutata: puoi modificarla</span>' : '') + '</div>';
    html += '<div class="cc-col-row">'
      + '<button type="button" class="cc-col-btn" data-cc="timer">Avvia timer</button>'
      + '<button type="button" class="cc-col-btn cc-col-secondary" data-cc="timer-reset">Azzera timer</button>'
      + '</div>';
    html += '<label class="cc-col-label" for="cc-col-risposta">La tua risposta (resta solo su questo dispositivo)</label>'
      + '<textarea id="cc-col-risposta" placeholder="Scrivi qui la risposta come la diresti al colloquio…">' + esc(b.testo) + '</textarea>';
    if (voceDisponibile) {
      html += '<div class="cc-col-note"><strong>Dettatura facoltativa:</strong> il pulsante qui sotto usa il riconoscimento vocale del tuo browser. '
        + 'Noi non riceviamo né inviamo l’audio, ma il browser potrebbe elaborarlo secondo le sue regole e quelle del suo fornitore. '
        + 'Se non sei d’accordo, scrivi a mano.'
        + '<div class="cc-col-row"><button type="button" class="cc-col-btn cc-col-secondary" data-cc="voce" aria-pressed="false">Detta la risposta</button></div></div>';
    }
    if (fase === 'risposta') {
      html += '<div class="cc-col-row">'
        + '<button type="button" class="cc-col-btn" data-cc="valuta">Ho risposto: autovalutazione</button>'
        + (state.indice > 0 ? '<button type="button" class="cc-col-btn cc-col-secondary" data-cc="indietro">Domanda precedente</button>' : '')
        + '<button type="button" class="cc-col-btn cc-col-secondary" data-cc="salta">Salta domanda</button>'
        + '</div>';
    } else {
      html += renderValutazione(domanda, b);
    }
    html += '</div>';
    return html;
  }

  function renderValutazione(domanda, b) {
    var punti = punteggioRisposta({ checklist: b.checklist, testo: b.testo, secondi: b.secondi });
    var html = '<fieldset><legend>Autovalutazione guidata: nella tua risposta c’era…</legend><div class="cc-col-check">';
    CHECKLIST.forEach(function (item) {
      html += '<label><input type="checkbox" data-cc-check="' + esc(item.id) + '"' + (b.checklist[item.id] ? ' checked' : '') + '>'
        + '<span><strong>' + esc(item.label) + '</strong><br>' + esc(item.aiuto) + '</span></label>';
    });
    html += '</div></fieldset>';
    html += '<p class="cc-col-score" data-cc-punti>Punteggio di questa risposta: ' + punti.totale + '/10</p>'
      + '<p class="cc-col-meta"><span>Checklist ' + punti.checklist + '/5</span>'
      + '<span>Lunghezza ' + punti.puntiParole + '/3 (' + punti.parole + ' parole)</span>'
      + '<span>Tempo ' + punti.puntiTempo + '/2 (' + formatTempo(punti.secondi) + ')</span></p>'
      + '<p>È un punteggio di allenamento basato sulla tua autovalutazione, non un giudizio di un datore di lavoro.</p>';
    html += '<div class="cc-col-model"><strong>Esempio di risposta breve (adattalo alla tua esperienza vera):</strong><p>' + esc(domanda.modello) + '</p></div>';
    html += '<p><strong>Errori da evitare su questa domanda:</strong></p><ul>'
      + domanda.errori.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul>';
    html += '<div class="cc-col-row">'
      + '<button type="button" class="cc-col-btn" data-cc="prossima">Salva e vai alla prossima</button>'
      + '<button type="button" class="cc-col-btn cc-col-secondary" data-cc="modifica">Modifica la risposta</button>'
      + '</div>';
    return html;
  }

  function renderRiepilogo(lista, sessione) {
    var html = '<div class="cc-col-card"><h3 class="cc-col-domanda" data-cc-titolo tabindex="-1">Punteggio della sessione e piano di miglioramento</h3>';
    if (!sessione.risposteValutate) {
      html += '<p>Non hai ancora autovalutato nessuna risposta per questo obiettivo e ruolo.</p>';
    } else {
      html += '<p class="cc-col-score">' + String(sessione.media).replace('.', ',') + '/10 di media · '
        + sessione.percentuale + '% · ' + sessione.risposteValutate + ' risposte valutate su ' + lista.length + ' domande</p>';
      html += '<ul>' + CHECKLIST.map(function (item) {
        var c = sessione.perChecklist[item.id];
        return '<li><strong>' + esc(item.label) + ':</strong> presente in ' + c.si + ' risposte su ' + c.totale + ' (' + c.percentuale + '%)</li>';
      }).join('') + '</ul>';
      var valutate = lista.filter(function (d) {
        var r = state.risposte[d.id];
        return r && r.valutata;
      });
      if (valutate.length) {
        html += '<p><strong>Le tue risposte valutate:</strong></p><ul>' + valutate.map(function (d) {
          var r = state.risposte[d.id];
          var p = punteggioRisposta(r);
          return '<li>' + esc(d.tema) + ' — ' + p.totale + '/10 (' + p.parole + ' parole, ' + formatTempo(p.secondi) + ')</li>';
        }).join('') + '</ul>';
      }
    }
    html += '<p><strong>Il tuo piano di miglioramento (calcolato solo sul dispositivo):</strong></p><ul>'
      + pianoMiglioramento(sessione).map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>';
    html += '<p>Allenarsi aiuta a rispondere con più ordine e sicurezza, ma nessun simulatore può garantire un’assunzione: contano titolo, esperienza, disponibilità reale e le regole della selezione.</p>';
    html += '<div class="cc-col-row">'
      + '<button type="button" class="cc-col-btn" data-cc="continua">Continua l’allenamento</button>'
      + '<button type="button" class="cc-col-btn cc-col-danger" data-cc="ricomincia">Ricomincia da zero</button>'
      + '</div></div>';
    return html;
  }

  function aggiornaPuntiValutazione(domanda) {
    var b = bozza(domanda);
    var punti = punteggioRisposta({ checklist: b.checklist, testo: b.testo, secondi: b.secondi });
    var el = root.querySelector('[data-cc-punti]');
    if (el) el.textContent = 'Punteggio di questa risposta: ' + punti.totale + '/10';
  }

  function collegaEventi(domanda, lista) {
    var selObiettivo = root.querySelector('#cc-col-obiettivo');
    var selRuolo = root.querySelector('#cc-col-ruolo');
    if (selObiettivo) selObiettivo.addEventListener('change', function () {
      state.obiettivo = selObiettivo.value; state.indice = 0; fase = 'risposta'; salva(); render(true);
      annuncia('Obiettivo cambiato. Nuova lista di domande.');
    });
    if (selRuolo) selRuolo.addEventListener('change', function () {
      state.ruolo = selRuolo.value; state.indice = 0; fase = 'risposta'; salva(); render(true);
      annuncia('Ruolo cambiato. Nuova lista di domande.');
    });

    var area = root.querySelector('#cc-col-risposta');
    if (area && domanda) {
      area.addEventListener('input', function () {
        var b = bozza(domanda);
        b.testo = area.value;
        var contatore = root.querySelector('[data-cc-parole]');
        if (contatore) contatore.textContent = contaParole(b.testo) + ' parole';
        salva();
        aggiornaPuntiValutazione(domanda);
      });
    }

    root.querySelectorAll('[data-cc-check]').forEach(function (box) {
      box.addEventListener('change', function () {
        if (!domanda) return;
        bozza(domanda).checklist[box.getAttribute('data-cc-check')] = box.checked;
        salva();
        aggiornaPuntiValutazione(domanda);
      });
    });

    root.querySelectorAll('[data-cc]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var azione = btn.getAttribute('data-cc');
        if (azione === 'ricomincia') {
          if (window.confirm && !window.confirm('Cancellare risposte e progresso salvati su questo dispositivo e ricominciare?')) return;
          state.risposte = {}; state.indice = 0; fase = 'risposta'; ripristinato = false;
          try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* niente da cancellare */ }
          salva(); render(true); annuncia('Progresso cancellato. Si ricomincia da zero.');
          return;
        }
        if (azione === 'riepilogo') { fase = 'riepilogo'; salva(); render(true); return; }
        if (azione === 'continua') { fase = 'risposta'; render(true); return; }
        if (!domanda) return;
        var b = bozza(domanda);

        if (azione === 'timer') {
          if (timerId) {
            fermaTimer();
            btn.textContent = 'Riprendi timer';
            salva();
            annuncia('Timer in pausa a ' + formatTempo(b.secondi) + '.');
          } else {
            btn.textContent = 'Pausa timer';
            annuncia('Timer avviato. Tempo consigliato: 90 secondi.');
            timerId = window.setInterval(function () {
              b.secondi += 1;
              var display = root.querySelector('[data-cc-timer]');
              if (display) {
                display.textContent = formatTempo(b.secondi) + ' / ' + formatTempo(SECONDI_CONSIGLIATI);
                if (b.secondi > SECONDI_CONSIGLIATI) display.classList.add('cc-col-over');
              }
              if (b.secondi === SECONDI_CONSIGLIATI) annuncia('Novanta secondi raggiunti: prova a chiudere la risposta.');
              if (b.secondi % 10 === 0) salva();
            }, 1000);
          }
          return;
        }
        if (azione === 'timer-reset') {
          fermaTimer(); b.secondi = 0; salva(); render(false);
          annuncia('Timer azzerato.');
          return;
        }
        if (azione === 'voce') { gestisciVoce(btn, domanda); return; }
        if (azione === 'valuta') {
          fermaTimer(); fermaVoce(); fase = 'valutazione'; salva(); render(true);
          annuncia('Autovalutazione: spunta ciò che era presente nella tua risposta.');
          return;
        }
        if (azione === 'modifica') { fase = 'risposta'; render(false); return; }
        if (azione === 'indietro') {
          state.indice = Math.max(0, state.indice - 1); fase = 'risposta'; salva(); render(true);
          return;
        }
        if (azione === 'salta') {
          if (state.indice >= lista.length - 1) { fase = 'riepilogo'; }
          else { state.indice += 1; fase = 'risposta'; }
          salva(); render(true);
          return;
        }
        if (azione === 'prossima') {
          b.valutata = true;
          if (state.indice >= lista.length - 1) { fase = 'riepilogo'; }
          else { state.indice += 1; fase = 'risposta'; }
          salva(); render(true);
          annuncia(fase === 'riepilogo' ? 'Simulazione completata: ecco punteggio e piano.' : 'Risposta salvata sul dispositivo. Prossima domanda.');
        }
      });
    });
  }

  function gestisciVoce(btn, domanda) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { annuncia('Dettatura non disponibile in questo browser.'); return; }
    if (ascoltando && riconoscimento) {
      fermaVoce();
      btn.textContent = 'Detta la risposta';
      btn.setAttribute('aria-pressed', 'false');
      annuncia('Dettatura fermata.');
      return;
    }
    riconoscimento = new SR();
    riconoscimento.lang = 'it-IT';
    riconoscimento.interimResults = false;
    riconoscimento.continuous = false;
    riconoscimento.onresult = function (event) {
      var testo = '';
      for (var i = event.resultIndex; i < event.results.length; i += 1) {
        if (event.results[i].isFinal) testo += event.results[i][0].transcript;
      }
      if (testo) {
        var b = bozza(domanda);
        b.testo = (b.testo ? b.testo.replace(/\s+$/, '') + ' ' : '') + testo.trim();
        var area = root.querySelector('#cc-col-risposta');
        if (area) area.value = b.testo;
        var contatore = root.querySelector('[data-cc-parole]');
        if (contatore) contatore.textContent = contaParole(b.testo) + ' parole';
        salva();
        annuncia('Testo dettato aggiunto alla risposta. Rileggilo prima dell’autovalutazione.');
      }
    };
    riconoscimento.onerror = function () {
      ascoltando = false;
      btn.textContent = 'Detta la risposta';
      btn.setAttribute('aria-pressed', 'false');
      annuncia('Dettatura non riuscita: puoi scrivere la risposta a mano.');
    };
    riconoscimento.onend = function () {
      ascoltando = false;
      btn.textContent = 'Detta la risposta';
      btn.setAttribute('aria-pressed', 'false');
    };
    try {
      riconoscimento.start();
      ascoltando = true;
      btn.textContent = 'Ferma dettatura';
      btn.setAttribute('aria-pressed', 'true');
      annuncia('Dettatura avviata: parla ora.');
    } catch (e) {
      annuncia('Dettatura non avviata: puoi scrivere la risposta a mano.');
    }
  }

  render(false);
  return { getState: function () { return state; } };
}

var api = {
  init: init,
  DOMANDE: DOMANDE,
  OBIETTIVI: OBIETTIVI,
  RUOLI: RUOLI,
  CHECKLIST: CHECKLIST,
  SECONDI_CONSIGLIATI: SECONDI_CONSIGLIATI,
  contaParole: contaParole,
  filtraDomande: filtraDomande,
  puntiParole: puntiParole,
  puntiTempo: puntiTempo,
  punteggioRisposta: punteggioRisposta,
  punteggioSessione: punteggioSessione,
  pianoMiglioramento: pianoMiglioramento,
  formatTempo: formatTempo
};

if (typeof window !== 'undefined') window.ConcorsoCareColloquio = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
