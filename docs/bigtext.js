/*
 * Gros textes (commun à la popup, au panneau et au site web).
 *
 * Deux choses figeaient la page quand on collait un très long texte : la conversion elle-même (plusieurs secondes) et, pour
 * un texte sans aucun retour à la ligne, l'affichage d'une ligne géante par le navigateur. Au-delà de THRESHOLD caractères la
 * conversion part dans un Worker (même moteur, mêmes données, même résultat) ; en dessous, rien ne change.
 */
(function (root) {
  'use strict';

  var THRESHOLD = 15000;   // caractères : en dessous, conversion directe
  var DEBOUNCE = 250;      // ms : on attend une pause dans la frappe avant de relancer une grosse conversion
  var LONG_LINE = 20000;   // caractères sans retour à la ligne à partir desquels l'affichage est découpé
  var PIECE = 4000;        // taille d'un morceau affiché

  // onBusy(true) quand une grosse conversion commence, onBusy(false) quand elle finit ou est abandonnée.
  function create(workerUrl, onBusy) {
    var worker = null, job = null, broken = false, seq = 0;

    function kill() {
      if (worker) { worker.terminate(); worker = null; }
    }
    function settle(value) {
      var j = job;
      job = null;
      clearTimeout(j.timer);
      onBusy(false);
      j.resolve(value);
    }
    function cancel() {
      if (!job) return;
      if (job.posted) kill(); // une conversion devenue inutile ne continue pas en arrière-plan
      settle(null);
    }
    // Secours (Worker indisponible, page ouverte en file://…) : conversion directe, comme avant
    function local(j) {
      setTimeout(function () {
        if (job !== j) return;
        var out = null;
        try { out = root.translate(j.text); } finally { settle(out); }
      }, 30);
    }
    function start(j) {
      if (broken) { local(j); return; }
      var fail = function () {
        broken = true;
        kill();
        if (job === j) { j.posted = false; local(j); }
      };
      try {
        if (!worker) {
          worker = new root.Worker(workerUrl);
          worker.postMessage({ data: root.cyrillicToLatinData });
        }
        worker.onmessage = function (e) {
          if (job !== j || e.data.id !== j.id) return;
          if (typeof e.data.out === 'string') settle(e.data.out); else fail();
        };
        worker.onerror = function (e) {
          if (e && e.preventDefault) e.preventDefault();
          fail();
        };
        j.posted = true;
        worker.postMessage({ id: j.id, text: j.text });
      } catch (e) { fail(); }
    }
    // Promesse du texte converti, ou de null si la demande a été remplacée ou annulée entre-temps.
    function convert(text) {
      cancel();
      if (text.length <= THRESHOLD) return Promise.resolve(root.translate(text));
      return new Promise(function (resolve) {
        var j = { id: ++seq, text: text, resolve: resolve, posted: false, timer: 0 };
        job = j;
        onBusy(true);
        j.timer = setTimeout(function () { start(j); }, DEBOUNCE);
      });
    }
    return { convert: convert, cancel: cancel };
  }

  function hasLongLine(text) {
    if (text.length < LONG_LINE) return false;
    var from = 0;
    for (;;) {
      var i = text.indexOf('\n', from);
      if ((i < 0 ? text.length : i) - from >= LONG_LINE) return true;
      if (i < 0) return false;
      from = i + 1;
    }
  }

  // Écrit le résultat dans `node`. textContent reste exactement `text` (Copier et Partager lisent textContent).
  function render(node, text) {
    if (!hasLongLine(text)) { node.textContent = text; return; }
    var frag = root.document.createDocumentFragment();
    var i = 0, n = text.length;
    while (i < n) {
      var end = Math.min(i + PIECE, n);
      if (end < n) {
        var cut = Math.max(text.lastIndexOf(' ', end - 1), text.lastIndexOf('\n', end - 1));
        if (cut > i + PIECE / 2) end = cut + 1;
        else {
          // pas d'espace : on coupe sans séparer une paire UTF-16 ni une lettre de son point combinant
          while (end < n && /[̀-ͯ\udc00-\udfff]/.test(text.charAt(end))) end++;
        }
      }
      var piece = root.document.createElement('span');
      piece.style.display = 'block';
      piece.textContent = text.slice(i, end);
      frag.appendChild(piece);
      i = end;
    }
    node.textContent = '';
    node.appendChild(frag);
  }

  root.CLS_BIG = { create: create, render: render, THRESHOLD: THRESHOLD };
})(window);
