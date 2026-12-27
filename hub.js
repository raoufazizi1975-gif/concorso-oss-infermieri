/* ConcorsoCare — homepage hub a card + sezione Servizi (prototipo).
   Dettagli chiusi di default, aperti solo al clic sulla card.
   Senza JavaScript le sezioni restano visibili (progressive enhancement). */
(function () {
  'use strict';
  var HUB_ID = 'hub';
  function sections() {
    return Array.prototype.slice.call(
      document.querySelectorAll('main > section[id]:not(#hub)'));
  }
  function closeAll() {
    sections().forEach(function (s) {
      s.classList.add('detail-closed');
      s.setAttribute('aria-hidden', 'true');
    });
    var hub = document.getElementById(HUB_ID);
    if (hub) hub.classList.remove('detail-closed');
  }
  function openSection(id, push) {
    var target = document.getElementById(id);
    if (!target || id === HUB_ID) { closeAll(); return false; }
    closeAll();
    target.classList.remove('detail-closed');
    target.removeAttribute('aria-hidden');
    var hub = document.getElementById(HUB_ID);
    if (hub) hub.classList.add('detail-closed');
    if (push !== false && window.history && history.replaceState) {
      history.replaceState(null, '', '#' + id);
    }
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    var h = target.querySelector('h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    return true;
  }
  function backHome() {
    closeAll();
    if (window.history && history.replaceState) history.replaceState(null, '', '#hub');
    var hub = document.getElementById(HUB_ID);
    if (hub) hub.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function init() {
    sections().forEach(function (s) {
      if (!s.querySelector('.back-home')) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn secondary back-home';
        b.textContent = '← Torna alle card';
        b.addEventListener('click', backHome);
        s.insertBefore(b, s.firstChild);
      }
    });
    document.addEventListener('click', function (ev) {
      var card = ev.target.closest ? ev.target.closest('[data-open]') : null;
      if (card) { ev.preventDefault(); openSection(card.getAttribute('data-open')); return; }
      var a = ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var id = a.getAttribute('href').slice(1);
      if (!id || id === HUB_ID) { ev.preventDefault(); backHome(); return; }
      var el = document.getElementById(id);
      if (el && el.tagName === 'SECTION') { ev.preventDefault(); openSection(id); }
      else if (el) {
        var sec = el.closest ? el.closest('section[id]') : null;
        if (sec && sec.id !== HUB_ID) { ev.preventDefault(); openSection(sec.id); }
      }
    });
    /* Filtri schede esempio Servizi */
    var tipo = document.getElementById('servizi-tipo');
    var citta = document.getElementById('servizi-citta');
    function filtraServizi() {
      var t = tipo ? tipo.value : '';
      var c = citta ? citta.value : '';
      var visibili = 0;
      document.querySelectorAll('.servizio-esempio').forEach(function (card) {
        var ok = (!t || card.getAttribute('data-tipo') === t) &&
                 (!c || card.getAttribute('data-citta') === c);
        card.classList.toggle('compact-hidden', !ok);
        if (ok) visibili++;
      });
      var out = document.getElementById('servizi-count');
      if (out) out.textContent = visibili + ' schede di esempio (dimostrative, non persone reali)';
    }
    if (tipo) tipo.addEventListener('change', filtraServizi);
    if (citta) citta.addEventListener('change', filtraServizi);
    filtraServizi();
    var hash = (location.hash || '').slice(1);
    if (hash && document.getElementById(hash) &&
        document.getElementById(hash).tagName === 'SECTION' && hash !== HUB_ID) {
      openSection(hash, false);
    } else {
      closeAll();
    }
  }
  /* Dopo DOMContentLoaded: strumenti-unici.js inietta la sua sezione
     in quell'evento (registrato prima, ordine script) e deve nascere chiusa. */
  if (document.readyState !== 'complete') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
  window.ConcorsoCareHub = { openSection: openSection, backHome: backHome, closeAll: closeAll };
})();
