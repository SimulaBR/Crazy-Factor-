// Regras da partida, sem nada de tela nem de rede. Um só jogador (o dono da
// sala) aplica estas regras; os outros recebem o estado pronto.
//
// Estado: v versão, p número da fase, f fase, s segundos da fase, k número da partida,
//   j participantes, i impostores, d mortos ou expulsos, c corpos, e quem já usou o botão,
//   m reunião, z quem já votou, r resultado, w vencedor, q motivo, o opções da sala,
//   t tarefas feitas {id: bits}, g pistas [n, tipo, x, z, andar, dono, fato, vítima], h fatos revelados [fato, vítima], u última pista criada,
//   l salas com a luz apagada por um robô; em c, a posição 7 diz se o corpo está ensacado (1) ou sendo levado pelo robô n (2 + n),
//   fo fogos [sala, x, z], xt extintores fora do lugar [n, dono, x, z, andar], aa último armário aberto por alguém [vez, n], rs rádios [vez, ligado, faixa, dono, x, z, andar, rumo] (andar -1 = no lugar de origem; dono 'carro' = no carrinho),
//   cx caixas [dono, x, z, andar] (mesma regra dos rádios), pg quem está de carona no carrinho; em c, posição 7 = 9 é saco no carrinho,
//   ab eliminações e ac votos certos, um número por participante na ordem de j,
//   cl classe de cada um {id: classe}, df disfarce [quem, como], mt [vítima, culpado] (segredo do servidor), ex exames de cada investigador {id: [[fato, vítima, segundos]]},
//   y presos (expulsos), x sabotagem [número, tipo, sala, partes consertadas] e a última usada em xn
export const FASES = { papel: 5, reuniao: 30, votos: 90, resultado: 8, fim: 60 };
export const MINIMO = 3, ESPERA_BOTAO = 20, ALCANCE = 1.9, VER_CORPO = 3;
export const RADIOS = 4;
export const CAIXAS = 5;
// símbolo do rank pelo total de degraus: 0 a 5 são os ranks, 6 a 9 os secretos
export const simbolo = (t) => (t >= 325 ? 9 : t >= 275 ? 8 : t >= 225 ? 7 : t >= 175 ? 6 : Math.min(5, Math.floor(t / 25)));
const caixasEmCasa = () => Array.from({ length: CAIXAS }, () => ['', 0, 0, -1]);
const radiosEmCasa = (rs) => Array.from({ length: RADIOS }, (_, i) => [(rs?.[i]?.[0] ?? 0) + (rs ? 1 : 0), rs?.[i]?.[1] ?? 0, rs?.[i]?.[2] ?? [3, 4, 5, 0][i], '', 0, 0, -1, 0]); // cada rádio começa em uma música
export const OPCOES = { imp: 1, bot: 0, faca: 30, and: 0, mus: 63, vel: 100, ver: 0, vei: 0, conv: 30, vot: 90, tar: 4, reu: 1, dis: 1, sec: 0, rev: 1, pul: 0, cla: 1 };
// ver e vei: visão da tripulação e do impostor (posição em VISAO, 0 = livre); conv e vot: segundos; tar e reu: por pessoa;
// dis: alcance da faca; sec: voto secreto; rev: contar se o preso era impostor; pul: pular vale como voto e pode vencer
export const VISAO = [0, 20, 16, 12, 8], FACADAS = [1.45, 1.9, 2.6];
export const alcance = (J) => FACADAS[J.o.dis] ?? ALCANCE;
export const tarefasPor = (o, a) => Math.min(o.tar, a > 2 ? 8 : 4);
const jaChamou = (J, quem) => J.e.filter((x) => x === quem).length;
export const reunioesDe = (J, quem) => Math.max(0, J.o.reu - jaChamou(J, quem));
export const novo = (o = OPCOES) => ({ v: 0, p: 0, f: 'espera', s: 0, k: 0, j: [], i: [], d: [], c: [], e: [], m: null, z: [], r: null, w: '', q: '', t: {}, g: [], h: [], u: 0, y: [], x: null, xn: 0, a: 4, l: [], fo: [], xt: [], aa: [0, 0], rs: radiosEmCasa(), cx: caixasEmCasa(), pg: '', ab: [], ac: [], cl: {}, df: null, es: null, iv: '', rd: null, al: null, nt: null, mt: [], ex: {}, o: { ...OPCOES, ...o } });
export const MAPA_A = [0, 6, 8]; // 'a' da partida: 2 ou 4 andares da nave clássica; 6 = nave grande; 8 = base lunar
export const andares = (o, n) => o.and || (n <= 8 ? 2 : 4); // nave menor para grupo pequeno
export const CABE = 6;

const fase = (J, f, mais = {}) => ({ ...J, df: null, es: null, iv: '', rd: null, al: null, nt: null, ...mais, v: J.v + 1, p: J.p + 1, f, s: f === 'reuniao' ? J.o.conv : f === 'votos' ? J.o.vot : FASES[f] ?? 0 });
export const maxImpostores = (n) => Math.max(1, Math.min(3, Math.floor((n - 1) / 2)));
export const vivos = (J) => J.j.filter((x) => !J.d.includes(x));
export const emPartida = (J) => J.f !== 'espera';
export const naMesa = (J) => J.f === 'reuniao' || J.f === 'votos' || J.f === 'resultado';

function sorteio(n) { // sem viés, com o gerador seguro do navegador
  const lim = Math.floor(2 ** 32 / n) * n, a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= lim);
  return a[0] % n;
}
export function embaralhar(l) { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = sorteio(i + 1); [l[i], l[k]] = [l[k], l[i]]; } return l; }

// ---------- classes: poderes sorteados a cada partida. Só gente recebe; os outros só descobrem no fim
export const CLASSES = {
  med: { nome: 'Médico', poder: 'Sinais', texto: 'Vê de longe quem ainda está vivo.' }, mec: { nome: 'Mecânico', poder: '', texto: 'Também pode andar pelos dutos.' }, inv: { nome: 'Investigador', poder: '', texto: 'Examina o corpo e recebe uma pista só sua.' },
  rad: { nome: 'Radarista', poder: 'Radar', texto: 'Escolhe uma pessoa e vê no mapa por onde ela anda.' }, prt: { nome: 'Protetor', poder: 'Escudo', texto: 'Protege outra pessoa por um tempo. Se alguém atacar, a faca falha.' }, ala: { nome: 'Alarmado', poder: '', texto: 'Se atacarem você, um alarme mostra o lugar para todo mundo.' },
  dis: { nome: 'Disfarçado', imp: 1, poder: 'Disfarce', texto: 'Pode ficar com a aparência de outro por um tempo.' }, pro: { nome: 'Programador', imp: 1, poder: 'Robôs', texto: 'Dá ordens aos robôs de qualquer lugar.' }, cam: { nome: 'Camuflado', imp: 1, poder: 'Sumir', texto: 'Fica invisível por alguns segundos. Invisível, não ataca nem carrega nada.' },
};
export const DISFARCE = 20, DURA = { dis: DISFARCE, rad: 20, prt: 12, cam: 8 }, ALARME = 12, ESPERA_CLASSE = { med: 20, dis: 30, pro: 25, rad: 25, prt: 30, cam: 30 }, INICIO_CLASSE = 15, SINAIS = 8;
export const quantasClasses = (n) => (n <= 8 ? 2 : n <= 12 ? 3 : 4);
const pesado = (l, peso) => { const p = l.map(peso), t = p.reduce((a, b) => a + b, 0); let r = sorteio(1e6) / 1e6 * t; for (let i = 0; i < l.length; i++) if ((r -= p[i]) < 0) return l[i]; return l.at(-1); };
// antes: a classe de cada um na partida anterior. O que saiu há pouco pesa menos, e ninguém repete a própria se der para evitar
export function sortearClasses(j, i, gente, antes = {}) {
  const cl = {}, saiu = new Set(Object.values(antes)), da = (quem, n, imp) => {
    let ps = [...quem], ks = Object.keys(CLASSES).filter((k) => !!CLASSES[k].imp === imp); n = Math.min(n, Math.max(1, ks.length - 1)); // sempre fica uma de fora: ninguém tem certeza do que existe na nave
    while (n-- > 0 && ps.length && ks.length) {
      const k = pesado(ks, (x) => (saiu.has(x) ? .35 : 1)), outros = ps.filter((x) => antes[x] !== k), p = pesado(outros.length ? outros : ps, (x) => (antes[x] ? .5 : 1));
      cl[p] = k; ps = ps.filter((x) => x !== p); ks = ks.filter((x) => x !== k);
    }
  };
  da(j.filter((x) => gente.includes(x) && !i.includes(x)), quantasClasses(j.length), false); da(i.filter((x) => gente.includes(x)), 1, true); return cl;
}
export const podeDuto = (J, quem) => !J.d.includes(quem) && (J.i.includes(quem) || J.cl[quem] === 'mec');
export const disfarcar = (J, quem, como) => (pode(J, quem) && J.cl[quem] === 'dis' && !J.df && quem !== como && vivos(J).includes(como) ? { ...J, v: J.v + 1, df: [quem, como] } : J);
// es: escudo [protetor, protegido]; iv: quem está invisível; rd: radar [quem, alvo]; al: alarme [vítima, x, z, andar]; nt: o escudo segurou [quem atacou, protetor]
export const usarRadar = (J, quem, alvo) => (pode(J, quem) && J.cl[quem] === 'rad' && !J.rd && quem !== alvo && vivos(J).includes(alvo) ? { ...J, v: J.v + 1, rd: [quem, alvo] } : J);
export const proteger = (J, quem, alvo) => (pode(J, quem) && J.cl[quem] === 'prt' && !J.es && quem !== alvo && vivos(J).includes(alvo) ? { ...J, v: J.v + 1, es: [quem, alvo] } : J);
export const sumir = (J, quem) => (pode(J, quem) && J.cl[quem] === 'cam' && !J.iv && maosLivres(J, quem) ? { ...J, v: J.v + 1, iv: quem } : J);
export const acabou = (J, k) => (J[k] ? { ...J, v: J.v + 1, [k]: k === 'iv' ? '' : null } : J);
export const segurou = (J, quem, vitima) => (J.es?.[1] === vitima && vivos(J).includes(quem) && J.i.includes(quem) && !J.i.includes(vitima) ? { ...J, v: J.v + 1, es: null, nt: [quem, J.es[0]] } : null);
export const tirarDisfarce = (J) => (J.df ? { ...J, v: J.v + 1, df: null } : J);
export const parece = (J, quem) => (J.df?.[0] === quem ? J.df[1] : quem); // quem os outros acham que é
export const jaExaminou = (J, quem, vitima) => !!J.ex[quem]?.some((e) => e[1] === vitima);
export function examinar(J, quem, vitima, ficha, seg) { // uma pista a mais, diferente das que caíram no chão
  const m = J.mt.find((x) => x[0] === vitima); if (!m || !pode(J, quem) || J.cl[quem] !== 'inv' || jaExaminou(J, quem, vitima) || !J.c.some((c) => c[0] === vitima)) return J;
  const todos = J.j.map((x) => fatosDe(ficha(x))), ja = new Set([...J.g.filter((p) => p[7] === vitima).map((p) => p[6]), ...J.h.filter((q) => q[1] === vitima).map((q) => q[0])]);
  const f = embaralhar(fatosDe(ficha(m[1]))).map((x) => ({ x, n: todos.filter((q) => q.includes(x)).length })).sort((a, b) => ja.has(a.x) - ja.has(b.x) || (a.n === J.j.length) - (b.n === J.j.length) || (a.n < 2) - (b.n < 2))[0].x;
  return { ...J, v: J.v + 1, ex: { ...J.ex, [quem]: [...(J.ex[quem] ?? []), [f, vitima, seg]] } };
}

export function comecar(J, ids, nunca = [], gente = [], antes = {}) { // nunca: quem não pode ser impostor (bonecos no Rank)
  if (J.f !== 'espera' || ids.length < MINIMO) return J;
  const j = embaralhar(ids.slice(0, 14)), i = embaralhar(j.filter((x) => !nunca.includes(x))).slice(0, Math.min(J.o.imp, maxImpostores(j.length)));
  return fase(J, 'papel', { cl: J.o.cla ? sortearClasses(j, i, gente, antes) : {}, mt: [], ex: {}, a: (!J.o.and && MAPA_A[sorteio(MAPA_A.length)]) || andares(J.o, j.length), k: J.k + 1, j, i, d: [], c: [], e: [], m: null, z: [], r: null, w: '', q: '', t: {}, g: [], h: [], u: 0, y: [], x: null, xn: 0, l: [], fo: [], xt: [], rs: radiosEmCasa(J.rs), cx: caixasEmCasa(), pg: '', ab: j.map(() => 0), ac: j.map(() => 0) });
}
// quem sai deixa de travar a barra: os 8 primeiros bits ficam cheios, e o que ele fez de verdade vai guardado depois deles
const cheio = (J, id) => ((J.t[id] | 0) > 255 ? J.t[id] : 65791 | (((J.t[id] | 0) & 255) << 8));
const mais1 = (J, l, quem) => l.map((n, i) => n + (J.j[i] === quem ? 1 : 0));
// resumo de cada um para a tela do fim: papel, como terminou, eliminações, tarefas e votos certos
export const resumo = (J) => J.j.map((id, i) => ({ id, imp: J.i.includes(id), cl: J.cl[id] ?? '', fim: J.y.includes(id) ? 'Preso' : J.d.includes(id) ? 'Morto' : 'Vivo', elim: J.ab[i] | 0, certos: J.ac[i] | 0, fez: J.i.includes(id) ? 0 : bits(((J.t[id] | 0) > 255 ? J.t[id] >> 8 : J.t[id] | 0) & mascara(J, id)), de: J.i.includes(id) ? 0 : deles(J, id).length }));
export function vencedor(J) {
  const v = vivos(J), n = v.filter((x) => J.i.includes(x)).length;
  return n === 0 ? 'tripulacao' : n >= v.length - n ? 'impostor' : '';
}
const tripulantes = (J) => J.j.filter((x) => !J.i.includes(x));
const bits = (n) => { let c = 0; for (let v = n | 0; v; v &= v - 1) c++; return c; };
// tarefas de cada um: 4 na nave de 2 andares, 8 na de 4. O sorteio alterna entre as salas antigas e as novas
export function deles(J, id) {
  if (J.f === 'espera') return [0, 1, 2, 3];
  let h = (J.k * 2654435761) >>> 0; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const r = (n) => { h = (h + 0x6d2b79f5) >>> 0; let t = Math.imul(h ^ (h >>> 15), h | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) % n; };
  const quatro = (b) => { const l = [b, b + 1, b + 2, b + 3]; for (let i = 3; i > 0; i--) { const k = r(i + 1); [l[i], l[k]] = [l[k], l[i]]; } return l; };
  const a = quatro(0), b = J.a > 2 ? quatro(4) : [], junto = r(2) ? [a, b] : [b, a], l = [];
  for (let i = 0; i < 4; i++) for (const q of junto) if (q.length) l.push(q[i]);
  return l.slice(0, tarefasPor(J.o, J.a)).sort((x, y) => x - y);
}
const mascara = (J, id) => deles(J, id).reduce((m, n) => m | (1 << n), 0);
// aparente: conta só o que o preso fez de verdade, para a barra não entregar que ele era inocente
export const progresso = (J, aparente = false) => { if (Array.isArray(J.pr)) return J.pr[aparente ? 1 : 0]; const l = tripulantes(J); return l.length ? l.reduce((s, x) => s + (!aparente && J.y.includes(x) ? deles(J, x).length : bits((J.t[x] | 0) & mascara(J, x))), 0) / l.reduce((s, x) => s + deles(J, x).length, 0) : 0; };
const conferir = (J) => {
  if (J.j.length && progresso(J) >= 1) return fase(J, 'fim', { w: 'tripulacao', q: 'tarefas' });
  const w = vencedor(J); return w ? fase(J, 'fim', { w }) : J;
};
// tarefa n de quem pediu; as do impostor são fingidas e não contam
export function tarefa(J, quem, n) {
  if (J.f !== 'jogo' || !tripulantes(J).includes(quem) || !deles(J, quem).includes(n) || (J.t[quem] >> n) & 1) return J;
  return conferir({ ...J, v: J.v + 1, t: { ...J.t, [quem]: (J.t[quem] | 0) | (1 << n) } });
}

// ---------- sabotagens: luz (nave toda), oxi (contagem, 2 códigos) e grav (gravidade zero em uma sala)
export const SABOTAGENS = { luz: 1, oxi: 2, grav: 1 }, TEMPO_OXI = 60, ESPERA_SABOTAR = 30;
export const sabotar = (J, quem, tipo, sala = '') => (pode(J, quem) && J.i.includes(quem) && !J.x && Object.hasOwn(SABOTAGENS, tipo) ? { ...J, v: J.v + 1, xn: J.xn + 1, x: [J.xn + 1, tipo, sala, 0] } : J);
export function consertar(J, quem, parte) {
  if (!J.x || !podeMandar(J, quem) || !(parte >= 0 && parte < SABOTAGENS[J.x[1]]) || (J.x[3] >> parte) & 1) return J;
  const m = J.x[3] | (1 << parte);
  return { ...J, v: J.v + 1, x: m === (1 << SABOTAGENS[J.x[1]]) - 1 ? null : [J.x[0], J.x[1], J.x[2], m] };
}
export const estourar = (J) => (J.f === 'jogo' && J.x?.[1] === 'oxi' ? fase(J, 'fim', { w: 'impostor', q: 'oxigenio', x: null }) : J);

// ---------- pistas. dono: '' no chão, 'carro' no carrinho, ou o id de quem leva
const dono = (p, id) => { const q = [...p]; q[5] = id; return q; };
const trocar = (J, n, muda) => ({ ...J, v: J.v + 1, g: J.g.map((p) => (p[0] === n ? muda(p) : p)) });
export const levando = (J, quem) => J.g.find((p) => p[5] === quem) ?? null;
export const noCarro = (J) => J.g.filter((p) => p[5] === 'carro');
const pode = (J, quem) => J.f === 'jogo' && vivos(J).includes(quem);
export const pegar = (J, quem, n) => (pode(J, quem) && maosLivres(J, quem) && J.g.some((p) => p[0] === n && p[5] === '') ? trocar(J, n, (p) => dono(p, quem)) : J);
export const soltar = (J, quem, x, z, a) => { const p = levando(J, quem); return p ? trocar(J, p[0], (q) => [q[0], q[1], x, z, a, '', q[6], q[7]]) : J; };
export const entregar = (J, quem, para) => { const p = levando(J, quem); return p && pode(J, quem) && pode(J, para) && !levando(J, para) ? trocar(J, p[0], (q) => dono(q, para)) : J; };
export const guardar = (J, quem) => { const p = levando(J, quem); return p && pode(J, quem) && noCarro(J).length < CABE ? trocar(J, p[0], (q) => dono(q, 'carro')) : J; };
export const tirar = (J, quem) => { const p = noCarro(J).at(-1); return p && pode(J, quem) && !levando(J, quem) && !extintorDe(J, quem) ? trocar(J, p[0], (q) => dono(q, quem)) : J; };
export const destruir = (J, quem) => { const p = levando(J, quem); return p && pode(J, quem) && J.i.includes(quem) ? { ...J, v: J.v + 1, g: J.g.filter((q) => q !== p) } : J; };
export const analisar = (J, quem) => { const p = levando(J, quem); return p && pode(J, quem) ? { ...J, v: J.v + 1, g: J.g.filter((q) => q !== p), h: [...J.h, [p[6], p[7]]].slice(-12) } : J; };

// ---------- robôs de limpeza ('r0', 'r1', 'r2'): cumprem ordens de qualquer pessoa viva
export const ORDENS = ['', 'luz', 'portas', 'pista', 'corpo', '', 'fogo'], ESCURAS = 3;
export const podeMandar = (J, quem) => J.f === 'espera' || pode(J, quem);
export const apagar = (J, sala) => ((J.f === 'jogo' || J.f === 'espera') && !J.l.includes(sala) ? { ...J, v: J.v + 1, l: [...J.l, sala].slice(-ESCURAS) } : J);
export const acender = (J, quem, sala) => (podeMandar(J, quem) && J.l.includes(sala) ? { ...J, v: J.v + 1, l: J.l.filter((x) => x !== sala) } : J);
export const recolher = (J, robo, n) => (J.f === 'jogo' && !levando(J, robo) && J.g.some((p) => p[0] === n && p[5] === '') ? trocar(J, n, (p) => dono(p, robo)) : J);
const mexerCorpo = (J, vitima, muda) => ({ ...J, v: J.v + 1, c: J.c.map((c) => (c[0] === vitima ? muda(c) : c)) });
export const ensacar = (J, vitima, i) => (J.f === 'jogo' && J.c.some((c) => c[0] === vitima && !c[7]) ? mexerCorpo(J, vitima, (c) => [...c.slice(0, 7), 2 + i]) : J);
export const sacoDe = (J, i) => J.c.find((c) => c[7] === 2 + i) ?? null;
export const largarSaco = (J, i, x, z, a) => { const s = sacoDe(J, i); return s ? mexerCorpo(J, s[0], (c) => [c[0], x, z, c[3], c[4], c[5], a, 1]) : J; };

// ---------- fogo e extintores. Os extintores voltam ao lugar a cada reunião
export const FOGOS = 2;
const livrePara = (J) => J.f === 'jogo' || J.f === 'espera';
export const incendiar = (J, sala, x, z) => (livrePara(J) && J.fo.length < FOGOS && !J.fo.some((f) => f[0] === sala) ? { ...J, v: J.v + 1, fo: [...J.fo, [sala, x, z]] } : J);
export const apagarFogo = (J, quem, sala) => (podeMandar(J, quem) && J.fo.some((f) => f[0] === sala) ? { ...J, v: J.v + 1, fo: J.fo.filter((f) => f[0] !== sala) } : J);
export const extintorDe = (J, quem) => J.xt.find((x) => x[1] === quem) ?? null;
export const pegarExtintor = (J, quem, n) => (podeMandar(J, quem) && maosLivres(J, quem) && !J.xt.some((x) => x[0] === n && x[1]) ? { ...J, v: J.v + 1, xt: [...J.xt.filter((x) => x[0] !== n), [n, quem, 0, 0, 0]] } : J);
export const largarExtintor = (J, quem, x, z, a) => (extintorDe(J, quem) ? { ...J, v: J.v + 1, xt: J.xt.map((q) => (q[1] === quem ? [q[0], '', x, z, a] : q)) } : J);
const semExtintor = (J, quem) => J.xt.filter((x) => x[1] !== quem); // quem morre ou sai devolve ao lugar
// ---------- armários e rádio
export const abrirArmario = (J, quem, n) => (podeMandar(J, quem) ? { ...J, v: J.v + 1, aa: [J.aa[0] + 1, n] } : J);
const mexerRadio = (J, i, muda) => ({ ...J, v: J.v + 1, rs: J.rs.map((r, k) => (k === i ? muda(r) : r)) });
export function radio(J, i, acao, total) { // liga, desliga ou passa para a próxima da lista do administrador
  const r = J.rs[i], tem = (n) => (J.o.mus >> n) & 1; if (!r) return J; let f = r[2], on = acao === 'desliga' ? 0 : 1;
  if (on && (acao === 'proxima' || !tem(f))) for (let k = 1; k <= total; k++) { const n = (r[2] + k) % total; if (tem(n)) { f = n; break; } }
  if (!tem(f)) on = 0; return mexerRadio(J, i, (q) => [q[0] + 1, on, f, ...q.slice(3)]);
}
export const radioDe = (J, quem) => J.rs.findIndex((r) => r[3] === quem);
export const maosLivres = (J, quem) => !levando(J, quem) && !extintorDe(J, quem) && radioDe(J, quem) < 0 && caixaDe(J, quem) < 0;
export const pegarRadio = (J, quem, i) => { const r = J.rs[i]; return r && podeMandar(J, quem) && maosLivres(J, quem) && (!r[3] || r[3] === 'carro') ? mexerRadio(J, i, (q) => [q[0], q[1], q[2], quem, 0, 0, 0, 0]) : J; };
export const largarRadio = (J, quem, x, z, a, rumo = 0) => { const i = radioDe(J, quem); return i < 0 ? J : mexerRadio(J, i, (q) => [q[0], q[1], q[2], '', x, z, a, rumo]); };
export const radioNoCarro = (J, quem) => { const i = radioDe(J, quem); return i < 0 || !podeMandar(J, quem) || radioDe(J, 'carro') >= 0 || grande(J) ? J : mexerRadio(J, i, (q) => [q[0], q[1], q[2], 'carro', 0, 0, 0, 0]); };
// ---------- carga do carrinho: pistas, mais UM item grande (caixa, saco ou alguém de carona) OU rádio e até 2 extintores
export const EXTINTORES_CARRO = 2;
export const caixaDe = (J, quem) => J.cx.findIndex((c) => c[0] === quem);
export const grande = (J) => (J.pg ? 'carona' : caixaDe(J, 'carro') >= 0 ? 'caixa' : J.c.some((c) => c[7] === 9) ? 'saco' : '');
export const extintoresNoCarro = (J) => J.xt.filter((x) => x[1] === 'carro');
export const cabeGrande = (J) => !grande(J) && radioDe(J, 'carro') < 0 && !extintoresNoCarro(J).length;
const mexerCaixa = (J, i, c) => ({ ...J, v: J.v + 1, cx: J.cx.map((q, k) => (k === i ? c : q)) });
export const pegarCaixa = (J, quem, i) => (podeMandar(J, quem) && maosLivres(J, quem) && J.cx[i] && (!J.cx[i][0] || J.cx[i][0] === 'carro') ? mexerCaixa(J, i, [quem, 0, 0, 0]) : J);
export const largarCaixa = (J, quem, x, z, a) => { const i = caixaDe(J, quem); return i < 0 ? J : mexerCaixa(J, i, ['', x, z, a]); };
export const caixaNoCarro = (J, quem) => { const i = caixaDe(J, quem); return i < 0 || !podeMandar(J, quem) || !cabeGrande(J) ? J : mexerCaixa(J, i, ['carro', 0, 0, 0]); };
export const extintorNoCarro = (J, quem) => (podeMandar(J, quem) && extintorDe(J, quem) && !grande(J) && extintoresNoCarro(J).length < EXTINTORES_CARRO ? { ...J, v: J.v + 1, xt: J.xt.map((x) => (x[1] === quem ? [x[0], 'carro', 0, 0, 0] : x)) } : J);
export const tirarExtintor = (J, quem) => { const e = extintoresNoCarro(J)[0]; return e && podeMandar(J, quem) && maosLivres(J, quem) ? { ...J, v: J.v + 1, xt: J.xt.map((x) => (x === e ? [x[0], quem, 0, 0, 0] : x)) } : J; };
export const corpoNoCarro = (J, quem, vitima) => (pode(J, quem) && maosLivres(J, quem) && cabeGrande(J) && J.c.some((c) => c[0] === vitima && (c[7] | 0) < 2) ? mexerCorpo(J, vitima, (c) => [...c.slice(0, 7), 9]) : J);
export const tirarCorpo = (J, quem, x, z, a) => { const s = J.c.find((c) => c[7] === 9); return s && pode(J, quem) ? mexerCorpo(J, s[0], (c) => [c[0], x, z, c[3], c[4], c[5], a, 1]) : J; };
export const subir = (J, quem) => (podeMandar(J, quem) && maosLivres(J, quem) && cabeGrande(J) ? { ...J, v: J.v + 1, pg: quem } : J);
export const descer = (J, quem) => (J.pg === quem ? { ...J, v: J.v + 1, pg: '' } : J);
const semCarga = (J, quem) => ({ cx: J.cx.map((c) => (c[0] === quem ? ['', 0, 0, -1] : c)), pg: J.pg === quem ? '' : J.pg }); // quem morre ou sai

const voltaRadio = (J, quem) => J.rs.map((r) => (r[3] === quem ? [r[0], r[1], r[2], '', 0, 0, -1, 0] : r));

// Fatos sobre o culpado. Pares: cauda, rosto, tom do traje, temperatura da cor
const LONGA = ['Guaxinim', 'Lemure', 'Furao', 'Quati', 'Texugo', 'Raposa', 'Tatu', 'Jacare', 'Macaco', 'Gremlin'], BICO = ['Pinguim', 'Ornitorrinco', 'Coruja'];
const ESCURO = ['vermelho', 'azul', 'verde', 'roxo', 'marrom', 'preto', 'vinho', 'turquesa'], QUENTE = ['vermelho', 'amarelo', 'laranja', 'rosa', 'marrom', 'vinho', 'bege'], FRIO = ['azul', 'verde', 'ciano', 'roxo', 'limao', 'turquesa'];
export const FATOS = ['tem cauda longa', 'tem cauda curta, chata ou nem tem', 'tem bico', 'não tem bico', 'usa traje de cor escura', 'usa traje de cor clara', 'usa traje de cor quente', 'usa traje de cor fria'];
// frases prontas: a única conversa de quem não tem texto livre. {} vira uma sala, uma pessoa ou uma pista da lista, nunca algo digitado
export const FRASES = [['Quem achou?'], ['Onde foi?'], ['Onde vocês estavam?'], ['Eu estava…', 'sala', 'Eu estava {}'], ['Acho que foi…', 'gente', 'Acho que foi {}'], ['Alguém viu algo?'], ['Eu estava com…', 'gente', 'Eu estava com {}'], ['Vi no duto…', 'gente', 'Vi {} no duto!'], ['Vi atacando…', 'gente', 'Vi {} atacando!'],
  ['A pista diz…', 'pista', 'Pista: o impostor {}'], ['Quem estava perto?'], ['Quem mandou o robô?'], ['Não fui eu'], ['Eu estava fazendo tarefa'], ['Confio em…', 'gente', 'Confio em {}'], ['Votem em…', 'gente', 'Votem em {}'], ['Vamos pular'], ['Tem certeza?'], ['Por quê?'], ['Concordo'], ['Discordo'], ['Esperem para votar'], ['Sim'], ['Não'], ['Não sei'], ['Boa!']];
export const FRASES_PERTO = [['Oi!'], ['Vem comigo'], ['Me ajuda aqui'], ['Cuidado!'], ['Achei uma pista'], ['Estou fazendo tarefa'], ['Te espero…', 'sala', 'Te espero {}'], ['Desconfio de…', 'gente', 'Desconfio de {}'], ['Fica longe de…', 'gente', 'Fica longe de {}'], ['Vamos ficar juntos'], ['Obrigado!'], ['Desculpa'], ['Sim'], ['Não']];
export function frasePronta(t, salas, gente) {
  const serve = { sala: salas, gente, pista: FATOS };
  return [...FRASES, ...FRASES_PERTO].some(([x, tipo, molde]) => { if (!tipo) return t === x; const [a, b] = molde.split('{}'); return t.startsWith(a) && t.endsWith(b) && serve[tipo].includes(t.slice(a.length, t.length - b.length)); });
}
export function fatosDe({ animal, cor }) {
  const l = [LONGA.includes(animal) ? 0 : 1, BICO.includes(animal) ? 2 : 3, ESCURO.includes(cor) ? 4 : 5];
  if (QUENTE.includes(cor)) l.push(6); else if (FRIO.includes(cor)) l.push(7);
  return l;
}
// escolhe de 1 a 3 fatos do culpado que sirvam para pelo menos mais uma pessoa; de preferência, que excluam alguém
export function escolherFatos(J, culpado, ficha) {
  const todos = J.j.map((x) => fatosDe(ficha(x))), ja = new Set([...J.h, ...J.g.map((p) => [p[6]])].map((q) => q[0]));
  const l = embaralhar(fatosDe(ficha(culpado))).map((f) => ({ f, n: todos.filter((q) => q.includes(f)).length })).filter((q) => q.n >= 2);
  l.sort((a, b) => (ja.has(a.f) - ja.has(b.f)) || ((a.n === J.j.length) - (b.n === J.j.length)));
  const uteis = l.filter((q) => q.n < J.j.length);
  return (uteis.length ? uteis : l).slice(0, 1 + sorteio(3)).map((q) => q.f);
}
export function deixarPistas(J, vitima, lista) { // lista: [fato, x, z, andar]
  let u = J.u; const novas = lista.map(([f, x, z, a]) => [++u, f >> 1, x, z, a, '', f, vitima]);
  return { ...J, u, g: [...J.g, ...novas].slice(-9) };
}

export function matar(J, quem, vitima, corpo) {
  const v = vivos(J);
  if (J.f !== 'jogo' || !v.includes(quem) || !v.includes(vitima) || !J.i.includes(quem) || J.i.includes(vitima) || J.iv === quem) return J;
  return conferir({ ...J, v: J.v + 1, es: J.es?.[0] === vitima ? null : J.es, rd: J.rd?.[0] === vitima ? null : J.rd, al: J.cl[vitima] === 'ala' ? [vitima, corpo[0], corpo[1], corpo[5]] : J.al, ...semCarga(J, vitima), xt: semExtintor(J, vitima), rs: largarRadio(J, vitima, corpo[0] + .7, corpo[1] + .3, corpo[5], corpo[2]).rs, ab: mais1(J, J.ab, quem), d: [...J.d, vitima], mt: [...J.mt, [vitima, quem]], c: [...J.c, [vitima, ...corpo]] });
}
export function sair(J, quem) {
  if (!emPartida(J) || J.f === 'fim' || !vivos(J).includes(quem)) return J;
  const p = levando(J, quem), N = { ...J, v: J.v + 1, df: J.df?.[0] === quem ? null : J.df, es: J.es?.includes(quem) ? null : J.es, rd: J.rd?.includes(quem) ? null : J.rd, iv: J.iv === quem ? '' : J.iv, ...semCarga(J, quem), xt: semExtintor(J, quem), rs: voltaRadio(J, quem), d: [...J.d, quem], t: J.i.includes(quem) ? J.t : { ...J.t, [quem]: cheio(J, quem) }, g: p ? J.g.map((q) => (q === p ? dono(q, '') : q)) : J.g };
  return J.f === 'resultado' ? N : conferir(N);
}
export function reunir(J, quem, corpo = null) {
  if (J.f !== 'jogo' || !vivos(J).includes(quem)) return J;
  if (corpo ? !J.c.some((c) => c[0] === corpo) : !reunioesDe(J, quem)) return J;
  if (!corpo && J.x) return J; // sem botão de emergência durante sabotagem
  return fase(J, 'reuniao', { x: null, l: [], fo: [], xt: [], pg: '', m: [quem, corpo], c: [], z: [], r: null, e: corpo ? J.e : [...J.e, quem] });
}
export function votou(J, quem) { return J.f === 'votos' && vivos(J).includes(quem) && !J.z.includes(quem) ? { ...J, v: J.v + 1, z: [...J.z, quem] } : J; }

// votos: Map de eleitor para id do escolhido, ou '' para pular
export function contar(J, votos) {
  const v = vivos(J), total = new Map(), lista = [];
  for (const q of v) {
    if (!votos.has(q)) continue;
    const a = v.includes(votos.get(q)) ? votos.get(q) : '';
    lista.push([J.o.sec ? '' : q, a]); total.set(a, (total.get(a) || 0) + 1);
  }
  // vai preso o mais votado, com 2 votos ou mais e sem empate; pular só não opina. Com a opção "pul", pular disputa como se fosse alguém
  const pulos = total.get('') || 0, ordem = [...total].filter(([a]) => a).sort((a, b) => b[1] - a[1]), n = ordem[0]?.[1] ?? 0;
  // e: por que ninguém foi preso. 1 empate, 2 poucos votos, 3 pular venceu, 4 ninguém votou em ninguém
  const e = !n ? 4 : ordem[1]?.[1] === n ? 1 : J.o.pul && pulos >= n ? (pulos === n ? 1 : 3) : n < 2 ? 2 : 0, fora = e ? '' : ordem[0][0];
  const ac = J.j.map((q, i) => (J.ac[i] | 0) + (v.includes(q) && !J.i.includes(q) && J.i.includes(votos.get(q)) ? 1 : 0));
  if (J.o.sec) lista.sort((p, q) => (p[1] < q[1] ? -1 : 1)); // nem a ordem conta quem votou
  return fase(J, 'resultado', { ac, r: { l: lista, x: fora, e }, d: fora ? [...J.d, fora] : J.d, y: fora ? [...J.y, fora] : J.y,
    t: fora && J.o.rev && !J.i.includes(fora) ? { ...J.t, [fora]: cheio(J, fora) } : J.t }); // o preso não trava a barra de tarefas
}
// o tempo da fase acabou
export function avancar(J, votos) {
  if (J.f === 'papel') return fase(J, 'jogo');
  if (J.f === 'reuniao') return fase(J, 'votos', { z: [] });
  if (J.f === 'votos') return contar(J, votos);
  if (J.f === 'resultado') { if (progresso(J) >= 1) return fase(J, 'fim', { w: 'tripulacao', q: 'tarefas' }); const w = vencedor(J); return w ? fase(J, 'fim', { w }) : fase(J, 'jogo', { m: null, r: null, z: [] }); }
  if (J.f === 'fim') return fase(J, 'espera', { j: [], i: [], d: [], c: [], e: [], m: null, r: null, z: [], w: '', q: '', t: {}, g: [], h: [], u: 0, y: [], x: null, a: 4, l: [], fo: [], xt: [], rs: radiosEmCasa(J.rs), cx: caixasEmCasa(), pg: '', ab: [], ac: [], cl: {}, mt: [], ex: {} });
  return J;
}
// confere o que chega pela rede antes de usar
export function valido(J) {
  const l = (x, n = 20) => Array.isArray(x) && x.length <= n, t = (x) => l(x) && x.every((y) => typeof y === 'string' && y.length < 40);
  return !!J && typeof J === 'object' && Number.isSafeInteger(J.v) && Number.isSafeInteger(J.p) && Number.isSafeInteger(J.k)
    && ['espera', 'papel', 'jogo', 'reuniao', 'votos', 'resultado', 'fim'].includes(J.f) && Number.isFinite(J.s)
    && t(J.j) && t(J.i) && t(J.d) && l(J.e, 90) && J.e.every((y) => typeof y === 'string') && t(J.z) && l(J.c) && J.c.every((c) => l(c) && typeof c[0] === 'string' && c.slice(1).every(Number.isFinite))
    && (J.m === null || (l(J.m) && typeof J.m[0] === 'string')) && (J.r === null || (typeof J.r === 'object' && l(J.r.l) && J.r.l.every((x) => t(x) && x.length === 2) && typeof J.r.x === 'string'))
    && !!J.t && typeof J.t === 'object' && Object.values(J.t).every(Number.isInteger) && l(J.g) && J.g.every((p) => l(p) && p.length === 8 && p.slice(0, 5).every(Number.isFinite) && typeof p[5] === 'string' && Number.isInteger(p[6]) && typeof p[7] === 'string')
    && l(J.h) && J.h.every((q) => l(q) && Number.isInteger(q[0]) && typeof q[1] === 'string') && Number.isSafeInteger(J.u)
    && l(J.ab) && l(J.ac) && [...J.ab, ...J.ac].every(Number.isInteger) && t(J.y) && t(J.l) && l(J.fo) && J.fo.every((f) => l(f) && typeof f[0] === 'string' && Number.isFinite(f[1]) && Number.isFinite(f[2])) && l(J.xt) && J.xt.every((x) => l(x) && Number.isInteger(x[0]) && typeof x[1] === 'string' && x.slice(2).every(Number.isFinite))
    && !!J.cl && typeof J.cl === 'object' && Object.entries(J.cl).every(([k, v]) => k.length < 40 && Object.hasOwn(CLASSES, v)) && ['df', 'es', 'rd', 'nt'].every((k) => J[k] === null || (t(J[k]) && J[k].length === 2)) && typeof J.iv === 'string' && J.iv.length < 40 && (J.al === null || (l(J.al) && J.al.length === 4 && typeof J.al[0] === 'string' && J.al.slice(1).every(Number.isFinite))) && l(J.mt) && J.mt.every((x) => t(x) && x.length === 2)
    && !!J.ex && typeof J.ex === 'object' && Object.values(J.ex).every((x) => l(x) && x.every((e) => l(e) && Number.isInteger(FATOS[e[0]] ? e[0] : NaN) && typeof e[1] === 'string' && Number.isFinite(e[2])))
    && typeof J.pg === 'string' && l(J.cx) && J.cx.length === CAIXAS && J.cx.every((c) => l(c) && c.length === 4 && typeof c[0] === 'string' && c.slice(1).every(Number.isFinite)) && l(J.aa) && J.aa.every(Number.isSafeInteger) && l(J.rs) && J.rs.length === RADIOS && J.rs.every((r) => l(r) && r.length === 8 && typeof r[3] === 'string' && [0, 1, 2, 4, 5, 6, 7].every((k) => Number.isFinite(r[k]))) && Number.isSafeInteger(J.xn) && (J.x === null || (l(J.x) && J.x.length === 4 && Number.isSafeInteger(J.x[0]) && ['luz', 'oxi', 'grav'].includes(J.x[1]) && typeof J.x[2] === 'string' && Number.isInteger(J.x[3])))
    && !!J.o && (J.a === 2 || J.a === 4 || MAPA_A.indexOf(J.a) > 0) && Object.keys(OPCOES).every((k) => Number.isFinite(J.o[k]));
}
