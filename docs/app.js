/*
 * Chechen Latin Script (web) — interface du convertisseur.
 * Le moteur de translittération est celui de l'extension (engine/transliterate.js). Les textes d'interface et la liste
 * des lettres de la palette viennent de l'extension (i18n.js, généré par tools/build.cjs).
 *
 * Copyright 2026 LinguaCE — Apache License 2.0
 */
(function () {
  'use strict';

  var I = window.CLS_I18N;
  var T = I.T, LANGS = I.LANGS, ALPHABET = I.ALPHABET;
  // La version affichée suit celle du projet (numéro de l'extension dont le site reprend le moteur : injectée par tools/build.cjs)
  var WEB_VERSION = window.CLS_ENGINE_VERSION || '1.0.0';
  var DEFAULT_LANGUAGE = 'ce';
  var EXAMPLE_TEXT = 'Нохчийн мотт — 1992 шарахь латинан абат.';
  var LS = { lang: 'cls_lang', draft: 'cls_draft', alpha: 'cls_alpha_open' };

  // Phrase de confidentialité de la version web (propre au site, absente de l'extension).
  // ce : PROVISOIRE (anglais) en attendant la formulation tchétchène.
  var PRIVACY = {
    ce: 'Everything is converted in your browser. Nothing is sent to any server.',
    en: 'Everything is converted in your browser. Nothing is sent to any server.',
    fr: 'Tout est converti dans votre navigateur. Rien n’est envoyé à un serveur.',
    ru: 'Всё преобразуется в вашем браузере. Ничего не отправляется на сервер.',
    de: 'Alles wird in Ihrem Browser umgewandelt. Es wird nichts an einen Server gesendet.',
    tr: 'Her şey tarayıcınızda dönüştürülür. Hiçbir şey bir sunucuya gönderilmez.',
    es: 'Todo se convierte en tu navegador. No se envía nada a ningún servidor.',
    ar: 'يتم كل شيء في متصفحك. لا يُرسل أي شيء إلى أي خادم.'
  };
  // Précision sur le bouton « Signaler » (il ouvre une page Google Forms : le texte voyage dans l'adresse de la page).
  // ce : PROVISOIRE (anglais) en attendant la formulation tchétchène.
  var REPORT_NOTE = {
    ce: '« Djaxaiyta » ṫeödaraşa kerlaçu qollamaŋ Google Forms aġo yöllu, cigaẋ şuŋ tekst a, cünaŋ ƶamj a ẋalxa djayazdina xülu. Djaẋoƶiyta ya ca ẋoƶiyta şäş xorƶu.',
    en: 'The “Report” buttons open a Google Forms page in a new tab, pre-filled with your text and its result. You decide whether to submit it.',
    fr: 'Les boutons « Signaler » ouvrent une page Google Forms dans un nouvel onglet, préremplie avec votre texte et son résultat. C’est vous qui décidez de l’envoyer.',
    ru: 'Кнопки «Сообщить» открывают страницу Google Forms в новой вкладке с вашим текстом и результатом. Отправлять форму или нет — решаете вы.',
    de: 'Die Schaltflächen „Melden“ öffnen eine Google-Forms-Seite in einem neuen Tab, mit Ihrem Text und dem Ergebnis vorausgefüllt. Ob Sie sie absenden, entscheiden Sie.',
    tr: '“Bildir” düğmeleri yeni bir sekmede, metniniz ve sonucuyla doldurulmuş bir Google Forms sayfası açar. Göndermek isteyip istemediğinize siz karar verirsiniz.',
    es: 'Los botones «Reportar» abren una página de Google Forms en una pestaña nueva, rellenada con tu texto y su resultado. Tú decides si la envías.',
    ar: 'تفتح أزرار «إبلاغ» صفحة Google Forms في علامة تبويب جديدة، معبأة بنصك ونتيجته. أنت من يقرر إرسالها أم لا.'
  };
  // Lien « Confidentialité » du pied de page (vers la politique publiée). ce fourni par l'utilisateur ; autres langues : non relues.
  var PRIVACY_LINK = {
    ce: 'Q̇aylaxa laror', en: 'Privacy', fr: 'Confidentialité', ru: 'Конфиденциальность',
    de: 'Datenschutz', tr: 'Gizlilik', es: 'Privacidad', ar: 'الخصوصية'
  };
  // Titre court au-dessus de la phrase de confidentialité (tchétchène uniquement, fourni par l'utilisateur)
  var PRIVACY_TITLE = { ce: 'Q̇aylaxa laror' };
// Variante quand le compteur de visites est activé (tools/config.json) : même idée, avec la mention du compteur anonyme.
  // ce : PROVISOIRE (anglais) en attendant la formulation tchétchène.
  var PRIVACY_STATS = {
    ce: 'Derrig a şuŋ brauzerax doliyra du: şuŋ tekst cq̇a a djaẋaƶiyna yac. Ẋaƶarş beŋ ca loru, anonimno (moxk, cookie a, şeŋ dolaẋ xaamaş a bocuş).',
    en: 'Everything is converted in your browser: your text is never sent anywhere. Only visits are counted, anonymously (country, no cookies, no personal data).',
    fr: 'Tout est converti dans votre navigateur : votre texte n’est jamais envoyé. Seules les visites sont comptées, de façon anonyme (pays, sans cookie ni donnée personnelle).',
    ru: 'Всё преобразуется в вашем браузере: ваш текст никуда не отправляется. Анонимно подсчитываются только посещения (страна, без файлов cookie и персональных данных).',
    de: 'Alles wird in Ihrem Browser umgewandelt: Ihr Text wird nie gesendet. Es werden nur Besuche anonym gezählt (Land, ohne Cookies, ohne personenbezogene Daten).',
    tr: 'Her şey tarayıcınızda dönüştürülür: metniniz hiçbir yere gönderilmez. Yalnızca ziyaretler anonim olarak sayılır (ülke, çerezsiz, kişisel veri yok).',
    es: 'Todo se convierte en tu navegador: tu texto nunca se envía. Solo se cuentan las visitas de forma anónima (país, sin cookies ni datos personales).',
    ar: 'يتم كل شيء في متصفحك: لا يُرسل نصك إلى أي مكان. تُحسب الزيارات فقط بشكل مجهول (البلد، بلا ملفات تعريف ارتباط ولا بيانات شخصية).'
  };
  var STATS_CODE = (window.CLS_CONFIG && window.CLS_CONFIG.goatcounter) || '';
  var ENGINE_ERROR = 'The converter could not start. Please reload the page.';

  // ---------- Utilitaires ----------
  function lsGet(key) { try { return window.localStorage.getItem(key); } catch (e) { return null; } }
  function lsSet(key, value) { try { window.localStorage.setItem(key, value); } catch (e) { /* stockage indisponible */ } }

  var el = {};
  ['input', 'lblCyr', 'lblLat', 'lblMisal', 'lblCopy', 'misalHint', 'outBlock', 'output', 'btnCopy', 'sub', 'privacy',
   'verFoot', 'lblLicense', 'lblContact', 'aboutLicense', 'aboutContact', 'privacyLink', 'themeSeg',
   'btnReport', 'lblReport', 'btnReportProblem', 'reportNote',
   'btnShare', 'lblShare', 'shareMenu', 'btnShareProject', 'shareMenuProject',
   'langBtn', 'langMenu', 'langFlag', 'langCode',
   'alphaToggle', 'lblAlpha', 'alphaBody', 'latInput', 'alphaKeys', 'alphaShift', 'alphaClear', 'alphaCopy', 'lblAlphaCopy'
  ].forEach(function (id) { el[id] = document.getElementById(id); });
  el.langItems = Array.prototype.slice.call(document.querySelectorAll('.lang-item'));

  var state = { lang: DEFAULT_LANGUAGE, shift: false, theme: 'auto' };
  var engineReady = null;

  // ---------- Langue ----------
  function pickInitialLang() {
    var saved = lsGet(LS.lang);
    if (saved && T[saved]) return saved;
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    for (var i = 0; i < list.length; i++) {
      var base = String(list[i] || '').toLowerCase().split('-')[0];
      if (T[base]) return base;
    }
    return DEFAULT_LANGUAGE;
  }

  // ---------- Thème clair / sombre (2.6) : automatique = réglage clair/sombre du système ; mémorisé dans ce navigateur ----------
  var THEME_CACHE_KEY = 'clsTheme';
  var THEME_ORDER = ['auto', 'light', 'dark'];
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function effectiveDark() { return state.theme === 'dark' || (state.theme === 'auto' && !!(darkQuery && darkQuery.matches)); }

  function applyTheme(mode) {
    var m = (mode === 'light' || mode === 'dark') ? mode : 'auto';
    state.theme = m;
    if (m === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', m);
    lsSet(THEME_CACHE_KEY, m);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', effectiveDark() ? '#2A3322' : '#E3EBD3');
    updateThemeUI();
  }

  function updateThemeUI() {
    if (!el.themeSeg) return;
    var t = T[state.lang] || T[DEFAULT_LANGUAGE];
    var names = { auto: t.themeAuto, light: t.themeLight, dark: t.themeDark };
    el.themeSeg.title = t.theme + ' : ' + names[state.theme];
    el.themeSeg.setAttribute('aria-label', t.theme);
    el.themeSeg.style.setProperty('--i', String(THEME_ORDER.indexOf(state.theme)));
    Array.prototype.forEach.call(el.themeSeg.querySelectorAll('[data-theme-val]'), function (b) {
      var v = b.getAttribute('data-theme-val');
      var on = v === state.theme;
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      b.title = names[v];
      b.setAttribute('aria-label', names[v]);
    });
  }

  function initThemeSeg() {
    if (!el.themeSeg) return;
    el.themeSeg.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-theme-val]') : null;
      if (b) applyTheme(b.getAttribute('data-theme-val'));
    });
    el.themeSeg.addEventListener('keydown', function (e) {
      var i = THEME_ORDER.indexOf(state.theme);
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') i = (i + 1) % 3;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') i = (i + 2) % 3;
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = 2;
      else return;
      e.preventDefault();
      applyTheme(THEME_ORDER[i]);
      var nb = el.themeSeg.querySelector('[data-theme-val="' + THEME_ORDER[i] + '"]');
      if (nb) nb.focus();
    });
    // le système change de mode pendant que le site est ouvert : en « automatique », la couleur de la barre du navigateur suit
    if (darkQuery && darkQuery.addEventListener) darkQuery.addEventListener('change', function () { if (state.theme === 'auto') applyTheme('auto'); });
  }

  function applyLanguage(code) {
    var t = T[code] || T[DEFAULT_LANGUAGE];
    state.lang = T[code] ? code : DEFAULT_LANGUAGE;
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';

    el.sub.textContent = t.sub;
    el.lblCyr.textContent = t.cyr;
    el.lblLat.textContent = t.lat;
    el.lblMisal.textContent = t.misal;
    el.lblCopy.textContent = t.copy;
    el.input.placeholder = t.ph;
    el.lblAlpha.textContent = t.alpha;
    el.latInput.placeholder = t.alphaPh;
    el.alphaShift.title = t.alphaShift;
    el.alphaShift.setAttribute('aria-label', t.alphaShift);
    el.alphaClear.title = t.alphaClear;
    el.alphaClear.setAttribute('aria-label', t.alphaClear);
    el.lblAlphaCopy.textContent = t.copy;
    var privacy = STATS_CODE ? PRIVACY_STATS : PRIVACY;
    // Tchétchène : titre court (« Confidentialité ») au-dessus de la phrase
    var ptitle = STATS_CODE ? PRIVACY_TITLE[state.lang] : '';
    el.privacy.textContent = '';
    if (ptitle) {
      var strong = document.createElement('strong');
      strong.className = 'web-note-title';
      strong.textContent = ptitle;
      el.privacy.appendChild(strong);
      el.privacy.appendChild(document.createElement('br'));
    }
    el.privacy.appendChild(document.createTextNode(privacy[state.lang] || privacy.en));
    el.reportNote.textContent = REPORT_NOTE[state.lang] || REPORT_NOTE.en;
    el.lblReport.textContent = t.report;
    el.btnReportProblem.textContent = t.reportProblem;
    updateShareUI();
    updateReverseUI();
    // En tchétchène, « Versi » se place après le numéro
    el.verFoot.textContent = state.lang === 'ce' ? WEB_VERSION + ' ' + t.aboutVersion : t.aboutVersion + ' ' + WEB_VERSION;
    el.verFoot.title = 'engine ' + (window.CLS_ENGINE_VERSION || '');
    el.lblLicense.textContent = t.aboutLicense;
    el.lblContact.textContent = t.aboutContact;
    el.privacyLink.textContent = PRIVACY_LINK[state.lang] || PRIVACY_LINK.en;
    updateLangUI(state.lang);
    updateThemeUI();
    refreshAlphabet();
  }

  function updateLangUI(code) {
    var l = LANGS[code] || LANGS[DEFAULT_LANGUAGE];
    var t = T[code] || T[DEFAULT_LANGUAGE];
    el.langFlag.className = 'flag flag-' + code;
    el.langCode.textContent = l.code;
    el.langBtn.setAttribute('aria-label', t.lang + ' : ' + l.name);
    el.langBtn.title = t.lang + ' : ' + l.name;
    el.langItems.forEach(function (item) {
      item.setAttribute('aria-checked', item.getAttribute('data-lang') === code ? 'true' : 'false');
    });
  }

  // ---------- Animations (2.9) : sobres et rapides ----------
  // Menus : entrée de 150 ms (fondu + départ à 0,95), sortie de 100 ms ; rien ne s'anime avec « réduire les animations ».
  function motionOK() {
    try { return !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return true; }
  }
  function menuOpen(m) { return !!m && !m.hidden && !m.classList.contains('is-closing'); }
  function menuShow(m, place) {
    clearTimeout(m._closeT);
    m.classList.remove('is-closing', 'is-opening');
    m.hidden = false;
    if (place) place();
    if (motionOK()) { void m.offsetWidth; m.classList.add('is-opening'); }
  }
  function menuHide(m) {
    if (m.hidden) return;
    clearTimeout(m._closeT);
    m.classList.remove('is-opening');
    if (!motionOK()) { m.hidden = true; m.classList.remove('is-closing'); return; }
    m.classList.add('is-closing');
    m._closeT = setTimeout(function () { m.hidden = true; m.classList.remove('is-closing'); }, 100);
  }
  function stagger(items) { items.forEach(function (it, i) { it.style.setProperty('--i', String(i)); }); }
  // Confirmation de copie : la pastille ⧉ se fond en ✓ (fondu avec flou) sur le MÊME bouton, puis revient.
  function markCopied(btn) {
    if (!btn) return;
    if (!btn.querySelector('.cp-ico')) {
      var n = btn.firstChild;
      if (n && n.nodeType === 3 && n.nodeValue.indexOf('\u29C9') >= 0) {
        n.nodeValue = n.nodeValue.replace('\u29C9', '');
        var ico = document.createElement('span');
        ico.className = 'cp-ico';
        ico.setAttribute('aria-hidden', 'true');
        ico.innerHTML = '<span class="cp-a">\u29C9</span><span class="cp-b">\u2713</span>';
        btn.insertBefore(ico, btn.firstChild);
      }
    }
    btn.classList.add('done');
    clearTimeout(btn._doneT);
    btn._doneT = setTimeout(function () { btn.classList.remove('done'); }, 1100);
  }

  function openLangMenu() {
    closeShareMenu(false);
    menuShow(el.langMenu);
    el.langBtn.setAttribute('aria-expanded', 'true');
    var current = el.langItems.filter(function (i) { return i.getAttribute('aria-checked') === 'true'; })[0] || el.langItems[0];
    current.focus();
  }

  function closeLangMenu(returnFocus) {
    if (!menuOpen(el.langMenu)) return;
    menuHide(el.langMenu);
    el.langBtn.setAttribute('aria-expanded', 'false');
    if (returnFocus) el.langBtn.focus();
  }

  function initLangMenu() {
    stagger(el.langItems);
    el.langBtn.addEventListener('click', function () { if (!menuOpen(el.langMenu)) openLangMenu(); else closeLangMenu(false); });
    el.langBtn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!menuOpen(el.langMenu)) openLangMenu(); }
    });
    el.langItems.forEach(function (item) {
      item.addEventListener('click', function () {
        var lang = item.getAttribute('data-lang');
        if (!lang || !T[lang]) return;
        applyLanguage(lang);
        lsSet(LS.lang, lang);
        closeLangMenu(true);
      });
    });
    el.langMenu.addEventListener('keydown', function (e) {
      var i = el.langItems.indexOf(document.activeElement);
      var n = el.langItems.length;
      if (e.key === 'ArrowDown') { e.preventDefault(); el.langItems[(i + 1) % n].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); el.langItems[(i - 1 + n) % n].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); el.langItems[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); el.langItems[n - 1].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeLangMenu(true); }
      else if (e.key === 'Tab') { closeLangMenu(false); }
    });
    document.addEventListener('click', function (e) {
      if (menuOpen(el.langMenu) && !e.target.closest('.lang-wrap')) closeLangMenu(false);
    });
  }

  // ---------- Convertisseur ----------
  function showOut(show) {
    // le menu de partage déborde du bloc : tant que le résultat est affiché, rien n'est rogné (replié : masqué comme avant)
    el.outBlock.style.overflow = show ? 'visible' : 'hidden';
    if (!show) closeShareMenu(false);
    el.outBlock.style.maxHeight = show ? '100000px' : '0';
    el.outBlock.style.opacity = show ? '1' : '0';
    el.outBlock.style.marginTop = show ? '14px' : '0';
  }

  function autoResize() {
    var ta = el.input;
    ta.style.height = 'auto';
    var borders = ta.offsetHeight - ta.clientHeight; // bordures du champ (le calcul de hauteur les inclut)
    var full = Math.max(ta.scrollHeight + borders, 58);
    var max = Math.max(160, Math.round(window.innerHeight * 0.45));
    ta.style.height = Math.min(full, max) + 'px';
    ta.style.overflowY = full > max ? 'auto' : 'hidden';
  }

  function run() {
    var value = el.input.value;
    if (!value.trim()) {
      el.output.textContent = '';
      showOut(false);
      el.misalHint.style.display = '';
      return;
    }
    el.misalHint.style.display = 'none';
    showOut(true);
    engineReady.then(function (ok) {
      if (el.input.value !== value) return; // le texte a changé entre-temps
      if (!ok) { el.output.textContent = ENGINE_ERROR; return; }
      el.output.textContent = window.translate(value) || ' ';
    });
  }

  var draftTimer = null;
  function onInput() {
    autoResize();
    run();
    clearTimeout(draftTimer);
    draftTimer = setTimeout(function () { lsSet(LS.draft, el.input.value); }, 300);
  }

  function fillExample() {
    el.input.value = EXAMPLE_TEXT;
    autoResize();
    el.input.focus();
    run();
    lsSet(LS.draft, EXAMPLE_TEXT);
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  function copyText(text, button) {
    if (!text) return;
    function done() { markCopied(button); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { if (legacyCopy(text)) done(); });
    } else if (legacyCopy(text)) {
      done();
    }
  }

  // ---------- Signalement (formulaire Google par langue, prérempli) ----------
  // Même principe que l'extension : rien n'est envoyé par le site. Le bouton ouvre la page du formulaire dans un nouvel
  // onglet, préremplie (texte source et résultat limités à 300 caractères) ; la personne relit et envoie elle-même.
  function feedbackFormFor(lang) {
    var F = I.FEEDBACK;
    var f = F.forms[lang];
    return (f && f.url && f.entries && f.types) ? f : F.defaultForm;
  }

  function buildFeedbackUrl(source, result) {
    var F = I.FEEDBACK;
    var form = feedbackFormFor(state.lang);
    var clip = function (s) {
      s = typeof s === 'string' ? s.trim() : '';
      return s.length > F.maxChars ? s.slice(0, F.maxChars) + '…' : s;
    };
    var params = new URLSearchParams();
    params.set('usp', 'pp_url');
    params.set('hl', F.uiLang[state.lang] || 'en');
    var src = clip(source), res = clip(result);
    // avec du texte : mauvaise translittération ; sans texte : bug
    params.set(form.entries.type, (src || res) ? form.types.transliteration : form.types.bug);
    if (src) params.set(form.entries.source, src);
    if (res) params.set(form.entries.result, res);
    params.set(form.entries.version, 'web ' + WEB_VERSION + ' (engine ' + (window.CLS_ENGINE_VERSION || '?') + ')');
    return form.url + '?' + params.toString();
  }

  function openFeedback(source, result) {
    window.open(buildFeedbackUrl(source, result), '_blank', 'noopener');
  }

  // ---------- Palette : lettres latines (mêmes caractères que le moteur) ----------
  function alphaChar(item) { return state.shift ? item.ch.toUpperCase() : item.ch; }

  function refreshAlphabet() {
    var buttons = el.alphaKeys.querySelectorAll('.alpha-key');
    Array.prototype.forEach.call(buttons, function (b) {
      var item = ALPHABET[Number(b.dataset.idx)];
      var c = alphaChar(item);
      var tipText = (item.tip && (T[state.lang] || {})[item.tip]) || item.cyr;
      b.textContent = c;
      b.title = tipText;
      // une infobulle qui commence déjà par « lettre — » (touche w) ne répète pas la lettre
    b.setAttribute('aria-label', tipText.indexOf(item.ch + ' — ') === 0 ? c + tipText.slice(item.ch.length) : c + ' — ' + tipText);
    });
  }

  function buildAlphabet() {
    if (el.alphaKeys.childElementCount) return;
    var separated = false;
    ALPHABET.forEach(function (item, idx) {
      if (!item.sp && !separated) {
        var sep = document.createElement('div');
        sep.className = 'alpha-sep';
        sep.setAttribute('role', 'separator');
        el.alphaKeys.appendChild(sep);
        separated = true;
      }
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'alpha-key' + (item.sp ? ' sp' : '');
      b.dataset.idx = String(idx);
      b.tabIndex = idx === 0 ? 0 : -1;
      el.alphaKeys.appendChild(b);
    });
    refreshAlphabet();
  }

  function setAlphaShift(on) {
    state.shift = !!on;
    el.alphaShift.setAttribute('aria-pressed', state.shift ? 'true' : 'false');
    refreshAlphabet();
  }

  function insertAlphaChar(ch) {
    var ta = el.latInput;
    var start = ta.selectionStart === null ? ta.value.length : ta.selectionStart;
    var end = ta.selectionEnd === null ? start : ta.selectionEnd;
    ta.setRangeText(ch, start, end, 'end');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // Écran tactile : la palette EST le clavier. Toucher MAJ, une lettre, ✕ ou Copier ne doit pas laisser (ni faire apparaître) le
  // clavier du système, qui cacherait la palette. Le champ garde son texte et sa position du curseur ; un toucher dans le champ
  // fait revenir le clavier du système comme d'habitude. Sur ordinateur (souris) rien ne change : le focus reste dans le champ.
  function isTouchDevice() {
    try { return !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches); } catch (e) { return false; }
  }
  function hideSoftKeyboard() {
    if (isTouchDevice() && document.activeElement === el.latInput) el.latInput.blur();
  }

  function onAlphaKeyClick(e) {
    var b = e.target.closest('.alpha-key');
    if (!b) return;
    hideSoftKeyboard();
    insertAlphaChar(alphaChar(ALPHABET[Number(b.dataset.idx)]));
    if (state.shift) setAlphaShift(false); // majuscule à usage unique
  }

  function onAlphaKeyKeydown(e) {
    var keys = Array.prototype.slice.call(el.alphaKeys.querySelectorAll('.alpha-key'));
    var i = keys.indexOf(document.activeElement);
    if (i < 0) return;
    var n = -1;
    if (e.key === 'ArrowRight') n = i + 1;
    else if (e.key === 'ArrowLeft') n = i - 1;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = keys.length - 1;
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var top0 = keys[0].getBoundingClientRect().top;
      var cols = Math.max(1, keys.filter(function (k) { return Math.abs(k.getBoundingClientRect().top - top0) < 2; }).length);
      n = e.key === 'ArrowDown' ? i + cols : i - cols;
    }
    if (n < 0 || n >= keys.length) return;
    e.preventDefault();
    keys[i].tabIndex = -1;
    keys[n].tabIndex = 0;
    keys[n].focus();
  }

  function setAlphaOpen(open, persist) {
    el.alphaBody.hidden = !open;
    el.alphaToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (persist) lsSet(LS.alpha, open ? '1' : '0');
  }

  // ---------- Partage (2.7) ----------
  // Rien n'est envoyé par le site : un clic ouvre la page de partage du service choisi dans un nouvel onglet (ou le menu de
  // partage du téléphone), avec le texte déjà rempli ; la personne relit et envoie elle-même.
  // La logique (adresses des services, lien « avec le texte ») est dans share.js, COMMUN avec l'extension (copié depuis son
  // dossier à la génération) ; les libellés (share, shareLink, shareProject, shareMore) viennent des textes de l'extension.
  var SHARE = window.CLS_SHARE;
  var shareOpen = null;        // { menu, button, kind }

  function shareStr() {
    var t = T[state.lang] || T[DEFAULT_LANGUAGE];
    return { share: t.share, link: t.shareLink, project: t.shareProject, more: t.shareMore };
  }

  function shareCtx() {
    var t = T[state.lang] || T[DEFAULT_LANGUAGE];
    return { source: el.input.value, result: el.output.textContent, tagline: t.sub };
  }

  function shareData(kind) { return SHARE.data(kind, shareCtx()); }

  function shareItems(kind) {
    var s = shareStr();
    return SHARE.items(kind, shareCtx(), { link: s.link, more: s.more }, typeof navigator.share === 'function');
  }

  function readSharedText() { return SHARE.readSharedText(window.location.hash); }

  // Téléphone / tablette : le menu de partage du système (il propose Instagram, Telegram, WhatsApp…). Ordinateur : nos boutons.
  function nativeShareWanted() {
    return !!(navigator.share && window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  }

  function closeShareMenu(returnFocus) {
    if (!shareOpen) return;
    var o = shareOpen;
    shareOpen = null;
    menuHide(o.menu);   // (le décalage horizontal est remis à zéro à la prochaine ouverture, par placeShareMenu)
    o.button.setAttribute('aria-expanded', 'false');
    if (returnFocus) o.button.focus();
  }

  // Le menu s'ouvre vers le bas (résultat) ou vers le haut (pied de page), et passe de l'autre côté s'il manque de place ;
  // il est aussi recentré s'il dépasse à gauche ou à droite.
  function placeShareMenu(menu, button) {
    menu.style.transform = '';
    var wantUp = menu.getAttribute('data-up') === '1';
    menu.classList.toggle('up', wantUp);
    var h = menu.offsetHeight, b = button.getBoundingClientRect();
    var below = window.innerHeight - b.bottom, above = b.top;
    if (wantUp && above < h + 8 && below > above) menu.classList.remove('up');
    else if (!wantUp && below < h + 8 && above > below) menu.classList.add('up');
    var r = menu.getBoundingClientRect(), vw = document.documentElement.clientWidth, dx = 0;
    if (r.right > vw - 8) dx = vw - 8 - r.right;
    if (r.left + dx < 8) dx = 8 - r.left;
    if (dx) menu.style.transform = 'translateX(' + Math.round(dx) + 'px)';
  }

  function openShareMenu(kind, button, menu) {
    closeShareMenu(false);
    closeLangMenu(false);
    menu.textContent = '';
    shareItems(kind).forEach(function (it, idx) {
      var b = document.createElement('button');
      b.style.setProperty('--i', String(idx));
      b.type = 'button';
      b.className = 'lang-item share-item';
      b.setAttribute('role', 'menuitem');
      b.setAttribute('data-share', it.id);
      var name = document.createElement('span');
      name.className = 'lang-name';
      name.textContent = it.label;
      var ic = SHARE.icon(it.id);
      if (ic) b.appendChild(ic);
      b.appendChild(name);
      b.addEventListener('click', function () {
        if (it.copy) {
          copyText(it.copy, b);
          setTimeout(function () { closeShareMenu(true); }, 700);
        } else if (it.native) {
          var nd = shareData(kind);
          closeShareMenu(false);
          try { navigator.share({ title: 'Chechen Latin Script', text: nd.text, url: nd.url }).catch(function () { /* annulé par la personne */ }); } catch (e) { /* menu du système indisponible */ }
        } else {
          window.open(it.href, '_blank', 'noopener,noreferrer');
          closeShareMenu(false);
        }
      });
      menu.appendChild(b);
    });
    button.setAttribute('aria-expanded', 'true');
    shareOpen = { menu: menu, button: button, kind: kind };
    menuShow(menu, function () { placeShareMenu(menu, button); });
    var first = menu.querySelector('.share-item');
    if (first) first.focus();
  }

  function onShareClick(kind, button, menu) {
    if (shareOpen && shareOpen.menu === menu) { closeShareMenu(false); return; }
    var d = shareData(kind);
    if (!d.text) return;
    if (nativeShareWanted()) {
      var data = { title: 'Chechen Latin Script', text: d.text, url: d.url };
      try { navigator.share(data).catch(function () { /* annulé par la personne */ }); } catch (e) { /* menu du système indisponible */ }
      return;
    }
    openShareMenu(kind, button, menu);
  }

  function updateShareUI() {
    var s = shareStr();
    el.lblShare.textContent = s.share;
    el.btnShareProject.textContent = s.project;
    var lbl = s.share;
    el.btnShare.title = lbl;
    el.btnShare.setAttribute('aria-label', lbl);
    el.btnShareProject.title = s.project;
    closeShareMenu(false);
  }

  function initShare() {
    el.btnShare.addEventListener('click', function () { onShareClick('result', el.btnShare, el.shareMenu); });
    el.btnShareProject.addEventListener('click', function () { onShareClick('project', el.btnShareProject, el.shareMenuProject); });
    [el.shareMenu, el.shareMenuProject].forEach(function (menu) {
      menu.addEventListener('keydown', function (e) {
        var items = Array.prototype.slice.call(menu.querySelectorAll('.share-item'));
        var i = items.indexOf(document.activeElement), n = items.length;
        if (!n) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % n].focus(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + n) % n].focus(); }
        else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
        else if (e.key === 'End') { e.preventDefault(); items[n - 1].focus(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeShareMenu(true); }
        else if (e.key === 'Tab') { closeShareMenu(false); }
      });
    });
    [el.btnShare, el.btnShareProject].forEach(function (b) {
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' && !shareOpen) { e.preventDefault(); b.click(); }
      });
    });
    document.addEventListener('click', function (e) {
      if (shareOpen && !e.target.closest('.share-wrap')) closeShareMenu(false);
    });
    window.addEventListener('resize', function () { if (shareOpen) placeShareMenu(shareOpen.menu, shareOpen.button); });
  }

  // ---------- Texte reçu d'une autre application (cible de partage du site installé) ----------
  var lastShareLatin = false;

  // Texte contenu dans l'adresse (« ?text=… », sinon « ?title=… »), nettoyé et plafonné ; '' s'il n'y en a pas. Il n'est jamais
  // interprété comme du code de page : il est seulement placé dans un champ de saisie (value).
  function readIncomingShare() {
    var p;
    try { p = new URLSearchParams(window.location.search); } catch (e) { return ''; }
    var s = (p.get('text') || p.get('title') || '').replace(/\r\n?/g, '\n').trim();
    // une adresse seule (partage d'une page) n'est pas du texte à convertir
    if (!s || /^https?:\/\/\S+$/i.test(s)) return '';
    return s.slice(0, 2000);
  }
  // ---------- Écrire en latin -> cyrillique (prototype 2.7) ----------
  // Sous le champ « Lettres latines » : ce qui est écrit en latin 1992 est converti en cyrillique, en direct. La conversion est
  // celle de reverse.js (règles + dictionnaire inversé construit à partir du moteur) : elle choisit un résultat par défaut pour les
  // lettres ambiguës (ş = ш ou щ, i = и ou ы, e = е ou э…). Rien n'est envoyé.
  var rev = { block: null, out: null, label: null, copyLabel: null, copy: null };

  function initReverse() {
    if (!window.CLS_REV || !el.latInput) return;
    var field = el.latInput.closest ? el.latInput.closest('.alpha-field') : null;
    if (!field || !field.parentNode) return;
    var block = document.createElement('div');
    block.id = 'revBlock'; block.className = 'rev-block'; block.hidden = true;
    var panel = document.createElement('div'); panel.className = 'out-panel';
    var head = document.createElement('div'); head.className = 'out-head';
    var label = document.createElement('span'); label.id = 'lblRevCyr'; label.className = 'lat';
    var actions = document.createElement('div'); actions.className = 'out-actions';
    var copy = document.createElement('button'); copy.id = 'revCopy'; copy.type = 'button'; copy.className = 'btn-copy';
    copy.appendChild(document.createTextNode('⧉ '));
    var copyLabel = document.createElement('span'); copy.appendChild(copyLabel);
    var out = document.createElement('div'); out.id = 'revOut'; out.setAttribute('dir', 'auto'); out.setAttribute('aria-live', 'polite');
    actions.appendChild(copy); head.appendChild(label); head.appendChild(actions);
    panel.appendChild(head); panel.appendChild(out); block.appendChild(panel);
    // Placé SOUS les touches (et non entre le champ et les touches) : en tapant, l'encadré apparaît sans faire descendre le clavier.
    var anchor = el.alphaKeys && el.alphaKeys.parentNode === field.parentNode ? el.alphaKeys : field;
    field.parentNode.insertBefore(block, anchor.nextSibling);
    rev.block = block; rev.out = out; rev.label = label; rev.copyLabel = copyLabel; rev.copy = copy;
    el.latInput.addEventListener('input', updateReverse);
    copy.addEventListener('mousedown', function (e) { e.preventDefault(); });
    copy.addEventListener('click', function () { copyText(rev.out.textContent, rev.copy); });
  }

  // Mots douteux : un mot qui contient une lettre ambiguë (ş = ш ou щ, i = и ou ы, e = е ou э, y+voyelle = я ou йа…) devient
  // cliquable (ou Entrée / Espace) et passe d'une variante à l'autre. Souligné en pointillés : les mots dont le choix par défaut
  // est le moins sûr (ş, e initial, я/ю/ё après une consonne : mots empruntés au russe). Le choix est retenu pour ce mot tant que
  // la page reste ouverte.
  var revChoices = {};

  function revTitle(tok) { return tok.variants.join('  ⇄  '); }

  function renderReverse(focusOrdinal) {
    var toks = window.CLS_REV.tokens(el.latInput.value, revChoices);
    rev.out.textContent = '';
    var ordinal = -1, toFocus = null;
    toks.forEach(function (tok) {
      if (!tok.word || tok.variants.length < 2) { rev.out.appendChild(document.createTextNode(tok.text)); return; }
      ordinal++;
      var span = document.createElement('span');
      span.className = 'rev-w' + (tok.doubt ? ' rev-doubt' : '');
      span.textContent = tok.text;
      span.title = revTitle(tok);
      span.setAttribute('role', 'button');
      span.setAttribute('aria-label', tok.text + ' — ' + tok.variants.join(', '));
      span.tabIndex = 0;
      var me = ordinal;
      var go = function () {
        revChoices[tok.key] = tok.variants[(tok.idx + 1) % tok.variants.length].toLowerCase();
        renderReverse(me);
      };
      span.addEventListener('click', go);
      span.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      if (me === focusOrdinal) toFocus = span;
      rev.out.appendChild(span);
    });
    if (toFocus) toFocus.focus();
  }

  function updateReverse() {
    if (!rev.block) return;
    var v = el.latInput.value;
    if (!v.trim()) { rev.block.hidden = true; rev.out.textContent = ''; return; }
    renderReverse(-1);
    rev.block.hidden = false;
  }

  function updateReverseUI() {
    if (!rev.block) return;
    var t = T[state.lang] || T[DEFAULT_LANGUAGE];
    rev.label.textContent = t.cyr;
    rev.copyLabel.textContent = t.copy;
  }
  // ---------- Mesure d'audience anonyme (GoatCounter), seulement si un code de site est configuré ----------
  // Aucun cookie. Ne compte rien : sur un poste local ou un fichier, si le navigateur envoie « Ne pas me suivre » (DNT)
  // ou « Global Privacy Control ». Le texte saisi n'est jamais transmis : le compteur ne voit que la visite de la page.
  function statsAllowed() {
    if (!STATS_CODE) return false;
    var loc = window.location;
    if (!/^https?:$/.test(loc.protocol)) return false;
    if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(loc.hostname)) return false;
    var nav = navigator;
    if (nav.doNotTrack === '1' || window.doNotTrack === '1' || nav.msDoNotTrack === '1' || nav.globalPrivacyControl === true) return false;
    return true;
  }

  function startStats() {
    if (!statsAllowed()) return;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://' + STATS_CODE + '.goatcounter.com/count');
    document.head.appendChild(s);
  }

  // ---------- Démarrage ----------
  function init() {
    engineReady = Promise.resolve(window.initializeExtension()).then(
      function (r) { return !!(r && r.isLoaded); },
      function () { return false; }
    );
    // le dictionnaire du convertisseur inverse est construit avec le moteur : dès qu'il est prêt, la conversion s'actualise
    engineReady.then(function (ok) {
      if (ok && window.CLS_REV) { try { window.CLS_REV.init(window.translate, window.CLS_DATA); updateReverse(); } catch (e) { /* convertisseur sans dictionnaire */ } }
    });

    buildAlphabet();
    initReverse();
    applyLanguage(pickInitialLang());
    initLangMenu();
    initShare();
    initThemeSeg();
    applyTheme(lsGet(THEME_CACHE_KEY));

    el.input.addEventListener('input', onInput);
    el.misalHint.addEventListener('click', fillExample);
    el.btnCopy.addEventListener('click', function () { copyText(el.output.textContent, el.btnCopy); });
    el.btnReport.addEventListener('click', function () { openFeedback(el.input.value, el.output.textContent); });
    el.btnReportProblem.addEventListener('click', function () { openFeedback('', ''); });
    window.addEventListener('resize', autoResize);

    el.alphaToggle.addEventListener('click', function () { setAlphaOpen(el.alphaBody.hidden, true); });
    el.alphaKeys.addEventListener('mousedown', function (e) { if (e.target.closest('.alpha-key')) e.preventDefault(); });
    el.alphaKeys.addEventListener('click', onAlphaKeyClick);
    el.alphaKeys.addEventListener('keydown', onAlphaKeyKeydown);
    [el.alphaShift, el.alphaCopy, el.alphaClear].forEach(function (b) {
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    });
    // Bouton MAJ : une flèche dessinée (plus nette et plus grande que le caractère « ⇧ », qui est petit et fin selon la police)
    el.alphaShift.innerHTML = '<svg class="shift-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 3.8 12.3h4.9v7.7h6.6v-7.7h4.9z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';
    el.alphaShift.addEventListener('click', function () { hideSoftKeyboard(); setAlphaShift(!state.shift); });
    el.alphaCopy.addEventListener('click', function () { hideSoftKeyboard(); copyText(el.latInput.value, el.alphaCopy); });
    el.alphaClear.addEventListener('click', function () {
      el.latInput.value = '';
      if (isTouchDevice()) hideSoftKeyboard(); else el.latInput.focus();   // téléphone : ne pas rouvrir le clavier du système
      updateReverse();
    });

    // palette : ouverte par défaut sur grand écran, repliée sur téléphone (le choix de la personne est mémorisé)
    var savedOpen = lsGet(LS.alpha);
    setAlphaOpen(savedOpen === null ? window.innerWidth >= 700 : savedOpen === '1', false);

    // brouillon de la dernière visite
    var draft = lsGet(LS.draft);
    if (draft) { el.input.value = draft; }
    // lien reçu avec un texte (« #t=… ») : il remplace le brouillon ; l'adresse est nettoyée ensuite
    var shared = readSharedText();
    if (shared) {
      el.input.value = shared;
      lsSet(LS.draft, shared);
    }
    if (/^#t=/.test(window.location.hash || '')) {
      try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) { /* adresse inchangée */ }
    }
    // Texte reçu d'une autre application (« Partager vers Chechen Latin Script », site installé sur téléphone) : adresse « ?text=… ».
    // Texte avec du cyrillique → champ principal (converti en latin) ; texte en latin → champ « Lettres latines » (converti en cyrillique).
    var incoming = readIncomingShare();
    if (incoming) {
      if (/[\u0400-\u04FF]/.test(incoming)) {
        el.input.value = incoming;
        lsSet(LS.draft, incoming);
      } else {
        el.latInput.value = incoming;
        setAlphaOpen(true, false);
        lastShareLatin = true;
      }
    }
    if (window.location.search) {
      try { window.history.replaceState(null, '', window.location.pathname + window.location.hash); } catch (e) { /* adresse inchangée */ }
    }
    autoResize();
    run();
    if (lastShareLatin) updateReverse();   // texte latin reçu d'une autre application : le résultat cyrillique s'affiche

    startStats();

    // installation hors ligne (uniquement sur http/https)
    if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(function () { /* hors ligne non disponible */ });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
