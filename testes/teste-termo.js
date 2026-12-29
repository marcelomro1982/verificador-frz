// Testes do leitor do Termo de Coordenação: node testes/teste-termo.js
// Coordenadas e textos FICTÍCIOS, nos mesmos formatos vistos em Termos reais (o repositório é público).
const t = require('../termo.js');
const assert = require('assert');
let ok = 0;
const perto = (a, b) => Math.abs(a - b) < 1e-6;
function um(texto, lat, lon) {
  const r = t.acharCoordenadas(texto);
  assert.strictEqual(r.coords.length, 1, texto + ' → ' + JSON.stringify(r)); assert.deepStrictEqual(r.problemas, [], texto);
  assert.ok(perto(r.coords[0].lat, lat) && perto(r.coords[0].lon, lon), texto + ' → ' + JSON.stringify(r.coords)); ok++;
}
const LA = -(29 + 30 / 60 + 36 / 3600), LO = -(53 + 15 / 60 + 18 / 3600);
// ===== Formatos =====
um('29°30\'36.00"S; 53°15\'18.00"O', LA, LO);
um('29º30’36”S 53º15’18”W', LA, LO);
um('LATITUDE 29° 30.600\'S LONGITUDE 53° 15.300\'O', LA, LO);
um('S 29°30\'36" W 53°15\'18"', LA, LO);
um('293036.0S / 531518.00W', LA, LO);
um('293036S 0531518W', LA, LO);
um('29 30 36 S 53 15 18 W', LA, LO);
um('-29.510000 -53.255000', LA, LO);
um('-29,510000; -53,255000', LA, LO);
um('-29.510000,-53.255000', LA, LO);
um('29,51°S 53,255°O', LA, LO);
um('29.510000 53.255000', LA, LO);
um('53°15\'18"O 29°30\'36"S', LA, LO);                 // longitude primeiro
um('29°30\' S 53°15\' W', -29.5, -53.25);
um('29°30\' 53°15\'', -29.5, -53.25);                    // minuto não pode "engolir" o grau seguinte
assert.ok(t.acharCoordenadas('29.51 53.255').coords[0].assumido); ok++;
// ===== Várias, com rótulo =====
{ const r = t.acharCoordenadas('V1 -29.51000000000001; -53.25500000000001\nV2 -29.52; -53.26\nV3 -29.53; -53.27');
  assert.strictEqual(r.coords.length, 3); assert.deepStrictEqual(r.coords.map(c => c.rotulo), ['V1', 'V2', 'V3']); assert.deepStrictEqual(r.problemas, []); ok++; }
{ const r = t.acharCoordenadas("Área 01: LATITUDE 29° 30.600'S LONGITUDE 53° 15.300'O\nÁrea 02: LATITUDE 29° 31.600'S LONGITUDE 53° 16.300'O\nObservação: Dados extraídos do SGB");
  assert.deepStrictEqual(r.coords.map(c => c.rotulo), ['Área 01', 'Área 02']); assert.deepStrictEqual(r.problemas, []); ok++; }
// ===== O que não foi entendido tem que aparecer =====
for (const ruim of ['29°75\'36"S 53°15\'18"W', '-29.51 -53.255 -29.52', '29°30\'36"S', '-19.51000 -53.25500', '29°30\'36"N 53°15\'18"W', '-2951000 -53.255000'])
  { assert.ok(t.acharCoordenadas(ruim).problemas.length, 'deveria avisar: ' + ruim); ok++; }
// ===== Medidas =====
const m = s => t.medidas(s).map(x => Math.round(x.m * 100) / 100);
assert.deepStrictEqual(m('20 m AGL'), [20]); assert.deepStrictEqual(m('100FT'), [30.48]); assert.deepStrictEqual(m('1.200 metros em ambos'), [1200]);
assert.deepStrictEqual(m('0,054 NM (100 m)'), [100.01, 100]); assert.deepStrictEqual(m('1,5 km'), [1500]); assert.deepStrictEqual(m('raio 1700m com centro em 29°13\'31.87"S'), [1700]);
assert.deepStrictEqual(m('área de 500 m²'), []); ok++;
// v31: espaço como separador de milhar e unidade colada na referência de altura
assert.deepStrictEqual(m('Raio de 1 200 m'), [1200]); assert.deepStrictEqual(m('1 000 m'), [1000]); assert.deepStrictEqual(m('1\u00a0200,5 m'), [1200.5]); assert.deepStrictEqual(m('12 000 ft'), [3657.6]);
assert.deepStrictEqual(m('100 m 200 m'), [100, 200]); assert.deepStrictEqual(m('1200 300 m'), [300]); ok++;
assert.deepStrictEqual(m('100 ft AGL a 300ftAGL'), [30.48, 91.44]); assert.deepStrictEqual(m('120mAGL'), [120]); assert.deepStrictEqual(m('120metrosAGL 90mAMSL'), [120, 90]); ok++;
for (const [s, n] of [['300 AGL', 1], ['1. 200 m', 1], ['100 (cem) metros', 1], ['100 ft AGL a 300ftxyz', 1], ['Área 01: 1.200 metros em ambos os quadrantes', 0], ['0,054 NM (100 m)', 0], ['Polígono de 4 vértices', 0],
  ['área de 500 m²', 0], ['raio 1700m com centro em 29°13\'31.87"S 53°15\'18"W', 0], ['V1 -29.510000 -53.255000', 0], ['SFC a 100 ft (30 m) AGL', 0]]) { assert.strictEqual(t.numerosSobrando(s).length, n, s); ok++; }
{ const c = '-29.67, -53.69', le = (verticais, laterais) => t.interpretarTermo({ campos: { verticais, laterais, coordenadas: c }, texto: '' });
  let r = le('100 ft AGL', 'Raio de 1 200 m'); assert.strictEqual(r.raio.m, 1200); assert.strictEqual(r.raio.txt, '1 200 m'); assert.ok(r.avisos.some(a => /1 200 m/.test(a)));
  r = le('100 ft AGL a 300ftAGL', 'Raio de 200 m'); assert.strictEqual(Math.round(r.altura.valor), 300); assert.ok(r.avisos.some(a => /mais de uma altura/.test(a)));
  r = le('100 ft AGL a 300 AGL', 'Raio de 200 m'); assert.ok(r.avisos.some(a => /"300"/.test(a)));
  assert.deepStrictEqual(le('100 ft AGL', 'Raio de 200 m').avisos, []); ok++; }
// v33: a folga de 3% só vale entre unidades diferentes
{ const le = (verticais, laterais) => t.interpretarTermo({ campos: { verticais, laterais, coordenadas: '-29.51 -53.255' }, texto: '' });
  for (const [s, m, avisa] of [['Raio de 100 m a 102 m', 102, true], ['Raio de 102 m a 100 m', 102, true], ['Raio de 100 m; raio de 100 m', 100, false], ['Raio 0,054 NM (100 m)', 100, false], ['Raio 0,054 NM (100 m) e 0,055 NM (102 m)', 102, true], ['Raio de 1,2 km (1.200 m)', 1200, false]]) {
    const r = le('100 ft (30 m) AGL', s); assert.strictEqual(r.raio.m, m, s); assert.strictEqual(r.avisos.some(a => /mais de um limite lateral/.test(a)), avisa, s); assert.ok(!r.avisos.some(a => /mais de uma altura/.test(a))); }
  const r = le('100 ft a 102 ft', 'Raio de 50 m'); assert.strictEqual(r.altura.valor, 102); assert.ok(r.avisos.some(a => /mais de uma altura/.test(a))); ok++; }
// v31: segundos depois de dois-pontos; outro separador é recusado, nunca ignorado
um('29°30:36S 053°15:18W', LA, LO); um('29°30:36.0"S; 53°15:18.0"O', LA, LO); um('-29°30:36 -53°15:18', LA, LO);
um('S 29°30\', W 53°15\'', -29.5, -53.25); um('29°30\'; 53°15\'', -29.5, -53.25); um('29°30\' -53°15\'', -29.5, -53.25);
for (const ruim of ['29°30/36S 53°15/18W', '29°30;36S 53°15;18W', '29°30-36S 53°15-18W', '29°30"36S 53°15"18W', '29°30min36S 53°15min18W', '29°:30 53°:15', '29:30:36 S 53:15:18 W'])
  { const r = t.acharCoordenadas(ruim); assert.strictEqual(r.coords.length, 0, ruim + JSON.stringify(r)); assert.ok(r.problemas.length, ruim); ok++; }
// ===== Polígono escrito em ordem que cruza =====
{ const P = [[1, 0], [0, 0], [1, 5], [0, 5]];
  assert.ok(t.poligonoCruza(P)); const r = t.ordemPoligono(P); assert.ok(r.corrigido); assert.ok(!t.poligonoCruza(r.ordem.map(i => P[i])));
  assert.deepStrictEqual(t.ordemPoligono([[0, 0], [0, 5], [1, 5], [1, 0]]), { ordem: [0, 1, 2, 3], cruza: false });
  assert.strictEqual(t.ordemPoligono([[0, 0], [4, 4], [4, 0], [0, 4], [-1, 2]]).corrigido, false); ok++; }
// mais de 4 pontos: diz quais linhas cruzam e sugere a troca de vizinhos só quando ela é única
{ const P = [[0, 0], [0, 4], [0, 8], [3, 9], [4, 0], [5, 4]]; // os dois últimos estão trocados
  assert.deepStrictEqual(t.cruzamentos(P), [[3, 5]]); assert.deepStrictEqual(t.sugestaoOrdem(P), [0, 1, 2, 3, 5, 4]);
  assert.strictEqual(t.sugestaoOrdem([[0, 0], [0, 4], [0, 8], [3, 9], [5, 4], [4, 0]]), null); ok++; }
// pontos fora de sequência sem cruzamento: vai e volta quase pelo mesmo caminho
{ const B = [[-29.51, -53.27], [-29.51, -53.26], [-29.5095, -53.26], [-29.508, -53.2597], [-29.50, -53.262], [-29.50, -53.27]]; // certo
  const E = [0, 1, 3, 2, 4, 5].map(i => B[i]); // 3º e 4º trocados
  assert.deepStrictEqual(t.pontasFinas(B), []); assert.deepStrictEqual(t.cruzamentos(E), []);
  const f = t.pontasFinas(E); assert.strictEqual(f.length, 1); assert.strictEqual(f[0].i, 2); assert.deepStrictEqual(f[0].ordem, [0, 1, 3, 2, 4, 5]);
  // áreas certas não dão alarme: retângulo, faixa comprida (3,5 km x 100 m), L e círculo de 24 pontos
  const ret = (h, w) => [[-29.5, -53.2], [-29.5, -53.2 - w], [-29.5 - h, -53.2 - w], [-29.5 - h, -53.2]];
  const L = [[0, 0], [0, 2], [1, 2], [1, 1], [2, 1], [2, 0]].map(p => [-29.5 + p[0] / 100, -53.2 + p[1] / 100]);
  const roda = Array.from({ length: 24 }, (_, i) => [-29.5 + Math.sin(i * Math.PI / 12) / 100, -53.2 + Math.cos(i * Math.PI / 12) / 100]);
  for (const P of [ret(0.01, 0.01), ret(0.0009, 0.036), L, roda]) assert.deepStrictEqual(t.pontasFinas(P), []);
  // ponta fina de verdade, sem troca que resolva: avisa, mas não inventa ordem
  const agulha = t.pontasFinas([[-29.5, -53.2], [-29.5, -53.21], [-29.505, -53.25], [-29.501, -53.21]]); assert.ok(agulha.every(x => x.ordem === null)); ok++; }
// sem raio no Termo: pontas de uma área, com aviso
{ const r = t.interpretarTermo({ campos: { verticais: '15mt AGL', coordenadas: '293036S 0531518W / 293036S 0531418W / 293136S\n0531418W / 293136S 0531518W' }, texto: '' });
  assert.strictEqual(r.coords.length, 4); assert.strictEqual(r.formato, 'poli'); assert.strictEqual(r.altura.m, 15); assert.ok(r.avisos.some(a => /não informa raio/.test(a))); ok++; }
// ===== Termo inteiro, com duas colunas =====
const pdf = linhas => linhas.flatMap((l, i) => l.map(([x, s]) => ({ s, x, y: 100 + i * 14, w: s.length * 5, h: 11 })));
{ const e = t.extrairCampos(pdf([
    [[60, '13. Horário de Funcionamento / Ativação:'], [300, '14. Observações:']], [[70, 'H24'], [310, '-28.111111 -52.111111']],
    [[150, 'CARACTERÍSTICAS DA ÁREA DE OPERAÇÃO']],
    [[60, '15. Limites Verticais:'], [300, '16. Limites Laterais:']], [[60, 'Área 01: 50 metros;'], [300, 'Área 01: 1.200 metros em ambos os']], [[60, 'Área 02: 60 metros.'], [300, 'quadrantes.']],
    [[60, '17. Coordenadas Geográficas (WGS84):']], [[70, 'Área 01: 293036S 531518W']], [[70, 'Área 02: 293136S 531618W']],
    [[150, 'CARACTERÍSTICAS DA OPERAÇÃO']],
    [[60, '17. Objetivos da Operação:'], [300, '18. Período da Operação (Data): 18/12/2030']], [[60, 'Pulverização']],
    [[60, '19. Frequência do voo / Duração do voo: 2 voos'], [300, '20. Horários da Operação: 09h00min às']], [[300, '10h00min']],
    [[60, '21. Tipo de Operação:'], [300, '22. Observações:']], [[80, '(X) VLOS'], [310, 'Nil']], [[80, '( ) BVLOS']],
    [[60, 'O piloto remoto em comando deverá entrar em contato pelo telefone (55) 0000-0000']]]));
  assert.strictEqual(e.campos.laterais, 'Área 01: 1.200 metros em ambos os\nquadrantes.'); assert.strictEqual(e.campos.obs, 'Nil');
  const r = t.interpretarTermo(e);
  assert.strictEqual(r.coords.length, 2); assert.strictEqual(r.formato, 'circ'); assert.strictEqual(r.altura.m, 60); assert.strictEqual(r.raio.m, 1200);
  assert.strictEqual(r.perfil, 'aeroagricola'); assert.deepStrictEqual(r.tipos, ['VLOS']); assert.strictEqual(r.inicio, '2030-12-18T09:00');
  assert.ok(r.avisos.some(a => /mais de uma altura/.test(a))); ok++; }
{ const r = t.interpretarTermo({ campos: { laterais: '0,054 NM (100 m)', verticais: '100 m (AGL)', tipo: 'X BVLOS', coordenadas: 'V1 -29.51; -53.255\nV2 -29.52; -53.255\nV3 -29.51; -53.265\nV4 -29.52; -53.265' }, texto: '' });
  assert.strictEqual(r.formato, 'poli'); assert.ok(r.avisos.some(a => /BVLOS/.test(a))); assert.strictEqual(r.inicio, null); ok++; }
// três pontos sem dizer o que são: o usuário escolhe
assert.strictEqual(t.interpretarTermo({ campos: { coordenadas: '-29.51 -53.255\n-29.52 -53.255\n-29.51 -53.265' }, texto: '' }).formato, null); ok++;
// ===== Texto reconhecido por imagem =====
{ const r = t.acharCoordenadas(t.limpaOCR('| | V1-29.51000000000001; -53.25500 000000001\n|\n| V2 -29.52; -53.26 |'));
  assert.deepStrictEqual(r.coords.map(c => c.rotulo), ['V1', 'V2']); assert.deepStrictEqual(r.problemas, []); assert.ok(perto(r.coords[0].lon, -53.255)); ok++; }
assert.strictEqual(t.limpaOCR('-29.51000 -53.25500'), '-29.51000 -53.25500'); ok++; // dois números não se juntam
assert.strictEqual(t.interpretarTermo({ campos: { laterais: '0,054 NM (100 m)', coordenadas: '-29.51 -53.255' }, texto: '' }).raio.m, 100); ok++;
// ===== Print de tela (v29) =====
{ const r = t.interpretarPrint(t.limpaGraus("12:45 Fulano (55) 99999-1234\nLocal: 29*30'36\"S 53º15'18\"W\nbateria 87% 25/12/2026")); // horas e telefones não atrapalham
  assert.strictEqual(r.coords.length, 1); assert.ok(perto(r.coords[0].lat, -29.51) && perto(r.coords[0].lon, -53.255)); assert.deepStrictEqual(r.avisos, []); assert.strictEqual(r.formato, 'circ'); assert.strictEqual(r.altura, null); ok++; }
{ const r = t.interpretarPrint('Latitude\n-29.510000\nLongitude\n-53.255000\n-29.5200'); // longitude que faltou é avisada
  assert.strictEqual(r.coords.length, 1); assert.ok(r.avisos.some(a => /sem par/.test(a))); ok++; }
{ const r = t.interpretarPrint(t.limpaGraus('2930368 0531518W')); assert.ok(perto(r.coords[0].lat, -29.51)); ok++; } // S lido como 8
// latitude que não foi lida: a longitude NÃO pode se juntar com a latitude do ponto de baixo
{ const r = t.interpretarPrint('V1 29xx36 0531518W\nV2 293112S 0531518W'); assert.strictEqual(r.coords.length, 1); assert.ok(perto(r.coords[0].lat, -29.52)); assert.ok(r.avisos.some(a => /sem par/.test(a))); ok++; }
assert.strictEqual(t.acharCoordenadas('Longitude: -53.255\nLatitude: -29.51').coords.length, 1); ok++;
console.log(`${ok}/${ok} testes do leitor do Termo OK`);
