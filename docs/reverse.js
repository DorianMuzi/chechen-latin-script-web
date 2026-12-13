/*
 * Copyright 2026 LinguaCE
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// Author: MUZIŊ Darr
//
// Écrire en latin 1992 → obtenir le cyrillique tchétchène (sens inverse du moteur) : 2.8 (extension) et site web (le site copie ce fichier).
// Le latin 1992 perd de l'information : « ş » vient de ш ou de щ, « i » de и ou de ы, « e » de е ou de э, « y+a » de я ou de й+а,
// « n » et « ŋ » de н, et le signe « ь » seul disparaît. Ce convertisseur choisit donc un résultat PAR DÉFAUT (options ci-dessous,
// réglées d'après un texte réel : voir le rapport de validation) et corrige les mots irréguliers connus du moteur
// (replacements.txt et listes de mots spéciaux) grâce à un dictionnaire inversé, construit à partir du moteur lui-même.
(function (root) {
  'use strict';

  var PALOCHKA = 'Ӏ';   // Ӏ (U+04C0), la palochka que produit le moteur pour « j »

  // Choix par défaut pour les lettres ambiguës (ils peuvent être changés pour les essais)
  var OPTIONS = {
    sh: 'ш',     // ş → ш  (autre choix : щ)
    i: 'и',      // i → и  (autre choix : ы)
    eInitial: 'э',  // e en début de mot → э (autre choix : е) : choix d'après un texte réel (эзар, эскар, эцан… contre quelques е)
    eMiddle: 'е',   // e ailleurs → е (autre choix : э)
    eAfterVowel: '',  // e juste après une voyelle (« аэ », « иэ », « еэ ») : '' = comme eMiddle ; essai : 'э'
    yMode: 'positional', // y+a/u/o : й+а/у/о en début de mot ou après une voyelle (йара, охьайала) ; я/ю/ё après une consonne
                         // (mots russes : бюджет, Стюарт) ; ou 'fixed' (valeurs ya / yu / yo ci-dessous)
    ya: 'я',     // ya → я  (mode « fixed » seulement ; autre choix : йа)
    yu: 'йу',    // yu → йу (mode « fixed » seulement ; autre choix : ю)
    yo: 'йо', // yo → йо (mode « fixed » seulement ; autre choix : ё)
    yeInitial: 'йе', // ye en début de mot → йе (autre choix : е ; les mots en « ye » des listes du moteur passent par le dictionnaire)
    yeMiddle: 'йе' // ye ailleurs → йе (autre choix : е)
  };

  var dict = Object.create(null);   // mot latin (minuscules, NFC) → mot cyrillique (minuscules)
  var oldForm = Object.create(null); // mot latin → ancienne écriture (« е… »), proposée au clic quand le dictionnaire écrit « йе… »
  // Orthographe tchétchène de 2020 : le son [й] s'écrit йа, йу, йе… (я, ю, е restent dans les emprunts au russe et les noms propres).
  // Après une consonne, on écrit « й » dans ces formes tchétchènes (composés avec йан, йала, йаккха, йоккха, йац, йурт…).
  var NATIVE_AFTER_CONS = /^y(?:a(?:rx|la|lo|c(?![ie])|ŋ|kq|qq)|okq|urt)/;
  var dictAlt = Object.create(null);

  function isUpper(ch) { return ch !== ch.toLowerCase() && ch === ch.toUpperCase(); }

  // minuscules de la lettre latine (en gardant les lettres composées d'un seul caractère)
  function lower(s) { return s.toLowerCase(); }

  // Casse mélangée (une majuscule après la première lettre, sans que tout soit en majuscules) : chaque lettre garde la sienne.
  // Une lettre latine qui donne deux lettres (q̇ → къ) s'écrit « КЪ » au milieu de majuscules, « Къ » sinon.
  function casedByRules(src) {
    var low = '', up = [];
    for (var k = 0; k < src.length; k++) {
      var l = lower(src.charAt(k));
      for (var q = 0; q < l.length; q++) up.push(isUpper(src.charAt(k)));
      low += l;
    }
    var spans = [], out = wordByRules(low, null, null, null, spans), res = '';
    function letterAt(p, step) {   // majuscule ? de la lettre la plus proche à partir de p ; null s'il n'y en a pas
      for (; p >= 0 && p < low.length; p += step) if (/\p{L}/u.test(low.charAt(p))) return up[p];
      return null;
    }
    for (var s = 0; s + 1 < spans.length; s++) {
      var from = spans[s][0], to = spans[s + 1][0], chunk = out.slice(spans[s][1], spans[s + 1][1]), caps = [];
      for (var p = from; p < to; p++) if (/\p{L}/u.test(low.charAt(p))) caps.push(up[p]);
      var next = letterAt(to, 1), allCaps = next === null ? letterAt(from - 1, -1) === true : next;
      for (var j = 0; j < chunk.length; j++) {
        var big;
        if (chunk.length === 1) big = caps.indexOf(true) >= 0;                      // « yA » → « Я »
        else if (j < caps.length) big = caps[j];                                    // « Ya » → « Йа »
        else big = caps[caps.length - 1] && allCaps;                                // deuxième moitié d'une lettre double
        res += big ? chunk.charAt(j).toUpperCase() : chunk.charAt(j);
      }
    }
    return res;
  }

  // reporte les majuscules de « ref » sur « out » (mot du dictionnaire ou autre variante, qui peut différer des règles)
  function copyCase(ref, out) {
    var a = ref.toLowerCase(), b = out.toLowerCase(), n = a.length, m = b.length, d = [], i, j;
    for (i = 0; i <= n; i++) { d.push([i]); for (j = 1; j <= m; j++) d[i].push(i ? 0 : j); }
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1), d[i - 1][j] + 1, d[i][j - 1] + 1);
    var big = [];
    for (i = n, j = m; j > 0;) {
      var same = i > 0 && a.charAt(i - 1) === b.charAt(j - 1);
      var swap = i > 0 && d[i][j] === d[i - 1][j - 1] + (same ? 0 : 1);
      // à coût égal, on retire la lettre en trop (le « ь » de « Оь » face à « Ё ») pour garder la majuscule sur la première
      if (swap && (same || d[i][j] !== d[i - 1][j] + 1)) { big[--j] = ref.charAt(i - 1) !== PALOCHKA && isUpper(ref.charAt(i - 1)); i--; }
      else if (i > 0 && d[i][j] === d[i - 1][j] + 1) i--;
      else { j--; big[j] = i > 0 && ref.charAt(i - 1) !== PALOCHKA && isUpper(ref.charAt(i - 1)); }
    }
    return out.split('').map(function (c, k) { return big[k] ? c.toUpperCase() : c; }).join('');
  }

  // Reprend la casse du mot saisi : tout en majuscules, première lettre majuscule, minuscules, ou mélange lettre par lettre
  function applyCase(src, out) {
    var letters = src.replace(/[^\p{L}]/gu, '');
    var rest = letters.slice(1);
    if (rest !== rest.toLowerCase() && letters !== letters.toUpperCase()) return copyCase(casedByRules(src), out);
    if (letters.length > 1 && letters === letters.toUpperCase() && letters !== letters.toLowerCase()) return out.toUpperCase().replace(/Ӏ/g, PALOCHKA);
    var first = src.charAt(0);
    if (first !== first.toLowerCase()) {
      // première lettre en majuscule : on met en majuscule la première lettre du résultat (« къ » → « Къ »)
      return out.charAt(0).toUpperCase() + out.slice(1);
    }
    return out;
  }

  // Conversion « règles » d'un mot (minuscules, NFC)
  // ov : choix imposés { numéro de lettre ambiguë → texte } ; meta : liste remplie avec les lettres ambiguës rencontrées
  // { def : choix par défaut, alt : autre choix, doubt : le choix par défaut est incertain (mot sans doute emprunté au russe) }
  // spans : liste remplie avec [position dans le mot latin, position dans le résultat] au début de chaque morceau
  function wordByRules(w, opt, ov, meta, spans) {
    var o = opt || OPTIONS;
    var out = '';
    var amb = -1;
    function pick(def, alt, doubt) {
      amb++;
      if (meta) meta.push({ def: def, alt: alt, doubt: !!doubt });
      return (ov && ov[amb] !== undefined) ? ov[amb] : def;
    }
    var n = w.length;
    for (var i = 0; i < n; i++) {
      if (spans) spans.push([i, out.length]);
      var c = w.charAt(i), nx = w.charAt(i + 1), nx2 = w.charAt(i + 2);
      var start = (i === 0);
      // lettres + point au-dessus (U+0307) : q̇ k̇ ç̇ (et par prudence les autres, si elles n'ont pas été recomposées)
      if (nx === '̇') {
        var m = { q: 'къ', k: 'к' + PALOCHKA, 'ç': 'ч' + PALOCHKA, c: 'ц' + PALOCHKA, g: 'г' + PALOCHKA, p: 'п' + PALOCHKA, t: 'т' + PALOCHKA, x: 'хь' };
        if (m[c]) { out += m[c]; i++; continue; }
      }
      switch (c) {
        case 'a': out += 'а'; break;
        case 'b': out += 'б'; break;
        case 'c': out += 'ц'; break;
        case 'd': out += 'д'; break;
        case 'e': {
          var pv = i > 0 ? w.charAt(i - 1) : '';
          var afterVowel = pv !== '' && 'aeiou\u00E4\u00F6\u00FC\u0259'.indexOf(pv) >= 0;
          var de = start ? o.eInitial : (afterVowel && o.eAfterVowel) ? o.eAfterVowel : o.eMiddle;
          out += pick(de, de === 'э' ? 'е' : 'э', start);
          break;
        }
        case 'f': out += 'ф'; break;
        case 'g': out += 'г'; break;
        case 'h': out += 'х' + PALOCHKA; break;
        case 'i': out += pick(o.i, o.i === 'и' ? 'ы' : 'и', false); break;
        case 'j': out += PALOCHKA; break;
        case 'k': out += 'к'; break;
        case 'l': out += 'л'; break;
        case 'm': out += 'м'; break;
        case 'n': out += 'н'; break;
        case 'o': out += 'о'; break;
        case 'p': out += 'п'; break;
        case 'q': out += 'кх'; break;
        case 'r': out += 'р'; break;
        case 's': out += 'с'; break;
        case 't': out += 'т'; break;
        case 'u': out += 'у'; break;
        case 'v': out += 'в'; break;
        case 'w': out += 'в'; break;
        case 'x': out += 'х'; break;
        case 'z': out += 'з'; break;
        case 'y':
          // Mode « positional » : en début de mot ou après une voyelle, y+a/u/o = й+а/у/о (écriture tchétchène : йара, охьайала) ;
          // après une consonne, y+a/u/o = я/ю/ё (voyelles « molles » des mots russes : бюджет, Стюарт, абсолют).
          if (o.yMode === 'positional' && (nx === 'a' || nx === 'u' || nx === 'o')) {
            var prev = i > 0 ? w.charAt(i - 1) : '';
            var afterConsonant = prev !== '' && 'aeiouy\u00E4\u00F6\u00FC\u0259'.indexOf(prev) < 0;
            if (afterConsonant && !(prev === 'd' && w.indexOf('yurt', i) === i) && (NATIVE_AFTER_CONS.test(w.slice(i)) || /(?:lar|gul)$/.test(w.slice(0, i)))) afterConsonant = false;
            var soft = (nx === 'a' ? 'я' : nx === 'u' ? 'ю' : 'ё'), hard = 'й' + (nx === 'a' ? 'а' : nx === 'u' ? 'у' : 'о');
            out += afterConsonant ? pick(soft, hard, true) : pick(hard, soft, false);
            i++;
          }
          else if (nx === 'a') { out += pick(o.ya, o.ya === 'я' ? 'йа' : 'я', false); i++; }
          else if (nx === 'u') { out += pick(o.yu, o.yu === 'ю' ? 'йу' : 'ю', false); i++; }
          else if (nx === 'o') { out += pick(o.yo, o.yo === 'ё' ? 'йо' : 'ё', false); i++; }
          else if (nx === 'e') { var dy = start ? (w.indexOf('yevr') === 0 ? 'е' : o.yeInitial) : o.yeMiddle; out += pick(dy, dy === 'е' ? 'йе' : 'е', false); i++; }   // yevr… = Европа
          else if (nx === 'ä') { out += pick('йаь', 'яь', false); i++; }
          else if (nx === 'ü') { out += pick('йуь', 'юь', false); i++; }
          else out += 'й';
          break;
        case 'ä': out += 'аь'; break;       // ä → аь
        case 'ö': out += 'оь'; break;       // ö → оь
        case 'ü': out += 'уь'; break;       // ü → уь
        case 'ġ': out += 'г' + PALOCHKA; break;  // ġ → гӀ
        case 'ċ': out += 'ц' + PALOCHKA; break;  // ċ → цӀ
        case 'ẋ': out += 'хь'; break;       // ẋ → хь
        case 'ṗ': out += 'п' + PALOCHKA; break;  // ṗ → пӀ
        case 'ṫ': out += 'т' + PALOCHKA; break;  // ṫ → тӀ
        case 'ƶ': out += 'ж'; break;             // ƶ → ж
        case 'ç': out += 'ч'; break;             // ç → ч
        case 'ş': out += pick(o.sh, o.sh === 'ш' ? 'щ' : 'ш', true); break;                 // ş → ш
        case 'ŋ': out += 'н'; break;             // ŋ → н
        case 'ə': out += 'ъ'; break;             // ə → ъ
        default: out += c; break;
      }
    }
    if (spans) spans.push([n, out.length]);
    return out;
  }

  // Construit le dictionnaire inversé à partir du moteur : paires de replacements.txt (cyrillique,latin) et mots des listes de
  // mots spéciaux traduits par le moteur. translate : fonction du moteur ; data : { fichier: texte }.
  function init(translate, data) {
    dict = Object.create(null); dictAlt = Object.create(null); oldForm = Object.create(null);
    function add(lat, cyr) {
      lat = lower(String(lat).normalize('NFC').trim()); cyr = String(cyr).trim().toLowerCase().replace(/ӏ/g, PALOCHKA);
      if (!lat || !cyr || lat === cyr) return;
      if (!/^[\p{Script=Latin}̀-ͯ'-]+$/u.test(lat)) return;
      // listes écrites à l'ancienne (« еша » = yeşa) : l'orthographe de 2020 écrit « йеша » ; l'ancienne reste au clic
      if (lat.indexOf('ye') === 0 && cyr.charAt(0) === 'е' && cyr.indexOf('евр') !== 0) { if (oldForm[lat] === undefined) oldForm[lat] = cyr; cyr = 'й' + cyr; }
      if (dict[lat] === undefined) dict[lat] = cyr;
      else if (dict[lat] !== cyr) { (dictAlt[lat] = dictAlt[lat] || []).push(cyr); }
    }
    var rep = (data && data['replacements.txt']) || '';
    rep.split('\n').forEach(function (line) {
      var p = line.split(',');
      if (p.length >= 2) add(p[1], p[0]);
    });
    ['special_words.txt', 'special_e_words.txt', 'special_n_words.txt'].forEach(function (f) {
      var txt = (data && data[f]) || '';
      txt.split('\n').forEach(function (line) {
        var cyr = line.replace(/#.*$/, '').trim();
        if (!cyr || /\s/.test(cyr)) return;
        var lat;
        try { lat = translate(cyr); } catch (e) { return; }
        add(lat, cyr);
      });
    });
    return Object.keys(dict).length;
  }

  function convertWord(word, opt) {
    var w = word.normalize('NFC');
    var lw = lower(w);
    var hit = dict[lw];
    // mot à trait d'union (« Адан-ЯхӀун ») : le dictionnaire le connaît en entier ; sinon chaque partie est convertie à part
    var out = hit !== undefined ? hit : lw.split('-').map(function (p) { return wordByRules(p, opt); }).join('-');
    return { out: w.indexOf('-') >= 0 ? w.split('-').map(function (p, k) { return applyCase(p, out.split('-')[k] || ''); }).join('-') : applyCase(w, out), known: hit !== undefined };
  }

  // Texte complet : les mots latins sont convertis, tout le reste (chiffres, ponctuation, cyrillique déjà présent) est conservé.
  // Renvoie { text, words:[{src, out, known}] }.
  function convert(text, opt) {
    var words = [];
    var res = String(text || '').normalize('NFC').replace(/[\p{Script=Latin}̀-ͯ]+(?:-[\p{Script=Latin}̀-ͯ]+)*/gu, function (w) {
      var r = convertWord(w, opt);
      words.push({ src: w, out: r.out, known: r.known });
      return r.out;
    });
    return { text: res, words: words };
  }

  // Résultat par défaut d'un mot + variantes (une lettre ambiguë changée à la fois) ; doubt = au moins un choix incertain
  function analyse(lw, opt) {
    var meta = [];
    var base = wordByRules(lw, opt, null, meta);
    var alts = [], doubt = false;
    meta.forEach(function (m, k) {
      if (m.doubt) doubt = true;
      var ov = {}; ov[k] = m.alt;
      var v = wordByRules(lw, opt, ov);
      if (v !== base && alts.indexOf(v) < 0) alts.push(v);
    });
    return { out: base, alts: alts, doubt: doubt };
  }

  // Découpe le texte en morceaux pour l'interface : { text, word:false } pour ce qui n'est pas un mot latin, et pour un mot
  // { text, word:true, src, key, variants:[…], idx, doubt, known }. choices : { mot latin en minuscules → cyrillique choisi }.
  function tokens(text, choices, opt) {
    var s = String(text || '').normalize('NFC'), res = [], last = 0;
    var re = /[\p{Script=Latin}\u0300-\u036F]+(?:-[\p{Script=Latin}\u0300-\u036F]+)*/gu, m;
    while ((m = re.exec(s)) !== null) {
      if (m.index > last) res.push({ text: s.slice(last, m.index), word: false });
      var w = m[0], lw = lower(w), hit = dict[lw];
      if (hit !== undefined || lw.indexOf('-') >= 0) {
        var r = convertWord(w, opt);
        var vs = [r.out];
        if (hit !== undefined && oldForm[lw] !== undefined) vs.push(applyCase(w, oldForm[lw]));
        var pickd = 0, chd = choices && choices[lw];
        if (chd) { var kd = vs.map(function (v) { return v.toLowerCase(); }).indexOf(String(chd).toLowerCase()); if (kd >= 0) pickd = kd; }
        res.push({ text: vs[pickd], word: true, src: w, key: lw, variants: vs, idx: pickd, doubt: false, known: hit !== undefined });
      } else {
        var an = analyse(lw, opt);
        var variants = [applyCase(w, an.out)].concat(an.alts.map(function (v) { return applyCase(w, v); }));
        var idx = 0, ch = choices && choices[lw];
        if (ch) { var k = variants.map(function (v) { return v.toLowerCase(); }).indexOf(String(ch).toLowerCase()); if (k >= 0) idx = k; }
        res.push({ text: variants[idx], word: true, src: w, key: lw, variants: variants, idx: idx, doubt: an.doubt, known: false });
      }
      last = m.index + w.length;
    }
    if (last < s.length) res.push({ text: s.slice(last), word: false });
    return res;
  }

  root.CLS_REV = { tokens: tokens, analyse: analyse, OPTIONS: OPTIONS, init: init, convert: convert, convertWord: convertWord, wordByRules: wordByRules, size: function () { return Object.keys(dict).length; } };
})(typeof window !== 'undefined' ? window : this);
