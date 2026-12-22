// Packliste als Walze und als Liste, mit nachgebauter Dropbox (nur erfundene Daten, kein Internet). Aufruf: node tests/packliste.cjs [Bilderordner]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const ROOT = path.join(__dirname, '..'), OUT = process.argv[2], TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const sec = (id, title, items, x = {}) => ({ id, title, items: items.map(([t, icon, y], n) => ({ id: id + n, text: t, ...(icon ? { icon } : {}), ...y })), ...x });
const doc0 = () => ({ v: 1, seeded: { template: true, 'import-sachen': true }, tpls: ['vorlage'], groups: [{ id: 'g1', name: 'Urlaub', trip: true, lists: ['l1', 'l2'] }],
  lists: { vorlage: { name: 'Vorlage', sections: [{ id: 'v', title: '', items: [] }] },
    l1: { name: 'Inselreise an der Nordsee', icon: 'island', color: 'blau', date: '2027-07-01', trip: { stations: [{ id: 's1', name: 'Insel', from: '2027-07-01', equip: { items: [{ id: 'm1', n: 'Herd', g: 'kueche', use: 'eigen' }] } }] }, sections: [
      sec('a', 'Kleidung', [['Regenjacke', '🧥', { resp: 'B' }], ['Wanderschuhe', '🥾', { note: 'Vorher imprägnieren.\nErsatzschnürsenkel mitnehmen.' }], ['Badesachen', '🩳', { resp: 'A' }], ['Pullover', '🧶'], ['Abgewählt', '🎩', { sel: false }]]),
      sec('b', 'Bad', [['Zahnbürsten', '🪥'], ['Sonnencreme mit besonders langem Namen und Lichtschutzfaktor 50', '🧴', { resp: 'J' }], ['Handtücher']]),
      sec('c', 'Vor der Abfahrt', [['Müll rausbringen', '🗑️'], ['Reiseapotheke prüfen', '💊', { due: '2027-06-28' }]], { task: true })] },
    l2: { name: 'Kurze Liste', icon: 'sea', color: 'rosa', sections: [sec('z', '', [['Eins'], ['Zwei']])] } } });
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url === '/' ? 'index.html' : path.normalize(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'Content-Type': TYPES[path.extname(f)] || 'text/plain' }); r.end(e ? '' : b); }); }).listen(0);
  const B = `http://127.0.0.1:${srv.address().port}/`, br = await chromium.launch();
  const cloud = { doc: doc0(), rev: 1, down: false, writes: [] }; let n = 0; const ok = t => console.log(`ok ${++n} - ${t}`);
  const device = async viewport => {
    const c = await br.newContext({ viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'de-DE', timezoneId: 'Europe/Berlin' });
    await c.addInitScript(() => { if (!localStorage.getItem('urlaub.refresh')) localStorage.setItem('urlaub.refresh', '"test"'); });
    await c.route(u => !u.href.startsWith(B), async rt => {
      const q = rt.request(), u = q.url(), J = (b, s = 200, h = {}) => rt.fulfill({ status: s, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Expose-Headers': '*', ...h }, body: JSON.stringify(b) });
      if (!/dropboxapi/.test(u) || cloud.down) return rt.abort();
      if (q.method() === 'OPTIONS') return rt.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' } });
      if (u.endsWith('oauth2/token')) return J({ access_token: 'x', expires_in: 9999 });
      const a = JSON.parse(q.headers()['dropbox-api-arg'] || '{}');
      if (u.endsWith('files/download') && a.path === '/urlaubspackliste.json') return J(cloud.doc, 200, { 'Dropbox-API-Result': JSON.stringify({ rev: String(cloud.rev) }) });
      if (u.endsWith('files/upload')) { cloud.writes.push(a.path); if (a.mode.update !== String(cloud.rev)) return J('conflict', 409); cloud.doc = JSON.parse(q.postData()); return J({ rev: String(++cloud.rev) }); }
      if (u.endsWith('list_folder')) return J({ has_more: false, entries: [] });
      return J('path/not_found', 409);
    });
    const p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); await p.goto(B + '#/liste/l1'); await p.waitForTimeout(500); return p;
  };
  const p = await device({ width: 390, height: 844 }), T = (s, pg = p) => pg.locator(s).first().click(), wait = (t = 150) => p.waitForTimeout(t);
  const shot = (name, pg = p) => OUT ? pg.screenshot({ path: path.join(OUT, name + '.png') }) : null;
  const names = (pg = p) => pg.locator('.pname').allTextContents(), txt = (s, pg = p) => pg.locator(s).first().textContent(), item = (t, pg = p) => T(`.pcheck:has-text("${t}")`, pg);
  const marks = () => Object.keys(cloud.doc.lists.l1.marks || {}).sort(), before = JSON.stringify(cloud.doc), sync = pg => pg.evaluate(() => sync());

  assert.equal(await p.locator('.packlist').count(), 0); await shot('0-Start'); await T('[data-act=runStart]'); assert.equal(await p.locator('.wheel').count(), 1); await shot('1-Walze'); ok('Walze ist Standard und startet wie bisher');
  await T('[data-v=liste]'); assert.deepEqual(await p.locator('.pgname').allTextContents(), ['Kleidung', 'Bad', 'Vor der Abfahrt']);
  assert.deepEqual((await names()).slice(0, 4), ['Regenjacke', 'Wanderschuhe', 'Badesachen', 'Pullover']); assert.equal((await names()).length, 9); assert.equal(await p.locator('.prow .itemicon').count(), 8); assert.equal(await txt('.ptitle .count'), '0 von 9 gepackt'); ok('Liste: Gruppen, Reihenfolge und Symbole übernommen, Abgewähltes fehlt');
  await item('Regenjacke'); await item('Wanderschuhe'); await item('Zahnbürsten'); assert.equal(await txt('.ptitle .count'), '3 von 9 gepackt'); assert.equal(await txt('.pgcount'), '2 von 4 gepackt');
  assert.match(await p.locator('.prow.isdone .pname').first().evaluate(e => getComputedStyle(e).textDecorationLine), /line-through/); await shot('2-Liste'); ok('Abhaken: durchgestrichen, Fortschritt gesamt und je Gruppe');
  await item('Zahnbürsten'); assert.equal(await txt('.ptitle .count'), '2 von 9 gepackt'); await item('Zahnbürsten'); ok('erneutes Antippen öffnet den Punkt wieder');
  await T('.phide'); assert.equal((await names()).length, 6); assert.equal(await txt('.ptitle .count'), '3 von 9 gepackt'); assert.equal(await txt('.pgcount'), '2 von 4 gepackt'); await item('Badesachen'); assert.deepEqual((await names()).slice(0, 2), ['Pullover', 'Sonnencreme mit besonders langem Namen und Lichtschutzfaktor 50']);
  await p.locator('.pcheck').first().click(); assert.equal((await names()).length, 5); ok('Ausblenden wirkt sofort, Fortschritt zählt weiter alles, Doppeltipp hakt nichts Falsches ab');
  await wait(400); await item('Pullover'); assert.deepEqual(await p.locator('.pgname').allTextContents(), ['Bad', 'Vor der Abfahrt']); assert.equal(await txt('.ptitle .count'), '5 von 9 gepackt'); await shot('3-Liste-ausgeblendet'); ok('Gruppe ohne offene Punkte ist ausgeblendet');
  await T('[data-v=walze]'); assert.equal(await p.locator('.phide').getAttribute('aria-checked'), 'true'); assert.equal(await p.locator('.wslot.isdone').count(), 0); assert.match(await txt('.bar .count'), /5 \/ 9/); assert.equal(await p.locator('.dots .done').count(), 5); await shot('4-Walze-ausgeblendet');
  const cur = await txt('.w0 .wtext'); await T('[data-act=runDone]'); assert.notEqual(await txt('.w0 .wtext'), cur); assert.ok(!(await p.locator('.wtext').allTextContents()).includes(cur)); assert.match(await txt('.bar .count'), /6 \/ 9/); await p.reload(); await wait(500); assert.equal(await p.locator('.phide').getAttribute('aria-checked'), 'true');
  await T('.phide'); assert.ok(await p.locator('.wslot.isdone').count() > 0); await T(`.wslot.isdone:has-text("${cur.slice(0, 20)}")`); assert.match(await txt('.bar .count'), /5 \/ 9/); await T('[data-v=liste]'); assert.equal((await names()).length, 9); ok('Walze: Ausblenden, Fortschritt, nach Neustart gemerkt, Ausschalten zeigt alles');
  await T('.pghead'); assert.equal((await names()).length, 5); await p.reload(); await wait(500); assert.equal(await p.locator('.packlist').count(), 1); assert.equal((await names()).length, 5); await shot('5-Gruppe-zu'); await T('.pghead'); assert.equal((await names()).length, 9); ok('Gruppen einzeln zuklappen; Ansicht und Gruppen nach Neustart gemerkt');
  await T('.pinfo'); assert.match(await txt('.notebody'), /imprägnieren/); await T('[data-close]'); ok('Erklärung öffnet sich, ohne abzuhaken');
  await T('[data-v=walze]'); assert.match(await txt('.bar .count'), /5 \/ 9/); assert.equal(await txt('.w0 .wtext'), 'Sonnencreme mit besonders langem Namen und Lichtschutzfaktor 50'); await T('[data-act=runDone]'); await T('[data-v=liste]'); assert.equal(await txt('.ptitle .count'), '6 von 9 gepackt'); ok('Häkchen gelten sofort in beiden Ansichten');

  await wait(1300); await sync(p); assert.deepEqual(marks(), ['a0', 'a1', 'a2', 'a3', 'b0', 'b1']);
  const q = await device({ width: 820, height: 1180 }); assert.equal(await q.locator('.packlist').count(), 0); await T('[data-v=liste]', q); assert.equal(await txt('.ptitle .count', q), '6 von 9 gepackt'); await shot('6-iPad', q); assert.equal(await q.locator('.phide').getAttribute('aria-checked'), 'false'); await T('.phide', q); assert.equal((await names(q)).length, 3); assert.equal((await names()).length, 9); await T('.phide', q); ok('zweites Gerät: gleicher Packstand, eigene Ansicht und eigener Schalter');
  cloud.down = true; await item('Handtücher'); await item('Regenjacke', q); await wait(1100); cloud.down = false; await sync(p); await sync(q); await sync(p); await wait(200);
  assert.deepEqual(marks(), ['a1', 'a2', 'a3', 'b0', 'b1', 'b2']); assert.equal(await txt('.ptitle .count'), '6 von 9 gepackt'); assert.equal(await txt('.ptitle .count', q), '6 von 9 gepackt'); ok('beide Geräte ohne Netz geändert: beide Änderungen bleiben');
  const now = JSON.parse(JSON.stringify(cloud.doc)); delete now.lists.l1.marks; assert.deepEqual(now, JSON.parse(before)); assert.ok(cloud.writes.every(x => x === '/urlaubspackliste.json')); ok('außer den Häkchen ist nichts an den Daten verändert, auch die Ausstattung nicht');
  await item('Regenjacke'); await item('Müll'); await item('Reiseapotheke'); assert.match(await txt('.palldone'), /Alles gepackt/); await wait(1100); await sync(p); assert.ok(cloud.doc.lists.l1.lastDone); assert.equal(cloud.doc.lists.l1.sections[2].items[1].dueDone, true); await shot('7-Alles-gepackt'); await T('[data-v=walze]'); assert.match(await txt('.finished .sub'), /Alle 9 Punkte/); await T('[data-v=liste]'); await T('[data-act=restart]'); assert.equal(await txt('.ptitle .count'), '0 von 9 gepackt'); ok('alles gepackt und neue Packrunde');
  await p.goto(B + '#/liste/l2'); await wait(); assert.equal(await p.locator('.pghead').count(), 0); assert.equal((await names()).length, 2); ok('Liste ohne Abschnitte');
  for (const v of ['liste', 'walze']) { await T(`[data-v=${v}]`, q); for (const w of [320, 375, 390, 430, 744, 820, 1024, 1180]) { await q.setViewportSize({ width: w, height: 900 }); await q.waitForTimeout(60); assert.ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.phide,.bar,.ptitle')].every(e => e.scrollWidth <= e.clientWidth + 1)), `${v} zu breit bei ${w}`); if (w === 320) await shot('8-schmal-' + v, q); } await q.setViewportSize({ width: 375, height: 667 }); await q.waitForTimeout(60); await shot('9-klein-' + v, q); } ok('kein Überlauf von 320 bis 1180 Pixel');
  assert.deepEqual([...p.errors, ...q.errors], []); ok('keine Programmfehler'); await br.close(); srv.close();
})().catch(e => { console.error('FEHLER', e); process.exit(1); });
