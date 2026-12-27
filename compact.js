/* ConcorsoCare — home compatta: card, "Mostra tutti", dettagli espandibili.
   Non rimuove contenuti: li raggruppa e li rende espandibili sul posto.
   Regole di stato: quando una lista viene ri-renderizzata dai filtri, il
   limite riparte da capo (collassato) con un pulsante nuovo e coerente;
   il pulsante non deve mai riferirsi a card vecchie già sostituite. */
(function () {
  'use strict';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function figliElemento(grid) {
    return Array.prototype.slice.call(grid.children).filter(function (c) {
      return c.nodeType === 1 && !c.classList.contains('show-more-row');
    });
  }
  function rimuoviRigaMostra(grid) {
    var next = grid.nextElementSibling;
    if (next && next.classList.contains('show-more-row')) next.remove();
  }

  /* --- Pulsante Mostra tutti / Mostra meno per griglie lunghe --- */
  function limitGrid(grid, max, label) {
    if (!grid || !grid.parentNode) return;
    rimuoviRigaMostra(grid);
    var items = figliElemento(grid);
    items.forEach(function (it) { it.classList.remove('compact-hidden'); });
    if (items.length <= max) return;
    var expanded = false;
    var row = el('div', 'show-more-row');
    var btn = el('button', 'btn secondary show-more-btn', 'Mostra tutti');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    if (grid.id) btn.setAttribute('aria-controls', grid.id);
    row.appendChild(btn);
    grid.parentNode.insertBefore(row, grid.nextSibling);
    function apply() {
      items.forEach(function (it, i) {
        it.classList.toggle('compact-hidden', !expanded && i >= max);
      });
      btn.textContent = expanded ? 'Mostra meno' : 'Mostra tutti (' + items.length + ')';
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      btn.setAttribute('aria-label', expanded
        ? 'Mostra meno elementi'
        : (label || 'Mostra tutti gli elementi') + ': ' + items.length + ' in totale');
    }
    btn.addEventListener('click', function () { expanded = !expanded; apply(); });
    apply();
  }

  /* Liste renderizzate dinamicamente (concorsi aperti, schede concorsi veri):
     ogni ri-render dai filtri sostituisce le card, quindi il limite va
     riapplicato da capo. Osserviamo solo i figli diretti: le nostre classi
     compact-hidden sono attributi e non innescano l'observer (niente loop),
     e i testi tradotti dentro le card non resettano l'espansione. */
  function watchGrid(id, max, label) {
    var grid = document.getElementById(id);
    if (!grid) return;
    function run() { limitGrid(grid, max, label); }
    run();
    if (window.MutationObserver) {
      var programmato = false;
      new MutationObserver(function () {
        if (programmato) return;
        programmato = true;
        setTimeout(function () { programmato = false; run(); }, 30);
      }).observe(grid, { childList: true });
    }
  }

  /* --- Corsi: filtro per categoria + limite 6 senza conflitti ---
     Filtro e limite usano classi diverse (compact-filter-hidden vs
     compact-hidden): con una classe sola, "Tutti" mostrava tutto mentre
     il pulsante diceva ancora "Mostra tutti", e viceversa. Il limite si
     applica dentro la categoria filtrata e il pulsante sparisce quando
     le card visibili sono 6 o meno. Cambiare filtro richiude l'elenco. */
  function initCorsi() {
    var grid = document.getElementById('corsi-grid');
    if (!grid || !grid.parentNode) return;
    var cards = figliElemento(grid);
    var max = 6, filtro = '', expanded = false;
    var row = el('div', 'show-more-row');
    var btn = el('button', 'btn secondary show-more-btn', 'Mostra tutti');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'corsi-grid');
    row.appendChild(btn);
    grid.parentNode.insertBefore(row, grid.nextSibling);

    function apply() {
      var visibili = 0;
      cards.forEach(function (card) {
        var inCategoria = !filtro || card.getAttribute('data-corso-cat') === filtro;
        card.classList.toggle('compact-filter-hidden', !inCategoria);
        if (inCategoria) {
          visibili++;
          card.classList.toggle('compact-hidden', !expanded && visibili > max);
        } else {
          card.classList.remove('compact-hidden');
        }
      });
      row.style.display = visibili > max ? '' : 'none';
      btn.textContent = expanded ? 'Mostra meno' : 'Mostra tutti (' + visibili + ')';
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      btn.setAttribute('aria-label', expanded
        ? 'Mostra meno corsi'
        : 'Mostra tutti i corsi di questa categoria: ' + visibili + ' in totale');
    }
    btn.addEventListener('click', function () { expanded = !expanded; apply(); });

    var filtri = document.querySelectorAll('.corso-filter');
    Array.prototype.forEach.call(filtri, function (b) {
      b.setAttribute('aria-pressed', (b.getAttribute('data-filter') || '') === filtro ? 'true' : 'false');
      b.addEventListener('click', function () {
        filtro = b.getAttribute('data-filter') || '';
        expanded = false;
        Array.prototype.forEach.call(filtri, function (x) {
          x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
        });
        apply();
      });
    });
    apply();
  }

  /* --- Card lunghe: titolo + primo paragrafo visibili, resto in <details> --- */
  function foldCard(card) {
    if (!card || card.dataset.foldDone) return;
    var kids = Array.prototype.slice.call(card.children);
    var h3 = card.querySelector(':scope > h3');
    if (!h3) return;
    var keep = [];
    var seenP = 0;
    var rest = [];
    kids.forEach(function (k) {
      if (k === h3 || k.classList.contains('data') || k.classList.contains('badge') ||
          k.classList.contains('card-photo') || k.classList.contains('card-icon-band')) { keep.push(k); return; }
      if (k.tagName === 'P' && seenP === 0 && !k.classList.contains('small')) { seenP++; keep.push(k); return; }
      rest.push(k);
    });
    if (!rest.length) return;
    card.dataset.foldDone = '1';
    var det = el('details', 'card-more');
    var sum = el('summary', '', 'Leggi tutto');
    det.appendChild(sum);
    rest.forEach(function (k) { det.appendChild(k); });
    card.appendChild(det);
  }

  function foldAll(selector) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), foldCard);
  }

  function init() {
    /* Concorsi aperti: prime 6 card, poi Mostra tutti (riapplicato a ogni filtro) */
    watchGrid('aperti-list', 6, 'Mostra tutti i concorsi aperti');
    /* Concorsi veri: schede ri-renderizzate dai filtri, stesso trattamento */
    watchGrid('veri-cards', 6, 'Mostra tutte le schede concorso');
    /* Lezioni: griglia di card, prime 6 */
    var lez = document.getElementById('lezioni-list');
    if (lez) { lez.classList.add('grid', 'lezioni-grid'); limitGrid(lez, 6, 'Mostra tutte le lezioni'); }
    /* Novità e lavoro: card piegate, dettaglio espandibile */
    foldAll('#novita .news-card');
    foldAll('#lavoro .card');
    /* Estero: nessuna scheda aperta di default in home */
    Array.prototype.forEach.call(document.querySelectorAll('#estero details.lesson'), function (d) {
      d.removeAttribute('open');
    });
    /* Strumenti unici: card in griglia già; classe di aggancio per il CSS */
    Array.prototype.forEach.call(document.querySelectorAll('#strumenti-unici .cc-card'), function (card) {
      card.classList.add('compact-tool');
    });
    /* Corsi: filtri OSS/Infermieri/Università/Didattica + limite coerente */
    initCorsi();
    /* Problematiche: prime 6 card */
    limitGrid(document.getElementById('problematiche-grid'), 6, 'Mostra tutte le problematiche e storie');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 60); });
  } else {
    setTimeout(init, 60);
  }
})();
