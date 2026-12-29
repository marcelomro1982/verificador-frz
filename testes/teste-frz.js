// Testes da lógica do Verificador FRZ.
// Como rodar (na pasta do projeto):  node testes/teste-frz.js
const f = require('../frz.js');
const assert = require('assert');

const sm = f.AERODROMOS.find(a => a.id === 'SBSM');
const [A, B] = sm.pistas[0].xy;               // A = cabeceira 11, B = cabeceira 29
const n = Math.hypot(A[0] - B[0], A[1] - B[1]);
const ux = (A[0] - B[0]) / n, uy = (A[1] - B[1]) / n; // direção "para fora" da cabeceira 11

// Ponto a "s" metros além da cabeceira 11 e "l" metros para o lado
function ponto(s, l) {
  return f.fromXY(sm.lat0, sm.lon0, A[0] + ux * s - uy * l, A[1] + uy * s + ux * l);
}

// SJRG (sem cabeceiras): vale a distância da ÁREA de voo ao aeródromo, não a do centro (v32)
{ const rg = f.AERODROMOS.find(a => a.id === 'SJRG'), em = (x, y) => f.fromXY(rg.lat0, rg.lon0, x, y);
  const st = (c, raio, poli) => (f.avaliar(c[0], c[1], raio, 100, 'padrao', poli).find(r => r.ad.id === 'SJRG') || { status: 'longe' }).status;
  assert.strictEqual(st(em(0, -8500), 0), 'fora'); assert.strictEqual(st(em(0, -8500), 400), 'fora');
  assert.strictEqual(st(em(0, -8500), 600), 'indef'); assert.strictEqual(st(em(0, -8500), 8600), 'indef'); assert.strictEqual(st(em(0, -7900), 0), 'indef');
  assert.strictEqual(st(em(0, -21000), 14000), 'indef');
  const ret = (x0, y0, x1, y1) => [em(x0, y0), em(x1, y0), em(x1, y1), em(x0, y1)];
  assert.strictEqual(st([0, 0], 0, ret(-1000, -20000, 1000, 1000)), 'indef');   // aeródromo dentro da área
  assert.strictEqual(st([0, 0], 0, ret(-9000, -12000, 9000, -7000)), 'indef');  // só o lado chega perto; pontas e centro longe
  assert.strictEqual(st([0, 0], 0, ret(-1000, -12000, 1000, -8500)), 'fora');
  const alto = (d, ft) => (f.avaliar(...em(0, -d), 0, ft, 'padrao').find(r => r.ad.id === 'SJRG') || { status: 'longe' }).status; // último anel (v34)
  assert.strictEqual(alto(10000, 400), 'fora'); assert.strictEqual(alto(10000, 401), 'indef'); assert.strictEqual(alto(5000, 100), 'indef'); assert.strictEqual(alto(21000, 500), 'longe');
  console.log('1/1 teste da área de voo no SJRG OK'); }
{ assert.strictEqual(f.dmsTxt(-29.65, 'N', 'S'), '29°39\'00"S'); assert.strictEqual(f.dmsTxt(-29.99999, 'N', 'S'), '30°00\'00"S'); assert.strictEqual(f.dmsTxt(-53.69, 'E', 'W'), '53°41\'24"W');
  for (let i = 0; i < 20000; i++) assert.ok(!/60['"]/.test(f.dmsTxt(-27 - i * 0.00037, 'N', 'S')));
  console.log('1/1 teste da coordenada em graus OK'); }

// Troca de unidade da altura (v33): ida e volta não muda os pés usados no cálculo
{ assert.strictEqual(f.metrosParaFt(121.93), 400.033); assert.strictEqual(f.ftParaMetros(400.033), 121.93); assert.strictEqual(f.metrosParaFt(121.92), 400);
  assert.strictEqual(f.ftParaMetros(400), 121.92); assert.strictEqual(f.ftParaMetros(0), 0);
  for (let i = 0; i <= 500000; i += 7) { const ft = i / 1000; assert.strictEqual(f.metrosParaFt(f.ftParaMetros(ft)), ft); }
  for (let i = 0; i <= 15000; i++) { const m = i / 100; assert.strictEqual(f.ftParaMetros(f.metrosParaFt(m)), m); }
  console.log('1/1 teste da troca de unidade OK'); }

const casos = [
  // [s, l, altura ft, zona, setor, status esperado]
  [2000, 0,   10, 'ZAD', 'F', 'dentro'],
  [4000, 0,   80, 'ZAD', 'G', 'fora'],
  [4000, 0,  150, 'ZAD', 'G', 'dentro'],
  [0, 1500,   50, 'ZEA', 'A', 'dentro'],
  [0, 2000,   90, 'ZEA', 'B', 'fora'],
  [0, 2000,  150, 'ZEA', 'B', 'dentro'],
  // conferido no SARPAS (19/11/2026, SBSM setor B): 100 ft = aprovado; 105 ft = conflito com FRZ
  [0, 2000,  100, 'ZEA', 'B', 'fora'],
  [0, 2000,  105, 'ZEA', 'B', 'dentro'],
  [4000, 0,  100, 'ZAD', 'G', 'fora'],
  [7000, 0,  399, 'ZAD', 'J', 'fora'],
  [7000, 0,  400, 'ZAD', 'J', 'fora'],
  [7000, 0,  401, 'ZAD', 'J', 'indef'],
];

let ok = 0;
for (const [s, l, alt, zona, setor, status] of casos) {
  const [lat, lon] = ponto(s, l);
  const r = f.avaliar(lat, lon, 0, alt, 'recreativa').find(x => x.ad.id === 'SBSM');
  assert.strictEqual(r.pior.zona, zona, `zona em s=${s} l=${l}`);
  assert.strictEqual(r.pior.setor, setor, `setor em s=${s} l=${l}`);
  assert.strictEqual(r.status, status, `status em s=${s} l=${l} alt=${alt}`);
  ok++;
}
console.log(`${ok}/${casos.length} testes OK`);

// ===== Helipontos (ZEH – ICA 100-40, Art. 15, Fig. 4) =====
function pontoHP(id, norte) {
  const h = f.HELIPONTOS.find(x => x.id === id);
  return f.fromXY(h.lat0, h.lon0, 0, norte);
}
const casosHP = [
  // [heliponto, distância (m), altura ft, tipo de operação, setor, status]
  ['SDWY', 1000,  10, 'recreativa', 'A', 'dentro'],  // VFR → coluna 2 (até 1130 m)
  ['SDWY', 1500,  90, 'recreativa', 'B', 'fora'],
  ['SDWY', 1500, 100, 'recreativa', 'B', 'fora'],    // exatamente no piso: não entra
  ['SDWY', 1500, 101, 'recreativa', 'B', 'dentro'],
  ['SJJZ', 1500,  50, 'recreativa', 'A', 'dentro'],  // IFR → coluna 1 (até 1740 m)
  ['SJJZ', 1500,  50, 'especial',   'B', 'fora'],    // IFR + Aérea Especial → coluna 2
];
let okHP = 0;
for (const [id, d, alt, perfil, setor, status] of casosHP) {
  const [lat, lon] = pontoHP(id, d);
  const r = f.avaliar(lat, lon, 0, alt, perfil).find(x => x.ad.id === id);
  assert.ok(r, `${id} deveria aparecer no resultado`);
  assert.strictEqual(r.pior.zona, 'ZEH');
  assert.strictEqual(r.pior.setor, setor, `setor ${id} d=${d} ${perfil}`);
  assert.strictEqual(r.status, status, `status ${id} d=${d} alt=${alt} ${perfil}`);
  okHP++;
}
// longe de heliponto (setor E) e abaixo de 400 ft: não aparece na lista
{ const [lat, lon] = pontoHP('SDWY', 5000); assert.ok(!f.avaliar(lat, lon, 0, 200, 'recreativa').some(x => x.ad.id === 'SDWY')); okHP++; }
console.log(`${okHP}/${casosHP.length + 1} testes de helipontos OK`);

// ===== Áreas proibidas/restritas/perigosas (AIP ENR 5.1 – ICA 100-40, Art. 29) =====
const centro = a => a.circ ? a.circ.c : [a.poly.reduce((s, p) => s + p[0], 0) / a.poly.length, a.poly.reduce((s, p) => s + p[1], 0) / a.poly.length];
const area = id => f.EAC.find(a => a.id === id);
const casosE = [
  // [área, altura ft, status esperado]  (ponto no centro da área)
  ['SBP505', 100, 'proibida'],   // Refinaria Alberto Pasqualini – GND
  ['SBR520', 100, 'dentro'],     // Sepé – restrita, GND → Termo de Coordenação
  ['SBD578', 100, 'perigosa'],   // Obstáculo Porto Alegre 1 – perigosa
  ['SBR551', 200, null],         // Erechim – começa em 1500 ft AGL: drone a 200 ft não atinge
  ['SBR551', 1500, 'dentro'],
];
let okE = 0;
for (const [id, alt, st] of casosE) {
  const [lat, lon] = centro(area(id));
  const r = f.avaliarEAC(lat, lon, 0, alt).find(x => x.a.id === id);
  assert.strictEqual(r ? r.status : null, st, `${id} alt=${alt}`);
  okE++;
}
// raio: ponto 1 km fora da área circular SBP597 (Charqueadas, raio 6 km) – sem raio não toca, com 1,5 km toca
{ const a = area('SBP597'); const [lat, lon] = f.fromXY(a.circ.c[0], a.circ.c[1], 0, a.circ.r + 1000);
  assert.ok(!f.avaliarEAC(lat, lon, 0, 100).some(x => x.a.id === 'SBP597'));
  assert.ok(f.avaliarEAC(lat, lon, 1500, 100).some(x => x.a.id === 'SBP597')); okE++; }
console.log(`${okE}/${casosE.length + 1} testes de áreas P/R/D OK`);

// ===== Área de voo em polígono =====
let okP = 0;
// área do polígono do print do SARPAS (19/11/2026): 1,08 km² (1.076.378 m²)
const polySarpas = [[-29.6984212299, -53.6941550913], [-29.6984212299, -53.684156066], [-29.6884212146, -53.6841560663], [-29.6884212146, -53.6941550913]];
assert.ok(Math.abs(f.areaPoligonoM2(polySarpas) - 1076378) < 1076378 * 0.005, 'área do polígono ≈ SARPAS'); okP++;
// triângulo pequeno em volta do ponto (s=0, l=2000) da SBSM: setor B (piso 100 ft) – igual ao ponto
const tri = [ponto(-20, 1990), ponto(20, 1990), ponto(0, 2020)];
const sbsmP = alt => f.avaliar(0, 0, 0, alt, 'recreativa', tri).find(x => x.ad.id === 'SBSM');
assert.strictEqual(sbsmP(100).status, 'fora'); assert.strictEqual(sbsmP(105).status, 'dentro'); assert.strictEqual(sbsmP(105).pior.setor, 'B'); okP++;
// retângulo comprido que começa no setor G (4 km da cabeceira) e chega até 2 km: a parte mais crítica é o setor F
const ret = [ponto(4000, -50), ponto(4000, 50), ponto(2000, 50), ponto(2000, -50)];
assert.strictEqual(f.avaliar(0, 0, 0, 10, 'recreativa', ret).find(x => x.ad.id === 'SBSM').pior.setor, 'F'); okP++;
// polígono que encosta só na borda de uma área circular (SBP597): o centro do polígono fica fora, mas o lado toca
{ const a = area('SBP597'); const p = d => f.fromXY(a.circ.c[0], a.circ.c[1], 0, a.circ.r + d);
  const toca = [f.fromXY(a.circ.c[0], a.circ.c[1], -300, a.circ.r - 50), f.fromXY(a.circ.c[0], a.circ.c[1], 300, a.circ.r - 50), p(2000)];
  const longe = [p(500), f.fromXY(a.circ.c[0], a.circ.c[1], 300, a.circ.r + 800), p(1500)];
  assert.ok(f.avaliarEAC(0, 0, 0, 100, toca).some(x => x.a.id === 'SBP597'), 'polígono que toca SBP597');
  assert.ok(!f.avaliarEAC(0, 0, 0, 100, longe).some(x => x.a.id === 'SBP597'), 'polígono longe de SBP597'); okP++; }
// polígono grande que contém uma área poligonal inteira (SBP505)
{ const a = area('SBP505'); const [la, lo] = centro(a); const g = [f.fromXY(la, lo, -20000, -20000), f.fromXY(la, lo, 20000, -20000), f.fromXY(la, lo, 20000, 20000), f.fromXY(la, lo, -20000, 20000)];
  assert.ok(f.avaliarEAC(0, 0, 0, 100, g).some(x => x.a.id === 'SBP505'), 'polígono que contém SBP505'); okP++; }
console.log(`${okP}/5 testes de polígono OK`);

// ===== SBSM RWY 02/20 (considerada desde a v18, igual ao SARPAS) =====
{ const p = sm.pistas.find(x => x.nome === '02/20'); assert.ok(p, 'SBSM deve ter a pista 02/20');
  const [C02, C20] = p.xy; const n2 = Math.hypot(C02[0]-C20[0], C02[1]-C20[1]);
  const vx = (C02[0]-C20[0])/n2, vy = (C02[1]-C20[1])/n2;           // direção "para fora" da cabeceira 02 (para o sul)
  const [lat, lon] = f.fromXY(sm.lat0, sm.lon0, C02[0] + vx*1500, C02[1] + vy*1500);
  const r = f.avaliar(lat, lon, 0, 10, 'recreativa').find(x => x.ad.id === 'SBSM');
  assert.strictEqual(r.pior.zona, 'ZAD'); assert.strictEqual(r.pior.setor, 'F'); assert.strictEqual(r.pior.cab, '02'); assert.strictEqual(r.status, 'dentro');
  console.log('1/1 teste da RWY 02/20 OK'); }

// ===== Círculo: borda a cada ≤ 5 m (v23) =====
// Caso real achado em 16/12/2026: círculo de 300 m perto da cabeceira 29 da SBSM, a 250 ft.
// A borda encosta no setor G (ZAD, FRZ a partir de 100 ft) entre dois dos 24 pontos antigos:
// até a v22 dava "fora"; o certo é "dentro".
{ const r = f.avaliar(-29.731401, -53.635608, 300, 250, 'padrao').find(x => x.ad.id === 'SBSM');
  assert.strictEqual(r.pior.zona, 'ZAD'); assert.strictEqual(r.pior.cab, '29'); assert.strictEqual(r.pior.setor, 'G');
  assert.strictEqual(r.status, 'dentro', 'círculo que encosta no setor G entre os pontos antigos');
  // o mesmo centro sem raio continua fora (a FRZ só é tocada pela borda)
  assert.strictEqual(f.avaliar(-29.731401, -53.635608, 0, 250, 'padrao').find(x => x.ad.id === 'SBSM').status, 'fora');
  console.log('1/1 teste da borda do círculo OK'); }

// ===== Aviso de nova emenda da AIP (v29) =====
{ const F = 'AIP Brasil – Emenda AIRAC A 25/2026 (publicada 19 NOV 2026, efetiva 24 DEC 2026), ENR 5.1', em = d => f.emendaAIP(F, new Date(d));
  assert.strictEqual(em('2026-12-25T12:00Z').proxima.toISOString().slice(0, 10), '2027-01-21');
  assert.strictEqual(em('2027-01-13T23:00Z').estado, 'ok'); assert.strictEqual(em('2027-01-14T00:00Z').estado, 'breve'); assert.strictEqual(em('2027-01-14T00:00Z').dias, 7);
  assert.strictEqual(em('2027-01-20T23:59Z').estado, 'breve'); assert.strictEqual(em('2027-01-21T00:00Z').estado, 'vencida');
  assert.strictEqual(em('2027-02-20T00:00Z').ultima.toISOString().slice(0, 10), '2027-02-18');
  assert.strictEqual(f.emendaAIP('sem data', new Date()), null);
  // o arquivo eac-rs.js em uso precisa trazer a data, senão o aviso não funciona
  assert.ok(f.emendaAIP(require('../eac-rs.js').EAC_FONTE, new Date()), 'EAC_FONTE sem "efetiva DD MMM AAAA"');
  console.log('1/1 teste do aviso de emenda OK'); }
