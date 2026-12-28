// Infiltração Cruzada 5v5: a arena espelhada, as regras e os bonecos. O treino usa este arquivo; o servidor vai usar o mesmo.
// tm = time de verdade (0 = A, 1 = B). ala = onde a pessoa joga e o uniforme que veste. Só o espião tem ala diferente do time.
export const CORRER = 3.9, LEVANDO = 2.5, RAIO = .4, POR_TIME = 5, PREPARO = 15, TEMPO = 240, REUNIAO = 60, CONVERSA = 25, RESULTADO = 7, FIM = 60, OURO = 60, MAX_REUNIOES = 3, PROVAS = 3, TAREFAS_CADA = 7;
export const PONTOS = { tarefa: 10, alma: 5, neutra: 25, espiao: 100, inocente: -50, morte: 20, sabotagem: 15, ala: 50 };
export const ESPERA = { matar: 50, matar1: 35, sabotar: 25, sabotar1: 15, disfarce: 45, leitura: 45, recado: 4, botao: 20 }, DURA = { neutra: 6, leitura: 5, prova: 1.6, exame: 3, conserto: 4, apagar: 8, disfarce: 12, pegada: 20, trava: 20, duto: 10 }, PERTO = 1.9, ALCANCE = 1.8, VER = 19, ESCURO = 5;
export const SABOTAGENS = { luz: { nome: 'Apagar a luz', dura: 30 }, porta: { nome: 'Fechar portas', dura: 20 }, nucleo: { nome: 'Parar o Núcleo', dura: 40 } };
export const FRASES = ['Vem comigo', 'Estou fazendo tarefa', 'Achei uma prova', 'Vamos para o centro', 'Cuidado!', 'Quem está aí?', 'Fica perto de mim', 'Obrigado'];
export const RECADOS = ['Distraia no centro', 'Estão desconfiando de você', 'Apague a luz', 'Agora é uma boa hora', 'Fique quieto um pouco'], DO_ESPIAO = ['Entendido', 'Vão para o centro', 'Façam as tarefas', 'Estou em perigo', 'Vou agir agora'];
export const PAGA = { ganhou: 40, perdeu: 15 }, SUMIU = 8;
export const TONTO = 3, ALCANCE_TACO = 0, ESPERA_TACO = 1, SAIDA = 1; // o motor de tela pergunta, mas aqui não tem taco nem extração
const PI2 = Math.PI * 2;

// ---------- arena: tudo é medido a partir do centro (u). A ala A fica em x negativo e a B é o espelho dela
export const LX = 34, LZ = 16, BORDA = 9, lado = (ala) => (ala ? 1 : -1), LETRA = ['A', 'B'];
export const SALAS = [{ k: 'enf', nome: 'Enfermaria', u0: 21.5, u1: 34, z0: 3, z1: 16, pu: 28, pz: 3 }, { k: 'ofi', nome: 'Oficina', u0: 9, u1: 21.5, z0: 3, z1: 16, pu: 15, pz: 3 }, { k: 'est', nome: 'Estufa', u0: 21.5, u1: 34, z0: -16, z1: -3, pu: 28, pz: -3 }, { k: 'dep', nome: 'Depósito', u0: 9, u1: 21.5, z0: -16, z1: -3, pu: 15, pz: -3 }];
const D = Math.PI / 2; // rumo para a ala B; na A ele é espelhado. [sala, nome, u, z, rumo, minijogo]
export const TAREFAS = [['enf', 'Preencher a ficha', 24.5, 14.7, 0, 0], ['enf', 'Carregar o desfibrilador', 32.7, 11, D, 7], ['ofi', 'Consertar a fiação', 12.5, 14.7, 0, 1], ['ofi', 'Religar o gerador', 18.5, 14.7, 0, 3], ['est', 'Regar as plantas', 32.7, -11, D, 4], ['est', 'Trocar o filtro de ar', 24.5, -14.7, Math.PI, 2], ['dep', 'Separar a reciclagem', 12.5, -14.7, Math.PI, 6], ['dep', 'Alinhar o guincho', 18.5, -14.7, Math.PI, 5]].map(([sala, nome, u, z, rumo, jogo]) => ({ sala, nome, u, z, rumo, jogo }));
export const NEUTRAS = [{ x: 0, z: 13.3, rumo: 0 }, { x: 0, z: -13.3, rumo: Math.PI }], DUTOS = [{ nome: 'Oficina', u: 11, z: 5 }, { nome: 'Estufa', u: 32, z: -5 }, { nome: 'Zona Neutra', u: 6.6, z: 14.4 }], LUGAR = { exame: { u: 28, z: 9.6 }, luz: { u: 20.6, z: 6 }, aparelho: { u: 32, z: 0 }, cela: [{ u: 6.9, z: -14.6 }, { u: 4.6, z: -14.6 }] }, MESA = 2.3;
export const em = (ala, p) => ({ x: lado(ala) * p.u, z: p.z }), rumoEm = (ala, r) => (ala ? r : -r);
// paredes: cheias menos os vãos. Cada vão guarda qual porta é, para poder fechar
export const PAREDES = [], MOVEIS = [], VAOS = []; // [x, z, meia largura, meia profundidade, altura]
{ const G = .2, H = 2.7, corre = (fixo, a, b, vaos, emX) => { let i = a; for (const [v0, v1] of [...vaos, [b, b]]) { if (v0 > i) PAREDES.push(emX ? [(i + v0) / 2, fixo, (v0 - i) / 2, G, H] : [fixo, (i + v0) / 2, G, (v0 - i) / 2, H]); i = v1; } };
  for (const z of [-LZ - G, LZ + G]) corre(z, -LX - .4, LX + .4, [], true);
  for (const ala of [0, 1]) { const s = lado(ala), X = (a, b) => (s > 0 ? [a, b] : [-b, -a]); corre(s * (LX + G), -LZ, LZ, [], false);
    for (const z of [-3, 3]) { const v = [X(13.5, 16.5), X(26.5, 29.5)].sort((a, b) => a[0] - b[0]); corre(z, ...X(BORDA, LX), v, true); for (const u of [15, 28]) VAOS.push({ ala, sala: SALAS.find((q) => q.pu === u && q.pz === z).k, x: s * u, z, a: 1.5, b: G }); }
    corre(s * 21.5, -LZ, LZ, [[-10.8, -8.2], [-3, 3], [8.2, 10.8]], false); for (const z of [-9.5, 9.5]) VAOS.push({ ala, sala: z > 0 ? 'enf' : 'est', sala2: z > 0 ? 'ofi' : 'dep', x: s * 21.5, z, a: G, b: 1.3 });
    corre(s * BORDA, -LZ, LZ, [[-12.3, -9.7], [-2, 2], [9.7, 12.3]], false); for (const [z, b] of [[0, 2], [11, 1.3], [-11, 1.3]]) VAOS.push({ ala, portao: true, x: s * BORDA, z, a: G, b });
    const m = (t, u, z, a, b, h) => MOVEIS.push([s * u, z, a, b, h, t, ala]); // t: o desenho de cada móvel
    m('maca', 28, 8, .55, 1.1, .9); m('armario', 32.9, 5, .5, .9, 1.9); m('bancada', 15, 9.4, 1.7, .65, 1); m('armario', 9.8, 8, .4, .9, 1.9); m('canteiro', 25.3, -9.3, .65, 2.1, .75); m('canteiro', 29.3, -9.3, .65, 2.1, .75); m('estante', 12.4, -8.6, .45, 1.9, 2.1); m('estante', 17.6, -8.6, .45, 1.9, 2.1); m('caixote', 20.6, -14.9, .7, .7, 1.3);
    m('caixote', 5.4, 7.2, .8, .8, 1.3); m('caixote', 5.4, -7.2, .8, .8, 1.3); m('aparelho', 33.3, 0, .5, .9, 1.7); for (const c of LUGAR.cela) m('cela', c.u, c.z, 1, .95, 2.4);
    for (const t of TAREFAS) { const f = Math.abs(t.rumo - D) < .01; m('painel', t.u + (f ? .85 : 0), t.z + (f ? 0 : Math.sign(t.z) * .85), f ? .3 : .7, f ? .7 : .3, 1.35); } }
  for (const n of NEUTRAS) MOVEIS.push([n.x, n.z + Math.sign(n.z) * .95, 1, .4, 1.4, 'neutra', 0]);
}
const cheias = [...PAREDES, ...MOVEIS], naCaixa = (x, z, f, [a, b, m, n]) => { const dx = Math.max(0, Math.abs(x - a) - m), dz = Math.max(0, Math.abs(z - b) - n); return dx * dx + dz * dz < f * f; };
// quadro de busca: só as caixas por perto entram na conta
const Q = 4, NQ = 20, quadro = Array.from({ length: NQ * 12 }, () => []), qi = (x, z) => Math.max(0, Math.min(NQ - 1, Math.floor((x + 40) / Q))) + Math.max(0, Math.min(11, Math.floor((z + 24) / Q))) * NQ;
for (const c of cheias) for (let j = 0; j < 12; j++) for (let i = 0; i < NQ; i++) if (Math.abs(i * Q - 38 - c[0]) < c[2] + Q / 2 + .7 && Math.abs(j * Q - 22 - c[1]) < c[3] + Q / 2 + .7) quadro[j * NQ + i].push(c);
export const altura = () => 0, solidoEm = (x, z, f = RAIO, fech = []) => Math.abs(x) > LX - f || Math.abs(z) > LZ - f || Math.hypot(x, z) < MESA + f || quadro[qi(x, z)].some((c) => naCaixa(x, z, f, c)) || fech.some((c) => naCaixa(x, z, f, c));
export function andar(p, dx, dz, fech = []) {
  const preso = solidoEm(p.x, p.z, RAIO - .05, fech), pode = (x, z) => !solidoEm(x, z, RAIO, fech) || (preso && !solidoEm(x, z, .05)); if (pode(p.x + dx, p.z + dz)) { p.x += dx; p.z += dz; return true; } if (Math.abs(dx) > 1e-4 && pode(p.x + dx, p.z)) { p.x += dx; return true; } if (Math.abs(dz) > 1e-4 && pode(p.x, p.z + dz)) { p.z += dz; return true; }
  for (const g of [.8, -.8]) { const s = Math.sin(g), c = Math.cos(g), a = (dx * c - dz * s) * .7, b = (dx * s + dz * c) * .7; if (pode(p.x + a, p.z + b)) { p.x += a; p.z += b; return true; } } return false;
}
const altas = cheias.filter((c) => c[4] > 1.8 && c[5] !== 'cela');
export const tapaEm = (x, z, y) => y < 2.7 && (Math.abs(x) > LX || Math.abs(z) > LZ || quadro[qi(x, z)].some((c) => c[4] > y && c[5] !== 'cela' && naCaixa(x, z, .06, c)));
export function vista(a, b, fech = []) { // linha reta contra as caixas altas
  const dx = b.x - a.x, dz = b.z - a.z; const corta = ([x, z, m, n]) => { let t0 = 0, t1 = 1; for (const [o, d, c, e] of [[a.x, dx, x, m], [a.z, dz, z, n]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(o - c) > e) return false; continue; } let p = (c - e - o) / d, q = (c + e - o) / d; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); if (t0 > t1) return false; } return true; }; return !altas.some(corta) && !fech.some(corta);
}
export const alaDe = (x) => (x < -BORDA ? 0 : x > BORDA ? 1 : -1), salaDe = (x, z) => { const a = alaDe(x); if (a < 0) return null; const u = Math.abs(x); return SALAS.find((s) => u >= s.u0 && u < s.u1 && z > s.z0 && z < s.z1) ?? null; };
export const ondeFica = (x, z) => (alaDe(x) < 0 ? 'Zona Neutra' : salaDe(x, z)?.nome ?? 'Corredor');
// passagens fechadas para quem veste o uniforme de uma ala: o portão da outra e as portas sabotadas
export const fechadas = (ala, portas = []) => VAOS.filter((v) => (v.portao ? v.ala !== ala : portas.some(([a, s]) => a === v.ala && (s === v.sala || s === v.sala2)))).map((v) => [v.x, v.z, v.a, v.b, 2.7]);

// ---------- caminho dos bonecos, em malha de meio metro
const C = .5, NX = LX * 2 / C, NZ = LZ * 2 / C, cx = (i) => (i + .5) * C - LX, cz = (j) => (j + .5) * C - LZ; let malha = null;
function caminho(p, a, fech) {
  if (!malha) { malha = new Uint8Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) malha[j * NX + i] = solidoEm(cx(i), cz(j), RAIO + .04) ? 1 : 0; }
  const ruim = (k) => malha[k] || (fech.length && fech.some((c) => naCaixa(cx(k % NX), cz((k / NX) | 0), RAIO, c))), perto = (q) => { const i0 = Math.floor((q.x + LX) / C), j0 = Math.floor((q.z + LZ) / C); let m = -1, d = 9; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) { const u = i0 + i, v = j0 + j; if (u < 0 || v < 0 || u >= NX || v >= NZ || ruim(v * NX + u)) continue; const e = Math.hypot(cx(u) - q.x, cz(v) - q.z); if (e < d) { d = e; m = v * NX + u; } } return m; };
  const s = perto(p), f = perto(a); if (s < 0 || f < 0) return null; const g = new Float32Array(NX * NZ).fill(1e9), de = new Int32Array(NX * NZ).fill(-1), hk = [s], hv = [0], fx = f % NX, fz = (f / NX) | 0; g[s] = 0;
  while (hk.length) {
    const k = hk[0], uk = hk.pop(), uv = hv.pop(), n = hk.length; if (n) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && hv[c + 1] < hv[c]) c++; if (hv[c] >= uv) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = uk; hv[i] = uv; } if (k === f) break; const i = k % NX, j = (k / NX) | 0;
    for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { if (!b && !c) continue; const u = i + c, v = j + b; if (u < 0 || v < 0 || u >= NX || v >= NZ) continue; const q = v * NX + u; if (ruim(q) || (b && c && (ruim(j * NX + u) || ruim(v * NX + i)))) continue; const w = g[k] + (b && c ? 1.414 : 1); if (w >= g[q] - 1e-4) continue; g[q] = w; de[q] = k; const z = w + Math.hypot(u - fx, v - fz); let t = hk.length; hk.push(q); hv.push(z); while (t) { const r = (t - 1) >> 1; if (hv[r] <= z) break; hk[t] = hk[r]; hv[t] = hv[r]; t = r; } hk[t] = q; hv[t] = z; }
  }
  if (de[f] < 0 && f !== s) return null; const l = []; for (let k = f; k >= 0; k = de[k]) l.push({ x: cx(k % NX), z: cz((k / NX) | 0) }); return l.reverse().slice(1);
}

// ---------- a partida
const sorte = (n) => { const lim = Math.floor(2 ** 32 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; }, frac = () => sorte(1e6) / 1e6, mexer = (l) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = sorte(i + 1); [l[i], l[k]] = [l[k], l[i]]; } return l; }, ar = (v) => Math.round(v * 100) / 100, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), num = (v, a, b, p) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : p), giro = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export function criarInfiltracao({ tempo = TEMPO, espioes = null } = {}) {
  const outros = new Map(), bots = [], eventos = [], registro = []; let J = { f: 'espera', p: 0, d: [], y: [], c: [], j: [], w: '', q: '' }, fim = 0, agora = 0, sobra = 0, encerrado = false, nEv = 0, fx = [], nFx = 0, nP = 0, reunioes = 0, neutra = null, neutraEm = 0, motivo = null, resultado = null, ouro = false;
  const T = [0, 1].map((k) => ({ k, pts: 0, provas: 0, botao: 1, prendeu: 0, errados: 0, trava: 0, leitura: 0, portas: null, sab: null, chat: [] })), corpos = [], provas = []; // T[k]: tudo da ala k (pts é do time k)
  const l = () => [...outros.values()], bon = (o) => o.bot || o.auto, bts = () => l().filter(bon), fase = (f, s) => { J = { ...J, f, p: J.p + 1 }; fim = agora + s; }, jogo = () => J.f === 'jogo' || J.f === 'final', vivo = (o) => !o.alma && !o.preso && o.st !== 'fora', daAla = (a) => l().filter((o) => o.ala === a), tripulantes = (a) => l().filter((o) => o.tm === a && !o.esp), portasDe = () => T.filter((t) => t.portas).map((t) => [t.k, t.portas]), fech = (o) => fechadas(o.ala, portasDe());
  const anotar = (t, d = {}) => { registro.push({ t: ar(agora), tipo: t, ...d }); }, avisa = (t, x = '', a = -1) => { eventos.push({ i: ++nEv, t, x, a }); if (eventos.length > 24) eventos.shift(); }, efeito = (o, ...v) => { fx.push([++nFx, ar(o.x), ar(o.z), ...v]); if (fx.length > 60) fx.shift(); };
  const pontua = (tm, n, por) => { T[tm].pts += n; anotar('pontos', { tm, n, por }); }, nomeN = (o) => `${LETRA[o.ala]}${o.num}`;
  function pessoa(id, { nome, animal, cor, eq = 0, bot = false }) { const o = { id, nome, animal, cor, tm: eq & 1, ala: eq & 1, bot, esp: false, num: 0, x: 0, z: 0, pos: { x: 0, z: 0 }, r: 0, st: 'livre', t: 0, oq: '', alma: false, preso: false, lv: null, tar: [], feito: [], tIni: 0, tn: -1, pode: { matar: 0, sabotar: 0, disfarce: 0, recado: 0 }, dis: null, apagou: false, voto: null, folga: 1, ligado: bot, negados: 0, fala: null, sus: {}, viu: new Map(), fez: { tar: 0, neu: 0, prova: 0, elim: 0, sab: 0, certo: 0 } }; outros.set(id, o); return o; }
  const totalDe = (a) => { let f = 0, n = 0; for (const o of tripulantes(a)) { f += o.feito.length; n += o.preso || o.st === 'fora' || (o.alma && o.auto) ? o.feito.length : o.tar.length; } return [f, n]; }, porcento = (a) => { const [f, n] = totalDe(a); return n ? f / n : 0; };
  const poe = (o, x, z, r = 0) => { Object.assign(o, { x, z, r, st: o.st === 'fora' ? 'fora' : 'livre', oq: '', rota: null, meta: null }); o.volta = [ar(x), ar(z), ar(r)]; };
  const naAla = (inicio) => { for (const a of [0, 1]) daAla(a).filter((o) => !o.preso).forEach((o) => poe(o, lado(a) * (inicio ? 24 + o.num * 1.3 : 11 + o.num * 1.3), (o.num % 2 ? -1 : 1) * 1.1, lado(a) * -D)); };
  function comecar() {
    for (const tm of [0, 1]) { const g = l().filter((o) => o.tm === tm), e = g.find((o) => espioes?.[tm] === o.id) ?? g[sorte(g.length)]; e.esp = true; e.ala = 1 - tm; }
    for (const a of [0, 1]) { const g = mexer(daAla(a)); g.forEach((o, i) => { o.num = i + 1; o.tar = mexer(TAREFAS.map((_, k) => k)).slice(0, TAREFAS_CADA); }); }
    J = { ...J, j: [...outros.keys()] }; naAla(true); fase('escolha', PREPARO); anotar('inicio', { j: l().map((o) => [o.id, o.tm, o.ala, o.num]) }); return true;
  }
  // ---------- o que cada um pode fazer
  const livre = (o) => jogo() && vivo(o) && o.st === 'livre', larga = (o) => { if (o.lv) { const c = o.lv; o.lv = null; c.leva = null; c.x = ar(o.x); c.z = ar(o.z); } }, parar = (o) => { if (['cava', 'tarefa'].includes(o.st)) { o.st = 'livre'; o.oq = ''; o.t = 0; o.tn = -1; } };
  const comeca = (o, oq, dura, alvo = null) => { o.st = 'cava'; o.oq = oq; o.t = agora + dura; o.alvo = alvo; };
  const sabNa = (o) => { const s = T[o.ala].sab; if (!s) return null; return s.onde.some((p) => dist(o, p) < PERTO + (s.k === 'nucleo' ? 1.6 : 0)) ? s : null; };
  function acao(o, qual, k) { // a mesma conta serve para o botão do celular e para os bonecos
    const t = T[o.ala]; if (o.alma && jogo() && o.st === 'livre' && qual !== 'tarefa') return; if (!(jogo() && !o.preso && o.st === 'livre')) return;
    if (qual === 'tarefa') { const q = TAREFAS[k]; if (!q || !o.tar.includes(k) || o.feito.includes(k) || o.lv || dist(o, em(o.ala, q)) > PERTO || agora < t.trava) return; o.st = 'tarefa'; o.tn = k; o.tIni = agora; o.r = rumoEm(o.ala, q.rumo); return; }
    if (qual === 'neutra') { if (!neutra || o.lv || dist(o, NEUTRAS[neutra.k]) > PERTO || t.sab?.k === 'nucleo' || o.esp) return; o.r = NEUTRAS[neutra.k].rumo; return comeca(o, 'neutra', DURA.neutra); }
    if (qual === 'leitura') { if (o.lv || Math.hypot(o.x, o.z) > MESA + 1.7 || agora < t.leitura || t.sab?.k === 'nucleo' || t.provas >= PROVAS || o.esp) return; o.r = Math.atan2(-o.x, -o.z); return comeca(o, 'leitura', DURA.leitura); }
    if (qual === 'prova') { const p = provas.find((q) => q.a === o.ala && dist(o, q) < PERTO + (q.k === 'nucleo' ? 1.6 : 0)); if (!p || o.lv || o.esp) return; return comeca(o, 'prova', DURA.prova, p.i); }
    if (qual === 'corpo') { const c = corpos.find((q) => q.ala === o.ala && !q.leva && dist(o, q) < PERTO); if (!c || o.lv) return; o.lv = c; c.leva = o.id; return; }
    if (qual === 'largar') return larga(o);
    if (qual === 'exame') { if (!o.lv || dist(o, em(o.ala, LUGAR.exame)) > PERTO + .5) return; return comeca(o, 'exame', DURA.exame); }
    if (qual === 'conserto') { if (o.lv || !sabNa(o)) return; return comeca(o, 'conserto', DURA.conserto, t.sab.i); }
    if (qual === 'avisar') { const c = corpos.find((q) => q.ala === o.ala && dist(o, q.leva ? outros.get(q.leva) ?? q : q) < PERTO + .6); if (!c || reunioes >= MAX_REUNIOES) return; return reunir(o, c); }
    if (qual === 'botao') { if (o.lv || Math.hypot(o.x, o.z) > MESA + 1.7 || !T[o.ala].botao || reunioes >= MAX_REUNIOES || agora < T[o.ala].botaoEm) return; T[o.ala].botao = 0; return reunir(o, null); }
    if (!o.esp) return;
    if (qual === 'matar') { const v = outros.get(String(k)) ?? alvoDe(o); if (!v || agora < o.pode.matar || o.lv || v.tm === o.tm || !vivo(v) || dist(o, v) > ALCANCE + .3 || !vista(o, v, fech(o))) return; return matar(o, v); }
    if (qual === 'sabotar') return sabotar(o, String(k));
    if (qual === 'duto') { const i = DUTOS.findIndex((d) => dist(o, em(o.ala, d)) < PERTO); if (i < 0 || o.lv) return; o.st = 'duto'; o.t = agora + DURA.duto; o.du = i; const p = em(o.ala, DUTOS[i]); o.x = p.x; o.z = p.z; efeito(o, 'duto', o.ala); presenciou(o, 4); return; }
    if (qual === 'disfarce') { if (agora < o.pode.disfarce) return; const g = daAla(o.ala).filter((q) => q !== o && vivo(q)); if (!g.length) return; const v = g.sort((a, b) => dist(o, a) - dist(o, b))[0]; o.dis = { n: v.num, ate: agora + DURA.disfarce }; o.pode.disfarce = agora + ESPERA.disfarce; anotar('disfarce', { j: o.id }); return; }
    if (qual === 'apagar') { if (o.apagou || !t.provas || dist(o, em(o.ala, LUGAR.aparelho)) > PERTO) return; return comeca(o, 'apagar', DURA.apagar); }
  }
  const alvoDe = (o) => l().filter((v) => v.tm !== o.tm && !v.esp && vivo(v) && v.st !== 'duto' && dist(o, v) < ALCANCE).sort((a, b) => dist(o, a) - dist(o, b))[0] ?? null;
  function sairDuto(o, i) { if (o.st !== 'duto') return; const d = DUTOS[i] ?? DUTOS[o.du], p = em(o.ala, d); poe(o, p.x, p.z, o.r); efeito(o, 'duto', o.ala); provas.push({ i: ++nP, a: o.ala, k: 'pegada', x: ar(p.x), z: ar(p.z), ate: agora + DURA.pegada }); presenciou(o, 4); }
  function matar(o, v) { larga(v); v.alma = true; v.st = 'livre'; v.oq = ''; o.pode.matar = agora + ESPERA.matar; o.calma = o.pode.matar + frac() * 30; o.fez.elim++; corpos.push({ id: v.id, n: v.num, ala: v.ala, x: ar(v.x), z: ar(v.z), r: ar(v.r), t: agora, leva: null }); pontua(o.tm, PONTOS.morte, 'morte'); anotar('eliminacao', { j: o.id, vitima: v.id }); efeito(v, 'morte', v.ala); presenciou(o, 8); J = { ...J, d: [...J.d, v.id] }; conferirAla(); }
  // quem estava vendo passa a desconfiar do número que apareceu na tela, mesmo que seja disfarce
  function presenciou(o, peso) { const n = o.dis && agora < o.dis.ate ? o.dis.n : o.num; for (const q of daAla(o.ala)) if (q !== o && bon(q) && vivo(q) && dist(q, o) < alcanceDe(q) && Math.abs(giro(Math.atan2(o.x - q.x, o.z - q.z) - q.r)) < 1.9 && vista(q, o, fech(q))) { q.sus[n] = (q.sus[n] ?? 0) + peso; q.certeza = agora; } }
  function conferirAla() { for (const a of [0, 1]) if (jogo() && tripulantes(a).filter(vivo).length <= 1) { pontua(1 - a, PONTOS.ala, 'ala'); acabar('ala', a); return; } }
  function sabotar(o, k) {
    const s = Object.hasOwn(SABOTAGENS, k) ? SABOTAGENS[k] : null, t = T[o.ala]; if (!s || t.sab || agora < o.pode.sabotar) return; let onde; if (k === 'luz') onde = [em(o.ala, LUGAR.luz)]; else if (k === 'nucleo') onde = [{ x: 0, z: 0 }]; else { const g = SALAS.map((q) => ({ q, n: daAla(o.ala).filter((p) => p !== o && vivo(p) && salaDe(p.x, p.z) === q).length, d: dist(o, em(o.ala, { u: q.pu, z: q.pz })) })).sort((a, b) => b.n - a.n || a.d - b.d)[0].q; t.portas = g.k; onde = VAOS.filter((v) => v.ala === o.ala && !v.portao && (v.sala === g.k || v.sala2 === g.k)).map((v) => ({ x: v.x, z: v.z })); }
    t.sab = { i: ++nP, k, onde, ate: agora + s.dura, de: o.id }; o.pode.sabotar = agora + ESPERA.sabotar; const p = onde[0]; provas.push({ i: ++nP, a: o.ala, k: k === 'nucleo' ? 'nucleo' : 'digital', x: ar(p.x), z: ar(p.z), ate: 1e9 }); avisa('sabotou', k, o.ala); anotar('sabotagem', { j: o.id, alvo: k }); o.fez.sab++;
  }
  function pronta(o) { // terminou a barra
    const t = T[o.ala], q = o.oq; o.st = 'livre'; o.oq = '';
    if (q === 'neutra' && neutra) { neutra = null; neutraEm = agora + 30; pontua(o.tm, PONTOS.neutra, 'neutra'); o.fez.neu++; avisa('neutra', LETRA[o.tm]); for (const p of l()) if (p.oq === 'neutra') parar(p); if (ouro) acabar('ouro', 1 - o.tm); }
    if (q === 'leitura' && t.provas < PROVAS) { t.leitura = agora + ESPERA.leitura; ganhaProva(o, 'leitura'); }
    if (q === 'prova') { const i = provas.findIndex((p) => p.i === o.alvo); if (i >= 0) { const [p] = provas.splice(i, 1); ganhaProva(o, p.k === 'pegada' ? 'pegada' : 'digital'); } }
    if (q === 'exame' && o.lv) { corpos.splice(corpos.indexOf(o.lv), 1); o.lv = null; ganhaProva(o, 'exame'); }
    if (q === 'conserto' && t.sab?.i === o.alvo) { consertou(t); avisa('consertou', '', o.ala); }
    if (q === 'apagar' && t.provas) { t.provas--; o.apagou = true; avisa('apagou', '', o.ala); anotar('apagou', { j: o.id }); }
  }
  const consertou = (t) => { t.sab = null; t.portas = null; };
  function ganhaProva(o, k) { const t = T[o.ala]; o.fez.prova++; if (t.provas >= PROVAS) return; t.provas++; avisa('prova', `${k},${t.provas}`, o.ala); anotar('prova', { j: o.id, k }); }
  function feita(o, k) { if (o.st !== 'tarefa' || o.tn !== k || agora - o.tIni < 2.2) return; o.st = 'livre'; o.tn = -1; o.nTar = (o.nTar ?? 0) + 1; o.faz = null; if (!o.feito.includes(k)) o.feito.push(k); for (const q of daAla(o.ala)) if (bon(q) && q !== o && vivo(q) && !o.alma && dist(q, o) < 9 && vista(q, o, fech(q))) { const n = o.dis && agora < o.dis.ate ? o.dis.n : o.num; q.sus[n] = (q.sus[n] ?? 0) + (o.esp ? .55 : -.9); } if (o.esp || agora < T[o.ala].trava) { if (!o.esp) o.feito.pop(); return; } pontua(o.tm, o.alma ? PONTOS.alma : PONTOS.tarefa, 'tarefa'); o.fez.tar++; anotar('tarefa', { j: o.id, k }); if (porcento(o.tm) >= 1) acabar('tarefas', 1 - o.tm); }
  // ---------- reunião: as duas alas param juntas, cada uma vota só sobre a própria
  function reunir(o, c) {
    reunioes++; sobra = Math.max(5, fim - agora); motivo = { ala: o.ala, n: o.num, k: c ? 'corpo' : 'botao', v: c?.n ?? 0 }; anotar('reuniao', { j: o.id, motivo: motivo.k }); for (const t of T) { consertou(t); t.chat = []; } corpos.length = 0; for (let i = provas.length - 1; i >= 0; i--) if (provas[i].k === 'pegada') provas.splice(i, 1); neutra = null; neutraEm = agora + 12;
    for (const p of l()) { p.lv = null; p.voto = null; p.dis = null; p.falou2 = 0; if (p.preso || p.st === 'fora') continue; p.oq = ''; const g = (p.num - 3) * .62, a = lado(p.ala) * D + g * -lado(p.ala); poe(p, Math.sin(a) * 3.35, Math.cos(a) * 3.35, giro(a + Math.PI)); } fase('reuniao', T.some((t) => t.provas >= PROVAS) ? REUNIAO : CONVERSA);
  }
  function votar(o, n) { if (J.f !== 'reuniao' || !vivo(o) || o.voto !== null || T[o.ala].provas < PROVAS) return; if (n !== 0 && !daAla(o.ala).some((q) => q.num === n && vivo(q))) return; o.voto = n; if (T.every((t) => t.provas < PROVAS || daAla(t.k).filter(vivo).every((q) => q.voto !== null))) fim = Math.min(fim, agora + 2); }
  function contar() {
    resultado = T.map((t) => { if (t.provas < PROVAS) return { k: 'sem' }; const v = daAla(t.k).filter(vivo), m = {}; for (const o of v) if (o.voto) m[o.voto] = (m[o.voto] ?? 0) + 1; const [n, q] = Object.entries(m).sort((a, b) => b[1] - a[1])[0] ?? [0, 0]; if (q * 2 <= v.length) return { k: 'nada', m }; const p = v.find((o) => o.num === Number(n)); p.preso = true; p.st = 'livre'; J = { ...J, y: [...J.y, p.id], d: [...J.d, p.id] }; t.provas = 0; const i = l().filter((o) => o.preso && o.ala === t.k).length - 1, c = em(t.k, LUGAR.cela[Math.min(1, i)]); poe(p, c.x, c.z, 0); p.st = 'preso'; for (const o of v) if (o.voto === p.num && !o.esp && p.esp) o.fez.certo++; if (p.esp) { pontua(t.k, PONTOS.espiao, 'espiao'); t.prendeu ||= ar(relogio()); } else { pontua(t.k, PONTOS.inocente, 'inocente'); t.errados += v.filter((o) => o.voto === p.num && !o.esp).length; t.punir = true; } anotar('prisao', { j: p.id, era_espiao: p.esp }); return { k: 'preso', n: p.num, e: p.esp ? 1 : 0, m }; }); fase('resultado', RESULTADO);
  }
  const relogio = () => tempo - (jogo() ? fim - agora : sobra); // segundos de ação já jogados
  function voltarAcao() { naAla(false); fase('jogo', sobra); for (const t of T) { if (t.punir) { t.trava = agora + DURA.trava; t.punir = false; } t.botaoEm = agora + ESPERA.botao; } for (const o of l()) if (o.esp) { o.pode.matar = Math.max(o.pode.matar, agora + 20); o.pode.sabotar = Math.max(o.pode.sabotar, agora + 10); } for (const o of bts()) { for (const n in o.sus) o.sus[n] *= .8; o.meta = null; } motivo = null; conferirAla(); }
  function acabar(q, perdeu = -1) {
    let w = q === 'tarefas' || q === 'ouro' ? 1 - perdeu : T[0].pts === T[1].pts ? -1 : T[0].pts > T[1].pts ? 0 : 1, por = '';
    if (w < 0) { const [a, b] = T, c = [porcento(0), porcento(1)]; if ((a.prendeu || 1e9) !== (b.prendeu || 1e9)) { w = (a.prendeu || 1e9) < (b.prendeu || 1e9) ? 0 : 1; por = 'prisao'; } else if (Math.abs(c[0] - c[1]) > 1e-6) { w = c[0] > c[1] ? 0 : 1; por = 'tarefas'; } else if (a.errados !== b.errados) { w = a.errados < b.errados ? 0 : 1; por = 'votos'; } }
    if (w < 0 && !ouro) { ouro = true; for (const p of l()) { parar(p); larga(p); } neutra = { k: sorte(2) }; fase('final', OURO); avisa('ouro'); return; } if (w < 0) { w = sorte(2); por = 'sorteio'; }
    for (const o of l()) { parar(o); o.lv = null; } J = { ...J, q, w: LETRA[w], por }; anotar('fim', { w, q }); fase('fim', FIM);
  }
  // ---------- pedidos
  function pedir(o, t, a) {
    if (t === 'voto') return votar(o, a | 0); if (t === 'suspeito' || t === 'confio') { if (J.f === 'reuniao' && vivo(o) && a >= 1 && a <= 5) dizer(o, t, a | 0); return; } if (t === 'parar') return parar(o); if (t === 'feita') return feita(o, a | 0); if (t === 'sai') return sairDuto(o, a | 0);
    if (t === 'recado') { if (agora < o.pode.recado || !jogo() || o.st === 'fora') return; const f = o.esp ? DO_ESPIAO : RECADOS; if (!f[a]) return; o.pode.recado = agora + ESPERA.recado; for (const p of l()) if (p.tm === o.tm && p !== o && (o.esp || p.esp)) p.rec = [++nEv, o.esp ? 1 : 0, a | 0]; return; } acao(o, t, a);
  }
  function dizer(o, t, n) { if ((o.falou2 ?? 0) >= 4) return; o.falou2 = (o.falou2 ?? 0) + 1; const c = T[o.ala].chat; c.push([++nEv, o.num, t === 'suspeito' ? 1 : 0, n]); if (c.length > 12) c.shift(); for (const q of daAla(o.ala)) if (bon(q) && q !== o) q.sus[n] = (q.sus[n] ?? 0) + (t === 'suspeito' ? 1.1 : -.8) * (q.sus[o.num] > 3 ? .1 : 1); }
  const velDe = (o) => (o.lv ? LEVANDO : CORRER), alcanceDe = (o) => (T[o.ala].sab?.k === 'luz' && !o.esp && !o.alma ? ESCURO : VER);
  function posicao(o, p) {
    const x = num(p[0], -LX, LX, o.x), z = num(p[1], -LZ, LZ, o.z), r = num(p[2], -7, 7, o.r); if (!jogo() || o.st !== 'livre' || o.preso) return; o.r = r; const d = Math.hypot(x - o.x, z - o.z); if (d < .002) return; let ok = d <= o.folga; const f = fech(o); for (let i = 1, n = Math.ceil(d / .25); ok && i <= n; i++) if (solidoEm(o.x + (x - o.x) * i / n, o.z + (z - o.z) * i / n, RAIO - .25, f) && !solidoEm(o.x, o.z, RAIO - .25, f)) ok = false;
    if (ok) { o.folga -= d; o.x = x; o.z = z; } else { o.negados++; if (agora - (o.volto ?? -9) > .4) { o.volto = agora; o.volta = [ar(o.x), ar(o.z)]; } }
  }

  // ---------- bonecos
  const vendo = (o, q) => dist(o, q) < alcanceDe(o) && vista(o, q, fech(o));
  function metaTripulante(o) {
    const t = T[o.ala], g = daAla(o.ala).filter((q) => bon(q) && !q.esp && vivo(q)), ordem = (p) => g.filter((q) => dist(q, p) < dist(o, p) - .01).length, ja = (k) => g.filter((q) => q !== o && q.meta?.k === k).length;
    if (o.lv) return { k: 'exame', p: em(o.ala, LUGAR.exame), r: 1.7 };
    const c = corpos.find((q) => q.ala === o.ala && !q.leva && (o.sabe === q.id || vendo(o, q))); if (c) { o.sabe = c.id; const leva = (o.levaDe?.[0] === c.id ? o.levaDe : (o.levaDe = [c.id, reunioes >= MAX_REUNIOES || (t.provas < PROVAS && frac() < .6)]))[1]; return { k: leva ? 'corpo' : 'avisar', p: c, r: 1.3 }; }
    if (t.sab && (t.sab.k !== 'nucleo' || frac() < .8)) { const p = [...t.sab.onde].sort((a, b) => dist(o, a) - dist(o, b))[0]; if (ordem(p) < 1 + (t.sab.k === 'luz') && agora > t.sab.ate - SABOTAGENS[t.sab.k].dura + 3) return { k: 'conserto', p: t.sab.k === 'nucleo' ? beira(o) : p, r: 1.4, sab: t.sab.i }; }
    if (t.provas >= PROVAS && t.botao && reunioes < MAX_REUNIOES && agora > t.botaoEm && !ja('botao') && Object.values(o.sus).some((v) => v > 1.5)) return { k: 'botao', p: beira(o), r: 1.3 };
    const pv = t.provas < PROVAS && provas.find((q) => q.a === o.ala && (q.k !== 'pegada' || vendo(o, q)) && ordem(q) < 1); if (pv && (o.ache?.[0] === pv.i ? o.ache : (o.ache = [pv.i, frac() < .75]))[1]) return { k: 'prova', p: pv.k === 'nucleo' ? beira(o) : pv, r: 1.4 };
    if (neutra && t.sab?.k !== 'nucleo') { const p = NEUTRAS[neutra.k]; if (ordem(p) < 1 || (ordem(p) < 2 && o.num % 2)) return { k: 'neutra', p, r: 1 }; }
    if (t.provas < PROVAS && agora > t.leitura && t.sab?.k !== 'nucleo' && relogio() > 25 && !ja('leitura') && ordem({ x: 0, z: 0 }) < 1) return { k: 'leitura', p: beira(o), r: 1.2 };
    return metaTarefa(o);
  }
  const beira = (o) => { const a = Math.atan2(o.x || lado(o.ala), o.z); return { x: Math.sin(a) * (MESA + .9), z: Math.cos(a) * (MESA + .9) }; };
  function metaTarefa(o) { const f = o.tar.filter((k) => !o.feito.includes(k)); if (!f.length || agora < T[o.ala].trava) { const s = SALAS[(o.num + Math.floor(agora / 14)) % 4]; return { k: 'passeio', p: em(o.ala, { u: s.pu, z: s.pz * 1.9 }), r: 1.5 }; } const k = f.includes(o.meta?.n) ? o.meta.n : f.sort((a, b) => dist(o, em(o.ala, TAREFAS[a])) - dist(o, em(o.ala, TAREFAS[b])))[f.length > 1 && frac() < .3 ? 1 : 0]; return { k: 'tarefa', n: k, p: em(o.ala, TAREFAS[k]), r: .45 }; }
  function metaEspiao(o) {
    const t = T[o.ala], g = daAla(o.ala).filter((q) => q !== o && vivo(q)), v = g.filter((q) => vendo(o, q)).sort((a, b) => dist(o, a) - dist(o, b)), so = v.length === 1 || (T[o.ala].sab?.k === 'luz' && v[0] && v.filter((q) => dist(q, v[0]) < ESCURO + 1).length === 1);
    if (o.foge) { if (agora > o.foge) o.foge = 0; else if (o.fugaP) return { k: 'fuga', p: o.fugaP, r: 1.1 }; }
    if (agora > Math.max(o.pode.matar, o.calma ?? 0) && v[0] && so && dist(o, v[0]) < 9) return { k: 'caca', p: v[0], r: 1.2, v: v[0].id };
    if (agora > Math.max(o.pode.matar - 4, o.calma ?? 0) && g.length && !v.length) { const a = [...g].sort((x, y) => g.filter((q) => dist(q, x) < 9).length - g.filter((q) => dist(q, y) < 9).length || dist(o, x) - dist(o, y))[0]; return { k: 'ronda', p: a, r: 3 }; }
    if (t.provas >= PROVAS && !o.apagou && !v.length) return { k: 'apagar', p: em(o.ala, LUGAR.aparelho), r: 1.2 };
    if (t.sab && frac() < .3) return { k: 'passeio', p: t.sab.onde[0], r: 3 };
    return metaTarefa(o);
  }
  function pensar(o, dt) {
    if (o.preso || o.st === 'fora') return; if (o.st === 'tarefa') { if (o.esp && agora - o.tIni > 3 && agora > o.pode.matar && !o.certo && frac() < dt * .6) return parar(o); if (agora > (o.pronto ?? 0)) feita(o, o.tn); return; }
    if (o.st === 'cava') return; if (o.st === 'duto') { if (agora > (o.saiEm ?? 0)) sairDuto(o, o.vai ?? 2); return; }
    if (o.alma) { if (!o.rota || !o.meta || agora > o.troca) { o.meta = metaTarefa(o); o.rota = caminho(o, o.meta.p, fech(o)); o.troca = agora + 3; } } else {
      for (const q of daAla(o.ala)) if (q !== o && vivo(q) && frac() < dt * 2 && vendo(o, q)) o.viu.set(q.dis && agora < q.dis.ate ? q.dis.n : q.num, { em: agora, x: q.x, z: q.z });
      if (agora > (o.troca ?? 0) || !o.meta) { const a = o.meta; o.meta = o.esp ? metaEspiao(o) : metaTripulante(o); if (!a || a.k !== o.meta.k || !o.rota || dist(a.p, o.meta.p) > .8) o.rota = caminho(o, o.meta.p, fech(o)); o.troca = agora + .7 + frac() * .6; }
      if (o.esp && jogo()) espiar(o, dt);
      const c = !o.esp && corpos.find((q) => q.ala === o.ala && q.id !== o.notou && !q.leva && vendo(o, q)); if (c) { o.notou = c.id; for (const [n, p] of o.viu) if (agora - p.em < 9 && Math.hypot(p.x - c.x, p.z - c.z) < 7) o.sus[n] = (o.sus[n] ?? 0) + 1.6; for (const q of daAla(o.ala)) if (q !== o && vivo(q) && dist(q, c) < 6) o.sus[q.num] = (o.sus[q.num] ?? 0) + 1; }
    }
    const m = o.meta; if (!m || o.st !== 'livre') return; if (m.k === 'caca') { const v = outros.get(m.v); if (!v || !vivo(v)) { o.meta = null; return; } m.p = v; if (dist(o, v) < 4) o.rota = [{ x: v.x, z: v.z }]; }
    if (dist(o, m.p) < m.r + (m.k === 'tarefa' ? .15 : 0)) { chegou(o, m); if (o.st !== 'livre' || m.k === 'tarefa') return; }
    while (o.rota?.length && dist(o.rota[0], o) < .4) o.rota.shift(); if (!o.rota?.length) { if (dist(o, m.p) > m.r && agora > (o.tenta ?? 0)) { o.tenta = agora + .8; o.rota = caminho(o, m.p, fech(o)); if (!o.rota) o.meta = null; } return; }
    const a = Math.atan2(o.rota[0].x - o.x, o.rota[0].z - o.z), v = velDe(o) * dt * (m.k === 'passeio' ? .6 : .92), x = o.x, z = o.z; andar(o, Math.sin(a) * v, Math.cos(a) * v, fech(o)); if (Math.hypot(o.x - x, o.z - z) < v * .3) { o.trava = (o.trava ?? 0) + dt; if (o.trava > .5) { o.trava = 0; o.rota = caminho(o, m.p, fech(o)); if (!o.rota) o.meta = null; } } else o.trava = 0; o.r = giro(o.r + giro(a - o.r) * Math.min(1, dt * 9));
  }
  function chegou(o, m) {
    if (m.k === 'tarefa') { acao(o, 'tarefa', m.n); if (o.st === 'tarefa') o.pronto = agora + 7 + frac() * 5; else o.meta = null; } else if (m.k === 'caca') acao(o, 'matar', m.v), depois(o); else if (['passeio', 'ronda', 'fuga'].includes(m.k)) { if (m.k === 'fuga') { acao(o, 'duto'); if (o.st === 'duto') { o.saiEm = agora + 1.5 + frac() * 2; o.vai = frac() < .6 ? 2 : sorte(3); } o.foge = 0; } o.troca = Math.min(o.troca, agora + .4); } else { acao(o, m.k); if (['corpo', 'conserto', 'avisar'].includes(m.k)) o.troca = 0; }
  }
  function depois(o) { if (agora > o.pode.matar - 1) return; const d = DUTOS.map((q) => em(o.ala, q)).sort((a, b) => dist(o, a) - dist(o, b))[0]; o.foge = agora + 7; o.fugaP = dist(o, d) < 9 && frac() < .55 ? d : em(o.ala, { u: 21.5 + (frac() - .5) * 18, z: 0 }); o.meta = null; }
  function espiar(o, dt) { const t = T[o.ala]; if (!t.sab && agora > o.pode.sabotar && frac() < dt * .035) sabotar(o, ['luz', 'porta', 'nucleo', 'luz'][sorte(4)]); if (o.meta?.k === 'caca' && agora > o.pode.disfarce && dist(o, o.meta.p) < 6 && frac() < dt * .8) acao(o, 'disfarce'); }
  function votoBoneco(o) { // vota em quem mais desconfia; o espião joga a culpa em alguém
    const g = daAla(o.ala).filter((q) => q !== o && vivo(q)); if (o.esp) { const s = {}; for (const q of T[o.ala].chat) if (q[2] && q[3] !== o.num) s[q[3]] = (s[q[3]] ?? 0) + 1; const n = Object.entries(s).sort((a, b) => b[1] - a[1])[0]; return n ? Number(n[0]) : g[sorte(g.length)]?.num ?? 0; } const m = g.map((q) => [q.num, (o.sus[q.num] ?? 0) + frac() * .5]).sort((a, b) => b[1] - a[1])[0]; return m && m[1] > 1.3 ? m[0] : 0;
  }
  function reuniaoBonecos() {
    for (const o of bts()) { if (!vivo(o)) continue; o.fala1 ??= 0; if (o.reu !== reunioes) { o.reu = reunioes; o.fala1 = agora + 3 + frac() * 9; o.voto1 = agora + 15 + frac() * 12; } if (o.fala1 && agora > o.fala1) { o.fala1 = 0; const n = votoBoneco(o); if (n && (o.esp ? frac() < .6 : (o.sus[n] ?? 0) > 1.3)) dizer(o, 'suspeito', n); } if (agora > o.voto1 && o.voto === null) votar(o, votoBoneco(o)); }
  }
  // ---------- relógio
  function passo(dt) {
    if (encerrado) return; agora += dt; const g = l();
    for (const o of g) { o.folga = Math.min(2.4, o.folga + velDe(o) * 1.25 * dt); if (o.dis && agora >= o.dis.ate) o.dis = null; if (!o.bot && !o.auto && !o.ligado && agora - (o.caiu ?? agora) > SUMIU) { o.auto = true; parar(o); } }
    if (jogo()) {
      for (const o of g) { if (o.st === 'cava' && agora >= o.t) pronta(o); else if (o.st === 'duto' && agora >= o.t) sairDuto(o, o.du); if (!jogo()) return; }
      for (const o of bts()) { pensar(o, dt); if (!jogo()) return; }
      for (const t of T) if (t.sab && agora >= t.sab.ate) { consertou(t); pontua(1 - t.k, PONTOS.sabotagem, 'sabotagem'); avisa('estourou', '', t.k); } for (let i = provas.length - 1; i >= 0; i--) if (agora >= provas[i].ate) provas.splice(i, 1);
      if (!neutra && !ouro && agora > neutraEm) { neutra = { k: sorte(2) }; avisa('abriu'); }
      const h = g.filter((o) => !o.bot); if (h.length && h.every((o) => o.largou)) return acabar('todos'); if (agora >= fim) return acabar('tempo');
    } else if (J.f === 'reuniao') { reuniaoBonecos(); if (agora >= fim) contar(); } else if (agora >= fim) { if (J.f === 'escolha') { for (const o of g) if (o.esp) { o.pode.matar = agora + ESPERA.matar1; o.calma = o.pode.matar + frac() * 25; o.pode.sabotar = agora + ESPERA.sabotar1; } for (const t of T) { t.botaoEm = agora + ESPERA.botao; t.leitura = agora + 15; } neutraEm = agora + 20; fase('jogo', tempo); } else if (J.f === 'resultado') voltarAcao(); else if (J.f === 'fim') encerrado = true; }
    for (const o of g) { o.pos.x = o.x; o.pos.z = o.z; }
  }
  // ---------- o que cada aparelho recebe: só o que aquela pessoa pode saber
  const chave = (o) => nomeN(o), tela = (o) => (o.dis && agora < o.dis.ate ? o.dis.n : o.num);
  function enxerga(o, q) {
    if (J.f === 'escolha' || J.f === 'espera') return false; if (J.f === 'fim') return q.st !== 'fora'; if (q.st === 'fora' || q.st === 'duto') return false; if (J.f === 'reuniao' || J.f === 'resultado') return q.preso || !q.alma || o.alma; if (q.alma && !o.alma) return false; const m = o.viuEm ??= new Map(), d = dist(o, q); if (d < 2.5 || (d < alcanceDe(o) && vista(o, q, fech(o)))) { m.set(q.id, agora); return true; } return agora - (m.get(q.id) ?? -9) < .35;
  }
  function publico(o) {
    const a = o.ala, t = T[a], s = Math.max(0, fim - agora), g = { f: J.f, s: ar(s), q: J.q, w: J.w, po: J.por ?? '', o: ouro ? 1 : 0, pt: [T[0].pts, T[1].pts], pc: [porcento(0), porcento(1)].map((v) => Math.floor(v * 100)), pv: t.provas, bo: t.botao, nr: reunioes, nt: neutra ? neutra.k : -1, e: eventos.filter((e) => e.a < 0 || e.a === a), tv: ar(Math.max(0, t.trava - agora)), le: ar(Math.max(0, t.leitura - agora)), sb: t.sab ? [t.sab.k, t.portas ?? '', ar(t.sab.ate - agora)] : null, pr: provas.filter((p) => p.a === a && (p.k !== 'pegada' || dist(o, p) < VER)).map((p) => [p.i, p.k, p.x, p.z]), co: corpos.filter((c) => c.ala === a && (o.esp || o.alma || c.leva === o.id || (c.leva ? enxerga(o, outros.get(c.leva)) : dist(o, c) < alcanceDe(o) && vista(o, c, fech(o))))).map((c) => [c.n, c.x, c.z, c.r, c.leva ? chave(outros.get(c.leva)) : '']) };
    if (J.f === 'escolha' || J.f === 'fim') g.tm = l().filter((q) => J.f === 'fim' || q.tm === o.tm).map((q) => ({ n: q.nome, an: q.animal, c: q.cor, tm: q.tm, es: q.esp ? 1 : 0, nu: J.f === 'fim' || q.esp || q === o ? nomeN(q) : '', eu: q === o ? 1 : 0 }));
    if (J.f === 'reuniao') { g.mo = [LETRA[motivo.ala], motivo.n, motivo.k, motivo.ala === a ? motivo.v : 0]; g.ch = t.chat; g.vt = daAla(a).filter((q) => q.voto !== null).map((q) => q.num); g.vi = daAla(a).filter(vivo).map((q) => q.num).sort(); }
    if (J.f === 'resultado') g.re = resultado.map((r, i) => (i === a ? r : { k: r.k, n: r.n, e: r.e })); if (J.f === 'fim') g.r = resumo(); return g;
  }
  function resumo() { return l().map((o) => ({ id: o.id, ch: chave(o), nome: o.nome, animal: o.animal, cor: o.cor, eq: o.tm, esp: o.esp ? 1 : 0, nu: nomeN(o), bot: o.bot, saiu: !o.largou, fim: o.preso ? 'preso' : o.alma ? 'morto' : 'vivo', r: J.w === LETRA[o.tm] ? 'ganhou' : 'perdeu', ...o.fez, moedas: o.largou ? 0 : J.w === LETRA[o.tm] ? PAGA.ganhou : PAGA.perdeu })); }
  function pacote(id) {
    const o = outros.get(id); if (!o) return null; const e = o.env ??= { l: new Map(), g: '', eu: '', fx: nFx }, r = {}, ls = [];
    for (const q of outros.values()) { if (q === o) continue; const k = chave(q); let a = e.l.get(k); const x = {}; if (!a) { if (!enxerga(o, q)) continue; e.l.set(k, a = {}); } const oc = enxerga(o, q) ? 0 : 1, v = oc ? { oc } : { oc, p: [ar(q.x), ar(q.z), ar(q.r)], st: q.st === 'cava' || q.st === 'tarefa' ? (q.oq === 'exame' ? 'exame' : 'faz') : q.st, lv: q.lv ? 1 : 0, al: q.alma ? 1 : 0, nu: tela(q), no: q.tm === o.tm && (q.esp || o.esp) ? 1 : 0, off: q.ligado ? 0 : 1, n: k, an: 'Uniforme', c: 'branco', eq: q.ala }; if (q.fala && !oc) v.m = [q.fala.i, q.fala.k]; for (const i in v) { const s = JSON.stringify(v[i]); if (a[i] !== s) { a[i] = s; x[i] = v[i]; } } if (Object.keys(x).length) ls.push([k, x]); }
    if (ls.length) r.l = ls; const p = publico(o), s = JSON.stringify({ ...p, s: 0, tv: p.tv > 0, le: p.le > 0, sb: p.sb && [p.sb[0], p.sb[1]] }); if (e.g !== s || agora - (e.em ?? -9) > 4) { e.g = s; e.em = agora; r.g = p; } const n = fx.filter((q) => q[0] > e.fx && Math.hypot(q[1] - o.x, q[2] - o.z) < VER && (o.alma || vista(o, { x: q[1], z: q[2] }, fech(o)))); if (nFx > e.fx) e.fx = nFx; if (n.length) r.x = n;
    const m = { st: o.st, oq: o.oq, t: ['cava', 'duto'].includes(o.st) ? ar(Math.max(0, o.t - agora)) : 0, eq: o.ala, tm: o.tm, es: o.esp ? 1 : 0, nu: o.num, al: o.alma ? 1 : 0, ps: o.preso ? 1 : 0, lv: o.lv ? 1 : 0, ta: o.tar, fe: o.feito, vo: o.voto, rc: o.rec ?? null, ap: o.apagou ? 1 : 0, di: o.dis ? o.dis.n : 0, pd: [o.pode.matar, o.pode.sabotar, o.pode.disfarce].map((v) => ar(Math.max(0, v - agora))) }, z = JSON.stringify({ ...m, t: o.t, pd: o.pode }); if (e.eu !== z) { e.eu = z; r.eu = m; } if (o.volta) { r.lu = o.volta; o.volta = null; } return Object.keys(r).length ? r : null;
  }
  return {
    get J() { return J; }, get encerrado() { return encerrado; }, get agora() { return agora; }, get resta() { return fim - agora; }, get neutra() { return neutra; }, get reunioes() { return reunioes; }, get resultado() { return resultado; }, outros, T, corpos, provas, registro, porcento, relogio, passo, pacote, comecar, resumo, pedir, acabar, regras() {}, livre() {},
    pessoa(id, q) { pessoa(id, q); }, boneco(n, q) { bots.push(pessoa(`b${n}`, { ...q, bot: true })); },
    receber(id, d) { const o = outros.get(id); if (!o || o.bot || o.largou || !d || typeof d !== 'object') return; if (Array.isArray(d.p)) posicao(o, d.p); if (Array.isArray(d.q)) for (const q of d.q.slice(-4)) { const n = num(q?.n, 0, 1e9, 0); if (n <= (o.pn ?? 0)) continue; o.pn = n; if (q.t === 'fala') { if (Number.isInteger(q.a) && FRASES[q.a] && jogo() && vivo(o) && agora - (o.falou ?? -9) > .8) { o.falou = agora; o.fala = { i: (o.fala?.i ?? 0) + 1, k: q.a, pr: 1 }; } } else pedir(o, String(q.t), q.a); } },
    ligar(id, v) { const o = outros.get(id); if (!o) return; o.ligado = v; if (v) { o.auto = !!o.largou; o.env = null; o.rota = o.meta = null; parar(o); o.pn = 0; o.volta = [ar(o.x), ar(o.z)]; } else { o.caiu = agora; parar(o); larga(o); } },
    abandonar(id) { const o = outros.get(id); if (!o || o.largou || J.f === 'fim') return; parar(o); larga(o); o.largou = o.auto = true; if (!J.d.includes(id)) J = { ...J, d: [...J.d, id] }; }, // um boneco assume o lugar, para o time não ficar com um a menos
    guardar() { return { J, fim: fim - agora, agora, sobra, nEv, nFx, nP, reunioes, neutra, neutraEm, motivo, resultado, ouro, T, provas, corpos, eventos, gente: l().map(({ env, pos, rota, meta, viu, viuEm, lv, ...o }) => ({ ...o, lv: lv?.id ?? null })) }; },
    voltar(g) {
      agora = g.agora; J = g.J; fim = agora + Math.max(3, g.fim); ({ sobra, nEv, nFx, nP, reunioes, neutra, neutraEm, motivo, resultado, ouro } = g); T.forEach((t, k) => Object.assign(t, g.T[k])); provas.push(...g.provas); corpos.push(...g.corpos); eventos.push(...g.eventos);
      for (const q of g.gente) { const o = { ...q, pos: { x: q.x, z: q.z }, viu: new Map(), rota: null, meta: null, folga: 1, ligado: q.bot, caiu: agora, pn: 0, lv: corpos.find((c) => c.id === q.lv) ?? null }; outros.set(o.id, o); if (o.bot) bots.push(o); }
    },
  };
}
