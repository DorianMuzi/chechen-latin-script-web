// Test du prototype « écrire en latin → cyrillique » (2.7) dans un VRAI Chrome (sans fenêtre) : règles du convertisseur, majuscules,
// dictionnaire inversé du moteur, aller-retour sur les mots irréguliers, interface (résultat en direct, copie, 8 langues, téléphone).
// Usage : node tests/reverse.cjs
'use strict';
const path = require('path'), fs = require('fs');
const { launch, sleep } = require('./cdp-client.cjs');
const { start } = require('./serve.cjs');

const URL_SITE = 'http://localhost:8096/';
const OUT = process.env.CLS_SHOTS || __dirname;
let ok = 0, ko = 0;
const L = (...a) => console.log(a.join(' '));
const ck = (name, cond, extra) => { if (cond) { ok++; L('  OK   ' + name); } else { ko++; L('  ECHEC ' + name + (extra !== undefined ? ' | ' + extra : '')); } };

(async () => {
  const server = await start(8096);
  const chrome = await launch(9336);
  const br = chrome.br;
  const errors = [];
  br.on((m) => {
    if (m.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description || m.params.exceptionDetails.text));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push('console.error: ' + m.params.args.map((a) => a.value || a.description).join(' '));
  });
  try {
    L('Chrome', chrome.version);
    const open = async (url, w, h, mobile) => {
      const t = await br.send('Target.createTarget', { url: 'about:blank' });
      const s = (await br.send('Target.attachToTarget', { targetId: t.targetId, flatten: true })).sessionId;
      await br.send('Runtime.enable', {}, s); await br.send('Page.enable', {}, s);
      if (w) await br.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile: !!mobile }, s);
      await br.send('Target.activateTarget', { targetId: t.targetId });
      await br.send('Page.navigate', { url }, s); await sleep(2200);
      return { t, s };
    };
    const ev = (s, expr) => Promise.race([br.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, s).then((r) => r.result.exceptionDetails ? 'EXC ' + JSON.stringify(r.result.exceptionDetails.exception && r.result.exceptionDetails.exception.description) : r.result.value), sleep(9000).then(() => 'TIMEOUT')]);
    const mouse = async (s, x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await br.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }, s); await sleep(250); };
    const click = async (s, sel) => { const r = await ev(s, `(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`); if (!r || r === 'TIMEOUT') throw new Error('introuvable ' + sel); await mouse(s, r.x, r.y); };
    const lat = async (s, text) => { await ev(s, `(()=>{const i=document.getElementById('input');i.value=${JSON.stringify(text)};i.dispatchEvent(new Event('input',{bubbles:true}));})()`); await sleep(400); };
    const rev = (s) => ev(s, "document.getElementById('output').textContent");
    const U = (s) => s.replace(/\\u([0-9a-f]{4})/gi, (m, h) => String.fromCharCode(parseInt(h, 16)));

    L('== 1. Règles du convertisseur (reverse.js dans la page)');
    let { t, s } = await open(URL_SITE, 1000, 900);
    await ev(s, "document.querySelector('.lang-item[data-lang=\"en\"]').click()");
    const conv = (x) => ev(s, `CLS_REV.convert(${JSON.stringify(x)}).text`);
    const CASES = [
      ['lettres simples', 'abdfgklmoprstuvxz', 'абдфгклмопрстувхз'],
      ['q = кх, h = хӀ, j = Ӏ, c = ц, ç = ч, ƶ = ж, w = в', 'q h j c ç ƶ w', 'кх хӀ Ӏ ц ч ж в'],
      ['lettres à point : ẋ ġ ċ ṗ ṫ → хь гӀ цӀ пӀ тӀ', 'ẋ ġ ċ ṗ ṫ', 'хь гӀ цӀ пӀ тӀ'],
      ['lettres à point combinant : q̇ k̇ ç̇ → къ кӀ чӀ', 'q̇ k̇ ç̇', 'къ кӀ чӀ'],
      ['ä ö ü → аь оь уь', 'ä ö ü', 'аь оь уь'],
      ['ŋ → н, ə → ъ, ş → ш', 'ŋ ə ş', 'н ъ ш'],
      ['y seul → й ; yä, yü → йаь, йуь (orthographe de 2020)', 'y yä yü', 'й йаь йуь'],
      ['majuscule initiale', 'Noxçiyŋ Mott', 'Нохчийн Мотт'],
      ['tout en majuscules', 'QIŊ', 'КХИН'],
      ['majuscule + lettre composée : Ẋ Ġ Q̇', 'Ẋa Ġa Q̇a', 'Хьа Гӏа Къа'],
      ['chiffres, ponctuation et cyrillique conservés', '12, a! Нохчийн?', '12, а! Нохчийн?'],
      ['phrase', 'Noxçiyŋ mott — 1992 şarax latinaŋ abat.', 'Нохчийн мотт — 1992 шарах латинан абат.']
    ];
    for (const [name, input, exp] of CASES) {
      const got = await conv(input);
      // la palochka peut s'écrire Ӏ (U+04C0) ; on compare sans tenir compte de la casse de Ӏ/ӏ
      const norm = (x) => x.replace(/ӏ/g, 'Ӏ');
      ck(name, norm(got) === norm(exp), JSON.stringify({ input, got, exp }));
    }
    ck('y positionnel : « yara » (début de mot) → йара ; « oẋayala » (après voyelle) → охьайала', (await conv('yara')) === 'йара' && (await conv('oẋayala')) === 'охьайала');
    ck('y positionnel : après une consonne (mots russes) « byudƶete » → бюджете, « Styuart » → Стюарт', (await conv('byudƶete')) === 'бюджете' && (await conv('Styuart')) === 'Стюарт');
    ck('e en début de mot → э (« ezar » → эзар) ; e ailleurs → е (« mott », « eşar » plus loin)', (await conv('ezar')) === 'эзар' && (await conv('vezar')) === 'везар');

    ck('orthographe 2020 : « yälla » → йаьлла, « yüẋig » → йуьхьиг, « duryaŋ » → дурйан, « gulyarxoy » → гулйархой', (await conv('yälla yüẋig duryaŋ gulyarxoy')) === 'йаьлла йуьхьиг дурйан гулйархой', await conv('yälla yüẋig duryaŋ gulyarxoy'));
    ck('« yeşa » → йеша (l’ancienne écriture еша reste au clic), « yevropa » → европа, « kompyuter » → компьютер', (await conv('yeşa yevropa kompyuter')) === 'йеша европа компьютер' && (await ev(s, "CLS_REV.tokens('yeşa',{})[0].variants.join(',')")) === 'йеша,еша', await conv('yeşa yevropa kompyuter'));
    ck('mots russes après consonne inchangés : « sentyabr » → сентябр, « ulyanov » → улянов', (await conv('sentyabr ulyanov')) === 'сентябр улянов', await conv('sentyabr ulyanov'));

    L('== 2. Dictionnaire inversé construit à partir du moteur');
    const size = await ev(s, 'CLS_REV.size()');
    ck('le dictionnaire contient plus de 500 mots irréguliers', size > 500, String(size));
    const rt = JSON.parse(await ev(s, `(()=>{ const lines=window.CLS_DATA['replacements.txt'].split('\\n'); let n=0,okc=0,bad=[]; const seen=new Map(); lines.forEach(l=>{ const p=l.split(','); if(p.length<2) return; const cyr=p[0].trim(), lat=p[1].trim(); if(!cyr||!lat) return; const key=lat.normalize('NFC').toLowerCase(); if(seen.has(key)&&seen.get(key)!==cyr.toLowerCase()) return; seen.set(key,cyr.toLowerCase()); if(!/^[\\p{Script=Latin}\\u0300-\\u036F'-]+$/u.test(lat)) return; n++; const back=CLS_REV.convert(lat).text.toLowerCase().replace(/\\u04CF/g,'\\u04C0'); if(back===cyr.toLowerCase().replace(/\\u04CF/g,'\\u04C0')) okc++; else if(bad.length<5) bad.push([cyr,lat,back]); }); return JSON.stringify({n,okc,bad}); })()`));
    ck('aller-retour sur les mots irréguliers de replacements.txt : au moins 98 % retrouvés', rt.n > 200 && rt.okc / rt.n >= 0.98, JSON.stringify(rt));
    ck('mot irrégulier : « vövza » → вевза (le moteur écrit « ev » → « öv »)', (await conv('vövza')) === 'вевза');
    ck('mot irrégulier avec majuscule initiale : « Nörd » → Нерд', (await conv('Nörd')) === 'Нерд');

    L('== 3. Interface : latin → cyrillique, résultat en direct');
    await click(s, '#btnSwap'); await sleep(400);
    ck('sous-titre : « 1992 » reste à côté de Latin', (await ev(s, "document.getElementById('sub').textContent")) === 'Latin · 1992 → Chechen Cyrillic', await ev(s, "document.getElementById('sub').textContent"));
    await click(s, '.kb-dock'); await sleep(300);   // ici on teste les touches dans la page ; la fenêtre flottante : keyboard.cjs
    ck('champ vide, touches ouvertes : cadre vide, boutons grisés', (await rev(s)) === '' && (await ev(s, "!document.getElementById('alphaKeys').offsetParent || (document.getElementById('outBlock').getBoundingClientRect().height>40 && document.getElementById('btnCopy').disabled)")) === true);
    await lat(s, 'Noxçiyŋ mott');
    ck('le résultat cyrillique apparaît dès la saisie', (await rev(s)) === 'Нохчийн мотт' && (await ev(s, "document.getElementById('outBlock').getBoundingClientRect().height")) > 40, await rev(s));
    ck('le résultat est placé AU-DESSUS des touches, sous la saisie', (await ev(s, "(()=>{const b=document.getElementById('outBlock').getBoundingClientRect();const k=document.getElementById('alphaKeys').getBoundingClientRect();return b.bottom<=k.top+1})()")) === true);
    { await lat(s, ''); const y0 = await ev(s, "Math.round(document.getElementById('alphaKeys').getBoundingClientRect().top+scrollY)"); await lat(s, 'Noxçiyŋ mott'); const y1 = await ev(s, "Math.round(document.getElementById('alphaKeys').getBoundingClientRect().top+scrollY)");
      ck('les touches restent au même endroit quand le résultat apparaît', y0 === y1, y0 + ' → ' + y1); }
    await lat(s, 'Noxçiyŋ mottaş');
    ck('il suit la saisie', (await rev(s)).startsWith('Нохчийн мотт'), await rev(s));
    await click(s, '[data-idx="0"]');   // une touche de la palette ajoute une lettre : le résultat se met à jour
    await sleep(300);
    ck('une touche de la palette met aussi le résultat à jour', (await ev(s, "document.getElementById('input').value")) !== 'Noxçiyŋ mottaş' && (await rev(s)).length > 5, await rev(s));
    await lat(s, '');
    ck('champ vidé : le résultat disparaît', (await rev(s)) === '');
    await lat(s, 'Noxçiyŋ');
    await ev(s, "window.__clip=[];navigator.clipboard.writeText=(x)=>{window.__clip.push(x);return Promise.resolve()};1");
    await click(s, '#btnCopy'); await sleep(200);
    ck('« Kopi yaŋ » du résultat copie le cyrillique', JSON.stringify(JSON.parse(await ev(s, 'JSON.stringify(window.__clip)'))) === JSON.stringify(['Нохчийн']));
    { const sh = await br.send('Page.captureScreenshot', { format: 'png' }, s); fs.writeFileSync(path.join(OUT, 'rev-desktop.png'), Buffer.from(sh.data, 'base64')); }
    { const wt = JSON.parse(await ev(s, "JSON.stringify(['input','output'].map(i=>{const c=getComputedStyle(document.getElementById(i));return [c.fontWeight,c.fontSize]}))")); ck('saisie et résultat : même taille, sans gras (400)', wt[0][0] === '400' && wt[1][0] === '400' && wt[0][1] === wt[1][1], JSON.stringify(wt)); }
    ck('en-tête du résultat : « Cyrillic », bouton « Effacer » visible', (await ev(s, "document.getElementById('btnClear').offsetParent!==null")) === true);
    const lbl = await ev(s, "document.getElementById('lblLat').textContent");
    ck('étiquette traduite (anglais : « Cyrillic »)', lbl === 'Cyrillic', lbl);

    L('== 4. Huit langues, téléphone (375 px), sans défilement horizontal');
    await br.send('Target.closeTarget', { targetId: t.targetId });
    ({ t, s } = await open(URL_SITE, 375, 700, true));
    await ev(s, "localStorage.clear();1");
    await ev(s, "document.getElementById('alphaToggle').getAttribute('aria-expanded')==='true'||document.getElementById('alphaToggle').click();1"); await sleep(300);
    await lat(s, 'Noxçiyŋ mott ẋaƶorg sẋaeca');
    for (const l of ['ce', 'en', 'fr', 'ru', 'de', 'tr', 'es', 'ar']) {
      await ev(s, `document.querySelector('.lang-item[data-lang="${l}"]').click()`); await sleep(200);
      const g = JSON.parse(await ev(s, "JSON.stringify({lab:document.getElementById('lblLat').textContent,cp:document.querySelector('#lblCopy').textContent,sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,t:document.getElementById('output').textContent.length})"));
      ck(l + ' : étiquette et « copier » non vides, résultat présent, pas de défilement horizontal', g.lab.length > 0 && g.cp.length > 0 && g.t > 5 && g.sw <= g.cw, JSON.stringify(g));
      if (l === 'ru') { const sh = await br.send('Page.captureScreenshot', { format: 'png' }, s); fs.writeFileSync(path.join(OUT, 'rev-phone.png'), Buffer.from(sh.data, 'base64')); }
    }
    await br.send('Target.closeTarget', { targetId: t.targetId });
    L('== 5. Mots douteux : variantes au clic');
    ({ t, s } = await open(URL_SITE, 1000, 900));
    await ev(s, "document.querySelector('.lang-item[data-lang=\"en\"]').click()");
    const tk = (x) => ev(s, `JSON.stringify(CLS_REV.tokens(${JSON.stringify(x)},{}).filter(t=>t.word).map(t=>({v:t.variants,d:t.doubt})))`).then(JSON.parse);
    let r1 = await tk('şarax');
    ck('« şarax » : ш par défaut, variante щ, choix signalé comme douteux', r1[0].v[0] === 'шарах' && r1[0].v.includes('щарах') && r1[0].d === true, JSON.stringify(r1));
    r1 = await tk('ezar');
    ck('« ezar » (e en début de mot) : эзар par défaut, variante езар, douteux', r1[0].v[0] === 'эзар' && r1[0].v.includes('езар') && r1[0].d === true, JSON.stringify(r1));
    r1 = await tk('byudƶete');
    ck('« byudƶete » (я/ю/ё après une consonne) : бюджете par défaut, douteux', r1[0].v[0] === 'бюджете' && r1[0].d === true, JSON.stringify(r1));
    r1 = await tk('Noxçiyŋ');
    ck('« Noxçiyŋ » : Нохчийн, variante Нохчыйн, mais PAS souligné (« i » = ы est rare)', r1[0].v[0] === 'Нохчийн' && r1[0].v.includes('Нохчыйн') && r1[0].d === false, JSON.stringify(r1));
    r1 = await tk('mott');
    ck('« mott » : aucune lettre ambiguë, une seule variante', r1[0].v.length === 1 && r1[0].d === false, JSON.stringify(r1));
    r1 = await tk('vövza');
    ck('mot du dictionnaire (« vövza ») : une seule variante, rien à choisir', r1[0].v.length === 1 && r1[0].v[0] === 'вевза', JSON.stringify(r1));
    r1 = await tk('Adan-Yahuŋ');
    ck('mot à trait d\'union connu du dictionnaire : une seule variante', r1[0].v.length === 1, JSON.stringify(r1));
    await ev(s, "document.getElementById('alphaToggle').getAttribute('aria-expanded')==='true'||document.getElementById('alphaToggle').click();1"); await sleep(300);
    await lat(s, 'şarax mott ezar Noxçiyŋ');
    const sp = JSON.parse(await ev(s, "JSON.stringify({n:document.querySelectorAll('#output .rev-w').length,d:document.querySelectorAll('#output .rev-doubt').length,t:[...document.querySelectorAll('#output .rev-w')].map(x=>x.textContent),ti:document.querySelector('#output .rev-w').title,txt:document.getElementById('output').textContent})"));
    ck('trois mots cliquables (şarax, ezar, Noxçiyŋ), deux soulignés ; « mott » reste du texte simple', sp.n === 3 && sp.d === 2 && sp.t.join() === 'шарах,эзар,Нохчийн' && sp.txt === 'шарах мотт эзар Нохчийн', JSON.stringify(sp));
    ck('l\'infobulle du mot liste ses variantes', /шарах/.test(sp.ti) && /щарах/.test(sp.ti), sp.ti);
    { const sh = await br.send('Page.captureScreenshot', { format: 'png' }, s); fs.writeFileSync(path.join(OUT, 'rev-alt.png'), Buffer.from(sh.data, 'base64')); }
    await click(s, '#output .rev-w');
    let st = JSON.parse(await ev(s, "JSON.stringify({txt:document.getElementById('output').textContent,first:document.querySelector('#output .rev-w').textContent})"));
    ck('clic sur « шарах » : il devient « щарах » ; le reste ne bouge pas', st.first === 'щарах' && st.txt === 'щарах мотт эзар Нохчийн', JSON.stringify(st));
    await click(s, '#output .rev-w'); st = JSON.parse(await ev(s, "JSON.stringify({first:document.querySelector('#output .rev-w').textContent})"));
    ck('un second clic revient à « шарах » (le choix tourne)', st.first === 'шарах', JSON.stringify(st));
    await click(s, '#output .rev-w');   // щарах
    await lat(s, 'şarax mott ezar Noxçiyŋ ya şarax');
    st = JSON.parse(await ev(s, "JSON.stringify({txt:document.getElementById('output').textContent})"));
    ck('le choix est retenu quand on continue d\'écrire et vaut pour chaque occurrence du mot', st.txt === 'щарах мотт эзар Нохчийн йа щарах', JSON.stringify(st));
    await ev(s, "[...document.querySelectorAll('#output .rev-w')][1].focus()");
    await br.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' }, s);
    await br.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 }, s); await sleep(300);
    st = JSON.parse(await ev(s, "JSON.stringify({txt:document.getElementById('output').textContent,focus:document.activeElement.textContent})"));
    ck('clavier : Entrée sur « эзар » donne « езар » et le focus reste sur le mot', /езар/.test(st.txt) && st.focus === 'езар', JSON.stringify(st));
    await ev(s, "window.__clip=[];navigator.clipboard.writeText=(x)=>{window.__clip.push(x);return Promise.resolve()};1");
    await click(s, '#btnCopy'); await sleep(200);
    ck('« Kopi yaŋ » copie le texte avec les choix faits', JSON.parse(await ev(s, 'JSON.stringify(window.__clip)'))[0] === 'щарах мотт езар Нохчийн йа щарах');
    await br.send('Target.closeTarget', { targetId: t.targetId });
    ({ t, s } = await open(URL_SITE, 375, 700, true));
    await ev(s, "localStorage.clear();1");
    await ev(s, "document.getElementById('alphaToggle').getAttribute('aria-expanded')==='true'||document.getElementById('alphaToggle').click();1"); await sleep(300);
    await lat(s, 'şarax ezar mott şarax ezar mott şarax ezar mott');
    ck('téléphone : pas de défilement horizontal avec des mots cliquables', (await ev(s, 'document.documentElement.scrollWidth<=document.documentElement.clientWidth')) === true);
    await br.send('Target.closeTarget', { targetId: t.targetId });

    L('== 6. Erreurs');
    ck('aucune exception ni erreur de console', errors.length === 0, errors.join(' || '));
    L('TOTAL : ' + ok + ' OK, ' + ko + ' échec(s)');
  } catch (e) { L('ERREUR', e.stack || e.message); ko++; }
  await chrome.close(); server.close();
  process.exit(ko ? 1 : 0);
})();
