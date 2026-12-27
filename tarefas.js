// Tarefas (lugar e minijogo) e aparência das pistas.
import * as THREE from 'three';

export const TAREFAS = [
  { nome: 'Digitar o código', sala: 'pon', x: -3.4, z: -22.6, rumo: Math.PI, anim: 'Digitar_Painel' },
  { nome: 'Consertar a fiação', sala: 'ele', x: -16.4, z: 6.4, rumo: -Math.PI / 2, anim: 'Consertar' },
  { nome: 'Trocar o filtro de ar', sala: 'oxi', x: 13.6, z: 9.8, rumo: 0, anim: 'Consertar' },
  { nome: 'Religar o gerador', sala: 'maq', x: 3.2, z: -1.75, rumo: Math.PI, anim: 'Consertar' },
  { nome: 'Regar as plantas', sala: 'est', x: 12.3, z: -7.6, rumo: Math.PI / 2, anim: 'Consertar' },
  { nome: 'Alinhar o telescópio', sala: 'obs', x: 0, z: -8.4, rumo: Math.PI, anim: 'Digitar_Painel' },
  { nome: 'Separar a reciclagem', sala: 'rec', x: -4.2, z: 9.35, rumo: 0, anim: 'Consertar' },
  { nome: 'Carregar as baterias', sala: 'bat', x: 16.4, z: -7.5, rumo: Math.PI / 2, anim: 'Consertar' },
];
export const LABORATORIO = { sala: 'lab', x: 13, z: -6.4, rumo: Math.PI };
export const PISTAS = ['Marca de cauda', 'Tufo de pelo', 'Retalho do traje', 'Fio do traje'];

const M = (cor, mais) => new THREE.MeshStandardMaterial({ color: cor, roughness: .8, ...mais });
const cartao = M(0xf4f1e6), escuro = M(0x3a3f44), pelo = M(0x8b7a66), pano = M(0x9aa3a6, { side: THREE.DoubleSide }), sacola = new THREE.MeshStandardMaterial({ color: 0xbfeff0, transparent: true, opacity: .28, roughness: .2, depthWrite: false });
export function objetoPista(tipo) { // tons neutros de propósito: a cor não entrega ninguém
  const g = new THREE.Group(), add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; g.add(m); return m; };
  if (tipo === 0) { add(new THREE.BoxGeometry(.34, .03, .26), cartao, 0, .02, 0); add(new THREE.TorusGeometry(.09, .022, 6, 18, 4), escuro, 0, .04, 0, Math.PI / 2); }
  if (tipo === 1) for (let i = 0; i < 9; i++) { const a = i * 2.4; add(new THREE.ConeGeometry(.022, .2 + (i % 3) * .05, 5), pelo, Math.sin(a) * .05, .1, Math.cos(a) * .05, Math.cos(a) * .55, 0, -Math.sin(a) * .55); }
  if (tipo === 2) { const q = new THREE.PlaneGeometry(.32, .28, 6, 6), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * .025 + Math.cos(p.getY(i) * 18) * .025); q.computeVertexNormals(); add(q, pano, 0, .06, 0, -Math.PI / 2, 0, .4); }
  if (tipo === 3) { add(new THREE.CylinderGeometry(.07, .07, .16, 14), cartao, 0, .09, 0); add(new THREE.TorusGeometry(.085, .035, 8, 18), pano, 0, .09, 0, Math.PI / 2); }
  const b = add(new THREE.BoxGeometry(.42, .3, .34), sacola, 0, .15, 0); b.castShadow = false;
  const aro = new THREE.Mesh(new THREE.RingGeometry(.36, .44, 28), new THREE.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: .9 })); aro.rotation.x = -Math.PI / 2; aro.position.y = .015; g.add(aro); g.userData.aro = aro;
  return g;
}

// ---------- minijogos: cada um enche a caixa e chama fim() quando termina
const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e; };
const sorte = (n) => Math.floor(Math.random() * n);
const mexer = (l) => { for (let i = l.length - 1; i > 0; i--) { const k = sorte(i + 1); [l[i], l[k]] = [l[k], l[i]]; } return l; };

function codigo(caixa, dica, fim) {
  const certo = Array.from({ length: 5 }, () => sorte(10)).join(''); let feito = '';
  dica.textContent = 'Digite o código do dia';
  const alvo = el('div', 'visor', certo.split('').join(' ')), visor = el('div', 'visor claro', '_ _ _ _ _'), teclado = el('div', 'teclado');
  const tecla = (n) => {
    if (feito.length >= 5) return;
    feito += n; visor.textContent = feito.padEnd(5, '_').split('').join(' '); visor.classList.remove('erro');
    if (certo.startsWith(feito)) { if (feito === certo) { visor.classList.add('certo'); setTimeout(fim, 350); } return; }
    visor.classList.add('erro'); feito = ''; dica.textContent = 'Código errado. Tente de novo';
  };
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 0]) { const b = el('button', '', n); b.addEventListener('click', () => tecla(String(n))); teclado.append(b); }
  caixa.append(alvo, visor, teclado);
  return { tecla: (k) => { if (/^\d$/.test(k)) tecla(k); } };
}
function fios(caixa, dica, fim) {
  dica.textContent = 'Toque em um fio da esquerda e no par dele à direita';
  const F = [['#d72828', '●'], ['#285ad7', '■'], ['#f0b400', '▲'], ['#2d9b4b', '◆']], esq = mexer([0, 1, 2, 3]), dir = mexer([0, 1, 2, 3]), q = el('div', 'fios'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
  let sel = null, n = 0; const lados = [el('div'), el('div')];
  [esq, dir].forEach((l, k) => l.forEach((f, i) => {
    const b = el('button', '', F[f][1]); b.style.background = F[f][0]; b.setAttribute('aria-label', `${k ? 'Direita' : 'Esquerda'}, fio ${'círculo quadrado triângulo losango'.split(' ')[f]}`);
    b.addEventListener('click', () => {
      if (b.disabled) return;
      if (!k) { sel?.b.classList.remove('sel'); sel = { f, i, b }; b.classList.add('sel'); return; }
      if (!sel) { dica.textContent = 'Comece pelo lado esquerdo'; return; }
      if (sel.f !== f) { dica.textContent = 'Esse não é o par. Tente outro'; sel.b.classList.remove('sel'); sel = null; return; }
      const p = document.createElementNS(svg.namespaceURI, 'path'), y0 = 12.5 + sel.i * 25, y1 = 12.5 + i * 25;
      p.setAttribute('d', `M0 ${y0}C50 ${y0} 50 ${y1} 100 ${y1}`); p.setAttribute('stroke', F[f][0]); svg.append(p);
      sel.b.classList.remove('sel'); sel.b.disabled = b.disabled = true; sel = null;
      if (++n === 4) setTimeout(fim, 350);
    });
    lados[k].append(b);
  }));
  q.append(lados[0], svg, lados[1]); caixa.append(q);
  return {};
}
function filtro(caixa, dica, fim, passos = ['Segure para soltar o filtro velho', 'Segure para encaixar o novo', 'Segure para girar a trava']) {
  let k = 0, t = 0, seg = false;
  const b = el('button', 'segurar', 'Segurar'), pts = el('div', 'passos'); passos.forEach(() => pts.append(el('i')));
  const pinta = () => { dica.textContent = passos[k] ?? 'Pronto'; b.style.setProperty('--p', `${Math.min(1, t / 1.6) * 100}%`); [...pts.children].forEach((p, i) => p.classList.toggle('feito', i < k)); };
  b.addEventListener('pointerdown', (e) => { seg = true; b.setPointerCapture?.(e.pointerId); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { seg = false; });
  b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') seg = true; }); b.addEventListener('keyup', () => { seg = false; }); b.addEventListener('contextmenu', (e) => e.preventDefault());
  pinta(); caixa.append(b, pts); b.focus({ preventScroll: true });
  return { passo(dt) { if (k >= passos.length) return; t = seg ? t + dt : Math.max(0, t - dt * 2); if (t >= 1.6) { t = 0; k++; seg = false; if (k >= passos.length) setTimeout(fim, 300); } pinta(); } };
}
function gerador(caixa, dica, fim) {
  dica.textContent = 'Toque em Parar com o ponteiro no verde: 3 vezes';
  const pista = el('div', 'medidor'), zona = el('b'), pont = el('i'), b = el('button', 'parar', 'Parar'), pts = el('div', 'passos'); for (let i = 0; i < 3; i++) pts.append(el('i'));
  let n = 0, x = 0, s = 1, z = 40; const L = 22, nova = () => { z = 5 + Math.random() * (90 - L); zona.style.left = `${z}%`; zona.style.width = `${L}%`; }; nova();
  b.addEventListener('click', () => { if (n > 2) return; if (x >= z - 1 && x <= z + L + 1) { n++; nova(); dica.textContent = n > 2 ? 'Gerador ligado' : 'Boa! Mais uma'; if (n > 2) setTimeout(fim, 350); } else { n = Math.max(0, n - 1); dica.textContent = 'Fora do verde. De novo'; } [...pts.children].forEach((p, i) => p.classList.toggle('feito', i < n)); });
  pista.append(zona, pont); caixa.append(pista, b, pts); b.focus({ preventScroll: true });
  return { passo(dt) { if (n > 2) return; x += s * dt * (62 + n * 16); if (x > 100) { x = 100; s = -1; } if (x < 0) { x = 0; s = 1; } pont.style.left = `${x}%`; } };
}
function disjuntores(caixa, dica, fim) {
  dica.textContent = 'Ligue todos os disjuntores'; const q = el('div', 'disjuntores'), on = Array.from({ length: 6 }, () => Math.random() < .3); if (on.every(Boolean)) on[0] = false; let ok = false;
  on.forEach((v, i) => { const b = el('button'), pinta = () => { b.setAttribute('aria-pressed', String(on[i])); b.textContent = on[i] ? 'Ligado' : 'Desligado'; }; pinta();
    b.addEventListener('click', () => { if (ok) return; on[i] = !on[i]; const v2 = (i + 1) % 6; if (on[i] && Math.random() < .28 && on[v2]) { on[v2] = false; dica.textContent = 'Um deles desarmou. Ligue de novo'; } [...q.children].forEach((c) => c.pinta()); if (on.every(Boolean)) { ok = true; dica.textContent = 'Energia de volta'; setTimeout(fim, 350); } }); b.pinta = pinta; q.append(b); });
  caixa.append(q); return {};
}
const regar = (c, d, f) => filtro(c, d, f, ['Segure para encher o regador', 'Segure para regar os tomates', 'Segure para regar as mudas']);
function telescopio(caixa, dica, fim) {
  dica.textContent = 'Leve a estrela até o centro da mira'; const q = el('div', 'mira'), e = el('i'), p = [20 + Math.random() * 20, 60 + Math.random() * 25]; let ok = false; if (Math.random() < .5) p[0] = 100 - p[0]; if (Math.random() < .5) p[1] = 100 - p[1];
  const pinta = () => { e.style.left = `${p[0]}%`; e.style.top = `${p[1]}%`; if (!ok && Math.hypot(p[0] - 50, p[1] - 50) < 4) { ok = true; q.classList.add('certo'); dica.textContent = 'Alinhado'; setTimeout(fim, 400); } };
  const b = el('div', 'setas'); let v = [0, 0];
  for (const [t, n, x, y] of [['◀', 'Esquerda', -1, 0], ['▲', 'Cima', 0, -1], ['▼', 'Baixo', 0, 1], ['▶', 'Direita', 1, 0]]) { const k = el('button', '', t); k.setAttribute('aria-label', n); k.addEventListener('pointerdown', (ev) => { v = [x, y]; k.setPointerCapture?.(ev.pointerId); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) k.addEventListener(ev, () => { v = [0, 0]; }); k.addEventListener('contextmenu', (ev) => ev.preventDefault()); b.append(k); }
  q.append(e); caixa.append(q, b); pinta(); const T = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] };
  return { tecla: (k) => { if (T[k] && !ok) { p[0] += T[k][0] * 3; p[1] += T[k][1] * 3; pinta(); } }, passo(dt) { if (ok || (!v[0] && !v[1])) return; p[0] = Math.max(4, Math.min(96, p[0] + v[0] * dt * 26)); p[1] = Math.max(4, Math.min(96, p[1] + v[1] * dt * 26)); pinta(); } };
}
function reciclagem(caixa, dica, fim) {
  const L = [['Papel', '#2f6fd0', ['Caderno', 'Jornal', 'Caixa de papelão']], ['Metal', '#b58a00', ['Lata', 'Parafuso', 'Panela']], ['Vidro', '#2f9e63', ['Garrafa de vidro', 'Copo de vidro', 'Pote de vidro']], ['Plástico', '#c23b30', ['Sacola plástica', 'Garrafa PET', 'Canudo']]];
  const itens = mexer(L.flatMap(([, , l], i) => l.map((n) => [n, i]))).slice(0, 5); let k = 0; const v = el('div', 'visor claro'), b = el('div', 'lixeiras'), pinta = () => { v.textContent = itens[k]?.[0] ?? 'Tudo separado'; dica.textContent = k < 5 ? `Onde vai? ${k + 1} de 5` : 'Pronto'; };
  L.forEach(([n, c], i) => { const q = el('button', '', n); q.style.background = c; q.addEventListener('click', () => { if (k > 4) return; if (itens[k][1] !== i) { dica.textContent = 'Não é essa lixeira. Tente outra'; v.classList.add('erro'); return; } v.classList.remove('erro'); k++; pinta(); if (k > 4) setTimeout(fim, 400); }); b.append(q); });
  pinta(); caixa.append(v, b); return {};
}
function baterias(caixa, dica, fim) {
  dica.textContent = 'Segure cada bateria e solte dentro da faixa verde'; const q = el('div', 'celas'); let feitas = 0; const l = [0, 1, 2].map(() => {
    const b = el('button'), n = el('i'), z = el('b'), a = 55 + Math.random() * 22, o = { v: 0, seg: false, ok: false }; z.style.bottom = `${a}%`; z.style.height = '18%'; b.append(z, n); b.setAttribute('aria-label', 'Bateria');
    const solta = () => { if (!o.seg || o.ok) return; o.seg = false; if (o.v >= a - 1 && o.v <= a + 19) { o.ok = true; b.classList.add('ok'); if (++feitas === 3) { dica.textContent = 'Todas carregadas'; setTimeout(fim, 400); } } else { dica.textContent = o.v > a ? 'Passou do ponto. De novo' : 'Faltou carga. De novo'; o.v = 0; } };
    b.addEventListener('pointerdown', (e) => { if (!o.ok) { o.seg = true; b.setPointerCapture?.(e.pointerId); } }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture', 'keyup']) b.addEventListener(ev, solta); b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !o.ok) o.seg = true; }); b.addEventListener('contextmenu', (e) => e.preventDefault());
    o.pinta = () => { n.style.height = `${o.v}%`; }; q.append(b); return o; });
  caixa.append(q); return { passo(dt) { for (const o of l) { if (o.seg) o.v = Math.min(100, o.v + dt * 46); o.pinta(); } } };
}
export const JOGOS = [codigo, fios, filtro, gerador, regar, telescopio, reciclagem, baterias];
// onde e como se conserta cada sabotagem; a de gravidade se conserta no painel de qualquer porta da sala
export const CONSERTOS = {
  luz: [{ nome: 'Religar as luzes', sala: 'ele', x: -16.4, z: 6.4, rumo: -Math.PI / 2, anim: 'Consertar', jogo: disjuntores }],
  oxi: [{ nome: 'Código do oxigênio', sala: 'oxi', x: 9.95, z: 3.9, rumo: -Math.PI / 2, anim: 'Digitar_Painel', jogo: codigo }, { nome: 'Código do oxigênio', sala: 'pon', x: 3.4, z: -22.6, rumo: Math.PI, anim: 'Digitar_Painel', jogo: codigo }],
  grav: { nome: 'Religar a gravidade', anim: 'Digitar_Painel', jogo: gerador },
};

// lugar de cada coisa em cada mapa: [sala, x, z, rumo], na ordem das tarefas acima. O minijogo é o mesmo
const D = Math.PI / 2, casa = (t) => [t.sala, t.x, t.z, t.rumo, t.nome], NOMES = TAREFAS.map((t) => t.nome), LUGARES = [
  { t: TAREFAS.map(casa), lab: casa(LABORATORIO), luz: CONSERTOS.luz.map(casa), oxi: CONSERTOS.oxi.map(casa) },
  { t: [['pon', -7.4, -19.8, Math.PI], ['ele', -20.1, -16.2, -D], ['oxi', -4.3, 9.8, 0], ['maq', 13.4, -5.55, Math.PI], ['est', 17.9, 8, D], ['obs', -7, 9.15, Math.PI], ['rec', -10.5, 9.35, 0], ['bat', 23.4, 6.5, D]],
    lab: ['lab', 19.3, -7, Math.PI], luz: [['ele', -20.1, -16.2, -D]], oxi: [['oxi', -6.05, 8, -D], ['pon', 7.4, -19.8, Math.PI]] },
  { t: [['pon', -4, -15.2, Math.PI], ['ele', -16.4, 6.4, -D], ['oxi', -4.3, 9.8, 0], ['maq', 11.4, -5.55, Math.PI], ['est', .3, -8.4, D], ['pat', -18, .7, 0, 'Alinhar a antena'], ['rec', -14, -10.05, Math.PI], ['sol', 18, 2.2, 0, 'Carregar as baterias solares']],
    lab: ['lab', -16.5, -12.4, Math.PI], luz: [['ele', -16.4, 6.4, -D]], oxi: [['oxi', -6.05, 8, -D], ['pon', 4, -15.2, Math.PI]] },
];
export function usarTarefas(k) {
  const m = LUGARES[k], vai = (l, q) => l.forEach((t, i) => { const [sala, x, z, rumo] = q[i]; Object.assign(t, { sala, x, z, rumo }); });
  vai(TAREFAS, m.t); TAREFAS.forEach((t, i) => { t.nome = m.t[i][4] ?? NOMES[i]; }); vai([LABORATORIO], [m.lab]); vai(CONSERTOS.luz, m.luz); vai(CONSERTOS.oxi, m.oxi);
}
