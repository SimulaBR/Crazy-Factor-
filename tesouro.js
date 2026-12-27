// Caça ao tesouro: a ilha (relevo, obstáculos, lugares) e as regras. O celular e o servidor usam este mesmo arquivo.
export const CORRER = 3.7, COM_BAU = 2.7, RAIO = .5, ALCANCE_TACO = 2.3, ESPERA_TACO = 1.3, TONTO = 3.2, IMUNE = 4, CAVA = 2.6, ACHA = 2.4, SAIDA = 8, TEMPO = 720, FINAL = 60, DESCIDA = 9, FIM = 45, VER = 72, SINAL = 34, BURACOS = 48, EQUIPE = 4, CABE = 16;
export const FRASES = ['Achei!', 'Venham aqui', 'Cuidado!', 'Me ajuda', 'Vamos sair', 'Vou cavar aqui', 'Boa!', 'Obrigado'];
const PI2 = Math.PI * 2, gauss = (x, z, cx, cz, r) => Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r)), liso = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const sorteador = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// ---------- relevo: uma conta só, sem arquivo. Nível do mar = 0
export const CAVERNA = { x0: 14, x1: 46, z: 32, l: 3.4, chao: 2.3 }, MORRO = { x: 24, z: -28 }, RUINAS = { x: -36, z: -20, r: 17 }, FLORESTA = { x: -22, z: 32, r: 25 }, LAGOA = { x: -4, z: 4, r: 10 };
const borda = (a) => 72 + Math.sin(a * 3 + .6) * 5 + Math.sin(a * 5 + 2) * 3.4 + Math.sin(a * 8) * 1.6;
export function altura(x, z) {
  const d = Math.hypot(x, z), e = borda(Math.atan2(z, x)) - d; // quanto falta até a beira
  let h = -3 + 3.9 * liso(-9, 6, e) + 1.5 * liso(8, 26, e) + (Math.sin(x * .11 + 1) * Math.cos(z * .09) + Math.sin(x * .05 - z * .07)) * .55 * liso(4, 18, e);
  h += 15 * gauss(x, z, MORRO.x, MORRO.z, 19); h -= 3.6 * gauss(x, z, LAGOA.x, LAGOA.z, 7.5);
  { const k = liso(RUINAS.r + 6, RUINAS.r - 3, Math.hypot(x - RUINAS.x, z - RUINAS.z)); h += (3.1 - h) * k; }
  { const c = CAVERNA, dx = Math.max(c.x0 - x, 0, x - c.x1), dz = Math.abs(z - c.z), serra = 8.5 * Math.exp(-(dx * dx) / 40 - (Math.max(0, dz - 4) ** 2) / 46); h += serra * liso(c.l, c.l + 1.3, dz); if (dz < c.l + 1.3 && dx < 12) { const k = (1 - liso(c.l, c.l + 1.3, dz)) * liso(12, 4, dx); h += (c.chao - h) * k; } }
  return h;
}
export const naCaverna = (x, z) => x > CAVERNA.x0 && x < CAVERNA.x1 && Math.abs(z - CAVERNA.z) < CAVERNA.l + .6;
export const LUGARES = [['caverna', 'na caverna', (x, z) => x > CAVERNA.x0 - 6 && x < CAVERNA.x1 + 6 && Math.abs(z - CAVERNA.z) < 11], ['ruinas', 'nas ruínas', (x, z) => Math.hypot(x - RUINAS.x, z - RUINAS.z) < RUINAS.r + 2], ['morro', 'no morro', (x, z) => Math.hypot(x - MORRO.x, z - MORRO.z) < 19], ['floresta', 'na floresta', (x, z) => Math.hypot(x - FLORESTA.x, z - FLORESTA.z) < FLORESTA.r], ['lagoa', 'perto da lagoa', (x, z) => Math.hypot(x - LAGOA.x, z - LAGOA.z) < 15]];
export const NOMES = { caverna: 'Caverna', ruinas: 'Ruínas', morro: 'Morro', floresta: 'Floresta', lagoa: 'Lagoa', praia: 'Praia', campo: 'Campo' };
export const lugarDe = (x, z) => LUGARES.find(([, , f]) => f(x, z))?.[0] ?? (borda(Math.atan2(z, x)) - Math.hypot(x, z) < 15 ? 'praia' : 'campo');
export const ondeFica = (k) => LUGARES.find(([a]) => a === k)?.[1] ?? (k === 'praia' ? 'na praia' : 'no campo');

// ---------- saídas: pontos na praia, bem espalhados
export const saidas = (n) => Array.from({ length: n }, (_, i) => { const a = i / n * PI2 + .35; let r = 80; while (r > 40 && altura(Math.cos(a) * r, Math.sin(a) * r) < .75) r -= .5; return { x: Math.cos(a) * r, z: Math.sin(a) * r, a }; });
// ---------- obstáculos, sempre iguais: [tipo, x, z, raio, tamanho, giro]
export const COISAS = (() => {
  const r = sorteador(20261), l = [], livre = (x, z, q) => l.every((o) => Math.hypot(o[1] - x, o[2] - z) > o[3] + q) && !(x > CAVERNA.x0 - 10 && x < CAVERNA.x1 + 10 && Math.abs(z - CAVERNA.z) < CAVERNA.l + 2.4), ruim = (x, z) => Math.hypot(x - RUINAS.x, z - RUINAS.z) < RUINAS.r - 2;
  const tenta = (n, tipo, onde, raio, tam, folga = 1.4) => { let k = 0; for (let i = 0; i < n * 14 && k < n; i++) { const [x, z] = onde(), h = altura(x, z), t = tam[0] + r() * (tam[1] - tam[0]); if (!livre(x, z, raio * t + folga) || (h < .35)) continue; l.push([tipo, x, z, raio * t, t, r() * PI2]); k++; } };
  // ruínas: colunas em roda e pedaços de parede
  for (let i = 0; i < 10; i++) if (i % 4 !== 3) { const a = i / 10 * PI2; l.push(['coluna', RUINAS.x + Math.cos(a) * 9, RUINAS.z + Math.sin(a) * 9, .62, i % 3 ? 1 : .55, a]); }
  l.push(['altar', RUINAS.x, RUINAS.z, 1.7, 1, 0]); for (const [x, z] of [[-13, -4], [-12, 6], [12, -7], [5, 13], [-4, -13.5]]) l.push(['bloco', RUINAS.x + x, RUINAS.z + z, 1.25, 1, Math.atan2(x, z)]);
  for (const [x, z] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]]) l.push(['poste', MORRO.x + x, MORRO.z + z, .24, 1, 0]); // mirante
  l.push(['barco', 58, -14, 2.5, 1, .7]); l.push(['barco2', 61.5, -10.5, 1.9, 1, .7]); l.push(['fogueira', -60, 14, .8, 1, 0]); l.push(['tenda', -56.5, 10.5, 1.9, 1, .9]); l.push(['tenda', -57.5, 19, 1.9, 1, 2.4]);
  const roda = (c, q) => () => { const a = r() * PI2, d = Math.sqrt(r()) * q; return [c.x + Math.cos(a) * d, c.z + Math.sin(a) * d]; };
  tenta(74, 'arvore', roda(FLORESTA, FLORESTA.r - 2), .42, [.85, 1.35], 1.3);
  tenta(46, 'palmeira', () => { const a = r() * PI2, d = borda(a) - 5 - r() * 11; return [Math.cos(a) * d, Math.sin(a) * d]; }, .32, [.85, 1.25], 2);
  tenta(34, 'arvore', () => { let p; do p = roda({ x: 0, z: 0 }, 52)(); while (ruim(...p)); return p; }, .42, [.8, 1.25], 2.4);
  tenta(40, 'pedra', () => { let p; do p = roda({ x: 0, z: 0 }, 66)(); while (ruim(...p)); return p; }, 1, [.5, 1.7], 1.3);
  tenta(60, 'moita', () => { let p; do p = roda({ x: 0, z: 0 }, 60)(); while (ruim(...p)); return p; }, 0, [.7, 1.3], .9); // só enfeite: não segura ninguém
  return l;
})();
const CASA = 6, grade = new Map(), chaveG = (x, z) => `${Math.floor(x / CASA)},${Math.floor(z / CASA)}`; for (const o of COISAS) if (o[3] > 0) { const k = chaveG(o[1], o[2]); if (!grade.has(k)) grade.set(k, []); grade.get(k).push(o); }
const perto = (x, z) => { const l = []; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) l.push(...(grade.get(chaveG(x + i * CASA, z + j * CASA)) ?? [])); return l; };
export const solidoEm = (x, z, folga = RAIO) => perto(x, z).some((o) => Math.hypot(o[1] - x, o[2] - z) < o[3] + folga);
// anda de p até p + (dx, dz): contorna obstáculo, não entra no mar fundo nem sobe barranco
export function andar(p, dx, dz) {
  const q = { x: p.x + dx, z: p.z + dz }, d = Math.hypot(dx, dz) || 1e-6, h0 = altura(p.x, p.z), pode = (x, z) => { const h = altura(x, z); return h > -.75 && h - h0 < Math.max(.08, 1.25 * d); };
  for (let k = 0; k < 2; k++) for (const o of perto(q.x, q.z)) { const ax = q.x - o[1], az = q.z - o[2], l = Math.hypot(ax, az), m = o[3] + RAIO; if (l < m && l > 1e-5) { q.x = o[1] + ax / l * m; q.z = o[2] + az / l * m; } }
  if (pode(q.x, q.z)) { p.x = q.x; p.z = q.z; return true; } if (pode(q.x, p.z) && !solidoEm(q.x, p.z, RAIO - .05)) { p.x = q.x; return true; } if (pode(p.x, q.z) && !solidoEm(p.x, q.z, RAIO - .05)) { p.z = q.z; return true; } return false;
}

// ---------- a partida
const sorte = (n) => { const lim = Math.floor(2 ** 32 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; }, frac = () => sorte(1e6) / 1e6, arred = (v) => Math.round(v * 100) / 100, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const enterrar = (longe) => { for (let k = 0; ; k++) { const a = frac() * PI2, d = Math.sqrt(frac()) * 66, x = Math.cos(a) * d, z = Math.sin(a) * d, h = altura(x, z); if (h > .7 && h < 14.5 && !solidoEm(x, z, 1.7) && (k > 9000 || longe(x, z, k))) return { x: arred(x), z: arred(z) }; } };
export function criarTesouro({ tempo = TEMPO } = {}) {
  const outros = new Map(), eventos = []; let J = { f: 'espera', p: 0, d: [], y: [], c: [], j: [], w: '', q: '' }, fim = 0, agora = 0, baus = [], moedas = [], buracos = [], encerrado = false, nEv = 0;
  const bots = [], anunciar = (t, x = '') => { eventos.push({ i: ++nEv, t, x }); if (eventos.length > 8) eventos.shift(); };
  const fase = (f, s) => { J = { ...J, f, p: J.p + 1 }; fim = agora + s; };
  const pessoa = (id, { nome, animal, cor, eq = 0, bot = false }) => { const o = { id, nome, animal, cor, eq, bot, pos: { x: 0, z: 0 }, x: 0, z: 0, r: 0, st: 'livre', t: 0, bau: -1, mo: 0, taco: 0, imune: 0, folga: 1, ligado: bot, negados: 0, fala: null, golpe: 0, cor0: cor }; outros.set(id, o); return o; };
  const vivo = (o) => o.st !== 'fora', solta = (o, tudo) => { // caiu: o baú e metade das moedas ficam no chão
    if (o.bau >= 0) { const b = baus[o.bau]; b.st = 'chao'; b.q = ''; b.x = arred(o.x); b.z = arred(o.z); b.livre = agora + (tudo ? .6 : 0); b.so = 0; o.bau = -1; }
    if (tudo && o.mo > 0) { const v = Math.ceil(o.mo / 2); o.mo -= v; const a = frac() * PI2, x = o.x + Math.cos(a) * 1.4, z = o.z + Math.sin(a) * 1.4; moedas.push({ i: ++nEv, x: arred(altura(x, z) > -.4 ? x : o.x), z: arred(altura(x, z) > -.4 ? z : o.z), v, st: 'chao', livre: agora + 1 }); }
  };
  const pega = (o, k) => { const b = baus[k]; if (!b || b.st !== 'chao' || o.bau >= 0 || o.st !== 'livre' || agora < (b.livre ?? 0) || (o.eq !== b.de && agora < (b.so ?? 0)) || dist(o, b) > 2.4) return; b.st = 'mao'; b.q = o.id; o.bau = k; };
  const cavou = (o) => {
    buracos.push([arred(o.x + Math.sin(o.r) * .9), arred(o.z + Math.cos(o.r) * .9)]); if (buracos.length > BURACOS) buracos.shift();
    const k = baus.findIndex((b) => b.st === 'enterrado' && dist(b, o) < ACHA);
    if (k >= 0) { const b = baus[k], n = baus.filter((q) => q.st !== 'enterrado').length + 1; Object.assign(b, { st: 'chao', livre: 0, achou: n, de: o.eq, so: agora + 1.5 }); const l = ondeFica(lugarDe(b.x, b.z)); if (n === 1) anunciar('achou', l); else { anunciar('ultimo', l); J = { ...J, q: 'ultimo' }; if (J.f === 'jogo') fase('final', FINAL); } return; }
    const m = moedas.find((q) => q.st === 'enterrado' && dist(q, o) < ACHA); if (m) { m.st = 'pego'; o.mo += m.v; o.achado = { i: ++nEv, v: m.v }; } else o.achado = { i: ++nEv, v: 0 };
  };
  const bate = (o) => {
    if (o.st !== 'livre' || o.bau >= 0 || agora < o.taco) return; o.taco = agora + ESPERA_TACO; o.golpe++; let alvo = null, d = ALCANCE_TACO;
    for (const q of outros.values()) { if (q === o || q.eq === o.eq || !vivo(q) || q.st === 'tonto' || agora < q.imune) continue; const l = dist(o, q), a = Math.atan2(q.x - o.x, q.z - o.z); if (l < d && (l < .9 || Math.cos(a - o.r) > .35)) { d = l; alvo = q; } }
    if (alvo) { solta(alvo, true); alvo.st = 'tonto'; alvo.t = agora + TONTO; alvo.imune = agora + TONTO + IMUNE; }
  };
  function sai(o) { // terminou de usar a pedra
    if (o.bau >= 0) { const b = baus[o.bau]; b.st = 'salvo'; b.eq = o.eq; b.q = ''; o.bau = -1; anunciar('salvou', String(o.eq)); } o.st = 'fora'; o.saiu = true; J = { ...J, d: [...J.d, o.id] };
  }
  function pedir(o, t, a) {
    if ((J.f !== 'jogo' && J.f !== 'final') || !vivo(o)) return;
    if (t === 'parar') { if (o.st === 'cava' || o.st === 'sai') o.st = 'livre'; return; } if (o.st !== 'livre') return;
    if (t === 'cavar' && o.bau < 0) { o.st = 'cava'; o.t = agora + CAVA; } else if (t === 'sair') { o.st = 'sai'; o.t = agora + SAIDA; } else if (t === 'taco') bate(o); else if (t === 'pegar') pega(o, a | 0); else if (t === 'soltar') solta(o, false);
  }
  const num = (v, a, b, p) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : p);
  // o celular diz onde está; só vale se dava para chegar lá
  function posicao(o, p) {
    const x = num(p[0], -90, 90, o.x), z = num(p[1], -90, 90, o.z), r = num(p[2], -7, 7, o.r), jog = J.f === 'jogo' || J.f === 'final'; if (!jog || o.st === 'fora') return; o.r = r; if (o.st !== 'livre') return;
    const d = Math.hypot(x - o.x, z - o.z); if (d < .002) return; const dh = altura(x, z) - altura(o.x, o.z); if (d <= o.folga && altura(x, z) > -.95 && dh < Math.max(.5, d * 1.9) && !solidoEm(x, z, RAIO - .3)) { o.folga -= d; o.x = x; o.z = z; } else { o.negados++; if (agora - (o.volto ?? -9) > .5) { o.volto = agora; o.volta = [arred(o.x), arred(o.z)]; } }
  }
  // ---------- bonecos: passeiam, cavam, brigam pelo baú e fogem com ele
  function pensar(o, dt) {
    if (o.st !== 'livre') return; const meu = o.bau >= 0, vai = (x, z) => { o.alvo = { x, z }; o.ate = agora + 14; };
    if (meu) { if (!o.fuga) o.fuga = agora + 4 + frac() * 6; let d = 99; for (const q of outros.values()) if (q.eq !== o.eq && vivo(q)) d = Math.min(d, dist(o, q)); if (agora > o.fuga && d > 13) { o.st = 'sai'; o.t = agora + SAIDA; return; } } else o.fuga = 0;
    if (J.f === 'final' && !meu && fim - agora < 24 + o.ri * 12 && !baus.some((b) => b.st === 'chao' && dist(b, o) < 12)) { o.st = 'sai'; o.t = agora + SAIDA; return; }
    let caca = null; if (!meu) { const k = baus.findIndex((b) => b.st === 'chao' && dist(b, o) < 24), b = baus[k]; if (b) { if (dist(b, o) < 1.9) return pega(o, k); caca = b; } else for (const q of outros.values()) if (q.bau >= 0 && q.eq !== o.eq && dist(q, o) < 22) caca = q; }
    if (caca?.id) { if (dist(o, caca) < ALCANCE_TACO - .5 && agora > (o.mira ?? 0)) { o.mira = agora + 1.6 + frac() * 1.8; o.r = Math.atan2(caca.x - o.x, caca.z - o.z); bate(o); return; } }
    if (caca) o.alvo = { x: caca.x, z: caca.z, c: 1 }; else if (!o.alvo || o.alvo.c || agora > o.ate || dist(o, o.alvo) < 1) {
      if (o.alvo && !o.alvo.c && dist(o, o.alvo) < 1 && !meu && o.cavar) { o.cavar = false; o.st = 'cava'; o.t = agora + CAVA + frac(); return; }
      const lider = [...outros.values()].find((q) => q.eq === o.eq && vivo(q)); o.cavar = frac() < .5; let p = null;
      const b = baus.find((q) => q.st === 'enterrado'); // com o tempo, os bonecos vão chegando mais perto
      const sabe = Math.max(0, Math.min(1, (agora - o.nasceu - 200) / 480)); if (b && !meu && frac() < sabe * .55) { const e = frac() * (17 - 9 * sabe), a = frac() * PI2; p = { x: b.x + Math.cos(a) * e, z: b.z + Math.sin(a) * e }; o.cavar = true; }
      else if (lider !== o && frac() < .75) { const a = frac() * PI2; p = { x: lider.x + Math.cos(a) * 7, z: lider.z + Math.sin(a) * 7 }; } else p = enterrar(() => true); vai(p.x, p.z);
    }
    const a = Math.atan2(o.alvo.x - o.x, o.alvo.z - o.z), v = (meu ? COM_BAU : CORRER * (caca ? .97 : .8)) * dt, x = o.x, z = o.z; let g = a + (agora < (o.desvia ?? 0) ? o.lado * 1.1 : 0); andar(o, Math.sin(g) * v, Math.cos(g) * v); const foi = Math.hypot(o.x - x, o.z - z); o.r += Math.atan2(Math.sin(g - o.r), Math.cos(g - o.r)) * Math.min(1, dt * 9);
    if (foi < v * .4) { o.preso = (o.preso ?? 0) + dt; if (o.preso > .25 && agora > (o.desvia ?? 0)) { o.lado = frac() < .5 ? -1 : 1; o.desvia = agora + .8 + frac(); } if (o.preso > 4) { o.alvo = null; o.preso = 0; } } else o.preso = Math.max(0, (o.preso ?? 0) - dt * .5);
  }
  function passo(dt) {
    if (encerrado) return; agora += dt; const l = [...outros.values()];
    for (const o of l) { o.folga = Math.min(3.2, o.folga + (o.bau >= 0 ? COM_BAU : CORRER) * 1.18 * dt); if (o.st === 'tonto' && agora >= o.t) o.st = 'livre'; else if (o.st === 'cava' && agora >= o.t) { o.st = 'livre'; if (J.f === 'jogo' || J.f === 'final') cavou(o); } else if (o.st === 'sai' && agora >= o.t) sai(o); }
    if (J.f === 'jogo' || J.f === 'final') {
      for (const o of bots) if (vivo(o)) pensar(o, dt);
      for (const m of moedas) if (m.st === 'chao' && agora > m.livre) { const o = l.find((q) => q.st === 'livre' && Math.hypot(q.x - m.x, q.z - m.z) < 1.2); if (o) { m.st = 'pego'; o.mo += m.v; o.achado = { i: ++nEv, v: m.v }; } }
      const gente = l.filter((o) => !o.bot); if ((gente.length ? gente : l).every((o) => !vivo(o))) return acabar('todos'); if (agora >= fim) return acabar(J.f === 'final' ? 'ultimo' : 'tempo');
    } else if (agora >= fim) { if (J.f === 'descida') { fase('jogo', tempo); anunciar('comecou'); } else if (J.f === 'fim') encerrado = true; }
    for (const o of l) { o.pos.x = o.x; o.pos.z = o.z; }
  }
  function acabar(q) { for (const o of outros.values()) if (o.bau >= 0) { baus[o.bau].st = 'perdido'; o.bau = -1; } J = { ...J, q, w: 'fim' }; fase('fim', FIM); }
  // quem saiu leva a parte dele de cada baú que a equipe tirou da ilha, mais as moedas que juntou
  function resumo() { return [...outros.values()].map((o) => { const n = [...outros.values()].filter((q) => q.eq === o.eq).length, meus = baus.filter((b) => b.st === 'salvo' && b.eq === o.eq); return { id: o.id, nome: o.nome, eq: o.eq, bot: o.bot, saiu: !!o.saiu, moedas: o.saiu ? meus.reduce((s, b) => s + Math.floor(b.v / n), 0) + o.mo : 0, frag: o.saiu ? meus.length : 0, baus: meus.length }; }); }
  const publico = () => ({ f: J.f, s: arred(Math.max(0, fim - agora)), q: J.q, b: baus.filter((b) => b.st === 'chao' || b.st === 'mao' || b.st === 'salvo').map((b) => [baus.indexOf(b), b.st, b.st === 'chao' ? b.x : 0, b.st === 'chao' ? b.z : 0, b.q ?? '', b.eq ?? -1, b.achou ?? 0]), m: moedas.filter((m) => m.st === 'chao').map((m) => [m.i, m.x, m.z]), h: buracos, e: eventos, ...(J.f === 'fim' ? { r: resumo() } : {}) });
  // força do detector, de 0 a 5: só o número, nunca o lugar
  const sinal = (o) => { if (!vivo(o)) return 0; let d = 1e9; for (const b of baus) if (b.st === 'enterrado') d = Math.min(d, dist(b, o)); return d < ACHA - .3 ? 5 : d < 6 ? 4 : d < 12 ? 3 : d < 21 ? 2 : d < SINAL ? 1 : 0; };
  function pacote(id) {
    const o = outros.get(id); if (!o) return null; const e = o.env ??= { l: new Map(), g: '', eu: '' }, r = {}, l = [], olho = o.st === 'fora' ? [...outros.values()].find((q) => q.eq === o.eq && vivo(q)) ?? o : o;
    for (const q of outros.values()) { if (q === o) continue; let a = e.l.get(q.id); const x = {}, novo = !a; if (novo) { e.l.set(q.id, a = {}); }
      const some = q.st === 'fora' || (q.eq !== o.eq && dist(olho, q) > VER && q.bau < 0), v = some ? { oc: 1, st: q.st } : { oc: 0, p: [arred(q.x), arred(q.z), arred(q.r)], st: q.st, bau: q.bau, go: q.golpe, off: q.ligado ? 0 : 1 }; Object.assign(v, { n: q.nome, an: q.animal, c: q.cor, eq: q.eq }); if (q.fala) v.m = [q.fala.i, q.fala.k];
      for (const k in v) { const s = JSON.stringify(v[k]); if (a[k] !== s) { a[k] = s; x[k] = v[k]; } } if (Object.keys(x).length) l.push([q.id, x]); }
    if (l.length) r.l = l; const p = publico(), g = JSON.stringify({ ...p, s: 0 }); if (e.g !== g || agora - (e.em ?? -9) > 5) { e.g = g; e.em = agora; r.g = p; }
    const m = { st: o.st, t: o.st === 'livre' ? 0 : arred(Math.max(0, o.t - agora)), bau: o.bau, mo: o.mo, si: sinal(o), im: agora < o.imune ? 1 : 0, eq: o.eq, ac: o.achado ?? null }, s = JSON.stringify({ ...m, t: 0 }); if (e.eu !== s) { e.eu = s; r.eu = m; } if (o.volta) { r.lu = o.volta; o.volta = null; }
    return Object.keys(r).length ? r : null;
  }
  function comecar() { // equipes em praias diferentes, tesouros longe de todo mundo e longe um do outro
    const eqs = [...new Set([...outros.values()].map((o) => o.eq))].sort((a, b) => a - b), s = saidas(Math.max(eqs.length, 4)), giro = sorte(s.length), lugar = new Map(eqs.map((e, i) => [e, s[(Math.floor(i * s.length / eqs.length) + giro) % s.length]]));
    for (const e of eqs) [...outros.values()].filter((o) => o.eq === e).forEach((o, i, l) => { const p = lugar.get(e), a = p.a + Math.PI / 2, k = (i - (l.length - 1) / 2) * 1.7; let x = p.x + Math.cos(a) * k, z = p.z + Math.sin(a) * k; for (let t = 0; t < 30 && (solidoEm(x, z, RAIO + .1) || altura(x, z) < .4); t++) { x -= Math.cos(p.a) * .6; z -= Math.sin(p.a) * .6; } Object.assign(o, { x: arred(x), z: arred(z), r: Math.atan2(-x, -z), nasceu: DESCIDA, ri: frac(), volta: [arred(x), arred(z)] }); });
    const ps = [...lugar.values()], longe = (x, z) => ps.every((p) => Math.hypot(p.x - x, p.z - z) > 26), ls = Object.keys(NOMES), l1 = ls[sorte(7)], l2 = ls[sorte(7)], a = enterrar((x, z, k) => (k > 2500 || lugarDe(x, z) === l1) && longe(x, z)), b = enterrar((x, z, k) => (k > 2500 || lugarDe(x, z) === l2) && longe(x, z) && Math.hypot(a.x - x, a.z - z) > 42); baus = [a, b].map((p) => ({ ...p, st: 'enterrado', v: 200 + sorte(7) * 50 }));
    moedas = Array.from({ length: 34 }, () => ({ i: ++nEv, ...enterrar((x, z) => baus.every((q) => Math.hypot(q.x - x, q.z - z) > 5)), v: 5 + sorte(4) * 5, st: 'enterrado' })); J = { ...J, j: [...outros.keys()] }; fase('descida', DESCIDA); return true;
  }
  return {
    get J() { return J; }, get encerrado() { return encerrado; }, outros, get baus() { return baus; }, get moedas() { return moedas; }, get agora() { return agora; }, pacote, passo, comecar, resumo, pedir, regras() {}, livre() {}, acabar, get resta() { return fim - agora; },
    pessoa(id, q) { pessoa(id, q); }, boneco(n, q) { bots.push(pessoa(`b${n}`, { ...q, bot: true })); },
    receber(id, d) { const o = outros.get(id); if (!o || o.bot || !d || typeof d !== 'object') return; if (Array.isArray(d.p)) posicao(o, d.p); if (Array.isArray(d.q)) for (const q of d.q.slice(-4)) { const n = num(q?.n, 0, 1e9, 0); if (n <= (o.pn ?? 0)) continue; o.pn = n; if (q.t === 'fala') { if (Number.isInteger(q.a) && FRASES[q.a] && agora - (o.falou ?? -9) > .8) { o.falou = agora; o.fala = { i: (o.fala?.i ?? 0) + 1, k: q.a }; } } else pedir(o, String(q.t), q.a); } },
    ligar(id, v) { const o = outros.get(id); if (!o) return; o.ligado = v; if (v) { o.env = null; o.pn = 0; o.volta = [arred(o.x), arred(o.z)]; if (o.achado) o.achado = null; } else if (o.st === 'sai' || o.st === 'cava') o.st = 'livre'; },
    abandonar(id) { const o = outros.get(id); if (!o || !vivo(o) || J.f === 'fim') return; solta(o, false); o.st = 'fora'; o.foi = true; o.saiu = false; J = { ...J, d: [...J.d, id] }; },
    guardar() { return { J, fim: fim - agora, agora, baus, moedas, buracos, nEv, eventos, gente: [...outros.values()].map(({ env, pos, ...o }) => ({ ...o, t: o.t - agora, taco: 0, imune: o.imune - agora })) }; },
    voltar(g) { agora = g.agora; J = g.J; fim = agora + Math.max(10, g.fim); baus = g.baus; moedas = g.moedas; buracos = g.buracos; nEv = g.nEv; eventos.push(...g.eventos); for (const q of g.gente) { const o = { ...q, pos: { x: q.x, z: q.z }, t: agora + q.t, imune: agora + q.imune, folga: 1, ligado: q.bot, pn: 0 }; outros.set(o.id, o); if (o.bot) bots.push(o); } },
  };
}
