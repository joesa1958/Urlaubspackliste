// Logik der Ausstattung (nur erfundene Daten). Aufruf: node --test tests/ausstattung.test.cjs
const test = require('node:test'), assert = require('node:assert/strict'), A = require('../ausstattung.js');
const m = (name, x = {}) => ({ name, vorhanden: true, nutzung: 'eigen', quelle: 'q1', ...x });
const pkg = (id, merkmale, x = {}) => ({ format: A.F_ERGEBNIS, id, auftrag: null, unterkunft: null, status: 'vollstaendig', recherchiert: '2027-01-10', quellen: [{ id: 'q1', titel: 'Haus Beispiel', url: 'https://haus.example.org/a1', offiziell: true }], merkmale, ...x });
const imp = (st, p, x = {}) => A.apply(st, { do: 'import', pkg: A.parse(p), on: '2027-01-10', ...x });
const get = (st, n) => (st.equip.items || []).find(i => i.n === n);
const order = (st, id = 'a-1') => A.apply(st, { do: 'order', uid: 'u-1', order: { id, kind: 'neu', on: '2027-01-09', url: 'https://haus.example.org/a1', name: 'Haus', unit: 'A1' } });

test('Katalog: Schlüssel eindeutig, Gruppen gültig, eigener Name wird erkannt', () => {
  assert.equal(new Set(A.CATALOG.map(c => c[0])).size, A.CATALOG.length);
  A.CATALOG.forEach(c => { assert.ok(A.GROUPS.some(g => g[0] === c[2]), c[0]); if (c[0] !== 'personen') assert.equal((A.classify(c[1]) || [])[0], c[0], c[1]); });
});
test('ähnliche Begriffe werden nicht verwechselt', () => {
  const k = n => (A.classify(n) || [])[0];
  assert.deepEqual(['Geschirrspüler', 'Geschirr und Besteck', 'Waschbecken', 'Waschmaschine', 'Trockner', 'Haartrockner', 'Nespresso-Maschine', 'Filterkaffeemaschine', 'Schlafsofa', 'Sofa', 'Hundebett'].map(k),
    ['geschirrspueler', 'geschirr', 'waschbecken', 'waschmaschine', 'waeschetrockner', 'foen', 'kapselmaschine', 'kaffeemaschine', 'schlafsofa', 'sofa', 'hundekorb']);
});
test('Import legt Merkmale mit Gruppe, Nutzung, Quelle und Datum an', () => {
  const st = {}; imp(st, pkg('e-1', [m('Herd', { detail: '2 Platten' }), m('Waschmaschine', { nutzung: 'gemeinsam' }), m('Fernseher', { anzahl: 2 }), m('Aufzug', { vorhanden: false })]));
  assert.equal(get(st, 'Herd').g, 'kueche'); assert.equal(get(st, 'Waschmaschine').use, 'gemein'); assert.equal(get(st, 'Fernseher').q, 2); assert.equal(get(st, 'Aufzug').no, true);
  assert.equal(st.equip.at, '2027-01-10'); assert.equal(get(st, 'Herd').src, 'https://haus.example.org/a1'); assert.equal(get(st, 'Backofen'), undefined);
});
test('dasselbe Ergebnis zweimal: keine doppelten Merkmale', () => {
  const st = {}, p = pkg('e-1', [m('Herd'), m('Herd')]); imp(st, p); const one = JSON.stringify(st); imp(st, p); assert.equal(JSON.stringify(st), one); assert.equal(st.equip.items.length, 1);
  imp(st, pkg('e-2', [m('Kochfeld')], { recherchiert: '2027-01-11' })); assert.equal(st.equip.items.length, 1);
});
test('Aktualisierung: Handeinträge, geänderte Felder und Löschungen bleiben', () => {
  const st = {}; imp(st, pkg('e-1', [m('Herd', { detail: '2 Platten' }), m('Toaster'), m('Safe'), m('WLAN')]));
  A.apply(st, { do: 'item', isNew: true, i: 'm-1', key: 'wasserkocher', patch: { n: 'Wasserkocher', d: 'rot', g: 'kueche', use: 'eigen' } });
  A.apply(st, { do: 'item', i: 'r-herd', patch: { d: 'vorne links defekt' } }); A.apply(st, { do: 'del', i: 'r-toaster' });
  imp(st, pkg('e-2', [m('Herd', { detail: '4 Platten', nutzung: 'gemeinsam' }), m('Toaster'), m('Wasserkocher', { detail: 'weiß' }), m('WLAN', { detail: 'kostenlos' }), m('Föhn')], { recherchiert: '2027-02-01' }));
  assert.equal(get(st, 'Herd').d, 'vorne links defekt'); assert.equal(get(st, 'Herd').use, 'gemein'); assert.equal(get(st, 'Wasserkocher').d, 'rot'); assert.equal(get(st, 'Toaster'), undefined);
  assert.equal(get(st, 'WLAN').d, 'kostenlos'); assert.ok(get(st, 'Föhn')); assert.equal(get(st, 'Safe').gone, true); assert.equal(st.equip.items.filter(i => i.key === 'wasserkocher').length, 1);
  A.apply(st, { do: 'unhide' }); imp(st, pkg('e-3', [m('Toaster'), m('Safe')], { status: 'teilweise', recherchiert: '2027-02-02' })); assert.ok(get(st, 'Toaster')); assert.equal(get(st, 'Safe').gone, undefined); assert.equal(get(st, 'WLAN').gone, undefined);
});
test('abgewählte Merkmale werden nicht übernommen', () => { const st = {}; imp(st, pkg('e-1', [m('Herd'), m('Safe')]), { skip: ['safe'] }); assert.equal(get(st, 'Safe'), undefined); });
test('eigen und gemeinschaftlich nebeneinander', () => {
  const st = {}, l = [m('Waschmaschine'), m('Waschmaschine', { nutzung: 'gemeinsam' })]; imp(st, pkg('e-1', l)); assert.equal(st.equip.items.length, 2); imp(st, pkg('e-2', l.reverse(), { recherchiert: '2027-01-12' })); assert.equal(st.equip.items.length, 2);
});
test('Auftrag: nur einer offen, falsche oder alte Ergebnisse werden abgewiesen', () => {
  const st = {}; order(st); order(st, 'a-2'); assert.equal(st.equip.order.id, 'a-1');
  assert.ok(A.reject(st.equip, A.parse(pkg('e-1', [m('Herd')], { auftrag: 'a-9' })))); assert.ok(A.reject(st.equip, A.parse(pkg('e-1', [m('Herd')], { unterkunft: 'u-9' }))));
  imp(st, pkg('e-9', [m('Herd')], { auftrag: 'a-9' })); assert.equal(st.equip.items, undefined);
  imp(st, pkg('e-1', [m('Herd')], { auftrag: 'a-1', unterkunft: 'u-1' })); assert.equal(st.equip.order.end, 'uebernommen'); assert.ok(A.reject(st.equip, A.parse(pkg('e-1', [m('Herd')]))));
  order(st, 'a-3'); assert.equal(st.equip.order.id, 'a-3');
});
test('Auftragsdatei: vollständig, ohne Handeinträge und ohne weitere Stationsdaten', () => {
  const st = { booking: 'GEHEIM-1', phone: '+49 1' }; imp(st, pkg('e-1', [m('Herd')])); A.apply(st, { do: 'item', isNew: true, i: 'm-1', key: 'x-privat', patch: { n: 'Privates', g: 'sonst' } }); order(st);
  const f = A.orderFile(st.equip), t = JSON.stringify(f); assert.equal(f.format, A.F_AUFTRAG); assert.equal(f.unterkunft, 'u-1'); assert.equal(f.bekannt.length, 1); assert.ok(!/GEHEIM|Privates|\+49/.test(t)); assert.ok(A.prompt(st.equip).includes('a-1'));
});
test('fehlerhafte Dateien werden mit Grund abgelehnt', () => {
  const bad = (x, re) => assert.throws(() => A.parse(x), re);
  bad('{kaputt', /JSON/); bad({ format: 'womo-review-v1' }, /Format/); bad(pkg('e-1', []), /Keine/); bad(pkg('e-1', [m('Herd', { quelle: 'q7' })]), /Quelle/); bad(pkg('e-1', [m('Herd', { quelle: 'constructor' })]), /Quelle/);
  bad(pkg('e-1', [m('Herd', { vorhanden: 'ja' })]), /vorhanden/); bad(pkg('e-1', [m('Herd', { anzahl: 0 })]), /Anzahl/); bad(pkg('e-1', [m('Herd')], { recherchiert: '2027-02-31' }), /datum/i);
  bad(pkg('e-1', [m('Herd')], { quellen: [{ id: 'q1', url: 'javascript:alert(1)' }] }), /Quelle/); bad(pkg('../x', [m('Herd')]), /ID/); assert.ok(A.parse('```json\n' + JSON.stringify(pkg('e-1', [m('Herd')])) + '\n```'));
});
test('Schreibvorgänge lassen sich nach einem Abgleich-Konflikt erneut abspielen', () => {
  const ops = [{ do: 'import', pkg: A.parse(pkg('e-1', [m('Herd'), m('Safe')])) }, { do: 'item', i: 'r-herd', patch: { d: 'neu' } }], a = {}, b = {}; ops.forEach(o => A.apply(a, o));
  A.apply(b, { do: 'item', isNew: true, i: 'm-2', key: 'grill', patch: { n: 'Grill', g: 'aussen' } }); ops.forEach(o => A.apply(b, o)); assert.equal(b.equip.items.length, 3); assert.equal(a.equip.items.length, 2); assert.equal(get(b, 'Herd').d, 'neu'); assert.equal(ops[0].pkg.items[0].by, undefined);
});
test('eingefügter Text wird gruppiert', () => {
  const r = A.fromText('Wohnfläche ca. 63 m²\nKüche:\n- 2-Platten Herd\n- Kühlschrank mit Gefrierfach\nBad\nHaartrockner, Handtücher\nWaschmaschine und Trockner im Keller zur Mitbenutzung\nKein Aufzug\nWLAN: ja\n2 Fernseher', { id: 't-1', at: '2027-01-10' }), g = k => r.pkg.items.find(i => i.key === k);
  ['wohnflaeche', 'herd', 'kuehlschrank', 'gefrierfach', 'foen', 'handtuecher', 'waschmaschine', 'waeschetrockner', 'aufzug', 'wlan', 'tv'].forEach(k => assert.ok(g(k), k));
  assert.equal(g('waschmaschine').use, 'gemein'); assert.equal(g('herd').use, ''); assert.equal(g('aufzug').no, true); assert.equal(g('tv').q, 2); assert.equal(r.pkg.status, 'teilweise'); assert.equal(r.unknown.length, 0);
});
test('Merkmal und Zusatzzeile werden zusammengeführt', () => {
  const r = A.fromText('Internet\nWLAN\nTV\nTV Anzahl : 2\nKüche\nArt der Küche : offen\nHerd\nArt des Herdes : 2-Platten', { id: 't-1', at: '2027-01-10' }).pkg.items, g = k => r.find(i => i.key === k);
  assert.equal(r.length, 4); assert.equal(g('tv').q, 2); assert.equal(g('herd').d, '2-Platten'); assert.equal(g('kueche').d, 'offen'); assert.equal(g('wlan').n, 'WLAN');
});
