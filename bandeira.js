// Pega a bandeira: a arena, os quatro elementos e as regras. O celular e o servidor usam este mesmo arquivo.
export const CORRER = 4.5, COM_BAND = 3.5, RAIO = .45, TONTO = 4, IMUNE = 2, TEMPO = 480, OURO = 60, FINAL = 60, ESCOLHA = 20, FIM = 40, PONTOS = 3, VIDA = 100, SARA = 5, VOLTA_SO = 20, ALCANCE = 30, MIRA = 26, CONE = .62, SAIDA = 1, ALCANCE_TACO = 0, ESPERA_TACO = 1, MIN_TIME = 4;
export const FRASES = ['Eu ataco!', 'Eu defendo!', 'Peguei a bandeira!', 'Me protege!', 'Recuperem a nossa!', 'Cuidado!', 'Boa!', 'Obrigado'];
const PI2 = Math.PI * 2, giro = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// bola: dano, espera, vel. escudo: dura, espera. impulso: dura, vezes a corrida, espera. onda: raio, dano, espera
export const ELEMENTOS = [
  { k: 'fogo', nome: 'Fogo', jeito: 'O atacante', cor: '#ff7a1f', bola: { dano: 50, espera: 1.05, vel: 17 }, escudo: { dura: 3, espera: 9 }, impulso: { dura: .5, vezes: 2.3, espera: 7 }, onda: { raio: 4.6, dano: 45, espera: 14 }, diz: ['Bola: derruba com 2 acertos', 'Escudo: queima quem encosta', 'Impulso: deixa um rastro de fogo', 'Onda: explosão em volta'] },
  { k: 'gelo', nome: 'Gelo', jeito: 'O defensor', cor: '#6fdcff', bola: { dano: 34, espera: .72, vel: 19 }, escudo: { dura: 5, espera: 10 }, impulso: { dura: .75, vezes: 1.95, espera: 7 }, onda: { raio: 5, dano: 25, espera: 12 }, diz: ['Bola: deixa lento', 'Escudo: parede que fecha a passagem', 'Impulso: deixa o chão gelado', 'Onda: congela quem está perto'] },
  { k: 'raio', nome: 'Raio', jeito: 'O caçador', cor: '#ffe04a', bola: { dano: 25, espera: .55, vel: 31 }, escudo: { dura: 1.7, espera: 8 }, impulso: { dura: 0, vezes: 1, espera: 7 }, onda: { raio: 6, dano: 20, espera: 13 }, diz: ['Bola: a mais rápida', 'Escudo: devolve a bola', 'Impulso: some e aparece à frente', 'Onda: desliga os poderes por 2 s'] },
  { k: 'vento', nome: 'Vento', jeito: 'O corredor', cor: '#7dffb0', bola: { dano: 34, espera: .8, vel: 19 }, escudo: { dura: 3, espera: 9 }, impulso: { dura: .8, vezes: 2.1, espera: 7 }, onda: { raio: 6.4, dano: 15, espera: 13 }, diz: ['Bola: empurra para trás', 'Escudo: protege quem está ao lado', 'Impulso: o mais longo, com salto', 'Onda: joga todo mundo longe'] }];
export const PODERES = ['bola', 'escudo', 'impulso', 'onda'], limiteDe = (n) => (n <= 4 ? 2 : 3), PISCA = 6.5, PAREDE = 2.3, BOLHA = 1.15, BOLHA_VENTO = 3.4;

// ---------- arena, igual para os dois lados: quem gira 180 graus vê o mesmo lugar
export const LX = 39, LZ = 23, BASES = [{ x: -32, z: 0, r: 0 }, { x: 32, z: 0, r: 0 }];
export const PLATOS = [ // plataforma: x0, x1, z0, z1, altura; rampas nas pontas de x com o comprimento dado
  { x0: -6, x1: 6, z0: -4.5, z1: 4.5, h: 2, l: 7 }, { x0: -13, x1: 13, z0: 14.5, z1: 20, h: 2.4, l: 8 }, { x0: -13, x1: 13, z0: -20, z1: -14.5, h: 2.4, l: 8 }, { x0: -35, x1: -29, z0: -4, z1: 4, h: .7, l: 3 }, { x0: 29, x1: 35, z0: -4, z1: 4, h: .7, l: 3 }];
export const altura = (x, z) => { let h = 0; for (const p of PLATOS) { if (z < p.z0 || z > p.z1) continue; const f = x < p.x0 ? p.x0 - x : x > p.x1 ? x - p.x1 : 0; if (f < p.l) h = Math.max(h, p.h * (1 - f / p.l)); } return h; };
export const CAIXAS = []; // [x, z, meia largura, meia profundidade, altura, tipo]
{ const p = (x, z, a, b, h, t = 'caixa') => { const v = new Set(); for (const [i, j] of [[1, 1], [-1, -1], [1, -1], [-1, 1]]) { const k = `${x * i},${z * j}`; if (v.has(k)) continue; v.add(k); CAIXAS.push([x * i, z * j, a, b, h, t]); } };
  p(21, 6.6, 1.3, .7, 1.7); p(17.5, 10.8, .8, 1.5, 1.7); p(25.5, 12, 1.5, .75, 1.7); p(12.5, 8.2, .75, .75, 3.2, 'pilar'); p(27.5, 19, .9, .9, 3.2, 'pilar'); p(0, 9.4, 2, .6, 1.5, 'barra'); p(31, 9.2, .7, 1.7, 1.7); p(0, 17.2, 1.1, .7, 1.4); p(8, 15.2, .8, .35, 1.2, 'barra'); p(17.2, 0, .6, 1.5, 1.7); p(3.4, 3.2, .7, .5, 1.2, 'barra'); }
const caixaEm = (x, z, f, y = -9) => CAIXAS.some(([a, b, m, n, h]) => { const dx = Math.max(0, Math.abs(x - a) - m), dz = Math.max(0, Math.abs(z - b) - n); return dx * dx + dz * dz < f * f + 1e-9 && y < altura(a, b) + h; }), fora = (x, z, f) => Math.abs(x) > LX - f || Math.abs(z) > LZ - f || Math.abs(x) + Math.abs(z) > LX + LZ - 9 - f * 1.4;
const noMuro = (x, z, f, m) => { const s = Math.sin(m.a), c = Math.cos(m.a), dx = x - m.x, dz = z - m.z, l = dx * c - dz * s, p = dx * s + dz * c; return Math.abs(p) < .3 + f && Math.abs(l) < PAREDE + f; }; // muro: parede de gelo, atravessada na direção a
export const solidoEm = (x, z, f = RAIO, muros = []) => fora(x, z, f) || caixaEm(x, z, f) || muros.some((m) => noMuro(x, z, f, m));
export const tapaEm = (x, z, y) => fora(x, z, 0) ? y < 4 : altura(x, z) > y || caixaEm(x, z, .06, y);
export const vista = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .6); for (let i = 1; i < n; i++) { const t = i / n; if (tapaEm(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, a.y + (b.y - a.y) * t)) return false; } return true; };
export function andar(p, dx, dz, muros = []) { // dá para descer de qualquer beirada, mas só se sobe pela rampa
  const h0 = altura(p.x, p.z), d = Math.hypot(dx, dz) || 1e-6, ux = dx / d, uz = dz / d, preso = muros.length && muros.some((m) => noMuro(p.x, p.z, RAIO - .1, m)), mu = preso ? [] : muros, pode = (x, z, a, b) => !solidoEm(x, z, RAIO, mu) && altura(x, z) - h0 < .12 + d * .5 && altura(x + a * RAIO, z + b * RAIO) - h0 < .45 + d * .5;
  if (pode(p.x + dx, p.z + dz, ux, uz)) { p.x += dx; p.z += dz; return true; } if (Math.abs(dx) > 1e-4 && pode(p.x + dx, p.z, Math.sign(dx), 0)) { p.x += dx; return true; } if (Math.abs(dz) > 1e-4 && pode(p.x, p.z + dz, 0, Math.sign(dz))) { p.z += dz; return true; }
  for (const g of [.7, -.7]) { const s = Math.sin(g), c = Math.cos(g), a = (dx * c - dz * s) * .7, b = (dx * s + dz * c) * .7; if (pode(p.x + a, p.z + b, a / d, b / d)) { p.x += a; p.z += b; return true; } } return false;
}
// ---------- caminho dos bonecos, em malha de 1 metro
const NX = LX * 2, NZ = LZ * 2; let malha = null; const cx = (i) => i + .5 - LX, cz = (j) => j + .5 - LZ, ix = (x) => Math.max(0, Math.min(NX - 1, Math.floor(x + LX))), iz = (z) => Math.max(0, Math.min(NZ - 1, Math.floor(z + LZ)));
export function caminho(p, a, muros, custo) {
  if (!malha) { malha = { l: new Uint8Array(NX * NZ), h: new Float32Array(NX * NZ) }; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { malha.l[j * NX + i] = solidoEm(cx(i), cz(j), RAIO + .02) ? 1 : 0; malha.h[j * NX + i] = altura(cx(i), cz(j)); } }
  const perto = (x, z) => { let m = -1, d = 9; for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) { const u = ix(x) + i, v = iz(z) + j; if (u < 0 || v < 0 || u >= NX || v >= NZ || malha.l[v * NX + u]) continue; const e = Math.hypot(cx(u) - x, cz(v) - z) + Math.abs(malha.h[v * NX + u] - altura(x, z)) * 3; if (e < d) { d = e; m = v * NX + u; } } return m; }, s = perto(p.x, p.z), f = perto(a.x, a.z); if (s < 0 || f < 0) return null;
  const g = new Float32Array(NX * NZ).fill(1e9), de = new Int32Array(NX * NZ).fill(-1), hk = [s], hv = [0], fx = f % NX, fz = (f / NX) | 0; g[s] = 0;
  while (hk.length) {
    const k = hk[0], uk = hk.pop(), uv = hv.pop(), n = hk.length; if (n) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && hv[c + 1] < hv[c]) c++; if (hv[c] >= uv) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = uk; hv[i] = uv; } if (k === f) break;
    const i = k % NX, j = (k / NX) | 0; for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { if (!b && !c) continue; const u = i + c, v = j + b; if (u < 0 || v < 0 || u >= NX || v >= NZ) continue; const q = v * NX + u; if (malha.l[q] || malha.h[q] - malha.h[k] > .42 || (b && c && (malha.l[j * NX + u] || malha.l[v * NX + i] || Math.abs(malha.h[q] - malha.h[k]) > .42 || malha.h[j * NX + u] - malha.h[k] > .42 || malha.h[v * NX + i] - malha.h[k] > .42)) || muros.some((m) => noMuro(cx(u), cz(v), RAIO, m))) continue; const w = g[k] + (b && c ? 1.414 : 1) + (custo ? custo(cx(u), cz(v)) : 0); if (w < g[q] - 1e-4) { g[q] = w; de[q] = k; const z = w + Math.hypot(u - fx, v - fz); let t = hk.length; hk.push(q); hv.push(z); while (t) { const r = (t - 1) >> 1; if (hv[r] <= z) break; hk[t] = hk[r]; hv[t] = hv[r]; t = r; } hk[t] = q; hv[t] = z; } }
  }
  if (de[f] < 0 && f !== s) return null; const l = []; for (let k = f; k >= 0; k = de[k]) l.push({ x: cx(k % NX), z: cz((k / NX) | 0) }); return l.reverse().slice(1);
}

// ---------- a partida
const sorte = (n) => { const lim = Math.floor(2 ** 32 / n) * n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; }, frac = () => sorte(1e6) / 1e6, ar = (v) => Math.round(v * 100) / 100, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), num = (v, a, b, p) => (Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : p);
export const PAGA = { ganhou: 40, empate: 25, perdeu: 15, ponto: 5, volta: 2, teto: 20 };
export function criarBandeira({ tempo = TEMPO } = {}) {
  const outros = new Map(), bots = [], eventos = []; let J = { f: 'espera', p: 0, d: [], y: [], c: [], j: [], w: '', q: '' }, fim = 0, agora = 0, encerrado = false, nEv = 0, bolas = [], muros = [], manchas = [], fx = [], nFx = 0, ouro = false; const pts = [0, 0], band = [0, 1].map((eq) => ({ eq, st: 'base', x: BASES[eq].x, z: BASES[eq].z, q: '', t: 0 }));
  const anunciar = (t, x = '') => { eventos.push({ i: ++nEv, t, x }); if (eventos.length > 8) eventos.shift(); }, efeito = (...v) => { fx.push([++nFx, ...v]); }, fase = (f, s) => { J = { ...J, f, p: J.p + 1 }; fim = agora + s; }, jogo = () => J.f === 'jogo' || J.f === 'final', vivo = (o) => o.st !== 'fora', El = (o) => ELEMENTOS[Math.max(0, o.el)], chao = (o) => altura(o.x, o.z);
  const pessoa = (id, { nome, animal, cor, eq = 0, bot = false }) => { const o = { id, nome, animal, cor, eq: eq & 1, bot, pos: { x: 0, z: 0 }, x: 0, z: 0, r: 0, st: 'livre', t: 0, el: -1, band: 0, vida: VIDA, doeu: -9, imune: 0, lento: 0, mudo: 0, esc: 0, imp: 0, pode: [0, 0, 0, 0], folga: 1, ligado: bot, negados: 0, fala: null, golpe: 0, fez: { ponto: 0, volta: 0, der: 0, caiu: 0 } }; outros.set(id, o); return o; };
  const time = (eq) => [...outros.values()].filter((o) => o.eq === eq), usados = (eq, k) => time(eq).filter((o) => o.el === k).length;
  function elemento(o, k) { // bonecos cedem o lugar para gente de verdade
    if (J.f !== 'escolha' || !ELEMENTOS[k] || o.el === k) return; const lim = limiteDe(time(o.eq).length), vaga = (e) => usados(o.eq, e) < lim; if (!vaga(k)) { const b = !o.bot && time(o.eq).find((q) => q.bot && q.el === k); if (!b) { o.cheio = ++nEv; return; } const l = [0, 1, 2, 3].filter((e) => e !== k && vaga(e)); b.el = l[sorte(l.length)]; } o.el = k;
    const g = [...outros.values()].filter((q) => !q.bot && q.ligado); if (!o.bot && g.length && g.every((q) => q.el >= 0)) fim = Math.min(fim, agora + 6);
  }
  function largar(o) { if (!o.band) return; const b = band[1 - o.eq]; o.band = 0; let x = o.x, z = o.z; Object.assign(b, { st: 'chao', x: ar(x), z: ar(z), q: '', t: agora, de: o.id }); anunciar('caiu', b.eq); }
  function casa(b) { Object.assign(b, { st: 'base', x: BASES[b.eq].x, z: BASES[b.eq].z, q: '', t: agora }); }
  function solta(o) { largar(o); if (o.esc) { o.esc = 0; } }
  const guardado = (o) => (agora < o.esc && o.el !== 1 ? o : null), protege = (o) => guardado(o) ?? [...outros.values()].find((q) => q !== o && q.eq === o.eq && q.el === 3 && agora < q.esc && q.st === 'livre' && dist(q, o) < BOLHA_VENTO && Math.abs(chao(q) - chao(o)) < 1.8) ?? null;
  function ferir(o, dano, de) {
    if (!vivo(o) || o.st === 'tonto' || agora < o.imune || !jogo()) return; o.vida -= dano; o.doeu = agora; if (o.vida > 0) return; o.vida = 0; solta(o); o.st = 'tonto'; o.t = agora + TONTO; o.fez.caiu++; const q = outros.get(de); if (q) q.fez.der++; efeito('cai', o.id);
  }
  function empurra(o, a, f, dura = .45) { if (o.st === 'tonto' || o.st === 'fora' || agora < o.imune) return; o.st = 'voa'; o.t = agora + dura; o.vx = Math.sin(a) * f / dura; o.vz = Math.cos(a) * f / dura; }
  const pronto = (o, k) => o.st === 'livre' && agora >= o.pode[k] && agora >= o.mudo && o.el >= 0;
  function lancar(o, a) { // a: direção em milésimos de radiano; a mira corrige um pouco e acerta a altura
    if (!pronto(o, 0) || o.band) return; const e = El(o), y = chao(o) + 1.15; o.pode[0] = agora + e.bola.espera; o.golpe++; a = a / 1000; let alvo = null, d = MIRA; for (const q of outros.values()) if (q.eq !== o.eq && vivo(q) && q.st !== 'tonto') { const l = dist(o, q); if (l < d && Math.abs(giro(Math.atan2(q.x - o.x, q.z - o.z) - a)) < Math.max(.16, .7 / Math.max(1, l)) && vista({ x: o.x, z: o.z, y }, { x: q.x, z: q.z, y: chao(q) + 1 })) { d = l; alvo = q; } }
    const v = e.bola.vel, sy = alvo ? (chao(alvo) + 1 - y) / Math.max(2, d) * v : 0, b = { i: ++nFx, de: o.id, eq: o.eq, el: o.el, x: o.x + Math.sin(a) * .7, z: o.z + Math.cos(a) * .7, y, a, v, vy: sy, ate: agora + ALCANCE / v }; o.r = a; bolas.push(b); fx.push([b.i, 'bola', b.de, b.eq, b.el, ar(b.x), ar(b.z), ar(b.y), ar(a * 10) / 10, v, ar(sy)]);
  }
  function some(b, t = 0) { b.foi = 1; efeito('fim', b.i, ar(b.x), ar(b.z), ar(b.y), b.el, t); }
  function voar(b, dt) {
    const n = Math.ceil(b.v * dt / .45); for (let i = 0; i < n && !b.foi; i++) {
      b.x += Math.sin(b.a) * b.v * dt / n; b.z += Math.cos(b.a) * b.v * dt / n; b.y += b.vy * dt / n; if (tapaEm(b.x, b.z, b.y) || muros.some((m) => noMuro(b.x, b.z, .05, m) && b.y < altura(m.x, m.z) + 2.4)) return some(b);
      for (const q of outros.values()) { if (q.eq === b.eq || !vivo(q) || q.st === 'tonto') continue; const cy = chao(q), l = Math.hypot(q.x - b.x, q.z - b.z), g = l < BOLHA_VENTO ? protege(q) : null;
        if (g && l < BOLHA && Math.abs(b.y - cy - 1) < 1.5) { if (g.el === 2 && g === q) { const de = outros.get(b.de); Object.assign(b, { eq: q.eq, de: q.id, a: de ? Math.atan2(de.x - q.x, de.z - q.z) : b.a + Math.PI, vy: 0, ate: agora + ALCANCE / b.v }); efeito('volta', b.i, ar(b.x), ar(b.z), ar(b.y), ar(b.a * 10) / 10, b.eq, b.de); return; } return some(b, 1); }
        if (l < .72 && b.y > cy - .1 && b.y < cy + 1.95) { if (agora < q.imune) return some(b, 1); ferir(q, ELEMENTOS[b.el].bola.dano, b.de); if (b.el === 1) q.lento = agora + 2.4; if (b.el === 3) empurra(q, b.a, 3, .3); return some(b, 2); } } }
    if (agora >= b.ate) some(b);
  }
  function poder(o, k, a) {
    if (!pronto(o, k) || (o.band && k !== 1)) return; const e = El(o), t = o.el; if (k === 1) {
      o.pode[1] = agora + e.escudo.espera; if (t === 1) { const x = o.x + Math.sin(a) * 1.9, z = o.z + Math.cos(a) * 1.9; muros.push({ i: ++nEv, x: ar(x), z: ar(z), a: ar(a), eq: o.eq, ate: agora + e.escudo.dura }); } else o.esc = agora + e.escudo.dura; efeito('escudo', o.id, t);
    } else if (k === 2) {
      o.pode[2] = agora + e.impulso.espera; efeito('impulso', o.id, t, ar(o.x), ar(o.z)); if (t === 2) { const p = { x: o.x, z: o.z }; for (let i = 0; i < 26; i++) if (!andar(p, Math.sin(a) * .25, Math.cos(a) * .25, muros)) break; o.x = p.x; o.z = p.z; o.r = a; o.volta = [ar(o.x), ar(o.z)]; efeito('surge', o.id, ar(o.x), ar(o.z)); } else { o.imp = agora + e.impulso.dura + .15; o.solta = agora; }
    } else if (k === 3) {
      o.pode[3] = agora + e.onda.espera; efeito('onda', o.id, t, ar(o.x), ar(o.z), ar(chao(o))); o.golpe++; for (const q of outros.values()) { if (q.eq === o.eq || !vivo(q) || q.st === 'tonto' || agora < q.imune || dist(o, q) > e.onda.raio || Math.abs(chao(q) - chao(o)) > 2.2 || (guardado(q) && t !== 2)) continue; const r = Math.atan2(q.x - o.x, q.z - o.z); if (t === 2) { q.mudo = agora + 2; q.esc = 0; } ferir(q, e.onda.dano, o.id); if (q.st === 'tonto') continue; if (t === 0) empurra(q, r, 1.6, .25); if (t === 1) { q.st = 'gelo'; q.t = agora + 1.2; } if (t === 3) empurra(q, r, 7.5, .5); }
    }
  }
  function pedir(o, t, a) { a = Number.isFinite(a) ? a : 0; if (t === 'elemento') return elemento(o, a | 0); if (!jogo() || !vivo(o)) return; const g = giro(a / 1000); if (t === 'bola') lancar(o, giro(g) * 1000); else if (t === 'escudo') poder(o, 1, g); else if (t === 'impulso') poder(o, 2, g); else if (t === 'onda') poder(o, 3, g); else if (t === 'soltar') largar(o); }
  const velDe = (o) => (o.band ? COM_BAND : CORRER) * (agora < o.lento ? .6 : 1) * (agora < o.imp && !o.band ? El(o).impulso.vezes : 1);
  function posicao(o, p) {
    const x = num(p[0], -LX, LX, o.x), z = num(p[1], -LZ, LZ, o.z), r = num(p[2], -7, 7, o.r); if (!jogo() || o.st !== 'livre') return; o.r = r; const d = Math.hypot(x - o.x, z - o.z); if (d < .002) return; let ok = d <= o.folga, h = altura(o.x, o.z); for (let i = 1, n = Math.ceil(d / .3); ok && i <= n; i++) { const u = o.x + (x - o.x) * i / n, v = o.z + (z - o.z) * i / n, y = altura(u, v); if (solidoEm(u, v, RAIO - .3, muros) || y - h > .6) ok = false; h = y; }
    if (ok) { o.folga -= d; o.x = x; o.z = z; } else { o.negados++; if (agora - (o.volto ?? -9) > .4) { o.volto = agora; o.volta = [ar(o.x), ar(o.z)]; } }
  }
  function bandeiras() {
    for (const b of band) {
      if (b.st === 'mao') { const o = outros.get(b.q); if (!o || !o.band) { casa(b); continue; } b.x = ar(o.x); b.z = ar(o.z); if (dist(o, BASES[o.eq]) < 2.5) { o.band = 0; o.fez.ponto++; pts[o.eq]++; casa(b); anunciar('ponto', `${o.eq},${o.nome}`); efeito('festa', o.eq); if (pts[o.eq] >= PONTOS || ouro) return acabar('pontos'); } continue; }
      if (b.st === 'chao' && agora - b.t > VOLTA_SO) { casa(b); anunciar('voltou', b.eq); continue; }
      for (const o of outros.values()) { if (o.st !== 'livre' || o.band || dist(o, b) > (b.st === 'base' ? 1.7 : 1.35) || Math.abs(chao(o) - altura(b.x, b.z)) > 1) continue; if (o.eq !== b.eq) { if (b.de === o.id && agora - b.t < 1.5) continue; o.band = 1; Object.assign(b, { st: 'mao', q: o.id, de: '' }); o.esc = 0; anunciar('pegou', `${b.eq},${o.nome}`); break; } if (b.st === 'chao') { o.fez.volta++; casa(b); anunciar('voltou', b.eq); break; } }
    }
  }
  // ---------- bonecos
  function pensar(o, dt) {
    if (o.st !== 'livre') return; const minha = band[o.eq], dela = band[1 - o.eq], inim = [...outros.values()].filter((q) => q.eq !== o.eq && vivo(q) && q.st !== 'tonto'), y = chao(o) + 1.15, e = El(o);
    let alvo = null, d = 22; if (agora > (o.olha ?? 0)) { o.olha = agora + .25 + frac() * .15; for (const q of inim) { const l = dist(o, q) - (q.band ? 8 : 0); if (l < d && vista({ x: o.x, z: o.z, y }, { x: q.x, z: q.z, y: chao(q) + 1 })) { d = l; alvo = q; } } o.vejo = alvo?.id; } else { alvo = outros.get(o.vejo); if (alvo && (alvo.st === 'tonto' || !vivo(alvo))) alvo = null; } if (alvo) d = dist(o, alvo);
    if (alvo && !o.band) { if (!o.viu) o.viu = agora + .3 + frac() * .35; if (agora > o.viu && pronto(o, 0)) { const t = d / e.bola.vel, vx = (alvo.x - (alvo.px ?? alvo.x)) / .05, vz = (alvo.z - (alvo.pz ?? alvo.z)) / .05, a = Math.atan2(alvo.x + vx * t * .55 - o.x, alvo.z + vz * t * .55 - o.z) + (frac() - .5) * .2; lancar(o, a * 1000); o.pode[0] += .1 + frac() * .45; o.miraEm = agora + .3; } if (d < e.onda.raio * .8 && pronto(o, 3) && frac() < dt * 2.5) poder(o, 3, o.r); } else o.viu = 0;
    if (pronto(o, 1) && alvo && ((agora - o.doeu < .6 && o.vida < 70) || (o.band && d < 10)) && frac() < dt * 3) poder(o, 1, o.band && o.el === 1 ? Math.atan2(alvo.x - o.x, alvo.z - o.z) : Math.atan2(alvo.x - o.x, alvo.z - o.z));
    // para onde ir
    if (!o.rota || agora > (o.troca ?? 0)) {
      let a; const quem = minha.st === 'mao' ? outros.get(minha.q) : null; if (o.band) a = BASES[o.eq]; else if (minha.st === 'chao' && (o.papel !== 1 || dist(o, minha) < 16)) a = minha; else if (quem && (o.papel === 0 || (o.papel === 2 && dist(o, quem) < 26) || dist(o, quem) < 12)) a = quem; else if (dela.st === 'mao' && dela.q !== o.id && o.papel) { const q = outros.get(dela.q); a = q ? { x: q.x + (frac() - .5) * 5, z: q.z + (frac() - .5) * 5 } : dela; } else if (o.papel === 0) { const b = BASES[o.eq], s = b.x < 0 ? 1 : -1; a = { x: b.x + s * (3 + frac() * 8), z: (frac() - .5) * 16 }; } else a = dela;
      o.rota = caminho(o, a, muros, (x, z) => (o.faixa ? (Math.sign(z) === o.faixa ? 0 : .35) : 0) + (manchas.some((m) => m.eq !== o.eq && Math.hypot(m.x - x, m.z - z) < 1.4) ? 3 : 0)) ?? null; o.troca = agora + 1.1 + frac() * .8 + (o.rota ? 0 : .5); if (frac() < .12) o.faixa = sorte(3) - 1;
    }
    let a = null; while (o.rota?.length && dist(o.rota[0], o) < .7) o.rota.shift(); if (o.rota?.length) a = Math.atan2(o.rota[0].x - o.x, o.rota[0].z - o.z);
    if (alvo && !o.band && d < 9 && !(dela.st !== 'mao' && dist(o, dela) < 9)) { if (agora > (o.danca ?? 0)) { o.danca = agora + .5 + frac() * .7; o.lado = frac() < .5 ? -1 : 1; } const b = Math.atan2(alvo.x - o.x, alvo.z - o.z); a = b + o.lado * (d < 5 ? 2.1 : 1.35); }
    if (a === null) return; const v = velDe(o) * dt * .93, x = o.x, z = o.z; andar(o, Math.sin(a) * v, Math.cos(a) * v, muros); if (Math.hypot(o.x - x, o.z - z) < v * .25) { o.trava = (o.trava ?? 0) + dt; if (o.trava > .35) { o.trava = 0; o.rota = null; o.lado = -(o.lado ?? 1); } } else o.trava = 0; if (agora > (o.miraEm ?? 0)) o.r = giro(o.r + giro(a - o.r) * Math.min(1, dt * 10));
    if (pronto(o, 2) && !o.band && o.rota?.length > 9 && frac() < dt * .7) poder(o, 2, a);
  }
  function passo(dt) {
    if (encerrado) return; agora += dt; const l = [...outros.values()];
    for (const o of l) {
      o.folga = Math.min(2.6, o.folga + velDe(o) * 1.2 * dt); if (o.st === 'voa') { andar(o, o.vx * dt, o.vz * dt, muros); o.volta = [ar(o.x), ar(o.z)]; if (agora >= o.t) o.st = 'livre'; } else if (o.st === 'gelo' && agora >= o.t) o.st = 'livre'; else if (o.st === 'tonto' && agora >= o.t) Object.assign(o, { st: 'livre', vida: VIDA, imune: agora + IMUNE, lento: 0, mudo: 0 });
      if (jogo() && o.st === 'livre') { if (o.vida < VIDA && agora - o.doeu > SARA) o.vida = Math.min(VIDA, o.vida + 25 * dt); if (o.el < 2 && agora < o.imp && agora >= (o.solta ?? 0)) { o.solta = agora + .16; manchas.push({ i: ++nEv, x: ar(o.x), z: ar(o.z), el: o.el, eq: o.eq, de: o.id, ate: agora + (o.el ? 4.5 : 3) }); if (manchas.length > 60) manchas.shift(); } if (o.el === 0 && agora < o.esc) for (const q of l) if (q.eq !== o.eq && dist(o, q) < 1.8 && agora > (q.queima ?? 0)) { q.queima = agora + .5; ferir(q, 14, o.id); } }
    }
    if (jogo()) {
      for (const o of bots) if (vivo(o)) pensar(o, dt); for (const o of l) { o.px = o.x; o.pz = o.z; } for (const b of bolas) voar(b, dt); if (bolas.some((b) => b.foi)) bolas = bolas.filter((b) => !b.foi); if (muros.some((m) => agora >= m.ate)) muros = muros.filter((m) => agora < m.ate);
      for (const m of manchas) for (const o of l) if (o.eq !== m.eq && o.st === 'livre' && Math.hypot(o.x - m.x, o.z - m.z) < 1.05) { if (m.el) o.lento = Math.max(o.lento, agora + .4); else if (agora > (o.queima ?? 0)) { o.queima = agora + .5; ferir(o, 12, m.de); } } if (manchas.some((m) => agora >= m.ate)) manchas = manchas.filter((m) => agora < m.ate);
      bandeiras(); const g = l.filter((o) => !o.bot); if (g.length && g.every((o) => !vivo(o))) return acabar('todos'); if (jogo() && J.f === 'jogo' && fim - agora <= FINAL && !ouro) { J = { ...J, f: 'final', p: J.p + 1 }; anunciar('final'); } if (jogo() && agora >= fim) { if (pts[0] === pts[1] && !ouro) { ouro = true; fase('final', OURO); anunciar('ouro'); } else acabar('tempo'); }
    } else if (agora >= fim) { if (J.f === 'escolha') { for (const o of l) if (o.el < 0) { const lim = limiteDe(time(o.eq).length), q = [0, 1, 2, 3].filter((k) => usados(o.eq, k) < lim); o.el = q[sorte(q.length)]; } fase('jogo', tempo); anunciar('comecou'); } else if (J.f === 'fim') encerrado = true; }
    for (const o of l) { o.pos.x = o.x; o.pos.z = o.z; } if (fx.length > 260) fx = fx.slice(-200);
  }
  function acabar(q) { for (const o of outros.values()) o.band = 0; for (const b of band) casa(b); bolas = []; J = { ...J, q, w: pts[0] === pts[1] ? 'empate' : pts[0] > pts[1] ? 'vermelho' : 'azul' }; fase('fim', FIM); }
  function resumo() { return [...outros.values()].map((o) => { const r = pts[0] === pts[1] ? 'empate' : (pts[0] > pts[1] ? 0 : 1) === o.eq ? 'ganhou' : 'perdeu', saiu = vivo(o); return { id: o.id, nome: o.nome, eq: o.eq, el: o.el, bot: o.bot, saiu, r, ...o.fez, moedas: saiu ? PAGA[r] + Math.min(PAGA.teto, o.fez.ponto * PAGA.ponto + o.fez.volta * PAGA.volta) : 0 }; }); }
  const publico = () => ({ f: J.f, s: ar(Math.max(0, fim - agora)), q: J.q, o: ouro ? 1 : 0, pt: [...pts], b: band.map((b) => (b.st === 'mao' ? ['mao', b.q] : [b.st, b.x, b.z])), m: muros.map((m) => [m.i, m.x, m.z, m.a, m.eq]), h: manchas.map((m) => [m.i, m.x, m.z, m.el]), e: eventos, ...(J.f === 'fim' ? { r: resumo() } : {}) });
  function pacote(id) {
    const o = outros.get(id); if (!o) return null; const e = o.env ??= { l: new Map(), g: '', eu: '', fx: nFx }, r = {}, l = [];
    for (const q of outros.values()) { if (q === o) continue; let a = e.l.get(q.id); const x = {}; if (!a) e.l.set(q.id, a = {}); const v = { oc: q.st === 'fora' ? 1 : 0, p: [ar(q.x), ar(q.z), ar(q.r)], st: q.st, bd: q.band, vi: Math.ceil(q.vida / 10), go: q.golpe, esc: agora < q.esc ? 1 : 0, im: agora < q.imune ? 1 : 0, off: q.ligado ? 0 : 1, el: q.eq === o.eq || J.f !== 'escolha' ? q.el : -1, n: q.nome, an: q.animal, c: q.cor, eq: q.eq }; if (q.fala) v.m = [q.fala.i, q.fala.k]; for (const k in v) { const s = JSON.stringify(v[k]); if (a[k] !== s) { a[k] = s; x[k] = v[k]; } } if (Object.keys(x).length) l.push([q.id, x]); }
    if (l.length) r.l = l; const p = publico(), g = JSON.stringify({ ...p, s: 0 }); if (e.g !== g || agora - (e.em ?? -9) > 5) { e.g = g; e.em = agora; r.g = p; } const n = fx.filter((q) => q[0] > e.fx); if (n.length) { e.fx = nFx; r.x = n; }
    const m = { st: o.st, t: o.st === 'livre' ? 0 : ar(Math.max(0, o.t - agora)), eq: o.eq, el: o.el, bd: o.band, vi: Math.ceil(o.vida), esc: agora < o.esc ? 1 : 0, im: agora < o.imune ? 1 : 0, le: agora < o.lento ? 1 : 0, mu: agora < o.mudo ? 1 : 0, pd: o.pode.map((t) => ar(Math.max(0, t - agora))), ch: o.cheio ?? 0 }, s = JSON.stringify({ ...m, t: 0, pd: o.pode }); if (e.eu !== s) { e.eu = s; r.eu = m; } if (o.volta) { r.lu = o.volta; o.volta = null; } return Object.keys(r).length ? r : null;
  }
  function comecar() {
    for (const eq of [0, 1]) { const l = time(eq), s = eq ? -1 : 1; l.forEach((o, i) => { Object.assign(o, { x: BASES[eq].x + s * (3.4 + (i % 2) * 1.5), z: (i - (l.length - 1) / 2) * 1.7, r: s * Math.PI / 2, papel: i % 4 === 0 ? 0 : i % 4 === 3 ? 2 : 1, faixa: (i % 3) - 1 }); o.volta = [ar(o.x), ar(o.z)]; }); }
    J = { ...J, j: [...outros.keys()] }; fase('escolha', ESCOLHA); for (const o of bots) { const lim = limiteDe(time(o.eq).length), q = [0, 1, 2, 3].filter((k) => usados(o.eq, k) < lim); o.el = q[sorte(q.length)]; } return true;
  }
  return {
    get J() { return J; }, get encerrado() { return encerrado; }, outros, pts, band, get bolas() { return bolas; }, get muros() { return muros; }, get manchas() { return manchas; }, get agora() { return agora; }, get resta() { return fim - agora; }, pacote, passo, comecar, resumo, pedir, ferir, acabar, regras() {}, livre() {},
    pessoa(id, q) { pessoa(id, q); }, boneco(n, q) { bots.push(pessoa(`b${n}`, { ...q, bot: true })); },
    receber(id, d) { const o = outros.get(id); if (!o || o.bot || !d || typeof d !== 'object') return; if (Array.isArray(d.p)) posicao(o, d.p); if (Array.isArray(d.q)) for (const q of d.q.slice(-4)) { const n = num(q?.n, 0, 1e9, 0); if (n <= (o.pn ?? 0)) continue; o.pn = n; if (q.t === 'fala') { if (Number.isInteger(q.a) && FRASES[q.a] && agora - (o.falou ?? -9) > .8) { o.falou = agora; o.fala = { i: (o.fala?.i ?? 0) + 1, k: q.a }; } } else pedir(o, String(q.t), q.a); } },
    ligar(id, v) { const o = outros.get(id); if (!o) return; o.ligado = v; if (v) { o.env = null; o.pn = 0; o.volta = [ar(o.x), ar(o.z)]; } else largar(o); },
    abandonar(id) { const o = outros.get(id); if (!o || !vivo(o) || J.f === 'fim') return; largar(o); o.st = 'fora'; J = { ...J, d: [...J.d, id] }; },
    guardar() { return { J, fim: fim - agora, agora, pts: [...pts], ouro, nEv, nFx, eventos, gente: [...outros.values()].map(({ env, pos, rota, ...o }) => ({ ...o, band: 0 })) }; },
    voltar(g) { agora = g.agora; J = g.J; fim = agora + Math.max(8, g.fim); pts[0] = g.pts[0]; pts[1] = g.pts[1]; ({ ouro, nEv, nFx } = g); eventos.push(...g.eventos); for (const q of g.gente) { const o = { ...q, pos: { x: q.x, z: q.z }, folga: 1, ligado: q.bot, pn: 0 }; outros.set(o.id, o); if (o.bot) bots.push(o); } },
  };
}
