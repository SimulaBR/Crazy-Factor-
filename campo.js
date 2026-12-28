// O que os eventos ao ar livre têm em comum: gente, equipes, nave, taco, câmera, mapa e placar. Cada evento entra com o seu mundo e os seus ganchos.
import * as THREE from 'three';
import { trocarPeca } from './pecas3d.js?v=261227222841';
const PI = Math.PI, dif = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export const CORES_EQUIPE = ['#ff5a3c', '#2f8fff', '#35c46a', '#ffc21a', '#c05cff', '#ff7ac0', '#18c9c9', '#ff9a3a', '#9ad33a', '#8a6bff', '#d9d9d9', '#b5774a', '#ff4a7a', '#58a8a0', '#e8e05a', '#6f7dff'];
const NOME_EQUIPE = ['Vermelha', 'Azul', 'Verde', 'Amarela', 'Roxa', 'Rosa', 'Ciano', 'Laranja', 'Limão', 'Violeta', 'Branca', 'Marrom', 'Carmim', 'Jade', 'Dourada', 'Anil'];
export const nomeEquipe = (k) => NOME_EQUIPE[k % 16];

// naves, taco e pá, iguais em todos os eventos
export function pecas(cena) {
  const mat = (cor, mais = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: .9, ...mais }), cx = (a, b, c) => new THREE.BoxGeometry(a, b, c), cil = (a, b, c, d = 10) => new THREE.CylinderGeometry(a, b, c, d), escura = mat(0x5d3f28, { flatShading: true });
  // nave que traz e busca: disco com luzes e o facho
  const fazNave = () => { const g = new THREE.Group(), casco = mat(0xe7edf2, { roughness: .3, metalness: .4 }), p = (geo, m, y) => { const q = new THREE.Mesh(geo, m); q.position.y = y; g.add(q); return q; }; const d = new THREE.SphereGeometry(1, 28, 14); d.scale(3.4, .75, 3.4); p(d, casco, 0); const v = new THREE.SphereGeometry(1.35, 20, 12, 0, PI * 2, 0, PI / 2); p(v, mat(0x6fd9ff, { transparent: true, opacity: .75, roughness: .1 }), .45); p(new THREE.TorusGeometry(3.2, .16, 8, 36), mat(0xff8a1f), 0).rotation.x = PI / 2; for (let i = 0; i < 8; i++) { const q = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffe27a : 0x7ff5ff })); q.position.set(Math.cos(i * PI / 4) * 2.5, -.45, Math.sin(i * PI / 4) * 2.5); g.add(q); }
    const f = new THREE.Mesh(new THREE.CylinderGeometry(1, 2.3, 1, 26, 1, true), new THREE.MeshBasicMaterial({ color: 0x9ff4ff, transparent: true, opacity: .32, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); g.add(f); g.visible = false; cena.add(g); return { g, f }; };
  const naves = Array.from({ length: 5 }, fazNave);
  const tabua = mat(0xb9793f), aco = mat(0x9aa5ad, { roughness: .35, metalness: .5 }), taco = () => { const g = new THREE.Group(), a = new THREE.Mesh(cil(.075, .035, .82, 10), tabua), b = new THREE.Mesh(cil(.045, .045, .06, 10), escura); a.position.y = .3; b.position.y = -.13; a.castShadow = true; g.add(a, b); trocarPeca(g, 'Taco'); return g; }, pa = () => { const g = new THREE.Group(), a = new THREE.Mesh(cil(.03, .03, .85, 8), tabua), b = new THREE.Mesh(cx(.26, .34, .04), aco), c = new THREE.Mesh(cx(.2, .05, .05), tabua); a.position.y = .1; b.position.y = -.45; c.position.y = .54; b.castShadow = true; g.add(a, b, c); trocarPeca(g, 'Pa'); return g; };
  // pedra do retorno: só aparece quando o modelo chega, com um brilho em volta
  const pedra = () => { const g = new THREE.Group(), k = new THREE.Group(), v = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), new THREE.MeshBasicMaterial({ color: 0x35e6ff, transparent: true, opacity: .28, depthWrite: false, blending: THREE.AdditiveBlending })); trocarPeca(k, 'Pedra'); k.position.y = v.position.y = .1; g.add(k, v); g.luz = v; const f = new THREE.Group(); g.scale.setScalar(1.4); f.add(g); f.luz = v; return f; };
  return { naves, taco, pa, pedra, fazNave };
}
// ligacao: { local: true, gente } ou { rede, eu, nome, sair, proxima, caiu }. aj: o que o jogo empresta
export function criarCampo(ligacao, aj, modo) {
  const { boneco, trocarCor, CORES, tocarEm, Som, camera, cam, vontade, avisar, largar, PC, tamanho } = aj, { T } = modo, I = modo.mundo(), { cena } = I;
  const el = (t, c = '', x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }, bt = (c, t, faz, tecla) => { const b = el('button', c, t); b.type = 'button'; if (tecla) b.dataset.tecla = tecla; b.addEventListener('click', faz); return b; };
  // ---------- quem manda
  let motor = null, eu = ligacao.eu?.id ?? 'p0', pn = 1, pedidos = [], enviado = '', acaboue = false; const gente = new Map(), dados = new Map(), grupo = new THREE.Group(); cena.add(grupo);
  if (ligacao.local) { motor = modo.motor(); motor.pessoa('p0', { nome: ligacao.eu.nome, animal: ligacao.eu.animal, cor: ligacao.eu.cor, eq: 0 }); motor.ligar('p0', true); ligacao.bonecos.forEach((b, i) => motor.boneco(i, b)); motor.comecar(); }
  const fala = (d) => (motor ? motor.receber('p0', d) : ligacao.rede.enviar(d)), pedir = (t, a = 0) => { pedidos.push({ n: pn = Math.max(pn + 1, Date.now() % 1e9), t, a }); pedidos = pedidos.slice(-4); fala({ q: pedidos }); };
  let G = { f: 'espera', s: 0, e: [], q: '', ...modo.vazio }, gEm = performance.now(), meu = { st: 'livre', t: 0, eq: 0, ...modo.meuVazio }, meuEm = 0, visto = 0, primeira = true;
  const falta = () => Math.max(0, G.s - (performance.now() - gEm) / 1000), jogando = () => G.f === 'jogo' || G.f === 'final';
  // ---------- tela
  const tela = el('div', 'ilha'), topo = el('div', 'i-topo'), relogio = el('b', 'i-relogio'), quadro = el('div', 'i-equipe'), rot = el('div', 'i-rotulos'), mapa = el('section', 'i-mapa'), fim = el('section', 'i-fim'), falas = el('div', 'i-falas'), progresso = el('div', 'i-progresso'), pBarra = el('i'), pTexto = el('span'); progresso.append(pBarra, pTexto);
  const bCavar = bt('i-cavar', modo.principal, () => X.acao(), 'E'), bTaco = bt('i-taco', 'Taco', () => bater(), 'Q'), bPedra = bt('i-pedra', modo.saida, () => (meu.st === 'sai' ? pedir('parar') : pedir('sair')), 'R'), bFala = bt('i-fala', 'Falar', () => { falas.hidden = !falas.hidden; }, 'T'), bMapa = bt('redondo', 'Mapa', () => abrirMapa(mapa.hidden), 'M'), bSair = bt('redondo', 'Sair', () => { confirma.hidden = false; });
  T.FRASES.forEach((f, i) => falas.append(bt('', f, () => { pedir('fala', i); falas.hidden = true; balao(meuRot, f); }))); falas.hidden = true;
  const confirma = el('div', 'i-confirma'); { const c = el('div'), p = el('p'); c.append(el('b', '', modo.perguntaSair), p, bt('', 'Ficar', () => { confirma.hidden = true; }), bt('forte', 'Sair', () => sair())); confirma.append(c); confirma.hidden = true; confirma.p = p; }
  const cMapa = el('canvas'); { const h = el('header'); h.append(el('span', '', modo.nome), bt('', 'Fechar', () => abrirMapa(false))); mapa.append(h, cMapa); mapa.hidden = true; } fim.hidden = true; topo.append(bMapa, bSair); tela.append(rot, relogio, quadro, topo, progresso, bFala, bTaco, bPedra, bCavar, falas, mapa, fim, confirma); document.getElementById('palco').append(tela); progresso.hidden = true;
  const rotulo = (nome, cor) => { const r = el('div', 'rotulo'), b = el('div', 'baloes'), n = el('div', 'nome', nome); n.style.boxShadow = `inset 0 -3px 0 ${cor}`; r.append(b, n); r.baloes = b; rot.append(r); return r; }, balao = (r, t) => { const b = el('div', 'balao', t); r.baloes.append(b); while (r.baloes.children.length > 2) r.baloes.firstChild.remove(); setTimeout(() => b.classList.add('sumindo'), 4200); setTimeout(() => b.remove(), 4700); };
  const ctx = { get G() { return G; }, get meu() { return meu; }, get eu() { return eu_; }, get id() { return eu; }, gente, I, T, tela, el, bt, avisar, Som, pedir, cam, camera, jogando, falta, mapa, cMapa, perto: (p, a) => perto(p, a), abrirMapa: (v) => abrirMapa(v), tamanho }, X = modo.ganchos(ctx); const meuRot = rotulo(ligacao.eu.nome, '#fff'); meuRot.classList.add('meu');
  const v3 = new THREE.Vector3(), porRot = (r, p, v) => { if (!v) { r.hidden = true; return; } v3.set(p.x, p.y + 2.35, p.z).project(camera); const [W, H] = tamanho(); r.hidden = v3.z > 1 || Math.abs(v3.x) > 1.2 || Math.abs(v3.y) > 1.2; if (!r.hidden) r.style.transform = `translate(${(v3.x * .5 + .5) * W}px,${(-v3.y * .5 + .5) * H}px) translate(-50%,-100%)`; };
  // ---------- gente
  const novo = (id, q) => { const o = { id, ...q, grupo: new THREE.Group(), pos: new THREE.Vector3(), quer: null, rumo: 0, alto: 0, st: 'livre', bau: -1, go: null, acoes: {}, atual: '', anel: null, m0: 0 }; grupo.add(o.grupo); const a = new THREE.Mesh(new THREE.RingGeometry(.5, .62, 28), new THREE.MeshBasicMaterial({ color: CORES_EQUIPE[q.eq % 16], transparent: true, opacity: .85, depthWrite: false })); a.rotation.x = -PI / 2; a.position.y = .05; o.anel = a; o.grupo.add(a); vestir(o); return o; };
  async function vestir(o) { try { const p = await boneco(o.an); if (acaboue) return largar(p.corpo); Object.assign(o, p, { acoes: {}, atual: '' }); modo.clipes?.(o); trocarCor(o.corpo, CORES[modo.corDe?.(o) ?? o.c] ?? CORES.branco); o.grupo.add(o.corpo); if (modo.maos) { o.grupo.updateWorldMatrix(true, true); return modo.maos(o, I); } const mao = o.corpo.getObjectByName('mixamorigRightHand'); if (mao) { o.taco = I.taco(); o.pa = I.pa(); o.pedra = I.pedra?.(); const e = new THREE.Vector3(); o.grupo.updateWorldMatrix(true, true); mao.getWorldScale(e); for (const f of [o.taco, o.pa, o.pedra]) { if (!f) continue; f.visible = false; f.scale.setScalar(1 / e.x); f.position.set(0, .1 / e.x, .03 / e.x); mao.add(f); } o.pa.rotation.x = PI; o.pa.scale.multiplyScalar(1.25); } } catch (e) { console.warn('boneco', e); } }
  const eu_ = novo(eu, { n: ligacao.eu.nome, an: ligacao.eu.animal, c: ligacao.eu.cor, eq: 0 });
  const toca = (o, nome, op = {}) => { if (o.corpo) tocarEm(o, nome, op); }, chao = (x, z) => Math.max(-.62, T.altura(x, z));
  const qw = new THREE.Quaternion();
  function ferramenta(o) { if (modo.maos) return X.ferramenta(o); if (!o.taco) return; const cava = o.st === 'cava'; o.pa.visible = cava && !modo.semPa; if (o.pedra) { o.pedra.visible = o.st === 'sai'; o.pedra.luz.scale.setScalar(1 + Math.sin(performance.now() / 180) * .22); } o.taco.visible = !cava && !X.maosCheias(o) && (performance.now() < (o.bateAte ?? 0) || o.st === 'livre') && G.f !== 'descida'; }
  function animar(o, dt, vel) {
    const s = o.st, h = performance.now();
    if (s !== o.stAntes) { if (s === 'tonto') { toca(o, 'Cair_no_Chao', { umaVez: true, ritmo: 1.5 }); o.levanta = h + (T.TONTO - 1.3) * 1000; if (o === eu_) navigator.vibrate?.(160); Som.efeito('Passos', perto(o.pos, 22) * .9, 0, .5); } o.stAntes = s; }
    if (s === 'tonto') { if (o.levanta && h > o.levanta) { o.levanta = 0; toca(o, 'Levantar', { umaVez: true, ritmo: 1.6 }); } }
    else if (X.animar?.(o, vel, h, toca)) { /* o evento escolheu */ }
    else if (s === 'cava') { toca(o, 'Puxar_do_Chao', { ritmo: 1.5 }); if (Math.random() < dt * 2.4) Som.efeito('Passos', perto(o.pos, 16) * .6, 0, .62); } else if (s === 'sai' || G.f === 'descida') toca(o, 'Flutuar', { transicao: .4 });
    else if (h < (o.bateAte ?? 0)) { /* balançando o taco */ } else if (X.maosCheias(o)) toca(o, vel > .3 ? 'Carregar_Caixa_Andando' : 'Caixa_Parado', { ritmo: vel > .3 ? 2.1 : 1, transicao: .2 }); else if (vel > 2.4) toca(o, 'Correr', { ritmo: 1.38 * Math.min(1.15, vel / 3.6) }); else if (vel > .25) toca(o, 'Andar', { ritmo: vel / .75 }); else toca(o, 'Parado');
    o.mix?.update(s === 'gelo' ? 0 : dt); if (h > (o.passoEm ?? 0) && vel > .5 && s === 'livre' && !o.vy) { o.passoEm = h + (vel > 2.4 ? 330 : 520); Som.efeito('Passos', perto(o.pos, 14) * (o === eu_ ? .22 : .3), 0, .8); }
  }
  function cair(o, dt) { const y = chao(o.pos.x, o.pos.z); if (!modo.queda || y >= o.pos.y - .06) { o.pos.y = modo.queda && y - o.pos.y < 1 ? o.pos.y + (y - o.pos.y) * Math.min(1, dt * 20) : y; o.vy = 0; return; } o.vy = (o.vy ?? 0) + 20 * dt; o.pos.y = Math.max(y, o.pos.y - o.vy * dt); }
  const perto = (p, a) => Math.max(0, 1 - Math.hypot(p.x - eu_.pos.x, p.z - eu_.pos.z) / a);
  function golpear(o) { if (X.golpear) return X.golpear(o); o.bateAte = performance.now() + 620; toca(o, 'Facada', { umaVez: true, ritmo: 1.55, transicao: .05 }); Som.efeito('Passos', perto(o.pos, 18) * .5, 0, 1.7); }
  // ---------- pedidos do jogador
  let tacoEm = 0; const alvo = () => { let m = null, d = T.ALCANCE_TACO - .1; for (const o of gente.values()) { if (o.eq === meu.eq || o.oc || o.st === 'tonto' || o.st === 'fora') continue; const q = Math.hypot(o.pos.x - eu_.pos.x, o.pos.z - eu_.pos.z); if (q < d) { d = q; m = o; } } return m; };
  function bater() { if (modo.maos) return X.teclaQ(); if (!jogando() || meu.st !== 'livre' || X.maosCheias(eu_) || performance.now() < tacoEm) return; tacoEm = performance.now() + T.ESPERA_TACO * 1000; const a = alvo(); if (a) { eu_.rumo = Math.atan2(a.pos.x - eu_.pos.x, a.pos.z - eu_.pos.z); mandarLugar(true); } pedir('taco'); golpear(eu_); }
  function mandarLugar(ja) { const p = [Math.round(eu_.pos.x * 100) / 100, Math.round(eu_.pos.z * 100) / 100, Math.round(dif(0, eu_.rumo) * 100) / 100], s = p.join(); if (s === enviado && !ja) return; enviado = s; fala({ p }); }
  // ---------- o que chega
  function receber(p, d) {
    if (p.g) { const f = G.f; G = { r: G.r, ...p.g }; gEm = performance.now(); if (G.f !== f) mudouFase(f); for (const e of G.e) if (e.i > visto) { visto = e.i; if (!primeira) X.anuncio(e); } primeira = false; X.chegou(); }
    if (p.eu) { const a = meu; meu = p.eu; meuEm = performance.now(); eu_.st = meu.st; eu_.eq = meu.eq; eu_.anel.material.color.set(CORES_EQUIPE[meu.eq % 16]); if (modo.corDe && a.eq !== meu.eq && eu_.corpo) trocarCor(eu_.corpo, CORES[modo.corDe(eu_)]); X.meMudou(a, meu); if (a.st !== 'tonto' && meu.st === 'tonto') avisar('Derrubaram você!', 2200); if (a.st !== 'fora' && meu.st === 'fora') avisar('Você saiu em segurança!', 4000); }
    if (p.l) for (const [id] of p.l) { const q = d.get(id); if (!q) continue; let o = gente.get(id); if (!o) { if (!q.an) continue; o = novo(id, { n: q.n, an: q.an, c: q.c, eq: q.eq }); o.rot = rotulo(q.n, CORES_EQUIPE[q.eq % 16]); gente.set(id, o); o.go = q.go ?? 0; } o.oc = q.oc; o.st = q.st ?? 'livre'; X.outroMudou(o, q); o.off = q.off; if (q.p) { const longe = !o.quer || Math.hypot(q.p[0] - o.pos.x, q.p[1] - o.pos.z) > 9; o.quer = q.p; if (longe) { o.pos.set(q.p[0], 0, q.p[1]); o.rumo = q.p[2]; } } if (q.go !== undefined && q.go !== o.go) { if (o.go !== null) golpear(o); o.go = q.go; } if (q.m && q.m[0] > o.m0) { o.m0 = q.m[0]; if (!o.oc && Math.hypot(o.pos.x - eu_.pos.x, o.pos.z - eu_.pos.z) < 30 || q.eq === meu.eq) balao(o.rot, T.FRASES[q.m[1]] ?? ''); } }
    if (p.lu && !X.luSuave?.(p.lu)) { eu_.pos.x = p.lu[0]; eu_.pos.z = p.lu[1]; enviado = ''; if (G.f === 'descida' || G.f === 'espera' || G.f === 'escolha') { eu_.rumo = Math.atan2(-p.lu[0], -p.lu[1]); cam.giro = eu_.rumo + PI; cam.alt = .3; } }
    if (p.x) X.efeitos(p.x); pintarEquipe();
  }
  function mudouFase(f) { X.fase?.(f); if (G.f === 'fim') mostrarFim(); }
  let equipeS = '';
  function pintarEquipe() {
    const l = [eu_, ...[...gente.values()].filter((o) => o.eq === meu.eq)], s = JSON.stringify([l.map((o) => [o.n, o.st, X.leva(o)]), X.bolso(), meu.eq]); if (s === equipeS) return; equipeS = s;
    quadro.replaceChildren(el('b', '', `Equipe ${nomeEquipe(meu.eq)}`), ...l.map((o) => el('span', o.st === 'fora' ? 'saiu' : '', `${o.n}${o.st === 'fora' ? ' (saiu)' : X.leva(o)}`)), el('em', '', X.bolso())); quadro.style.setProperty('--cor', CORES_EQUIPE[meu.eq % 16]);
  }
  function abrirMapa(v) { mapa.hidden = !v; if (v) pintarMapa(); }
  let mapaEm = 0;
  function pintarMapa() {
    mapaEm = performance.now(); const [, H] = tamanho(), n = Math.round(Math.min(H - 84, 560)), d = Math.min(2, devicePixelRatio); if (cMapa.width !== n * d) { cMapa.width = cMapa.height = n * d; cMapa.style.width = cMapa.style.height = `${n}px`; } const g = cMapa.getContext('2d'), X_ = (x) => (x / modo.lado + .5) * n; g.setTransform(d, 0, 0, d, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(modo.mapa(), 0, 0, n, n); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "800 13px 'Baloo 2', system-ui, sans-serif"; g.lineJoin = 'round';
    const nome = (t, x, z) => { g.lineWidth = 4; g.strokeStyle = '#fffbe9d0'; g.strokeText(t, X_(x), X_(z)); g.fillStyle = '#4a3a22'; g.fillText(t, X_(x), X_(z)); }; X.noMapa(g, X_, nome);
    for (const o of [...[...gente.values()].filter((q) => q.eq === meu.eq && q.st !== 'fora'), eu_]) { const c = CORES_EQUIPE[meu.eq % 16], x = X_(o.pos.x), z = X_(o.pos.z), a = o.rumo; g.fillStyle = o === eu_ ? '#fff' : c; g.strokeStyle = o === eu_ ? c : '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + Math.sin(a) * 10, z + Math.cos(a) * 10); g.lineTo(x + Math.sin(a + 2.4) * 8, z + Math.cos(a + 2.4) * 8); g.lineTo(x + Math.sin(a - 2.4) * 8, z + Math.cos(a - 2.4) * 8); g.closePath(); g.fill(); g.stroke(); }
  }
  function mostrarFim() {
    if (X.fim) { mapa.hidden = falas.hidden = confirma.hidden = true; X.fim(fim, G.r ?? [], ligacao.local, sair); if (ganho) fim.moedas.textContent = ganho; fim.hidden = false; return; }
    const r = G.r ?? [], eqs = new Map(); for (const q of r) { if (!eqs.has(q.eq)) eqs.set(q.eq, []); eqs.get(q.eq).push(q); } const eu2 = r.find((q) => q.id === eu), l = [...eqs].sort((a, b) => b[1].reduce((s, q) => s + q.moedas, 0) - a[1].reduce((s, q) => s + q.moedas, 0)), t = el('div', 'i-placar');
    for (const [e, g] of l) { const x = el('div', e === meu.eq ? 'eu' : ''); x.style.setProperty('--cor', CORES_EQUIPE[e % 16]); x.append(el('b', '', nomeEquipe(e)), el('span', '', g.map((q) => q.nome + (q.saiu ? '' : ' (ficou)')).join(', ')), el('em', '', `${X.naPlaca(g)}${g.reduce((s, q) => s + q.moedas, 0)} moedas`)); t.append(x); }
    fim.moedas = el('p', 'i-ganho', eu2?.saiu ? `Você levou ${eu2.moedas} moedas${X.meuGanho(eu2)}${ligacao.local ? '. No treino não vale nada.' : ''}` : 'Você não saiu a tempo e perdeu o que carregava.'); if (ganho) fim.moedas.textContent = ganho;
    const b = el('div', 'i-botoes'); b.append(bt('', 'Sair', () => sair())); b.append(bt('forte', ligacao.local ? 'Treinar de novo' : 'Jogar outra', () => sair(true))); fim.replaceChildren(el('h2', '', eu2?.saiu ? 'Você escapou!' : modo.ficou), fim.moedas, t, b); fim.hidden = false; mapa.hidden = falas.hidden = confirma.hidden = true;
  }
  let ganho = '';
  function sair(outra = false, calado = false) { if (acaboue) return; acaboue = true; tela.remove(); cena.remove(grupo); for (const o of [eu_, ...gente.values()]) if (o.corpo) { o.mix?.stopAllAction(); largar(o.corpo); } for (const n of I.naves) n.g.visible = false; X.limpar(); aj.acabou(ligacao, outra, calado, G.f); }
  // ---------- a cada quadro
  let mandaEm = 0, camY = 3;
  function mover(dt) {
    const p = eu_.pos, q = jogando() && meu.st === 'livre' && mapa.hidden ? X.forca?.() ?? vontade() : null; eu_.vel = 0; X.mover?.(dt); if (jogando() && (meu.st === 'cava' || meu.st === 'sai') && vontade() && performance.now() - meuEm > 350) { pedir('parar'); meu = { ...meu, st: 'livre' }; eu_.st = 'livre'; }
    if (q) { const bate = performance.now() < (eu_.bateAte ?? 0), v = (q.corre ? X.vel() : 1.9) * (T.altura(p.x, p.z) < -.25 ? .62 : 1) * (bate ? .35 : 1), x = p.x, z = p.z; if (!bate && performance.now() > (eu_.miraAte ?? 0)) eu_.rumo += dif(eu_.rumo, q.a) * (1 - Math.exp(-dt * 11)); T.andar(p, Math.sin(q.a) * v * dt, Math.cos(q.a) * v * dt, X.passagens?.()); eu_.vel = Math.hypot(p.x - x, p.z - z) / Math.max(dt, 1e-4); }
    if (performance.now() > mandaEm) { mandaEm = performance.now() + 100; if (jogando()) mandarLugar(); }
  }
  function altos(o) { // subindo ou descendo pelo facho
    if (G.f === 'descida') { const k = Math.max(0, Math.min(1, (falta() - 2.5) / 5)); return k * k * (3 - 2 * k) * 11; } if (o.st === 'sai') { const k = Math.max(0, (performance.now() - (o.saiEm ??= performance.now())) / 1000 / T.SAIDA); return .25 + Math.sin(performance.now() / 420) * .08 + Math.max(0, k - .72) * 34; } o.saiEm = null; return 0;
  }
  const CIMA = new THREE.Vector3(0, 1, 0), tamA = new THREE.Vector3(); let distA = 5; const tapado = X.tapado;
  function camera_(dt) {
    let o = eu_; if (meu.st === 'fora') o = [...gente.values()].find((q) => q.eq === meu.eq && q.st !== 'fora' && !q.oc) ?? eu_; const p = o.pos, dentro = X.dentro(p), quer = Math.min(cam.dist * 1.15, dentro?.dist ?? 9), alt = Math.max(dentro?.baixo ?? -.05, Math.min(dentro?.alto ?? 1.15, cam.alt)); v3.set(p.x, p.y + o.alto * .85 + 1.5, p.z); cam.foco.lerp(v3, 1 - Math.exp(-dt * 12)); if (cam.foco.distanceTo(v3) > 14) cam.foco.copy(v3);
    let d0 = quer; for (; d0 > 2 && !dentro?.livre && tapado(cam.foco.x + Math.sin(cam.giro) * Math.cos(alt) * d0, cam.foco.y + Math.sin(alt) * d0, cam.foco.z + Math.cos(cam.giro) * Math.cos(alt) * d0); d0 -= .4); if (d0 <= 2) d0 = quer; distA += (d0 - distA) * (1 - Math.exp(-dt * (d0 < distA ? 14 : 3))); const dist = distA;
    const x = cam.foco.x + Math.sin(cam.giro) * Math.cos(alt) * dist, z = cam.foco.z + Math.cos(cam.giro) * Math.cos(alt) * dist; let y = cam.foco.y + Math.sin(alt) * dist; y = Math.max(y, T.altura(x, z) + .7, .5); if (dentro?.teto) y = Math.min(y, dentro.teto); camY += (y - camY) * (1 - Math.exp(-dt * 14)); if (Math.abs(camY - y) > 6) camY = y; camera.position.set(x, camY, z); camera.lookAt(cam.foco);
    // árvore entre a câmera e o jogador some, para não tapar a tela
    const cx = camera.position.x, cz = camera.position.z, dx = cam.foco.x - cx, dz = cam.foco.z - cz, L2 = dx * dx + dz * dz || 1;
    for (const [tipo, copa] of modo.copas) { const q = I.plantas[tipo]; let mudou = false; q.l.forEach((o, i) => { const ax = o.x - cx, az = o.z - cz; let quer = 1; if (ax * ax + az * az < 150) { const s = (ax * dx + az * dz) / L2; if (s > -.35 && s < .93) { const u = Math.max(0, s); if (Math.hypot(ax - dx * u, az - dz * u) < copa * o.t + (s < 0 ? .4 : 0)) quer = 0; } } if (o.k === quer) return; o.k += Math.sign(quer - o.k) * Math.min(Math.abs(quer - o.k), dt * 6); I.M4.compose(v3.set(o.x, o.y, o.z), qw.setFromAxisAngle(CIMA, o.g), tamA.setScalar(Math.max(.001, o.t * o.k))); for (const m of q.ms) m.setMatrixAt(i, I.M4); mudou = true; }); if (mudou) for (const m of q.ms) m.instanceMatrix.needsUpdate = true; }
  }
  function passo(dt) {
    if (acaboue) return; const h = performance.now(); if (motor) { motor.passo(dt); if ((passo.n = (passo.n ?? 0) + 1) % 4 === 0) { const q = motor.pacote('p0'); if (q) { if (q.l) for (const [id, x] of q.l) dados.set(id, { ...dados.get(id), ...x }); receber(q, dados); } } if (motor.encerrado) motor = null; }
    if (acaboue) return; mover(dt); eu_.alto = altos(eu_); cair(eu_, dt); animar(eu_, dt, eu_.vel); eu_.grupo.visible = meu.st !== 'fora'; eu_.grupo.position.set(eu_.pos.x, eu_.pos.y + eu_.alto, eu_.pos.z); eu_.grupo.rotation.y = eu_.rumo; eu_.anel.position.y = .05 - eu_.alto; ferramenta(eu_);
    for (const o of gente.values()) { const v = !o.oc && o.st !== 'fora' && !!o.quer; o.grupo.visible = v; if (!v) { o.rot.hidden = true; continue; } const x = o.pos.x, z = o.pos.z, k = 1 - Math.exp(-dt * 11); o.pos.x += (o.quer[0] - x) * k; o.pos.z += (o.quer[1] - z) * k; o.vel = (o.vel ?? 0) + (Math.hypot(o.pos.x - x, o.pos.z - z) / Math.max(dt, 1e-4) - (o.vel ?? 0)) * Math.min(1, dt * 8); o.rumo += dif(o.rumo, o.quer[2]) * k; cair(o, dt); o.alto = altos(o); animar(o, dt, o.vel); o.grupo.position.set(o.pos.x, o.pos.y + o.alto, o.pos.z); o.grupo.rotation.y = o.rumo; o.anel.position.y = .05 - o.alto; ferramenta(o); }
    X.quadro(h, dt);
    // naves: na chegada, uma por equipe por perto; na saída, uma por pessoa
    { const l = []; if (G.f === 'descida') { const e = new Map(); for (const o of [eu_, ...gente.values()]) if (o.grupo.visible) { const q = e.get(o.eq) ?? [0, 0, 0]; q[0] += o.pos.x; q[1] += o.pos.z; q[2]++; e.set(o.eq, q); } for (const q of e.values()) l.push([q[0] / q[2], q[1] / q[2], Math.max(0, 3 - falta()) ** 2 * 3]); } else for (const o of [eu_, ...gente.values()]) if (o.st === 'sai' && o.grupo.visible) l.push([o.pos.x, o.pos.z, Math.max(0, 1 - (h - (o.saiEm ?? h)) / 1500) * 22]);
      I.naves.forEach((n, i) => { const q = l[i]; n.g.visible = !!q; if (!q) return; const c = T.altura(q[0], q[1]), y = c + 12.5 + q[2]; n.g.position.set(q[0], y, q[1]); n.g.rotation.y = h / 900; n.f.visible = q[2] < 2.5; n.f.scale.y = y - c; n.f.position.y = -(y - c) / 2; }); }
    X.luz(h, dt);
    camera_(dt); I.sol.position.set(cam.foco.x + 14, cam.foco.y + 26, cam.foco.z + 10); I.sol.target.position.copy(cam.foco); camera.updateMatrixWorld();
    for (const o of gente.values()) if (o.grupo.visible) { const d = Math.hypot(o.pos.x - eu_.pos.x, o.pos.z - eu_.pos.z); porRot(o.rot, o.grupo.position, o.eq === meu.eq || d < 20 || X.mostraNome(o)); } porRot(meuRot, eu_.grupo.position, meuRot.baloes.childElementCount > 0);
    pintarTela(h);
  }
  function pintarTela(h) {
    const s = Math.ceil(falta()), t = X.textoFase?.() ?? (G.f === 'descida' ? modo.chegando : G.f === 'fim' ? '' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`); if (relogio.textContent !== t) relogio.textContent = t; relogio.classList.toggle('pressa', G.f === 'final'); const j = jogando() && meu.st !== 'fora', tx = (q, v) => { if (q.textContent !== v) q.textContent = v; };
    bTaco.hidden = !!modo.maos || !j || X.maosCheias(eu_) || meu.st !== 'livre'; bTaco.disabled = h < tacoEm; bTaco.classList.toggle('alvo', j && !!alvo()); bFala.hidden = !j; bCavar.disabled = bPedra.disabled = meu.st === 'tonto'; X.tela(h, j, tx, { bCavar, bPedra });
    const [tCava, oque] = X.fazendo(), dur = meu.st === 'cava' ? tCava : meu.st === 'sai' ? T.SAIDA : 0; progresso.hidden = !dur || !j; if (dur) { const q = Math.max(0, meu.t - (h - meuEm) / 1000); pBarra.style.width = `${Math.min(100, (1 - q / dur) * 100)}%`; tx(pTexto, meu.st === 'cava' ? oque : `Saindo em ${Math.ceil(q)}…`); }
    if (!mapa.hidden && h - mapaEm > 250) pintarMapa(); if (!confirma.hidden) tx(confirma.p, meu.st === 'fora' || G.f === 'fim' ? 'Sua parte já está garantida.' : modo.perde ?? 'Você perde o que estiver carregando.'); if (meu.st === 'fora' && G.f !== 'fim') tx(bSair, 'Voltar');
  }
  const teclas = { e: () => X.acao(), q: bater, r: () => (X.teclaR ? X.teclaR() : bPedra.click()), f: () => X.teclaF?.(), m: () => abrirMapa(mapa.hidden), t: () => bFala.click(), escape: () => { mapa.hidden = falas.hidden = true; } }; teclas[' '] = teclas.e;
  if (!motor) { ligacao.rede.aoPacote = (p, d) => receber(p, d); ligacao.rede.aoVoz = () => {}; ligacao.rede.aoEstado = (e) => { if (e === 'ligando') avisar('Sem sinal. Tentando voltar…', 4000); }; ligacao.rede.aoFim = (m) => { if (G.f === 'fim' && m === 'acabou') return; if (!acaboue) { sair(false, true); ligacao.caiu?.(m); } }; ligacao.rede.comecar(); }
  return { cena, passo, tecla: (k) => teclas[k]?.(), sair, moedas(t) { ganho = t; if (fim.moedas) fim.moedas.textContent = t; }, get teste() { return { G, meu, eu: eu_, gente, motor, pedir }; } };
}
