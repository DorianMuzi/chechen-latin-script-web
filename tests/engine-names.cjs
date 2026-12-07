// Tests du moteur (extension) : « Сан » / « Бан » nom propre ou mot courant, et MAJUSCULES (ŋ).
// Charge transliterate.js de l'extension (même source que le site, vérifié par parity.cjs).
const fs = require('fs'), path = require('path'), vm = require('vm');
const EXT = process.env.EXT_DIR || 'C:\\Users\\mouss\\OneDrive\\Bureau\\Chechen Latin Script';
const ctx = { window: {}, console: { log() {}, error() {}, warn() {} }, chrome: { runtime: { getURL: f => f } },
  fetch: async f => ({ ok: true, status: 200, text: async () => fs.readFileSync(path.join(EXT, f), 'utf8') }) };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(EXT, 'transliterate.js'), 'utf8') + '\n;this.__api={init:initializeExtension,translate:translate};', ctx);
let ok = 0, ko = 0;
const eq = (input, expected) => {
  const got = ctx.__api.translate(input);
  if (got === expected) ok++; else { ko++; console.log('  ECHEC', JSON.stringify(input), '=>', JSON.stringify(got), '(attendu', JSON.stringify(expected) + ')'); }
};
(async () => {
  await ctx.__api.init();
  console.log('== « Сан » : nom de lieu = San, mot courant = saŋ');
  eq('сан', 'saŋ'); eq('Сан', 'Saŋ'); eq('САН', 'SAŊ');
  eq('Сан Андрес', 'San Andres'); eq('Сан-Франциско', 'San-Francisko'); eq('Сан  Рамон', 'San  Ramon');
  eq('Хардинес де Сан Исидро', 'Xardines de San Isidro'); eq('Сан цӀе Ахьмад ю', 'Saŋ ċe Aẋmad yu');
  eq('Йовзийта, сан кхи а Сан Марино', 'Yovziyta, saŋ qi a San Marino');
  console.log('== « Бан » : nom de personne = Ban, verbe/mot courant = baŋ');
  eq('бан', 'baŋ'); eq('Бан', 'Baŋ'); eq('БАН', 'BAŊ');
  eq('Бан Говд-е АхӀмади ( ) — Иранан', 'Ban Govd-e Ahmadi ( ) — Iranaŋ');
  eq('Бан дара. Бан Мун', 'Baŋ dara. Ban Mun');
  console.log('== MAJUSCULES (≥ 5 lettres) : même décision n/ŋ qu’en minuscule ; ≤ 4 lettres inchangé (sigles)');
  eq('нохчийн', 'noxçiyŋ'); eq('НОХЧИЙН', 'NOXÇIYŊ'); eq('НОХЧИЙН МОТТ', 'NOXÇIYŊ MOTT');
  eq('ШЕРАН', 'ŞERAŊ'); eq('ХӀОРДАН', 'HORDAŊ'); eq('ИТАЛИН', 'ITALIŊ');
  eq('РАН', 'RAN'); eq('ООН', 'OON'); eq('ДОН', 'DON'); eq('Дон', 'Don'); eq('Нохчийн', 'Noxçiyŋ');
  console.log('== Mots spéciaux N en majuscules inchangés');
  eq('ПЛАН', 'PLAN');
  console.log('== Хорасан garde son n ; « ь » entre consonne et « о » = i');
  eq('Хорасан-Резавин', 'Xorasan-Rezaviŋ'); eq('Хорасан', 'Xorasan'); eq('ХОРАСАН', 'XORASAN'); eq('Хорасанан', 'Xorasanaŋ');
  eq('фьорд', 'fiord'); eq('каньон', 'kanion'); eq('Кастильо', 'Kastilio'); eq('КАНЬОН', 'KANION'); eq('ФЬОРДАН', 'FIORDAŊ');
  eq('ГӀеуьньон', 'Ġeünion'); eq('хьо', 'ẋo'); eq('ньоь', 'nö'); eq('Пьер', 'Pier');
  console.log('== lignes de replacements.txt réactivées');
  eq('эхь', 'äẋ'); eq('Эхь', 'Äẋ'); eq('кхелин', 'qölin'); eq('евзин', 'yövzin'); eq('тӀееар', 'ṫeyear'); eq('цӀевн', 'ċövn');
  eq('Сьюзен', 'Syuzen'); eq('Къевкъ', 'Q̇övq̇'); eq('НьевгӀ', 'Nievġ'); eq('бевзина', 'bövzina'); eq('девзина', 'dövzina'); eq('екъаелла', 'yeq̇ayella'); eq('ехкаел', 'yexkayel');

  console.log('== « Боран » : nom propre = Boran, génitif devant un mot en minuscule = Boraŋ');
  eq('йу Боран кӀошт', 'yu Boraŋ k̇oşt'); eq('Боран гӀалин гуо', 'Boraŋ ġaliŋ guo');
  eq('Шейх Боран ( ) — Иранан', 'Şeyx Boran ( ) — Iranaŋ'); eq('Боран ( ) — Туркойчоьнан', 'Boran ( ) — Turkoyçönaŋ');
  eq('Боран (Батталгази)', 'Boran (Battalgazi)'); eq('Боран', 'Boran'); eq('боран', 'boraŋ'); eq('БОРАН (', 'BORAN ('); eq('Боранан', 'Boranaŋ');

  eq('левзина', 'lövzina'); eq('Левзина', 'Lövzina'); eq('левзин', 'lövziŋ'); eq('левзинчу', 'lövzinçu'); eq('бевзина', 'bövzina'); eq('евзин', 'yövzin');

  eq('левзича', 'lövziça'); eq('левзичура', 'lövziçura'); eq('левзичахьа', 'lövziçaẋa'); eq('Бевзина', 'Bövzina'); eq('евзина', 'yövzina'); eq('Евзина', 'Yövzina');

  eq('Вевза', 'Vövza'); eq('вевзира', 'vövzira'); eq('Бевзира', 'Bövzira'); eq('Девзина', 'Dövzina'); eq('Евзаш', 'Yövzaş'); eq('Евзира', 'Yövzira'); eq('тевзана', 'tövzana'); eq('вевзин', 'vövzin');

  eq('зевзалг', 'zövzalg'); eq('невзаимной', 'nevzaimnoy');

  eq('евзуш', 'yövzuş'); eq('Евзуш', 'Yövzuş'); eq('евзен', 'yövzeŋ'); eq('Евзен', 'Yövzeŋ'); eq('евзеров', 'evzerov');

  eq('йевзуш', 'yövzuş'); eq('Плевзен', 'Plevzeŋ'); eq('вевзуш', 'vövzuş');

  eq('Ивье', 'Ivie'); eq('Ивьенан', 'Ivienaŋ'); eq('ИВЬЕ', 'IVIE'); eq('ИВЬЕНАН', 'IVIENAŊ');

  console.log('== mots et sigles en majuscules : la palochka s’écrit J majuscule');
  eq('РӀА', 'RJA'); eq('РIА', 'RJA'); eq('РӀА академик', 'RJA akademik'); eq('МӀМ', 'MJM'); eq('СӀПС', 'SJPS'); eq('РМӀА', 'RMJA');
  eq('ЦГӀМӀ', 'CĠMJ'); eq('БӀЕ', 'BJE'); eq('МӀАРА', 'MJARA'); eq('ЙОӀ', 'YOJ'); eq('ШАРӀ', 'ŞARJ'); eq('ЦӀЕ', 'ĊE'); eq('мӀара', 'mjara'); eq('МӀара', 'Mjara'); eq('Ӏаьржа', 'Järƶa');

  eq('Ф. Бёрнген', 'F. Börngen'); eq('Щёкин', 'Şökiŋ'); eq('Щёкинан', 'Şökinaŋ'); eq('Щёкино', 'Şökino');

  eq('ПОНОМАРЁВА', 'PONOMARYOVA'); eq('Пономарёва', 'Ponomaryova'); eq('АКТЁР', 'AKTYOR'); eq('Ёлка', 'Yolka'); eq('ЁЛКА', 'YOLKA'); eq('щётка', 'şyotka');

  eq('ЮЬРДАХА', 'YÜRDAXA'); eq('ЕВРОСОЮЗА', 'YEVROSOYUZA'); eq('ЕРГОЛЬСКАЯ', 'YERGOLSKAYA'); eq('БИЛГАЛЪЯЬККХИНА', 'BILGALƏYÄKQINA');
  eq('Юьртахь', 'Yürtaẋ'); eq('Ян', 'Yan'); eq('Я', 'Ya');

  console.log('== « ен » espagnol = en ; « ен » tchétchène inchangé');
  eq('Каса ен Зона Федерал', 'Kasa en Zona Federal'); eq('Лома де ен Медио', 'Loma de en Medio'); eq('Кристо ен эль Камино', 'Kristo en el Kamino'); eq('Ранчо ен Паз', 'Ranço en Paz');
  eq('суьдхочо ен кхел', 'südxoço yeŋ qel'); eq('Европехь ен кегийра', 'Yevropeẋ yeŋ kegiyra'); eq('Каса ен', 'Kasa eŋ');

  eq('нохчаша ен кхел, ткъа суьдхочо ен меттиг', 'noxçaşa yeŋ qel, tq̇a südxoço yeŋ mettig'); eq('а ен ен б', 'a yeŋ yeŋ b'); eq('суьдхочо ен кхел ен меттиг ен а', 'südxoço yeŋ qel yeŋ mettig yeŋ a');

  console.log('== verbe « евл- »');
  eq('евлла', 'yövlla'); eq('Евлла', 'Yövlla'); eq('ЕВЛЛА', 'YÖVLLA'); eq('Евлира', 'Yövlira'); eq('бевлира', 'bövlira'); eq('Бевлла', 'Bövlla'); eq('вевлла', 'vövlla');
  eq('йевлла', 'yövlla'); eq('араевлла', 'arayövlla'); eq('билгалъевлла', 'bilgaləyövlla'); eq('къевлина', 'q̇övlina'); eq('йухадевлира', 'yuxadövlira');
  eq('Мевлана', 'Mevlana'); eq('Севлиево', 'Sevlievo'); eq('Бахчелиевлер', 'Baxçelievler');

  eq('евлча', 'yövlça'); eq('евлчи', 'yövlçi'); eq('евлича', 'yövliça'); eq('хьалаевлчи', 'ẋalayövlçi'); eq('Евлоев', 'Evloev'); eq('Йевлах', 'Yevlax');

  console.log('TOTAL : ' + ok + ' OK, ' + ko + ' échec(s)');
  process.exit(ko ? 1 : 0);
})();
