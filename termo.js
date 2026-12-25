// Leitor do Termo de Coordenação (v26)
// Lê os campos 15 a 22 ("Características da área de operação" e "Características da operação") de um PDF.
// O PDF é lido no próprio aparelho: o arquivo não é enviado para lugar nenhum.
// Os campos são achados pelo NOME, não pelo número: há Termos em que a numeração muda (o 17 aparece duas vezes).
// Funciona no navegador (com pdf.js e, para PDF escaneado, tesseract.js) e no Node (só a lógica, para os testes).

// ===== Coordenadas dentro de um texto =====
const TERMO_LAT = v => v >= 26.5 && v <= 34.5;  // faixa do RS (valores sem sinal)
const TERMO_LON = v => v >= 48.5 && v <= 58.5;

// Tira caracteres invisíveis e padroniza aspas, traços e espaços
function limpaTexto(t) {
  return String(t).replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g, '').replace(/[\u00a0\u2000-\u200a\u202f]/g, ' ')
    .replace(/[−–—‐‑]/g, '-').replace(/[’‘′´`]/g, "'").replace(/[”“″]/g, '"').replace(/''/g, '"').replace(/[º˚]/g, '°');
}
const numero = s => parseFloat(String(s).replace(',', '.'));

// Acha todos os pares latitude/longitude. Retorna { coords:[{lat,lon,trecho,rotulo,assumido}], problemas:[texto] }
function acharCoordenadas(textoOriginal) {
  const texto = limpaTexto(textoOriginal);
  let resto = texto; const achados = [], problemas = [];
  const HEM = '[NSEWLO](?![A-Za-zÀ-ú])';
  const N = '\\d{1,2}(?:[.,]\\d+)?';
  // cada formato: [expressão, função que devolve { graus, min, seg, h, sinal }]
  const formatos = [
    // 29°30'36.5"S · 29° 30.600'S · S 29°30'36" · 29,5100°S
    [new RegExp(`(?:\\b([NSEWLO])\\s*)?(-\\s?)?(\\d{1,3}(?:[.,]\\d+)?)\\s*°\\s*(?:(${N})(?![\\d.,]*\\s*°)\\s*'?\\s*(?:(${N})(?![\\d.,]*\\s*°)\\s*"?\\s*)?)?(${HEM})?`, 'g'),
      m => ({ g: numero(m[3]), m: m[4], s: m[5], h: m[1] || m[6], sinal: m[2], certo: true })],
    // 293036.5S · 0531518.00W (graus, minutos e segundos juntos)
    [new RegExp(`(?:\\b([NSEWLO])\\s*)?(\\d{6,7}(?:[.,]\\d+)?)\\s*(${HEM})?`, 'g'),
      m => { const p = m[2].match(/^(\d+)(.*)$/), n = p[1]; return { g: +n.slice(0, -4), m: n.slice(-4, -2), s: n.slice(-2) + p[2], h: m[1] || m[3], certo: !!(m[1] || m[3]) }; }],
    // 29 30 36.5 S
    [new RegExp(`(\\d{2,3})\\s+(\\d{1,2})\\s+(${N})\\s*(${HEM})`, 'g'), m => ({ g: +m[1], m: m[2], s: m[3], h: m[4], certo: true })],
    // -29.510000 · -29,5100 · 29.5100 S
    [new RegExp(`(?:\\b([NSEWLO])\\s*)?(-\\s?)?(\\d{2}[.,]\\d{2,})\\s*(${HEM})?`, 'g'), m => ({ g: numero(m[3]), h: m[1] || m[4], sinal: m[2], certo: !!(m[2] || m[1] || m[4]) })],
  ];
  for (const [re, ler] of formatos) {
    resto = resto.replace(re, (...a) => {
      const pos = a[a.length - 2], tudo = a[0], ant = resto[pos - 1] || ' ', prox = resto[pos + tudo.length] || ' ';
      if (/[\d.,]/.test(ant) && /^\d/.test(tudo) || /\d/.test(prox) && /\d$/.test(tudo)) return tudo; // pedaço de outro número
      const c = ler(a), mi = c.m === undefined ? 0 : numero(c.m), se = c.s === undefined ? 0 : numero(c.s);
      const v = c.g + mi / 60 + se / 3600, fim = pos + tudo.replace(/\s+$/, '').length;
      const lat = TERMO_LAT(v), lon = TERMO_LON(v);
      const errado = mi >= 60 || se >= 60 || (lat && /[EWLO]/.test(c.h || '')) || (lon && /[NS]/.test(c.h || '')) || /[NEL]/.test(c.h || '');
      if (!lat && !lon || errado) {
        if (!c.certo) return tudo;            // não parece coordenada: fica no texto
        problemas.push(tudo.trim());
      } else achados.push({ pos, fim, v: -v, lat, assumido: !c.h && !c.sinal });
      return ' '.repeat(tudo.length);
    });
  }
  achados.sort((a, b) => a.pos - b.pos);
  const coords = []; let ultimo = 0;
  for (let i = 0; i < achados.length; i++) {
    const a = achados[i], b = achados[i + 1];
    if (!b || a.lat === b.lat) { problemas.push(texto.slice(a.pos, a.fim).trim() + ' (sem par)'); ultimo = a.fim; continue; }
    const la = a.lat ? a : b, lo = a.lat ? b : a;
    const rotulo = texto.slice(ultimo, a.pos).split(/\n/).pop().replace(/latitude|longitude|lat\b|long?\b/gi, '').replace(/[\s:;,.\-/]+$/, '').trim().slice(-24);
    coords.push({ lat: la.v, lon: lo.v, trecho: texto.slice(a.pos, b.fim).replace(/\s+/g, ' ').trim(), rotulo, assumido: a.assumido || b.assumido });
    ultimo = b.fim; i++;
  }
  // números grandes que sobraram podem ser uma coordenada que não foi entendida: avisa em vez de ignorar
  for (const s of resto.match(/\d[\d.,]{4,}\d|\d+\s*°/g) || []) if (!/^\d{1,3}\.\d{3}$/.test(s)) problemas.push(s);
  return { coords, problemas };
}

// Ponto repetido (ex.: o último igual ao primeiro, para fechar a área) entra uma vez só
function semRepetidas(coords) {
  const vistos = new Set();
  return coords.filter(c => { const k = c.lat.toFixed(6) + c.lon.toFixed(6); if (vistos.has(k)) return false; vistos.add(k); return true; });
}

// ===== Medidas (altura e raio), sempre em metros =====
function medidas(textoOriginal) {
  const texto = limpaTexto(textoOriginal), out = [];
  const re = /(\d[\d.,]*)\s*(km|nm|mn|metros?|mts?|m|pés|pes|ft|feet)(?![a-zà-ú²³\d])/gi; let m;
  while ((m = re.exec(texto))) {
    let n = m[1].replace(/[.,]+$/, '');
    if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(n)) n = n.replace(/\./g, ''); // 1.200 = mil e duzentos
    const u = m[2].toLowerCase();
    const f = u === 'km' ? 1000 : (u === 'nm' || u === 'mn') ? 1852 : /^(p|f)/.test(u) ? 0.3048 : 1;
    out.push({ m: numero(n) * f, valor: numero(n), pes: f === 0.3048, txt: m[0].trim() });
  }
  return out;
}

// ===== Polígono: quais linhas se cruzam na ordem em que os pontos foram escritos? =====
// Linha i = do ponto i ao ponto i+1 (a última volta ao primeiro). Retorna os pares [i, j] que se cruzam.
function cruzamentos(P) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  const n = P.length, pares = [];
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue; // lados vizinhos
    const A = P[i], B = P[i + 1], C = P[j], D = P[(j + 1) % n];
    if (o(A, B, C) !== o(A, B, D) && o(C, D, A) !== o(C, D, B)) pares.push([i, j]);
  }
  return pares;
}
const poligonoCruza = P => cruzamentos(P).length > 0;
// Com 4 pontos só existe uma ordem sem cruzamento quando a ordem escrita cruza; com mais pontos não dá para adivinhar.
function ordemPoligono(P) {
  const natural = P.map((_, i) => i);
  if (P.length < 4 || !poligonoCruza(P)) return { ordem: natural, cruza: false };
  if (P.length === 4) for (const ordem of [[0, 1, 3, 2], [0, 2, 1, 3]]) if (!poligonoCruza(ordem.map(i => P[i]))) return { ordem, cruza: true, corrigido: true };
  return { ordem: natural, cruza: true, corrigido: false };
}
// Mais de 4 pontos: se trocar só dois pontos vizinhos desfaz o cruzamento, e só existe uma troca assim, ela vira SUGESTÃO
// (o usuário vê o desenho e decide). Retorna a nova ordem ou null.
function sugestaoOrdem(P) {
  if (P.length < 5 || !poligonoCruza(P)) return null;
  const boas = [];
  for (let i = 0; i < P.length; i++) {
    const o = P.map((_, k) => k), j = (i + 1) % P.length; [o[i], o[j]] = [o[j], o[i]];
    if (!poligonoCruza(o.map(k => P[k]))) boas.push(o);
  }
  return boas.length === 1 ? boas[0] : null;
}

// Pontos fora de sequência SEM cruzamento: o traço vai até um ponto e volta quase pelo mesmo caminho (ponta muito fina).
// Retorna [{ i, ordem }]: i = ponto da ponta; ordem = troca com um vizinho que desfaz a ponta e encurta o contorno (ou null).
// É um aviso, não um erro certo: uma área pode ter mesmo uma ponta fina.
function pontasFinas(P) {
  if (P.length < 4) return [];
  const k = Math.cos(P[0][0] * Math.PI / 180), n = P.length, v = (a, b) => [(b[1] - a[1]) * k, b[0] - a[0]];
  const angulo = (Q, i) => { const a = v(Q[i], Q[(i + n - 1) % n]), b = v(Q[i], Q[(i + 1) % n]); return Math.abs(Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1])) * 180 / Math.PI; };
  const finas = (Q, lim) => Q.map((_, i) => i).filter(i => angulo(Q, i) < lim);
  const contorno = Q => Q.reduce((s, p, i) => s + Math.hypot(...v(p, Q[(i + 1) % n])), 0);
  const antes = { f: finas(P, 30).length, c: cruzamentos(P).length, d: contorno(P) }, out = [];
  const vermelhas = new Set(cruzamentos(P).flat()); // pontas das linhas cruzadas já têm o aviso próprio
  for (const i of finas(P, 30)) {
    if (vermelhas.has(i) || vermelhas.has((i + n - 1) % n)) continue;
    let melhor = null;
    for (const [a, b] of [[(i + n - 1) % n, i], [i, (i + 1) % n]]) {
      const ordem = P.map((_, x) => x); [ordem[a], ordem[b]] = [ordem[b], ordem[a]];
      const Q = ordem.map(x => P[x]), d = contorno(Q);
      if (finas(Q, 30).length < antes.f && cruzamentos(Q).length <= antes.c && d < antes.d && (!melhor || d < melhor.d)) melhor = { ordem, d };
    }
    if (melhor && out.some(o => o.ordem && o.ordem.join() === melhor.ordem.join())) continue; // dois pontos trocados = um problema só
    if (melhor || angulo(P, i) < 15) out.push({ i, ordem: melhor && melhor.ordem });
  }
  return out;
}

// ===== Campos do Termo =====
// Recebe pedaços de texto com posição [{ s, x, y, w, h }] (y cresce para baixo) e devolve o texto de cada campo.
const CAMPOS_TERMO = [
  ['verticais', /limites\s+verticais/], ['laterais', /limites\s+laterais/], ['coordenadas', /coordenadas\s+geograficas(\s*\(\s*wgs\s*-?\s*84\s*\))?/],
  ['objetivo', /objetivos?\s+da\s+operacao/], ['periodo', /periodo\s+da\s+operacao(\s*\(\s*datas?\s*\))?/], ['frequencia', /frequencia\s+do\s+voo(\s*\/\s*duracao\s+do\s+voo)?/],
  ['horario', /horarios?\s+da\s+operacao/], ['tipo', /tipo\s+de\s+operacao/], ['obs', /observacoes/]];
// tira acentos mantendo o mesmo número de letras (para as posições continuarem valendo)
const semAcento = t => [...t].map(c => c.normalize('NFD')[0].toLowerCase()).join('');

function linhasTermo(pedacos) {
  const ps = pedacos.map(p => ({ ...p, s: limpaTexto(p.s) })).filter(p => p.s.trim()).sort((a, b) => a.y - b.y || a.x - b.x);
  const linhas = [];
  for (const p of ps) {
    const l = linhas[linhas.length - 1];
    if (l && Math.abs(p.y - l.y) <= 0.6 * Math.max(p.h, 4)) l.ps.push(p); else linhas.push({ y: p.y, h: p.h, ps: [p] });
  }
  for (const l of linhas) {
    l.ps.sort((a, b) => a.x - b.x); l.t = ''; l.xs = []; let fim = null;
    for (const p of l.ps) {
      if (fim !== null && p.x - fim > 0.12 * p.h && !/\s$/.test(l.t)) { l.t += ' '; l.xs.push(fim); }
      for (let i = 0; i < p.s.length; i++) { l.t += p.s[i]; l.xs.push(p.x + p.w * i / p.s.length); }
      fim = p.x + p.w;
    }
    l.n = semAcento(l.t);
  }
  return linhas;
}

function extrairCampos(pedacos) {
  const linhas = linhasTermo(pedacos), campos = {}, faixa = {};
  let ativos = null;
  const junta = (nome, t) => { t = t.replace(/\s+/g, ' ').trim(); if (t) campos[nome] = (campos[nome] ? campos[nome] + '\n' : '') + t; };
  for (const l of linhas) {
    const comecou = 'verticais' in faixa;
    if (comecou && /piloto\s+remoto\s+em\s+comando|equipe\s+uas\s+devera/.test(l.n)) break;
    if (/caracteristicas\s+da\s+(area|operacao)/.test(l.n)) { if (ativos) for (const a of ativos) faixa[a.nome].y2 = Math.min(faixa[a.nome].y2, l.y); ativos = null; continue; }
    const rot = [];
    for (const [nome, re] of CAMPOS_TERMO) {
      const m = l.n.match(re); if (!m) continue;
      if (nome in faixa || (!comecou && nome !== 'verticais' && nome !== 'laterais')) continue; // antes do campo 15 há outro "Observações" (14)
      const antes = l.n.slice(0, m.index).match(/\d{1,2}\s*[.):]?\s*$/);
      const ini = antes ? m.index - antes[0].length : m.index;
      const depois = l.n.slice(m.index + m[0].length).match(/^\s*:?/)[0].length;
      rot.push({ nome, ini, fim: m.index + m[0].length + depois, x: l.xs[ini] });
    }
    if (rot.length) {
      rot.sort((a, b) => a.ini - b.ini);
      if (ativos) for (const a of ativos) faixa[a.nome].y2 = Math.min(faixa[a.nome].y2, l.y - l.h);
      rot.forEach((r, i) => { faixa[r.nome] = { y1: l.y - 1.2 * l.h, y2: Infinity }; junta(r.nome, l.t.slice(r.fim, rot[i + 1] ? rot[i + 1].ini : undefined)); });
      ativos = rot;
    } else if (ativos) {
      // cada letra vai para a coluna em que está
      const partes = ativos.map(() => '');
      for (let i = 0; i < l.t.length; i++) { let c = 0; for (let k = 1; k < ativos.length; k++) if (l.xs[i] >= ativos[k].x - 1.5 * l.h) c = k; partes[c] += l.t[i]; }
      partes.forEach((p, k) => junta(ativos[k].nome, p));
    }
  }
  return { campos, faixa, texto: linhas.map(l => l.t).join('\n') };
}

// Só para texto reconhecido por imagem: tira restos das bordas da tabela e junta um número longo que foi partido por espaço
// ("-53.25500 000000001" → "-53.25500000000001"). O segundo pedaço só é juntado se não tiver ponto nem vírgula.
function limpaOCR(t) {
  return limpaTexto(t).replace(/[|\[\]{}_=~]/g, ' ').replace(/([.,]\d{3,}) (\d{3,})(?![\d.,°])/g, '$1$2').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim();
}

// Interpreta os campos lidos. Nada aqui é definitivo: a página mostra tudo para o usuário conferir.
function interpretarTermo({ campos, texto }) {
  const avisos = [];
  const usouTudo = !campos.coordenadas;
  const r = acharCoordenadas(usouTudo ? texto : campos.coordenadas);
  const coords = semRepetidas(r.coords);
  if (usouTudo && coords.length) avisos.push('Não achei o campo "Coordenadas Geográficas". Estas coordenadas vieram do texto todo: confira se são mesmo do voo.');
  if (!usouTudo && r.problemas.length) avisos.push('Não entendi este trecho do campo das coordenadas: ' + r.problemas.map(p => '"' + p + '"').join(', ') + '. Confira se falta algum ponto.');
  if (coords.some(c => c.assumido)) avisos.push('Há coordenada sem S/O nem sinal de menos: considerei Sul e Oeste.');
  const maior = l => l.reduce((a, b) => b.m > a.m ? b : a);
  const varia = l => l.length > 1 && Math.max(...l.map(x => x.m)) > 1.03 * Math.min(...l.map(x => x.m)); // "100 ft (30 m)" é a mesma medida
  let altura = null, raio = null;
  const v = medidas(campos.verticais || '');
  if (v.length) { altura = maior(v); if (varia(v)) avisos.push(`O Termo tem mais de uma altura. Usei a maior (${altura.txt}), por segurança.`); }
  if (/amsl|\bfl\s*\d/i.test(campos.verticais || '')) avisos.push('A altura do Termo está em relação ao nível do mar (AMSL/FL). O verificador usa altura acima do solo (AGL): corrija antes de verificar.');
  const lat = campos.laterais || '', q = medidas(lat);
  const marcas = campos.coordenadas || '';
  const dizPoligono = /pol[ií]gono|v[eé]rtice/i.test(lat + marcas) || /(^|\n)\s*[VvPp]\s*0?1\b/.test(marcas);
  const dizCirculo = /raio|c[ií]rculo|circular|quadrante/i.test(lat) || /raio|c[ií]rculo/i.test(marcas) || /(^|\n)\s*[ÁáAa]rea\s*0?1\b/.test(marcas);
  let formato = null; // null = o usuário escolhe
  if (coords.length < 3) formato = 'circ'; else if (dizPoligono !== dizCirculo) formato = dizPoligono ? 'poli' : 'circ';
  else if (!dizPoligono && campos.verticais && !q.length) { formato = 'poli'; avisos.push('O Termo não informa raio. Por isso considerei as coordenadas como as pontas de uma área só. Se forem voos separados, mude abaixo.'); }
  if (q.length) {
    raio = maior(q); if (!varia(q)) raio = q.find(x => /m/i.test(x.txt) && !/nm|mn|km/i.test(x.txt)) || raio; // "0,054 NM (100 m)": usa os metros
    if (varia(q)) avisos.push(`O Termo tem mais de um limite lateral. Usei o maior (${raio.txt}), por segurança.`);
    if (/di[aâ]metro/i.test(lat)) avisos.push('O Termo fala em diâmetro. O verificador usa o raio (metade do diâmetro): corrija antes de verificar.');
    else if (formato === 'circ' && !/raio|circular/i.test(lat)) avisos.push(`O Termo diz "${raio.txt}" no limite lateral, mas não diz que é o raio. Confira.`);
  }
  if (formato === 'poli' && q.length) avisos.push(`O Termo também traz limite lateral de ${raio.txt}. No polígono esse valor não entra no cálculo: a área é só o que está dentro dos pontos.`);
  const obj = campos.objetivo || '';
  const perfil = /agr[ií]col|pulveriza/i.test(obj) ? 'aeroagricola' : /aerolevantamento/i.test(obj) ? 'aerolev' : 'padrao';
  const tipos = []; { const re = /(?:\(\s*x\s*\)|(?:^|[^a-z])x|[☒☑✓✔✗✘])\s*(EVLOS|BVLOS|VLOS)/gi; let m; while ((m = re.exec(campos.tipo || ''))) tipos.push(m[1].toUpperCase()); }
  if (tipos.includes('BVLOS')) avisos.push('O Termo marca BVLOS. O prazo mostrado pelo verificador considera VLOS; em BVLOS são 8 dias corridos (ICA 100-40, Art. 57, III, "a", 2).');
  return { coords, altura, raio, formato, perfil, tipos, inicio: inicioTermo(campos), avisos };
}

// Início do voo: só quando há data e hora local claras. Retorna "AAAA-MM-DDTHH:MM" ou null
function inicioTermo(campos) {
  const d = limpaTexto(campos.periodo || '').match(/\b(\d{1,2})[/.](\d{1,2})[/.](\d{4})\b/);
  const h = limpaTexto(campos.horario || '').match(/(\d{1,2})\s*(?::|h(?:oras|rs?)?)\s*(\d{2})?|\b(\d{2})(\d{2})(?!\d)/i);
  if (!d || !h || /\d\s*Z\b|UTC/i.test(campos.horario)) return null;
  const hh = +(h[1] || h[3]), mm = +(h[2] || h[4] || 0), dois = n => String(n).padStart(2, '0');
  if (hh > 23 || mm > 59 || +d[2] > 12 || +d[1] > 31) return null;
  return `${d[3]}-${dois(d[2])}-${dois(d[1])}T${dois(hh)}:${dois(mm)}`;
}

// ===== Leitura do PDF (só no navegador) =====
// Versões fixas; carregadas só quando o usuário escolhe um PDF.
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/';
const TESSERACT = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';

async function lerTermoPDF(arquivo, progresso) {
  progresso('Abrindo o PDF…');
  const pdfjs = await import(PDFJS + 'pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
  const doc = await pdfjs.getDocument({ data: await arquivo.arrayBuffer(), isEvalSupported: false }).promise;
  try {
    const total = Math.min(doc.numPages, 4); let pedacos = [], y0 = 0;
    for (let i = 1; i <= total; i++) {
      const pag = await doc.getPage(i), alt = pag.getViewport({ scale: 1 }).height;
      for (const it of (await pag.getTextContent()).items) if (it.str)
        pedacos.push({ s: it.str, x: it.transform[4], y: y0 + alt - it.transform[5], w: it.width, h: Math.hypot(it.transform[2], it.transform[3]) || 10 });
      y0 += alt;
    }
    let ext = extrairCampos(pedacos);
    if (ext.campos.coordenadas || acharCoordenadas(ext.texto).coords.length) return { ...ext, ...interpretarTermo(ext), escaneado: false };
    return await lerEscaneado(doc, total, progresso);
  } finally { doc.destroy(); }
}

function carregarScript(url) {
  return new Promise((ok, erro) => { const s = document.createElement('script'); s.src = url; s.onload = ok; s.onerror = () => erro(new Error('sem internet')); document.head.appendChild(s); });
}

// Apaga as linhas da tabela (traços longos): o texto encostado nelas era pulado no reconhecimento de letras
function apagarLinhas(cv, minimo) {
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height, img = ctx.getImageData(0, 0, W, H), d = img.data;
  const escuro = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) escuro[i] = d[4 * i] + d[4 * i + 1] + d[4 * i + 2] < 480 ? 1 : 0;
  const apaga = (ini, passo, n) => { for (let k = 0; k < n; k++) { const p = 4 * (ini + k * passo); d[p] = d[p + 1] = d[p + 2] = 255; } };
  const varre = (ini, passo, n) => { let c = 0; for (let k = 0; k <= n; k++) { if (k < n && escuro[ini + k * passo]) c++; else { if (c >= minimo) apaga(ini + (k - c) * passo, passo, c); c = 0; } } };
  for (let y = 0; y < H; y++) varre(y * W, 1, W);
  for (let x = 0; x < W; x++) varre(x, W, H);
  ctx.putImageData(img, 0, 0);
}

// PDF escaneado: reconhece as letras pela imagem. O campo das coordenadas é lido duas vezes, em tamanhos diferentes, e comparado.
async function lerEscaneado(doc, total, progresso) {
  progresso('Este PDF é escaneado (imagem). Preparando o reconhecimento de letras… na primeira vez demora mais.');
  if (typeof Tesseract === 'undefined') await carregarScript(TESSERACT);
  let etapa = '';
  const ocr = await Tesseract.createWorker('por', 1, { logger: m => { if (m.status === 'recognizing text') progresso(`${etapa} ${Math.round(m.progress * 100)}%`); } });
  try {
    let ext = null;
    for (let i = 1; i <= Math.min(total, 2); i++) {
      const pag = await doc.getPage(i), escala = 300 / 72, vp = pag.getViewport({ scale: escala });
      const cv = document.createElement('canvas'); cv.width = vp.width; cv.height = vp.height;
      await pag.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      etapa = `Lendo a imagem da página ${i}…`;
      const limpo = document.createElement('canvas'); limpo.width = cv.width; limpo.height = cv.height;
      limpo.getContext('2d').drawImage(cv, 0, 0); apagarLinhas(limpo, 100); // 100 px a 300 dpi: mais que o dobro da altura de uma letra
      await ocr.setParameters({ tessedit_pageseg_mode: '6' });
      const { data } = await ocr.recognize(limpo);
      ext = extrairCampos(data.words.map(w => ({ s: w.text, x: w.bbox.x0 / escala, y: (w.baseline ? w.baseline.y0 : w.bbox.y1) / escala, w: (w.bbox.x1 - w.bbox.x0) / escala, h: 10 })));
      if (!ext.campos.coordenadas) continue;
      for (const k in ext.campos) ext.campos[k] = limpaOCR(ext.campos[k]);
      const f = ext.faixa.coordenadas, y1 = Math.max(0, (f.y1 - 4) * escala), y2 = Math.min(cv.height, (isFinite(f.y2) ? f.y2 + 3 : f.y1 + 150) * escala);
      const corte = document.createElement('canvas'), z = 1.5; corte.width = cv.width * z; corte.height = (y2 - y1) * z;
      corte.getContext('2d').drawImage(cv, 0, y1, cv.width, y2 - y1, 0, 0, corte.width, corte.height);
      etapa = 'Conferindo as coordenadas…';
      const segunda = semRepetidas(acharCoordenadas(limpaOCR((await ocr.recognize(corte)).data.text)).coords);
      const r = interpretarTermo(ext);
      const igual = (a, b) => b && Math.abs(a.lat - b.lat) < 1e-6 && Math.abs(a.lon - b.lon) < 1e-6;
      r.coords.forEach((c, k) => { c.duvida = !igual(c, segunda[k]); if (c.duvida && segunda.length === r.coords.length) c.outra = segunda[k]; });
      if (segunda.length !== r.coords.length) r.avisos.unshift(`As duas leituras da imagem acharam quantidades diferentes de pontos (${r.coords.length} e ${segunda.length}). Confira com o Termo.`);
      return { ...ext, ...r, escaneado: true, imagem: corte.toDataURL('image/png') };
    }
    return { campos: {}, coords: [], avisos: [], altura: null, raio: null, formato: null, perfil: 'padrao', tipos: [], inicio: null, escaneado: true };
  } finally { await ocr.terminate(); }
}

if (typeof module !== 'undefined') module.exports = { limpaTexto, acharCoordenadas, semRepetidas, medidas, cruzamentos, poligonoCruza, ordemPoligono, sugestaoOrdem, pontasFinas, extrairCampos, interpretarTermo, limpaOCR };
