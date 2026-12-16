/* Conversion des gros textes hors de la page (voir bigtext.js). Même moteur, mêmes données que la page. */
'use strict';
self.window = self;
importScripts('transliterate.js');
console.log = function () {}; // le moteur est bavard

self.onmessage = function (e) {
  if ('data' in e.data) { extensionData = e.data.data; return; }
  try {
    if (!extensionData || !extensionData.isLoaded) throw new Error('données absentes');
    self.postMessage({ id: e.data.id, out: translate(e.data.text) });
  } catch (err) {
    self.postMessage({ id: e.data.id, error: String(err) });
  }
};
