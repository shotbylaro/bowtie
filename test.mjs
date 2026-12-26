// node test.mjs: výpočty cyklu a čtení zálohy z index.html
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
const html = readFileSync(new URL('index.html', import.meta.url), 'utf8'), zdroj = html.match(/<script id="kod">(.*?)<\/script>/s)[1];
const { naPozor, cistDoktor, naCislo: c, naIso, dnesek, dnu, konec, zacni, ukonci, odhad, druh, nacti, uloz, pozitivni, faze, emoceVeFazich, kdeVCyklu, tedByva, historie, navodNaPlochu, planB, zbyva, udalosti, ics, google, pripominka, cistTelo, delkaPodleTela, nejistota, souhrn, podleTestu, ukazIntimni, cistNastaveni, zprava, pdf, zJson, zeZdravi, sesbirane, spoj, precti, EN, tr, vychoziJazyk, PRIZNAKY, VOLBY, BYVA, FAZE, prepni } =
  new Function(zdroj + 'return { naPozor, cistDoktor, naCislo, naIso, dnesek, dnu, konec, zacni, ukonci, odhad, druh, nacti, uloz, pozitivni, faze, emoceVeFazich, kdeVCyklu, tedByva, historie, navodNaPlochu, planB, zbyva, udalosti, ics, google, pripominka, cistTelo, delkaPodleTela, nejistota, souhrn, podleTestu, ukazIntimni, cistNastaveni, zprava, pdf, zJson, zeZdravi, sesbirane, spoj, precti, EN, tr, vychoziJazyk, PRIZNAKY, VOLBY, BYVA, FAZE, prepni: j => { jazyk = j; } };')();

assert.equal(c('2026-03-30') - c('2026-03-28'), 2); // přes změnu času
assert.equal(naIso(dnesek(new Date(2026, 11, 23, 0, 5))), '2026-12-23'); // těsně po půlnoci
assert.deepEqual([1, 2, 4, 5, 28].map(dnu), ['den', 'dny', 'dny', 'dní', 'dní']);

// bez zápisu a s jedním zápisem
assert.equal(odhad([], c('2026-12-23')).pristi, null);
let o = zacni([], c('2026-12-01'));
assert.equal(naIso(odhad(o, c('2026-12-10')).pristi), '2026-12-29');

// začátek poblíž existující menstruace ji opraví, daleko založí novou
assert.deepEqual(zacni(o, c('2026-11-29')), [{ od: c('2026-11-29'), do: null }]);
assert.deepEqual(zacni(o, c('2026-12-03')), [{ od: c('2026-12-03'), do: null }]);
assert.equal(zacni(o, c('2026-12-28')).length, 2);
assert.equal(zacni(o, c('2026-11-03'))[0].od, c('2026-11-03')); // starší zápis se zařadí dopředu

// konec
o = ukonci(o, c('2026-12-04'));
assert.equal(o[0].do, c('2026-12-04'));
assert.deepEqual(ukonci(o, c('2026-12-20')), o); // moc pozdě, nic se nezmění
assert.equal(konec({ od: 100, do: null }, 5, 102), 102); // nesahá do budoucna
assert.equal(konec({ od: 100, do: null }, 5, 200), 104);

// cykly 27, 31, 29 a zapomenutý měsíc (90 dní), který se nepočítá
const starty = [0, 90, 117, 148, 177].map(n => ({ od: c('2026-06-01') + n, do: c('2026-06-01') + n + 4 }));
const posl = starty.at(-1).od, v = odhad(starty, posl + 10);
assert.deepEqual([v.cykly, v.delka, v.min, v.max, v.typ, v.zpozdeni], [[27, 31, 29], 29, 27, 31, 5, 0]);
const D = n => druh(starty, v, posl + n - 1, posl + 10);
assert.deepEqual([1, 5, 6, 7, 8, 20, 21, 30, 34, 35].map(D), ['m', 'm', '', '', 'f', 'f', '', 'o', 'o', '']);

// ovulace 14 dní před další menstruací, po měsíčním výpadku ne, vždy uvnitř plodných dnů
assert.deepEqual(v.ovulace.slice(0, 5).map(n => n - posl), [-74, -43, -14, 15, 44]);
assert.equal(D(16), 'f');
assert.equal(odhad([0, 18, 36].map(n => ({ od: posl + n, do: posl + n + 3 })), posl + 40).ovulace.length, 0); // krátké cykly

// zpoždění: nic dalšího se neodhaduje
const z = odhad(starty, posl + 32);
assert.ok(z.ovulace.every(n => n < posl)); assert.equal(z.zpozdeni, 3); assert.equal(z.menstruace.length, 0);
assert.equal(odhad(starty, posl + 29).zpozdeni, 0); // den, kdy má přijít, ještě není zpoždění

// záloha tam a zpět, cizí a rozbité soubory
const d = { obdobi: starty, dny: { '2026-12-01': { p: ['křeče'], t: 'nic moc' } } };
assert.deepEqual(nacti(uloz(d)), d);
for (const spatne of ['{}', '[]', 'null', 'x', '{"obdobi":[{"od":"2026-02-31"}]}', '{"obdobi":[{"od":"2026-02-05","do":"2026-02-01"}]}', '{"obdobi":[null]}']) assert.throws(() => nacti(spatne), spatne);
assert.deepEqual(nacti('{"obdobi":[],"dny":{"2026-12-01":{"p":["<b>"],"t":5},"x":{}}}').dny, { '2026-12-01': { p: [], t: '5' } });

// sex a další volby: tam a zpět, neznámé hodnoty pryč (stará záloha bez nich je výš)
const s = { obdobi: starty, dny: { '2026-12-01': { p: [], t: '', sex: 'chráněný', krvaceni: 'slabé', vytok: 'krémový', test: 'negativní', antikoncepce: 'vzatá' } } };
assert.deepEqual(nacti(uloz(s)), s);
assert.deepEqual(nacti('{"obdobi":[],"dny":{"2026-12-01":{"sex":"<b>","test":["pozitivní"],"krvaceni":1,"cizi":"x"}}}').dny, { '2026-12-01': { p: [], t: '' } });

// pozitivní test zastaví odhad, zruší ho pozdější negativní test nebo nová menstruace
const T = (...dny) => pozitivni({ obdobi: starty, dny: Object.fromEntries(dny.map(([n, test]) => [naIso(posl + n), { p: [], t: '', test }])) });
assert.equal(T([30, 'pozitivní']), posl + 30);
assert.equal(T([30, 'pozitivní'], [32, 'negativní']), null);
assert.equal(T([-3, 'pozitivní']), null);
assert.equal(T(), null);
assert.equal(odhad(starty, posl + 10, true).menstruace.length, 0);

// fáze cyklu 28 dní s menstruací 5 dní, ovulace je 15. den
assert.deepEqual([1, 5, 6, 12, 13, 15, 17, 18, 21, 22, 28].map(n => faze(n, 28, 5)), [0, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4]);

// emoce se počítají jen tam, kde je fáze známá, a jen emoce, ne tělo
const den = (n, ...p) => [naIso(posl + n), { p, t: '' }];
const em = emoceVeFazich({ obdobi: starty, dny: Object.fromEntries([den(-1, 'smutek', 'křeče'), den(-2, 'smutek', 'úzkost'), den(0, 'klid'), den(-120, 'klid'), den(40, 'klid')]) }, v);
assert.deepEqual(em, [[['klid', 1]], [], [], [], [['smutek', 2], ['úzkost', 1]]]);

// návod na přidání na plochu podle telefonu a prohlížeče, v appce z plochy a na počítači žádný
const ua = (userAgent, standalone, maxTouchPoints = 0, zPlochy = false) => navodNaPlochu({ userAgent, standalone, maxTouchPoints }, zPlochy);
const chromeA = 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', safari = 'Version/26.0 Mobile/15E148 Safari/604.1';
assert.deepEqual([ua('iPhone ' + safari, false), ua('iPhone ' + safari.replace('26', '18'), false), ua('iPhone Instagram 400', false), ua('iPhone CriOS/140 Safari/604.1', false), ua('iPhone', true), ua('Macintosh ' + safari, false, 5), ua('Macintosh ' + safari)], ['novy', 'stary', 'jiny', 'jiny', null, 'safari', null]);
assert.deepEqual([ua(chromeA), ua('Mozilla/5.0 (Android 15; Mobile; rv:140.0) Firefox/140.0'), ua(chromeA.replace('Chrome', 'SamsungBrowser/28.0 Chrome')), ua(chromeA.replace('; K', '; K; wv')), ua(chromeA + ' Instagram 400'), ua(chromeA, undefined, 5, true)], ['android', 'android', 'samsung', 'vAppce', 'vAppce', null]);
{ // každý návod má v HTML svoje kroky (starší Safari ukazuje ten nejnovější) a ikony z manifestu existují
  const kroky = [...html.matchAll(/<li data-navod="([^"]+)"/g)].flatMap(m => m[1].split(' '));
  for (const [n, pocet] of [['safari', 3], ['novy', 4], ['stary', 0], ['jiny', 4], ['android', 3], ['samsung', 3], ['vAppce', 2]]) assert.equal(kroky.filter(k => k === n).length, pocet, n);
  for (const i of JSON.parse(readFileSync(new URL('manifest.webmanifest', import.meta.url), 'utf8')).icons) assert.ok(existsSync(new URL(i.src, import.meta.url)), i.src);
}

assert.deepEqual(nacti(JSON.stringify({ obdobi: [], dny: { '2026-12-01': { p: [], t: '', prasek: ['vecer', 'x', 'rano'] } } })).dny['2026-12-01'].prasek, ['rano', 'vecer']);

// nouzová antikoncepce: 72 a 120 hodin od sexu, bez času od půlnoci
const H = 36e5, t0 = new Date('2026-12-20T22:00').getTime(), nech = x => ({ p: [], t: '', sex: 'nechráněný', ...x });
let pb = planB({ '2026-12-20': nech({ cas: '22:00' }) }, t0 + H);
assert.deepEqual([pb.levonorgestrel - t0, pb.ulipristal - t0, pb.bezCasu], [72 * H, 120 * H, false]);
assert.equal(planB({ '2026-12-20': nech() }, t0).levonorgestrel, new Date('2026-12-23T00:00').getTime());
assert.equal(planB({ '2026-12-20': nech({ cas: '22:00' }) }, t0 + 120 * H), null);
for (const a of ['vzatá', 'nouzová', 'jiná metoda']) assert.equal(planB({ '2026-12-20': nech({ antikoncepce: a }) }, t0), null, a);
assert.ok(planB({ '2026-12-20': nech({ antikoncepce: 'zapomenutá' }) }, t0));
assert.equal(planB({ '2026-12-20': nech({ sex: 'chráněný' }) }, t0), null);
pb = planB({ '2026-12-20': nech({ cas: '22:00' }), '2026-12-22': nech() }, t0 + 50 * H); // rozhoduje nejstarší
assert.deepEqual([pb.klice.length, pb.levonorgestrel - t0], [2, 72 * H]);
assert.deepEqual([71 * H, 24 * H, 5.5 * H, 6e4, -1].map(zbyva), ['2 dny 23 h', '1 den 0 h', '5 h 30 min', '1 min', '0 min']);
const sCasem = { obdobi: [], dny: { '2026-12-20': nech({ cas: '22:00' }) } };
assert.deepEqual(nacti(uloz(sCasem)), sCasem);
assert.deepEqual(nacti('{"obdobi":[],"dny":{"2026-12-20":{"sex":"nechráněný","cas":"25:00"},"2026-12-21":{"sex":"chráněný","cas":"10:00"}}}').dny, { '2026-12-20': nech(), '2026-12-21': nech({ sex: 'chráněný' }) });

// kalendář: nejbližší menstruace a ovulace, konec je den po posledním dni
const u = udalosti(starty, v, posl + 10);
assert.deepEqual(u.map(x => [x.od - posl, x.po - posl]), [[29, 34], [15, 16]]);
assert.equal(udalosti(starty, v, posl + 20).length, 1); // ovulace už byla
assert.equal(udalosti(starty, z, posl + 32).length, 0);
const soubor = ics(u, new Date('2026-12-23T10:00:00.123Z'));
assert.ok(soubor.includes('\r\nDTSTAMP:20261223T100000Z\r\n') && soubor.includes(`DTSTART;VALUE=DATE:${naIso(posl + 29).replaceAll('-', '')}\r\n`) && soubor.endsWith('END:VCALENDAR\r\n'));
assert.ok(!/menstr|ovul/i.test(soubor + google(u[0])));
assert.ok(google(u[1]).endsWith(`&dates=${naIso(posl + 15).replaceAll('-', '')}/${naIso(posl + 16).replaceAll('-', '')}`));
const denne = pripominka('21:30', c('2026-12-23')), sd = ics([denne]);
assert.ok(['DTSTART:20261223T213000', 'RRULE:FREQ=DAILY', 'TRIGGER:PT0S', 'DURATION:PT5M'].every(r => sd.includes(`\r\n${r}\r\n`)));
assert.ok(google(denne).endsWith('&dates=20261223T213000/20261223T213000&recur=RRULE:FREQ%3DDAILY'));

// tělo: bez údajů 28, jinak podle věku a BMI, u nezletilých BMI ne
const D26 = c('2026-12-23'), P = t => delkaPodleTela(t, D26);
assert.deepEqual([P(), P({ vyska: 170, vaha: 60 }), P({ rok: 1989 }), P({ rok: 2007 }), P({ rok: 2000, vyska: 165, vaha: 115 }), P({ rok: 2010, vyska: 165, vaha: 115 })], [28, 28, 28, 29, 30, 29]);
const cyk = (...d) => { let n = D26 - 10 - d.reduce((a, b) => a + b, 0); return [n, ...d.map(x => n += x)].map(od => ({ od, do: od + 4 })); };
const L = (d, t) => odhad(cyk(...d), D26, false, t).delka, mlada = { rok: 2007 };
assert.deepEqual([L([], mlada), L([35], mlada), L([35, 35], mlada), L([35, 35, 35], mlada), L([35])], [29, 32, 33, 35, 35]);
const h = odhad(cyk(28, 28), D26, false, { hormony: true });
assert.deepEqual([h.plodne, h.ovulace, h.menstruace.length], [[], [], 13]);
assert.ok(emoceVeFazich({ obdobi: cyk(28), dny: { [naIso(D26)]: { p: ['klid'], t: '' } } }, h).every(e => !e.length));
assert.equal(planB({ '2026-12-20': nech() }, t0, true), null);
assert.ok(planB({ '2026-12-20': nech({ antikoncepce: 'zapomenutá' }) }, t0, true));
const sTelem = { obdobi: [], dny: {}, telo: { rok: 2007, vyska: 170, vaha: 60, hormony: true } };
assert.deepEqual(nacti(uloz(sTelem)), sTelem);
assert.deepEqual(cistTelo({ rok: '2007', vyska: 17, vaha: 60.5, hormony: 'ano', x: 1 }), {});

// nejistota roste, měsíční souhrn
assert.deepEqual([v.cykly.length < 4, ...[0, 3].map(k => nejistota(v, k))], [true, 4, 8]); // z mála cyklů nikdy přesněji než na 4 dny
assert.deepEqual([0, 3].map(k => nejistota(odhad(cyk(28, 28, 29, 28), D26), k)), [2, 4]);
assert.deepEqual([0, 3].map(k => nejistota(odhad(cyk(), D26), k)), [4, 8]);
const od = [{ od: c('2026-12-01'), do: c('2026-12-05') }];
const sm = souhrn({ obdobi: od, dny: { '2026-12-02': { p: ['klid', 'křeče'], t: '', sex: 'chráněný' }, '2026-11-30': { p: ['klid'], t: '' } } }, odhad(od, D26), 2026, 11, D26);
assert.deepEqual([sm.menstruace, sm.sex, sm.dni, sm.priznaky, sm.ceka.map(naIso), sm.ovulace.map(naIso)], [5, 1, 1, { klid: 1, 'křeče': 1 }, ['2026-12-29'], ['2026-12-15']]);

// odpovědi z úvodních otázek
assert.deepEqual([P({ cyklus: 33, rok: 2007 }), L([28, 28, 28], { cyklus: 40 }), L([28], { cyklus: 34 })], [33, 28, 31]);
assert.deepEqual([odhad([{ od: D26, do: null }], D26, false, { trva: 7 }).typ, odhad(cyk(28), D26, false, { trva: 7 }).typ], [7, 5]);
assert.deepEqual(cistTelo({ cyklus: 5, trva: 40, bolest: 'x', sila: 'silná' }), { sila: 'silná' });
assert.equal(nacti(uloz({ obdobi: [], dny: { '2026-12-01': { p: [], t: '', bolest: 'silná' } } })).dny['2026-12-01'].bolest, 'silná');

// ovulační test posune ovulaci v tomhle cyklu, minulé a další zůstanou; teplota jen smysluplná
const lh = (...n) => ({ obdobi: starty, dny: Object.fromEntries(n.map(k => [naIso(posl + k), { p: [], t: '', lh: 'pozitivní' }])) });
assert.deepEqual(podleTestu(v, lh(17, 18)).ovulace.slice(0, 5).map(n => n - posl), [-74, -43, -14, 18, 44]);
assert.equal(druh(starty, podleTestu(v, lh(20)), posl + 21, posl + 10), 'f');
assert.deepEqual([podleTestu(v, lh()), podleTestu(v, lh(-3)), podleTestu(h, lh(17))], [v, v, h]);
const sTeplotou = { obdobi: [], dny: { '2026-12-01': { p: [], t: '', lh: 'negativní', teplota: 36.55 } } };
assert.deepEqual(nacti(uloz(sTeplotou)), sTeplotou);
assert.deepEqual(nacti('{"obdobi":[],"dny":{"2026-12-01":{"teplota":"36.5","lh":"ano"},"2026-12-02":{"teplota":98},"2026-12-03":{"teplota":36.551}}}').dny, { '2026-12-01': { p: [], t: '' }, '2026-12-02': { p: [], t: '' }, '2026-12-03': { p: [], t: '', teplota: 36.55 } });

// do 15 let schované, vlastní volba má přednost, nastavení z rozbitého zápisu je výchozí
assert.deepEqual([[null, 2012], [null, 2011], [null, undefined], [true, 2013], [false, 1990]].map(([a, b]) => ukazIntimni(a, b, D26)), [false, true, true, true, false]);
assert.deepEqual(cistNastaveni(null), { plodne: true, intimni: null, vzhled: 'auto' });
assert.deepEqual(cistNastaveni({ plodne: false, intimni: 'ano', vzhled: 'x' }), { plodne: false, intimni: null, vzhled: 'auto' });

// souhrn pro gynekologa: jen zvolené měsíce, bolest podle dne cyklu, nikdy sex ani poznámky
const Zo = [{ od: c('2026-03-01'), do: c('2026-03-05') }, { od: c('2026-11-01'), do: c('2026-11-05') }, { od: c('2026-11-29'), do: c('2026-12-03') }];
const Zd = { '2026-03-01': { p: ['akné'], t: '' }, '2026-11-02': { p: ['křeče'], t: 'tajné', bolest: 'silná', krvaceni: 'silné' }, '2026-11-15': { p: [], t: '', krvaceni: 'špinění', sex: 'nechráněný', test: 'pozitivní' }, '2026-11-30': { p: ['křeče'], t: '', bolest: 'střední' } };
const Z = (m, i) => zprava({ obdobi: Zo, dny: Zd, telo: { rok: 2000 } }, odhad(Zo, D26), D26, m, i, naIso), z3 = JSON.stringify(Z(3, false));
assert.deepEqual(Z(3, false)[1][1], [['2026-11-29 – 2026-12-03', '5 dní; střední bolest 2. den cyklu'], ['2026-11-01 – 2026-11-05', '5 dní; cyklus 28 dní; silné krvácení 2. den cyklu; silná bolest 2. den cyklu']]);
assert.ok(z3.includes('2026-11-15 (špinění)') && z3.includes('["křeče","2 dny"]') && !/tajné|nechrán|akné|těhotensk|2026-03/.test(z3));
assert.ok(JSON.stringify(Z(3, true)).includes('Pozitivní těhotenský test') && JSON.stringify(Z(12, false)).includes('akné'));
assert.deepEqual(zprava({ obdobi: [], dny: {} }, odhad([], D26), D26, 6, true, naIso), []);
// vlastní období od–do a části, které se musí zapnout
const Zv = JSON.stringify(zprava({ obdobi: Zo, dny: Zd }, odhad(Zo, D26), D26, [c('2026-11-01'), c('2026-11-20')], true, naIso, true));
assert.ok(Zv.includes('tajné') && Zv.includes('nechráněný') && Zv.includes('2026-11-01 – 2026-11-05') && !Zv.includes('2026-11-29 –') && !Zv.includes('2026-11-30'));
assert.ok(!JSON.stringify(zprava({ obdobi: Zo, dny: Zd }, odhad(Zo, D26), D26, 6, false, naIso, true)).includes('nechráněný'));
// údaje pro doktora: přežijí uložení, cizí hodnoty ne, intimní řádky jen se zapnutými intimními zápisy
const sDoktorem = { obdobi: [], dny: {}, doktor: { prvni: 12, leky: 'ibuprofen', tehotenstvi: 'žádné' } };
assert.deepEqual(nacti(uloz(sDoktorem)), sDoktorem);
assert.deepEqual(cistDoktor({ prvni: 3, leky: '  ', alergie: 5, x: 'y', hpv: 'a'.repeat(300) }), { hpv: 'a'.repeat(200) });
const Zdr = i => JSON.stringify(zprava(sDoktorem, odhad([], D26), D26, 6, i, naIso));
assert.ok(Zdr(false).includes('v 12 letech') && Zdr(false).includes('ibuprofen') && !Zdr(false).includes('žádné') && Zdr(true).includes('žádné'));
// do souhrnu jen naměřené: bez konce menstruace žádná délka, cyklus bez přimíchaného odhadu
assert.ok(!JSON.stringify(zprava({ obdobi: [{ od: D26, do: null }], dny: {} }, odhad([{ od: D26, do: null }], D26), D26, 6, true, naIso)).includes('Menstruace trvá'));
const dva = [{ od: D26 - 40, do: D26 - 36 }, { od: D26, do: null }];
assert.ok(JSON.stringify(zprava({ obdobi: dva, dny: {}, telo: { cyklus: 28 } }, odhad(dva, D26, false, { cyklus: 28 }), D26, 6, true, naIso)).includes('"Obvyklý cyklus","40 dní"'));

// na co upozornit: mladým až od 45 dní, s hormony jen dlouhé krvácení
const Pz = (cykly, telo, doktor, posl) => { let n = D26; const o = [{ od: n, do: posl ? n + posl - 1 : null }]; for (const x of [...cykly].reverse()) o.unshift({ od: n -= x, do: n + 4 }); return naPozor(odhad(o, D26, false, telo), { obdobi: o, telo, doktor }, D26); };
assert.deepEqual([Pz([40, 40, 40]).length, Pz([40, 40, 40], { rok: 2012 }).length, Pz([40, 40, 40], { rok: 2008 }, { prvni: 16 }).length, Pz([40, 40, 40], { rok: 2000 }, { prvni: 12 }).length, Pz([50, 50, 50], { rok: 2012 }).length], [1, 0, 0, 1, 1]);
assert.deepEqual([Pz([26, 28, 36]).length, Pz([26, 28, 35]).length, Pz([40, 40, 40], { hormony: true }).length, Pz([28, 28], {}, {}, 9)], [1, 0, 0, ['menstruace trvá déle než 7 dní']]);
// ovulace vždycky leží v plodných dnech, i když je cyklus jen z odpovědi
for (const cyklus of [21, 28, 40, 55]) { const x = odhad([{ od: D26, do: null }], D26, false, { cyklus }); assert.ok(x.ovulace.every(n => x.plodne.some(([a, b]) => n >= a && n <= b)), cyklus); }
// s hormony stačí zapomenutý prášek kolem dne sexu
assert.ok(planB({ '2026-12-18': { p: [], t: '', antikoncepce: 'zapomenutá' }, '2026-12-20': nech() }, t0, true) && planB({ '2026-12-18': { p: [], t: '', antikoncepce: 'zapomenutá' }, '2026-12-20': nech({ antikoncepce: 'vzatá' }) }, t0, true));
assert.equal(planB({ '2026-12-10': { p: [], t: '', antikoncepce: 'zapomenutá' }, '2026-12-20': nech() }, t0, true), null);
// PDF: odkazy v tabulce xref ukazují na začátky objektů
const pd = Buffer.from(await pdf([1, 2].map(() => ({ jpg: new Uint8Array([255, 216, 255, 217]), w: 1, h: 1 }))).arrayBuffer()).toString('latin1');
const kde = [...pd.matchAll(/(\d{10}) 00000 n/g)].map(m => +m[1]);
assert.equal(kde.length, 8); kde.forEach((n, i) => assert.ok(pd.slice(n).startsWith(`${i + 1} 0 obj`)));
assert.ok(pd.slice(+pd.match(/startxref\n(\d+)/)[1]).startsWith('xref'));

// přenos: Flo
const flo = { operationalData: { cycles: [{ period_start_date: '2026-10-03 00:00:00.0', period_end_date: '2026-10-07 00:00:00.0', period_intensity: '{"0":2,"1":3,"4":0}' }, { period_start_date: '2026-11-01', period_end_date: '2026-11-04', period_intensity: 'neni json' }, { period_start_date: null }, { period_start_date: '2027-01-05', period_end_date: '2027-01-09' }] },
  point_events_manual_v2: [{ category: 'Symptom', subcategory: 'DrawingPain', date: '2026-10-04' }, { category: 'Sex', subcategory: 'SexProtected', local_date: '2026-10-20' }, { category: 'X', subcategory: 'constructor', date: '2026-10-21' }] };
const prazdna = { obdobi: [], dny: {} }, iso = o => o.map(x => [naIso(x.od), x.do && naIso(x.do)]);
let vys = spoj(prazdna, zJson(JSON.stringify(flo)), D26);
assert.deepEqual(iso(vys.nova.obdobi), [['2026-10-03', '2026-10-07'], ['2026-11-01', '2026-11-04']]);
assert.deepEqual([vys.nova.dny['2026-10-04'], vys.nova.dny['2026-10-20'], vys.nova.dny['2026-10-21']], [{ p: ['křeče'], t: '', krvaceni: 'silné' }, { p: [], t: '', sex: 'chráněný' }, undefined]);
assert.deepEqual(nacti(uloz(vys.nova)), vys.nova);
// vlastní zápisy zůstanou, druhý přenos nic nezdvojí
const moje = { obdobi: [{ od: c('2026-10-02'), do: c('2026-10-06') }], dny: { '2026-10-04': { p: ['klid'], t: 'moje' } } };
vys = spoj(moje, zJson(JSON.stringify(flo)), D26);
assert.deepEqual([iso(vys.nova.obdobi)[0], vys.nova.obdobi.length, vys.nova.dny['2026-10-04'].t], [['2026-10-02', '2026-10-06'], 2, 'moje']);
assert.deepEqual(spoj(vys.nova, zJson(JSON.stringify(flo)), D26).nova, vys.nova);
// Clue: dny se spojí i přes jeden vynechaný, dnešní krvácení ještě neskončilo
const clue = [['2026-11-20', 'light'], ['2026-11-21', 'very_heavy'], ['2026-11-23', 'medium'], ['2026-12-22', 'light'], ['2026-12-23', 'heavy']].map(([date, option]) => ({ type: 'period', date, value: { option } }))
  .concat({ type: 'feelings', date: '2026-11-21', value: [{ option: 'sad' }, { option: 'neznámé' }] }, { type: 'notes', date: '2026-11-25', value: [{ text: 'běh' }] }, { type: 'spotting', date: '2026-12-10', value: [{ option: 'red' }] });
vys = spoj(prazdna, zJson(JSON.stringify(clue)), D26);
assert.deepEqual(iso(vys.nova.obdobi), [['2026-11-20', '2026-11-23'], ['2026-12-22', null]]);
assert.deepEqual([vys.nova.dny['2026-11-21'], vys.nova.dny['2026-11-25'].t, vys.nova.dny['2026-12-10'].krvaceni], [{ p: ['smutek'], t: '', krvaceni: 'silné' }, 'běh', 'špinění']);
// Zdraví z iPhonu, i zabalené v zipu
const zaznam = (typ, den, v) => `<Record type="HKCategoryTypeIdentifier${typ}" sourceName="Stardust" startDate="${den} 08:00:00 +0100" endDate="${den} 08:00:00 +0100" value="${v}"/>\n`;
const xml = '<HealthData>' + '<Record type="HKQuantityTypeIdentifierStepCount" startDate="2026-01-01 00:00:00 +0100" value="5"/>\n'.repeat(4000) + ['2026-11-10', '2026-11-11', '2026-11-12'].map(d => zaznam('MenstrualFlow', d, 'HKCategoryValueMenstrualFlowMedium')).join('') + zaznam('MenstrualFlow', '2026-11-13', 'HKCategoryValueMenstrualFlowNone') + zaznam('IntermenstrualBleeding', '2026-11-25', 'HKCategoryValueNotApplicable') + '</HealthData>';
const { execFileSync } = await import('node:child_process'), { mkdtempSync, writeFileSync, rmSync, mkdirSync } = await import('node:fs'), { tmpdir } = await import('node:os');
const tmp = mkdtempSync(tmpdir() + '/bowtie-'); mkdirSync(tmp + '/apple_health_export'); writeFileSync(tmp + '/apple_health_export/export.xml', xml); writeFileSync(tmp + '/data.json', '{}');
execFileSync('zip', ['-qr', 'e.zip', 'apple_health_export'], { cwd: tmp }); execFileSync('zip', ['-qP', 'heslo', 'z.zip', 'data.json'], { cwd: tmp }); writeFileSync(tmp + '/a.txt', 'x'); execFileSync('zip', ['-q', 't.zip', 'a.txt'], { cwd: tmp });
const zip = new File([readFileSync(tmp + '/e.zip')], 'export.zip'), zamceny = new File([readFileSync(tmp + '/z.zip')], 'z.zip'), jiny = new File([readFileSync(tmp + '/t.zip')], 't.zip'); rmSync(tmp, { recursive: true });
for (const f of [zip, new File([xml], 'export.xml')]) {
  vys = spoj(prazdna, await precti(f), D26);
  assert.deepEqual([iso(vys.nova.obdobi), vys.nova.dny['2026-11-25'].krvaceni], [[['2026-11-10', '2026-11-12']], 'špinění']);
}
await assert.rejects(precti(jiny), /uvnitř nejsou/);
await assert.rejects(precti(zamceny), /zamčený heslem/);
await assert.rejects(precti(new File(['nic'], 'x.zip')), /nejde otevřít/);
await assert.rejects(precti(new File(['nic'], 'x.json')), SyntaxError);

// silné krvácení, vliv na den a lék: zálohou projdou a v souhrnu mají počet i data
const sVlivem = { obdobi: starty, dny: { [naIso(posl + 1)]: { p: ['sraženiny', 'nešla jsem do školy nebo práce'], t: '', lek: 'nepomohl' } } };
assert.deepEqual(nacti(uloz(sVlivem)), sVlivem);
const zVliv = JSON.stringify(zprava(sVlivem, odhad(starty, posl + 10), posl + 10, 6, false, naIso));
assert.ok(zVliv.includes(`["sraženiny","1 den: ${naIso(posl + 1)}"]`) && zVliv.includes('lék na bolest nepomohl') && !zVliv.includes('Příznaky podle počtu dní'));

// angličtina: každý text ze stránky, z tr("…") i z nabídek má překlad se stejnými {0}
const telo = html.slice(html.indexOf('<body>'), html.indexOf('<script id="animace">')), stejne = new Set(['Safari', 'Flo', 'Clue', 'sex', 'Čeština', 'English', 'Русский', 'Македонски', 'Instagram @bowtie.app', 'Deutsch', 'Polski', 'Slovenčina', 'CZ6101000001239196100257', 'KOMBCZPPXXX']);
const zeStranky = [...telo.matchAll(/>([^<]+)</g), ...telo.matchAll(/(?:aria-label|data-tlacitko)="([^"]+)"/g)].map(m => m[1].trim());
const zKodu = [...html.matchAll(/\btr\(([^)]*?"[^)]*)/g)].flatMap(m => [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1])).filter(t => !['short', 'long', 'numeric', ', '].includes(t));
assert.ok(zeStranky.length > 100 && zKodu.length > 80);
for (const t of [...zeStranky, ...zKodu, 'Hotovo', 'Pokračovat', 'Přeskočit', ...PRIZNAKY, ...Object.values(VOLBY).flat(), ...Object.values(BYVA).flat(), ...FAZE.flat()]) {
  if (!/\p{L}/u.test(t) || stejne.has(t)) continue;
  assert.ok(EN[t], `chybí překlad: ${t}`);
  assert.deepEqual((EN[t].match(/\{\d\}/g) ?? []).sort(), (t.match(/\{\d\}/g) ?? []).sort(), t);
}
// ruština má všechno co angličtina, se stejnými {0}
const RU = new Function('return ' + html.match(/const RU = (\{.*\});\n/)[1])();
for (const [k, v] of Object.entries(EN)) { assert.ok(RU[k], `chybí ruský překlad: ${k}`); assert.deepEqual((RU[k].match(/\{\d\}/g) ?? []).sort(), (v.match(/\{\d\}/g) ?? []).sort(), k); }
const MK = new Function('return ' + html.match(/const MK = (\{.*\});\n/)[1])();
for (const [k, v] of Object.entries(EN)) { assert.ok(MK[k], `chybí makedonský překlad: ${k}`); assert.deepEqual((MK[k].match(/\{\d\}/g) ?? []).sort(), (v.match(/\{\d\}/g) ?? []).sort(), k); }
prepni('mk');
assert.deepEqual([1, 3, 11, 21].map(dnu), ['ден', 'дена', 'дена', 'ден']);
assert.equal(vychoziJazyk('mk', 'cs-CZ', true), 'mk');
for (const jm of ['DE', 'PL', 'SK']) {
  const d = new Function('return ' + html.match(new RegExp(`const ${jm} = (\\{.*\\});\\n`))[1])();
  for (const [k, v] of Object.entries(EN)) { assert.ok(d[k], `chybí překlad ${jm}: ${k}`); assert.deepEqual((d[k].match(/\{\d\}/g) ?? []).sort(), (v.match(/\{\d\}/g) ?? []).sort(), k); }
}
prepni('de'); assert.deepEqual([1, 3].map(dnu), ['Tag', 'Tage']);
prepni('pl'); assert.deepEqual([1, 3].map(dnu), ['dzień', 'dni']);
prepni('sk'); assert.deepEqual([1, 3, 5].map(dnu), ['deň', 'dni', 'dní']);
// překlep v závorkách by rozbil celou appku
for (const [, js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(js);
// dvojí id už jednou vyprázdnilo roční kalendář
const idcka = [...html.matchAll(/<[a-z][^<>`$]*\sid="([A-Za-z0-9_]+)"/g)].map(x => x[1]);
assert.deepEqual(idcka.filter((x, i) => idcka.indexOf(x) !== i), [], 'dvojí id');
// okénko s novinkami musí patřit k vydávané verzi
assert.equal(html.match(/id="novinky" data-verze="([\d.]+)"/)[1], html.match(/const VERZE = \{ cislo: "([\d.]+)"/)[1], 'doplň novinky k nové verzi');
// účet v appce musí mít platný IBAN (mod 97) a sedět s číslem 123-9196100257/0100
const iban = 'CZ6101000001239196100257';
assert.equal(BigInt([...iban.slice(4) + iban.slice(0, 4)].map(c => parseInt(c, 36)).join('')) % 97n, 1n);
assert.ok(html.includes(iban) && iban.endsWith('0001239196100257') && html.includes('123-9196100257/0100'));
prepni('ru');
assert.deepEqual([1, 3, 5, 11, 21, 22].map(dnu), ['день', 'дня', 'дней', 'дней', 'день', 'дня']);
prepni('en');
assert.deepEqual([dnu(1), dnu(3), tr('Za {0} {1}', 3, dnu(3)), tr(undefined), zbyva(71 * H)], ['day', 'days', 'In 3 days', '', '2 days 23 h']);
assert.deepEqual(nacti(uloz(s)), s); // uložené hodnoty zůstávají české i v angličtině
assert.throws(() => nacti('{}'), /not a Bowtie backup/);
prepni('cs');
assert.deepEqual([vychoziJazyk('en', 'cs-CZ', true), vychoziJazyk(null, 'en-US', true), vychoziJazyk(null, 'en-US', false), vychoziJazyk(null, 'sk', false), vychoziJazyk('x', undefined, false)], ['en', 'cs', 'en', 'sk', 'cs']);

// historie cyklů a co se v dnešní fázi opakuje
{
  const o = [0, 28, 56, 126].map(od => ({ od, do: od + 4 })), z = (...p) => ({ p, t: '' }), dny = { [naIso(1)]: z('křeče'), [naIso(2)]: z('křeče', 'klid'), [naIso(29)]: { ...z('křeče'), bolest: 'silná' }, [naIso(57)]: z('křeče'), [naIso(127)]: z('klid'), [naIso(50)]: z('smutek') };
  const w = odhad(o, 128), h = historie({ obdobi: o, dny }, w, 128);
  assert.deepEqual(h.map(x => [x.od, x.delka, x.ted, x.mimo]), [[126, 3, true, false], [56, 70, false, true], [28, 28, false, false], [0, 28, false, false]]);
  assert.deepEqual([h[2].krev, h[2].ovulace, h[2].bolest, h[3].priznaky], [32, 42, 1, [['křeče', 2], ['klid', 1]]]);
  assert.deepEqual(tedByva({ obdobi: o, dny }, w, 128), [['křeče', 2]]); // cykly, ne dny; 70denní cyklus se nepočítá, klid byl v minulých jen jednou
  assert.deepEqual(tedByva({ obdobi: o, dny }, { ...w, hormony: true }, 128), []);
  assert.deepEqual(historie({ obdobi: [], dny }, odhad([], 5), 5), []);
}

// co se liší od verze na webu, musí mít vyšší číslo verze
const web = new URL('../projekty/bowtie/index.html', import.meta.url), cislo = h => (h.match(/const VERZE = \{ cislo: "([\d.]+)"/)?.[1] ?? "0").split(".").reduce((a, x, i) => a + x / 1000 ** i, 0);
if (existsSync(web)) { const w = readFileSync(web, 'utf8'); assert.ok(w === html || cislo(html) > cislo(w), 'zvyš VERZE v index.html'); }
console.log('ok');
