// Corrida online: o juiz. Cada celular dirige o próprio carro e conta onde está; aqui se confere a velocidade, as voltas,
// o combustível e a chegada, e aqui correm os carros do computador, iguais para todo mundo.
import { PISTAS } from './corridaPistas.js';
const CONTRA = { v: 16.7, longe: 250, aviso: .8, grave: 4.8, fora: 9 }; // contramão: 60 km/h, metros devagar, e os segundos até o aviso, a falta e a expulsão
const CAPOTES = 3; // quantas vezes a pessoa pode voltar pelo box depois de capotar
const QUEBRA = .07; // chance de cada carro do computador ficar sem motor numa corrida
export const VAGAS = 15, GRID = 15, FIM = 40, PASSO = 3, LARGADA = 180, TANQUE = { 3: 3.7, 5: 3.6, 10: 6.5 };
export const CARROS = ['neon', 'white', 'flecha', 'aero', 'bravo', 'fator', 'kitsune'], EQUIPES = ['bravo', 'fator', 'kitsune'];
const NOMES = ['Rocha', 'Keller', 'Moretti', 'Tanaka', 'Dubois', 'Lindqvist', 'Okafor', 'Barros', 'Novak', 'Sorensen', 'Ferraz', 'Haddad', 'Yilmaz', 'Costa', 'Salles'];
const DELES = ['kitsune', 'fator', 'bravo', 'aero', 'flecha', 'white', 'kitsune', 'fator', 'bravo', 'neon', 'aero', 'flecha', 'white', 'neon', 'aero'];
const BOX = { a: 40, b: 330, faixa: 20, vaga: 24.5, v: 27.8 }, vagaDe = (i) => LARGADA - 100 + i * 13;
const { min, max, abs, sqrt, floor, round } = Math, lim = (v, a, b) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const sorte = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296, num = (v, a, b, p) => (Number.isFinite(v) ? lim(v, a, b) : p);

export function criarCorrida({ pista, voltas, tempo, igual = false } = {}) {
  let trk = Number.isInteger(pista) ? pista : floor(sorte() * PISTAS.length), L = voltas ?? (() => { const r = sorte(); return r < .45 ? 3 : r < .8 ? 5 : 10; })(), rt = -GRID, encerrado = false, fimEm = 0, primeiro = 0;
  let jz = '', jzOn = false, jzEm = -99, jzVe = 0, band = 0, bandT = 0, folgaT = 0, scAuto = 0, scUsos = 0; // juiz; bandeira: 0 verde, 1 amarela, 2 vermelha, 3 safety car
  const T = () => PISTAS[trk], N = () => T().v.length, LEN = () => T().len;
  // tempo da corrida: sorteado uma vez, igual em todos os celulares
  let ceu = tempo ?? (() => { const D = L * 62, r = sorte() < T().chuva, u = sorte(); return { ty: r ? ['molhada', 'vira', 'vira', 'seca'][floor(u * 4)] : u < .3 ? 'alarme' : 'seco', on: round(D * (.2 + .28 * sorte())), off: round(D * (.12 + .2 * sorte())) }; })();
  const agua = () => { const t = max(0, rt); return ceu.ty === 'molhada' ? .85 : ceu.ty === 'vira' ? sm(ceu.on + 5, ceu.on + 45, t) * .85 : ceu.ty === 'seca' ? .85 * (1 - sm(ceu.off + 10, ceu.off + 110, t)) : 0; };
  let J = { f: 'espera', p: 0, d: [], y: [], c: [], j: [], i: [], w: '', q: '' };
  const outros = new Map(), bots = [], grid = [], todos = () => grid.length ? grid : [...outros.values()];
  const pega = (l, s) => { const n = l.length, f = ((s / PASSO) % n + n) % n, i = floor(f); return mix(l[i], l[(i + 1) % n], f - i); }, vel = (s) => pega(T().v, s) / 10, linha = (s) => pega(T().l, s) / 50;
  const sDe = (o) => LARGADA + o.prog, loc = (o) => { const s = ((sDe(o) % LEN()) + LEN()) % LEN(); return s > LEN() / 2 ? s - LEN() : s; };
  const novo = (id, p, bot) => ({ id, bot, nome: p.nome, uid: p.uid ?? '', k: 'neon', cor: 0, ck: p.ck ?? '', nv: p.nv === true ? 1 : 0, led: 0, eng: 0, mt: p.mt ?? 0, i: -1, prog: 0, n: 0, v: 0, dh: 0, st: 0, fl: bot ? 0 : 32, volta: 0, t0: 0, melhor: 0, fez: 0, fora: '', saiu: false, ligado: bot, comb: 1, uso: 0, box: null, quer: false, rz: 0, solto: bot, ult: -99, folga: 1, faltas: 0, sk: .9, paradas: 0 });
  const fase = (f) => { J = { ...J, f, p: J.p + 1 }; };

  // ---------- quanto tempo, no mínimo, um carro perfeito levaria de um ponto ao outro
  // (freando no limite, acelerando com turbo o tempo todo e com 8% de folga)
  const perfis = []; const perfil = () => perfis[trk] ??= (() => { const v = T().v.map((x) => x / 10 * 1.05), n = v.length; for (let r = 0; r < 2; r++) for (let i = 1; i <= n; i++) { const u = v[i - 1]; v[i % n] = min(v[i % n], sqrt(u * u + 2 * PASSO * max(1, min(20.5, 1640 / max(u, 1)) - .001 * u * u))); } return v; })();
  function custo(a, b) { let t = 0; const l = perfil(); for (let s = a; s < b; s += PASSO) t += min(PASSO, b - s) / (pega(l, LARGADA + s) * 1.03 + .5); return t; }
  function andou(o, para) { // só anda o que o relógio permite
    if (para <= o.prog) { if (para > o.prog - 40) o.prog = para; return; } const c = custo(o.prog, para);
    if (c <= o.folga + .02) { o.folga -= c; o.prog = para; return; } o.prog += (para - o.prog) * lim(o.folga / c, 0, 1); o.folga = 0; if (++o.faltas > 60 && !o.fez) { o.fora = 'irregular'; o.fl = 8; }
  }
  function gastar(o, d) { if (d > 0 && !o.fez) o.comb -= d / LEN() / TANQUE[L] * (o.bot ? 1 : .93); if (o.comb <= (o.bot ? 0 : -.04) && !o.fora && !o.fez) { o.fora = 'combustivel'; o.v = 0; } }
  function voltas_(o) {
    if (o.fora || o.fez) return; const v = floor(o.prog / LEN()) + 1; if (o.prog < 0 || v <= o.volta) return;
    if (o.volta > 0) { const t = rt - o.t0; if (!o.melhor || t < o.melhor) o.melhor = t; } o.t0 = rt; o.volta = v; if (v > L) { o.fez = rt; if (!primeiro && !o.bot) primeiro = rt; }
  }

  // ---------- ordens do juiz
  const BANIDO = ['desclassificado', 'expulso'];
  function ordem(d) {
    if (J.f !== 'corrida' || !d || typeof d !== 'object') return; const o = outros.get(String(d.id ?? ''));
    if (d.o === 'b' && [0, 1, 2, 3].includes(d.v)) { if (d.v !== band) { band = d.v; bandT = rt; } scAuto = 0; return; }
    if (!o || o.saiu) return; if (d.o === 'pen' && [5, 10, -5].includes(d.s)) o.pen = lim((o.pen ?? 0) + d.s, 0, 60);
    if (d.o === 'des' && !o.fora) { o.fora = 'desclassificado'; o.fl = 8; } if (d.o === 'exp' && o.fora !== 'expulso') { o.fora = 'expulso'; o.fl = 8; } if (d.o === 'ped') o.ped = 1;
  }
  const chegou = (o) => o.fez + (o.pen ?? 0);
  // ---------- faltas graves (valem para a Superlicença). Só o servidor decide
  const falta = (o, k) => { if (o && !o.bot && !(o.gr ??= []).includes(k)) o.gr.push(k); };
  function bateram(o, id) { // o celular de quem rodou diz quem bateu; aqui se confere se os dois estavam mesmo juntos
    const q = grid.find((x) => x.id === id); if (!q || q === o || o.fora || o.fez || rt - (o.batido?.t ?? -99) < 3) return; const d = o.prog - q.prog, contra = q.vb > 8;
    if (abs(d) > 16 || abs(o.n - q.n) > 5 || (!contra && d < -3)) return; o.batido = { id, t: rt }; if (q.bot) return;
    if (contra) { falta(q, 'contramao'); q.fora = 'contramao'; q.fl = 8; return; }
    const m = q.rodou ??= {}; m[o.id] = (m[o.id] ?? 0) + 1; if (m[o.id] >= 2 || Object.keys(m).length >= 3) falta(q, 'batidas');
  }
  function contramao(o, dp, dt) { // dp: quanto andou para a frente; negativo é contramão
    if (o.fora || o.fez || (o.fl & 1025) || dt <= 0 || dt > 1.5) { o.vb = 0; return; }
    o.vb = mix(o.vb ?? 0, -dp / dt, min(1, dt * 4)); if (dp < 0) o.cmD = (o.cmD ?? 0) - dp; else if (dp > 0) { o.cmF = (o.cmF ?? 0) + dp; if (o.cmF > 80) o.cmD = o.cmF = 0; } if (dp < 0) o.cmF = 0;
    if (o.vb > CONTRA.v || (o.vb > 1 && o.cmD > CONTRA.longe)) o.cm = (o.cm ?? 0) + dt; else o.cm = max(0, (o.cm ?? 0) - dt * (o.vb < 1 ? 2 : .5));
    if (o.cm > CONTRA.grave) falta(o, 'contramao'); if (o.cm > CONTRA.fora) { o.fora = 'contramao'; o.fl = 8; }
  }
  // capotou: volta parado na vaga do box, sem ganhar pista, e com quase todos já à frente. Na quarta vez, só assiste
  function capotou(o) {
    if (rt - (o.batido?.t ?? -99) < 13) { const q = grid.find((x) => x.id === o.batido.id); falta(q, 'derrubou'); } else falta(o, 'capotou'); // quem foi atingido não leva a culpa
    o.v = 0; o.vb = 0; o.caps = (o.caps ?? 0) + 1; if (o.caps > CAPOTES) { o.fora = 'acidente'; o.fl = 1032; return; } o.tb = null; // na quarta fica onde parou, até o guincho levar
    const b = vagaDe(o.i) - LARGADA; let k = max(0, floor((o.prog - b) / LEN())); const u = min(...grid.filter((q) => q !== o && !q.fora && !q.fez && !q.tb).map((q) => q.prog)); while (k > 0 && u < k * LEN() + b - 2200) k--;
    o.prog = k * LEN() + b; o.n = BOX.vaga; o.dh = 0; o.comb = 1; o.folga = 0; o.ult = rt; o.rz++; o.rzc = o.rz;
  }

  // ---------- carros do computador, e o carro de quem está sem internet
  function guiar(o, dt) {
    if (o.fora === 'acidente') { o.v = 0; return; }
    const w = agua(), s = sDe(o), gr = 1 - .17 * w; let alvo = linha(s + o.v * .25), tv = vel(s + o.v * .06) * sqrt(gr) * o.sk;
    if (o.quebra && !o.fez && !o.fora) { const r = o.quebra - o.prog; if (r <= 0) o.fora = 'quebrou'; else if (r < 500) tv *= mix(.62, 1, r / 500); } // perde força, solta fumaça e encosta
    if (band) tv = band === 2 ? 0 : tv * .6; if (o.fez) tv = min(tv, 45); if (o.fora) { tv = abs(o.n) > 9 ? 0 : 17; alvo = -13.5; } if (rt < 3.5) alvo = o.n;
    const X = o.fora ? null : grid.find((q) => { const d = q.prog - o.prog; return q.fora === 'acidente' && rt - q.foraT < 96 && abs(q.n) < 9 && d > -25 && d < 110; }); if (X) { const sg = X.n < 0 ? -1 : 1; tv = min(tv, X.prog - o.prog > 60 ? 38 : 24); alvo = sg * min(alvo * sg, max(X.n * sg - 7, -5.8)); }
    if (o.box) return boxe(o, dt); const l = loc(o), falta = L - o.volta;
    if (l > -45 && l < -12 && o.volta >= 1 && !o.fez && !o.fora && falta >= 1) { const c = o.comb * TANQUE[L]; if (o.pv !== o.volta) { o.pv = o.volta; if ((c < falta + .2 && c < 1.35) || o.quer === o.volta) { o.box = { ph: 0, t: 0, n0: o.n, T: 4.6 + sorte() * 2.2 }; return; } } }
    for (const q of grid) { if (q === o || q.box || (q.fora && abs(q.n) > 8) || (q.fl & 1)) continue; const d = q.prog - o.prog; if (d > 0 && d < 7 + o.v * .32 && abs(q.n - o.n) < 2.5) { if (o.v > q.v - 1 || d < 9) alvo = lim(q.n > 0 ? q.n - 3.1 : q.n + 3.1, -5.6, 5.6); if (d < 7.5 && abs(q.n - o.n) < 2) tv = min(tv, max(0, q.v - 1)); } else if (abs(d) < 6 && abs(q.n - alvo) < 2.4) alvo = q.n + (o.n > q.n ? 2.6 : -2.6); }
    const a = o.v < tv ? (1 - .11 * o.comb) * (min(11 * (1 + .0004 * o.v * o.v), 937 / max(o.v, 1)) - .0012 * o.v * o.v) : -min(24 + .0045 * o.v * o.v, (o.v - tv) * 6); o.v = max(0, o.v + (o.v < tv ? min(a, (tv - o.v) * 4) : a) * dt);
    const n0 = o.n; o.nv = mix(o.nv ?? 0, lim((alvo - o.n) * 1.4, -3.4, 3.4) * min(1, o.v / 12), min(1, dt * 4)); o.n = lim(o.n + o.nv * dt, o.fora ? -13.5 : -5.9, 5.9); const ds = o.v * dt; o.prog += ds; o.dh = ds > .01 ? -(o.n - n0) / ds * .8 : 0; o.fl = 32; if (w > .4) o.fl = 96; if (o.quebra && !o.fez && o.quebra - o.prog < 500) o.fl |= 512; gastar(o, ds);
  }
  function boxe(o, dt) { // entra na faixa, para na vaga, abastece e sai
    const P = o.box, s = loc(o), b = vagaDe(o.i); let tv; if (P.ph === 1) { P.t += dt; o.v = 0; o.fl = 3 | 32; if (P.t >= P.T) { P.ph = 2; o.comb = 1; o.paradas++; } return; }
    const n0 = o.n; o.n = s < b - 14 && s < 80 ? mix(P.n0, BOX.faixa, sm(-5, 45, s)) : P.ph === 0 ? mix(BOX.faixa, BOX.vaga, sm(b - 14, b - 3, s)) : s < b + 20 ? mix(BOX.vaga, BOX.faixa, sm(b + 1.5, b + 13, s)) : mix(BOX.faixa, 5, sm(BOX.b - 5, 395, s));
    tv = s < 5 ? sqrt(BOX.v ** 2 + 76 * max(0, 5 - s)) : s > BOX.b ? vel(sDe(o)) * .9 : BOX.v; if (P.ph === 0) tv = min(tv, sqrt(18 * max(0, b - s)) + .3);
    for (const q of grid) if (q !== o && (q.box ? q.box.ph !== 1 : (q.fl & 1) && !(q.fl & 2))) { const d = loc(q) - s; if (d > 0 && d < 10 && abs(q.n - o.n) < 2.3) tv = min(tv, max(2, q.v - 1)); }
    o.v = max(0, o.v + (o.v < tv ? min(13, (tv - o.v) * 4) : -min(50, (o.v - tv) * 9)) * dt); const ds = o.v * dt; o.prog += ds; o.dh = ds > .01 ? -lim((o.n - n0) / ds, -.5, .5) : 0; o.fl = 1 | 32; gastar(o, ds);
    if (P.ph === 0 && b - loc(o) < .35) { P.ph = 1; P.t = 0; o.v = 0; } else if (P.ph === 2 && loc(o) >= 395) o.box = null;
  }

  const classifica = () => [...grid].sort((a, b) => (a.saiu !== b.saiu ? a.saiu - b.saiu : !a.fora !== !b.fora ? (a.fora ? 1 : -1) : a.fez && b.fez ? chegou(a) - chegou(b) : a.fez ? -1 : b.fez ? 1 : b.prog - a.prog));
  const cartela = () => ({ trk, L, ceu, ig: igual ? 1 : 0, g: grid.map((o) => [o.id, o.nome, o.k, o.cor, o.bot ? 1 : 0, o.nv, o.led, o.eng]) });
  return {
    get J() { return J; }, get encerrado() { return encerrado; }, get outros() { return outros; }, get tempo() { return rt; }, get grid() { return grid; }, classifica,
    pessoa(id, p) { outros.set(id, novo(id, p, false)); }, boneco(i, b) { bots.push(novo(`b${i}`, { nome: b.nome }, true)); }, regras() {}, livre() {},
    juiz(id) { jz = id; },
    ligar(id, on) { if (id === jz) { jzOn = on; jzEm = rt; if (on) jzVe = rt + 3; return; } const o = outros.get(id); if (!o) return; o.ligado = on; if (on) { o.contar = rt + 3; } else o.solto = J.f === 'corrida'; },
    abandonar(id) { const o = outros.get(id); if (!o || o.saiu) return; o.saiu = true; o.ligado = false; if (!o.fez) { o.fora ||= 'saiu'; falta(o, 'abandono'); } },
    comecar() {
      const gente = [...outros.values()], l = [...gente], nomes = NOMES.filter((n) => !gente.some((p) => p.nome === n)); let r = 0;
      bots.forEach((b, i) => { b.nome = nomes[i % nomes.length]; b.k = DELES[i % DELES.length]; b.cor = EQUIPES.includes(b.k) ? 0 : 1 + (i * 2 + 1) % 5; });
      const ord = [...l, ...bots].map((o) => [sorte(), o]).sort((a, b) => a[0] - b[0]).map(([, o]) => o); // grid sorteado, igual para todos
      ord.forEach((o, i) => { o.i = i; o.prog = -10.6 - i * 9; o.n = i % 2 ? 3 : -3; grid.push(o); }); for (const o of grid) if (o.bot) { if (sorte() < QUEBRA) o.quebra = L * LEN() * (.25 + .65 * sorte()); o.sk = .935 - r * .0085; r++; if (L >= 5 && sorte() < .3) o.quer = 1 + floor(sorte() * (L - 2)); }
      J = { ...J, j: gente.map((p) => p.id) }; fase('grid');
    },
    receber(id, d) {
      if (id === jz && jz) return ordem(d);
      const o = outros.get(id); if (!o) return;
      if (J.f === 'espera' || J.f === 'grid') { if (CARROS.includes(d.k) && (!EQUIPES.includes(d.k) || o.ck === d.k || o.ck === '*')) o.k = d.k; if (Number.isInteger(d.cor)) o.cor = lim(d.cor, 0, 5); if (Number.isInteger(d.led)) o.led = lim(d.led, 0, 3); if ([0, 1, 2, 3].includes(d.eng)) o.eng = !d.eng || o.mt >> d.eng & 1 ? d.eng : 0; } // só vale o motor que está na conta
      if (!Array.isArray(d.p) || J.f !== 'corrida' || o.saiu || o.fora) return; const [prog, n, v, dh, st, fl, rz] = d.p; if (rz !== o.rz) return; // ainda não voltou ao lugar certo
      const antes = o.prog, passou = rt - o.ult; o.ult = rt; o.solto = false; if (Number.isFinite(prog)) andou(o, prog); o.v = num(v, -7, 116, 0); o.n = num(n, -18, 27, 0); o.dh = num(dh, -3.2, 3.2, 0); o.st = num(st, -1, 1, 0); o.fl = Number.isInteger(fl) ? fl & 2047 : 0;
      o.tb = d.p.length > 8 ? [num(d.p[7], -99, 99, 0), num(d.p[8], 0, 30, .4), Number.isInteger(d.p[9]) ? d.p[9] & 31 : 0] : null; contramao(o, o.prog - antes, passou); if (o.fora) return; if (typeof d.h === 'string') bateram(o, d.h); if (d.c === 1 && !o.fez) return capotou(o);
      if (o.fl & 8) o.fora = 'quebrou'; gastar(o, o.prog - antes); const l = loc(o);
      if ((o.fl & 2) && l > BOX.a && l < BOX.b && o.n > 17 && abs(o.v) < 2) { if (rt - (o.parou ??= rt) > 1.5 && o.comb < .98) { o.comb = 1; o.paradas++; } } else o.parou = undefined;
    },
    passo(dt) {
      if (J.f === 'espera' || encerrado) return; rt += dt;
      if (J.f === 'grid') { if (rt >= 0) { fase('corrida'); for (const o of outros.values()) { o.ult = rt + 2; o.solto = !o.ligado; } } return; }
      if (band) { const q = band === 2 ? dt : dt * .5; folgaT += q; if (primeiro) primeiro += q; if ((!jzOn && !scAuto && rt - jzEm > 20) || (band === 2 && rt - bandT > 180)) { band = 0; bandT = rt; } } // juiz caiu ou esqueceu: volta a verde
      if (J.f === 'fim') { if (rt > fimEm) encerrado = true; return; }
      // carro parado na pista: o safety car entra sozinho, espera o guincho e sai no fim da volta (no máximo duas voltas). O juiz pode tirar antes
      const lid = grid.reduce((m, q) => (!q.fora && !q.fez && (!m || q.prog > m.prog) ? q : m), null);
      for (const q of grid) if (q.fora && !q.foraT) { q.foraT = rt; if (q.fora === 'acidente' && abs(q.n) < 8.5 && scUsos < 2 + floor(L / 15) && lid && L * LEN() - lid.prog > LEN() * 1.4 && !grid.some((x) => x.fez)) { if (!band) { band = 3; bandT = rt; scAuto = 1; scUsos++; } else if (scAuto) scAuto = 1 + (rt - bandT) / 97; } }
      if (scAuto && band === 3) { const t = rt - bandT, r = lid ? -loc(lid) : 0; if (!lid || grid.some((x) => x.fez) || (t > 97 * scAuto && r > 0 && r < 700) || t > 200) { band = 0; bandT = rt; scAuto = 0; } }
      for (const o of grid) {
        o.folga = min(3, o.folga + dt); if (!o.bot && !o.solto && (rt - o.ult > 2.5 || !o.ligado) && !o.fora) { o.solto = true; } // sumiu: o computador segura o carro até a pessoa voltar
        if (o.bot || o.solto || o.fora) { if (!o.bot && o.solto && !o.assumi) { o.assumi = true; o.rz++; o.sk = .84; o.v = max(0, o.v); o.n = lim(o.n, -5.9, 5.9); o.box = null; } guiar(o, dt); } else o.assumi = false;
        voltas_(o);
      }
      const gente = [...outros.values()].filter((o) => !o.saiu), acabou = gente.length && gente.every((o) => o.fez || o.fora); if (acabou && !this.pronto) this.pronto = rt;
      if ((this.pronto && rt - this.pronto > 5) || (primeiro && rt - primeiro > 60) || rt > L * 130 + 60 + folgaT || !gente.length) { for (const o of grid) if (o.bot && !o.fez && !o.fora) o.fez = rt + max(0, L * LEN() - o.prog) / (LEN() / (o.melhor || 65)); // chegada estimada dos carros do computador
        const c = classifica(); J.w = c[0]?.id ?? ''; fimEm = rt + FIM; fase('fim'); }
    },
    pacote(id, ini) {
      const o = id === 'tv' ? { jz: 1, contar: ini ? 1e9 : -99, i: -1, rz: 0, comb: 1, fora: '' } : outros.get(id) ?? (id === jz && jz ? { jz: 1, contar: jzVe, i: -1, rz: 0, comb: 1, fora: '' } : null); if (!o || J.f === 'espera') return null; const p = { a: round(rt * 1000) / 1000, f: J.f, n: J.p };
      if (J.f === 'grid' || (o.contar ?? -99) > rt) p.ini = cartela();
      if (J.f !== 'grid') p.c = grid.map((q) => [round(q.prog * 100) / 100, round(q.n * 100) / 100, round(q.v * 10) / 10, round(q.dh * 1000) / 1000, round(q.st * 100) / 100, q.fl | (q.fora ? 8 : 0) | (q.solto && !q.bot ? 2048 : 0), q.volta, q.fez ? round(q.fez * 10) / 10 : 0, ...(q.tb ? [round(q.tb[0] * 100) / 100, round(q.tb[1] * 100) / 100, q.tb[2] ?? 0] : [])]);
      p.eu = { i: o.i, rz: o.rz, s: o.solto ? 1 : 0, comb: round(o.comb * 1000) / 1000, fora: o.fora, ...(o.cm > CONTRA.aviso ? { cm: 1 } : {}), ...(o.gr?.length ? { gr: o.gr } : {}), ...(o.rzc === o.rz ? { cx: o.caps } : {}) };
      if (band) p.b = band; if (o.pen) p.eu.pen = o.pen; if (id === 'tv') p.j = grid.filter((q) => q.pen || q.fora).map((q) => [q.id, [], q.pen ?? 0, 0, 0, q.fora]); else if (o.jz) p.j = grid.filter((q) => !q.bot).map((q) => [q.id, q.gr ?? [], q.pen ?? 0, q.cm > CONTRA.aviso ? 1 : 0, q.ped ?? 0, q.fora]);
      if (J.f === 'fim') { p.r = classifica().map((q) => [q.id, q.fora, q.melhor ? round(q.melhor * 10) / 10 : 0, q.fez ? round(chegou(q) * 10) / 10 : 0, q.pen ?? 0]); p.s = max(0, round(fimEm - rt)); }
      return p;
    },
    resumo() { const c = classifica(); return [...outros.values()].map((o) => ({ id: o.id, pos: c.indexOf(o) + 1, saiu: o.saiu ? 1 : 0, fora: o.fora, melhor: round(o.melhor * 1000), tempo: round(o.fez * 1000), faltas: o.faltas, ped: o.ped ?? 0, pen: o.pen ?? 0, gr: [...(o.gr ?? []), ...(o.fora === 'irregular' ? ['irregular'] : [])], av: o.gr?.length || o.fora === 'irregular' || o.fez || (!o.fora && !o.solto) ? 1 : 0, exp: o.fora === 'contramao' ? 1 : 0 })); },
    dados() { return { pista: trk, voltas: L }; },
    guardar() { return { jz, band, bandT, folgaT, scAuto, scUsos, trk, L, ceu, rt, fimEm, primeiro, pronto: this.pronto ?? 0, J, g: grid.map((o) => ({ ...o })) }; },
    voltar(g) { jz = g.jz ?? ''; band = g.band ?? 0; bandT = g.bandT ?? 0; folgaT = g.folgaT ?? 0; scAuto = g.scAuto ?? 0; scUsos = g.scUsos ?? 0; jzEm = g.rt; ({ trk, L, ceu, rt, fimEm, primeiro, J } = g); this.pronto = g.pronto; grid.length = 0; bots.length = 0; outros.clear(); for (const q of g.g) { const o = { ...q }; grid.push(o); if (o.bot) bots.push(o); else { o.ligado = false; o.solto = J.f === 'corrida'; outros.set(o.id, o); } } },
  };
}
