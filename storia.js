/* ConcorsoCare — «Il turno che non dimentico»: compositore storie anonimo.
   Tutto locale: nessun invio a server, bozza solo in localStorage del dispositivo.
   API per test: window.ConcorsoCareStoria = { TEMI, SPUNTI, temaSettimana,
   controlloPrivacy, contaParole, testoCartolina, disegnaCartolina } */
(function () {
  'use strict';
  var KEY = 'concorsocare-storia-bozza';
  var TEMI = [
    'La prima notte',
    'Il paziente che mi ha insegnato',
    'Quando ho pensato di mollare',
    'Un grazie inaspettato',
    'La collega che mi ha salvato il turno',
    'Quello che nessuno vede',
    'Il giorno del concorso',
    'Una famiglia, una promessa'
  ];
  var SPUNTI = [
    'Era notte fonda e in corsia si sentiva solo…',
    'Non dimenticherò mai quando quella persona mi ha detto…',
    'Avevo le mani che tremavano, poi…',
    'Nessuno se n\u2019è accorto, ma quel giorno…',
    'Stavo per mollare tutto, finché…',
    'Mi ha guardato e, senza parlare, mi ha insegnato…',
    'Il turno era finito da un pezzo, ma io sono rimasto/a perché…',
    'Se potessi tornare a quel giorno, direi a me stesso/a…'
  ];
  function temaSettimana(data) {
    var d = data ? new Date(data) : new Date();
    var inizio = Date.UTC(d.getUTCFullYear(), 0, 1);
    var settimana = Math.floor((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - inizio) / 604800000);
    return TEMI[settimana % TEMI.length];
  }
  function contaParole(t) {
    var m = String(t || '').trim().match(/\S+/g);
    return m ? m.length : 0;
  }
  /* Controllo privacy locale e prudente: segnala possibili identificatori.
     Non è una garanzia: la checklist umana resta obbligatoria. */
  function controlloPrivacy(testo) {
    var t = String(testo || '');
    var avvisi = [];
    if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(t)) avvisi.push('Sembra esserci un indirizzo email: rimuovilo.');
    if (/(?:\+?39[\s.-]?)?(?:3\d{2}[\s.-]?\d{6,7}|0\d{1,3}[\s.-]?\d{5,8})\b/.test(t)) avvisi.push('Sembra esserci un numero di telefono: rimuovilo.');
    if (/\b[A-Z]{6}\d{2}[A-Z]\d{2}[A-Z]\d{3}[A-Z]\b/i.test(t)) avvisi.push('Sembra esserci un codice fiscale: rimuovilo subito.');
    if (/\b\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4}\b/.test(t) || /\b\d{1,2}\s+(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)\s+\d{4}\b/i.test(t)) avvisi.push('C\u2019è una data precisa: rendila generica (es. «una notte d\u2019inverno»).');
    if (/\b(ospedale|clinica|RSA|casa di riposo|reparto|pronto soccorso)\s+([Dd]i|[Dd]el|[Dd]ella|[Ss]an|[Ss]anta|[Ss]anto)\s+[A-ZÀ-Þ][a-zà-ÿ]+/.test(t)) avvisi.push('Potresti aver nominato una struttura riconoscibile: togli nome e città.');
    if (/\b(sig\.?ra?|signor|signora|dott\.?|dottor|dottoressa|infermier[ae]|collega|paziente)\s+[A-ZÀ-Þ][a-zà-ÿ]{2,}\b/.test(t)) avvisi.push('Potrebbe esserci il nome di una persona: usa solo «una paziente», «un collega».');
    if (/\b(stanza|letto|box)\s+(n\.?\s*)?\d{1,3}\b/i.test(t)) avvisi.push('Numero di stanza/letto: può identificare, rimuovilo.');
    if (/https?:\/\/|www\./i.test(t)) avvisi.push('C\u2019è un link: rimuovilo dalla storia.');
    return avvisi;
  }
  function testoCartolina(s) {
    return '🌙 IL TURNO CHE NON DIMENTICO\n«' + (s.titolo || 'Senza titolo') + '»\n' +
      (s.ruolo || '') + (s.categoria ? ' · ' + s.categoria : '') + '\n\n' +
      (s.testo || '') + '\n\n— Storia anonima da ConcorsoCare\nconcorsi-oss-infermieri.it';
  }
  function wrap(ctx, text, x, y, maxW, lh, maxLines) {
    var words = String(text).split(/\s+/), line = '', lines = 0;
    for (var i = 0; i < words.length; i++) {
      var prova = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(prova).width > maxW && line) {
        ctx.fillText(line, x, y); y += lh; lines++; line = words[i];
        if (lines >= maxLines) { ctx.fillText(line + '…', x, y); return y + lh; }
      } else line = prova;
    }
    if (line) { ctx.fillText(line, x, y); y += lh; }
    return y;
  }
  function disegnaCartolina(canvas, s) {
    var ctx = canvas.getContext('2d');
    var W = canvas.width, H = canvas.height;
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#06333d'); g.addColorStop(1, '#065a60');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f4b942'; ctx.fillRect(0, 0, W, 18);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4b942'; ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('🌙 Il turno che non dimentico', W / 2, 110);
    ctx.fillStyle = '#ffffff'; ctx.font = 'italic bold 52px Georgia, serif';
    var y = wrap(ctx, '«' + (s.titolo || 'Senza titolo') + '»', W / 2, 200, W - 140, 62, 2);
    ctx.font = '30px Arial, sans-serif'; ctx.fillStyle = '#cfe8ea';
    ctx.fillText(((s.ruolo || '') + (s.categoria ? ' · ' + s.categoria : '')), W / 2, y + 16);
    ctx.fillStyle = '#ffffff'; ctx.font = '36px Georgia, serif';
    wrap(ctx, s.testo || '', W / 2, y + 110, W - 160, 50, 14);
    ctx.font = 'bold 30px Arial, sans-serif'; ctx.fillStyle = '#f4b942';
    ctx.fillText('Storia anonima · ConcorsoCare', W / 2, H - 90);
    ctx.font = '28px Arial, sans-serif'; ctx.fillStyle = '#cfe8ea';
    ctx.fillText('concorsi-oss-infermieri.it', W / 2, H - 48);
    return canvas;
  }
  function init() {
    var root = document.getElementById('storia-app');
    if (!root) return;
    root.innerHTML =
      '<div class="storia-tema"><span class="badge">Tema della settimana</span>' +
      '<p class="storia-tema-titolo" id="storia-tema"></p>' +
      '<button type="button" class="btn secondary" id="storia-spunto">✍️ Dammi un inizio</button> ' +
      '<span id="storia-spunto-out" aria-live="polite"></span></div>' +
      '<div class="storia-form">' +
      '<label>Chi racconta <select id="storia-ruolo"><option>OSS</option><option>Infermiere/a</option><option>Studente</option><option>Famiglia</option></select></label>' +
      '<label>Tono <select id="storia-categoria"><option>Commovente</option><option>Difficile</option><option>Speranza</option><option>Ingiustizia</option><option>Divertente (senza ridicolizzare nessuno)</option></select></label>' +
      '<label>Titolo <input id="storia-titolo" maxlength="80" placeholder="Es. La prima notte"></label>' +
      '<label>La tua storia <textarea id="storia-testo" rows="8" maxlength="3000" placeholder="Racconta senza nomi: niente pazienti, colleghi, ospedali o date precise."></textarea></label>' +
      '<p class="small"><span id="storia-parole">0</span> parole · bozza salvata solo su questo dispositivo, mai inviata.</p>' +
      '<div id="storia-privacy" aria-live="polite"></div>' +
      '<fieldset class="storia-check"><legend>Prima di condividere, conferma:</legend>' +
      '<label><input type="checkbox" class="storia-ok"> Nessun nome di pazienti, colleghi o familiari</label>' +
      '<label><input type="checkbox" class="storia-ok"> Nessun ospedale, reparto, città o data precisa</label>' +
      '<label><input type="checkbox" class="storia-ok"> Nessuna foto e nessun dettaglio che renda riconoscibile qualcuno</label></fieldset>' +
      '<p><button type="button" class="btn" id="storia-copia">📋 Copia testo</button> ' +
      '<button type="button" class="btn" id="storia-png">🖼️ Scarica cartolina</button> ' +
      '<button type="button" class="btn secondary" id="storia-condividi">Condividi</button> ' +
      '<button type="button" class="btn secondary" id="storia-cancella">Cancella bozza</button></p>' +
      '<p class="small" id="storia-msg" aria-live="polite"></p>' +
      '<canvas id="storia-canvas" width="1080" height="1350" hidden></canvas></div>';
    var $ = function (id) { return document.getElementById(id); };
    $('storia-tema').textContent = '«' + temaSettimana() + '»';
    var campi = ['storia-ruolo', 'storia-categoria', 'storia-titolo', 'storia-testo'];
    function leggi() {
      return { ruolo: $('storia-ruolo').value, categoria: $('storia-categoria').value,
        titolo: $('storia-titolo').value.trim(), testo: $('storia-testo').value.trim() };
    }
    function aggiorna() {
      var s = leggi();
      $('storia-parole').textContent = contaParole(s.testo);
      var avvisi = controlloPrivacy(s.titolo + ' ' + s.testo);
      $('storia-privacy').innerHTML = avvisi.length
        ? '<p class="storia-alert">⚠️ Controllo privacy: ' + avvisi.join(' ') + '</p>'
        : (s.testo ? '<p class="storia-ok-msg">✅ Nessun identificatore evidente trovato. Ricontrolla comunque la checklist.</p>' : '');
      try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
      return avvisi;
    }
    try {
      var bozza = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (bozza) { $('storia-ruolo').value = bozza.ruolo || 'OSS'; $('storia-categoria').value = bozza.categoria || 'Commovente';
        $('storia-titolo').value = bozza.titolo || ''; $('storia-testo').value = bozza.testo || ''; }
    } catch (e) {}
    campi.forEach(function (id) { $(id).addEventListener('input', aggiorna); $(id).addEventListener('change', aggiorna); });
    aggiorna();
    $('storia-spunto').addEventListener('click', function () {
      var sp = SPUNTI[Math.floor(Math.random() * SPUNTI.length)];
      $('storia-spunto-out').textContent = sp;
      if (!$('storia-testo').value.trim()) { $('storia-testo').value = sp + ' '; aggiorna(); $('storia-testo').focus(); }
    });
    function pronto() {
      var s = leggi();
      if (!s.testo || contaParole(s.testo) < 15) { $('storia-msg').textContent = 'Scrivi almeno una quindicina di parole: la tua storia merita spazio.'; return null; }
      if (controlloPrivacy(s.titolo + ' ' + s.testo).length) { $('storia-msg').textContent = 'Prima correggi gli avvisi privacy qui sopra.'; return null; }
      var ok = root.querySelectorAll('.storia-ok');
      for (var i = 0; i < ok.length; i++) if (!ok[i].checked) { $('storia-msg').textContent = 'Conferma le tre caselle privacy prima di condividere.'; return null; }
      return s;
    }
    $('storia-copia').addEventListener('click', function () {
      var s = pronto(); if (!s) return;
      var t = testoCartolina(s);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(function () { $('storia-msg').textContent = 'Testo copiato: incollalo dove vuoi tu.'; });
      } else { $('storia-msg').textContent = t; }
    });
    $('storia-png').addEventListener('click', function () {
      var s = pronto(); if (!s) return;
      var canvas = disegnaCartolina($('storia-canvas'), s);
      var a = document.createElement('a');
      a.download = 'il-turno-che-non-dimentico.png';
      a.href = canvas.toDataURL('image/png');
      document.body.appendChild(a); a.click(); a.remove();
      $('storia-msg').textContent = 'Cartolina scaricata: condividila tu, quando e dove vuoi.';
    });
    $('storia-condividi').addEventListener('click', function () {
      var s = pronto(); if (!s) return;
      var t = testoCartolina(s);
      if (navigator.share) { navigator.share({ title: 'Il turno che non dimentico', text: t }).catch(function () {}); }
      else { $('storia-msg').textContent = 'Condivisione diretta non disponibile su questo dispositivo: usa Copia testo o Scarica cartolina.'; }
    });
    $('storia-cancella').addEventListener('click', function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      $('storia-titolo').value = ''; $('storia-testo').value = ''; aggiorna();
      $('storia-msg').textContent = 'Bozza cancellata da questo dispositivo.';
    });
  }
  var api = { TEMI: TEMI, SPUNTI: SPUNTI, temaSettimana: temaSettimana,
    controlloPrivacy: controlloPrivacy, contaParole: contaParole,
    testoCartolina: testoCartolina, disegnaCartolina: disegnaCartolina };
  if (typeof window !== 'undefined') window.ConcorsoCareStoria = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }
})();
