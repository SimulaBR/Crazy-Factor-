// Mapas em dados: para mudar uma sala, mexa só aqui. Cada mapa tem salas, passagens, escadas e grades; o resto do jogo usa o que estiver ligado.
// Medidas em unidades do personagem (1,9 de altura).
// Andares: 2 = topo, 0 = de cima (refeitório), 1 = de baixo, 3 = porão. 4 = a rede de dutos por dentro, montada longe.
export const PASSO = 4.6, ALTURA = 3.6, VAO = 1.5, ALTO_PORTA = 2.7, TOPO = 24, NO_DUTO = 4;
const YS = [0, -PASSO, PASSO, -2 * PASSO, TOPO];
export const FUNDO = -2 * PASSO; // piso mais baixo
export const yDo = (andar) => YS[andar] ?? 0;
export const andarDe = (y) => (y > 14 ? NO_DUTO : [2, 0, 1, 3][Math.max(0, Math.min(3, Math.round(1 - y / PASSO)))]);
export const ORDEM = [2, 0, 1, 3], NOME_ANDAR = [];
// mapa ligado agora. id 0 = nave clássica, 1 = nave grande, 2 = base lunar; x = até onde vai para os lados; andares de cima para baixo
export const MAPA = { id: 0, x: 19, andares: [2, 0, 1, 3] }, mapaDe = (a) => (a === 6 ? 1 : a === 8 ? 2 : 0); // 'a' da partida: 2 ou 4 andares da nave clássica, 6 = nave grande, 8 = base lunar
export const abertos = new Set([0, 1, 2, 3]); // na nave de 2 andares, só 0 e 1
export const acima = (a) => { const v = ORDEM[ORDEM.indexOf(a) - 1]; return abertos.has(v) ? v : null; };
export const abaixo = (a) => { const v = ORDEM[ORDEM.indexOf(a) + 1]; return abertos.has(v) ? v : null; };
export function abrirAndares(n) { usarMapa(mapaDe(n)); abertos.clear(); for (const a of MAPA.id || n > 2 ? MAPA.andares : [0, 1]) abertos.add(a); areas.clear(); malhas.clear(); }

const E = (id, nome, andar, x0, x1, z0, z1, cor, luz = 1, piso = '') => ({ id, nome, andar, x0, x1, z0, z1, cor, luz, piso, sala: !!nome });
export const ESPACOS = [], porId = {}, PASSAGENS = [], PORTAS = [], ESCADAS = [], GRADES = [], vizinhos = []; // sempre os do mapa ligado
const POCO = (l) => l.map((a) => ({ ...E(`el${a}`, '', a, 3.6, 7.6, 10.6, 14.6, '#12a3a8', .95), elev: true })); // elevador: mesmo lugar em todo mapa
const SALAS_1 = [
  // andar de cima
  E('ref', 'Refeitório', 0, -7, 7, -7, 7, '#12a3a8'),
  E('pon', 'Ponte', 0, -8, 8, -25.3, -15.3, '#2f6fd0', .92),
  E('med', 'Sala da medicina', 0, -18, -8, -12.3, -2.3, '#2f9e63', 1.12),
  E('lab', 'Laboratório', 0, 8, 18, -12.3, -2.3, '#8a4fd0'),
  E('seg', 'Segurança', 0, -18, -8, 2.3, 11.3, '#56646c', .72),
  E('oxi', 'Oxigênio', 0, 8, 18, 2.3, 11.3, '#3aa0dd', 1.05),
  E('cn', '', 0, -2, 2, -15, -7.3, '#12a3a8'),
  E('co', '', 0, -19, -7.3, -2, 2, '#12a3a8'),
  E('cl', '', 0, 7.3, 19, -2, 2, '#12a3a8'),
  E('cs', '', 0, -7.7, 7.7, 7.3, 10.3, '#12a3a8'),
  E('pri', 'Prisão', 0, -7, 3, 10.6, 16.6, '#c23b30', 1.05), // gravidade zero, só com um vidro para o corredor
  E('lm', '', 0, -7.7, -2.3, -12.3, -9.3, '#12a3a8'),
  E('ll', '', 0, 2.3, 7.7, -12.3, -9.3, '#12a3a8'),
  // andar de baixo
  E('maq', 'Sala de máquinas', 1, -8, 8, -7, 7, '#e0672a', .5, 'metal'),
  E('rea', 'Reator', 1, -18, -8, -13.3, -2.3, '#4fc04a', .68, 'metal'),
  E('dep', 'Depósito', 1, 8, 18, -13.3, -2.3, '#b98234', .85, 'metal'),
  E('ele', 'Elétrica', 1, -18, -8, 2.3, 11.3, '#e8b820', .7, 'metal'),
  E('lim', 'Quarto de limpeza', 1, 8, 18, 2.3, 11.3, '#35b7b0', .95),
  E('bo', '', 1, -19, -8.3, -2, 2, '#e0672a', .7, 'metal'),
  E('bl', '', 1, 8.3, 19, -2, 2, '#e0672a', .7, 'metal'),
  E('bn', '', 1, -7.7, 7.7, -13.3, -10.3, '#e0672a', .7, 'metal'),
  E('bm', '', 1, -2, 2, -10, -7.3, '#e0672a', .7, 'metal'),
  E('bs', '', 1, -7.7, 7.7, 7.3, 10.3, '#e0672a', .7, 'metal'),
  // topo
  E('obs', 'Observatório', 2, -8, 8, -14.3, -2.3, '#4a63d8', .8),
  E('dor', 'Dormitório', 2, -18, -8.3, -12.3, -2.3, '#7f6bd6', .78),
  E('est', 'Estufa', 2, 8.3, 18, -12.3, -2.3, '#4fae3c', 1.12),
  E('tre', 'Sala de treino', 2, -15, -1, 2.3, 11.3, '#e0543a'),
  E('tc', '', 2, -19, 19, -2, 2, '#4a63d8'),
  E('ts', '', 2, 3.2, 7.9, 2.3, 10.3, '#4a63d8'),
  E('tl', '', 2, -.7, 2.9, 6, 9.2, '#4a63d8'),
  // porão
  E('han', 'Hangar', 3, -8, 8, -17.3, -2.3, '#d8a02a', .85, 'metal'),
  E('tan', 'Tanques de água', 3, -18, -8.3, -12.3, -2.3, '#2f8fd0', .72, 'metal'),
  E('bat', 'Baterias', 3, 8.3, 18, -12.3, -2.3, '#8fc03a', .68, 'metal'),
  E('rec', 'Reciclagem', 3, -15, -1, 2.3, 11.3, '#3aa86a', .85, 'metal'),
  E('pc', '', 3, -19, 19, -2, 2, '#d8a02a', .65, 'metal'),
  E('ps', '', 3, 3.2, 7.9, 2.3, 10.3, '#d8a02a', .65, 'metal'),
  E('pl', '', 3, -.7, 2.9, 6, 9.2, '#d8a02a', .65, 'metal'),
  // poço do elevador, um trecho por andar
  ...POCO([2, 0, 1, 3]),
];

// passagem entre dois espaços vizinhos; c = centro do vão ao longo da parede
const ligar = (salas) => (a, b, c, porta = true) => {
  const A = salas[a], B = salas[b];
  // eixo 'z': atravessa andando em z; eixo 'x': atravessa andando em x
  const eixo = Math.abs(A.z1 - B.z0) < .4 || Math.abs(B.z1 - A.z0) < .4 ? 'z' : 'x';
  const w = eixo === 'z' ? (Math.abs(A.z1 - B.z0) < .4 ? (A.z1 + B.z0) / 2 : (B.z1 + A.z0) / 2) : (Math.abs(A.x1 - B.x0) < .4 ? (A.x1 + B.x0) / 2 : (B.x1 + A.x0) / 2);
  return { a, b, eixo, c, w, porta, andar: A.andar, x: eixo === 'z' ? c : w, z: eixo === 'z' ? w : c, n: 0, abertura: 1 };
};
const PASSA_1 = (P) => [
  P('ref', 'cn', 0), P('ref', 'co', 0), P('ref', 'cl', 0), P('ref', 'cs', 0), P('cn', 'pon', 0),
  P('co', 'med', -12.5), P('co', 'seg', -12.5), P('cl', 'lab', 12.5), P('cl', 'oxi', 12.5),
  P('med', 'lm', -10.8, false), P('lm', 'cn', -10.8, false), P('lab', 'll', -10.8, false), P('ll', 'cn', -10.8, false),
  P('seg', 'cs', 8.8, false), P('oxi', 'cs', 8.8, false),
  P('maq', 'bo', 0), P('maq', 'bl', 0), P('maq', 'bm', 0), P('maq', 'bs', 0), P('bm', 'bn', 0, false),
  P('bo', 'rea', -12.5), P('bl', 'dep', 12.5), P('bo', 'ele', -12.5), P('bl', 'lim', 12.5),
  P('rea', 'bn', -11.8, false), P('dep', 'bn', -11.8, false), P('ele', 'bs', 8.8, false), P('lim', 'bs', 8.8, false),
  P('tc', 'obs', 0), P('tc', 'dor', -13), P('tc', 'est', 13), P('tc', 'tre', -8), P('tc', 'ts', 5.55, false), P('obs', 'dor', -8, false), P('obs', 'est', -8, false), P('tre', 'tl', 7.6, false), P('tl', 'ts', 7.6, false),
  P('pc', 'han', 0), P('pc', 'tan', -13), P('pc', 'bat', 13), P('pc', 'rec', -8), P('pc', 'ps', 5.55, false), P('han', 'tan', -8, false), P('han', 'bat', -8, false), P('rec', 'pl', 7.6, false), P('pl', 'ps', 7.6, false),
];
// n par = aberta. Cada toque no painel soma 1, e vale sempre o maior número.
export const aberta = (p) => (p.elev ? elevador.parado && elevador.para === p.andar : !p.porta || (p.n + (p.inv ? 1 : 0)) % 2 === 0); // inv: começa fechada
// câmara de ar: as duas portas nunca ficam abertas juntas. A que acabou de abrir fecha a outra. Só quem manda na partida chama
export function comportas() { let mudou = false; for (const p of PORTAS) { if (!p.par) continue; const v = aberta(p); if (v && p.era === false && aberta(p.par)) { p.par.n++; p.par.era = false; mudou = true; } p.era = v; } return mudou; }
// Elevador: n conta as viagens; todos animam a mesma viagem a partir de n, de e para
export const CABINE = { x0: 3.6, x1: 7.6, z0: 10.6, z1: 14.6, x: 5.6, z: 12.6 };
export const elevador = { n: 0, de: 0, para: 0, t: 99, y: 0, parado: true };
const FECHA = .7, POR_ANDAR = 2.4;
export const naCabine = (x, z) => x > CABINE.x0 && x < CABINE.x1 && z > CABINE.z0 - .05 && z < CABINE.z1;
export function viajar(n, de, para, pronto = false) { Object.assign(elevador, { n, de, para, t: pronto ? 99 : 0, parado: pronto }); if (pronto) elevador.y = yDo(para); }
export function passoElevador(dt) { // devolve true enquanto a cabine se move
  const e = elevador; if (e.parado) return false;
  e.t += dt; const d = Math.abs(ORDEM.indexOf(e.de) - ORDEM.indexOf(e.para)) * POR_ANDAR, k = Math.max(0, Math.min(1, (e.t - FECHA) / Math.max(.01, d))), s = k * k * (3 - 2 * k);
  e.y = yDo(e.de) + (yDo(e.para) - yDo(e.de)) * s; if (k >= 1) { e.parado = true; e.y = yDo(e.para); }
  return true;
}
export const passa = (p) => !p.porta || p.abertura > .25;

// escadas de mão: um poço em cada ponta, que passa por todos os andares.
// x do degrau, xs de quem sobe, xf de chegada; furo no piso de cada andar que tem outro embaixo
const ESCADAS_1 = [
  { x: -18.75, xs: -18.15, xf: -16.4, z: 0, rumo: -Math.PI / 2, pisos: ['co', 'bo', 'tc', 'pc'], furo: { x0: -19, x1: -17.05, z0: -.95, z1: .95 } },
  { x: 18.75, xs: 18.15, xf: 16.4, z: 0, rumo: Math.PI / 2, pisos: ['cl', 'bl', 'tc', 'pc'], furo: { x0: 17.05, x1: 19, z0: -.95, z1: .95 } },
];
export const escadaPerto = (x, z, raio = 2.5) => ESCADAS.find((e) => Math.hypot(e.xs - x, e.z - z) < raio);

// Dutos: uma rede só, com uma grade em cada sala.
// Grade: posição na parede e n = direção para dentro da sala; p = onde ela fica na rede e o = lado de fora ali.
const G = (e, x, z, nx, nz, px, pz, ox, oz) => ({ e, x, z, nx, nz, p: [px, pz], o: [ox, oz], rumo: Math.atan2(-nx, -nz) });
const GRADES_1 = [
  G('pon', -4.6, -15.3, 0, -1, -3.6, -15.5, 0, -1), G('ref', -4.6, -7, 0, 1, -3.6, -6.4, 0, 1),
  G('med', -8, -7.4, -1, 0, -9.6, -7.2, -1, 0), G('seg', -8, 6.05, -1, 0, -9.6, 5.4, -1, 0),
  G('lab', 8, -7.4, 1, 0, 9.6, -7.2, 1, 0), G('oxi', 8, 6.05, 1, 0, 9.6, 5.4, 1, 0),
  G('rea', -8, -8.9, -1, 0, -11.5, -10.6, -1, 0), G('dep', 8, -8.2, 1, 0, 11.5, -10.6, 1, 0),
  G('maq', 5.4, -7, 0, 1, 3, -6.4, 0, 1),
  G('ele', -8, 6.1, -1, 0, -11.5, 9.4, -1, 0), G('lim', 12.6, 11.3, 0, -1, 11.5, 9.4, 1, 0),
  G('obs', -5, -2.3, 0, -1, -6, 12, 0, -1), G('dor', -13, -12.3, 0, 1, -11.5, 14.2, -1, 0), G('est', 13, -12.3, 0, 1, 11.5, 14.2, 1, 0), G('tre', -8, 11.3, 0, -1, 6, 12, 0, -1),
  G('han', 5, -2.3, 0, -1, -6, 21.4, 0, 1), G('tan', -13, -12.3, 0, 1, -11.5, 19, -1, 0), G('bat', 13, -12.3, 0, 1, 11.5, 19, 1, 0), G('rec', -8, 11.3, 0, -1, 6, 21.4, 0, 1),
];
const LARGO = .85, R = (x0, z0, x1, z1) => ({ x0: x0 - LARGO, x1: x1 + LARGO, z0: z0 - LARGO, z1: z1 + LARGO });
export const DUTO = { id: 'duto', nome: 'Duto', sala: true, luz: .85, cor: '#d9660a', andar: NO_DUTO, duto: true, ret: [
  R(-3.6, -15.5, -3.6, -6.4), R(-11.5, -10.6, 11.5, -10.6), R(-6.4, -10.6, -6.4, 9.4), R(6.4, -10.6, 6.4, 9.4),
  R(-9.6, -7.2, -6.4, -7.2), R(-9.6, 5.4, -6.4, 5.4), R(6.4, -7.2, 9.6, -7.2), R(6.4, 5.4, 9.6, 5.4),
  R(3, -10.6, 3, -6.4), R(-11.5, 9.4, 11.5, 9.4),
  // ala que leva ao topo e ao porão; fechada na nave de 2 andares
  ...[R(0, 9.4, 0, 19), R(-11.5, 14.2, 11.5, 14.2), R(-11.5, 19, 11.5, 19), R(-6, 12, -6, 14.2), R(6, 12, 6, 14.2), R(-6, 19, -6, 21.4), R(6, 19, 6, 21.4)].map((r) => ({ ...r, ala: true })),
] };
const maisPerto = (l, dist, raio) => { let m = null, d = raio; for (const g of l) { const q = dist(g); if (q < d) { d = q; m = g; } } return m; };
export const gradePerto = (x, z, andar, raio = 1.75) => maisPerto(GRADES.filter((g) => porId[g.e].andar === andar), (g) => Math.hypot(g.x + g.nx * .7 - x, g.z + g.nz * .7 - z), raio);
export const saidaPerto = (x, z, raio = 1.5) => maisPerto(GRADES.filter((g) => abertos.has(porId[g.e].andar)), (g) => Math.hypot(g.p[0] - x, g.p[1] - z), raio);


let solidos = [[], [], [], [], []];
export const carro = { x: -5.2, z: 4.7, r: .72, andar: 0 }; // o carrinho anda, então o lugar dele muda
export function carroNoAndar(a) { if (a === carro.andar) return; const l = solidos[carro.andar]; l.splice(l.indexOf(carro), 1); carro.andar = a; solidos[a].push(carro); }
let soltas = []; // caixas que as pessoas mudam de lugar. andar -1 = no colo ou no carrinho
export function porSolta(i, andar, x, z) {
  const c = soltas[i] ??= { andar: -1 }; if (c.andar === andar && c.x === x && c.z === z) return;
  if (c.andar >= 0) { const l = solidos[c.andar]; l.splice(l.indexOf(c), 1); malhas.delete(c.andar); }
  Object.assign(c, { andar, x, z, x0: x - .52, x1: x + .52, z0: z - .52, z1: z + .52 }); delete c.x_; if (andar >= 0) { solidos[andar].push(c); malhas.delete(andar); }
}
export const redondo = (andar, x, z, r) => solidos[andar].push({ x, z, r });
export const caixa = (andar, x, z, lx, lz = lx) => solidos[andar].push({ x0: x - lx / 2, x1: x + lx / 2, z0: z - lz / 2, z1: z + lz / 2 });

export function espacoEm(x, z, andar, folga = 0) {
  if (andar === NO_DUTO) return DUTO;
  let m = null, d = 1e9;
  for (const e of ESPACOS) {
    if (e.andar !== andar) continue;
    const q = Math.hypot(Math.max(e.x0 - x, 0, x - e.x1), Math.max(e.z0 - z, 0, z - e.z1));
    if (q < d) { d = q; m = e; }
  }
  return d <= folga ? m : null;
}
let areas = new Map(); // raio -> retângulos onde o centro pode ficar
function area(raio) {
  if (!areas.has(raio)) areas.set(raio, [0, 1, 2, 3, 4].map((andar) => ({
    salas: (andar === NO_DUTO ? DUTO.ret.filter((r) => !r.ala || MAPA.id || abertos.has(2)) : ESPACOS.filter((e) => e.andar === andar)).map((e) => ({ x0: e.x0 + raio, x1: e.x1 - raio, z0: e.z0 + raio, z1: e.z1 - raio, f: e.fora })),
    vaos: PASSAGENS.filter((p) => p.andar === andar).map((p) => {
      const m = (p.m ?? VAO) - raio, f = .15 + raio + .02;
      return p.eixo === 'z' ? { p, x0: p.c - m, x1: p.c + m, z0: p.w - f, z1: p.w + f } : { p, x0: p.w - f, x1: p.w + f, z0: p.c - m, z1: p.c + m };
    }),
  })));
  return areas.get(raio);
}
// mantém p = {x, z} dentro do espaço livre: desliza na parede e contorna objetos
export function colidir(p, raio, andar, menos = null, livreDePortas = false) {
  const { salas, vaos } = area(raio)[andar];
  const prender = () => {
    let bx = p.x, bz = p.z, d = 1e9;
    for (const l of [salas, vaos]) for (const r of l) {
      if (r.p && (r.p.vidro || (!livreDePortas && !passa(r.p)))) continue;
      const x = Math.max(r.x0, Math.min(p.x, r.x1)), z = Math.max(r.z0, Math.min(p.z, r.z1)), q = (x - p.x) ** 2 + (z - p.z) ** 2;
      if (q < 1e-9) return;
      if (q < d) { d = q; bx = x; bz = z; }
    }
    p.x = bx; p.z = bz;
  };
  prender();
  for (let k = 0; k < 2; k++) {
    let mexeu = false;
    for (const s of solidos[andar]) {
      if (s === menos) continue;
      if (s.r !== undefined) {
        const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), m = s.r + raio;
        if (d < m && d > 1e-5) { p.x = s.x + dx / d * m; p.z = s.z + dz / d * m; mexeu = true; }
        continue;
      }
      const cx = Math.max(s.x0, Math.min(p.x, s.x1)), cz = Math.max(s.z0, Math.min(p.z, s.z1)), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
      if (d >= raio) continue;
      mexeu = true;
      if (d > 1e-5) { p.x = cx + dx / d * raio; p.z = cz + dz / d * raio; continue; }
      const l = [p.x - s.x0, s.x1 - p.x, p.z - s.z0, s.z1 - p.z], i = l.indexOf(Math.min(...l));
      if (i === 0) p.x = s.x0 - raio; else if (i === 1) p.x = s.x1 + raio; else if (i === 2) p.z = s.z0 - raio; else p.z = s.z1 + raio;
    }
    if (mexeu) prender(); else break;
  }
}
// ponto livre para câmera e linha de visão; y é a altura acima do piso do andar
export function livre(x, y, z, andar) {
  const alto = y > ALTURA - .15; if (y < .15 || y > 11 || (alto && MAPA.id !== 2)) return false; // lá fora não tem teto
  const { salas, vaos } = area(.22)[andar];
  for (const r of salas) if ((!alto || r.f) && x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return true;
  for (const r of vaos) if ((passa(r.p) || r.p.elev) && (r.p.vidro ? y > r.p.y0 && y < r.p.y1 : r.p.aberto || y < ALTO_PORTA - .1) && x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) return true;
  return false;
}
export function linha(a, b, andarA, andarB = andarA) {
  if (andarA !== andarB) return false;
  const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / .25);
  for (let i = 1; i < n; i++) if (!livre(a.x + (b.x - a.x) * i / n, 1.5, a.z + (b.z - a.z) * i / n, andarA)) return false;
  return true;
}
// espaços que podem aparecer daqui, olhando pelas passagens abertas
export function alcance(e, passos) {
  const v = new Set([e]); let borda = e.duto ? [] : [e];
  for (let k = 0; k < passos; k++) {
    const nova = [];
    for (const q of borda) for (const [w, p] of vizinhos[q.i]) if (!v.has(w) && (!p.porta || p.elev || p.abertura > .02)) { v.add(w); nova.push(w); }
    borda = nova;
  }
  return v;
}
// caminho de um ponto a outro: lista de {x,z} e de {escada, desce}, com {porta} antes de cada porta
export function rota(de, para) {
  const A = espacoEm(de.x, de.z, de.andar, 2), B = espacoEm(para.x, para.z, para.andar, 2);
  if (!A || !B) return [];
  const antes = new Map([[A, null]]), fila = [A];
  while (fila.length) {
    const e = fila.shift(); if (e === B) break;
    const l = vizinhos[e.i].filter(([, p]) => !p.vidro && !p.elev).map(([w, p]) => [w, { p }]);
    ESCADAS.forEach((s, i) => { if (s.pisos[e.andar] === e.id) for (const a of [acima(e.andar), abaixo(e.andar)]) if (a !== null) l.push([porId[s.pisos[a]], { escada: i, para: a }]); });
    l.sort(() => Math.random() - .5);
    for (const [w, via] of l) if (!antes.has(w)) { antes.set(w, { e, via }); fila.push(w); }
  }
  if (!antes.has(B)) return [];
  const r = [{ x: para.x, z: para.z }];
  for (let e = B; antes.get(e); e = antes.get(e).e) {
    const { e: o, via } = antes.get(e);
    if (via.p) {
      const p = via.p, s = (p.eixo === 'z' ? (o.z0 + o.z1) / 2 < p.w : (o.x0 + o.x1) / 2 < p.w) ? -1 : 1, q = (k) => (p.eixo === 'z' ? { x: p.x, z: p.w + s * k } : { x: p.w + s * k, z: p.z });
      r.unshift(q(-1)); if (p.porta) r.unshift({ porta: p.i }); r.unshift(q(1.1));
    } else { const s = ESCADAS[via.escada]; r.unshift({ escada: via.escada, para: via.para }); r.unshift({ x: s.xf, z: s.z }); }
  }
  return r;
}

// ---------- GPS: malha de cada andar e menor caminho, passando pelas portas, escadas e elevador
const C = .4, X0 = -25.8, Z0 = -25.8, NX = 130, NZ = 108; let malhas = new Map();
export function malha(andar) { // 0 = parede ou objeto, 1 = apertado, 2 = folgado
  if (!malhas.has(andar)) {
    const m = new Uint8Array(NX * NZ), cabe = (x, z, r) => { const p = { x, z }; colidir(p, r, andar, carro, true); return Math.abs(p.x - x) + Math.abs(p.z - z) < .03; };
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * C, z = Z0 + j * C; if (espacoEm(x, z, andar, .3) && !espacoEm(x, z, andar, .3).fechada && cabe(x, z, .5)) m[j * NX + i] = cabe(x, z, .95) ? 2 : 1; }
    // descarta bolsões isolados (dentro de um móvel, por exemplo), de onde não dá para sair
    const g = new Int32Array(NX * NZ); let n = 0; const tam = [0];
    for (let k = 0; k < m.length; k++) { if (!m[k] || g[k]) continue; n++; tam[n] = 0; const f = [k]; g[k] = n; while (f.length) { const q = f.pop(); tam[n]++; for (const v of [q - 1, q + 1, q - NX, q + NX]) if (m[v] && !g[v]) { g[v] = n; f.push(v); } } }
    const maior = Math.max(...tam); for (let k = 0; k < m.length; k++) if (m[k] && tam[g[k]] < Math.min(80, maior)) m[k] = 0;
    malhas.set(andar, m);
  }
  return malhas.get(andar);
}
const celula = (x, z, andar) => { // célula livre mais próxima
  const m = malha(andar), i0 = Math.round((x - X0) / C), j0 = Math.round((z - Z0) / C); let b = -1, d = 1e9;
  for (let r = 0; r < 9 && (b < 0 || r * r <= d); r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= NX || j >= NZ || !m[j * NX + i] || Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue; const q = (i - i0) ** 2 + (j - j0) ** 2; if (q < d) { d = q; b = j * NX + i; } }
  return b;
};
// devolve { pontos: [{x, z, andar, via}], dist }; via = 'escada' ou 'elevador' quando o próximo ponto é outro andar
export function caminho(de, para, { carrinho = false, semLuz = false } = {}) {
  const T = NX * NZ, a = celula(de.x, de.z, de.andar), b = celula(para.x, para.z, para.andar); if (a < 0 || b < 0 || !abertos.has(de.andar) || !abertos.has(para.andar)) return null;
  const ini = de.andar * T + a, fim = para.andar * T + b, g = new Float32Array(T * 4).fill(1e9), veio = new Int32Array(T * 4).fill(-1), h = [], nivel = (n) => ORDEM.indexOf(n), alvoI = b % NX, alvoJ = (b / NX) | 0;
  const est = (n) => { const q = n % T; return Math.hypot(q % NX - alvoI, ((q / NX) | 0) - alvoJ) * C * .95 + Math.abs(nivel((n / T) | 0) - nivel(para.andar)) * 3; };
  const poe = (n, f) => { let i = h.length; h.push([f, n]); while (i) { const p = (i - 1) >> 1; if (h[p][0] <= f) break; h[i] = h[p]; i = p; } h[i] = [f, n]; };
  const tira = () => { const t = h[0], u = h.pop(); if (h.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[c][0] >= u[0]) break; h[i] = h[c]; i = c; } h[i] = u; } return t; };
  const saltos = new Map(), liga = (x, z, via, preco) => { const c = ORDEM.map((n) => (abertos.has(n) ? n * T + celula(x, z, n) : -1)); c.forEach((n, i) => { if (n < 0) return; if (!saltos.has(n)) saltos.set(n, []); c.forEach((m, j) => { if (m >= 0 && i !== j && (via === 'elevador' || Math.abs(i - j) === 1)) saltos.get(n).push([m, preco(Math.abs(i - j)), via]); }); }); };
  if (!carrinho) for (const s of ESCADAS) liga(s.xf, s.z, 'escada', () => 9); if (!semLuz) liga(CABINE.x, CABINE.z, 'elevador', (k) => 9 + k * 4);
  const feito = new Uint8Array(T * 4); g[ini] = 0; poe(ini, est(ini));
  while (h.length) {
    const [, n] = tira(); if (feito[n]) continue; feito[n] = 1; if (n === fim) break;
    const an = (n / T) | 0, q = n % T, i = q % NX, j = (q / NX) | 0, m = malha(an);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const x = i + di, z = j + dj; if (x < 0 || z < 0 || x >= NX || z >= NZ) continue;
      const k = z * NX + x, v = m[k]; if (!v || (di && dj && (!m[j * NX + x] || !m[z * NX + i]))) continue;
      const o = an * T + k, c = g[n] + (di && dj ? 1.414 : 1) * C * (v === 2 ? 1 : 1.7); if (c < g[o]) { g[o] = c; veio[o] = n; poe(o, c + est(o)); }
    }
    for (const [o, c] of saltos.get(n) ?? []) if (g[n] + c < g[o]) { g[o] = g[n] + c; veio[o] = n; poe(o, g[o] + est(o)); }
  }
  if (!feito[fim]) return null;
  const l = []; for (let n = fim; n >= 0; n = veio[n]) { const q = n % T; l.push({ x: X0 + (q % NX) * C, z: Z0 + ((q / NX) | 0) * C, andar: (n / T) | 0 }); } l.reverse();
  l.forEach((p, i) => { if (l[i + 1] && l[i + 1].andar !== p.andar) p.via = naCabine(p.x, p.z) ? 'elevador' : 'escada'; });
  // alisa as quinas da malha
  const r = l.map((p, i) => { if (p.via || l[i - 1]?.via || !i || i === l.length - 1) return p; let x = 0, z = 0, c = 0; for (let k = -2; k <= 2; k++) { const q = l[i + k]; if (q && q.andar === p.andar) { x += q.x; z += q.z; c++; } } return { x: x / c, z: z / c, andar: p.andar }; });
  let dist = 0; for (let i = 1; i < r.length; i++) if (r[i].andar === r[i - 1].andar) dist += Math.hypot(r[i].x - r[i - 1].x, r[i].z - r[i - 1].z);
  return { pontos: r, dist };
}

// ---------- nave grande: três andares, com corredor em volta do refeitório
const SALAS_2 = [
  // andar do meio
  E('ref', 'Refeitório', 0, -9, 9, -6.5, 6.5, '#d9a441'),
  E('med', 'Enfermaria', 0, -25, -13.6, -13.3, -2.3, '#3fa877', 1.1),
  E('lab', 'Laboratório', 0, 13.6, 25, -13.3, -2.3, '#9a63d8'),
  E('seg', 'Segurança', 0, -25, -13.6, 2.3, 13.3, '#7d8a96', .75),
  E('est', 'Estufa', 0, 13.6, 25, 2.3, 13.3, '#5cae45', 1.12),
  E('pri', 'Prisão', 0, -7, 3, 10.6, 16.6, '#c23b30', 1.05),
  E('cn', '', 0, -13.3, 13.3, -10.3, -6.8, '#d9a441'),
  E('cs', '', 0, -13.3, 13.3, 6.8, 10.3, '#d9a441'),
  E('co', '', 0, -13.3, -9.3, -6.5, 6.5, '#d9a441'),
  E('cl', '', 0, 9.3, 13.3, -6.5, 6.5, '#d9a441'),
  E('ow', '', 0, -25, -13.6, -2, 2, '#d9a441'),
  E('oe', '', 0, 13.6, 25, -2, 2, '#d9a441'),
  // andar de cima
  E('pon', 'Ponte', 2, -13, 13, -22.3, -2.3, '#3f7fe0', .95),
  E('mps', 'Sala de mapas', 2, -25, -13.3, -14.3, -2.3, '#38a7c9', .82),
  E('tre', 'Sala de treino', 2, 13.3, 25, -14.3, -2.3, '#e0643f'),
  E('obs', 'Observatório', 2, -17, 2.9, 2.3, 13.3, '#5b72e0', .8),
  E('dor', 'Alojamento', 2, 8.2, 22, 2.3, 13.3, '#8f7ae0', .8),
  E('tc', '', 2, -25, 25, -2, 2, '#d9a441'),
  E('ts', '', 2, 3.2, 7.9, 2.3, 10.3, '#d9a441'),
  // andar de baixo
  E('han', 'Hangar', 1, -10, 10, -22.3, -2.3, '#e0a63a', .9, 'metal'),
  E('maq', 'Sala dos motores', 1, 10.3, 25, -12.3, -2.3, '#e0672a', .6, 'metal'),
  E('rea', 'Reator', 1, 10.3, 22, -22.3, -12.6, '#4fc04a', .7, 'metal'),
  E('dep', 'Depósito', 1, -25, -10.3, -12.3, -2.3, '#b98234', .85, 'metal'),
  E('ele', 'Elétrica', 1, -22, -10.3, -22.3, -12.6, '#e8b820', .72, 'metal'),
  E('oxi', 'Oxigênio', 1, -7.5, 2.9, 2.3, 11.3, '#3aa0dd', 1.02),
  E('rec', 'Reciclagem', 1, -16.5, -7.8, 2.3, 11.3, '#3aa86a', .85, 'metal'),
  E('tan', 'Tanques de água', 1, -25, -16.8, 2.3, 11.3, '#2f8fd0', .74, 'metal'),
  E('lim', 'Quarto de limpeza', 1, 8, 18, 2.3, 11.3, '#35b7b0', .95),
  E('bat', 'Baterias', 1, 18.3, 25, 2.3, 11.3, '#8fc03a', .7, 'metal'),
  E('bc', '', 1, -25, 25, -2, 2, '#e0a63a', .7, 'metal'),
  E('bs', '', 1, 3.2, 7.7, 2.3, 10.3, '#e0a63a', .7, 'metal'),
  ...POCO([2, 0, 1]),
];
const PASSA_2 = (P) => [
  P('ref', 'cn', 0), P('ref', 'cs', 0), P('ref', 'co', 0), P('ref', 'cl', 0),
  P('cn', 'co', -11.3, false), P('cn', 'cl', 11.3, false), P('cs', 'co', -11.3, false), P('cs', 'cl', 11.3, false), P('co', 'ow', 0, false), P('cl', 'oe', 0, false),
  P('ow', 'med', -19), P('cn', 'med', -8.55), P('ow', 'seg', -19), P('cs', 'seg', 8.55), P('oe', 'lab', 19), P('cn', 'lab', -8.55), P('oe', 'est', 19), P('cs', 'est', 8.55),
  P('tc', 'pon', -6), P('tc', 'pon', 6), P('tc', 'mps', -19), P('pon', 'mps', -8), P('tc', 'tre', 19), P('pon', 'tre', -8), P('tc', 'obs', -7), P('obs', 'ts', 6), P('tc', 'ts', 5.55, false), P('ts', 'dor', 6), P('tc', 'dor', 15),
  P('bc', 'han', -5), P('bc', 'han', 5), P('bc', 'maq', 17), P('han', 'maq', -7), P('maq', 'rea', 16), P('han', 'rea', -17), P('bc', 'dep', -17), P('han', 'dep', -7), P('dep', 'ele', -16), P('han', 'ele', -17),
  P('bc', 'oxi', -4), P('oxi', 'bs', 6), P('bc', 'rec', -12), P('rec', 'oxi', 4.6), P('bc', 'tan', -21), P('tan', 'rec', 4.6, false), P('bc', 'bs', 5.45, false), P('bc', 'lim', 12.5), P('bs', 'lim', 6, false), P('bc', 'bat', 21.5),
];
const ESCADAS_2 = [
  { x: -24.75, xs: -24.15, xf: -22.4, z: 0, rumo: -Math.PI / 2, pisos: ['ow', 'bc', 'tc'], furo: { x0: -25, x1: -23.05, z0: -.95, z1: .95 } },
  { x: 24.75, xs: 24.15, xf: 22.4, z: 0, rumo: Math.PI / 2, pisos: ['oe', 'bc', 'tc'], furo: { x0: 23.05, x1: 25, z0: -.95, z1: .95 } },
];
// a rede de dutos por dentro é a mesma: muda só a sala de cada saída
const GRADES_2 = [['pon', -10, -2.3, 0, -1], ['ref', -5, -6.5, 0, 1], ['med', -18.5, -13.3, 0, 1], ['seg', -16, 13.3, 0, -1], ['lab', 16, -13.3, 0, 1], ['est', 16, 13.3, 0, -1], ['ele', -22, -20, 1, 0], ['rea', 22, -20, -1, 0], ['han', 0, -2.3, 0, -1], ['dep', -25, -9, 1, 0], ['lim', 12.6, 11.3, 0, -1],
  ['obs', -12, 13.3, 0, -1], ['mps', -25, -11, 1, 0], ['tre', 25, -11, -1, 0], ['dor', 12, 13.3, 0, -1], ['oxi', -2, 11.3, 0, -1], ['tan', -25, 9.4, 1, 0], ['maq', 25, -9.6, -1, 0], ['rec', -14, 11.3, 0, -1]].map((q, i) => G(...q, ...GRADES_1[i].p, ...GRADES_1[i].o));

// ---------- base lunar: superfície, com parte ao ar livre, e túneis por baixo. fora = sem teto, com o céu e gravidade baixa
const F = (...q) => ({ ...E(...q), fora: true });
const SALAS_3 = [
  E('ref', 'Refeitório', 0, -8, 8, -6.5, 6.5, '#e07b39'),
  E('pon', 'Sala de comando', 0, -8, 8, -17, -10.6, '#3f8fd0', .95),
  E('lab', 'Laboratório', 0, -25, -12.1, -17, -8, '#9a63d8'),
  E('ofi', 'Oficina', 0, 12.1, 25, -17, -8, '#d8a02a', .95),
  E('seg', 'Segurança', 0, -25, -12.6, 6.8, 16, '#7d8a96', .78),
  E('med', 'Enfermaria', 0, 12.6, 25, 6.8, 16, '#3fa877', 1.1),
  E('pri', 'Prisão', 0, -7, 3, 10.6, 16.6, '#c23b30', 1.05),
  E('cw', 'Câmara de ar oeste', 0, -11.8, -8.3, -2, 2, '#f0b429', .85, 'metal'),
  E('ce', 'Câmara de ar leste', 0, 8.3, 11.8, -2, 2, '#f0b429', .85, 'metal'),
  E('cn', '', 0, -8, 8, -10.3, -6.8, '#e07b39'),
  E('cs', '', 0, -12.3, 12.3, 6.8, 10.3, '#e07b39'),
  F('pat', 'Pátio da antena', 0, -25, -12.1, -7.7, 6.5, '#c9c2b4', 1.2),
  F('sol', 'Campo solar', 0, 12.1, 25, -7.7, 6.5, '#c9c2b4', 1.2),
  F('cra', 'Cratera', 0, -25, 1.5, -25.3, -17.3, '#c9c2b4', 1.2),
  F('gar', 'Garagem', 0, 1.8, 25, -25.3, -17.3, '#c9c2b4', 1.2),
  F('fw', '', 0, -11.8, -8.3, -17, -2.3, '#c9c2b4', 1.2),
  F('fe', '', 0, 8.3, 11.8, -17, -2.3, '#c9c2b4', 1.2),
  // túneis
  E('est', 'Estufa', 1, -8, 8, -13, -2.3, '#5cae45', 1.1),
  E('rec', 'Reciclagem', 1, -20, -8.3, -12, -2.3, '#3aa86a', .85, 'rocha'),
  E('maq', 'Sala do gerador', 1, 8.3, 20, -12, -2.3, '#e0672a', .65, 'rocha'),
  E('oxi', 'Oxigênio', 1, -7.5, 2.9, 2.3, 11.3, '#3aa0dd', 1.02),
  E('ele', 'Elétrica', 1, -18, -7.8, 2.3, 11.3, '#e8b820', .72, 'rocha'),
  E('tan', 'Tanques de água', 1, -25, -18.3, 2.3, 11.3, '#2f8fd0', .75, 'rocha'),
  E('lim', 'Quarto de limpeza', 1, 8, 18, 2.3, 11.3, '#35b7b0', .95),
  E('dep', 'Depósito', 1, 18.3, 25, 2.3, 11.3, '#b98234', .82, 'rocha'),
  E('tn', '', 1, -25, 25, -2, 2, '#e07b39', .66, 'rocha'),
  E('tw', '', 1, -25, -20.3, -14.5, -2.3, '#e07b39', .6, 'rocha'),
  E('te', '', 1, 20.3, 25, -14.5, -2.3, '#e07b39', .6, 'rocha'),
  E('bs', '', 1, 3.2, 7.7, 2.3, 10.3, '#e07b39', .7, 'rocha'),
  ...POCO([0, 1]),
];
const PASSA_3 = (P) => {
  const ar = (dentro, fora) => { fora.inv = true; dentro.par = fora; fora.par = dentro; return [dentro, fora]; }, livre_ = (a, b, c, m) => ({ ...P(a, b, c, false), m, aberto: true });
  return [
    P('ref', 'cn', 0), P('cn', 'pon', 0), P('ref', 'cs', 0), ...ar(P('ref', 'cw', 0), P('cw', 'pat', 0)), ...ar(P('ref', 'ce', 0), P('ce', 'sol', 0)),
    P('cs', 'seg', 8.55), P('cs', 'med', 8.55), P('pat', 'lab', -18), P('lab', 'fw', -13), P('sol', 'ofi', 18), P('ofi', 'fe', -13),
    livre_('pat', 'fw', -5, 2.7), livre_('fw', 'cra', -10.05, 1.75), livre_('cra', 'gar', -21.3, 4), livre_('sol', 'fe', -5, 2.7), livre_('fe', 'gar', 10.05, 1.75),
    P('tn', 'est', 0), P('tn', 'rec', -14), P('rec', 'est', -7), P('tn', 'maq', 14), P('est', 'maq', -7), P('tn', 'tw', -22.6, false), P('tn', 'te', 22.6, false), P('tw', 'rec', -9), P('te', 'maq', -9),
    P('tn', 'oxi', -3), P('tn', 'ele', -12), P('ele', 'oxi', 4.6), P('tn', 'tan', -21.6), P('tan', 'ele', 6, false), P('tn', 'bs', 5.45, false), P('oxi', 'bs', 6), P('tn', 'lim', 12.5), P('bs', 'lim', 6, false), P('tn', 'dep', 21.6),
  ];
};
const poco3 = (s, z, a, b) => ({ x: s * 24.75, xs: s * 24.15, xf: s * 22.4, z, rumo: s * Math.PI / 2, pisos: [a, b], furo: { x0: s < 0 ? -25 : 23.05, x1: s < 0 ? -23.05 : 25, z0: z - .95, z1: z + .95 } });
const ESCADAS_3 = [poco3(-1, 0, 'pat', 'tn'), poco3(1, 0, 'sol', 'tn'), poco3(-1, -12.5, 'lab', 'tw'), poco3(1, -12.5, 'ofi', 'te')];
const GRADES_3 = [['pon', -6, -10.6, 0, -1], ['ref', -5, -6.5, 0, 1], ['lab', -21, -17, 0, 1], ['seg', -15.4, 16, 0, -1], ['ofi', 21, -17, 0, 1], ['med', 18, 16, 0, -1], ['ele', -7.8, 8.4, -1, 0], ['lim', 12.6, 11.3, 0, -1], ['est', -5, -13, 0, 1], ['maq', 12, -12, 0, 1], ['rec', -10, -12, 0, 1],
  ['oxi', -2, 11.3, 0, -1], ['dep', 25, 6, -1, 0], ['tan', -25, 6, 1, 0]].map((q, i) => G(...q, ...GRADES_1[i].p, ...GRADES_1[i].o));

// ---------- os mapas prontos; usarMapa troca o conteúdo das listas, e quem as usa não percebe
const pronto = (info, salas, passa, escadas, grades) => {
  const id = Object.fromEntries(salas.map((e, i) => [e.id, Object.assign(e, { i })])), P = ligar(id), ps = passa(P);
  for (const [a, b] of info.elev) ps.push({ ...P(a, b, 5.6), elev: true, abertura: 0 });
  ps.push({ ...P('cs', 'pri', -2, false), vidro: true, m: 4.6, y0: .16, y1: 3.1 }); id.pri.fechada = true;
  const pt = ps.filter((p) => p.porta && !p.elev), vz = salas.map(() => []); pt.forEach((p, i) => { p.i = i; }); for (const p of ps) { vz[id[p.a].i].push([id[p.b], p]); vz[id[p.b].i].push([id[p.a], p]); } grades.forEach((g, i) => { g.i = i; });
  return { info, listas: [[ESPACOS, salas], [PASSAGENS, ps], [PORTAS, pt], [ESCADAS, escadas], [GRADES, grades], [vizinhos, vz], [NOME_ANDAR, info.nomes]], id, solidos: [[], [], [], [], []], soltas: [], areas: new Map(), malhas: new Map() };
};
const MAPAS = [
  pronto({ x: 19, andares: [2, 0, 1, 3], nomes: ['Andar de cima', 'Andar de baixo', 'Topo', 'Porão'], elev: [['cs', 'el0'], ['bs', 'el1'], ['ts', 'el2'], ['ps', 'el3']] }, SALAS_1, PASSA_1, ESCADAS_1, GRADES_1),
  pronto({ x: 25, andares: [2, 0, 1], nomes: ['Andar do meio', 'Andar de baixo', 'Andar de cima'], elev: [['cs', 'el0'], ['bs', 'el1'], ['ts', 'el2']] }, SALAS_2, PASSA_2, ESCADAS_2, GRADES_2),
  pronto({ x: 25, andares: [0, 1], nomes: ['Superfície', 'Túneis'], elev: [['cs', 'el0'], ['bs', 'el1']] }, SALAS_3, PASSA_3, ESCADAS_3, GRADES_3),
];
let ligado = null;
export function usarMapa(k) {
  const m = MAPAS[k]; if (m === ligado) return; if (ligado) { const l = solidos[carro.andar]; l.splice(l.indexOf(carro), 1); } ligado = m;
  for (const [lista, nova] of m.listas) { lista.length = 0; lista.push(...nova); } for (const q in porId) delete porId[q]; Object.assign(porId, m.id); Object.assign(MAPA, { id: k, x: m.info.x, andares: m.info.andares });
  ({ solidos, soltas, areas, malhas } = m); carro.andar = 0; solidos[0].push(carro);
}
usarMapa(0);
// até onde vai cada andar, de norte a sul
export const limites = (a) => { const l = ESPACOS.filter((e) => e.andar === a); return l.length ? [Math.min(...l.map((e) => e.z0)), Math.max(...l.map((e) => e.z1))] : [-14.5, 20.4]; };
