import * as THREE from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js?v=261228132711';
import { trocarCor, CORES } from './trocaCor.js?v=261228132711';
import { montarNave } from './nave.js?v=261228132711';
import * as N from './mapa.js?v=261228132711';
import { criarMinimapa } from './minimapa.js?v=261228132711';
import { clone } from './lib/SkeletonUtils.js?v=261228132711';
import { luzes as luzPorSala, semSalas } from './luzSala.js?v=261228132711';
import { Rede, LIMITE } from './rede.js?v=261228132711';
import * as R from './partida.js?v=261228132711';
import { MUSICAS } from './radio.js?v=261228132711';
import * as Som from './audio.js?v=261228132711';
import { Voz } from './voz.js?v=261228132711';
import { criarIlha } from './ilha.js?v=261228132711';
import { criarPlaneta } from './planeta.js?v=261228132711';
import { criarArena } from './arena.js?v=261228132711';
import { criarInfiltra } from './infiltra.js?v=261228132711';
import { criarGuerra } from './guerra.js?v=261228132711';
import { criarLendas, LENDAS, OCIOSO, GESTO, PARADO_DEMAIS, ESPERA_GESTO } from './lendas.js?v=261228132711';
import { TAREFAS, LABORATORIO, PISTAS, JOGOS, CONSERTOS, objetoPista, usarTarefas } from './tarefas.js?v=261228132711';

const $ = (id) => document.getElementById(id);
const ANIMAIS = [['Guaxinim', 'Guaxinim'], ['Pinguim', 'Pinguim'], ['Lemure', 'Lêmure'], ['Castor', 'Castor'], ['Ornitorrinco', 'Ornitorrinco'], ['Furao', 'Furão'], ['Tartaruga', 'Tartaruga'], ['Quati', 'Quati'], ['Lula', 'Polvo'], ['Texugo', 'Texugo'], ['Raposa', 'Raposa'], ['Tatu', 'Tatu'], ['Jacare', 'Crocodilo'], ['Macaco', 'Macaco'], ['Gremlin', 'Monstro Azul'], ['Goblin', 'Gato Alienígena'], ['Gosma', 'Gosma'], ['Coruja', 'Coruja'], ['Ciclope', 'B32'], ['Ferrugem', 'B52'], ['Anubis', 'Anúbis'], ['Soldado', 'Caçador Galáctico'], ['Ninja', 'Ninja'], ['Gnomo', 'Gnomo'], ['Mago', 'Mago'], ['Gorila', 'Gorila'], ['Samurai', 'Samurai']];
const GESTOS = [
  ['Conversar_1', 'Conversar'], ['Gesticular_Digitando', 'Falar no chat'], ['Segurar_e_Olhar', 'Olhar uma pista'],
  ['Entregar', 'Entregar'], ['Receber', 'Receber'], ['Pegar_do_Chao', 'Pegar do chão'], ['Consertar', 'Consertar'],
  ['Agachado_Olhando', 'Agachar'], ['Engatinhar', 'Engatinhar'], ['Lanterna_Parado', 'Lanterna'],
  ['Gravidade_Zero', 'Gravidade zero'], ['Facada', 'Facada'], ['Cair_no_Chao', 'Cair'], ['Levantar', 'Levantar'], ['Morrer', 'Morrer'],
];
const RAIO = .55, RASTEJAR = { vel: 1.9, ritmo: 1.7 }, FLUTUAR = { vel: 1.25, ritmo: 1 }, SEGURAR = { vel: 2.2, ritmo: 2.6 }, EMPURRAR = { vel: 1.9, ritmo: 2.4 }, PESADO = { vel: 1.35, ritmo: 1.75 }, CAIXA_NO_COLO = { vel: 1.35, ritmo: 1.55 };
const RAPIDEZ = () => J.o.vel / 100;
const ANDAR = { vel: 1.75, ritmo: 1.75 / .75 }, CORRER = { vel: 3.6, ritmo: 1.38 };

const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } };
const ler = (k, padrao) => { try { return localStorage.getItem(k) || padrao; } catch { return padrao; } };

// ---------- tela: no celular o jogo fica sempre deitado. Se o aparelho não virar, a página gira sozinha.
const TOQUE = matchMedia('(pointer:coarse)').matches, PC = !TOQUE || matchMedia('(any-pointer:fine) and (any-hover:hover)').matches;
let LARG = innerWidth, ALT = innerHeight, girado = false;
const xy = (e) => (girado ? { x: e.clientY, y: innerWidth - e.clientX } : { x: e.clientX, y: e.clientY });

// ---------- cena
const tela = $('tela');
const render = new THREE.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: 'high-performance' });
render.setPixelRatio(Math.min(devicePixelRatio, 1.75));
render.shadowMap.enabled = true;
render.shadowMap.type = THREE.PCFSoftShadowMap;
const cena = new THREE.Scene();
cena.background = new THREE.Color(0x10232c);
cena.fog = new THREE.Fog(0x070f14, 900, 1000); // só aparece quando as luzes caem
const giro = new THREE.SpotLight(0xff8a1f, 0, 16, .62, .6, 1); cena.add(giro, giro.target);
const camera = new THREE.PerspectiveCamera(55, 1, .1, 80);

const ceu = new THREE.HemisphereLight(0xffffff, 0x9fb4b8, 1.9); cena.add(ceu);
const sol = new THREE.DirectionalLight(0xfff4e4, 1.7);
sol.castShadow = true;
sol.shadow.mapSize.set(1024, 1024);
sol.shadow.camera.left = sol.shadow.camera.bottom = -7;
sol.shadow.camera.right = sol.shadow.camera.top = 7;
sol.shadow.camera.near = 1; sol.shadow.camera.far = 24;
sol.shadow.normalBias = .04;
cena.add(sol, sol.target);

let nave = montarNave(cena); const naves = [nave]; // uma por mapa; a segunda só é montada quando aparece uma partida nela

// ---------- modelos
const carregador = new GLTFLoader();
async function baixar(nome, aviso) {
  const r = await fetch(`./modelos/${nome}.txt`);
  if (!r.ok) throw new Error(`${nome}: ${r.status}`);
  const partes = []; let n = 0;
  const leitor = r.body.getReader();
  for (;;) {
    const { done, value } = await leitor.read();
    if (done) break;
    partes.push(value); n += value.length;
    aviso?.(n);
  }
  // os modelos vão como texto (base64), formato que a hospedagem entrega sempre
  const texto = atob(await new Blob(partes).text());
  const bytes = new Uint8Array(texto.length);
  for (let i = 0; i < bytes.length; i++) bytes[i] = texto.charCodeAt(i);
  const dados = bytes.buffer;
  return carregador.parseAsync(dados, './');
}
const comSombra = (o) => o.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; if (m.isSkinnedMesh) m.frustumCulled = false; } });

const MOVEIS = [[
  // modelo, espaço, x, y, z, giro, tamanho sólido (raio, ou [x, z])
  ['Mesa', 'ref', 0, 0, 0, 0, 1.78], ['Extintor', 'ref', 6.5, 0, -6.6, 0, 0], ['Caixa', 'ref', 6.4, 0, 6.4, 0, [1.1, 1.1]], ['Caixa', 'ref', 6.4, 0, 5.3, 1.57, [1.1, 1.1]],
  ['Maca', 'med', -16.3, 0, -5, Math.PI / 2, [2.9, 1.6]], ['Maca', 'med', -16.3, 0, -7.6, Math.PI / 2, [2.9, 1.6]], ['Maca', 'med', -16.3, 0, -10.2, Math.PI / 2, [2.9, 1.6]],
  ['Oxigenio', 'oxi', 11, 0, 10.8, Math.PI, [1.8, .7]], ['Oxigenio', 'oxi', 13.6, 0, 10.8, Math.PI, [1.8, .7]], ['Oxigenio', 'oxi', 16.2, 0, 10.8, Math.PI, [1.8, .7]],
  ['Extintor', 'lab', 8.5, 0, -3, 0, 0], ['Extintor', 'seg', -17.5, 0, 3, 0, 0],
  ['Gerador', 'maq', -3.2, 0, -3.2, 0, [2.1, 1.6]], ['Gerador', 'maq', 3.2, 0, -3.2, 0, [2.1, 1.6]], ['Extintor', 'maq', 7.5, 0, -6.5, 0, 0],
  ['Reator', 'rea', -13, 0, -7.8, 0, 1], ['Extintor', 'rea', -17.5, 0, -2.8, 0, 0],
  ['Caixa', 'dep', 17.3, 0, -12.6, 0, [1.1, 1.1], 'fixa'], ['Caixa', 'dep', 16.2, 0, -12.6, 1.57, [1.1, 1.1]], ['Caixa', 'dep', 17.3, 0, -11.5, 3.1, [1.1, 1.1]], ['Caixa', 'dep', 17.2, .9, -12.5, .3], ['Caixa', 'dep', 17.3, 0, -4, 0, [1.1, 1.1]],
  ['Extintor', 'ele', -17.5, 0, 3, 0, 0],
  ['Estacao', 'lim', 16.4, 0, 3.9, -Math.PI / 2, [2.5, 2.5]], ['Estacao', 'lim', 16.4, 0, 6.8, -Math.PI / 2, [2.5, 2.5]], ['Estacao', 'lim', 16.4, 0, 9.7, -Math.PI / 2, [2.5, 2.5]],
  ['Extintor', 'est', 17.4, 0, -2.9, 0, 0], ['Extintor', 'han', 7.4, 0, -3, 0, 0], ['Extintor', 'rec', -14.4, 0, 2.9, 0, 0],
], [ // nave grande: sempre 5 caixas soltas e 9 extintores, como na outra
  ['Mesa', 'ref', 0, 0, 0, 0, 1.78], ['Extintor', 'ref', 8.5, 0, -6, 0, 0], ['Caixa', 'ref', 8.35, 0, 5.8, 0, [1.1, 1.1]], ['Caixa', 'ref', 8.35, 0, 3.2, 1.57, [1.1, 1.1]],
  ['Maca', 'med', -23.2, 0, -4.6, Math.PI / 2, [2.9, 1.6]], ['Maca', 'med', -23.2, 0, -7.4, Math.PI / 2, [2.9, 1.6]], ['Maca', 'med', -23.2, 0, -10.2, Math.PI / 2, [2.9, 1.6]],
  ['Oxigenio', 'oxi', -6.2, 0, 10.8, Math.PI, [1.8, .7]], ['Oxigenio', 'oxi', -4.2, 0, 10.8, Math.PI, [1.8, .7]], ['Oxigenio', 'oxi', 1.2, 0, 10.8, Math.PI, [1.8, .7]],
  ['Gerador', 'maq', 13.4, 0, -7, 0, [2.1, 1.6]], ['Gerador', 'maq', 21.4, 0, -7, 0, [2.1, 1.6]], ['Reator', 'rea', 16.4, 0, -17.8, 0, 1],
  ['Caixa', 'dep', -24.3, 0, -11.6, 0, [1.1, 1.1], 'fixa'], ['Caixa', 'dep', -24.2, .9, -11.5, .3], ['Caixa', 'dep', -24.3, 0, -3.1, 0, [1.1, 1.1]], ['Caixa', 'dep', -14.8, 0, -11.6, 1.57, [1.1, 1.1]], ['Caixa', 'dep', -22.9, 0, -3.1, .1, [1.1, 1.1]],
  ['Estacao', 'lim', 16.4, 0, 3.9, -Math.PI / 2, [2.5, 2.5]], ['Estacao', 'lim', 16.4, 0, 6.8, -Math.PI / 2, [2.5, 2.5]], ['Estacao', 'lim', 16.4, 0, 9.7, -Math.PI / 2, [2.5, 2.5]],
  ['Extintor', 'lab', 14.2, 0, -2.9, 0, 0], ['Extintor', 'seg', -14.2, 0, 2.9, 0, 0], ['Extintor', 'maq', 10.9, 0, -2.9, 0, 0], ['Extintor', 'rea', 21.4, 0, -13.2, 0, 0], ['Extintor', 'ele', -21.4, 0, -13.2, 0, 0], ['Extintor', 'tre', 24.4, 0, -2.9, 0, 0], ['Extintor', 'han', 9.4, 0, -2.9, 0, 0], ['Extintor', 'pon', 12.4, 0, -2.9, 0, 0],
  ['Cadeira', 'pon', 0, .1, -11.5, Math.PI, 0],
], [ // base lunar
  ['Mesa', 'ref', 0, 0, 0, 0, 1.78], ['Extintor', 'ref', 7.5, 0, -6, 0, 0], ['Caixa', 'ref', 7.35, 0, 5.8, 0, [1.1, 1.1]], ['Caixa', 'gar', 12.8, 0, -24.3, .2, [1.1, 1.1]],
  ['Maca', 'med', 23.2, 0, 8.4, -Math.PI / 2, [2.9, 1.6]], ['Maca', 'med', 23.2, 0, 11.2, -Math.PI / 2, [2.9, 1.6]], ['Maca', 'med', 23.2, 0, 14, -Math.PI / 2, [2.9, 1.6]],
  ['Oxigenio', 'oxi', -6.2, 0, 10.8, Math.PI, [1.8, .7]], ['Oxigenio', 'oxi', -4.2, 0, 10.8, Math.PI, [1.8, .7]], ['Oxigenio', 'oxi', 1.2, 0, 10.8, Math.PI, [1.8, .7]],
  ['Gerador', 'maq', 11.4, 0, -7, 0, [2.1, 1.6]], ['Gerador', 'maq', 16.6, 0, -7, 0, [2.1, 1.6]], ['Reator', 'maq', 14.6, 0, -10.3, 0, 1],
  ['Caixa', 'dep', 24.3, 0, 10.6, 0, [1.1, 1.1], 'fixa'], ['Caixa', 'dep', 24.2, .9, 10.5, .3], ['Caixa', 'dep', 22.9, 0, 10.6, 0, [1.1, 1.1]], ['Caixa', 'dep', 19, 0, 10.6, 1.57, [1.1, 1.1]], ['Caixa', 'ofi', 13, 0, -8.7, .1, [1.1, 1.1]],
  ['Estacao', 'lim', 16.4, 0, 3.9, -Math.PI / 2, [2.5, 2.5]], ['Estacao', 'lim', 16.4, 0, 6.8, -Math.PI / 2, [2.5, 2.5]], ['Estacao', 'lim', 16.4, 0, 9.7, -Math.PI / 2, [2.5, 2.5]],
  ['Extintor', 'lab', -12.7, 0, -8.6, 0, 0], ['Extintor', 'seg', -13.2, 0, 15.4, 0, 0], ['Extintor', 'med', 13.2, 0, 15.4, 0, 0], ['Extintor', 'pon', 7.4, 0, -11.2, 0, 0], ['Extintor', 'maq', 19.4, 0, -2.9, 0, 0], ['Extintor', 'rec', -8.9, 0, -2.9, 0, 0], ['Extintor', 'ele', -17.4, 0, 2.9, 0, 0], ['Extintor', 'est', 7.4, 0, -2.9, 0, 0],
  ['Antena', 'pat', -18, 0, 2.9, Math.PI, 0], ['Jipe', 'gar', 17.5, 0, -21.4, Math.PI / 2, 0],
]]; // cadeira, antena e jipe: o lugar sólido deles está no desenho do mapa
const ehSolta = (m) => m[0] === 'Caixa' && !m[3] && m[7] !== 'fixa', soltasDe = (k) => MOVEIS[k].filter(ehSolta).map(([, id, x, , z, r], i) => ({ i, x, z, r, andar: N.porId[id].andar })), extintoresDe = (k) => MOVEIS[k].filter((m) => m[0] === 'Extintor').map(([, id, x, , z], i) => ({ i, x, z, andar: N.porId[id].andar }));
const CAIXAS = soltasDe(0).map((c) => ({ ...c, m: null })), EXTINTORES = extintoresDe(0).map((c) => ({ ...c, m: null })); // o lugar de casa muda com o mapa
const VAGAS = [3.9, 6.8, 9.7]; // base de cada robô no quarto de limpeza
function solidosDosMoveis(k) { for (const c of soltasDe(k)) N.porSolta(c.i, c.andar, c.x, c.z); for (const m of MOVEIS[k]) { const [, id, x, , z, , t] = m; if (t && !ehSolta(m)) typeof t === 'number' ? N.redondo(N.porId[id].andar, x, z, t) : N.caixa(N.porId[id].andar, x, z, ...t); } }
solidosDosMoveis(0);
const robos = VAGAS.map((z, i) => ({ i, id: `r${i}`, grupo: new THREE.Group(), pos: { x: 16.45, y: N.yDo(1), z }, rumo: -Math.PI / 2, andar: 1, anim: 'Desativado', vezes: 0, ritmo: 1, tipo: 0, alvo: '', etapa: 0, t: 0, rota: null, k: 0, espera: 0, corpo: null, mix: null, clipes: [], acoes: {}, atual: '', visto: -1 }));
for (const r of robos) cena.add(r.grupo);
const pecas = new Map(); // modelo -> cena carregada, para montar o outro mapa sem baixar de novo
function colocar(t, n) { // põe um modelo em todos os lugares dele em uma das naves
  const c = pecas.get(t); if (t === 'Painel') for (const p of n.paineis) { const q = c.clone(); q.position.set(p.px, 1.05, p.pz); q.rotation.y = p.ry; n.prender(p.espaco.id, q); }
  else if (t === 'Grade') n.dutos(c); else if (t === 'Escada') n.escada(c);
  else for (const m of MOVEIS[n.mapa]) if (m[0] === t && !ehSolta(m)) { const [, id, x, y, z, r] = m, q = clone(c); q.position.set(x, y, z); q.rotation.y = r; n.prender(id, q); }
}
async function mobiliar() {
  const falha = (e) => console.warn('objeto não carregou', e);
  const chegou = (t, sombra = true) => baixar(t).then(({ scene }) => { if (sombra) comSombra(scene); pecas.set(t, scene); for (const n of naves) if (n) colocar(t, n); return scene; });
  baixar('Extintor').then(({ scene }) => { comSombra(scene); for (const x of EXTINTORES) { x.m = clone(scene); cena.add(x.m); } }).catch(falha);
  await Promise.all([...new Set(MOVEIS[0].map((m) => m[0]))].filter((t) => t !== 'Extintor').map((t) => chegou(t).then((scene) => { if (t === 'Caixa') for (const c of CAIXAS) { c.m = clone(scene); c.m.rotation.y = c.r; cena.add(c.m); } }).catch(falha)).concat(chegou('Painel', false).catch(falha), chegou('Grade').catch(falha), chegou('Escada').catch(falha)));
  try {
    const g = await baixar('Carrinho'); comSombra(g.scene); carroCorpo.corpo = clone(g.scene); carroCorpo.clipes = g.animations; carroCorpo.mix = new THREE.AnimationMixer(carroCorpo.corpo);
    carroCorpo.grupo.add(carroCorpo.corpo);
  } catch (e) { falha(e); }
  try {
    const g = await baixar('Robo_Limpeza'); comSombra(g.scene);
    for (const r of robos) { r.corpo = clone(g.scene); r.clipes = g.animations; r.mix = new THREE.AnimationMixer(r.corpo); r.grupo.add(r.corpo); r.visto = -1; }
  } catch (e) { falha(e); }
}

// ---------- jogador
const jogador = { grupo: new THREE.Group(), pos: new THREE.Vector3(0, 0, 3.6), andar: 0, rumo: Math.PI, mix: null, acoes: {}, atual: '', ocupado: false, gesto: '' };
cena.add(jogador.grupo);
const modelos = new Map();  // animal -> promessa do arquivo carregado (nunca é pintado, só copiado)
function modelo(animal, aviso) {
  if (!modelos.has(animal)) {
    const p = baixar(animal, aviso).then((g) => { comSombra(g.scene); return g; });
    p.catch(() => modelos.delete(animal));
    modelos.set(animal, p);
  }
  return modelos.get(animal);
}
async function boneco(animal, aviso) {
  const g = await modelo(animal, aviso), corpo = clone(g.scene);
  corpo.traverse((m) => { if (m.isMesh) m.material = Object.assign(m.material.clone(), { userData: {} }); });
  return { corpo, mix: new THREE.AnimationMixer(corpo), clipes: g.animations, acoes: {}, atual: '' };
}
const largar = (corpo) => corpo?.traverse((m) => { if (m.isMesh) { m.material.dispose(); m.skeleton?.dispose(); } });

let escolhido = ler('nave-animal', 'Guaxinim'), cor = ler('nave-cor', 'vermelho'), pedido = 0;
if (!ANIMAIS.some(([id]) => id === escolhido)) escolhido = 'Guaxinim';
if (!(cor in CORES)) cor = 'vermelho';

function tocarEm(j, nome, { ritmo = 1, transicao = .18, umaVez = false } = {}) {
  const c = j.clipes?.find((x) => x.name === nome);
  if (!c) return null;
  const a = j.acoes[nome] ??= j.mix.clipAction(c);
  a.timeScale = ritmo;
  if (j.atual === nome && !umaVez) return a;
  const antes = j.acoes[j.atual];
  a.reset();
  a.timeScale = ritmo;
  a.setLoop(umaVez ? THREE.LoopOnce : THREE.LoopRepeat, umaVez ? 1 : Infinity);
  a.clampWhenFinished = umaVez;
  a.play();
  if (antes && antes !== a) { if (transicao) a.crossFadeFrom(antes, transicao, false); else antes.stop(); }
  j.atual = nome;
  return a;
}
// tentáculos do Polvo: cada um se mexe devagar por conta própria, por cima de qualquer animação
const giroT = new THREE.Quaternion(), grausT = new THREE.Euler();
function tentaculos(o) {
  if (!o.corpo) return;
  if (o.tentDe !== o.corpo) {
    o.tentDe = o.corpo; o.tent = [];
    o.corpo.traverse((b) => { const m = /^Tent(HandE|HandD|Rosto)(\d)_(\d)$/.exec(b.name); if (m) o.tent.push({ b, r: b.quaternion.clone(), q: +m[3], f: +m[2] * 1.9 + (m[1] === 'HandD' ? 2.3 : m[1] === 'Rosto' ? 4.1 : 0), a: (m[1] === 'Rosto' ? 7.5 : 5.5) * (.7 + .35 * m[3]) * Math.PI / 180 }); });
    o.tentFase = Math.random() * 60;
  }
  if (!o.tent.length || (o.grupo && !o.grupo.visible)) return;
  const t = performance.now() / 1000 + o.tentFase;
  for (const { b, r, q, f, a } of o.tent) { const w = t * .9 + f - q * .8; b.quaternion.copy(r).multiply(giroT.setFromEuler(grausT.set(a * Math.sin(w), 0, a * .8 * Math.sin(w * .73 + f)))); }
}
function tocar(nome, op = {}) {
  if (jogador.atual !== nome || op.umaVez) { jogador.vezes = (jogador.vezes || 0) + 1; jogador.ritmo = op.ritmo ?? 1; }
  return tocarEm(jogador, nome, op);
}

let conta = null; // na versão com login, conta.js cuida das telas de fora da nave
async function vestir() {
  const meu = ++pedido, bt = $('entrar');
  bt.disabled = true; conta?.carga('Carregando…');
  let p;
  try {
    bt.textContent = 'Carregando…';
    p = await boneco(escolhido, (n) => { if (meu !== pedido) return; conta?.carga(`Carregando… ${(n / 1e6).toFixed(1).replace('.', ',')} MB`); bt.textContent = `Carregando… ${(n / 1e6).toFixed(1).replace('.', ',')} MB`; });
  } catch (e) {
    console.error(e);
    if (meu === pedido) { bt.textContent = 'Não carregou. Tocar para tentar de novo'; bt.disabled = false; bt.dataset.erro = '1'; conta?.carga('Não carregou. Toque em outro ou tente de novo.', true); }
    return;
  }
  if (meu !== pedido) return;
  delete bt.dataset.erro;
  jogador.mix?.stopAllAction(); largar(jogador.corpo);
  jogador.grupo.clear();
  jogador.grupo.add(p.corpo);
  Object.assign(jogador, p, { gesto: '', animal: escolhido, alma: false });
  trocarCor(p.corpo, CORES[cor]);
  tocar('Parado');
  bt.disabled = false; bt.textContent = 'Entrar na nave'; conta?.carga('');
}

// ---------- câmeras
// o corpo do jogador visto pela função da escada
jogador.escadaCorpo = { get sobe() { return jogador.sobe; }, set sobe(v) { jogador.sobe = v; }, set andar(v) { jogador.andar = v; }, get x() { return jogador.pos.x; }, set x(v) { jogador.pos.x = v; }, set y(v) { jogador.pos.y = v; }, get z() { return jogador.pos.z; }, set z(v) { jogador.pos.z = v; } };
const tapa = new THREE.Vector3();
const cam = { modo: 'atras', altCima: 1.05, giro: 0, alt: .3, dist: 5.4, zoom: 10.5, foco: new THREE.Vector3(0, 1.4, 3.4), d: 5.4 };
let menu = true, local = N.porId.ref, vitrine = null; const VITRINE = [4.4, -18.6]; // na ponte, de costas para a janela
const alvo = new THREE.Vector3(), dir = new THREE.Vector3();
function moverCamera(dt) {
  const p = jogador.pos, k = 1 - Math.exp(-dt * 12), retrato = ALT > LARG, arm = jogador.armario?.fase === 'dentro' && nave.armarios[jogador.armario.i];
  if ($('frestas').hidden === !!arm) $('frestas').hidden = !arm;
  local = nave.mostrar(p, jogador.andar, jogador.sobe, null, false);
  if (menu && vitrine) {
    vitrine.t += dt; jogador.grupo.visible = vitrine.lado > 0; vitrine.x += (Math.abs(vitrine.lado) - vitrine.x) * (1 - Math.exp(-dt * 7)); if (!vitrine.puxa) vitrine.giro *= Math.exp(-dt * .5);
    if (vitrine.t > (lendaDe(jogador) ? 3 : 7)) { const l = lendaDe(jogador) && jogador.clipes.find((c) => c.name === OCIOSO); vitrine.t = l ? -l.duration : -3.4; jogador.gesto = l ? OCIOSO : 'Conversar_1'; tocar(jogador.gesto, { transicao: .35, umaVez: !!l }); } else if (vitrine.t > 0 && jogador.gesto) jogador.gesto = '';
    const [vx, vz] = VITRINE, d = 3.9, larg = 2 * d * Math.tan(camera.fov * Math.PI / 360) * camera.aspect; jogador.pos.set(vx, 0, vz); jogador.andar = 0; jogador.rumo = vitrine.giro;
    camera.position.set(vx, 1.35, vz + d); camera.lookAt(vx, .9, vz); camera.translateX((.5 - vitrine.x) * larg); cam.foco.set(vx, 1.45, vz); return;
  }
  if (menu) {
    // de frente para o personagem, com ele na parte livre da tela
    const d = retrato ? 5.6 : 5;
    camera.position.set(p.x + Math.sin(jogador.rumo - .35) * d, p.y + 1.7, p.z + Math.cos(jogador.rumo - .35) * d);
    camera.lookAt(p.x, p.y + (retrato ? .1 : .95), p.z);
    if (!retrato) camera.translateX(LARG > 760 || ALT < 520 ? -1.5 : 0);
    cam.foco.set(p.x, p.y + 1.45, p.z);
    return;
  }
  if (travado() && ALT > LARG) { // o painel cobre a parte de baixo
    const g = jogador.rumo + Math.PI;
    camera.position.set(p.x + Math.sin(g) * 3.4, 4.6, p.z + Math.cos(g) * 3.4); camera.lookAt(-p.x * .1 + Math.sin(g) * 1.2, -2.2, -p.z * .1 + Math.cos(g) * 1.2);
    cam.foco.set(p.x, p.y + 1.45, p.z); jogador.grupo.visible = true;
    return;
  }
  if (arm) { // espia pelas frestas, girando só um pouco para os lados
    const meio = arm.ry + Math.PI; cam.giro = meio + Math.max(-.75, Math.min(.75, difAng(meio, cam.giro))); const fx = -Math.sin(cam.giro), fz = -Math.cos(cam.giro);
    camera.position.set(arm.x + Math.sin(arm.ry) * .42, p.y + 1.35, arm.z + Math.cos(arm.ry) * .42); camera.lookAt(camera.position.x + fx * 3, p.y + .95, camera.position.z + fz * 3); jogador.grupo.visible = false; cam.foco.set(p.x, p.y + 1.45, p.z);
    return;
  }
  if (cam.modo === 'cima') {
    alvo.set(p.x - Math.sin(cam.giro) * 1.1, p.y + .6, p.z - Math.cos(cam.giro) * 1.1); cam.foco.lerp(alvo, k);
    const sg = Math.sin(cam.giro), cg = Math.cos(cam.giro), h = cam.zoom * Math.cos(cam.altCima);
    camera.position.set(cam.foco.x + sg * h, cam.foco.y + cam.zoom * Math.sin(cam.altCima), cam.foco.z + cg * h);
    // some com a sala e a porta que ficariam entre a câmera e o jogador
    const l = Math.min(h, 1.2 + N.ALTURA / Math.tan(cam.altCima)); nave.mostrar(p, jogador.andar, jogador.sobe, tapa.set(p.x + sg * l, 0, p.z + cg * l), true);
    camera.lookAt(cam.foco);
    return;
  }
  alvo.set(p.x, p.y + 1.45, p.z); cam.foco.lerp(alvo, k);
  if (jogador.sobe) { // na escada, a câmera fica no corredor, olhando para a parede
    const e = N.ESCADAS[jogador.sobe.i], a = e.rumo + Math.PI + .45;
    camera.position.lerp(alvo.set(p.x + Math.sin(a) * 4.2, p.y + 2.3, p.z + Math.cos(a) * 4.2), 1 - Math.exp(-dt * 7)); camera.lookAt(p.x, p.y + 1.1, p.z);
    cam.giro = e.rumo + Math.PI; cam.d = 4; jogador.grupo.visible = true;
    return;
  }
  // encostado na parede a câmera sobe, para o personagem não tapar a tela
  let d = 0;
  for (const alt of [cam.alt, cam.alt + .22, cam.alt + .44, cam.alt + .72]) {
    const a = Math.min(alt, 1.2), x = Math.sin(cam.giro) * Math.cos(a), y = Math.sin(a), z = Math.cos(cam.giro) * Math.cos(a);
    let e = .5;
    while (e < cam.dist && N.livre(cam.foco.x + x * (e + .12), cam.foco.y - p.y + y * (e + .12), cam.foco.z + z * (e + .12), jogador.andar)) e += .12;
    if (e > d + .5) { d = Math.min(e, cam.dist); cam.sobe = a - cam.alt; }
    if (d > 3.2) break;
  }
  // parede só aparece por dentro: a câmera pode ficar do lado de fora dela
  const apertado = d < 3;
  if (apertado) { d = Math.min(3, cam.dist); cam.sobe = Math.min(cam.sobe || 0, .22); }
  if (jogador.andar === N.NO_DUTO) { d = 3.9; cam.sobe = .5; } // no duto, de mais alto, para ler o chão à frente
  cam.extra = (cam.extra || 0) + ((cam.sobe || 0) - (cam.extra || 0)) * (1 - Math.exp(-dt * 6));
  const at = Math.min(1.2, cam.alt + cam.extra);
  dir.set(Math.sin(cam.giro) * Math.cos(at), Math.sin(at), Math.cos(cam.giro) * Math.cos(at));
  cam.d += (d - cam.d) * (d < cam.d ? 1 - Math.exp(-dt * 25) : 1 - Math.exp(-dt * 5));
  camera.position.copy(cam.foco).addScaledVector(dir, cam.d);
  // no fim do duto, olhando para a grade: a vista vai para os olhos do personagem, para espiar a sala
  const g = jogador.andar === N.NO_DUTO && !jogador.duto ? N.saidaPerto(p.x, p.z, 1.2) : null, fx = -Math.sin(cam.giro), fz = -Math.cos(cam.giro);
  cam.espia = (cam.espia || 0) + ((g && fx * g.o[0] + fz * g.o[1] > .5 ? 1 : 0) - (cam.espia || 0)) * (1 - Math.exp(-dt * 7));
  if (jogador.andar !== N.NO_DUTO) cam.espia = 0;
  nave.mostrar(p, jogador.andar, null, camera.position, apertado);
  camera.lookAt(cam.foco);
  if (cam.espia > .01) {
    const e = cam.espia, q = N.saidaPerto(p.x, p.z, 2.5) ?? { p: [p.x, p.z], o: [0, 0] };
    camera.position.lerp(alvo.set(q.p[0] + q.o[0] * .1, p.y + .9, q.p[1] + q.o[1] * .1), e);
    dir.set(camera.position.x + fx * 3, camera.position.y - Math.sin(cam.alt - .3) * 3, camera.position.z + fz * 3);
    camera.lookAt(alvo.copy(cam.foco).lerp(dir, e));
  }
  jogador.grupo.visible = cam.d > 1.15 && cam.espia < .45;
}

// ---------- janela da grade: desenha a sala vista daqui, como se o duto encostasse nela
const vista = {
  alvo: new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 2 }), cam: new THREE.PerspectiveCamera(), m: new THREE.Matrix4(), n: new THREE.Matrix4(), tam: new THREE.Vector2(), quadro: 0,
  mat: new THREE.ShaderMaterial({
    uniforms: { t: { value: null }, tam: { value: new THREE.Vector2() } }, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D t;uniform vec2 tam;void main(){gl_FragColor=vec4(texture2D(t,gl_FragCoord.xy/tam).rgb*1.08,1.);\n#include <colorspace_fragment>\n}',
  }),
};
vista.mat.uniforms.t.value = vista.alvo.texture;
const EM_PE = new THREE.Vector3(1, 1, 1), EIXO_Y = new THREE.Vector3(0, 1, 0);
function desenharVista() {
  const g = !menu && jogador.andar === N.NO_DUTO ? N.saidaPerto(jogador.pos.x, jogador.pos.z, 5) : null;
  if (!g) { if (vista.ligada) { vista.ligada = false; nave.janela(-1, null); } return; }
  vista.ligada = true; nave.janela(g.i, vista.mat);
  render.getDrawingBufferSize(vista.tam); vista.mat.uniforms.tam.value.copy(vista.tam);
  const w = Math.round(vista.tam.x * .7), h = Math.round(vista.tam.y * .7);
  if (vista.alvo.width !== w || vista.alvo.height !== h) vista.alvo.setSize(w, h);
  // leva a câmera do referencial da grade no duto para o da grade na sala
  const e = N.porId[g.e], y = N.yDo(e.andar), q = new THREE.Quaternion();
  vista.m.compose(new THREE.Vector3(g.x, y, g.z), q.setFromAxisAngle(EIXO_Y, Math.atan2(g.nx, g.nz)), EM_PE);
  vista.n.compose(new THREE.Vector3(g.p[0] + g.o[0] * .83, N.TOPO, g.p[1] + g.o[1] * .83), q.setFromAxisAngle(EIXO_Y, Math.atan2(g.o[0], g.o[1])), EM_PE).invert();
  vista.m.multiply(vista.n).multiply(camera.matrixWorld);
  vista.cam.matrixAutoUpdate = false; vista.cam.matrixWorldAutoUpdate = false;
  vista.cam.matrixWorld.copy(vista.m); vista.cam.matrixWorldInverse.copy(vista.m).invert(); vista.cam.projectionMatrix.copy(camera.projectionMatrix); vista.cam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  const olho = new THREE.Vector3().setFromMatrixPosition(vista.m), antes = [], pessoas_ = [...outros.values()];
  for (const o of [jogador, ...pessoas_, ...robos, ...corpos.values()]) antes.push([o.grupo, o.grupo.visible]);
  nave.mostrar({ x: g.x + g.nx, z: g.z + g.nz }, e.andar, null, olho, true);
  jogador.grupo.visible = false;
  for (const o of pessoas_) o.grupo.visible = !(ehAlma(o.id) && !fantasma()) && !(o.armario > 0) && N.andarDe(o.pos.y) === e.andar && nave.ve(o.pos.x, o.pos.z, e.andar);
  for (const r of robos) r.grupo.visible = r.andar === e.andar && nave.ve(r.pos.x, r.pos.z, e.andar);
  for (const c of corpos.values()) c.grupo.visible = c.andar === e.andar && nave.ve(c.x, c.z, c.andar);
  const sp = sol.position.clone(), st = sol.target.position.clone(), li = [ceu.intensity, sol.intensity];
  sol.position.set(g.x + g.nx * 4 + 3, y + 11, g.z + g.nz * 4 + 4); sol.target.position.set(g.x + g.nx * 4, y, g.z + g.nz * 4); ceu.intensity = 1.9 * e.luz; sol.intensity = 1.7 * e.luz;
  render.setRenderTarget(vista.alvo); render.render(cena, vista.cam); render.setRenderTarget(null);
  sol.position.copy(sp); sol.target.position.copy(st); [ceu.intensity, sol.intensity] = li;
  for (const [o, v] of antes) o.visible = v;
  nave.mostrar(jogador.pos, jogador.andar, null, camera.position, true);
}

// ---------- vários dedos ao mesmo tempo
// O navegador só faz "clique" quando há um dedo na tela. Com outro dedo no joystick, quem aperta o botão somos nós.
{
  const pressos = new Map(), feito = new WeakMap(); let dedosNaTela = 0; const vivos = new Set();
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch') return; vivos.add(e.pointerId); dedosNaTela = vivos.size; if (dedosNaTela > 1) for (const q of pressos.values()) q.junto = true;
    const b = e.target.closest?.('button,a[href],label,summary,[role=button]'); if (b) pressos.set(e.pointerId, { b, x: e.clientX, y: e.clientY, junto: dedosNaTela > 1 });
  }, true);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => {
    vivos.delete(e.pointerId); const q = pressos.get(e.pointerId); pressos.delete(e.pointerId); if (!q?.junto || n === 'pointercancel' || Math.hypot(e.clientX - q.x, e.clientY - q.y) > 40) return;
    if (!q.b.isConnected || !q.b.contains(document.elementFromPoint(e.clientX, e.clientY))) return; feito.set(q.b, performance.now()); setTimeout(() => q.b.click(), 0);
  }, true);
  addEventListener('blur', () => { vivos.clear(); pressos.clear(); });
  // se o aparelho também mandar o clique dele, vale um só
  addEventListener('click', (e) => { if (!e.isTrusted) return; const b = e.target.closest?.('button,a[href],label,summary,[role=button]'); if (b && performance.now() - (feito.get(b) ?? -1e9) < 450) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}

// ---------- controles
const vara = { id: null, ox: 0, oy: 0, x: 0, y: 0 };
const teclas = new Set();
const dedos = new Map(); // dedos que giram a câmera
let pinca = 0;
const pino = $('pino'), base = $('base');
function soltarVara() { vara.id = null; vara.x = vara.y = 0; pino.style.transform = ''; base.style.transform = ''; }
tela.addEventListener('pointerdown', (e) => {
  if (menu) return;
  tela.setPointerCapture?.(e.pointerId);
  $('movs').hidden = true; $('btMov').setAttribute('aria-expanded', 'false');
  const q = xy(e);
  if (e.pointerType !== 'mouse' && q.x < LARG * .45 && vara.id === null) {
    vara.id = e.pointerId; vara.ox = q.x; vara.oy = q.y;
    base.style.transform = `translate(${q.x - base.offsetLeft - base.offsetWidth / 2}px,${q.y - base.offsetTop - base.offsetHeight / 2}px)`;
  } else dedos.set(e.pointerId, q);
  pinca = 0;
});
tela.addEventListener('pointermove', (e) => {
  const q = xy(e);
  if (e.pointerId === vara.id) {
    let x = q.x - vara.ox, y = q.y - vara.oy; const m = Math.hypot(x, y), M = 52;
    if (m > M) { x *= M / m; y *= M / m; }
    vara.x = x / M; vara.y = y / M;
    pino.style.transform = `translate(${x}px,${y}px)`;
    return;
  }
  const d = dedos.get(e.pointerId);
  if (!d) return;
  const dx = q.x - d.x, dy = q.y - d.y;
  d.x = q.x; d.y = q.y;
  if (dedos.size > 1) {
    const [a, b] = [...dedos.values()], z = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinca) aproximar(pinca / z);
    pinca = z;
  } else if (cam.modo === 'cima') {
    cam.giro -= dx * .0065; cam.altCima = Math.max(.72, Math.min(1.5, cam.altCima + dy * .004));
  } else {
    cam.giro -= dx * .0065;
    cam.alt = Math.max(-.12, Math.min(1.15, cam.alt + dy * .005));
  }
});
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) tela.addEventListener(ev, (e) => {
  if (e.pointerId === vara.id) soltarVara();
  dedos.delete(e.pointerId); pinca = 0;
});
const aproximar = (f) => {
  if (cam.modo === 'cima') cam.zoom = Math.max(6, Math.min(17, cam.zoom * f));
  else cam.dist = Math.max(2.4, Math.min(7.5, cam.dist * f));
};
tela.addEventListener('wheel', (e) => { e.preventDefault(); aproximar(e.deltaY > 0 ? 1.1 : .9); }, { passive: false });
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (menu || e.target.matches?.('input')) return;
  if (ilha) { if (k.startsWith('arrow') || k === ' ') e.preventDefault(); if (!e.repeat) { teclas.add(k); ilha.tecla(k); } return; }
  if (tarefaAberta) { if (k === 'escape') fecharTarefa(); else tarefaAberta.jogo.tecla?.(k); return; }
  if (k === 'f') agir(1);
  if (k === 'q') $('btMatar').click();
  if (k === 'r') usarPoder();
  if (k === 'g') usarClasse();
  if (k === 't' || k === 'enter') { e.preventDefault(); abrirFala(true); return; }
  if (k.startsWith('arrow') || k === ' ') e.preventDefault();
  if (e.repeat) return;
  teclas.add(k);
  if (k === 'e' || k === ' ') agir();
  if (k === 'c') trocarCamera();
  if (k === 'l') trocarLanterna();
  if (k === 'b') $('btLenda').click();
  if (k === 'm') $('btMapa').click();
});
addEventListener('keyup', (e) => teclas.delete(e.key.toLowerCase()));
addEventListener('blur', () => { teclas.clear(); soltarVara(); dedos.clear(); });
document.addEventListener('contextmenu', (e) => e.preventDefault());

function vontade() {
  let x = vara.x, y = vara.y;
  const t = (...k) => k.some((q) => teclas.has(q));
  if (t('a', 'arrowleft')) x -= 1; if (t('d', 'arrowright')) x += 1;
  if (t('w', 'arrowup')) y -= 1; if (t('s', 'arrowdown')) y += 1;
  let f = Math.hypot(x, y);
  if (f < .18) return null;
  if (vara.id === null) f = t('shift') ? 1 : .7;
  const a = Math.atan2(x, y) + cam.giro;
  return { a, corre: f > .9 };
}

// ---------- ações
let aviso = 0;
function avisar(t, s = 2600) { const a = $('aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(aviso); aviso = setTimeout(() => a.classList.remove('on'), s); }
const painelPerto = () => nave.paineis.find((p) => p.andar === jogador.andar && Math.hypot(p.x - jogador.pos.x, p.z - jogador.pos.z) < 1.15);
const difAng = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

// tudo o que dá para fazer aqui, do mais importante para o menos: os dois primeiros viram botões
function acoesPerto() {
  if (preso()) return [];
  if (jogador.caixa) {
    if (jogador.caixa.fase !== 'cima') return [];
    const o = altoPerto(jogador.pos), l = [], livre_ = R.maosLivres(J, eu()), g = o && J.g.find((q) => q[5] === '' && noAlto(q[2], q[3], q[4]) === o);
    if (J.f === 'jogo' && g && livre_) l.push({ texto: 'Pegar pista no alto', faz: () => executar('Pegar_no_Alto', 1.9, { ritmo: 2.1, olhar: o, meio: () => pedir('pegar', String(g[0])) }) });
    if (o && !g && R.levando(J, eu())) l.push({ texto: 'Esconder pista no alto', faz: () => daBoca(() => executar('Pegar_no_Alto', 1.9, { ritmo: 2.1, olhar: o, meio: () => pedir('soltaralto') }), o) });
    return [...l, { texto: 'Descer da caixa', faz: () => descerCaixa() }];
  }
  if (J.pg === eu()) return [...(N.naCabine(jogador.pos.x, jogador.pos.z) && N.elevador.parado && !carro.q ? [{ texto: 'Escolher andar', faz: abrirAndares }] : []), { texto: 'Descer', faz: () => pedir('carro', 'descer') }];
  if (jogador.armario) return jogador.armario.fase === 'dentro' ? [{ texto: 'Sair do armário', faz: sairArmario }] : [];
  const l = [], p = jogador.pos, junto = (x, z, d) => Math.hypot(x - p.x, z - p.z) < d;
  if (jogador.andar === N.NO_DUTO) { const s = N.saidaPerto(p.x, p.z); return s ? [{ texto: 'Sair do duto', faz: () => sairDuto(s) }] : l; }
  if (carro.q === eu()) return [...(N.naCabine(p.x, p.z) && N.elevador.parado ? [{ texto: 'Escolher andar', faz: abrirAndares }] : []), { texto: 'Soltar carrinho', faz: () => soltarCarro() }];
  const alma = fantasma(), jogo = J.f === 'jogo', levo = jogo && !alma ? R.levando(J, eu()) : null, e = N.escadaPerto(p.x, p.z);
  const ext = !alma && R.extintorDe(J, eu()), meuRadio = alma ? -1 : R.radioDe(J, eu()), minhaCaixa = alma ? -1 : R.caixaDe(J, eu());
  if (!alma) {
    const f = J.fo.find((q) => N.porId[q[0]].andar === jogador.andar && junto(q[1], q[2], 3.4) && local.id === q[0]);
    if (ext && f) l.push({ texto: 'Apagar fogo', alerta: true, faz: () => executar('Consertar', 3.6, { ritmo: 1.2, olhar: { x: f[1], z: f[2] }, fim: () => pedir('apagarfogo', f[0]) }) });
    if (!jogo) { const cs = consertos().find((c) => c.andar === jogador.andar && junto(c.x, c.z, 1.25)); if (cs) l.push({ texto: cs.nome, faz: () => abrirConserto(cs) }); }
  }
  if (!alma && jogo) {
    const cs = consertos().find((c) => c.andar === jogador.andar && junto(c.x, c.z, 1.25)); if (cs) l.push({ texto: cs.nome, faz: () => abrirConserto(cs) });
    const c = J.c.find((q) => { const o = pontoCorpo(q); return junto(o.x, o.z, R.VER_CORPO) && enxerga(o); });
    if (c) l.push({ texto: c[7] ? 'Denunciar saco' : 'Denunciar', alerta: true, faz: () => pedir('reunir', c[0]) });
    if (c && minhaClasse() === 'inv' && !R.jaExaminou(J, eu(), c[0])) l.push({ texto: 'Examinar corpo', faz: () => executar('Consertar', 2.6, { ritmo: 1.2, olhar: pontoCorpo(c), fim: () => pedir('examinar', c[0]) }) });
    if (c && (c[7] | 0) < 2 && carroPerto(3) && !carro.q && R.cabeGrande(J) && R.maosLivres(J, eu())) l.push({ texto: 'Pôr corpo no carrinho', faz: () => { const o = pontoCorpo(c); executar('Puxar_do_Chao', 2.6, { olhar: o, fim: () => pedir('carro', `corpo:${c[0]}`) }); } });
    const noLab = !jogador.andar && junto(LABORATORIO.x, LABORATORIO.z, 1.3), noCarro = jogador.andar === N.carro.andar && junto(carro.x, carro.z, 2.4);
    if (levo) {
      if (noLab) l.push({ texto: 'Analisar pista', faz: () => daBoca(() => executar('Digitar_Painel', 3.6, { ritmo: 1.2, lugar: LABORATORIO, fim: () => pedir('analisar') }), null, LABORATORIO) });
      if (noCarro && R.noCarro(J).length < R.CABE) l.push({ texto: 'Pôr no carrinho', faz: () => daBoca(() => executar('Entregar', 1.35, { ritmo: 1.4, olhar: carro, fim: () => pedir('guardar') }), carro) });
      const o = R.vivos(J).map((id) => outros.get(id)).filter((q) => q && !q.bot && !R.levando(J, q.id) && N.andarDe(q.pos.y) === jogador.andar && junto(q.pos.x, q.pos.z, 1.7) && enxerga(q.pos))[0];
      if (o) l.push({ texto: `Entregar a ${o.nome}`, faz: () => daBoca(() => executar('Entregar', 1.35, { ritmo: 1.4, olhar: o.pos, meio: () => pedir('entregar', o.id) }), o.pos) });
    } else if (!ext && meuRadio < 0 && minhaCaixa < 0) {
      const q = J.g.filter((g) => g[5] === '' && g[4] === jogador.andar && junto(g[2], g[3], noAlto(g[2], g[3], g[4]) ? 1.8 : 1.35)).sort((a, b) => Math.hypot(a[2] - p.x, a[3] - p.z) - Math.hypot(b[2] - p.x, b[3] - p.z))[0];
      if (q && noAlto(q[2], q[3], q[4])) { if (!caixaPerto()) l.push({ texto: 'Pista no alto', faz: () => avisar('Está em cima do armário. Traga uma caixa e suba nela', 3000) }); } else if (q) l.push({ texto: 'Pegar pista', faz: () => executar('Pegar_do_Chao', 1.9, { ritmo: 2, olhar: { x: q[2], z: q[3] }, meio: () => pedir('pegar', String(q[0])) }) });
    }
  }
  TAREFAS.forEach((t, n) => { if (pendente(n) && N.porId[t.sala].andar === jogador.andar && junto(t.x, t.z, 1.25)) l.push(emFogo(t.sala) ? { texto: 'Apague o fogo antes', faz: () => avisar('Não dá para trabalhar com a sala pegando fogo', 2200) } : { texto: t.nome, faz: () => abrirTarefa(n) }); });
  if (alma) { if (e) l.push(...acoesEscada(e)); return l; }
  if (meuRadio >= 0) { if (radioCabe()) l.push({ texto: 'Pôr rádio no carrinho', faz: porRadioNoCarro }); l.push({ texto: 'Largar rádio', faz: largarMeuRadio }, { texto: 'Rádio', faz: () => abrirRadio(meuRadio) }); }
  const sobeEm = minhaCaixa < 0 && carro.q !== eu() && !semPeso(eu(), p) ? caixaPerto() : null, subirNela = sobeEm && { texto: 'Subir na caixa', faz: () => subirCaixa(sobeEm.i) };
  if (subirNela && !R.maosLivres(J, eu())) l.push(subirNela);
  if (minhaCaixa >= 0) { if (carroPerto()) l.push({ texto: 'Pôr caixa no carrinho', faz: () => porNoCarro('caixa') }); l.push({ texto: 'Largar caixa', faz: soltarCaixa }); }
  if (ext && carroPerto()) l.push({ texto: 'Pôr extintor no carrinho', faz: () => porNoCarro('ext') });
  if (!ext && !levo && meuRadio < 0 && minhaCaixa < 0 && carro.q !== eu()) {
    const cx = caixaPerto(); if (cx) { const lista_ = [{ texto: 'Pegar caixa', faz: () => levantarCaixa(cx.i) }, ...(subirNela ? [subirNela] : [])]; const o_ = lugarCaixa(cx.i); if (subirNela && altoPerto({ ...o_, y: N.yDo(o_.andar) })) lista_.reverse(); l.push(...lista_); }
    const x = EXTINTORES.map((q) => ({ q, o: lugarExt(q) })).filter(({ o }) => o && o.andar === jogador.andar && junto(o.x, o.z, 1.45))[0];
    const a = nave.armarios.find((q) => q.andar === jogador.andar && junto(q.fx, q.fz, .95)), pegar = x && { texto: 'Pegar extintor', faz: () => executar('Pegar_do_Chao', 1.3, { ritmo: 2.4, olhar: x.o, meio: () => pedir('extintor', String(x.q.i)) }) };
    if (pegar && J.fo.length) l.unshift(pegar);
    if (a) l.push(emperrado?.i === a.i && emperrado.ate > performance.now() && ocupante(a.i) ? { texto: 'Abrir à força', faz: () => executar('Digitar_Painel', .9, { ritmo: 1.8, lugar: { x: a.fx, z: a.fz, rumo: a.ry + Math.PI }, fim: () => { emperrado = null; if (!ocupante(a.i)) avisar('Vazio', 1300); pedir('armario', String(a.i)); } }) } : { texto: 'Entrar no armário', faz: () => entrarArmario(a) });
    if (pegar && !J.fo.length) l.push(pegar);
    const r = radioPerto(); if (r >= 0) l.push({ texto: 'Rádio', faz: () => abrirRadio(r) });
  }
  const rb = roboPerto(); if (rb) l.push(rb);
  if (N.naCabine(p.x, p.z) && N.elevador.parado) l.push({ texto: 'Escolher andar', faz: abrirAndares });
  const d = painelPerto(), breu = d && !d.elev ? [d.espaco.id, d.porta.a, d.porta.b].find((x) => J.l.includes(x)) : null;
  if (breu) l.push({ texto: 'Acender luz', faz: () => executar('Digitar_Painel', 1.1, { ritmo: 1.4, lugar: { x: d.x, z: d.z, rumo: d.olhar }, fim: () => pedir('acender', breu) }) });
  if (d?.elev) { if (!N.aberta(d.porta)) l.push({ texto: N.elevador.parado ? 'Chamar elevador' : 'Elevador vindo', faz: () => { if (N.elevador.parado) executar('Digitar_Painel', .9, { ritmo: 1.6, lugar: { x: d.x, z: d.z, rumo: d.olhar }, fim: () => pedirElevador(jogador.andar) }); } }); } else if (d) l.push({ texto: N.aberta(d.porta) ? 'Fechar porta' : 'Abrir porta', faz: () => usarPainel(d) });
  if (!levo && !ext && meuRadio < 0 && minhaCaixa < 0 && !carro.q && carroPerto()) l.push(...(R.grande(J) === 'saco' ? [] : [{ texto: 'Empurrar carrinho', faz: pegarCarro }]), { texto: 'Carga', faz: abrirCarga });
  if (e) l.push(...acoesEscada(e));
  const g = podeDuto() && minhaCaixa < 0 && N.gradePerto(p.x, p.z, jogador.andar); if (g) l.push({ texto: 'Entrar no duto', faz: () => entrarDuto(g) });
  if (jogo && !J.x && !jogador.andar && Math.hypot(p.x, p.z) < 2.9 && R.reunioesDe(J, eu())) {
    const f = Math.ceil(botaoEm - agoraS());
    l.push({ texto: f > 0 ? `Reunião em ${f}` : `Chamar reunião${J.o.reu > 1 ? ` (${R.reunioesDe(J, eu())})` : ''}`, faz: () => { if (f <= 0) pedir('reunir', ''); } });
  }
  if (ext) l.push({ texto: 'Largar extintor', faz: () => executar('Pegar_do_Chao', 1, { ritmo: 2.6, meio: () => pedir('largarext') }) });
  if (levo) l.push(souImpostor() ? { texto: 'Destruir pista', faz: () => daBoca(() => executar('Consertar', 2.4, { fim: () => pedir('destruir') })) } : { texto: 'Largar pista', faz: () => daBoca(() => executar('Pegar_do_Chao', 1.2, { ritmo: 2.4, meio: () => pedir('soltar') })) });
  return l;
}
// míticos: a pista vai guardada na boca. Vale pelo corpo que a pessoa está usando, então o Disfarçado imita certo
const RITMO_BOCA = 1.35, temBoca = (o) => !!o.clipes?.some((c) => c.name === 'Boca_Guardar'), pistaNaBoca = () => temBoca(jogador) && J.f === 'jogo' && !!R.levando(J, eu());
function daBoca(faz, olhar = null, lugar = null) { // tira da boca antes de usar a pista
  if (!pistaNaBoca() || jogador.boca?.dentro === false) return faz();
  executar('Boca_Tirar', 1.3 / RITMO_BOCA, { ritmo: RITMO_BOCA, olhar, lugar, fim: () => { if (R.levando(J, eu())) faz(); } });
}
// toca uma animação parado no lugar; "meio" acontece durante, "fim" no final
function executar(anim, dura, { ritmo = 1, lugar = null, olhar = null, meio, meioEm = .5, fim } = {}) {
  jogador.gesto = ''; jogador.ocupado = true; abrirFala(false);
  jogador.faz = { t: 0, dura, lugar, rumo: lugar ? lugar.rumo : olhar ? Math.atan2(olhar.x - jogador.pos.x, olhar.z - jogador.pos.z) : jogador.rumo, meio, meioEm, fim, k: J.p };
  tocar(anim, { ritmo, umaVez: UMA.has(anim) });
}
function passoFazer(dt) {
  const j = jogador, f = j.faz; f.t += dt; const k = 1 - Math.exp(-dt * 9);
  if (f.lugar) { j.pos.x += (f.lugar.x - j.pos.x) * k; j.pos.z += (f.lugar.z - j.pos.z) * k; }
  j.rumo += difAng(j.rumo, f.rumo) * k;
  if (f.k !== J.p && J.f !== 'jogo') { j.faz = null; j.ocupado = false; return; }
  if (f.meio && f.t > f.dura * f.meioEm) { f.meio(); f.meio = null; }
  if (f.t >= f.dura) {
    j.faz = null; j.ocupado = false; f.fim?.(); if (j.faz) return; // o fim emendou outra ação
    if (pistaNaBoca() && !j.boca?.dentro && !f.fim) executar('Boca_Guardar', 1.9 / RITMO_BOCA, { ritmo: RITMO_BOCA }); else tocar('Parado', { transicao: .25 });
  }
}

// ---------- tarefas
let feitas = 0, tarefaAberta = null;
const pendente = (n) => J.f === 'espera' || (J.f === 'jogo' && J.j.includes(eu()) && !preso() && R.deles(J, eu()).includes(n) && !((feitas >> n) & 1));
function abrirTarefa(n, conserto = null) {
  const t = conserto ?? TAREFAS[n]; jogador.gesto = ''; jogador.ocupado = true; abrirFala(false); abrirMapa(false); soltarVara(); teclas.clear();
  jogador.faz = null; tocar(t.anim); $('tarefaNome').textContent = t.nome; $('tarefaCaixa').replaceChildren(); $('tarefa').hidden = false;
  tarefaAberta = { n, t, jogo: null };
  const sab = J.x?.[0]; tarefaAberta.jogo = (conserto?.jogo ?? JOGOS[n])($('tarefaCaixa'), $('tarefaDica'), () => {
    if (tarefaAberta?.n !== n) return;
    fecharTarefa();
    if (conserto) { if (J.x?.[0] === sab) pedir('consertar', String(conserto.parte)); return; }
    if (J.f === 'jogo') { feitas |= 1 << n; pedir('tarefa', String(n)); avisar('Tarefa concluída', 1600); desenharLista(); } else avisar('Funcionou! Na partida, isso conta para a tripulação', 2600);
  });
}
function fecharTarefa() { if (!tarefaAberta) return; tarefaAberta = null; $('tarefa').hidden = true; $('tarefaCaixa').replaceChildren(); jogador.ocupado = false; tocar('Parado', { transicao: .25 }); }
$('tarefaFechar').addEventListener('click', fecharTarefa);
function desenharLista() {
  const v = J.f === 'jogo' && J.j.includes(eu()) && !preso(), levo = v && R.levando(J, eu()); $('lista').hidden = !v;
  if (!v) return;
  const cl_ = R.CLASSES[minhaClasse()]; $('lista').replaceChildren(...(cl_ ? [el('b', 'classe', `Você é ${cl_.nome}`)] : []), el('b', '', souImpostor() ? 'Finja estas tarefas' : 'Suas tarefas'), ...R.deles(J, eu()).map((n) => { const t = TAREFAS[n], ok = (feitas >> n) & 1, b = el('button', ok ? 'feita' : gps?.tarefa === n ? 'indo' : '', `${t.nome} (${N.porId[t.sala].nome.toLowerCase()})`); b.disabled = !!ok; b.addEventListener('click', () => marcarTarefa(n)); return b; }), ...(levo ? [el('b', 'leva', `Levando: ${PISTAS[levo[1]].toLowerCase()}`)] : []));
}
const marcos = TAREFAS.map((t) => { const m = new THREE.Mesh(new THREE.RingGeometry(.42, .54, 32), new THREE.MeshBasicMaterial({ color: 0xffc21a, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(t.x, .02, t.z); nave.prender(t.sala, m); return m; });

// ---------- carrinho: quem empurra leva; a versão maior sempre vale
const carro = { v: 0, x: N.carro.x, z: N.carro.z, rumo: .6, q: '', y: 0 }, carroCorpo = { grupo: new THREE.Group(), corpo: null, mix: null, clipes: [], acoes: {}, atual: '' }, CABO = 2.093;
cena.add(carroCorpo.grupo);
function pegarCarro() { jogador.gesto = ''; jogador.rumo = Math.atan2(carro.x - jogador.pos.x, carro.z - jogador.pos.z); carro.v++; carro.q = eu(); enviado = ''; avisar('Empurrando: anda devagar e não passa em escada nem duto', 2600); }
function soltarCarro() { if (!carro.q) return; carro.v++; carro.q = ''; enviado = ''; }
function moverCarro(dt) {
  const meu = carro.q === eu(), o = meu ? jogador : outros.get(carro.q); let anda = false;
  if (meu && (jogador.andar === N.NO_DUTO || jogador.sobe || fantasma() || travado())) soltarCarro();
  else if (carro.q && !o && souDono) soltarCarro();
  else if (o && !meu && ehAlma(carro.q) && souDono) soltarCarro();
  if (carro.q && o) {
    const x = o.pos.x + Math.sin(o.rumo) * CABO, z = o.pos.z + Math.cos(o.rumo) * CABO; anda = Math.hypot(x - carro.x, z - carro.z) > dt * .3;
    if (meu) { // parede no caminho do carrinho empurra o jogador de volta
      const c = { x, z }; N.colidir(c, .62, jogador.andar, N.carro); jogador.pos.x += c.x - x; jogador.pos.z += c.z - z; N.colidir(jogador.pos, RAIO, jogador.andar, N.carro);
      carro.x = jogador.pos.x + Math.sin(jogador.rumo) * CABO; carro.z = jogador.pos.z + Math.cos(jogador.rumo) * CABO;
    } else if (!online) { carro.x = x; carro.z = z; }
    if (meu || !online) { carro.rumo = o.rumo; carro.y = o.pos.y; }
  }
  if (online && !meu && carro.vai) { const v = carro.vai, k = Math.hypot(v[0] - carro.x, v[1] - carro.z) > 3 ? 1 : 1 - Math.exp(-dt * 10); anda = !!carro.q && Math.hypot(v[0] - carro.x, v[1] - carro.z) > .04; carro.x += (v[0] - carro.x) * k; carro.z += (v[1] - carro.z) * k; carro.rumo += difAng(carro.rumo, v[2]) * k; carro.y += (v[3] - carro.y) * k; }
  carro.rola = carro.q && anda ? 1 : Math.max(0, (carro.rola || 0) - dt * 5); // segura um instante, para não picotar
  { const [v, l] = meu ? [.8, 0] : chegada_(carro, 13); Som.carrinho(carro.rola > .3 && !menu ? v * .75 : 0, l); }
  N.carro.x = carro.x; N.carro.z = carro.z; N.carroNoAndar(Math.min(3, N.andarDe(carro.y)));
  const g = carroCorpo.grupo; g.position.set(carro.x, carro.y, carro.z); g.rotation.y = carro.rumo; g.visible = nave.ve(carro.x, carro.z, N.carro.andar);
  if (carroCorpo.mix) { tocarEm(carroCorpo, carro.q ? (anda ? 'Rodar' : 'Cabo_nas_Maos') : 'Parado', { ritmo: 1.1 }); carroCorpo.mix.update(dt); }
}

// ---------- robôs de limpeza. O dono da sala comanda; os outros só desenham
// tipo: 0 desligado, 1 luz, 2 portas, 3 pista, 4 corpo, 5 voltando, 6 fogo. etapa: 0 ligando, 1 indo, 2 fazendo, 3 levando, 4 largando, 5 desligando, 6 encostando na base
const roboLivre = (r) => !r.tipo || (r.tipo === 5 && r.etapa === 1);
const animarRobo = (r, a, ritmo = 1) => { if (r.anim !== a || r.ritmo !== ritmo) { if (r.anim !== a) r.vezes++; r.anim = a; r.ritmo = ritmo; } };
const fazRobo = (r, etapa) => { r.etapa = etapa; r.t = 0; r.rota = null; };
function robosNaBase() { $('ordens').hidden = true; if (!souDono) return; for (const r of robos) { Object.assign(r, { rumo: -Math.PI / 2, andar: 1, tipo: 0, alvo: '', etapa: 0, t: 0, rota: null }); Object.assign(r.pos, { x: 16.45, y: N.yDo(1), z: VAGAS[r.i] }); animarRobo(r, 'Desativado'); } enviado = ''; }
const largarCarga = (r) => { const q = { x: r.pos.x, z: r.pos.z }, b = atrasDoRobo(r); N.colidir(q, RAIO, r.andar); N.colidir(b, RAIO, r.andar); return R.largarSaco(R.soltar(J, r.id, arred(q.x), arred(q.z), r.andar), r.i, arred(b.x), arred(b.z), r.andar); };
const aplicar = (Q) => { if (Q !== J) mudarPartida(Q); };
const painelDa = (sala, dentro) => { const l = nave.paineis.filter((p) => !p.elev && (p.porta.a === sala || p.porta.b === sala)); return l.find((p) => (p.espaco.id === sala) === dentro) ?? l[0]; };
// o que há para recolher na sala pedida ou nos corredores do mesmo andar
function acharAlvo(r) {
  const e = N.porId[r.alvo], cx = (e.x0 + e.x1) / 2, cz = (e.z0 + e.z1) / 2, corpo_ = r.tipo === 4;
  const l = (corpo_ ? J.c.filter((c) => !c[7]).map((c) => ({ n: c[0], x: c[1], z: c[2], a: c[6] })) : J.g.filter((g) => g[5] === '' && !noAlto(g[2], g[3], g[4])).map((g) => ({ n: g[0], x: g[2], z: g[3], a: g[4] }))).filter((q) => q.a === e.andar)
    .map((q) => { const s = N.espacoEm(q.x, q.z, q.a, .6); return { ...q, s, d: (s === e ? 0 : 100) + Math.hypot(q.x - cx, q.z - cz) }; }).filter((q) => q.s === e || (q.s && !q.s.sala));
  return l.sort((a, b) => a.d - b.d)[0] ?? null;
}
function destinoRobo(r) {
  if (r.etapa === 3) return { x: r.tipo === 4 ? 10.2 + r.i * 1.3 : 13.2, z: r.tipo === 4 ? 9.6 : 4.4 + r.i * 1.6, andar: 1 };
  if (r.tipo === 5) return { x: 14.4, z: VAGAS[r.i], andar: 1 };
  if (r.tipo === 6) { const p = pontoFogo(r.alvo); return { ...p, perto: 1.25, fogo: true }; }
  if (r.tipo < 3) { const p = painelDa(r.alvo, r.tipo === 1); return { x: p.x, z: p.z, andar: p.andar, rumo: p.olhar }; }
  const q = acharAlvo(r), e = N.porId[r.alvo]; return q ? { x: q.x, z: q.z, andar: q.a, n: q.n, perto: .95 } : { x: (e.x0 + e.x1) / 2, z: (e.z0 + e.z1) / 2, andar: e.andar };
}
// segue o caminho do GPS, abrindo portas e chamando o elevador. Devolve true ao chegar
function roboAnda(r, d, vel, dt, anim, ritmo) {
  const p = r.pos, el_ = N.elevador, semLuz = J.x?.[1] === 'luz', chave = `${d.x.toFixed(1)} ${d.z.toFixed(1)} ${d.andar}`, para_ = () => { animarRobo(r, 'Parado'); return false; };
  if (r.espera > 0) { r.espera -= dt; return para_(); }
  if (!el_.parado && N.naCabine(p.x, p.z)) return para_();
  if (d.perto && r.andar === d.andar && Math.hypot(d.x - p.x, d.z - p.z) < d.perto) return true;
  if (!r.rota || r.chave !== chave) { const c = N.caminho({ x: p.x, z: p.z, andar: r.andar }, d, { carrinho: true }); if (!c) { r.espera = 2; return para_(); } r.rota = c.pontos; r.k = 0; r.chave = chave; }
  let q = r.rota[r.k]; if (!q) return true;
  if (q.andar !== r.andar) { r.rota = null; r.espera = .3; return para_(); }
  if (!N.naCabine(p.x, p.z) && r.rota.slice(r.k, r.k + 5).some((x) => N.naCabine(x.x, x.z)) && !(el_.parado && el_.para === r.andar)) { if (el_.parado && !semLuz) { N.viajar(el_.n + 1, el_.para, r.andar); enviado = ''; } return para_(); }
  const porta = N.PORTAS.find((x) => x.andar === r.andar && !N.aberta(x) && Math.hypot(x.x - p.x, x.z - p.z) < 1.7 && r.rota.slice(r.k, r.k + 9).some((y) => Math.hypot(y.x - x.x, y.z - x.z) < .6));
  if (porta) { r.abre = (r.abre ?? 1) - dt; if (r.abre <= 0) { delete r.abre; porta.n++; enviado = ''; r.espera = .5; } return para_(); }
  let falta = vel * dt;
  while (falta > 0) {
    q = r.rota[r.k]; if (!q) return true;
    const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz);
    if (l > .02) { const a = Math.atan2(dx, dz); r.rumo += difAng(r.rumo, a) * (1 - Math.exp(-dt * 7)); }
    if (l > falta) { p.x += dx / l * falta; p.z += dz / l * falta; break; }
    p.x = q.x; p.z = q.z; falta -= l;
    if (q.via) { // dentro da cabine: escolhe o andar e espera
      const alvo = r.rota[r.k + 1].andar; if (r.andar === alvo) { r.k++; continue; }
      if (el_.parado && !semLuz) { N.viajar(el_.n + 1, el_.para, alvo); enviado = ''; r.rota = null; } return para_();
    }
    r.k++;
  }
  animarRobo(r, anim, ritmo); return false;
}
function mandarRobo(r, dt) {
  if (!r.tipo) return animarRobo(r, 'Desativado');
  if (J.f !== 'jogo' && J.f !== 'espera') return animarRobo(r, 'Parado');
  r.t += dt; const vira = (a) => { r.rumo += difAng(r.rumo, a) * (1 - Math.exp(-dt * 8)); };
  if (r.etapa === 0) { animarRobo(r, 'Ligar'); if (r.t > 2.8) fazRobo(r, 1); return; }
  if (r.etapa === 1) {
    if (r.t > 1 || r.dest?.chave !== r.tipo + r.alvo) { r.t = 0; r.dest = { ...destinoRobo(r), chave: r.tipo + r.alvo }; } // o alvo pode mudar no caminho
    if (roboAnda(r, r.dest, 1.55, dt, 'Andar', 1.5)) fazRobo(r, r.tipo === 5 ? 6 : 2);
    return;
  }
  if (r.etapa === 2) {
    const d = r.dest ?? (r.dest = destinoRobo(r)), some = r.tipo > 2 && r.tipo < 5 && (d.n === undefined || !(r.tipo === 4 ? J.c.some((c) => c[0] === d.n && c[7] !== 1) : J.g.some((g) => g[0] === d.n && (g[5] === '' || g[5] === r.id))));
    if (d.rumo !== undefined) vira(d.rumo); else if (d.n !== undefined || d.fogo) vira(Math.atan2(d.x - r.pos.x, d.z - r.pos.z));
    const voltar = () => { r.tipo = 5; r.dest = null; fazRobo(r, 1); };
    if (some) { animarRobo(r, 'Limpar_Chao'); if (r.t > 5.4) voltar(); return; } // nada para recolher: limpa o chão
    const [a, dura, quando] = [, ['Apagar_Luz', 1.9, 1.1], ['Fechar_Porta', 2.4, 1.4], ['Recolher_Item', 2.8, 1.4], ['Ensacar', 4, 3.4], , ['Botar_Fogo', 3.3, 2.4]][r.tipo]; animarRobo(r, a);
    if (r.t > quando && !r.feito) {
      r.feito = true;
      if (r.tipo === 6) aplicar(R.incendiar(J, r.alvo, arred(d.x), arred(d.z))); else if (r.tipo === 1) aplicar(R.apagar(J, r.alvo)); else if (r.tipo === 2) { for (const p of N.PORTAS) if ((p.a === r.alvo || p.b === r.alvo) && N.aberta(p)) p.n++; enviado = ''; }
      else aplicar(r.tipo === 3 ? R.recolher(J, r.id, d.n) : R.ensacar(J, d.n, r.i));
    }
    if (r.t > dura) { r.feito = false; if (r.tipo < 3 || r.tipo === 6) voltar(); else { r.dest = null; fazRobo(r, 3); } }
    return;
  }
  if (r.etapa === 3) {
    if (!(r.tipo === 4 ? R.sacoDe(J, r.i) : R.levando(J, r.id))) { r.tipo = 5; r.dest = null; return fazRobo(r, 1); } // a reunião levou embora
    if (roboAnda(r, destinoRobo(r), r.tipo === 4 ? 1.15 : 1.55, dt, r.tipo === 4 ? 'Arrastar_Saco' : 'Andar', r.tipo === 4 ? 1.1 : 1.5)) fazRobo(r, 4);
    return;
  }
  if (r.etapa === 4) { animarRobo(r, r.tipo === 4 ? 'Largar_Saco' : 'Recolher_Item'); if (r.t > 1.3) aplicar(largarCarga(r)); if (r.t > 2.2) { r.tipo = 5; r.dest = null; fazRobo(r, 1); } return; }
  if (r.etapa === 6) { const k = 1 - Math.exp(-dt * 3); vira(-Math.PI / 2); r.pos.x += (16.45 - r.pos.x) * k; r.pos.z += (VAGAS[r.i] - r.pos.z) * k; animarRobo(r, 'Andar', 1.2); if (r.t > 1.6) fazRobo(r, 5); return; }
  animarRobo(r, 'Desligar'); if (r.t > 1.7) { r.tipo = r.etapa = 0; r.alvo = ''; r.feito = false; r.dest = null; animarRobo(r, 'Desativado'); }
}
function lerRobos(l) { if (!Array.isArray(l)) return; robos.forEach((r, i) => { const d = l[i]; if (!Array.isArray(d)) return; r.quer = { x: num(d[0], -26, 26), z: num(d[1], -27, 17), rumo: num(d[2], -4, 4), y: num(d[3], N.FUNDO, N.PASSO) }; if (r.corpo ? r.clipes.some((c) => c.name === d[4]) : typeof d[4] === 'string') r.anim = d[4]; r.vezes = num(d[5], 0, 1e9); r.ritmo = num(d[6], .2, 4, 1); r.tipo = num(d[7], 0, 6) | 0; r.alvo = Object.hasOwn(N.porId, d[8]) ? d[8] : ''; r.etapa = num(d[9], 0, 6) | 0; }); }
const UMA_ROBO = new Set(['Ligar', 'Desligar', 'Ensacar', 'Largar_Saco', 'Recolher_Item', 'Apagar_Luz', 'Fechar_Porta', 'Botar_Fogo']);
function moverRobos(dt) {
  for (const r of robos) {
    const q = !souDono && r.quer, p = r.pos;
    if (q) { const k = Math.hypot(q.x - p.x, q.z - p.z) > 3 || Math.abs(q.y - p.y) > 2.5 ? 1 : 1 - Math.exp(-dt * 9); p.x += (q.x - p.x) * k; p.z += (q.z - p.z) * k; p.y += (q.y - p.y) * k; r.rumo += difAng(r.rumo, q.rumo) * k; r.andar = Math.min(3, N.andarDe(p.y)); }
    const base = r.andar === 1 && p.x > 15 && p.z > 2.5 ? Math.min(1, (p.x - 15) / .5) * .16 : 0;
    r.grupo.position.set(p.x, p.y + base, p.z); r.grupo.rotation.y = r.rumo; r.grupo.visible = fantasma() ? nave.ve(p.x, p.z, r.andar) : enxerga(p);
    if (!r.mix) continue;
    if (r.visto !== r.vezes || r.tocou !== r.ritmo) { const novo = r.visto !== r.vezes, [v, l] = chegada_(p, 12), som = { Ligar: 'liga', Desligar: 'desliga', Largar_Saco: 'pronto', Apagar_Luz: 'pronto' }[r.anim]; if (novo && r.visto >= 0 && som) Som.robo(v, l, som); r.visto = r.vezes; r.tocou = r.ritmo; tocarEm(r, r.anim, { ritmo: r.ritmo, umaVez: UMA_ROBO.has(r.anim) }); }
    if (r.grupo.visible || jogador.andar === N.NO_DUTO) r.mix.update(dt);
  }
  const m = $('ordens'); if (!m.hidden) { const r = robos[m.dataset.i]; if (!r || !roboLivre(r) || travado() || fantasma() || (m.dataset.longe ? minhaClasse() !== 'pro' : r.andar !== jogador.andar || Math.hypot(r.pos.x - jogador.pos.x, r.pos.z - jogador.pos.z) > 3.4)) m.hidden = true; }
}
// saco no lugar do corpo
const moldeSaco = (() => {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x2c3a40, roughness: .42, metalness: .05 }), q = [[0, 0], [.38, .02], [.52, .16], [.56, .34], [.47, .54], [.27, .7], [.1, .78], [.07, .83], [.17, .95], [0, .92]].map(([x, y]) => new THREE.Vector2(x, y)), c = new THREE.LatheGeometry(q, 18), a = c.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), t = Math.atan2(z, x), k = 1 + .07 * Math.sin(t * 5 + a.getY(i) * 7) + .04 * Math.sin(t * 9); a.setX(i, x * k * 1.15); a.setZ(i, z * k); } c.computeVertexNormals();
  const laco = new THREE.Mesh(new THREE.TorusGeometry(.085, .03, 8, 16), new THREE.MeshStandardMaterial({ color: 0xff8a1f, roughness: .6 })); laco.rotation.x = Math.PI / 2; laco.position.y = .81; g.add(new THREE.Mesh(c, m), laco); comSombra(g); return g;
})();
function moverSacos() {
  for (const q of J.c) {
    const c = corpos.get(q[0]); if (!c) continue; const p = pontoCorpo(q), s = !!q[7];
    if (s && !c.saco) { c.saco = moldeSaco.clone(); c.grupo.add(c.saco); } if (c.saco) c.saco.visible = s; if (c.corpo) c.corpo.visible = !s;
    c.x = p.x; c.y = p.y; c.z = p.z; c.andar = N.andarDe(p.y); c.grupo.position.set(p.x, p.y, p.z);
    if (q[7] === 9) { c.grupo.position.copy(carroCorpo.grupo.localToWorld(lugarV.set(0, .5, -.1))); c.grupo.rotation.y = carro.rumo; c.saco.rotation.x = 0; c.saco.scale.setScalar(.85); } else if (c.saco?.scale.x !== 1) c.saco?.scale.setScalar(1);
    if (q[7] === 9) continue; if (q[7] > 1) { const r = robos[q[7] - 2]; if (r) { c.grupo.rotation.y = r.rumo; c.saco.rotation.x = -.45; if (r.anim === 'Ensacar') c.grupo.position.set(q[1], N.yDo(q[6]), q[2]); } } else if (c.saco) c.saco.rotation.x = 0;
  }
}
// ordens de quem está perto: pela frente, manda; por trás, desliga
function roboPerto() {
  if (J.f !== 'jogo' && J.f !== 'espera') return null;
  const p = jogador.pos, r = robos.filter((q) => q.andar === jogador.andar && Math.hypot(q.pos.x - p.x, q.pos.z - p.z) < 2.5 && enxerga(q.pos)).sort((a, b) => Math.hypot(a.pos.x - p.x, a.pos.z - p.z) - Math.hypot(b.pos.x - p.x, b.pos.z - p.z))[0];
  if (!r || r.etapa === 5 || r.etapa === 6) return null;
  const atras = r.tipo && Math.abs(difAng(r.rumo, Math.atan2(p.x - r.pos.x, p.z - r.pos.z))) > 1.75;
  if (atras) return { texto: 'Desligar robô', faz: () => { executar('Consertar', .9, { ritmo: 1.8, olhar: { ...r.pos } }); pedir('desligar', String(r.i)); } };
  return roboLivre(r) ? { texto: r.tipo ? 'Dar ordem' : 'Ligar robô', faz: () => abrirOrdens(r) } : null;
}
const TEXTO_ORDEM = { luz: ['Apagar a luz', 'Apagar a luz de qual sala?'], portas: ['Fechar as portas', 'Fechar as portas de qual sala?'], pista: ['Recolher pista', 'Procurar pista em qual sala?'], corpo: ['Ensacar corpo', 'Procurar corpo em qual sala?'], fogo: ['Botar fogo', 'Botar fogo em qual sala?'] };
function abrirOrdens(r, tipo = '', longe = false) {
  const m = $('ordens'), bt = (t, faz, c = '') => { const b = el('button', c, t); b.addEventListener('click', faz); return b; }; m.dataset.i = r.i; m.dataset.longe = longe ? 1 : ''; m.hidden = false; m.scrollTop = 0;
  const topo = el('header'); topo.append(el('b', '', tipo ? TEXTO_ORDEM[tipo][1] : 'O que o robô vai fazer?'), bt(tipo ? 'Voltar' : 'Fechar', () => { if (tipo) abrirOrdens(r, '', longe); else m.hidden = true; }, 'claro')); const g = el('div');
  if (!tipo) g.append(...R.ORDENS.filter(Boolean).map((o) => bt(TEXTO_ORDEM[o][0], () => abrirOrdens(r, o, longe))));
  else for (const a of N.ORDEM) { if (!N.abertos.has(a)) continue; g.append(el('i', '', N.NOME_ANDAR[a]), ...N.ESPACOS.filter((e) => e.sala && !e.fechada && !e.fora && e.andar === a).map((e) => bt(e.nome, () => { m.hidden = true; if (longe) classeEm = agoraS() + R.ESPERA_CLASSE.pro; pedir('robo', `${r.i}:${tipo}:${e.id}`); avisar(`Robô: ${TEXTO_ORDEM[tipo][0].toLowerCase()}, ${e.nome.toLowerCase()}`, 2600); }, 'claro'))); }
  m.replaceChildren(topo, g);
}

// ---------- armários: esconder-se. A pessoa some para todos até sair ou alguém abrir a porta
const escondido = (id) => (id === eu() ? jogador.armario?.fase === 'dentro' : outros.get(id)?.armario > 0);
const ocupante = (i) => [...outros.values()].find((o) => o.armario === i + 1) ?? null;
const armBatida = new Map(); let armVez = null, emperrado = null, folego = 0;
function entrarArmario(a) {
  // o botão é igual com o armário vazio ou cheio: só descobre quem tenta entrar, e sem saber quem é
  if (ocupante(a.i)) return executar('Digitar_Painel', .6, { ritmo: 1.8, lugar: { x: a.fx, z: a.fz, rumo: a.ry + Math.PI }, fim: () => { if (!ocupante(a.i)) return avisar('A porta destravou', 1500); emperrado = { i: a.i, ate: performance.now() + 7000 }; avisar('Está ocupado', 1800); } });
  jogador.gesto = ''; jogador.ocupado = true; abrirFala(false); jogador.armario = { i: a.i, fase: 'entra', t: 0, x0: jogador.pos.x, z0: jogador.pos.z }; enviado = '';
}
function sairArmario() { const m = jogador.armario; if (m?.fase === 'dentro') { m.fase = 'sai'; m.t = 0; enviado = ''; } }
function passoArmario(dt) {
  const j = jogador, m = j.armario, a = nave.armarios[m.i]; m.t += dt; const vira = (r) => { j.rumo += difAng(j.rumo, r) * (1 - Math.exp(-dt * 12)); }, vai = (x0, z0, x1, z1, k) => { j.pos.x = x0 + (x1 - x0) * k; j.pos.z = z0 + (z1 - z0) * k; };
  if (m.fase === 'entra') {
    if (m.t < .5) { vai(m.x0, m.z0, a.fx, a.fz, m.t / .5); vira(a.ry + Math.PI); tocar('Andar', { ritmo: ANDAR.ritmo }); }
    else if (m.t < 1.05) { vai(a.fx, a.fz, a.x, a.z, (m.t - .5) / .55); tocar('Andar', { ritmo: ANDAR.ritmo }); }
    else { const o = [...outros.values()].find((q) => q.armario === m.i + 1 && q.id < eu()); m.fase = o ? 'sai' : 'dentro'; m.t = 0; j.rumo = a.ry; cam.giro = a.ry + Math.PI; tocar('Parado'); enviado = ''; }
  } else if (m.fase === 'sai') {
    if (m.t < .3) { j.pos.x = a.x; j.pos.z = a.z; j.rumo = a.ry; tocar('Parado'); }
    else if (m.t < .85) { vai(a.x, a.z, a.fx, a.fz, (m.t - .3) / .55); tocar('Andar', { ritmo: ANDAR.ritmo }); }
    else { j.pos.x = a.fx; j.pos.z = a.fz; j.armario = null; j.ocupado = false; tocar('Parado'); enviado = ''; }
  }
}
function moverArmarios() {
  if (performance.now() > folego && !R.naMesa(J)) { // respiração de quem está escondido: só encostado na porta
    folego = performance.now() + 400;
    const a = nave.armarios.find((q) => q.andar === jogador.andar && Math.hypot(q.fx - jogador.pos.x, q.fz - jogador.pos.z) < 1.25 && ocupante(q.i));
    if (a) { folego += 2500; const [, lado] = chegada_({ x: a.x, y: N.yDo(a.andar), z: a.z }, 9); Som.respirar(.34 * Math.min(1, 1.5 - Math.hypot(a.fx - jogador.pos.x, a.fz - jogador.pos.z)), lado ?? 0); }
  }
  const h = performance.now(), l = [...outros.values()].map((o) => o.armario).filter((n) => n < 0).map((n) => -n - 1);
  if (jogador.armario && jogador.armario.fase !== 'dentro' && !(jogador.armario.fase === 'entra' && jogador.armario.t < .15)) l.push(jogador.armario.i);
  if (armVez === null) armVez = J.aa[0]; else if (J.aa[0] !== armVez) { armVez = J.aa[0]; armBatida.set(J.aa[1], h + 1100); if (jogador.armario?.i === J.aa[1] && jogador.armario.fase === 'dentro') { avisar('Acharam você!', 1800); navigator.vibrate?.(120); sairArmario(); } }
  for (const a of nave.armarios) { const v = l.includes(a.i) || (armBatida.get(a.i) ?? 0) > h ? 1 : 0; if (v !== a.alvo) { a.alvo = v; const [f, d] = chegada_({ x: a.fx, y: N.yDo(a.andar), z: a.fz }, 9); if (f) Som.efeito('Passos', f * .5, d, .7); } }
}

// ---------- fogo, fumaça e extintores
const fogoTex = (() => { const f = (c0, c1) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 1, 32, 32, 31); q.addColorStop(0, c0); q.addColorStop(.45, c1); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; return { chama: f('rgba(255,190,70,.8)', 'rgba(235,70,10,.42)'), fumo: f('rgba(70,66,64,.8)', 'rgba(70,66,64,.4)'), po: f('rgba(255,255,255,.95)', 'rgba(235,245,250,.45)') }; })();
const brilhoFogo = new THREE.PointLight(0xff7a1f, 0, 11, 1.4); cena.add(brilhoFogo);
const fogueiras = Array.from({ length: R.FOGOS }, () => { const g = new THREE.Group(), p = []; for (let i = 0; i < 26; i++) { const fumo = i > 17, m = new THREE.Sprite(new THREE.SpriteMaterial({ map: fumo ? fogoTex.fumo : fogoTex.chama, transparent: true, depthWrite: false, fog: false, blending: fumo ? THREE.NormalBlending : THREE.AdditiveBlending })); m.userData = { fumo, t: Math.random(), a: i * 2.4, r: Math.sqrt((i % 18) / 18) * .85, v: .7 + Math.random() * .6 }; g.add(m); p.push(m); } g.visible = false; cena.add(g); return { g, p, forca: 0, sala: '' }; });
const jato = Array.from({ length: 22 }, () => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoTex.po, transparent: true, depthWrite: false, opacity: 0 })); m.visible = false; cena.add(m); return { m, t: 1, v: new THREE.Vector3() }; });
const fogoDesde = new Map(), chamados = new Map(), pontosFogo = new Map();
function pontoFogo(sala) { // lugar folgado, longe de móvel, porta e tarefa, o mais perto do meio
  if (!pontosFogo.has(sala)) {
    const e = N.porId[sala], cx = (e.x0 + e.x1) / 2, cz = (e.z0 + e.z1) / 2; let m = null, d = 1e9;
    for (const raio of [1.25, .8]) { if (m) break; for (let x = e.x0 + 1.6; x < e.x1 - 1.5; x += .4) for (let z = e.z0 + 1.6; z < e.z1 - 1.5; z += .4) { const q = { x, z }; N.colidir(q, raio, e.andar, N.carro, true); const k = Math.hypot(x - cx, z - cz) + (TAREFAS.some((t) => t.sala === sala && Math.hypot(t.x - x, t.z - z) < 1.8) ? 20 : 0); if (Math.hypot(q.x - x, q.z - z) < .05 && k < d) { d = k; m = { x, z }; } } }
    pontosFogo.set(sala, { ...(m ?? { x: cx, z: cz }), andar: e.andar });
  }
  return pontosFogo.get(sala);
}
function moverFogo(dt) {
  const h = performance.now() / 1000; for (const f of J.fo) if (!fogoDesde.has(f[0])) fogoDesde.set(f[0], h); for (const k of fogoDesde.keys()) if (!emFogo(k)) { fogoDesde.delete(k); chamados.delete(k); }
  let perto_ = null, soma = 0, lado = 0;
  for (const q of fogueiras) {
    if (!q.sala || (q.forca < .02 && !emFogo(q.sala))) { const f = J.fo.find((x) => !fogueiras.some((o) => o.sala === x[0])); q.sala = f?.[0] ?? ''; q.f = f; }
    if (!q.sala) { q.g.visible = false; continue; }
    const e = N.porId[q.sala], vivo = emFogo(q.sala); q.forca += ((vivo ? 1 : 0) - q.forca) * Math.min(1, dt * (vivo ? .7 : 2.2)); if (vivo) q.f = J.fo.find((x) => x[0] === q.sala);
    const [, x, z] = q.f, y = N.yDo(e.andar); q.g.position.set(x, y, z); q.g.visible = nave.ve(x, z, e.andar) && (fantasma() || enxerga({ x, z, y }) || e === local || cam.modo === 'cima');
    if (q.g.visible) for (const m of q.p) { const u = m.userData; u.t = (u.t + dt * u.v * (u.fumo ? .4 : 1.15)) % 1; const k = u.t, r = u.r * (u.fumo ? .5 + k : 1 - k * .75); m.position.set(Math.sin(u.a) * r + Math.sin(h * 3 + u.a) * .07, u.fumo ? 1.3 + k * 2 : .22 + k * 1.9 * (1 - u.r * .5), Math.cos(u.a) * r); if (u.fumo) m.scale.setScalar(q.forca * (.9 + k * 1.9)); else m.scale.set(q.forca * .85 * (1 - k * .75), q.forca * 1.5 * (1 - k * .55), 1); m.material.opacity = u.fumo ? Math.sin(k * Math.PI) * .55 : (1 - k) * .9; }
    const [v, l] = chegada_({ x, y, z }, 13); if (v * q.forca > soma) { soma = v * q.forca; lado = l; } if (!perto_ || e === local) perto_ = q;
  }
  if (perto_ && perto_.g.visible) { brilhoFogo.position.set(perto_.f[1], N.yDo(N.porId[perto_.sala].andar) + 1.1, perto_.f[2]); brilhoFogo.intensity = perto_.forca * (9 + Math.sin(h * 13) * 2 + Math.sin(h * 23) * 1.5); } else brilhoFogo.intensity = 0;
  Som.chiado('fogo', soma * .5, lado);
  // jato de pó de quem está apagando
  let sopro = 0; for (const o of [jogador, ...outros.values()]) { if (o.atual !== 'Consertar' || !o.grupo.visible) continue; const f = J.fo.find((q) => Math.hypot(q[1] - o.pos.x, q[2] - o.pos.z) < 5 && N.porId[q[0]].andar === N.andarDe(o.pos.y)); if (!f || (!R.extintorDe(J, o === jogador ? eu() : o.id) && !o.bot)) continue; sopro = Math.max(sopro, o === jogador ? .5 : chegada_(o.pos, 10)[0]);
    for (let i = 0; i < 2; i++) { const p = jato.find((q) => q.t >= 1); if (!p) break; p.t = 0; p.m.position.set(o.pos.x + Math.sin(o.rumo) * .7, o.pos.y + .85, o.pos.z + Math.cos(o.rumo) * .7); p.v.set(f[1] - o.pos.x + (Math.random() - .5), -.5 + Math.random(), f[2] - o.pos.z + (Math.random() - .5)).multiplyScalar(1.5); } }
  Som.chiado('jato', sopro * .4);
  for (const p of jato) { if (p.t >= 1) { p.m.visible = false; continue; } p.t += dt * 1.7; p.m.visible = true; p.m.position.addScaledVector(p.v, dt); p.m.scale.setScalar(.25 + p.t * 1.1); p.m.material.opacity = (1 - p.t) * .7; }
}
function lugarExt(x) { const q = J.xt.find((y) => y[0] === x.i); return !q ? { x: x.x, z: x.z, andar: x.andar } : q[1] ? null : { x: q[2], z: q[3], andar: q[4] }; }
function moverExtintores() {
  for (const x of EXTINTORES) {
    if (!x.m) continue; const o = lugarExt(x);
    if (o) { x.m.position.set(o.x, N.yDo(o.andar), o.z); x.m.rotation.set(0, 0, 0); x.m.visible = nave.ve(o.x, o.z, o.andar); continue; }
    const id = J.xt.find((y) => y[0] === x.i)[1]; if (id === 'carro') { const k = R.extintoresNoCarro(J).findIndex((y) => y[0] === x.i); x.m.position.copy(carroCorpo.grupo.localToWorld(lugarV.set(k ? .3 : -.3, .5, .32))); x.m.rotation.set(0, carro.rumo, 0); x.m.visible = carroCorpo.grupo.visible; continue; }
    const d = id === eu() ? jogador : outros.get(id); x.m.visible = !!d && d.grupo.visible && !/^(Duto|Escada|Engat)/.test(d.atual);
    if (d) { x.m.position.set(d.pos.x + Math.sin(d.rumo) * .62, d.pos.y + .42 + (d.alto || 0), d.pos.z + Math.cos(d.rumo) * .62); x.m.rotation.set(0, d.rumo, 0); }
  }
}
// bonecos da tripulação apagam o fogo se ninguém resolver logo
function mandarBombeiros(h) {
  if (J.f !== 'jogo') return;
  for (const f of J.fo) {
    if (h - (fogoDesde.get(f[0]) ?? h) < 22 || h < (chamados.get(f[0]) ?? 0)) continue; chamados.set(f[0], h + 30); const a = N.porId[f[0]].andar, p = { x: f[1] + 1.7, z: f[2] }; N.colidir(p, RAIO, a);
    const b = bonecos.filter((q) => !J.d.includes(q.id) && !J.i.includes(q.id) && !q.sobe && !q.vaiC && !q.fazC).map((q) => ({ q, r: N.rota({ x: q.x, z: q.z, andar: q.andar }, { ...p, andar: a }) })).filter((q) => q.r.length).sort((x, y) => x.r.length - y.r.length)[0];
    if (b) Object.assign(b.q, { rota: b.r, alvo: null, pausa: .5, vaiT: -1, fazT: -1, vaiF: f[0] });
  }
}

// ---------- caixas e carga do carrinho
function lugarCaixa(i) { const c = J.cx[i], h = CAIXAS[i]; return !c || !h || c[0] ? null : c[3] < 0 ? { x: h.x, z: h.z, andar: h.andar } : { x: c[1], z: c[2], andar: c[3] }; }
// Altura e distância da caixa ao longo de cada animação (17 pontos iguais), medidas junto com as mãos
const DIST_CAIXA = 1.12, CURVAS = {
  Carregar_Caixa_Andando: [[.374, .306, .244, .24, .235, .269, .3, .302, .295, .271, .252, .258, .29, .345, .384, .393, .374], 1.05],
  Caixa_Pegar: [[0, 0, 0, 0, 0, 0, 0, 0, 0, .007, .049, .116, .191, .256, .296, .3, .3], [1.12, 1.12, 1.12, 1.12, 1.12, 1.12, 1.12, 1.12, 1.12, 1.118, 1.109, 1.093, 1.075, 1.06, 1.051, 1.05, 1.05]],
  Caixa_Soltar: [[.3, .3, .288, .241, .174, .101, .039, .004, 0, 0, 0, 0, 0, 0, 0, 0, 0], [1.05, 1.05, 1.053, 1.064, 1.08, 1.097, 1.111, 1.119, 1.12, 1.12, 1.12, 1.12, 1.12, 1.12, 1.12, 1.12, 1.12]],
  Escalar_Caixa: [[0, 0, 0, 0, .032, .18, .398, .628, .813, .893, .895, .895, .895, .895, .895, .895, .895], [0, 0, 0, 0, 0, 0, .028, .179, .416, .682, .924, 1.085, 1.12, 1.12, 1.12, 1.12, 1.12]],
};
const naCurva = (l, k) => { if (typeof l === 'number') return l; const q = Math.max(0, Math.min(16, k * 16)), i = Math.min(15, Math.floor(q)); return l[i] + (l[i + 1] - l[i]) * (q - i); };
function caixaNaMao(o) { const c = CURVAS[o.atual], a = c && o.acoes?.[o.atual]; if (!a) return [.3, 1.05]; const k = a.time / a.getClip().duration; return [naCurva(c[0], k), naCurva(c[1], k)]; }
// lado da caixa em que dá para ficar de frente, o mais perto de quem chama
function ladoDaCaixa(i) {
  const o = lugarCaixa(i), g = J.cx[i][3] < 0 ? CAIXAS[i].r || 0 : 0, p = jogador.pos;
  return [0, 1, 2, 3].map((k) => { const a = g + k * Math.PI / 2, q = { x: o.x + Math.sin(a) * DIST_CAIXA, z: o.z + Math.cos(a) * DIST_CAIXA }, x = q.x, z = q.z; N.colidir(q, RAIO, o.andar); return { x, z, rumo: a + Math.PI, livre: Math.hypot(q.x - x, q.z - z) < .24 && !!N.espacoEm(x, z, o.andar, .1), d: Math.hypot(p.x - x, p.z - z) }; }).filter((q) => q.livre).sort((a, b) => a.d - b.d)[0] ?? null;
}
function levantarCaixa(i) {
  const l = ladoDaCaixa(i); if (!l) return avisar('Não dá para alcançar a caixa daqui', 1800);
  executar('Caixa_Pegar', 1.45, { ritmo: 1.1, lugar: l, meio: () => pedir('caixa', String(i)), meioEm: .32 });
}
function soltarCaixa() { // vira para o lado livre mais perto do rumo atual e abaixa
  const p = jogador.pos; if (N.naCabine(p.x, p.z)) return avisar('Leve a caixa para fora do elevador antes de largar', 2200);
  const l = [0, 1, 2, 3].map((k) => k * Math.PI / 2).sort((a, b) => Math.abs(difAng(jogador.rumo, a)) - Math.abs(difAng(jogador.rumo, b))).find((a) => { const q = { x: p.x + Math.sin(a) * DIST_CAIXA, z: p.z + Math.cos(a) * DIST_CAIXA }, x = q.x, z = q.z; N.colidir(q, .5, jogador.andar); return Math.hypot(q.x - x, q.z - z) < .06 && !N.naCabine(x, z); });
  if (l === undefined) return avisar('Sem espaço para largar a caixa aqui', 1800);
  executar('Caixa_Soltar', 1.42, { ritmo: 1.1, lugar: { x: p.x, z: p.z, rumo: l }, meio: () => pedir('largarcaixa'), meioEm: .52 });
}
function moverCaixas() {
  for (const c of CAIXAS) {
    const o = lugarCaixa(c.i); N.porSolta(c.i, o ? o.andar : -1, o?.x ?? 0, o?.z ?? 0); if (!c.m) continue; const id = J.cx[c.i][0];
    if (o) { c.m.position.set(o.x, N.yDo(o.andar), o.z); c.m.rotation.y = J.cx[c.i][3] < 0 ? c.r : 0; c.m.scale.setScalar(1); c.m.visible = nave.ve(o.x, o.z, o.andar); }
    else if (id === 'carro') { c.m.position.copy(carroCorpo.grupo.localToWorld(lugarV.set(0, .7, -.1))); c.m.rotation.y = carro.rumo; c.m.scale.setScalar(1); c.m.visible = carroCorpo.grupo.visible; }
    else { const d = id === eu() ? jogador : outros.get(id); c.m.visible = !!d && d.grupo.visible; c.m.scale.setScalar(1); if (d) { const [y, z] = caixaNaMao(d); c.m.position.set(d.pos.x + Math.sin(d.rumo) * z, d.pos.y + y + (d.alto || 0), d.pos.z + Math.cos(d.rumo) * z); c.m.rotation.y = d.rumo; } }
  }
  const m = $('carga'); if (!m.hidden && (travado() || preso() || fantasma() || carro.q || J.pg === eu() || !carroPerto(3.2))) m.hidden = true; else if (!m.hidden && m.dataset.v !== resumoCarga()) abrirCarga();
}
function empurrarCaixa(i, b) { const o = lugarCaixa(i), l = Math.hypot(o.x - b.x, o.z - b.z) || 1; for (const g of [0, 1.1, -1.1, 2]) { const a = Math.atan2(o.x - b.x, o.z - b.z) + g, q = { x: o.x + Math.sin(a) * 1.3, z: o.z + Math.cos(a) * 1.3 }; N.colidir(q, .56, o.andar); if (Math.hypot(q.x - o.x, q.z - o.z) > .8 || g === 2) return aplicar({ ...J, v: J.v + 1, cx: J.cx.map((c, k) => (k === i ? ['', arred(q.x), arred(q.z), o.andar] : c)) }); } }
const carroPerto = (d = 2.4) => jogador.andar === N.carro.andar && Math.hypot(carro.x - jogador.pos.x, carro.z - jogador.pos.z) < d;
const resumoCarga = () => `${R.noCarro(J).length} ${R.grande(J)} ${R.extintoresNoCarro(J).length} ${R.radioDe(J, 'carro')}`;
function porNoCarro(tipo) {
  if (tipo === 'caixa' ? !R.cabeGrande(J) : R.grande(J) || R.extintoresNoCarro(J).length >= R.EXTINTORES_CARRO) return avisar('Não cabe: tire algo do carrinho antes', 2200);
  executar(tipo === 'caixa' ? 'Caixa_Parado' : 'Entregar', tipo === 'caixa' ? .5 : 1.35, { ritmo: tipo === 'caixa' ? 1 : 1.4, olhar: carro, fim: () => pedir('carro', tipo) });
}
function abrirCarga() {
  const m = $('carga'), n = R.noCarro(J).length, G = R.grande(J), x = R.extintoresNoCarro(J).length, r = R.radioDe(J, 'carro'), topo = el('header'), g = el('div'); m.hidden = false; m.dataset.v = resumoCarga();
  const bt = (t, faz, c = '') => { const b = el('button', c, t); b.addEventListener('click', () => { m.hidden = true; faz(); }); g.append(b); }, tira = (a) => () => { if (!R.maosLivres(J, eu())) return avisar('Suas mãos estão ocupadas', 1800); executar('Receber', 1.35, { ritmo: 1.4, olhar: carro, meio: () => (a === 'pista' ? pedir('tirar') : pedir('carro', a)) }); };
  topo.append(el('b', '', 'Carga do carrinho')); const f = el('button', 'claro', 'Fechar'); f.addEventListener('click', () => { m.hidden = true; }); topo.append(f);
  bt('Empurrar', () => { if (R.maosLivres(J, eu())) pegarCarro(); else avisar('Suas mãos estão ocupadas', 1800); });
  if (R.cabeGrande(J)) bt('Subir de carona', () => pedir('carro', 'subir'));
  if (n) bt(`Tirar pista (${n})`, tira('pista')); if (x) bt(`Tirar extintor (${x})`, tira('tirarext')); if (r >= 0) bt('Mexer no rádio', () => abrirRadio(r));
  if (G === 'caixa') bt('Tirar caixa', tira('tirarcaixa')); if (G === 'saco') bt('Tirar saco', () => executar('Puxar_do_Chao', 1.6, { olhar: carro, fim: () => pedir('carro', 'tirarcorpo') }));
  if (G === 'carona') g.append(el('i', '', `${quem(J.pg).nome} está de carona`)); if (!g.children.length) g.append(el('i', '', 'Vazio'));
  g.append(el('i', '', 'Cabe um item grande (caixa, saco ou carona) ou um rádio e 2 extintores. Pistas têm lugar próprio.')); m.replaceChildren(topo, g);
}

// ---------- subir nas caixas e tombos
const caixaPerto = () => CAIXAS.find((c) => { const o = lugarCaixa(c.i); return o && o.andar === jogador.andar && N.abertos.has(o.andar) && Math.hypot(o.x - jogador.pos.x, o.z - jogador.pos.z) < 1.95; }) ?? null;
const temGente = (o) => [...outros.values()].some((q) => !ehAlma(q.id) && naCaixa(q.pos) && N.andarDe(q.pos.y) === o.andar && Math.hypot(q.pos.x - o.x, q.pos.z - o.z) < .7);
function subirCaixa(i) {
  const o = lugarCaixa(i), j = jogador; if (!o) return; if (temGente(o)) return avisar('Já tem alguém em cima', 1600);
  const l = ladoDaCaixa(i); if (!l) return avisar('Não dá para subir por aqui', 1600);
  j.gesto = ''; j.ocupado = true; abrirFala(false); j.caixa = { i, o, fase: 'sobe', t: 0, x0: j.pos.x, z0: j.pos.z, xb: l.x, zb: l.z, rumo: l.rumo };
}
function descerCaixa(rumo = null) { // desce para o lado pedido, ou para o primeiro que estiver livre
  const j = jogador, m = j.caixa; if (m?.fase !== 'cima') return;
  for (const g of rumo === null ? [j.rumo, j.rumo + 1.57, j.rumo - 1.57, j.rumo + 3.14] : [rumo]) {
    const q = { x: m.o.x + Math.sin(g) * 1.2, z: m.o.z + Math.cos(g) * 1.2 }, x = q.x, z = q.z; N.colidir(q, RAIO, j.andar);
    if (Math.hypot(q.x - x, q.z - z) < .45 && N.espacoEm(q.x, q.z, j.andar, .3)) { Object.assign(m, { fase: 'desce', t: 0, x1: q.x, z1: q.z, g }); tocar('Aterrissar', { umaVez: true, ritmo: 1.2 }); return; }
  }
}
function passoCaixa(dt) {
  const j = jogador, m = j.caixa, chao = N.yDo(j.andar), alma = fantasma(), k9 = 1 - Math.exp(-dt * 10); m.t += dt; j.ocupado = true;
  if (alma) { j.caixa = null; j.ocupado = false; j.pos.y = chao; return; }
  const o = lugarCaixa(m.i); if (!o || o.andar !== j.andar || Math.hypot(o.x - m.o.x, o.z - m.o.z) > .15) { if (m.fase === 'desce') m.o = { ...m.o }; else return tombar('Tiraram a caixa!'); }
  if (m.fase === 'sobe') {
    j.rumo += difAng(j.rumo, m.rumo) * k9;
    if (m.t < .25) { const k = m.t / .25; j.pos.x = m.x0 + (m.xb - m.x0) * k; j.pos.z = m.z0 + (m.zb - m.z0) * k; return; }
    if (!m.foi) { m.foi = true; m.t0 = m.t; tocar('Escalar_Caixa', { umaVez: true, ritmo: 1.1 }); }
    const k = Math.min(1, (m.t - m.t0) * 1.1 / (j.acoes.Escalar_Caixa?.getClip().duration ?? 1.69)), z = naCurva(CURVAS.Escalar_Caixa[1], k) / DIST_CAIXA; // o corpo sobe só por aqui; a animação não sobe sozinha
    j.pos.x = m.xb + (m.o.x - m.xb) * z; j.pos.z = m.zb + (m.o.z - m.zb) * z; j.pos.y = chao + naCurva(CURVAS.Escalar_Caixa[0], k);
    if (k >= 1) { m.fase = 'cima'; m.t = 0; j.pos.y = chao + TOPO_CAIXA; tocar('Parado', { transicao: .25 }); enviado = ''; }
  } else if (m.fase === 'cima') {
    const q = !travado() && !falando && !menu ? vontade() : null; j.pos.y = chao + TOPO_CAIXA; if (!q) { if (!falando) tocar(R.maosLivres(J, eu()) || pistaNaBoca() ? (lanterna ? 'Lanterna_Parado' : 'Parado') : 'Segurar_e_Olhar', { transicao: .25 }); else tocar('Gesticular_Digitando'); m.anda = 0; return; }
    j.rumo += difAng(j.rumo, q.a) * k9; m.anda = (m.anda || 0) + dt; if (m.anda > .22) descerCaixa(q.a); // andar é descer para aquele lado
  } else {
    const k = Math.min(1, m.t / .42); j.pos.x = m.o.x + (m.x1 - m.o.x) * k; j.pos.z = m.o.z + (m.z1 - m.o.z) * k; j.pos.y = chao + TOPO_CAIXA * (1 - k * k); j.rumo += difAng(j.rumo, m.g) * k9;
    if (k >= 1) { j.pos.y = chao; j.caixa = null; j.ocupado = false; pancada(.5); tocar('Parado', { transicao: .3 }); }
  }
}
const pancada = (v) => Som.efeito('Passos', v, 0, .55);
function tombar(motivo) { // cai, fica no chão um instante e levanta. Nesse tempo não dá para fazer nada
  const j = jogador; if (menu || travado() || j.tombo) return; if (tarefaAberta) fecharTarefa(); if (carro.q === eu()) soltarCarro(); if (R.levando(J, eu())) pedir('soltar');
  j.caixa = j.faz = null; j.gesto = ''; j.ocupado = true; abrirFala(false); j.tombo = { t: 0, y: j.pos.y }; tocar('Cair_no_Chao', { umaVez: true, transicao: .12 }); avisar(motivo, 1800); navigator.vibrate?.(90);
}
function passoTombo(dt) {
  const j = jogador, m = j.tombo, chao = N.yDo(j.andar), t0 = m.t; m.t += dt; j.ocupado = true; if (fantasma()) { j.tombo = null; j.ocupado = false; j.pos.y = chao; return; }
  const k = Math.min(1, m.t / .35); j.pos.y = m.y + (chao - m.y) * k * k; N.colidir(j.pos, RAIO, j.andar); if (t0 < .35 && m.t >= .35) pancada(1);
  if (t0 < 1.5 && m.t >= 1.5) tocar('Levantar', { umaVez: true, transicao: .15 }); if (m.t > 2.9) { j.tombo = null; j.ocupado = false; tocar('Parado', { transicao: .25 }); }
}

// ---------- rádios: cada um toca por conta própria e pode ir para qualquer lugar
const relogioRadio = Array.from({ length: R.RADIOS }, () => ({ v: -1, t: 0 }));
for (const r of nave.radios) cena.add(r.g);
function lugarRadio(i) { // onde ele está agora: na origem, no chão, no carrinho ou com alguém
  const r = J.rs[i], c = nave.radios[i]; if (!r || !c) return null; const [, , , id, x, z, a, rumo] = r;
  if (id === 'carro') return { x: carro.x, z: carro.z, y: carro.y, andar: N.carro.andar, carro: true };
  if (id) { const o = id === eu() ? jogador : outros.get(id); return o ? { x: o.pos.x, z: o.pos.z, y: o.pos.y, andar: N.andarDe(o.pos.y), quem: o } : { x: c.x, z: c.z, y: N.yDo(c.andar), andar: c.andar, some: true }; }
  return a < 0 ? { x: c.x, z: c.z, y: N.yDo(c.andar), alto: c.y, rumo: c.ry, andar: c.andar } : { x, z, y: N.yDo(a), alto: 0, rumo, andar: a };
}
const radioPerto = () => { let m = -1, d = 1.8; nave.radios.forEach((_, i) => { const o = lugarRadio(i); if (!o || o.quem || o.some || o.carro || o.andar !== jogador.andar || !N.abertos.has(o.andar)) return; const q = Math.hypot(o.x - jogador.pos.x, o.z - jogador.pos.z) - (o.carro ? .6 : 0); if (q < d) { d = q; m = i; } }); return m; };
const radioCabe = () => R.radioDe(J, 'carro') < 0 && !R.grande(J) && jogador.andar === N.carro.andar && Math.hypot(carro.x - jogador.pos.x, carro.z - jogador.pos.z) < 2.4;
const porRadioNoCarro = () => executar('Entregar', 1.35, { ritmo: 1.4, olhar: carro, fim: () => pedir('radiocarro') }), largarMeuRadio = () => executar('Pegar_do_Chao', 1, { ritmo: 2.6, meio: () => pedir('largarradio') });
function abrirRadio(i) {
  const m = $('radio'), r = J.rs[i], meu = R.radioDe(J, eu()) === i, o = lugarRadio(i); m.hidden = false; m.dataset.i = i; m.dataset.v = `${r[0]} ${r[3]}`; const topo = el('header'), g = el('div'), bt = (t, faz, c = '') => { const b = el('button', c, t); b.addEventListener('click', faz); g.append(b); return b; };
  topo.append(el('b', '', r[1] ? `Tocando: ${MUSICAS[r[2]]?.nome ?? ''}` : 'Rádio desligado')); const f = el('button', 'claro', 'Fechar'); f.addEventListener('click', () => { m.hidden = true; }); topo.append(f);
  bt(r[1] ? 'Desligar' : 'Ligar', () => pedir('radio', `${i}:${r[1] ? 'desliga' : 'liga'}`)); if (r[1]) bt('Próxima música', () => pedir('radio', `${i}:proxima`));
  if (meu) { bt('Largar aqui', () => { m.hidden = true; largarMeuRadio(); }, 'claro'); if (radioCabe()) bt('Pôr no carrinho', () => { m.hidden = true; porRadioNoCarro(); }, 'claro'); }
  else bt(o?.carro ? 'Tirar do carrinho' : 'Pegar rádio', () => { m.hidden = true; if (!R.maosLivres(J, eu())) return avisar('Suas mãos estão ocupadas', 1800); executar('Receber', 1.2, { ritmo: 1.6, olhar: { x: o.x, z: o.z }, meio: () => pedir('radio', `${i}:pegar`) }); }, 'claro');
  m.replaceChildren(topo, g);
}
const lugarV = new THREE.Vector3();
function moverRadios() {
  const t = performance.now() / 1000;
  nave.radios.forEach((c, i) => {
    const r = J.rs[i], o = lugarRadio(i); if (!r || !o) return; const g = c.g, d = o.quem; c.visor.color.set(r[1] ? 0x3fe0dc : 0x26333a); g.scale.setScalar(r[1] ? 1 + Math.max(0, Math.sin(t * 7 + i)) * .035 : 1);
    if (d) { // nas mãos; na escada, nas costas
      const costas = /^Escada/.test(d.atual), k = costas ? -.62 : .68; g.position.set(d.pos.x + Math.sin(d.rumo) * k, d.pos.y + (costas ? .95 : .5) + (d.alto || 0), d.pos.z + Math.cos(d.rumo) * k); g.rotation.y = d.rumo + (costas ? Math.PI : 0); g.visible = d.grupo.visible && !/^(Duto|Engat)/.test(d.atual);
    } else if (o.carro) { g.rotation.y = carro.rumo + Math.PI / 2; g.position.copy(carroCorpo.grupo.localToWorld(lugarV.set(0, .62, -.1))); g.visible = carroCorpo.grupo.visible; }
    else { g.position.set(o.x, o.y + o.alto, o.z); g.rotation.y = o.rumo; g.visible = !o.some && nave.ve(o.x, o.z, o.andar); }
    let [v, l] = d === jogador ? [.8, 0] : chegada_({ x: o.x, y: o.y, z: o.z }, 12); if (menu || R.naMesa(J)) v = 0;
    Som.musica(i, r[1] ? r[2] % MUSICAS.length : -1, v * 1.7, l);
  });
  const m = $('radio'); if (m.hidden) return; const i = Number(m.dataset.i), o = lugarRadio(i), meu = R.radioDe(J, eu()) === i;
  if (travado() || preso() || fantasma() || !o || (o.quem && !meu) || o.andar !== jogador.andar || Math.hypot(o.x - jogador.pos.x, o.z - jogador.pos.z) > 3.2) m.hidden = true; else if (m.dataset.v !== `${J.rs[i][0]} ${J.rs[i][3]}`) abrirRadio(i);
}

// ---------- menu do administrador (quem comanda a sala, antes da partida): testes de emergência e músicas
let testeEm = '';
function abrirAdmin(tela_ = '') {
  const m = $('admin'), bt = (t, faz, c = '') => { const b = el('button', c, t); b.addEventListener('click', faz); return b; }; m.hidden = false; m.scrollTop = 0; $('opcoes').hidden = true;
  const topo = el('header'), g = el('div'); topo.append(el('b', '', { '': 'Administrador', grav: 'Gravidade zero em qual sala?', fogo: 'Fogo em qual sala?', musica: 'Músicas do rádio' }[tela_]), bt(tela_ ? 'Voltar' : 'Fechar', () => { if (tela_) abrirAdmin(); else m.hidden = true; }, 'claro'));
  const testar = (tipo, sala = '') => {
    if (!souDono || J.f !== 'espera') return; testeEm = sala || ({ oxi: 'oxi', luz: 'ele' })[tipo];
    if (tipo === 'fogo') { const p = pontoFogo(sala); aplicar(R.incendiar({ ...J, fo: J.fo.filter((f) => f[0] !== sala).slice(-R.FOGOS + 1) }, sala, arred(p.x), arred(p.z))); } else aplicar({ ...J, v: J.v + 1, xn: J.xn + 1, x: [J.xn + 1, tipo, sala, 0] });
    m.hidden = true; avisar(`Teste: ${{ luz: 'luzes apagadas', oxi: 'oxigênio', grav: 'gravidade zero', fogo: 'incêndio' }[tipo]}${sala ? `, ${nomeSala_(sala).toLowerCase()}` : ''}`, 2600);
  };
  if (!tela_) {
    g.append(el('i', '', 'Testar emergência'), bt('Apagar as luzes', () => testar('luz')), bt('Cortar o oxigênio', () => testar('oxi')), bt('Gravidade zero', () => abrirAdmin('grav')), bt('Incêndio', () => abrirAdmin('fogo')));
    if (J.x || J.fo.length || J.l.length) { g.append(bt('Parar os testes', () => { aplicar({ ...J, v: J.v + 1, x: null, fo: [], l: [] }); m.hidden = true; }, 'verde')); if (testeEm) g.append(bt(`Ir para ${nomeSala_(testeEm).toLowerCase()}`, () => { const e = N.porId[testeEm], p = { x: e.x0 + 1.6, z: (e.z0 + e.z1) / 2 }; N.colidir(p, RAIO, e.andar); if (carro.q === eu()) soltarCarro(); jogador.pos.set(p.x, N.yDo(e.andar), p.z); jogador.andar = e.andar; jogador.sobe = jogador.duto = jogador.armario = jogador.caixa = jogador.tombo = jogador.faz = null; jogador.ocupado = false; jogador.rumo = Math.atan2((e.x0 + e.x1) / 2 - p.x, 0); cam.giro = jogador.rumo + Math.PI; cam.foco.set(p.x, jogador.pos.y + 1.45, p.z); m.hidden = true; }, 'claro')); }
    g.append(el('i', '', 'Rádios'), bt(J.rs.some((r) => r[1]) ? 'Desligar todos' : 'Ligar todos', () => { const v = J.rs.some((r) => r[1]) ? 'desliga' : 'liga'; J.rs.forEach((_, i) => pedir('radio', `${i}:${v}`)); abrirAdmin(); }, 'claro'), bt('Escolher músicas', () => abrirAdmin('musica'), 'claro'));
  } else if (tela_ === 'musica') {
    MUSICAS.forEach((q, i) => { const on = (J.o.mus >> i) & 1, b = bt(`${on ? '✓ ' : ''}${q.nome}`, () => { const mus = J.o.mus ^ (1 << i); if (!(mus & ((1 << MUSICAS.length) - 1))) return avisar('Deixe pelo menos uma música', 1800); guardar('nave-musicas-6', String(mus)); aplicar({ ...J, v: J.v + 1, o: { ...J.o, mus } }); J.rs.forEach((r, k) => { if (r[1] && !((mus >> r[2]) & 1)) pedir('radio', `${k}:proxima`); }); abrirAdmin('musica'); }, on ? 'verde' : 'claro'); b.setAttribute('aria-pressed', String(!!on)); g.append(b, bt(J.rs.every((r) => r[1] && r[2] === i) ? 'Tocando' : 'Tocar em todos', () => { aplicar({ ...J, v: J.v + 1, rs: J.rs.map((r) => [r[0] + 1, 1, i, ...r.slice(3)]) }); abrirAdmin('musica'); }, 'claro')); });
  } else {
    if (local.sala && !local.fechada) g.append(bt(`Aqui: ${local.nome.toLowerCase()}`, () => testar(tela_, local.id)), el('i'));
    for (const a of N.ORDEM) g.append(el('i', '', N.NOME_ANDAR[a]), ...N.ESPACOS.filter((e) => e.sala && !e.fechada && !e.fora && e.andar === a).map((e) => bt(e.nome, () => testar(tela_, e.id), 'claro')));
  }
  m.replaceChildren(topo, g);
}
$('btAdmin').addEventListener('click', () => { if ($('admin').hidden) abrirAdmin(); else $('admin').hidden = true; });

// ---------- pistas na cena
const pistas = new Map(), nadaV = new THREE.Vector3();
// onde está a pista de quem a guarda na boca: false = nas mãos ou a caminho, true = dentro
const maoE = new THREE.Vector3(), maoD = new THREE.Vector3(), bocaV = new THREE.Vector3(), ANDANDO = /^(Parado|Andar|Correr|Lanterna|Flutuar|Gravidade|Escada|Engat|Duto|Gesticular|Conversar)/;
function pistaDoMitico(o, m, n) {
  const b = o.boca?.n === n ? o.boca : (o.boca = { n, dentro: false }), t = o.acoes[o.atual]?.time ?? 0; let k = 0; // k = quanto já entrou
  if (o.atual === 'Boca_Guardar') { k = Math.min(1, Math.max(0, (t - .5) / .32)); b.dentro = k >= 1; }
  else if (o.atual === 'Boca_Tirar') { k = 1 - Math.min(1, Math.max(0, (t - .36) / .28)); b.dentro = k >= 1; }
  else if (ANDANDO.test(o.atual)) b.dentro = true;
  if (b.dentro) return false;
  const [e, d, q] = o.ossosPista?.corpo === o.corpo ? o.ossosPista.l : (o.ossosPista = { corpo: o.corpo, l: ['mixamorigLeftHand', 'mixamorigRightHand', 'Boca'].map((x) => o.corpo.getObjectByName(x)) }).l; if (!e || !d || !q) return false;
  e.getWorldPosition(maoE); d.getWorldPosition(maoD); m.position.addVectors(maoE, maoD).multiplyScalar(.5); const fx = Math.sin(o.rumo), fz = Math.cos(o.rumo); m.position.x += fx * .1; m.position.z += fz * .1;
  if (k) { q.getWorldPosition(bocaV); bocaV.x += fx * .2; bocaV.z += fz * .2; m.position.lerp(bocaV, k); m.scale.setScalar(1 - .6 * k); }
  return true;
}
function moverPistas() {
  const tem = new Set(J.g.map((p) => p[0])); let k = 0;
  for (const [n, m] of pistas) if (!tem.has(n)) { cena.remove(m); pistas.delete(n); }
  for (const [n, tipo, x, z, a, dono] of J.g) {
    let m = pistas.get(n); if (!m) { m = objetoPista(tipo); cena.add(m); pistas.set(n, m); }
    m.userData.aro.visible = !dono; m.scale.setScalar(dono === 'carro' ? .7 : 1);
    if (dono === 'carro') { const s = carroCorpo.corpo?.getObjectByName(`Pista_${++k}`); if (s) { s.getWorldPosition(m.position); } m.rotation.y = carro.rumo; m.visible = !!s && carroCorpo.grupo.visible; continue; }
    if (dono) {
      const o = dono === eu() ? jogador : /^r[0-2]$/.test(dono) ? robos[dono[1]] : outros.get(dono); m.visible = !!o && o.grupo.visible && o.pos.y < N.TOPO / 2 && !/^(Duto|Escada|Engat)/.test(o.atual);
      if (o && temBoca(o)) { m.visible = pistaDoMitico(o, m, n) && m.visible; m.rotation.y = o.rumo; } else if (o) { m.position.set(o.pos.x + Math.sin(o.rumo) * .58, o.pos.y + .66, o.pos.z + Math.cos(o.rumo) * .58); m.rotation.y = o.rumo; }
      continue;
    }
    m.position.set(x, N.yDo(a) + (noAlto(x, z, a)?.h ?? 0), z); m.visible = fantasma() ? nave.ve(x, z, a) : enxerga({ x, z, y: N.yDo(a) }); m.userData.aro.material.opacity = .55 + .4 * Math.sin(performance.now() / 260);
  }
}

// dutos: na partida, só o impostor e o Mecânico; fora dela, qualquer um
const podeDuto = () => J.f === 'espera' || (J.f === 'jogo' && !preso() && R.podeDuto(J, eu()));
function entrarDuto(g) { jogador.gesto = ''; jogador.ocupado = true; abrirFala(false); jogador.duto = { g, sai: false, t: 0, x0: jogador.pos.x, z0: jogador.pos.z }; }
function sairDuto(g) { jogador.gesto = ''; jogador.ocupado = true; abrirFala(false); jogador.duto = { g, sai: true, t: 0 }; }
function passoDuto(dt) {
  const j = jogador, { g, sai } = j.duto, chao = N.yDo(N.porId[g.e].andar), em = (k) => { j.pos.set(g.x + g.nx * k, chao, g.z + g.nz * k); }; // k = distância da parede
  const t = j.duto.t += dt, vez = (fase, anim, op) => { if (j.duto.fase !== fase) { j.duto.fase = fase; tocar(anim, op); } };
  j.ocupado = true;
  if (!sai) {
    j.rumo += difAng(j.rumo, g.rumo) * (1 - Math.exp(-dt * 12));
    if (t < .45) { const k = t / .45; j.pos.set(j.duto.x0 + (g.x + g.nx * .7 - j.duto.x0) * k, chao, j.duto.z0 + (g.z + g.nz * .7 - j.duto.z0) * k); vez(0, 'Andar', { ritmo: ANDAR.ritmo }); }
    else if (t < 1.9) { em(.7); vez(1, 'Duto_Abrir', { umaVez: true, ritmo: 1.75 }); }
    else if (t < 3.2) { em(.7); vez(2, 'Duto_Entrar', { umaVez: true, ritmo: 1.5, transicao: 0 }); }
    else if (t < 3.9) { em(-.3 - (t - 3.2) * 1.9); vez(3, 'Engatinhar', { ritmo: 1.6, transicao: 0 }); }
    else { // já dentro da parede: continua no túnel
      const [x, z] = g.p, r = Math.atan2(-g.o[0], -g.o[1]);
      j.pos.set(x, N.TOPO, z); j.andar = N.NO_DUTO; j.rumo = r; cam.giro = r + Math.PI; cam.foco.set(x, N.TOPO + 1, z); j.duto = null; j.ocupado = false;
    }
    return;
  }
  if (j.andar === N.NO_DUTO) { j.andar = N.porId[g.e].andar; j.rumo = g.rumo + Math.PI; em(-1.6); cam.giro = g.rumo; cam.foco.set(j.pos.x, j.pos.y + 1.45, j.pos.z); }
  if (t < .8) { em(-1.6 + t / .8 * 1.2); vez(0, 'Engatinhar', { ritmo: 1.6 }); }
  else if (t < 2.1) { em(-.4); vez(1, 'Duto_Sair', { umaVez: true, ritmo: 1.5, transicao: 0 }); }
  else { em(.75); tocar('Parado', { transicao: 0 }); j.duto = null; j.ocupado = false; }
}
const acoesEscada = (e) => R.caixaDe(J, eu()) >= 0 ? [{ texto: 'Caixa não sobe escada', faz: () => avisar('Com a caixa, só pelo elevador', 2200) }] : [[N.acima(jogador.andar), 'Subir'], [N.abaixo(jogador.andar), 'Descer']].filter(([a]) => a !== null).map(([a, texto]) => ({ texto, faz: () => usarEscada(e, a) }));
const sobeDe = (i, de, para, x, z) => ({ i, de, para, desce: N.ORDEM.indexOf(para) > N.ORDEM.indexOf(de), t: 0, x0: x, z0: z });
function usarEscada(e, para) {
  jogador.gesto = ''; jogador.ocupado = true; abrirFala(false);
  jogador.sobe = sobeDe(N.ESCADAS.indexOf(e), jogador.andar, para, jogador.pos.x, jogador.pos.z);
}
// escada em três tempos: chegar ao degrau, subir ou descer, sair andando. Serve para jogador e boneco.
const T_ESCADA = 3.8;
function andarNaEscada(b, dt, rumoDe, anim) {
  const s = b.sobe, e = N.ESCADAS[s.i], de = N.yDo(s.de), ate = N.yDo(s.para); s.t += dt;
  if (s.t < .55) { const k = s.t / .55; b.x = s.x0 + (e.xs - s.x0) * k; b.z = s.z0 + (e.z - s.z0) * k; b.y = de; rumoDe(e.rumo, dt); anim('Andar', ANDAR.ritmo); return false; }
  const k = Math.min(1, (s.t - .55) / T_ESCADA);
  if (k < 1) { b.x = e.xs; b.z = e.z; b.y = de + (ate - de) * k; rumoDe(e.rumo, dt); anim(s.desce ? 'Escada_Descer' : 'Escada_Subir', 2.6); return false; }
  const q = Math.min(1, (s.t - .55 - T_ESCADA) / .8);
  b.y = ate; b.x = e.xs + (e.xf - e.xs) * q; b.z = e.z; rumoDe(e.rumo + Math.PI, dt); anim('Andar', ANDAR.ritmo);
  if (q < 1) return false;
  b.andar = s.para; b.sobe = null; return true;
}
// ---------- elevador
function pedirElevador(para) {
  const e = N.elevador; $('andares').hidden = true;
  if (J.x?.[1] === 'luz') return avisar('Sem energia: o elevador parou. Use a escada', 2600);
  if (!e.parado) return avisar('O elevador já está em movimento', 1800);
  if (para === e.para || !N.abertos.has(para)) return;
  N.viajar(e.n + 1, e.para, para); enviado = '';
}
const nomeCurto = (a) => [['De cima', 'De baixo', 'Topo', 'Porão'], ['Do meio', 'De baixo', 'De cima'], ['Superfície', 'Túneis']][N.MAPA.id][a];
function abrirAndares() { const v = $('andares').hidden; $('andares').hidden = !v; if (v) $('andares').replaceChildren(...N.ORDEM.filter((a) => N.abertos.has(a)).map((a) => { const b = el('button', '', nomeCurto(a)); b.disabled = a === N.elevador.para; b.addEventListener('click', () => pedirElevador(a)); return b; })); }
function moverElevador(dt) {
  const e = N.elevador, y0 = e.y, andava = !e.parado; N.passoElevador(dt);
  if (andava) { // leva quem está dentro
    const leva = (p) => { if (N.naCabine(p.x, p.z) && Math.abs(p.y - y0) < .4) { p.y = e.y; return true; } return false; };
    if (!jogador.sobe && !jogador.duto && leva(jogador.pos)) jogador.andar = N.andarDe(jogador.pos.y);
    for (const b of bonecos) if (!b.sobe && leva(b)) b.andar = N.andarDe(b.y);
    for (const r of robos) if (souDono && leva(r.pos)) r.andar = N.andarDe(r.pos.y);
    if (!carro.q) leva(carro);
    if (e.parado) { const [v, l] = chegada_({ x: N.CABINE.x, y: e.y, z: N.CABINE.z - 1 }, 14); Som.campainha(v * .7, l); }
  }
  if (!$('andares').hidden && (!e.parado || !N.naCabine(jogador.pos.x, jogador.pos.z))) $('andares').hidden = true;
}
function agir(n = 0) { if (!menu && (!jogador.ocupado || jogador.armario || (jogador.caixa && !jogador.faz)) && !travado()) acoesPerto()[n]?.faz(); }
function usarPainel(p) {
  jogador.ocupado = true; jogador.gesto = '';
  jogador.ir = { ...p, t: 0 };
  tocar('Digitar_Painel', { ritmo: 1.4 });
  setTimeout(() => { p.porta.n++; avisar(N.aberta(p.porta) ? 'Porta aberta' : 'Porta fechada', 1500); }, 1150);
  setTimeout(() => { jogador.ocupado = false; jogador.ir = null; if (jogador.atual === 'Digitar_Painel') tocar('Parado', { transicao: .3 }); }, 1450);
}
$('btAcao').addEventListener('click', () => agir(0)); $('btAcao2').addEventListener('click', () => agir(1));

function trocarCamera() {
  cam.modo = cam.modo === 'atras' ? 'cima' : 'atras';
  jogador.grupo.visible = true;
  avisar(cam.modo === 'cima' ? 'Câmera de cima: arraste para girar' : 'Câmera atrás: arraste para girar', 1800);
}
$('btCamera').addEventListener('click', trocarCamera);

$('btMov').addEventListener('click', () => { const m = $('movs'); m.hidden = !m.hidden; $('btMov').setAttribute('aria-expanded', String(!m.hidden)); });
const PROIBIDOS = new Set(['Facada', 'Cair_no_Chao', 'Levantar', 'Morrer', 'Gravidade_Zero']);
const UMA = new Set([OCIOSO, GESTO, 'Boca_Guardar', 'Boca_Tirar', 'Duto_Abrir', 'Duto_Entrar', 'Duto_Sair', 'Entregar', 'Receber', 'Pegar_do_Chao', 'Facada', 'Cair_no_Chao', 'Levantar', 'Morrer', 'Escalar_Caixa', 'Aterrissar', 'Pegar_no_Alto', 'Caixa_Pegar', 'Caixa_Soltar']);
for (const [id, nome] of GESTOS) {
  const b = document.createElement('button'); b.textContent = nome; if (PROIBIDOS.has(id)) b.className = 'forajogo';
  b.addEventListener('click', () => { if (!jogador.ocupado && !travado() && !fantasma() && jogador.andar !== N.NO_DUTO) { tocar(id, { umaVez: UMA.has(id) }); jogador.gesto = id; } $('movs').hidden = true; $('btMov').setAttribute('aria-expanded', 'false'); });
  $('movs').append(b);
}

// ---------- tela de escolha
const marcar = (pai, id) => { for (const b of $(pai).children) b.setAttribute('aria-pressed', String(b.dataset.id === id)); };
for (const [id, nome] of ANIMAIS) {
  const b = document.createElement('button'); b.dataset.id = id; b.textContent = nome;
  b.addEventListener('click', () => { escolhido = id; Som.iniciar(); setTimeout(() => Som.falar('menu', id, .6), 60); guardar('nave-animal', id); marcar('animais', id); vestir(); });
  $('animais').append(b);
}
for (const [id, hex] of Object.entries(CORES)) {
  const b = document.createElement('button'); b.dataset.id = id; b.setAttribute('aria-label', `Traje ${id}`);
  b.style.background = `#${hex.toString(16).padStart(6, '0')}`;
  b.addEventListener('click', () => { if (b.disabled) return; guardar('nave-cor', id); pintar(id); });
  $('cores').append(b);
}
marcar('animais', escolhido); marcar('cores', cor);
function pintar(id) { cor = id; marcar('cores', id); if (jogador.corpo) trocarCor(jogador.corpo, CORES[id]); }

// nome e sala
const limpo = (t, n) => String(t ?? '').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n);
const nomeSala = (t) => String(t ?? '').normalize('NFD').replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 10) || 'NAVE';
$('nome').value = limpo(ler('nave-nome', ''), 12); $('sala').value = nomeSala(ler('nave-sala', 'NAVE'));
for (const c of [$('nome'), $('sala')]) {
  // o teclado do celular cobre a parte de baixo: enquanto digita, o painel vai para cima
  c.addEventListener('focus', () => { if (matchMedia('(pointer:coarse)').matches) $('escolha').classList.add('digitando'); });
  c.addEventListener('blur', () => $('escolha').classList.remove('digitando'));
  c.addEventListener('keydown', (e) => { if (e.key === 'Enter') c.blur(); });
}
function abrirMenu(v) { abrirFala(false); abrirMapa(false); menu = v; ajustar(); avisoMenu(''); $('escolha').hidden = !v || !!conta; $('hud').hidden = v; conta?.menu(v); jogador.grupo.visible = true; soltarVara(); dedos.clear(); teclas.clear(); }
$('entrar').addEventListener('click', () => { if ($('entrar').dataset.erro) return vestir(); entrarNaNave(); });
export function entrarNaNave() {
  Som.iniciar();
  meuNome = limpo($('nome').value, 12) || ANIMAIS.find(([id]) => id === escolhido)[1];
  const sala = nomeSala($('sala').value); $('sala').value = sala;
  guardar('nave-nome', limpo($('nome').value, 12)); guardar('nave-sala', sala);
  if (sala !== salaAtual) {
    // sala nova começa com a porta fechada, em um lugar em volta da mesa
    salaAtual = sala; chegada = Date.now(); esquecerPartida(); N.PORTAS.forEach((p) => { p.n = 0; }); Object.assign(carro, { v: 0, x: -5.2, z: 4.7, rumo: .6, q: '', y: 0 }); N.viajar(0, 0, 0, true);
    if (jaEntrou) sentar();
    jaEntrou = true;
  }
  if (TOQUE) { // tenta tela cheia já deitada; onde não puder, a página gira
    (async () => { try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* segue girando a página */ } })();
  }
  abrirMenu(false);
  cam.giro = jogador.rumo + Math.PI;
  tocar('Parado'); jogador.gesto = '';
  enviado = ''; rede.entrar(sala, meuEstado());
  avisar(!PC ? 'Lado esquerdo anda, lado direito gira a câmera' : 'WASD anda, Shift corre, arraste o mouse para girar a câmera', 4200);
}
export const sairDoTreino = () => { if (!online && !menu) sairDaPartida(); };
export const recadoNoJogo = (t) => avisar(t, 6000);
export function usarConta(c) { conta = c; }
export function escolher(id) { if ((escolhido === id && !$('entrar').dataset.erro) || !ANIMAIS.some(([a]) => a === id)) return; escolhido = id; guardar('nave-animal', id); marcar('animais', id); vestir(); }
export function pintarTraje(c) { if (c in CORES) { guardar('nave-cor', c); pintar(c); } }
export const pontoNaTela = xy;
export function abrirVitrine(lado) { // lado: onde o personagem fica na tela, de 0 (esquerda) a 1
  if (!vitrine) { vitrine = { giro: 0, puxa: false, t: 0, x: Math.abs(lado), lado }; rede.sair(); salaAtual = ''; jogador.gesto = ''; jogador.ocupado = false; jogador.faz = jogador.sobe = jogador.duto = jogador.armario = jogador.caixa = jogador.tombo = null; ajustar(); }
  vitrine.lado = lado;
}
export function fecharVitrine() { if (!vitrine) return; vitrine = null; jogador.gesto = ''; jogador.pos.set(0, 0, 3.4); jogador.andar = 0; jogador.rumo = 0; ajustar(); }
export function girarVitrine(dx, puxa) { if (vitrine) { vitrine.giro += dx; vitrine.puxa = puxa; } }
export const somLigado = () => comSom;
export const trocarSom = () => $('btSom').click();
export const traje = () => ({ animal: escolhido, cor });
$('btMenu').addEventListener('click', () => { if (!online && !jogador.ocupado && !R.emPartida(J)) { tocar('Parado'); jogador.gesto = ''; abrirMenu(true); } });

// ---------- jogar junto
let meuNome = '', salaAtual = '', chegada = Date.now(), jaEntrou = false, enviado = '', relogio = 0, falando = false, recado = { i: Math.floor(Date.now() / 100) % 1e9, x: '' };
const outros = new Map();
const num = (v, min, max, p = 0) => (Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : p);
const arred = (v) => Math.round(v * 100) / 100;
const NOMES_ANIM = new Set([OCIOSO, GESTO, 'Boca_Guardar', 'Boca_Tirar', 'Parado', 'Andar', 'Correr', 'Digitar_Painel', 'Flutuar', 'Andar_Segurando', 'Carrinho_Empurrar', 'Carrinho_Parado', 'Lanterna_Andando', 'Lanterna_Parado', 'Escalar_Caixa', 'Aterrissar', 'Pegar_no_Alto', 'Caixa_Parado', 'Caixa_Pegar', 'Caixa_Soltar', 'Carregar_Caixa_Andando', 'Puxar_do_Chao', 'Escada_Subir', 'Escada_Descer', 'Duto_Abrir', 'Duto_Entrar', 'Duto_Sair', ...GESTOS.map(([id]) => id)]);

function sentar() {
  const a = Math.floor(Math.random() * LIMITE) / LIMITE * Math.PI * 2;
  jogador.pos.set(Math.sin(a) * 3.6, 0, Math.cos(a) * 3.6); jogador.andar = 0; jogador.sobe = jogador.duto = null; jogador.rumo = a + Math.PI;
}
let online = null; // partida no servidor: { nome, proxima(), sair() }
const meuEstado = () => ({
  an: escolhido, c: cor, n: meuNome, t: chegada, w: jogador.armario ? (jogador.armario.fase === 'dentro' ? 1 : -1) * (jogador.armario.i + 1) : 0,
  p: [arred(jogador.pos.x), arred(jogador.pos.z), arred(Math.atan2(Math.sin(jogador.rumo), Math.cos(jogador.rumo))), arred(jogador.pos.y)],
  a: [jogador.atual || 'Parado', jogador.vezes || 0, arred(jogador.ritmo || 1)],
  d: digitandoAgora() ? 1 : 0, f: lanternaVale() ? 1 : 0, m: recado, o: N.PORTAS.map((p) => p.n), q: pedidos, h: batida, z: pisca, k: [carro.v, arred(carro.x), arred(carro.z), arred(carro.rumo), carro.q, arred(carro.y)], e: [N.elevador.n, N.elevador.de, N.elevador.para],
  j: souDono ? J : null, b: souDono && bonecos.length ? bonecos.map(resumoBoneco) : null, r: souDono ? robos.map((r) => [arred(r.pos.x), arred(r.pos.z), arred(Math.atan2(Math.sin(r.rumo), Math.cos(r.rumo))), arred(r.pos.y), r.anim, r.vezes, r.ritmo, r.tipo, r.alvo, r.etapa]) : null,
});
const redeLocal = new Rede({
  aoEstado: mostrarSala,
  aoMudar(lista) {
    const vistos = new Set();
    for (const { id, dados } of lista) { vistos.add(id); atualizarOutro(id, dados); }
    for (const id of receberPartida(lista)) vistos.add(id);
    for (const [id, o] of outros) if (!vistos.has(id)) tirarOutro(o);
    combinar(); mostrarSala(); atualizarQuadro();
  },
});
let rede = redeLocal;
const comSimbolo = (e, rk) => { const v = Number.isInteger(rk) && rk >= 0; e.classList.toggle('comrank', v); if (v) { const u = `url(modelos/rank${R.simbolo(rk)}p.webp)`; if (e.dataset.rk !== u) { e.dataset.rk = u; e.style.backgroundImage = u; } } return e; };
function tirarOutro(o) { cena.remove(o.grupo); largar(o.corpo); o.rotulo.remove(); outros.delete(o.id); }
function atualizarOutro(id, d) {
  let o = outros.get(id);
  const novo = !o;
  if (novo) {
    o = { id, grupo: new THREE.Group(), fila: [], pos: new THREE.Vector3(), rumo: 0, animal: '', cor: '', vezes: -1, recado: 0, acoes: {}, atual: '', rotulo: criarRotulo() };
    cena.add(o.grupo); outros.set(id, o);
  }
  o.armario = num(d.w, -40, 40) | 0; o.lanterna = d.f === 1; o.nome = limpo(d.n, 12) || 'Tripulante'; o.t = num(d.t, 0, 1e14); o.digitando = d.d === 1; o.oculto = d.oc === 1; if (d.off !== undefined) o.fora = d.off === 1;
  o.rk = Number.isInteger(d.rk) ? d.rk : null; o.rotulo.nome.textContent = o.nome; comSimbolo(o.rotulo.nome, o.rk); o.bot = !!d.bot; o.cru = d;
  if (o.batida !== d.h) { o.batida = d.h; o.visto = performance.now(); }
  if (Object.hasOwn(CORES, d.c) && d.c !== o.cor) { o.cor = d.c; if (o.corpo) trocarCor(o.corpo, CORES[o.cor]); }
  // posição: guarda com a hora de chegada e desenha um pouco atrasado, para andar liso
  const p = Array.isArray(d.p) ? d.p : [], agora = performance.now();
  const s = { h: agora, x: num(p[0], -26, 26), z: num(p[1], -27, 24), r: num(p[2], -4, 4), y: num(p[3], N.FUNDO, 30) }, u = o.fila.at(-1);
  if (!u || u.x !== s.x || u.z !== s.z || u.r !== s.r || u.y !== s.y) {
    if (u && agora - u.h > 220) o.fila.push({ ...u, h: agora - 90 });
    o.fila.push(s); if (o.fila.length > 30) o.fila.shift();
  }
  const a = Array.isArray(d.a) ? d.a : [];
  if (NOMES_ANIM.has(a[0])) { o.quer = [a[0], num(a[1], 0, 1e9), num(a[2], .2, 4, 1)]; animarOutro(o); }
  if (ANIMAIS.some(([x]) => x === d.an) && d.an !== o.animal) {
    const animal = o.animal = d.an;
    boneco(animal).then((b) => {
      if (outros.get(id) !== o || o.animal !== animal) return largar(b.corpo);
      largar(o.corpo); o.grupo.clear(); o.grupo.add(b.corpo); Object.assign(o, b, { vezes: -1 });
      trocarCor(b.corpo, CORES[o.cor] ?? CORES.branco); if (o.alma) assombrar(b.corpo, true); animarOutro(o);
    }).catch((e) => { console.warn('animal não carregou', e); if (o.animal === animal) o.animal = ''; });
  }
  const m = d.m && typeof d.m === 'object' ? d.m : {}, i = num(m.i, 0, 1e9);
  if (!novo && i > o.recado && ouve(o)) { balao(o.rotulo, limpo(m.x, 80)); anotar(id, limpo(m.x, 80)); }
  o.recado = i;
  const k = Array.isArray(d.k) ? d.k : [];
  if (Number.isSafeInteger(k[0]) && k[0] < 1e9 && typeof k[4] === 'string' && (k[0] > carro.v || (k[0] === carro.v && k[4] !== carro.q && k[4] < carro.q))) Object.assign(carro, { v: k[0], x: num(k[1], -26, 26), z: num(k[2], -26, 17), rumo: num(k[3], -99, 99), q: k[4], y: num(k[5], N.FUNDO, N.PASSO) });
  const v = Array.isArray(d.e) ? d.e : [], el_ = N.elevador;
  if (Number.isSafeInteger(v[0]) && v[0] < 1e9 && [0, 1, 2, 3].includes(v[1]) && [0, 1, 2, 3].includes(v[2]) && (v[0] > el_.n || (v[0] === el_.n && !el_.parado && el_.t < .6 && v[2] < el_.para))) N.viajar(v[0], v[1], v[2], novo);
  const z = Array.isArray(d.z) ? d.z : [], nz = num(z[0], 0, 1e9); if (!novo && nz > (o.pisca ?? 0) && Object.hasOwn(N.porId, z[1]) && ehAlma(id)) piscar(z[1]); o.pisca = nz;
  // cada porta vale pela contagem maior
  if (Array.isArray(d.o)) N.PORTAS.forEach((q, k) => { const v = d.o[k]; if (Number.isSafeInteger(v) && v > q.n && v < q.n + 1e4) q.n = v; });
}
function animarOutro(o) {
  if (!o.corpo || !o.quer || o.quer[1] === o.vezes) return;
  const [nome, vezes, ritmo] = o.quer; o.vezes = vezes;
  tocarEm(o, nome, { ritmo, umaVez: UMA.has(nome), ...(o.atual.startsWith('Duto_') || nome === 'Duto_Sair' ? { transicao: 0 } : nome === GESTO ? { transicao: LENDAS[lendaDe(o)]?.transicao } : {}) });
}
// cor única: quem chegou primeiro fica com ela
const pessoas = () => [...outros.values()].filter((o) => !o.bot);
const antesDeMim = (o) => o.t < chegada || (o.t === chegada && o.id < rede.eu);
function combinar() {
  if (online) return;
  if (pessoas().filter(antesDeMim).length >= LIMITE) {
    rede.sair(); salaAtual = ''; J = R.novo(); aoMudarFase(); abrirMenu(true); avisoMenu(`A sala já tem ${LIMITE} jogadores. Tente outro nome de sala.`); return;
  }
  const usadas = new Set(pessoas().map((o) => o.cor));
  if (pessoas().some((o) => o.cor === cor && antesDeMim(o))) {
    const era = cor, livreCor = Object.keys(CORES).find((c) => !usadas.has(c));
    if (livreCor) { pintar(livreCor); avisar(`${era === 'limao' ? 'limão' : era} já está em uso. Você ficou de ${livreCor === 'limao' ? 'limão' : livreCor}.`.replace(/^./, (x) => x.toUpperCase()), 3600); }
  }
  for (const b of $('cores').children) b.disabled = usadas.has(b.dataset.id) && b.dataset.id !== cor;
}
function avisoMenu(t) { $('recadoMenu').textContent = t; $('recadoMenu').hidden = !t; }
let mostrado = null;
function mostrarSala() {
  if (online) { mostrado = local; $('estado').textContent = (rede.estado === 'junto' ? online.nome : 'Voltando à partida…') + (!menu && local.sala ? `\n${local.nome}` : ''); return; }
  const e = rede.estado, n = pessoas().length + 1;
  const onde = !menu && local.sala ? `\n${local.nome}` : ''; mostrado = local;
  $('estado').textContent = (e === 'junto' ? `${salaAtual} (${n})` : e === 'ligando' ? 'Conectando…' : 'Jogando sozinho') + onde;
}

// quem enxerga e quem ouve
const pontoCorpo = (c) => (c[7] === 9 ? { x: carro.x, z: carro.z, y: N.yDo(N.carro.andar) } : c[7] > 1 && robos[c[7] - 2] ? atrasDoRobo(robos[c[7] - 2]) : { x: c[1], z: c[2], y: N.yDo(c[6]) });
const atrasDoRobo = (r) => ({ x: r.pos.x - Math.sin(r.rumo) * .95, z: r.pos.z - Math.cos(r.rumo) * .95, y: N.yDo(r.andar) });
const enxerga = (p) => N.linha(jogador.pos, p, N.andarDe(jogador.pos.y), N.andarDe(p.y ?? 0));
const ouve = (o) => !menu && !preso() && !ehPreso(o.id) && (R.emPartida(J) && ehAlma(o.id) ? fantasma() : R.naMesa(J) || perto(o));
const perto = (o) => N.andarDe(o.pos.y) === jogador.andar && Math.hypot(o.pos.x - jogador.pos.x, o.pos.z - jogador.pos.z) < 6.5 && N.alcance(local, 1).has(N.espacoEm(o.pos.x, o.pos.z, jogador.andar, 1));

// nomes e balões
function criarRotulo(meu = false) {
  const r = document.createElement('div'); r.className = meu ? 'rotulo meu' : 'rotulo';
  r.baloes = document.createElement('div'); r.baloes.className = 'baloes';
  r.nome = document.createElement('div'); r.nome.className = 'nome';
  r.append(r.baloes, r.nome); $('rotulos').append(r);
  return r;
}
function balao(r, texto) {
  if (!texto) return;
  const b = document.createElement('div'); b.className = 'balao'; b.textContent = texto;
  r.baloes.append(b);
  while (r.baloes.children.length > 3) r.baloes.firstChild.remove();
  setTimeout(() => b.classList.add('sumindo'), 4500 + texto.length * 70);
  setTimeout(() => b.remove(), 4900 + texto.length * 70);
}
const meuRotulo = criarRotulo(true), ponto = new THREE.Vector3();
function porRotulo(r, p, mostra) {
  ponto.set(p.x, p.y + 2.12, p.z).project(camera);
  const v = mostra && ponto.z < 1 && Math.abs(ponto.x) < 1.15 && Math.abs(ponto.y) < 1.4;
  r.hidden = !v;
  if (!v) return;
  // o balão nunca sai da tela nem cobre o de outro jogador
  const w = r.offsetWidth, h = r.offsetHeight, m = Math.min(LARG / 2, w / 2 + 6);
  postos.push({ r, w, h, x: Math.max(m, Math.min(LARG - m, (ponto.x + 1) / 2 * LARG)), y: (1 - ponto.y) / 2 * ALT });
}
const postos = [];
function arrumarRotulos() {
  postos.sort((a, b) => b.y - a.y);
  postos.forEach((q, i) => {
    for (let k = 0; k < i; k++) {
      const o = postos[k];
      if (Math.abs(o.x - q.x) < (o.w + q.w) / 2 && q.y > o.y - o.h - 6 && q.y - q.h < o.y) q.y = o.y - o.h - 6;
    }
    if (i === postos.length - 1 || q.y < q.h + 62) q.y = Math.max(q.h + 62, q.y);
    q.r.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-100%)`;
  });
  // sem espaço em cima: desce os que ficaram por baixo
  for (let i = postos.length - 2; i >= 0; i--) for (let k = postos.length - 1; k > i; k--) {
    const o = postos[k], q = postos[i];
    if (Math.abs(o.x - q.x) < (o.w + q.w) / 2 && q.y - q.h < o.y + 4 && q.y > o.y - o.h) { q.y = o.y + q.h + 4; q.r.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,-100%)`; }
  }
  postos.length = 0;
}
function desenharRotulos() {
  porRotulo(meuRotulo, jogador.grupo.position, !menu && (meuRotulo.baloes.childElementCount > 0));
  for (const o of outros.values()) {
    const oculto = o.oculto || (ehAlma(o.id) && !fantasma()) || o.armario > 0, ve = !oculto && (fantasma() || enxerga(o.pos));
    if (o.alma !== ehAlma(o.id)) { o.alma = ehAlma(o.id); if (o.corpo) assombrar(o.corpo, o.alma); }
    o.rotulo.classList.toggle('parceiro', J.i.includes(o.id) && J.i.includes(eu()));
    o.rotulo.classList.toggle('digitando', !!o.digitando && ouve(o));
    porRotulo(o.rotulo, o.grupo.position, !menu && ve && Math.hypot(o.pos.x - jogador.pos.x, o.pos.z - jogador.pos.z) < alcanceVisao && ((visao < .5 && (souImpostor() || fantasma() || !breuEm(N.espacoEm(o.pos.x, o.pos.z, N.andarDe(o.pos.y), .6), o.pos.y))) || o.luzLigada || Math.hypot(o.pos.x - jogador.pos.x, o.pos.z - jogador.pos.z) < 7));
    o.grupo.visible = !oculto && (menu || ve) && (!fantasma() || nave.ve(o.pos.x, o.pos.z, N.andarDe(o.pos.y)));
    segurarFaca(o);
  }
  arrumarRotulos();
  segurarFaca(jogador);
  for (const c of corpos.values()) c.grupo.visible = fantasma() ? nave.ve(c.x, c.z, c.andar) : enxerga(c);
}
function moverOutros(dt) {
  const h = performance.now() - 140;
  for (const o of outros.values()) {
    const f = o.fila;
    while (f.length > 2 && f[1].h <= h) f.shift();
    const a = f[0], b = f[1] ?? a, k = b.h > a.h ? Math.max(0, Math.min(1, (h - a.h) / (b.h - a.h))) : 1;
    const pulo = Math.hypot(b.x - a.x, b.z - a.z) > 3 || Math.abs(b.y - a.y) > 2.5;
    o.pos.set(pulo ? b.x : a.x + (b.x - a.x) * k, pulo ? b.y : a.y + (b.y - a.y) * k, pulo ? b.z : a.z + (b.z - a.z) * k);
    o.rumo = a.r + difAng(a.r, b.r) * k;
    naCarona(o, o.id); o.grupo.position.copy(o.pos); o.grupo.rotation.y = o.rumo; erguer(o, o.id, dt);
    o.mix?.update(dt); tentaculos(o); if (o.alma || o.oculto) o.fasePe = null; else passos(o, false);
  }
}
function transmitir(dt) {
  relogio += dt;
  if (relogio < (online ? .125 : .08) || !rede.sala || menu && !jaEntrou) return;
  relogio = 0;
  const r = meuEstado(), j = JSON.stringify(r);
  if (j !== enviado) { enviado = j; rede.publicar(r); }
}

// falar: enquanto a pessoa digita, o animal dela faz o próprio som para quem está perto
let ultimaTecla = -9, comSom = ler('nave-som', '1') === '1';
Som.ligar(comSom);
const digitandoAgora = () => performance.now() / 1000 - ultimaTecla < 1.4;
for (const id of ['texto', 'textoMesa']) $(id).addEventListener('input', () => { ultimaTecla = performance.now() / 1000; });
const proximoSom = new Map();
// de que lado e com que força um som chega daqui
function chegada_(pos, alcanceM) {
  const dx = pos.x - jogador.pos.x, dz = pos.z - jogador.pos.z, d = Math.hypot(dx, dz);
  if (menu || d > alcanceM || N.andarDe(pos.y ?? 0) !== N.andarDe(jogador.pos.y) || !N.alcance(local, 2).has(N.espacoEm(pos.x, pos.z, N.andarDe(pos.y ?? 0), 1))) return [0, 0];
  return [(1 - d / alcanceM) ** 1.4, d < .5 ? 0 : (dx * Math.cos(cam.giro) - dz * Math.sin(cam.giro)) / d * .8];
}
// passos: soam quando o pé toca o chão na animação (fração do ciclo de cada pé)
const PES = { Andar: [.075, .575, 1], Correr: [.2, .675, 1.35], Andar_Segurando: [.075, .575, 1], Lanterna_Andando: [.075, .575, 1], Carregar_Caixa_Andando: [.107, .607, 1.1], Carrinho_Empurrar: [.075, .575, .8], Escada_Subir: [.075, .575, .9], Escada_Descer: [.25, .75, .9], Engatinhar: [.38, .86, .45] };
function passos(o, eu_) {
  const q = PES[o.atual], a = o.acoes[o.atual]; if (!q || !a || !a.timeScale) { o.fasePe = null; return; }
  const f = a.time / a.getClip().duration, v = o.fasePe; o.fasePe = f; if (v === null || v === undefined || v === f) return;
  const cruzou = (c) => (v < f ? c > v && c <= f : c > v || c <= f); if (!cruzou(q[0]) && !cruzou(q[1])) return;
  const [vol, lado] = eu_ ? [.3, 0] : chegada_(o.pos, 10); if (vol) Som.efeito('Passos', vol * q[2] * (noVacuo(o.pos) ? .16 : .5), lado, local.piso === 'metal' || jogador.andar === N.NO_DUTO ? 1 : 1.12);
}
function sonsDeFala() {
  const h = performance.now() / 1000, um = (id, animal, v, lado) => { if (h < (proximoSom.get(id) ?? 0)) return; const d = Som.falar(id, animal, v, lado); if (d) proximoSom.set(id, h + d + .12 + Math.random() * .45); };
  if (digitandoAgora()) um('eu', escolhido, .4, 0);
  for (const o of outros.values()) {
    if (!o.digitando || !ouve(o)) continue;
    const dx = o.pos.x - jogador.pos.x, dz = o.pos.z - jogador.pos.z, d = Math.hypot(dx, dz);
    um(o.id, o.animal || 'Guaxinim', R.naMesa(J) ? .55 : Math.max(.06, (1 - d / 7.5) ** 1.3), d < .5 ? 0 : (dx * Math.cos(cam.giro) - dz * Math.sin(cam.giro)) / d * .8);
  }
}
{ const b = document.createElement('button'), pinta = () => { b.id = 'btSom'; b.textContent = comSom ? 'Som: ligado' : 'Som: desligado'; }; pinta(); b.addEventListener('click', () => { comSom = !comSom; guardar('nave-som', comSom ? '1' : '0'); Som.ligar(comSom); pinta(); }); $('movs').prepend(b); }

function abrirFala(v) {
  if (v && preso()) return avisar('Ninguém ouve você daqui de dentro', 2200);
  if (menu || falando === v || (v && travado() && !(girado && R.naMesa(J)))) return;
  falando = v; $('falar').hidden = !v; teclas.clear(); soltarVara();
  if (v && !conversa_.texto) desenharFrases(-1, 'prontasPerto'); else if (v) { $('texto').value = ''; $('texto').focus(); }
  else { $('texto').blur(); if (jogador.gesto === 'Gesticular_Digitando') jogador.gesto = ''; }
}
$('btFalar').addEventListener('click', () => abrirFala(true));
$('falar').addEventListener('submit', (e) => {
  e.preventDefault();
  const x = limpo($('texto').value, 80);
  dizer(x);
  abrirFala(false);
});
function dizer(x) { if (x) { ultimaTecla = -9; recado = { i: recado.i + 1, x }; balao(meuRotulo, x); anotar(eu(), x); } }
$('texto').addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirFala(false); });
tela.addEventListener('pointerdown', () => abrirFala(false));

// ---------- gravidade zero, luzes e sabotagens
const semPeso = (id, pos) => ehPreso(id) || (J.x?.[1] === 'grav' && pos.y < N.TOPO / 2 && N.espacoEm(pos.x, pos.z, N.andarDe(pos.y), .1)?.id === J.x[2]);
const naCarona = (o, id) => { if (J.pg !== id) return false; o.pos.set(carro.x, carro.y, carro.z); o.rumo = carro.rumo; return true; };
const PULA = { Andar: .3, Correr: .5, Andar_Segurando: .2, Lanterna_Andando: .3 }, noVacuo = (p) => N.MAPA.id === 2 && p.y > -1 && p.y < 9 && !!N.espacoEm(p.x, p.z, 0)?.fora;
function erguer(o, id, dt) { // altura do corpo solto no ar, igual em todas as telas
  const alvo = semPeso(id, o.pos) && !ehAlma(id) ? .75 + Math.sin(performance.now() / 900 + (o.pos.x + o.pos.z) * 1.7) * .22 : 0;
  if (noVacuo(o.pos) && !ehAlma(id) && J.pg !== id && PULA[o.atual]) { const f = performance.now() / 1000 * 3.3 + (id.charCodeAt(1) || 0); o.alto = (o.alto || 0) + (Math.abs(Math.sin(f)) * PULA[o.atual] - (o.alto || 0)) * (1 - Math.exp(-dt * 14)); o.grupo.position.y = o.pos.y + o.alto; return; } // passos de lua
  o.alto = (o.alto || 0) + (alvo - (o.alto || 0)) * (1 - Math.exp(-dt * (/^(Cair|Levantar)/.test(o.atual) ? 11 : 2.6))); if (o.alto < .004) o.alto = 0;
  o.grupo.position.y = o.pos.y + o.alto + (J.pg === id ? .42 : 0);
}
let primeiraVez = true, alcanceVisao = 99, fumaca = 0, sabFim = 0, poderEm = 0, bipeEm = 0, visao = 1;
const piscas = new Map(); // espaço -> até quando pisca
const emFogo = (id) => J.fo.some((f) => f[0] === id);
const temProblema = (e) => emFogo(e.id) || !!J.x && (J.x[1] === 'luz' ? e.sala && !e.fechada && !e.fora && !e.duto : J.x[1] === 'oxi' ? e.id === 'oxi' : e.id === J.x[2]);
function forcaDaLuz(e) {
  const h = performance.now(); let f = J.x?.[1] === 'luz' && !e.duto && !e.fora ? .2 : temProblema(e) ? .27 : J.l.includes(e.id) ? .14 : 1;
  if ((piscas.get(e.id) ?? 0) > h) f *= Math.sin(h * .041) + Math.sin(h * .0227) > .1 ? 1 : .1;
  return f;
}
const luzAtual = new Map(); // espaço -> luz de agora, para acender e apagar aos poucos
function iluminarSalas(dt) {
  const apagao = J.x?.[1] === 'luz' && !local.duto, l = [], base = apagao ? .2 : 1; luzGeral += (base - luzGeral) * Math.min(1, dt * 5);
  for (const e of N.ESPACOS) {
    const alvo = forcaDaLuz(e), antes = luzAtual.get(e.id) ?? alvo, v = antes + (alvo - antes) * Math.min(1, dt * (piscas.has(e.id) ? 40 : 5)); luzAtual.set(e.id, v);
    if (Math.abs(v - luzGeral) < .015 || !nave.aparece(e)) continue; const y = N.yDo(e.andar);
    const o = e.fora ? .16 : .12, longe = (q, f) => (e.fora && Math.abs(q) >= 25 ? Math.sign(q) * 99 : q + f * o); // ao ar livre a luz vai até o horizonte
    l.push({ x0: longe(e.x0, -1), x1: longe(e.x1, 1), z0: longe(e.z0, -1), z1: longe(e.z1, 1), y0: y - (e.fora ? 3 : .4), y1: y + (e.fora ? 20 : N.ALTURA + .5), luz: v, d: e === local ? -1 : Math.hypot(Math.max(e.x0 - jogador.pos.x, 0, jogador.pos.x - e.x1), Math.max(e.z0 - jogador.pos.z, 0, jogador.pos.z - e.z1)) });
  }
  luzPorSala(luzGeral, l.sort((a, b) => a.d - b.d));
}
let luzGeral = 1;
function iluminar(dt) {
  iluminarSalas(dt); const luz = local.luz, k = Math.min(1, dt * 5), h = performance.now() / 1000;
  ceu.intensity += (1.9 * luz - ceu.intensity) * k; sol.intensity += (1.7 * luz - sol.intensity) * k;
  nave.luzes(h, forcaDaLuz, temProblema);
  const p = temProblema(local) && !menu, y = N.yDo(jogador.andar) + N.ALTURA - .3, x = (local.x0 + local.x1) / 2, z = (local.z0 + local.z1) / 2;
  giro.intensity = p ? 42 : 0; if (p) { giro.position.set(x, y, z); giro.target.position.set(x + Math.sin(h * 3.4) * 5, y - 2.9, z + Math.cos(h * 3.4) * 5); }
  // no escuro a tripulação enxerga pouco; o impostor e os mortos, quase normal
  const escuro = (J.x?.[1] === 'luz' && !local.duto && !local.fora) || J.l.includes(local.id); visao += ((escuro ? (souImpostor() || fantasma() ? .35 : 1) : 0) - visao) * Math.min(1, dt * 3);
  fumaca += ((emFogo(local.id) && !fantasma() ? 1 : 0) - fumaca) * Math.min(1, dt * 1.6);
  cena.fog.near = visao < .01 ? 900 : 5 + (1 - visao) * 30; cena.fog.far = visao < .01 ? 1000 : 12.5 + (1 - visao) * 60;
  { // lanterna afasta o escuro; a visão limitada vale para a partida toda
    if (visao > .01 && lanternaVale()) { cena.fog.near += 4 * visao; cena.fog.far += 9 * visao; }
    const lim = J.f === 'jogo' && !fantasma() && !preso() ? R.VISAO[souImpostor() ? J.o.vei : J.o.ver] : 0, longe = cam.modo === 'cima' ? cam.zoom : 4.5; alcanceVisao = lim || 99;
    if (lim) { cena.fog.near = Math.min(cena.fog.near, lim * .55 + longe); cena.fog.far = Math.min(cena.fog.far, lim + longe); }
  }
  if (fumaca > .01) { const longe = cam.modo === 'cima' ? cam.zoom - 1 : 0; cena.fog.near = Math.min(cena.fog.near, 3.2 + longe + (1 - fumaca) * 30); cena.fog.far = Math.min(cena.fog.far, 11 + longe * 1.35 + (1 - fumaca) * 60); } cena.fog.color.setRGB(.012 + fumaca * .09, .018 + fumaca * .075, .025 + fumaca * .065);
  for (const [id, t] of piscas) if (t < h * 1000) piscas.delete(id);
}
const nomeSala_ = (id) => N.porId[id]?.nome ?? 'nave';
function aoMudarSabotagem(antes) {
  const x = J.x, a = antes.x;
  if (x && x[0] !== a?.[0]) { sabFim = agoraS() + R.TEMPO_OXI; bipeEm = 0; if (tarefaAberta && !fantasma()) fecharTarefa(); if (souDono && J.f === 'jogo') chamarBonecos(); }
  if (a?.[1] === 'grav' && x?.[2] !== a[2] && (J.f === 'jogo' || (J.f === 'espera' && antes.f === 'espera'))) {
    const nela = (q) => q.y < N.TOPO / 2 && N.espacoEm(q.x, q.z, N.andarDe(q.y), .1)?.id === a[2];
    if (nela(jogador.pos) && !fantasma() && !preso() && !jogador.sobe && !jogador.duto && !jogador.armario && J.pg !== eu()) tombar('A gravidade voltou!');
    if (souDono) for (const b of bonecos) if (!J.d.includes(b.id) && nela(b)) b.cai = 2.9;
  }
  if (a && !x && (J.f === 'jogo' || (J.f === 'espera' && antes.f === 'espera'))) { poderEm = Math.max(poderEm, agoraS() + R.ESPERA_SABOTAR); sabotarEm = agoraS() + R.ESPERA_SABOTAR; if (tarefaAberta?.conserto !== undefined) fecharTarefa(); avisar({ luz: 'Luzes de volta', oxi: 'Oxigênio normalizado', grav: 'Gravidade de volta' }[a[1]], 2200); }
}
function desenharAlarme() {
  const vale = (J.f === 'jogo' || J.f === 'espera') && !menu, x = vale ? J.x : null, fg = vale && J.fo.length, e = $('alarme'), v = !!(x || fg); if (e.hidden === v) e.hidden = !v;
  if (!x) { if (fg) { const t = `Fogo: ${J.fo.map((f) => nomeSala_(f[0]).toLowerCase()).join(' e ')}. ${R.extintorDe(J, eu()) ? 'Chegue perto e apague' : 'Pegue um extintor'}`; if (e.textContent !== t) e.textContent = t; } return; }
  const falta = [0, 1].filter((k) => !((x[3] >> k) & 1)).map((k) => ['no oxigênio', 'na ponte'][k]), t = x[1] === 'oxi' ? `Oxigênio acabando: ${Math.max(0, Math.ceil(sabFim - agoraS()))} s. Digite o código ${falta.join(' e ')}`
    : x[1] === 'luz' ? 'Luzes apagadas. Religue na elétrica' : `${nomeSala_(x[2])} sem gravidade. Religue no painel de uma porta de lá`;
  if (e.textContent !== t) e.textContent = t;
  if (x[1] === 'oxi' && agoraS() > bipeEm) { bipeEm = agoraS() + (sabFim - agoraS() < 15 ? .8 : 1.8); Som.bipe(); }
}
// pontos de conserto da sabotagem atual que ainda faltam
function consertos() {
  if (!J.x || (J.f !== 'jogo' && J.f !== 'espera')) return [];
  if (J.x[1] === 'grav') return nave.paineis.filter((p) => p.porta.a === J.x[2] || p.porta.b === J.x[2]).map((p) => ({ ...CONSERTOS.grav, x: p.x, z: p.z, rumo: p.olhar, andar: p.andar, parte: 0 }));
  return CONSERTOS[J.x[1]].map((c, k) => ({ ...c, andar: N.porId[c.sala].andar, parte: k })).filter((c) => !((J.x[3] >> c.parte) & 1));
}
function abrirConserto(c) {
  abrirTarefa(-1, c); const n = J.x[0];
  tarefaAberta.conserto = n;
}
// poder: o impostor sabota, o fantasma pisca as luzes de onde está
let sabotarEm = 0;
const ESPERA_PISCAR = 20;
function usarPoder() {
  if (menu || agoraS() < poderEm) return;
  if (fantasma()) { if (!local.id) return; poderEm = agoraS() + ESPERA_PISCAR; pisca = [pisca[0] + 1, local.id]; piscar(local.id); enviado = ''; return; }
  if (souImpostor() && J.f === 'jogo' && !J.x) $('sabotar').hidden = !$('sabotar').hidden;
}
let pisca = [0, ''];
const piscar = (id) => piscas.set(id, performance.now() + 1700);
function pedirSabotagem(tipo, sala = '') { $('sabotar').hidden = true; $('salasGrav').hidden = true; if (souImpostor() && !J.x) pedir('sabotar', `${tipo}:${sala}`); }
$('btPoder').addEventListener('click', usarPoder);
for (const b of document.querySelectorAll('#sabotar [data-s]')) b.addEventListener('click', () => { if (b.dataset.s === 'grav') $('salasGrav').hidden = !$('salasGrav').hidden; else pedirSabotagem(b.dataset.s); });
function botoesGrav() { $('salasGrav').replaceChildren(...N.ESPACOS.filter((e) => e.sala && !e.fechada && !e.fora).map((e) => { const b = document.createElement('button'); b.dataset.id = e.id; b.textContent = e.nome; b.addEventListener('click', () => pedirSabotagem('grav', e.id)); return b; })); }
botoesGrav();
function desenharPoder() {
  const alma = fantasma() && J.f === 'jogo', imp = souImpostor() && J.f === 'jogo', v = !menu && (alma || imp), b = $('btPoder'); if (b.hidden === v) b.hidden = !v;
  if (!imp || J.x) { if (!$('sabotar').hidden) $('sabotar').hidden = true; }
  if (!v) return;
  const f = Math.ceil(poderEm - agoraS()), t = imp && J.x ? 'Sabotado' : f > 0 ? String(f) : alma ? 'Piscar luzes' : 'Sabotar'; if (b.textContent !== t) b.textContent = t; b.disabled = f > 0 || (imp && !!J.x);
}
// ---------- classe: o botão do Médico, do Disfarçado e do Programador
let classeEm = 0, sinaisFim = 0;
const ESCOLHER = { dis: ['Ficar igual a quem?', 'disfarce'], rad: ['Seguir quem no radar?', 'radar'], prt: ['Proteger quem?', 'escudo'] }, meuEfeito = () => ({ dis: J.df?.[0] === eu(), rad: J.rd?.[0] === eu(), prt: J.es?.[0] === eu(), cam: !!J.iv && J.iv === eu() })[minhaClasse()] ?? false; let radarPonto = null;
const minhaClasse = () => (J.f === 'espera' || fantasma() || preso() ? '' : J.cl[eu()] ?? '');
function usarClasse() {
  const c = minhaClasse(), m = $('classe'); if (menu || J.f !== 'jogo' || !R.CLASSES[c]?.poder) return; if (!m.hidden) { m.hidden = true; return; } if (agoraS() < classeEm || meuEfeito()) return;
  if (c === 'cam') { if (!R.maosLivres(J, eu()) || carro.q === eu()) return avisar('Largue o que está carregando para sumir', 2200); classeEm = agoraS() + R.DURA.cam + R.ESPERA_CLASSE.cam; return pedir('sumir'); }
  if (c === 'med') { sinaisFim = agoraS() + R.SINAIS; classeEm = sinaisFim + R.ESPERA_CLASSE.med; } $('sabotar').hidden = $('ordens').hidden = true; painelClasse(); m.hidden = false; m.scrollTop = 0;
}
function painelClasse() {
  const c = minhaClasse(), m = $('classe'), topo = el('header'), g = el('div'), bt = (t, faz, k = '') => { const b = el('button', k); b.append(t); b.addEventListener('click', faz); return b; };
  topo.append(el('b', '', ESCOLHER[c]?.[0] ?? { med: 'Sinais da tripulação', pro: 'Qual robô?' }[c]), bt('Fechar', () => { m.hidden = true; }, 'claro'));
  if (c === 'med') g.append(...J.j.map((id) => { const s = J.y.includes(id) ? 'Preso' : J.d.includes(id) ? 'Morto' : 'Vivo', e = el('span', `sinal ${s.toLowerCase()}`); e.append(verFoto(id, 0), el('b', '', id === eu() ? 'Você' : deVerdade(id).nome), el('em', '', s)); return e; }));
  else if (ESCOLHER[c]) g.append(...R.vivos(J).filter((id) => id !== eu()).map((id) => { const b = bt(verFoto(id, 0), () => { m.hidden = true; classeEm = agoraS() + R.DURA[c] + R.ESPERA_CLASSE[c]; pedir(ESCOLHER[c][1], id); if (c === 'rad') { radarPonto = null; avisar(`Radar em ${quem(id).nome}. Abra o mapa.`, 3000); } else if (c === 'prt') avisar(`${quem(id).nome} está com escudo por ${R.DURA.prt} segundos`, 2600); }, 'claro pessoa'); b.append(el('b', '', quem(id).nome)); return b; }));
  else g.append(...robos.map((r) => { const livre = roboLivre(r), b = bt(`Robô ${r.i + 1}: ${livre ? r.tipo ? 'à espera' : 'desligado' : 'ocupado'}`, () => { m.hidden = true; abrirOrdens(r, '', true); }); b.disabled = !livre; return b; }));
  m.dataset.v = c === 'med' ? J.d.length : ''; m.replaceChildren(topo, g);
}
$('btClasse').addEventListener('click', usarClasse);
function desenharClasse() {
  const c = minhaClasse(), m = $('classe'), v = !menu && J.f === 'jogo' && !!R.CLASSES[c]?.poder, b = $('btClasse'); if (b.hidden === v) b.hidden = !v;
  if (!m.hidden) { if (!v || (c === 'med' && agoraS() > sinaisFim)) m.hidden = true; else if (c === 'med' && m.dataset.v !== String(J.d.length)) painelClasse(); }
  if (!v) return; const f = Math.ceil(classeEm - agoraS()), meu = meuEfeito(), t = meu ? `${R.CLASSES[c].poder} ${Math.max(0, f - R.ESPERA_CLASSE[c])}` : c === 'med' && !m.hidden ? 'Fechar' : f > 0 ? String(f) : R.CLASSES[c].poder; if (b.textContent !== t) b.textContent = t; b.disabled = m.hidden && (f > 0 || meu);
}
// quem se disfarça também se vê com o corpo do outro
let corpoVez = 0;
async function mudarDisfarce(antes) {
  const era = antes.df?.[0] === eu(), sou = J.df?.[0] === eu(); if (!era && !sou) return; const vez = ++corpoVez, alvo = sou ? quem(J.df[1]) : { animal: escolhido, cor };
  avisar(sou ? `Você está igual a ${alvo.nome} por ${R.DISFARCE} segundos` : 'O disfarce acabou', 2600);
  try { const p = await boneco(alvo.animal); if (vez !== corpoVez) return largar(p.corpo); const anim = jogador.atual; jogador.mix?.stopAllAction(); largar(jogador.corpo); jogador.grupo.clear(); jogador.grupo.add(p.corpo); Object.assign(jogador, p, { alma: false }); trocarCor(p.corpo, CORES[alvo.cor] ?? CORES.branco); tocar(anim || 'Parado'); if (fantasma()) { jogador.alma = true; assombrar(jogador.corpo, true); } } catch (e) { console.warn('disfarce', e); }
}
const classeNoFim = (q) => { const t = el('td', 'papel', q.imp ? 'Impostor' : 'Tripulante'), c = R.CLASSES[q.cl]; if (c) t.append(el('small', '', c.nome)); return t; };
// quem some se vê transparente; os impostores e os mortos também veem assim
function mudarSumico(antes) {
  for (const id of new Set([antes.iv, J.iv])) { if (!id) continue; const v = J.iv === id; if (id === eu()) { if (!fantasma() && jogador.corpo) assombrar(jogador.corpo, v); avisar(v ? `Você sumiu por ${R.DURA.cam} segundos. Não dá para atacar agora.` : 'Você apareceu de novo', 2600); } else { const o = outros.get(id); if (o?.corpo && !ehAlma(id)) assombrar(o.corpo, v); } }
}
function avisarClasses(antes) {
  if (J.iv !== antes.iv) mudarSumico(antes); if (!J.rd) radarPonto = null;
  if (J.nt && String(J.nt) !== String(antes.nt)) { if (J.nt[0] === eu()) { facaEm = agoraS() + J.o.faca; avisar('Um escudo segurou o seu ataque!', 3500); } else if (J.nt[1] === eu()) avisar('Seu escudo segurou um ataque!', 4500); navigator.vibrate?.(120); }
  if (J.al && String(J.al) !== String(antes.al)) { const [v, x, z, a] = J.al; if (v !== eu()) { avisar(`Alarme! ${quem(v).nome} foi atacado ${naSala(N.espacoEm(x, z, a, .6)?.id)}`, 7000); navigator.vibrate?.([120, 80, 120]); } for (const t of [0, 420, 840]) setTimeout(() => Som.bipe(.22), t); }
}
const pontoRadar = (id) => { const p = posDe(id), c = J.c.find((q) => q[0] === id); if (c) return [c[1], c[2], c[6]]; if (!p) return null; const [x, z, a] = chaoDe(p); return [Math.round(x), Math.round(z), a]; };
// bonecos por perto correm para consertar
function chamarBonecos() {
  const pts = consertos(), usados = new Set(), l = J.x[1] === 'grav' ? pts.slice(0, 1) : pts;
  for (const c of l) {
    const b = bonecos.filter((q) => !usados.has(q.id) && !J.d.includes(q.id) && !J.i.includes(q.id) && !q.sobe).map((q) => ({ q, r: N.rota({ x: q.x, z: q.z, andar: q.andar }, { x: c.x, z: c.z, andar: c.andar }) })).filter((q) => q.r.length).sort((p, q) => p.r.length - q.r.length)[0];
    if (b) { usados.add(b.q.id); Object.assign(b.q, { rota: b.r, alvo: null, pausa: .8 + Math.random(), vaiT: -1, fazT: -1, vaiC: { n: J.x[0], parte: c.parte, rumo: c.rumo, anim: c.anim } }); }
  }
}

// ---------- fotos de todo mundo e o quadro do refeitório
const fotos = new Map(), estudio = { cena: new THREE.Scene(), cam: new THREE.PerspectiveCamera(30, 1, .1, 10), rt: new THREE.WebGLRenderTarget(160, 160, { samples: 4 }) };
estudio.cena.background = new THREE.Color(0xbfd9dc); estudio.cena.add(new THREE.HemisphereLight(0xffffff, 0x9fb4b8, 2.4)); { const l = new THREE.DirectionalLight(0xffffff, 2); l.position.set(2, 3, 4); estudio.cena.add(l); }
estudio.cam.position.set(.55, 1.5, 2.75); estudio.cam.lookAt(0, 1.33, 0);
function foto(animal, c) {
  const k = `${animal}-${c}`; let f = fotos.get(k);
  if (!f) {
    f = { tela: document.createElement('canvas'), url: '' }; f.tela.width = f.tela.height = 160; fotos.set(k, f);
    boneco(animal).then((b) => {
      b.corpo.traverse((m) => { m.castShadow = false; }); trocarCor(b.corpo, CORES[c] ?? CORES.branco); tocarEm(b, 'Parado'); b.mix.update(.4); estudio.cena.add(b.corpo); b.corpo.updateMatrixWorld(true);
      render.setRenderTarget(estudio.rt); semSalas(() => render.render(estudio.cena, estudio.cam)); const d = new Uint8Array(160 * 160 * 4); render.readRenderTargetPixels(estudio.rt, 0, 0, 160, 160, d); render.setRenderTarget(null);
      estudio.cena.remove(b.corpo); largar(b.corpo);
      const g = f.tela.getContext('2d'), im = g.createImageData(160, 160); // vira de cabeça para cima e passa de linear para sRGB
      for (let y = 0; y < 160; y++) for (let x = 0; x < 160; x++) { const i = ((159 - y) * 160 + x) * 4, o = (y * 160 + x) * 4; for (let q = 0; q < 3; q++) im.data[o + q] = 255 * (d[i + q] / 255) ** (1 / 2.2); im.data[o + 3] = 255; }
      g.putImageData(im, 0, 0); f.url = f.tela.toDataURL('image/jpeg', .85); quadro.chave = ''; atualizarQuadro(); desenharMesa();
    }).catch((e) => { console.warn('foto não saiu', e); fotos.delete(k); });
  }
  return f;
}
// foto de preso do perfil: régua de altura atrás e a placa com o nick nas mãos
let cela = null;
function montarCela() {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 640; g.fillStyle = '#d7dfdc'; g.fillRect(0, 0, 512, 640); g.font = "800 22px 'Baloo 2', system-ui, sans-serif"; g.textBaseline = 'bottom';
  for (let i = 0; i < 11; i++) { const y = 26 + i * 60; g.fillStyle = '#8b9ba0'; g.fillRect(0, y, 512, i % 2 ? 2 : 4); if (!(i % 2)) { g.fillStyle = '#55686f'; g.textAlign = 'left'; g.fillText(`${200 - i * 10}`, 12, y - 1); g.textAlign = 'right'; g.fillText(`${200 - i * 10}`, 500, y - 1); } }
  const tex = (q) => { const x = new THREE.CanvasTexture(q); x.colorSpace = THREE.SRGBColorSpace; return x; }, placa = document.createElement('canvas'); placa.width = 512; placa.height = 208;
  cela = { cena: new THREE.Scene(), cam: new THREE.PerspectiveCamera(30, .8, .1, 12), rt: new THREE.WebGLRenderTarget(400, 500, { samples: 4 }), placa, texPlaca: tex(placa), feitas: new Map() };
  const f = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 3.4), new THREE.MeshBasicMaterial({ map: tex(c) })); f.position.set(0, 1.05, -.95); cela.cena.add(f, new THREE.HemisphereLight(0xffffff, 0x9fb4b8, 2.2)); const l = new THREE.DirectionalLight(0xffffff, 2.1); l.position.set(1.4, 3, 4); cela.cena.add(l);
  cela.m = new THREE.Mesh(new THREE.BoxGeometry(.94, .382, .03), [0, 1, 2, 3, 4, 5].map((i) => (i === 4 ? new THREE.MeshBasicMaterial({ map: cela.texPlaca }) : new THREE.MeshBasicMaterial({ color: 0x0c1a21 }))));
  cela.cam.position.set(0, 1.12, 4.15); cela.cam.lookAt(0, .98, 0);
}
export async function fotoDePreso(animal, c, lado, nick) { // devolve a imagem pronta
  if (!cela) { try { await document.fonts.load("800 40px 'Baloo 2'"); } catch { /* usa a letra do aparelho */ } if (!cela) montarCela(); }
  const k = [animal, c, lado, nick].join(); if (cela.feitas.has(k)) return cela.feitas.get(k);
  const b = await boneco(animal), g = cela.placa.getContext('2d'); g.fillStyle = '#10232c'; g.fillRect(0, 0, 512, 208); g.strokeStyle = '#f4f6f4'; g.lineWidth = 6; g.strokeRect(12, 12, 488, 184); g.fillStyle = '#f4f6f4'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = "800 30px 'Baloo 2', system-ui, sans-serif"; g.fillText('Crazy Factor', 256, 48); let n = 92; do g.font = `800 ${n}px 'Baloo 2', system-ui, sans-serif`; while (g.measureText(nick).width > 450 && (n -= 3)); g.fillText(nick, 256, 128); cela.texPlaca.needsUpdate = true;
  if (animal === 'Gremlin' || animal === 'Goblin') b.corpo.scale.multiplyScalar(.88); /* orelhas grandes: cabe na foto */ b.corpo.traverse((m) => { m.castShadow = false; }); trocarCor(b.corpo, CORES[c] ?? CORES.branco); tocarEm(b, 'Caixa_Parado'); b.mix.update(.4); b.corpo.updateMatrixWorld(true);
  const mao = ['LeftHand', 'RightHand'].map((x) => { const v = new THREE.Vector3(); b.corpo.getObjectByName(`mixamorig${x}`)?.getWorldPosition(v); return v; }), gira = new THREE.Group(); gira.rotation.y = lado * .55; cela.m.position.set(0, (mao[0].y + mao[1].y) / 2 + .1, Math.max(mao[0].z, mao[1].z) + ({ Lula: .25, Lemure: .24, Furao: .24, Ornitorrinco: .24 }[animal] ?? .2)); /* em vários a caixa do peito é mais saltada */ gira.add(b.corpo, cela.m); cela.cena.add(gira); cela.cena.updateMatrixWorld(true);
  const W = 400, H = 500, d = new Uint8Array(W * H * 4); render.setRenderTarget(cela.rt); semSalas(() => render.render(cela.cena, cela.cam)); render.readRenderTargetPixels(cela.rt, 0, 0, W, H, d); render.setRenderTarget(null); cela.cena.remove(gira); largar(b.corpo);
  const q = document.createElement('canvas'); q.width = W; q.height = H; const w = q.getContext('2d'), im = w.createImageData(W, H), claro = Uint8Array.from({ length: 256 }, (_, i) => 255 * (i / 255) ** (1 / 2.2));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = ((H - 1 - y) * W + x) * 4, o = (y * W + x) * 4; im.data[o] = claro[d[i]]; im.data[o + 1] = claro[d[i + 1]]; im.data[o + 2] = claro[d[i + 2]]; im.data[o + 3] = 255; }
  w.putImageData(im, 0, 0); const url = q.toDataURL('image/jpeg', .88); if (cela.feitas.size > 12) cela.feitas.clear(); cela.feitas.set(k, url); return url;
}
const quadro = { tela: document.createElement('canvas'), tex: null, chave: '', mortos: [] };
quadro.tela.width = 1280; quadro.tela.height = 640; quadro.tex = new THREE.CanvasTexture(quadro.tela); quadro.tex.colorSpace = THREE.SRGBColorSpace; quadro.tex.anisotropy = 4;
const quadroNaParede = new THREE.Group(); { const m = quadroNaParede, m0 = new THREE.Mesh(new THREE.BoxGeometry(4.5, 2.3, .08), new THREE.MeshStandardMaterial({ color: 0x27323a, roughness: .6 })), f = new THREE.Mesh(new THREE.PlaneGeometry(4.36, 2.18), new THREE.MeshBasicMaterial({ map: quadro.tex })); f.position.z = .045; m.add(m0, f); m.position.set(6.95, 1.95, -4.2); m.rotation.y = -Math.PI / 2; nave.prender('ref', m); }
function atualizarQuadro() {
  if (J.f === 'espera') quadro.mortos = []; else if (J.f !== 'jogo') quadro.mortos = [...J.d]; // quem morreu só ganha o X quando a reunião descobre
  const ids = R.emPartida(J) ? J.j : [eu(), ...outros.keys()], l = ids.slice(0, 14).map((id) => { const q = deVerdade(id); return { id, nome: q.nome, animal: q.animal || 'Guaxinim', cor: q.cor || 'branco', x: J.y.includes(id) ? 2 : quadro.mortos.includes(id) ? 1 : 0 }; });
  const fs = l.map((q) => foto(q.animal, q.cor)), chave = JSON.stringify([l, fs.map((f) => !!f.url)]); if (chave === quadro.chave) return; quadro.chave = chave;
  const g = quadro.tela.getContext('2d'); g.fillStyle = '#10232c'; g.fillRect(0, 0, 1280, 640); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f4f6f4'; g.font = "800 50px 'Baloo 2', system-ui, sans-serif"; g.fillText('Tripulação', 640, 38);
  l.forEach((q, i) => {
    const x = 14 + (i % 7) * 180, y = 78 + Math.floor(i / 7) * 282; g.fillStyle = '#f4f6f4'; g.beginPath(); g.roundRect(x, y, 172, 268, 14); g.fill();
    if (fs[i].url) g.drawImage(fs[i].tela, 12, 0, 136, 160, x + 9, y + 10, 154, 182); g.fillStyle = hexCor(q.cor); g.fillRect(x + 9, y + 194, 154, 10);
    g.fillStyle = '#10232c'; let n = 32; do g.font = `800 ${n}px 'Baloo 2', system-ui, sans-serif`; while (g.measureText(q.nome).width > 156 && (n -= 2)); g.fillText(q.nome, x + 86, y + 238);
    if (q.x) { g.strokeStyle = q.x === 2 ? '#e01f2d' : '#000'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 26, y + 28); g.lineTo(x + 146, y + 178); g.moveTo(x + 146, y + 28); g.lineTo(x + 26, y + 178); g.stroke(); }
  });
  quadro.tex.needsUpdate = true;
}
const verFoto = (id, x) => { const q = deVerdade(id), f = foto(q.animal || 'Guaxinim', q.cor || 'branco'), s = el('span', `retrato${x ? (x === 2 ? ' preso' : ' morto') : ''}`); s.style.setProperty('--c', hexCor(q.cor)); if (f.url) s.style.backgroundImage = `url(${f.url})`; return s; };

// ---------- partida
let J = R.novo(), souDono = false, pedidos = [], pedidoN = Math.floor(Date.now() / 100) % 1e9, batida = 0, bonecos = [];
let faseFim = 0, facaEm = 0, botaoEm = 0, votos = new Map(), meuVoto = null, escolha = null, desde = performance.now(), ultimoPasso = performance.now();
let esperasClasse = new Map(), horaMorte = new Map(), disfarceFim = 0; const fimDe = { es: 0, iv: 0, rd: 0, al: 0 };
let esperasFaca = new Map(), testemunhas = new Map(), ausentes = new Map(), nomes = new Map();
const corpos = new Map();
const agoraS = () => performance.now() / 1000;
const eu = () => rede.eu || 'eu';
const emCurso = () => J.f !== 'espera' && J.f !== 'fim';
const ehPreso = (id) => emCurso() && J.y.includes(id) && !(J.f === 'resultado' && J.r?.x === id);
const ehAlma = (id) => emCurso() && !J.y.includes(id) && (J.d.includes(id) || !J.j.includes(id));
const preso = () => ehPreso(eu());
const fantasma = () => ehAlma(eu());
const travado = () => (R.naMesa(J) && !preso()) || J.f === 'papel' || J.f === 'fim';
const souImpostor = () => J.i.includes(eu()) && !fantasma() && !preso();
const quem = (id) => (id === eu() ? { nome: meuNome || 'Você', cor, animal: escolhido, rk: online?.eu.rk } : outros.get(id) ?? nomes.get(id) ?? { nome: 'Alguém', cor: 'branco', animal: 'Guaxinim' });
const deVerdade = (id) => (J.f === 'jogo' ? nomes.get(id) : null) ?? quem(id); // sem o disfarce: para listas e para o quadro de fotos, que não podem entregar ninguém
const hexCor = (c) => `#${(CORES[c] ?? 0xffffff).toString(16).padStart(6, '0')}`;

function esquecerPartida() {
  J = R.novo(J.o); porNave(4); souDono = false; pedidos = []; votos.clear(); bonecos = []; desde = performance.now();
  for (const o of [...outros.values()]) if (o.bot) tirarOutro(o);
  aoMudarFase();
}
// dono da sala: quem está há mais tempo e ainda dá sinal de vida
function dono() {
  const h = performance.now(), l = pessoas().filter((o) => h - (o.visto ?? h) < 9000);
  return l.reduce((m, o) => (o.t < m.t || (o.t === m.t && o.id < m.id) ? o : m), { id: eu(), t: chegada }).id;
}
function receberPartida(lista) {
  const vivosBots = new Set();
  let melhor = J;
  for (const { dados } of lista) if (dados.j && R.valido(dados.j) && dados.j.v > melhor.v) melhor = dados.j;
  if (melhor !== J) mudarPartida(melhor);
  if (souDono) return bonecos.map((b) => b.id);
  const d = lista.find((x) => x.id === dono())?.dados; if (d?.r) lerRobos(d.r);
  for (const b of Array.isArray(d?.b) ? d.b.slice(0, 13) : []) {
    if (!Array.isArray(b) || !/^b\d{1,2}$/.test(b[0])) continue;
    vivosBots.add(b[0]);
    atualizarOutro(b[0], { bot: true, t: 1e14, an: b[1], c: b[2], n: b[3], p: b[4], a: b[5], m: b[6], h: d.h });
  }
  // na troca de dono os bonecos ficam onde estavam até o novo assumir
  if (!d?.b && R.emPartida(J)) for (const o of outros.values()) if (o.bot) vivosBots.add(o.id);
  return vivosBots;
}
let navePor = 4;
// troca o mapa inteiro. Mesa, elevador, prisão e base dos robôs ficam no mesmo ponto em todos
const LUGAR_QUADRO = [[6.95, -4.2], [8.95, -2.6], [7.95, -4.2]];
function trocarNave(k) {
  if (nave.mapa === k) return; nave.ligar(false); vista.ligada = false; nave.janela(-1, null); N.usarMapa(k); usarTarefas(k); const nova = !naves[k];
  if (nova) { naves[k] = montarNave(cena); solidosDosMoveis(k); for (const r of naves[k].radios) cena.add(r.g); for (const t of pecas.keys()) colocar(t, naves[k]); for (const t of new Set(MOVEIS[k].map((m) => m[0]))) if (t !== 'Extintor' && !pecas.has(t)) baixar(t).then(({ scene }) => { comSombra(scene); if (pecas.has(t)) return; pecas.set(t, scene); for (const n of naves) if (n) colocar(t, n); }).catch((e) => console.warn('objeto não carregou', e)); }
  nave = naves[k]; nave.ligar(true); soltasDe(k).forEach((c, i) => Object.assign(CAIXAS[i], c)); extintoresDe(k).forEach((c, i) => Object.assign(EXTINTORES[i], c));
  marcos.forEach((m, n) => { const t = TAREFAS[n]; m.position.set(t.x, .02, t.z); nave.prender(t.sala, m); }); quadroNaParede.position.set(LUGAR_QUADRO[k][0], 1.95, LUGAR_QUADRO[k][1]); nave.prender('ref', quadroNaParede);
  luzAtual.clear(); piscas.clear(); botoesGrav(); local = N.porId.ref;
}
function porNave(quer) { if (quer === navePor && nave.mapa === N.mapaDe(quer)) return; navePor = quer; trocarNave(N.mapaDe(quer)); N.abrirAndares(quer); nave.andares(); for (const b of $('salasGrav').children) b.hidden = !N.abertos.has(N.porId[b.dataset.id].andar); }
function mudarPartida(N_) {
  const antes = J; J = N_;
  for (const id of J.j) { const q = quem(id); if ((outros.has(id) || id === eu()) && (N_.f !== 'jogo' || !nomes.has(id))) nomes.set(id, { nome: q.nome, cor: q.cor, animal: q.animal, rk: q.rk }); }
  porNave(N_.f === 'espera' ? 4 : N_.a);
  const tinha = R.levando(antes, eu()), tenho = R.levando(N_, eu());
  if (N_.k !== antes.k) feitas = 0;
  const morri = N_.k === antes.k && !antes.d.includes(eu()) && N_.d.includes(eu());
  if (N_.p !== antes.p || N_.k !== antes.k) aoMudarFase(antes);
  if (morri && N_.f === 'jogo' && !N_.y.includes(eu())) { avisar('Você morreu. Agora é um fantasma: atravessa paredes e só fala com outros mortos.', 6000); navigator.vibrate?.(200); }
  estavaFora ||= fantasma() || preso();
  if (morri) { fecharTarefa(); jogador.faz = null; jogador.ocupado = false; }
  if (tenho && !tinha && !jogador.ocupado) executar('Receber', 1.35, { ritmo: 1.4 });
  if (N_.h.length > antes.h.length && N_.k === antes.k && local.id === 'lab') { const [f, v] = N_.h.at(-1); avisar(`Quem matou ${quem(v).nome} ${R.FATOS[f]}`, 6500); }
  { const e = N_.ex[eu()] ?? [], a = antes.ex[eu()] ?? []; if (N_.k === antes.k && e.length > a.length) { const [f, v, s] = e.at(-1); avisar(`Só você sabe: quem matou ${quem(v).nome} ${R.FATOS[f]}. ${s < 6 ? 'Morreu agora mesmo.' : `Morreu há uns ${s < 60 ? `${Math.round(s / 5) * 5} segundos` : `${Math.round(s / 60)} min`}.`}`, 8000); } }
  if (String(N_.df) !== String(antes.df)) mudarDisfarce(antes); if (N_.k === antes.k) avisarClasses(antes);
  desenharLista(); arrumarCorpos(); desenharMesa(); $('hud').classList.toggle('partida', R.emPartida(J));
  if (jogador.corpo && jogador.alma !== fantasma()) { jogador.alma = fantasma(); assombrar(jogador.corpo, jogador.alma); }
  aoMudarSabotagem(antes); atualizarQuadro();
  enviado = '';
}
function lugar(i) { const a = i / 14 * Math.PI * 2 + Math.PI / 14; return { x: Math.sin(a) * 3.2, z: Math.cos(a) * 3.2, rumo: a + Math.PI }; }
function irParaMesa() {
  const i = J.j.indexOf(eu());
  if (i < 0 || preso()) return;
  const l = lugar(i);
  jogador.pos.set(l.x, 0, l.z); jogador.andar = 0; jogador.sobe = jogador.duto = jogador.armario = jogador.caixa = jogador.tombo = null; jogador.rumo = l.rumo; cam.giro = l.rumo + Math.PI; jogador.ir = null; jogador.ocupado = false; jogador.gesto = '';
}
const vaga = (id) => { const k = Math.max(0, J.y.indexOf(id)); return { x: -5.6 + (k % 4) * 2.4, z: 12.4 + (k >> 2) * 1.8 + (k % 2) * .5 }; };
let estavaFora = false;
function aoMudarFase() {
  if (preso() && J.f === 'jogo' && N.espacoEm(jogador.pos.x, jogador.pos.z, 0)?.id !== 'pri') {
    const q = vaga(eu()); jogador.pos.set(q.x, 0, q.z); jogador.andar = 0; jogador.sobe = jogador.duto = jogador.faz = null; jogador.ocupado = false; jogador.rumo = Math.PI; cam.giro = 0; cam.foco.set(q.x, 1.4, q.z);
    avisar('Você foi preso. Dá para olhar pelo vidro até a partida acabar, mas ninguém ouve você.', 7000);
  }
  if (J.f === 'espera' && estavaFora) { sentar(); cam.giro = jogador.rumo + Math.PI; }
  if (J.f === 'espera') estavaFora = false; else if (J.f !== 'fim') estavaFora = fantasma() || preso();
  if (J.f !== 'espera' || R.emPartida(J)) { fecharTarefa(); jogador.faz = null; }
  faseFim = agoraS() + J.s; $('textoMesa').blur(); if (R.naMesa(J)) abrirFala(false);
  if (J.f === 'papel' || J.f === 'reuniao') { abrirFala(false); abrirMapa(false); irParaMesa(); $('conversa').replaceChildren(el('p', 'vazia', conversa_.texto ? 'A conversa aparece aqui.' : 'Toque nas frases para conversar.')); desenharFrases(); meuVoto = escolha = null; soltarVara(); $('movs').hidden = true; }
  if (J.f === 'jogo') { facaEm = agoraS() + (J.m === null && !J.e.length && J.p && J.r === null && primeira ? 10 : J.o.faca); botaoEm = agoraS() + R.ESPERA_BOTAO; poderEm = sabotarEm = agoraS() + (primeira ? 15 : R.ESPERA_SABOTAR); classeEm = agoraS() + R.INICIO_CLASSE; primeira = false; }
  $('classe').hidden = true;
  if (J.f === 'papel' || J.f === 'espera') robosNaBase();
  if (J.f === 'papel') { primeira = true; N.viajar(N.elevador.n, 0, 0, true); if (souDono) { Object.assign(carro, { v: carro.v + 1, x: -5.2, z: 4.7, rumo: .6, q: '', y: 0 }); enviado = ''; } if (gps) desmarcar(); }
  if (J.f === 'papel' && !J.j.includes(eu()) || J.f === 'jogo' && !J.j.includes(eu())) avisar('Partida em andamento. Você assiste e entra na próxima.', 5000);
  if (J.f === 'espera') { nomes.clear(); jogador.gesto = ''; }
  if (J.f === 'reuniao') for (const [f, v] of J.h) { $('conversa').querySelector('.vazia')?.remove(); const p = el('p', 'fato', `Pista: quem matou ${quem(v).nome} ${R.FATOS[f] ?? ''}`); $('conversa').append(p); }
  if (J.f === 'reuniao') for (const [f, v] of J.ex[eu()] ?? []) { $('conversa').querySelector('.vazia')?.remove(); $('conversa').append(el('p', 'fato', `Só você sabe: quem matou ${quem(v).nome} ${R.FATOS[f] ?? ''}`)); }
  desenharLista(); desenharPapel(); desenharMesa(); desenharFim(); mostrarSala(); vozNaFase();
}
let primeira = false;

// pedidos: qualquer um pede, só o dono decide
function pedir(t, a = '') {
  if (souDono) return decidir(eu(), t, a);
  pedidos = [...pedidos.slice(-3), { n: ++pedidoN, t, a, k: J.k }]; enviado = '';
}
const posDe = (id) => (id === eu() ? jogador.pos : /^r[0-2]$/.test(id) ? robos[id[1]].pos : outros.get(id)?.pos);
const linha = (a, b) => N.linha(a, b, N.andarDe(a.y ?? 0), N.andarDe(b.y ?? 0));
const TOPO_CAIXA = .895, naCaixa = (p) => N.andarDe(p.y) !== N.NO_DUTO && p.y - N.yDo(N.andarDe(p.y)) > .5; // está em cima de uma caixa
const noAlto = (x, z, a) => nave.armarios.find((q) => q.andar === a && Math.hypot(q.x - x, q.z - z) < .3) ?? null; // em cima de um armário
const altoPerto = (p, d = 2.15) => nave.armarios.filter((q) => q.andar === N.andarDe(p.y) && Math.hypot(q.x - p.x, q.z - p.z) < d).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] ?? null;
const chaoDe = (p) => { if (N.naCabine(p.x, p.z)) return [arred(p.x), 9.7, N.elevador.parado ? N.elevador.para : Math.min(3, N.andarDe(p.y))]; if (naCaixa(p)) { const q = { x: p.x + .02, z: p.z }; N.colidir(q, RAIO, N.andarDe(p.y)); return [arred(q.x), arred(q.z), N.andarDe(p.y)]; } if (N.andarDe(p.y) !== N.NO_DUTO) return [arred(p.x), arred(p.z), N.andarDe(p.y)]; const g = N.saidaPerto(p.x, p.z, 99); return [arred(g.x + g.nx), arred(g.z + g.nz), N.porId[g.e].andar]; }; // solto dentro do duto: cai na sala da grade mais perto
function decidir(id, t, a) {
  let Q = J;
  if (t === 'matar') {
    if (escondido(a)) return;
    const p = posDe(id), q = posDe(a), h = agoraS();
    if (!p || !q || Math.abs(p.y - q.y) > 1 || Math.hypot(p.x - q.x, p.z - q.z) > R.alcance(J) + 1.6 || h < (esperasFaca.get(id) ?? 0) - 1.5 || J.iv === id) return;
    { const S_ = R.segurou(J, id, a); if (S_) { esperasFaca.set(id, h + J.o.faca); return mudarPartida(S_); } } // o escudo gasta a faca de quem atacou
    const v = quem(a);
    const [cx, cz, ca] = N.andarDe(q.y) === N.NO_DUTO ? chaoDe(q) : [arred(q.x), arred(q.z), N.andarDe(q.y)]; // morto dentro do duto: o corpo cai na sala da grade
    Q = R.matar(J, id, a, [cx, cz, arred(a === eu() ? jogador.rumo : outros.get(a).rumo), Math.max(0, ANIMAIS.findIndex(([x]) => x === v.animal)), Math.max(0, Object.keys(CORES).indexOf(v.cor)), ca]);
    if (Q === J) return; horaMorte.set(a, h); if (Q.al && Q.al !== J.al) fimDe.al = h + R.ALARME;
    if (Q.f === 'jogo') { // pistas em volta do corpo
      const andar = ca; let base = R.levando(Q, a) ? R.soltar(Q, a, cx, cz, andar) : Q;
      Q = R.deixarPistas(base, a, R.escolherFatos(base, id, quem).map((f, n) => { const g = Math.random() * 6.28, c = { x: cx + Math.sin(g) * (1.3 + n * .5), z: cz + Math.cos(g) * (1.3 + n * .5) }; const alto = !n && Math.random() < .3 ? altoPerto({ x: cx, z: cz, y: N.yDo(andar) }, 9) : null; if (alto) return [f, arred(alto.x), arred(alto.z), andar]; N.colidir(c, RAIO, andar); return [f, arred(c.x), arred(c.z), andar]; })); // às vezes uma pista fica no alto de um armário
    }
    esperasFaca.set(id, h + J.o.faca);
    for (const b of bonecos) if (b.id !== a && b.id !== id && !J.d.includes(b.id) && !J.i.includes(b.id) && Math.hypot(b.x - q.x, b.z - q.z) < 6 && linha(b, q) && R.parece(J, id) !== b.id) testemunhas.set(b.id, R.parece(J, id)); // o disfarce engana quem viu
  } else if (t === 'reunir') {
    const p = posDe(id); if (!a && (agoraS() < botaoEm - 1.5 || !p || N.andarDe(p.y) || Math.hypot(p.x, p.z) > 5)) return; // o botão fica na mesa
    const c = a ? J.c.find((x) => x[0] === a) : null, o_ = c && pontoCorpo(c);
    if (a && (!c || !p || N.andarDe(p.y) !== N.andarDe(o_.y) || Math.hypot(p.x - o_.x, p.z - o_.z) > R.VER_CORPO + 1.6)) return;
    let base = J; for (const g of J.g) if (g[5] && g[5] !== 'carro') { const o = posDe(g[5]); if (o) base = R.soltar(base, g[5], ...chaoDe(o)); }
    for (const r of J.rs) if (r[3] && r[3] !== 'carro') { const o = posDe(r[3]); if (o) base = R.largarRadio(base, r[3], ...chaoDe(o)); }
    for (const c of J.cx) if (c[0] && c[0] !== 'carro') { const o = posDe(c[0]); if (o) { const [x, z, an] = chaoDe(o), q = { x, z }; N.colidir(q, .56, an); base = R.largarCaixa(base, c[0], arred(q.x), arred(q.z), an); } }
    Q = R.reunir(base, id, a || null); if (Q === base) return; votos = new Map(); suspeitas.clear(); guardarLugares(o_);
  } else if (t === 'disfarce') {
    if (agoraS() < (esperasClasse.get(id) ?? 0) - 1.5) return; Q = R.disfarcar(J, id, a); if (Q === J) return; disfarceFim = agoraS() + R.DISFARCE; esperasClasse.set(id, disfarceFim + R.ESPERA_CLASSE.dis);
  } else if (t === 'radar' || t === 'escudo' || t === 'sumir') {
    const h = agoraS(), c = { radar: 'rad', escudo: 'prt', sumir: 'cam' }[t], k = { rad: 'rd', prt: 'es', cam: 'iv' }[c]; if (h < (esperasClasse.get(id) ?? 0) - 1.5 || (c === 'cam' && carro.q === id)) return;
    Q = c === 'rad' ? R.usarRadar(J, id, a) : c === 'prt' ? R.proteger(J, id, a) : R.sumir(J, id); if (Q === J) return; fimDe[k] = h + R.DURA[c]; esperasClasse.set(id, fimDe[k] + R.ESPERA_CLASSE[c]);
  } else if (t === 'examinar') {
    const p = posDe(id), c = J.c.find((x) => x[0] === a), o_ = c && pontoCorpo(c); if (!c || !p || N.andarDe(p.y) !== N.andarDe(o_.y) || Math.hypot(p.x - o_.x, p.z - o_.z) > R.VER_CORPO + 1.6) return;
    Q = R.examinar(J, id, a, quem, Math.round(agoraS() - (horaMorte.get(a) ?? agoraS())));
  } else if (t === 'sabotar') {
    const [tipo, sala] = String(a).split(':'), e = N.porId[sala]; if (agoraS() < sabotarEm - 1.5 || (tipo === 'grav' && (!e?.sala || e.fechada || e.fora))) return;
    Q = R.sabotar(J, id, tipo, tipo === 'grav' ? sala : '');
  } else if (t === 'consertar') {
    const p = posDe(id), c = consertos().filter((q) => q.parte === Number(a)); if (!p || !c.some((q) => q.andar === N.andarDe(p.y) && Math.hypot(q.x - p.x, q.z - p.z) < 3)) return;
    Q = R.consertar(J, id, Number(a));
  } else if (t === 'tarefa') {
    const T = TAREFAS[a], p = posDe(id); if (!T || !p || N.andarDe(p.y) !== N.porId[T.sala].andar || Math.hypot(p.x - T.x, p.z - T.z) > 3 || emFogo(T.sala)) return;
    Q = R.tarefa(J, id, Number(a));
  } else if (t === 'pegar') {
    const g = J.g.find((x) => x[0] === Number(a)), p = posDe(id); if (!g || !p || N.andarDe(p.y) !== g[4] || Math.hypot(p.x - g[2], p.z - g[3]) > 3 || (noAlto(g[2], g[3], g[4]) && !naCaixa(p))) return;
    Q = R.pegar(J, id, g[0]);
  } else if (t === 'soltaralto') {
    const p = posDe(id), o = p && naCaixa(p) && altoPerto(p, 2.6); if (o && !J.g.some((g) => g[5] === '' && noAlto(g[2], g[3], g[4]) === o)) Q = R.soltar(J, id, arred(o.x), arred(o.z), o.andar);
  } else if (t === 'soltar') {
    const p = posDe(id); if (p) Q = R.soltar(J, id, ...chaoDe(p));
  } else if (t === 'entregar') Q = R.entregar(J, id, a);
  else if (t === 'guardar' || t === 'tirar') {
    const p = posDe(id); if (!p || N.andarDe(p.y) !== N.carro.andar || Math.hypot(p.x - carro.x, p.z - carro.z) > 3.5) return;
    Q = t === 'guardar' ? R.guardar(J, id) : R.tirar(J, id);
  } else if (t === 'analisar') {
    const p = posDe(id); if (!p || N.andarDe(p.y) || Math.hypot(p.x - LABORATORIO.x, p.z - LABORATORIO.z) > 3) return;
    Q = R.analisar(J, id);
  } else if (t === 'destruir') Q = R.destruir(J, id);
  else if (t === 'extintor') { const x = EXTINTORES[a], p = posDe(id), o = x && lugarExt(x); if (!o || !p || N.andarDe(p.y) !== o.andar || Math.hypot(p.x - o.x, p.z - o.z) > 3) return; Q = R.pegarExtintor(J, id, x.i); }
  else if (t === 'largarext') { const p = posDe(id); if (p) Q = R.largarExtintor(J, id, ...chaoDe(p)); }
  else if (t === 'apagarfogo') { const f = J.fo.find((q) => q[0] === a), p = posDe(id); if (!f || !p || N.andarDe(p.y) !== N.porId[f[0]].andar || Math.hypot(p.x - f[1], p.z - f[2]) > 5 || (!R.extintorDe(J, id) && !/^b/.test(id))) return; Q = R.apagarFogo(J, id, a); }
  else if (t === 'caixa') { const o = lugarCaixa(Number(a)), p = posDe(id); if (!o || !p || N.andarDe(p.y) !== o.andar || Math.hypot(p.x - o.x, p.z - o.z) > 3) return; Q = R.pegarCaixa(J, id, Number(a)); }
  else if (t === 'largarcaixa') { const p = posDe(id); if (!p) return; const r = id === eu() ? jogador.rumo : outros.get(id)?.rumo ?? 0, [x, z, an] = chaoDe(p), q = { x: x + Math.sin(r) * DIST_CAIXA, z: N.naCabine(p.x, p.z) ? 9.6 : z + Math.cos(r) * DIST_CAIXA }; N.colidir(q, .5, an); Q = R.largarCaixa(J, id, arred(q.x), arred(q.z), an); }
  else if (t === 'carro') {
    const [acao, quem_] = String(a).split(':'), p = posDe(id); if (acao === 'descer') Q = R.descer(J, id);
    else {
      if (!p || N.andarDe(p.y) !== N.carro.andar || Math.hypot(p.x - carro.x, p.z - carro.z) > (acao === 'corpo' ? 5 : 3.8) || (acao === 'subir' && carro.q === id)) return;
      if (acao === 'corpo') { const c = J.c.find((q) => q[0] === quem_), o = c && pontoCorpo(c); if (!o || N.andarDe(o.y) !== N.carro.andar || Math.hypot(o.x - p.x, o.z - p.z) > 4) return; Q = R.corpoNoCarro(J, id, quem_); }
      else if (acao === 'tirarcorpo') { const [x, z, an] = chaoDe({ x: carro.x + Math.cos(carro.rumo) * 1.5, z: carro.z - Math.sin(carro.rumo) * 1.5, y: carro.y }), q = { x, z }; N.colidir(q, RAIO, an); Q = R.tirarCorpo(J, id, arred(q.x), arred(q.z), an); }
      else Q = { ext: () => R.extintorNoCarro(J, id), tirarext: () => R.tirarExtintor(J, id), caixa: () => R.caixaNoCarro(J, id), tirarcaixa: () => R.pegarCaixa(J, id, R.caixaDe(J, 'carro')), subir: () => R.subir(J, id) }[acao]?.() ?? J;
    }
  }
  else if (t === 'armario') { const x = nave.armarios[a], p = posDe(id); if (!x || !p || N.andarDe(p.y) !== x.andar || Math.hypot(p.x - x.fx, p.z - x.fz) > 2.6) return; Q = R.abrirArmario(J, id, x.i); }
  else if (t === 'radio') {
    const [n, acao] = String(a).split(':'), i = Number(n), p = posDe(id), o = lugarRadio(i); if (!o || !p || !R.podeMandar(J, id)) return;
    const chefe = id === eu() && J.f === 'espera', aqui = N.andarDe(p.y) === o.andar && Math.hypot(o.x - p.x, o.z - p.z) < 3.8; if (!aqui && !(chefe && ['liga', 'desliga', 'proxima'].includes(acao))) return;
    if (['liga', 'desliga', 'proxima'].includes(acao)) Q = R.radio(J, i, acao, MUSICAS.length); else if (acao === 'pegar') Q = R.pegarRadio(J, id, i);
  } else if (t === 'largarradio') {
    const p = posDe(id); if (!p) return; const r = id === eu() ? jogador.rumo : outros.get(id)?.rumo ?? 0, [x, z, an] = chaoDe(p), q = { x: x + Math.sin(r) * .75, z: z + Math.cos(r) * .75 }; N.colidir(q, .35, an); Q = R.largarRadio(J, id, arred(q.x), arred(q.z), an, arred(r));
  } else if (t === 'radiocarro') { const p = posDe(id); if (!p || N.andarDe(p.y) !== N.carro.andar || Math.hypot(p.x - carro.x, p.z - carro.z) > 3.5) return; Q = R.radioNoCarro(J, id); }
  else if (t === 'acender') { if (Object.hasOwn(N.porId, a)) Q = R.acender(J, id, a); }
  else if (t === 'robo') {
    const [i, tipo, sala] = String(a).split(':'), r = robos[i], p = posDe(id), e = Object.hasOwn(N.porId, sala) ? N.porId[sala] : null, k = R.ORDENS.indexOf(tipo);
    if (!r || !p || !e?.sala || e.fechada || e.fora || !N.abertos.has(e.andar) || k < 1 || !R.podeMandar(J, id) || !roboLivre(r)) return;
    if (N.andarDe(p.y) !== r.andar || Math.hypot(p.x - r.pos.x, p.z - r.pos.z) > 4) { if (J.cl[id] !== 'pro' || J.d.includes(id) || J.f !== 'jogo' || agoraS() < (esperasClasse.get(id) ?? 0) - 1.5) return; esperasClasse.set(id, agoraS() + R.ESPERA_CLASSE.pro); } // o Programador manda de longe
    const ligado = r.tipo; Object.assign(r, { tipo: k, alvo: sala, etapa: ligado ? 1 : 0, t: 0, rota: null, espera: 0 }); enviado = ''; return;
  } else if (t === 'desligar') {
    const r = robos[a], p = posDe(id); if (!r || !p || !r.tipo || r.etapa === 5 || !R.podeMandar(J, id) || N.andarDe(p.y) !== r.andar || Math.hypot(p.x - r.pos.x, p.z - r.pos.z) > 3.2) return;
    Object.assign(r, { etapa: 5, t: 0, rota: null }); enviado = ''; Q = largarCarga(r);
  }
  else if (t === 'voto') {
    Q = R.votou(J, id);
    if (Q === J) return;
    votos.set(id, String(a));
    if (R.vivos(Q).every((x) => Q.z.includes(x))) Q = R.contar(Q, votos);
  }
  if (Q !== J) mudarPartida(Q);
}
function rodarPartida(dt) {
  const h = performance.now();
  // voltou de uma pausa longa (tela apagada): primeiro escuta, depois manda
  if (h - ultimoPasso > 3000) { desde = h; faseFim = Math.max(faseFim, h / 1000 + 3); }
  ultimoPasso = h;
  const b = Math.floor(h / 2500); if (b !== batida) batida = b;
  for (const o of pessoas()) {
    const l = Array.isArray(o.cru?.q) ? o.cru.q.slice(-4) : [], novos = [];
    if (o.pedidoN === undefined) { o.pedidoN = Math.max(0, ...l.map((r) => num(r?.n, 0, 1e9))); continue; }
    for (const r of l) if (r && num(r.n, 0, 1e9) > o.pedidoN && r.k === J.k) novos.push(r);
    o.pedidoN = Math.max(o.pedidoN, ...l.map((r) => num(r?.n, 0, 1e9)));
    if (souDono) for (const r of novos) decidir(o.id, String(r.t), String(r.a ?? ''));
  }
  const sou = !online && !menu && rede.estado !== 'ligando' && rede.estado !== 'fora' && dono() === eu() && h - desde > (outros.size || rede.estado === 'junto' ? 2500 : 0);
  if (sou !== souDono) {
    souDono = sou; enviado = ''; for (const r of robos) { r.rota = null; r.t = 0; delete r.quer; }
    if (sou) {
      bonecos = [...outros.values()].filter((o) => o.bot).map((o) => ({ ...criarBoneco(o.id, o.animal, o.cor, o.nome), x: o.pos.x, y: N.yDo(N.andarDe(o.pos.y)), z: o.pos.z, andar: N.andarDe(o.pos.y), rumo: o.rumo, vezes: o.quer?.[1] ?? 0, i: o.recado }));
      const f = agoraS() + J.o.faca; esperasFaca = new Map(J.i.map((x) => [x, f])); votos = new Map(); ausentes.clear();
      if (J.f === 'votos' && J.z.length) mudarPartida({ ...J, v: J.v + 1, z: [] });
    } else bonecos = [];
    if (sou && J.f === 'espera') { const m = Number(ler('nave-musicas-6', '')) | 0, o = primeiraVez ? lerRegras(J.o) : { ...J.o }; primeiraVez = false; if (m > 0) o.mus = m; if (JSON.stringify(o) !== JSON.stringify(J.o)) mudarPartida({ ...J, v: J.v + 1, o }); }
    mostrarSala(); if (J.f === 'fim') desenharFim();
  }
  if (souDono) { comandar(dt); } 
  desenharRelogio(); desenharAlarme(); desenharPoder(); desenharClasse();
  if (mostrado !== local) mostrarSala();
  if (!$('mapa').hidden) desenharMapa(); desenharMini();
}
function comandar(dt) {
  const h = agoraS();
  if (J.f !== 'espera' && h >= faseFim && J.f !== 'jogo') {
    const ia = J.f; mudarPartida(R.avancar(J, votos));
    if (J.f === 'jogo') { esperasFaca = new Map(J.i.map((x) => [x, facaEm])); esperasClasse = new Map(Object.keys(J.cl).map((x) => [x, h + R.INICIO_CLASSE])); if (ia === 'papel') horaMorte.clear(); }
    if (ia === 'reuniao') votos = new Map();
  }
  if (J.df && h > disfarceFim) mudarPartida(R.tirarDisfarce(J));
  for (const k in fimDe) if (J[k] && (h > fimDe[k] || (k === 'iv' && (!R.maosLivres(J, J.iv) || carro.q === J.iv)))) mudarPartida(R.acabou(J, k));
  if (J.x?.[1] === 'oxi' && h > sabFim) mudarPartida(J.f === 'espera' ? { ...J, v: J.v + 1, x: null } : R.estourar(J));
  mandarBombeiros(h); if (J.pg && J.pg !== eu() && !outros.has(J.pg)) mudarPartida(R.descer(J, J.pg));
  J.rs.forEach((r, i) => { const c = relogioRadio[i]; if (!r[1]) return; if (c.v !== r[0]) { c.v = r[0]; c.t = h; } else if (h - c.t > (MUSICAS[r[2]]?.dura ?? 90)) mudarPartida(R.radio(J, i, 'proxima', MUSICAS.length)); });
  // quem saiu da sala conta como fora da partida depois de um tempo
  if (R.emPartida(J)) for (const id of R.vivos(J)) {
    const o = outros.get(id);
    if (id === eu() || (o && (o.bot || performance.now() - o.visto < AUSENTE))) { ausentes.delete(id); continue; }
    if (!ausentes.has(id)) ausentes.set(id, h); else if (h - ausentes.get(id) > 8) { ausentes.delete(id); mudarPartida(R.sair(J, id)); }
  }
  // boneco morto termina as tarefas aos poucos, para não travar a tripulação
  if (J.f === 'jogo' && h > proximoMorto) { proximoMorto = h + 12; const b = bonecos.find((q) => J.d.includes(q.id) && !J.i.includes(q.id) && R.deles(J, q.id).some((k) => !((J.t[q.id] >> k) & 1))); if (b) { const n = R.deles(J, b.id).find((k) => !((J.t[b.id] >> k) & 1)); mudarPartida(R.tarefa(J, b.id, n)); } }
  moverBonecos(dt); for (const r of robos) mandarRobo(r, dt);
}
let proximoMorto = 0; const AUSENTE = 45000;

// bonecos de treino: andam, denunciam, votam e podem ser impostores
const NOMES_BOT = ['Pipoca', 'Faísca', 'Cometa', 'Bolacha', 'Parafuso', 'Biscoito', 'Sucata', 'Foguete', 'Bigode', 'Pudim', 'Turbina', 'Mochi', 'Pitanga'];
const criarBoneco = (id, animal, c, nome) => ({ id, animal, cor: c, nome, x: 0, y: 0, z: 0, andar: 0, sobe: null, rota: [], fazT: -1, vaiT: -1, fingiu: 0, rumo: 0, anim: 'Parado', vezes: 0, ritmo: 1, alvo: null, pausa: Math.random() * 2, preso: 0, i: 0, x_: '', denuncia: 0, votaEm: 0 });
const resumoBoneco = (b) => [b.id, b.animal, b.cor, b.nome, [arred(b.x), arred(b.z), arred(Math.atan2(Math.sin(b.rumo), Math.cos(b.rumo))), arred(b.y)], [b.anim, b.vezes, arred(b.ritmo)], { i: b.i, x: b.x_ }];
const animarBoneco = (b, a, ritmo = 1) => { if (b.anim !== a) { b.anim = a; b.vezes++; b.ritmo = ritmo; } };
function ajustarBonecos() {
  const quer = Math.min(J.o.bot, LIMITE - 1 - pessoas().length);
  if (R.emPartida(J)) return;
  while (bonecos.length > quer) bonecos.pop();
  while (bonecos.length < quer) {
    const n = bonecos.length, usadas = new Set([cor, ...[...outros.values()].map((o) => o.cor), ...bonecos.map((b) => b.cor)]);
    // usa só animais já baixados, para não gastar internet
    const lista = [...modelos.keys()].filter((k) => ANIMAIS.some(([x]) => x === k)), l = lugar(n);
    bonecos.push({ ...criarBoneco(`b${n}`, lista[n % lista.length] ?? escolhido, Object.keys(CORES).find((c) => !usadas.has(c)) ?? 'branco', NOMES_BOT[n]), x: l.x * 1.3, z: l.z * 1.3, rumo: l.rumo });
  }
  const presas = new Set([cor, ...pessoas().map((o) => o.cor)]);
  for (const b of bonecos) { if (presas.has(b.cor)) b.cor = Object.keys(CORES).find((c) => !presas.has(c)) ?? b.cor; presas.add(b.cor); }
}
const falaBoneco = (b, x) => { b.i++; b.x_ = x; };
function moverBonecos(dt) {
  ajustarBonecos();
  const h = agoraS(), mesa = R.naMesa(J) || J.f === 'papel';
  for (const b of bonecos) {
    const morto = J.f !== 'espera' && J.d.includes(b.id);
    if (mesa) {
      const l = lugar(Math.max(0, J.j.indexOf(b.id)));
      if (!morto || (J.f === 'resultado' && J.r?.x === b.id)) { b.x = l.x; b.z = l.z; b.y = 0; b.andar = 0; b.sobe = null; b.rota = []; b.rumo = l.rumo; animarBoneco(b, 'Parado'); b.alvo = null; b.pausa = 1 + Math.random() * 3; b.denuncia = 0; b.fazT = b.vaiT = -1; if (J.f === 'papel') b.fingiu = 0; }
      if (J.f === 'reuniao') { b.votaEm = 0; if (b.sorteP !== J.p) { b.sorteP = J.p; b.sorte = Math.random(); } const s = testemunhas.get(b.id); if (s && !morto && !b.contou && h > faseFim - 24) { b.contou = true; falaBoneco(b, `Foi ${quem(s).nome}! Eu vi!`); } else if (!s && !morto && !b.contou && h > faseFim - J.s * (.25 + .5 * b.sorte)) { b.contou = true; palpite(b); } }
      if (J.f === 'votos' && !morto && !J.z.includes(b.id)) {
        if (!b.votaEm) b.votaEm = h + 4 + Math.random() * 12;
        else if (h > b.votaEm) {
          decidir(b.id, 'voto', votoDoBoneco(b));
          if (J.f !== 'votos') break;
        }
      }
      if (J.f === 'resultado') { b.contou = false; testemunhas.delete(b.id); }
      continue;
    }
    if (J.f === 'fim') { animarBoneco(b, 'Parado'); continue; }
    if (morto && J.y.includes(b.id) && J.f === 'jogo') { const q = vaga(b.id); if (Math.hypot(b.x - q.x, b.z - q.z) > 2.5) { b.x = q.x; b.z = q.z; b.y = 0; b.andar = 0; b.rumo = Math.PI; b.sobe = null; b.rota = []; } b.rumo += dt * .25 * (b.id.charCodeAt(1) % 2 ? 1 : -1); animarBoneco(b, 'Gravidade_Zero'); continue; }
    if (morto) continue;
    if (b.cai > 0) { b.cai -= dt; animarBoneco(b, b.cai > 1.5 ? 'Cair_no_Chao' : 'Levantar'); if (b.cai <= 0) { animarBoneco(b, 'Parado'); b.pausa = .5; } continue; }
    if (b.sobe) { andarNaEscada(b, dt, (r) => { b.rumo += difAng(b.rumo, r) * (1 - Math.exp(-dt * 9)); }, (a, r) => animarBoneco(b, a, r)); continue; }
    if (J.f === 'jogo') {
      const vivosAgora = R.vivos(J);
      if (J.i.includes(b.id)) {
        if (!J.x && h > sabotarEm + 4 && Math.random() < dt * .045) { const ss = N.ESPACOS.filter((e) => e.sala && !e.fechada && !e.fora && N.abertos.has(e.andar)), t = ['luz', 'oxi', 'grav'][Math.floor(Math.random() * 3)]; decidir(b.id, 'sabotar', `${t}:${t === 'grav' ? ss[Math.floor(Math.random() * ss.length)].id : ''}`); }
        if (h > (esperasFaca.get(b.id) ?? 0) + 2) {
          const v = vivosAgora.filter((x) => !J.i.includes(x) && !escondido(x)).map((x) => ({ x, p: posDe(x) })).filter((q) => q.p).sort((q, r) => Math.hypot(q.p.x - b.x, q.p.z - b.z) - Math.hypot(r.p.x - b.x, r.p.z - b.z))[0];
          const olhos = vivosAgora.filter((x) => x !== b.id && x !== v?.x && !J.i.includes(x) && posDe(x) && Math.hypot(posDe(x).x - b.x, posDe(x).z - b.z) < 6 && linha(posDe(x), b)).length;
          const pressa = h - esperasFaca.get(b.id);
          if (v && Math.hypot(v.p.x - b.x, v.p.z - b.z) < R.alcance(J) && linha(b, v.p) && (olhos === 0 || (olhos === 1 && pressa > 15) || pressa > 35)) {
            b.rumo = Math.atan2(v.p.x - b.x, v.p.z - b.z); b.anim = 'Facada'; b.vezes++; b.ritmo = 1; b.pausa = 1; b.alvo = null;
            decidir(b.id, 'matar', v.x);
            if (J.f !== 'jogo') break;
            continue;
          }
          if (v && pressa > 8 && linha(b, v.p)) { b.alvo = { x: v.p.x, z: v.p.z }; b.rota = []; }
        }
      } else {
        const c = J.c.find((q) => { const o = pontoCorpo(q); return Math.hypot(o.x - b.x, o.z - b.z) < (q[7] ? 2.6 : 5.5) && linha(b, o); }), cp = c && pontoCorpo(c);
        if (c && !b.denuncia) b.denuncia = h + 1.5 + Math.random() * 3;
        if (!c) b.denuncia = 0;
        else if (h > b.denuncia) {
          b.alvo = { x: cp.x, z: cp.z }; b.rota = []; b.pausa = 0;
          if (Math.hypot(cp.x - b.x, cp.z - b.z) < R.VER_CORPO) { decidir(b.id, 'reunir', c[0]); if (J.f !== 'jogo') break; }
        }
      }
    }
    if (b.pausa > 0) {
      b.pausa -= dt; if (b.anim !== 'Facada' && !(b.fazT >= 0) && !b.fazC && !b.fazF) animarBoneco(b, 'Parado');
      if (b.pausa <= 0 && b.fazF) { const f = b.fazF; b.fazF = null; decidir(b.id, 'apagarfogo', f); }
      if (b.pausa <= 0 && b.fazC) { const c = b.fazC; b.fazC = null; if (J.x?.[0] === c.n) { decidir(b.id, 'consertar', String(c.parte)); if (J.x) chamarBonecos(); } }
      if (b.pausa <= 0 && b.fazT >= 0) { const n = b.fazT; b.fazT = -1; b.fingiu |= 1 << n; if (J.f === 'jogo') { decidir(b.id, 'tarefa', String(n)); if (J.f !== 'jogo') break; } }
      continue;
    }
    if (!b.alvo) {
      if (!b.rota.length) { // escolhe uma sala qualquer e um canto livre dela
        const falta = J.f === 'jogo' ? R.deles(J, b.id).filter((n) => !(((J.i.includes(b.id) ? b.fingiu : J.t[b.id]) >> n) & 1)) : []; b.vaiT = -1;
        if (falta.length && Math.random() < .6) { b.vaiT = falta[Math.floor(Math.random() * falta.length)]; const T = TAREFAS[b.vaiT]; b.rota = N.rota({ x: b.x, z: b.z, andar: b.andar }, { x: T.x, z: T.z, andar: N.porId[T.sala].andar }); }
        else if (J.f === 'jogo' && Math.random() < .22 && robos.some(roboLivre)) { const r = robos.filter(roboLivre)[0]; b.rota = N.rota({ x: b.x, z: b.z, andar: b.andar }, { x: 14.1, z: VAGAS[r.i], andar: 1 }); } // vai mandar em um robô
        else {
        const salas = N.ESPACOS.filter((e) => e.sala && !e.fechada && N.abertos.has(e.andar)), e = salas[Math.floor(Math.random() * salas.length)], q = { x: e.x0 + 1 + Math.random() * (e.x1 - e.x0 - 2), z: e.z0 + 1 + Math.random() * (e.z1 - e.z0 - 2) };
        N.colidir(q, RAIO, e.andar); b.rota = N.rota({ x: b.x, z: b.z, andar: b.andar }, { ...q, andar: e.andar });
        }
      }
      const q = b.rota.shift();
      if (!q) { b.pausa = 1; continue; }
      if (q.escada !== undefined) { b.sobe = sobeDe(q.escada, b.andar, q.para, b.x, b.z); b.contorna = null; continue; }
      if (q.porta !== undefined) { const p = N.PORTAS[q.porta]; if (!N.aberta(p)) { p.n++; b.pausa = 1.3; } continue; }
      b.alvo = q; b.preso = 0; b.contorna = null;
    }
    const dx = b.alvo.x - b.x, dz = b.alvo.z - b.z, d = Math.hypot(dx, dz);
    if (d < .4) { b.alvo = null; b.tentativas = 0; if (!b.rota.length) { b.pausa = 1 + Math.random() * 5; { const r = robos.find((q) => roboLivre(q) && q.andar === b.andar && Math.hypot(q.pos.x - b.x, q.pos.z - b.z) < 3.6); if (r && J.f === 'jogo' && Math.random() < .5) { const ss = N.ESPACOS.filter((e) => e.sala && !e.fechada && !e.fora && N.abertos.has(e.andar)); decidir(b.id, 'robo', `${r.i}:${J.i.includes(b.id) ? ['luz', 'portas', 'corpo', 'pista', 'fogo'][Math.floor(Math.random() * 5)] : 'pista'}:${ss[Math.floor(Math.random() * ss.length)].id}`); } } if (b.vaiF && emFogo(b.vaiF)) { const f = J.fo.find((q) => q[0] === b.vaiF); b.fazF = b.vaiF; b.pausa = 5; b.rumo = Math.atan2(f[1] - b.x, f[2] - b.z); animarBoneco(b, 'Consertar'); } b.vaiF = null; if (b.vaiC && J.x?.[0] === b.vaiC.n) { b.fazC = b.vaiC; b.pausa = 4; b.rumo = b.vaiC.rumo; animarBoneco(b, b.vaiC.anim); } b.vaiC = null; if (b.vaiT >= 0) { const T = TAREFAS[b.vaiT]; b.fazT = b.vaiT; b.vaiT = -1; b.pausa = 6; b.rumo = T.rumo; animarBoneco(b, T.anim); } } continue; }
    if (b.preso > .35) { // bateu em algo: contorna por um lado, depois pelo outro
      b.preso = 0; b.tentativas = (b.tentativas || 0) + 1;
      if (b.tentativas > 4) { const c = CAIXAS.find((q) => { const o = lugarCaixa(q.i); return o && o.andar === b.andar && Math.hypot(o.x - b.x, o.z - b.z) < 1.5; }); if (c && J.cx[c.i][3] >= 0) { b.tentativas = 0; empurrarCaixa(c.i, b); } } // caixa no caminho: empurra
      if (b.tentativas > 9) { b.alvo = null; b.rota = []; b.tentativas = 0; continue; }
      b.contorna = { s: Math.ceil(b.tentativas / 2) % 2 ? 1 : -1, t: .5 + b.tentativas * .15 };
    }
    let a = Math.atan2(dx, dz);
    if (b.contorna) { a += b.contorna.s * 1.45; b.contorna.t -= dt; if (b.contorna.t <= 0) b.contorna = null; }
    b.rumo += difAng(b.rumo, a) * (1 - Math.exp(-dt * 9));
    const ax = b.x, az = b.z, p = { x: b.x + Math.sin(a) * ANDAR.vel * RAPIDEZ() * dt, z: b.z + Math.cos(a) * ANDAR.vel * RAPIDEZ() * dt };
    N.colidir(p, RAIO, b.andar); b.x = p.x; b.z = p.z;
    b.preso = Math.hypot(b.x - ax, b.z - az) < ANDAR.vel * RAPIDEZ() * dt * .35 ? b.preso + dt : Math.max(0, b.preso - dt);
    animarBoneco(b, 'Andar', ANDAR.ritmo);
  }
  relogioBots += dt;
  if (relogioBots > .08) {
    relogioBots = 0;
    const tem = new Set(bonecos.map((b) => b.id));
    for (const o of [...outros.values()]) if (o.bot && !tem.has(o.id)) tirarOutro(o);
    for (const b of bonecos) { const r = resumoBoneco(b); atualizarOutro(b.id, { bot: true, t: 1e14, an: r[1], c: r[2], n: r[3], p: r[4], a: r[5], m: r[6], h: batida }); }
  }
}
let relogioBots = 0;

// corpos e fantasmas
function arrumarCorpos() {
  const tem = new Set(J.c.map((c) => c[0]));
  for (const [id, c] of corpos) if (!tem.has(id)) { cena.remove(c.grupo); largar(c.corpo); corpos.delete(id); }
  for (const [id, x, z, r, a, k, w] of J.c) {
    if (corpos.has(id)) continue;
    const c = { grupo: new THREE.Group(), x: num(x, -26, 26), z: num(z, -27, 17), y: N.yDo(w), andar: [0, 1, 2, 3].includes(w) ? w : 0, corpo: null, mix: null }; corpos.set(id, c);
    c.grupo.position.set(c.x, c.y, c.z); c.grupo.rotation.y = num(r, -7, 7); cena.add(c.grupo);
    boneco((ANIMAIS[a] ?? ANIMAIS[0])[0]).then((b) => {
      if (corpos.get(id) !== c) return largar(b.corpo);
      Object.assign(c, b); c.grupo.add(b.corpo); trocarCor(b.corpo, Object.values(CORES)[k] ?? CORES.branco);
      tocarEm(c, 'Morrer', { umaVez: true });
    }).catch((e) => console.warn('corpo não carregou', e));
  }
}
function assombrar(corpo, v) {
  corpo.traverse((m) => { if (m.isMesh) { m.material.transparent = v; m.material.opacity = v ? .42 : 1; m.castShadow = !v; m.material.needsUpdate = true; } });
}
// ---------- lanternas: a minha e a da pessoa mais perto iluminam de verdade; as outras mostram só o facho
let lanterna = false;
const lanternaVale = () => lanterna && !menu && !fantasma() && !preso() && !travado() && !jogador.armario;
const breuEm = (e, y) => (J.x?.[1] === 'luz' && y < N.TOPO - 2) || (!!e && J.l.includes(e.id));
function trocarLanterna() { if (menu || fantasma() || preso() || travado()) return; lanterna = !lanterna; if (!jogador.ocupado && !lanterna && /^Lanterna/.test(jogador.atual)) tocar('Parado', { transicao: .2 }); if (lanterna) jogador.gesto = ''; enviado = ''; }
$('btLuz').addEventListener('click', trocarLanterna);
const refletores = [0, 1].map(() => { const l = new THREE.SpotLight(0xfff0cf, 0, 19, .52, .55, .9); cena.add(l, l.target); return l; });
const fachoTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, 'rgba(255,240,205,.3)'); q.addColorStop(.35, 'rgba(255,240,205,.1)'); q.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = q; g.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c); })();
const moldeLanterna = (() => {
  const g = new THREE.Group(), t = (r1, r2, l, cor_, z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, l, 14), new THREE.MeshStandardMaterial({ color: cor_, roughness: .5 })); m.rotation.x = Math.PI / 2; m.position.z = z; g.add(m); };
  t(.042, .042, .26, 0x2c3a40, 0); t(.075, .045, .09, 0xff8a1f, .16); const v = new THREE.Mesh(new THREE.CircleGeometry(.066, 16), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false })); v.position.z = .207; g.add(v);
  const f = new THREE.ConeGeometry(1.25, 5, 22, 1, true); f.translate(0, -2.5, 0); f.rotateX(-Math.PI / 2); const c = new THREE.Mesh(f, new THREE.MeshBasicMaterial({ map: fachoTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); c.position.z = .2; g.add(c); g.userData.facho = c; return g;
})();
const lanternas = new Map(), maoV = new THREE.Vector3();
function moverLanternas() {
  const b = $('btLuz'), pode_ = !menu && !fantasma() && !preso() && !travado() && !jogador.armario, liga = lanternaVale(), breu = visao > .3; if (b.hidden === pode_) b.hidden = !pode_;
  b.classList.toggle('ligada', liga); b.classList.toggle('precisa', breu && !liga); if (b.getAttribute('aria-pressed') !== String(liga)) b.setAttribute('aria-pressed', String(liga));
  let perto_ = null, dp = 14; const usa = new Set();
  for (const o of [jogador, ...outros.values()]) {
    const eu_ = o === jogador, y = o.pos.y; o.luzLigada = eu_ ? liga : !ehAlma(o.id) && !o.armario && (o.bot ? J.f === 'jogo' && breuEm(N.espacoEm(o.pos.x, o.pos.z, N.andarDe(y), .6), y) : !!o.lanterna);
    if (!o.luzLigada || !o.grupo.visible || !o.corpo) continue; usa.add(o); let m = lanternas.get(o); if (!m) { m = moldeLanterna.clone(); m.userData.facho = m.children.at(-1); lanternas.set(o, m); cena.add(m); }
    const naMao = /^Lanterna/.test(o.atual) && o.corpo.getObjectByName('mixamorigRightHand'), s = Math.sin(o.rumo), c = Math.cos(o.rumo);
    if (naMao) { naMao.getWorldPosition(maoV); maoV.x += s * .06; maoV.z += c * .06; } else maoV.set(o.pos.x + s * .42 - c * .3, y + (N.andarDe(y) === N.NO_DUTO ? .55 : .8) + (o.alto || 0), o.pos.z + c * .42 + s * .3); // mãos ocupadas: presa no traje
    m.position.copy(maoV); m.rotation.set(.1, o.rumo, 0, 'YXZ'); m.visible = true; m.userData.facho.visible = visao > .15 && (!eu_ || cam.modo === 'cima'); const d = eu_ ? 99 : Math.hypot(o.pos.x - jogador.pos.x, o.pos.z - jogador.pos.z); if (d < dp && Math.abs(y - jogador.pos.y) < 2) { dp = d; perto_ = o; }
  }
  for (const [o, m] of lanternas) if (!usa.has(o)) { m.visible = false; if (o !== jogador && ![...outros.values()].includes(o)) { cena.remove(m); lanternas.delete(o); } }
  [usa.has(jogador) ? jogador : null, perto_].forEach((o, i) => { const l = refletores[i]; l.intensity = o ? 7 + 15 * visao : 0; if (!o) return; const m = lanternas.get(o).position, s = Math.sin(o.rumo), c = Math.cos(o.rumo); l.position.set(m.x + s * .25, m.y + .15, m.z + c * .25); l.target.position.set(m.x + s * 6, m.y - .35, m.z + c * 6); });
}

// ---------- Lendários: animação de quem fica parado, o gesto do botão e o que aparece junto
const lendaDe = (o) => (o.clipes?.some((c) => c.name === GESTO) ? o.corpo?.getObjectByProperty('isSkinnedMesh', true)?.name : ''), lendas = criarLendas({
  cena, som: (n, o, f) => { if (o === jogador) return menu ? 0 : Som.magia(n, f * .5); const [v, l] = chegada_(o.pos, 13); Som.magia(n, v * f * .6, l); },
  teto(o) { const p = o.pos, a = N.andarDe(p.y), e = N.espacoEm(p.x, p.z, a, .6); return !e || e.fora ? null : { y: N.yDo(a) + N.ALTURA, x0: e.x0, x1: e.x1, z0: e.z0, z1: e.z1 }; },
});
let gestoEm = 0, mexeuEm = performance.now();
for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { mexeuEm = performance.now(); if (jogador.gesto === OCIOSO) jogador.gesto = ''; }, true);
const podeGesto = () => { const j = jogador; return !menu && !j.ocupado && !travado() && !fantasma() && !preso() && !falando && !j.sobe && !j.duto && !j.caixa && !j.armario && !j.passageiro && !j.tombo && !j.ir && !tarefaAberta && j.andar !== N.NO_DUTO && carro.q !== eu() && R.maosLivres(J, eu()) && R.caixaDe(J, eu()) < 0 && !semPeso(eu(), j.pos) && !N.naCabine(j.pos.x, j.pos.z); };
$('btLenda').addEventListener('click', () => { const l = LENDAS[lendaDe(jogador)]; if (!l || !podeGesto() || agoraS() < gestoEm) return; gestoEm = agoraS() + ESPERA_GESTO; jogador.gesto = GESTO; tocar(GESTO, { umaVez: true, ritmo: l.ritmo, transicao: l.transicao }); });
function moverLendas(dt) {
  const j = jogador, n = lendaDe(j), l = LENDAS[n], b = $('btLenda'), v = !!l && !menu && !fantasma() && !preso() && !travado() && !j.armario && j.andar !== N.NO_DUTO; if (b.hidden === v) b.hidden = !v;
  if (v) { const f = Math.ceil(gestoEm - agoraS()), t = f > 0 ? String(f) : l.botao, s = b.lastElementChild; if (s.textContent !== t) s.textContent = t; b.disabled = f > 0; }
  if (l) {
    const a = j.acoes[j.atual], h = performance.now(); if (j.gesto === GESTO || j.gesto === OCIOSO) { mexeuEm = h; if (j.atual !== j.gesto || a && a.time >= a.getClip().duration - .06) j.gesto = ''; }
    else if (!/^(Lanterna_)?Parado$/.test(j.atual)) mexeuEm = h; else if (h - mexeuEm > (menu ? 12 : PARADO_DEMAIS) * 1000 && (menu || podeGesto())) { j.gesto = OCIOSO; tocar(OCIOSO, { umaVez: true, transicao: .35 }); }
  }
  lendas.passo(j, dt); for (const o of outros.values()) lendas.passo(o, dt); lendas.fim(dt);
}

// a faca só aparece na mão durante o golpe
let facaModelo = null;
baixar('Faca').then((g) => { facaModelo = g.scene; comSombra(facaModelo); }).catch((e) => console.warn('faca não carregou', e));
function segurarFaca(o) {
  const v = o.atual === 'Facada' && (o.acoes.Facada?.time ?? 9) < .94;
  if (v && facaModelo && o.corpo && !o.corpo.userData.faca) {
    const mao = o.corpo.getObjectByName('mixamorigRightHand'), f = facaModelo.clone();
    if (!mao) return;
    const e = new THREE.Vector3(); o.corpo.updateWorldMatrix(true, true); mao.getWorldScale(e);
    f.scale.setScalar(1.35 / e.x); f.position.set(...FACA.pos.map((q) => q / e.x)); f.rotation.set(...FACA.giro);
    mao.add(f); o.corpo.userData.faca = f;
  }
  if (o.corpo?.userData.faca) o.corpo.userData.faca.visible = v;
}
const FACA = { pos: [0, .1, .03], giro: [0, 0, 0] };

function alvoFaca() {
  if (!souImpostor() || J.f !== 'jogo' || J.iv === eu()) return null;
  let m = null, d = R.alcance(J);
  for (const id of R.vivos(J)) {
    const o = outros.get(id);
    if (!o || J.i.includes(id) || escondido(id)) continue;
    const q = Math.hypot(o.pos.x - jogador.pos.x, o.pos.z - jogador.pos.z) + Math.abs(o.pos.y - jogador.pos.y) * 3;
    if (q < d && enxerga(o.pos)) { d = q; m = o; }
  }
  return m;
}
$('btMatar').addEventListener('click', () => {
  const o = alvoFaca();
  if (!o || agoraS() < facaEm || jogador.ocupado || menu) return;
  jogador.rumo = Math.atan2(o.pos.x - jogador.pos.x, o.pos.z - jogador.pos.z);
  jogador.ocupado = true; jogador.gesto = ''; tocar('Facada', { umaVez: true, transicao: .06 });
  facaEm = agoraS() + J.o.faca; pedir('matar', o.id);
  setTimeout(() => { jogador.ocupado = false; if (jogador.atual === 'Facada') tocar('Parado', { transicao: .25 }); }, 950);
});

// ---------- GPS: marca um lugar no mapa e desenha a trilha no chão até lá
let gps = null, gpsEm = 0;
const TRILHA = 30, seta = new THREE.InstancedMesh((() => { const f = new THREE.Shape(); f.moveTo(0, .3); f.lineTo(.36, -.06); f.lineTo(.36, -.3); f.lineTo(0, .05); f.lineTo(-.36, -.3); f.lineTo(-.36, -.06); f.closePath(); const g = new THREE.ShapeGeometry(f); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); return g; })(), new THREE.MeshBasicMaterial({ color: 0xb04dff, transparent: true, opacity: .92, depthWrite: false, fog: false, side: THREE.DoubleSide }), TRILHA);
seta.frustumCulled = false; seta.visible = false; cena.add(seta);
const farol = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, 3.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xb04dff, transparent: true, opacity: .28, depthWrite: false, side: THREE.DoubleSide, fog: false })); farol.visible = false; cena.add(farol);
function marcarRota(d) { // d: {x, z, andar, nome, tarefa?, conserto?}
  gps = d; gpsEm = 0; atualizarGps(); if (gps && !gps.pontos) { avisar('Não há caminho até lá agora', 2200); gps = null; } desenharLista(); if (!$('mapa').hidden) desenharMapa();
}
function desmarcar() { gps = null; seta.visible = farol.visible = false; $('gps').hidden = true; desenharLista(); }
const marcarTarefa = (n) => { if (gps?.tarefa === n) return desmarcar(); const t = TAREFAS[n]; marcarRota({ x: t.x, z: t.z, andar: N.porId[t.sala].andar, nome: N.porId[t.sala].nome, tarefa: n }); };
function atualizarGps() { // refaz a rota se a pessoa saiu dela
  if (!gps || jogador.andar === N.NO_DUTO || jogador.sobe || !N.elevador.parado && N.naCabine(jogador.pos.x, jogador.pos.z)) return;
  const p = jogador.pos, carrinho = carro.q === eu(), semLuz = J.x?.[1] === 'luz', modo = `${carrinho}${semLuz}`; let i = -1, d = 2;
  if (gps.pontos && gps.modo === modo) gps.pontos.forEach((q, k) => { if (q.andar !== jogador.andar) return; const e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; i = k; } });
  if (i < 0) { const c = N.caminho({ x: p.x, z: p.z, andar: jogador.andar }, gps, { carrinho, semLuz }); gps.pontos = c?.pontos ?? null; gps.modo = modo; } else if (i > 0) gps.pontos = gps.pontos.slice(i);
}
const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), VZ = new THREE.Vector3(), V1 = new THREE.Vector3(1.5, 1, 1.9), V0 = new THREE.Vector3(0, 0, 0);
function desenharGps() {
  const v = !!gps && !menu && !travado() && !preso(); if ($('gps').hidden === v) $('gps').hidden = !v;
  if (!v) { seta.visible = farol.visible = false; return; }
  const h = performance.now(), p = jogador.pos;
  if (gps.tarefa !== undefined && !pendente(gps.tarefa)) return desmarcar();
  if (gps.nome === 'Extintor' && R.extintorDe(J, eu())) return desmarcar();
  if (gps.conserto !== undefined && J.x?.[0] !== gps.conserto) return desmarcar();
  if (h > gpsEm) { gpsEm = h + 350; atualizarGps(); }
  if (jogador.andar === gps.andar && !jogador.sobe && Math.hypot(gps.x - p.x, gps.z - p.z) < 1.5) { if (gps.tarefa === undefined && gps.conserto === undefined) avisar('Você chegou', 1500); return desmarcar(); }
  const pt = gps.pontos ?? []; let falta = 0; for (let i = 1; i < pt.length; i++) if (pt[i].andar === pt[i - 1].andar) falta += Math.hypot(pt[i].x - pt[i - 1].x, pt[i].z - pt[i - 1].z);
  const k = pt.findIndex((q) => q.via), prox = k >= 0 ? pt[k] : null, dep = k >= 0 ? pt[k + 1] : null, sobe = prox && N.ORDEM.indexOf(dep.andar) < N.ORDEM.indexOf(prox.andar);
  const t = jogador.andar === N.NO_DUTO ? `${gps.nome}: saia do duto` : !pt.length ? `${gps.nome}: sem caminho agora` : `${gps.nome}: ${Math.round(falta)} m${prox ? prox.via === 'elevador' ? `, elevador até ${N.NOME_ANDAR[dep.andar].toLowerCase()}` : `, ${sobe ? 'suba' : 'desça'} a escada` : ''}`;
  if ($('gpsTexto').textContent !== t) $('gpsTexto').textContent = t;
  // setas correndo pela trilha deste andar
  let n = 0; if (pt.length && jogador.andar !== N.NO_DUTO) {
    let anda = 0, alvo = .9 + (h / 700) % 1 * 1.25; const y = N.yDo(jogador.andar) + .035;
    for (let i = 1; i < pt.length && n < TRILHA; i++) {
      const a = pt[i - 1], b = pt[i]; if (a.andar !== jogador.andar || b.andar !== a.andar) break;
      const l = Math.hypot(b.x - a.x, b.z - a.z); while (alvo <= anda + l && n < TRILHA) { const q = (alvo - anda) / l, x = a.x + (b.x - a.x) * q, z = a.z + (b.z - a.z) * q; if (nave.ve(x, z, jogador.andar)) { QT.setFromAxisAngle(EIXO_Y, Math.atan2(b.x - a.x, b.z - a.z)); seta.setMatrixAt(n++, M4.compose(VZ.set(x, y, z), QT, V1)); } alvo += 1.25; }
      anda += l;
    }
  }
  for (let i = n; i < TRILHA; i++) seta.setMatrixAt(i, M4.compose(V0, QT, V0)); seta.instanceMatrix.needsUpdate = true; seta.visible = n > 0;
  farol.visible = nave.ve(gps.x, gps.z, gps.andar) && gps.andar === jogador.andar; farol.position.set(gps.x, N.yDo(gps.andar) + 1.6, gps.z); farol.material.opacity = .2 + .12 * Math.sin(h / 260);
}
$('gps').addEventListener('click', desmarcar);
$('alarme').addEventListener('click', () => { if (!J.x) { // fogo: primeiro o extintor mais perto, depois a sala
  const f = J.fo[0], de = { x: jogador.pos.x, z: jogador.pos.z, andar: jogador.andar === N.NO_DUTO ? 0 : jogador.andar }; if (!f) return;
  if (R.extintorDe(J, eu())) return marcarRota({ x: f[1], z: f[2], andar: N.porId[f[0]].andar, nome: `Fogo, ${nomeSala_(f[0]).toLowerCase()}` });
  const m = EXTINTORES.map(lugarExt).filter((o) => o && N.abertos.has(o.andar)).map((o) => ({ o, r: N.caminho(de, o) })).filter((q) => q.r).sort((p, q) => p.r.dist - q.r.dist)[0]; if (m) marcarRota({ x: m.o.x, z: m.o.z, andar: m.o.andar, nome: 'Extintor' }); return; }
  const l = consertos().map((c) => ({ c, r: N.caminho({ x: jogador.pos.x, z: jogador.pos.z, andar: jogador.andar === N.NO_DUTO ? 0 : jogador.andar }, c, { semLuz: J.x[1] === 'luz' }) })).filter((q) => q.r).sort((a, b) => a.r.dist - b.r.dist)[0]; if (l) marcarRota({ x: l.c.x, z: l.c.z, andar: l.c.andar, nome: l.c.nome, conserto: J.x[0] }); });

// ---------- mapa: dois andares por vez, com você, as tarefas e a rota. Tocar marca o destino
let mapaPag = 0, mapaT = [];
const paresMapa = () => (N.MAPA.id === 1 ? [[2, 0], [1]] : N.abertos.has(2) ? [[2, 0], [1, 3]] : [[0, 1]]);
function desenharMapa() {
  const pares = paresMapa(); mapaPag = Math.min(mapaPag, pares.length - 1); const par = pares[mapaPag], NORTE = [0, 1, 2, 3].map((a) => N.limites(a)[0]), SUL = N.limites(0)[1] + .5, meio = par.length < 2;
  $('mapaPag').hidden = pares.length < 2; if (pares.length > 1) { const t = mapaPag ? 'Ver andares de cima' : N.MAPA.id ? 'Ver andar de baixo' : 'Ver andares de baixo'; if ($('mapaPag').textContent !== t) $('mapaPag').textContent = t; $('mapaPag').classList.toggle('rota', !!gps?.pontos?.some((p) => pares[1 - mapaPag].includes(p.andar))); }
  const c = $('mapaTela'), g = c.getContext('2d'), r = Math.min(3, devicePixelRatio), W = c.clientWidth, norte = -Math.min(...par.map((a) => NORTE[a])), alto = norte + (par.includes(0) ? SUL : 15), lado2 = W > 560, k = Math.min(lado2 ? (ALT * .96 - 100) / alto : (ALT * .92 - 150) / (alto * 2), (lado2 ? W / 2 : W) / (N.MAPA.x * 2 + 2)), H = lado2 ? alto * k + 22 : alto * 2 * k + 52;
  if (c.width !== Math.round(W * r) || c.height !== Math.round(H * r)) { c.width = W * r; c.height = H * r; c.style.height = `${H}px`; }
  g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H); g.textAlign = 'center'; mapaT = [];
  const pulsa = .5 + .5 * Math.sin(performance.now() / 260);
  par.forEach((andar, lugar_) => {
    const ox = lado2 && !meio ? W / 4 + lugar_ * W / 2 : W / 2, oy = 22 + norte * k + (lado2 ? 0 : lugar_ * (alto * k + 26)), X = (x) => ox + x * k, Z = (z) => oy + z * k; mapaT.push({ andar, ox, oy, k });
    g.fillStyle = '#10232c'; g.font = "800 15px 'Baloo 2', system-ui, sans-serif"; g.fillText(N.NOME_ANDAR[andar], ox, Z(NORTE[andar]) - 7);
    for (const e of N.ESPACOS) {
      if (e.andar !== andar) continue;
      const aqui = e === local && jogador.andar === andar;
      g.fillStyle = e.elev ? '#ffd9b0' : temProblema(e) && J.x?.[1] !== 'luz' ? '#ff9d9d' : J.l.includes(e.id) ? '#8a979c' : e.fora ? (aqui ? '#ffb469' : '#ddd6c8') : e.sala ? (aqui ? '#ffb469' : '#cfe3e3') : (aqui ? '#ffd3a6' : '#dfe6e5'); g.fillRect(X(e.x0 - .15), Z(e.z0 - .15), (e.x1 - e.x0 + .3) * k, (e.z1 - e.z0 + .3) * k);
      if (e.elev) { g.strokeStyle = '#d9660a'; g.lineWidth = 2; g.strokeRect(X(e.x0), Z(e.z0), 4 * k, 4 * k); g.fillStyle = '#d9660a'; const s = 1.1 * k, x = X(5.6), z = Z(12.6); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x - s, z + d * .3 * k); g.lineTo(x + s, z + d * .3 * k); g.lineTo(x, z + d * 1.5 * k); g.fill(); } continue; }
      if (!e.sala) continue;
      if (e.fora) g.setLineDash([5, 4]); g.strokeStyle = e.fora ? '#a0967f' : e.cor; g.lineWidth = 2; g.strokeRect(X(e.x0), Z(e.z0), (e.x1 - e.x0) * k, (e.z1 - e.z0) * k); g.setLineDash([]);
      g.fillStyle = '#10232c'; const nm = e.x1 - e.x0 < 4 ? 'Ar' : e.nome, p = nm.split(' '), l = nm.length > 11 && p.length > 1 ? [p.slice(0, -1).join(' '), p.at(-1)] : [nm];
      let n = 13; do g.font = `700 ${n}px 'Baloo 2', system-ui, sans-serif`; while (l.some((t) => g.measureText(t).width > (e.x1 - e.x0) * k - 6) && --n > 8);
      l.forEach((t, i) => g.fillText(t, X((e.x0 + e.x1) / 2), Z((e.z0 + e.z1) / 2) + 4 + (i - (l.length - 1) / 2) * (n + 1)));
    }
    for (const p of N.PORTAS) if (p.andar === andar) { g.fillStyle = N.aberta(p) ? '#3ba86a' : '#c81e2b'; const w = 3 * k, h = 3; p.eixo === 'z' ? g.fillRect(X(p.x) - w / 2, Z(p.z) - h / 2, w, h) : g.fillRect(X(p.x) - h / 2, Z(p.z) - w / 2, h, w); }
    if (podeDuto()) for (const q of N.GRADES) if (N.porId[q.e].andar === andar) { g.fillStyle = '#5b2a8c'; g.fillRect(X(q.x) - 4, Z(q.z) - 4, 8, 8); } // grades: só para quem pode usar
    for (const s of N.ESCADAS) { g.strokeStyle = '#d9660a'; g.lineWidth = 2; const x = X(s.xs), z = Z(s.z), t = 1.2 * k; if (!s.pisos[andar]) continue; g.beginPath(); for (const q of [-t / 2, t / 2]) { g.moveTo(x + q, z - t); g.lineTo(x + q, z + t); } for (let i = -1; i <= 1; i++) { g.moveTo(x - t / 2, z + i * t * .6); g.lineTo(x + t / 2, z + i * t * .6); } g.stroke(); }
    if (gps?.pontos) { // rota
      g.lineJoin = g.lineCap = 'round'; for (const [cor_, w] of [['#fff', 7], ['#a02bff', 4]]) { g.strokeStyle = cor_; g.lineWidth = w; g.beginPath(); let dentro = false; for (const q of gps.pontos) { if (q.andar !== andar) { dentro = false; continue; } dentro ? g.lineTo(X(q.x), Z(q.z)) : g.moveTo(X(q.x), Z(q.z)); dentro = true; } g.stroke(); }
    }
    const bola = (x, z, cor_, raio) => { g.fillStyle = cor_; g.strokeStyle = '#10232c'; g.lineWidth = 1.5; g.beginPath(); g.arc(X(x), Z(z), raio, 0, 7); g.fill(); g.stroke(); };
    if (J.f === 'jogo') TAREFAS.forEach((t, n) => { if (N.porId[t.sala].andar === andar && pendente(n)) bola(t.x, t.z, '#ffc21a', 6 + pulsa * 1.5); });
    if (J.al?.[3] === andar) { g.strokeStyle = '#e0123f'; g.lineWidth = 3; for (const r_ of [8, 15]) { g.globalAlpha = 1 - pulsa * .5; g.beginPath(); g.arc(X(J.al[1]), Z(J.al[2]), r_ + pulsa * 6, 0, 7); g.stroke(); } g.globalAlpha = 1; bola(J.al[1], J.al[2], '#e0123f', 6); }
    { const q = J.rd?.[0] === eu() ? (souDono ? pontoRadar(J.rd[1]) : radarPonto) : null; if (q?.[2] === andar) { const a = quem(J.rd[1]), x = X(q[0]), z = Z(q[1]); g.strokeStyle = '#0f7d83'; g.lineWidth = 3; g.beginPath(); g.arc(x, z, 11 + pulsa * 7, 0, 7); g.stroke(); bola(q[0], q[1], hexCor(a.cor), 8); g.font = "800 13px 'Baloo 2', system-ui, sans-serif"; g.lineWidth = 4; g.strokeStyle = '#fff'; g.strokeText(a.nome, x, z - 15); g.fillStyle = '#10232c'; g.fillText(a.nome, x, z - 15); } }
    for (const q of consertos()) if (q.andar === andar) bola(q.x, q.z, '#ff3b30', 5 + pulsa * 3);
    for (const f of J.fo) if (N.porId[f[0]].andar === andar) bola(f[1], f[2], '#ff6a00', 6 + pulsa * 4);
    if (J.fo.length) for (const q of EXTINTORES) { const o = lugarExt(q); if (o?.andar === andar) { g.fillStyle = '#c81e2b'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(X(o.x) - 3.5, Z(o.z) - 6, 7, 12, 3); g.fill(); g.stroke(); } }
    if (gps?.andar === andar) { const x = X(gps.x), z = Z(gps.z); g.fillStyle = '#a02bff'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, z); g.bezierCurveTo(x - 13, z - 14, x - 9, z - 27, x, z - 27); g.bezierCurveTo(x + 9, z - 27, x + 13, z - 14, x, z); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, z - 17, 3.5, 0, 7); g.fill(); }
    if (jogador.andar === andar) {
      const x = X(jogador.pos.x), z = Z(jogador.pos.z), a = jogador.rumo; g.fillStyle = hexCor(cor); g.strokeStyle = '#10232c'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x + Math.sin(a) * 11, z + Math.cos(a) * 11); g.lineTo(x + Math.sin(a + 2.4) * 8, z + Math.cos(a + 2.4) * 8); g.lineTo(x + Math.sin(a - 2.4) * 8, z + Math.cos(a - 2.4) * 8); g.closePath(); g.fill(); g.stroke();
    }
  });
}
// o chão de cada andar fica pronto em uma folha; por cima vão só as coisas que mudam
const mini = criarMinimapa("nave", () => { if (!travado()) abrirMapa($('mapa').hidden); }, 82); $('estado').after(mini.el); const KM = 5.2, folhas = new Map();
function folhaDe(andar) {
  const id = `${N.MAPA.id}.${andar}`; if (folhas.has(id)) return folhas.get(id); const [z0, z1] = N.limites(andar), L = N.MAPA.x + 2, e2 = 2, c = document.createElement('canvas'), k = KM * e2; c.width = L * 2 * k; c.height = (z1 - z0 + 4) * k; const g = c.getContext('2d'); g.translate(L * k, (2 - z0) * k);
  for (const e of N.ESPACOS) { if (e.andar !== andar) continue; g.fillStyle = e.elev ? '#ffb469' : e.fora ? '#cdbf9f' : e.sala ? '#9fc3c8' : '#7f979d'; g.fillRect((e.x0 - .15) * k, (e.z0 - .15) * k, (e.x1 - e.x0 + .3) * k, (e.z1 - e.z0 + .3) * k); if (e.sala) { g.strokeStyle = e.fora ? '#a0967f' : e.cor; g.lineWidth = 3; g.strokeRect(e.x0 * k, e.z0 * k, (e.x1 - e.x0) * k, (e.z1 - e.z0) * k); } }
  const f = { c, x: -L, z: z0 - 2, l: L * 2, a: z1 - z0 + 4 }; folhas.set(id, f); return f;
}
function desenharMini() {
  if (mini.el.hidden = menu || !$('mapa').hidden || J.f === 'fim') return; const a = jogador.andar, p = jogador.pos, h = performance.now(), pulsa = .5 + .5 * Math.sin(h / 260);
  mini.pintar(p, jogador.rumo, KM, hexCor(cor), (g, k) => {
    const f = folhaDe(a); g.globalAlpha = .72; g.drawImage(f.c, f.x * k, f.z * k, f.l * k, f.a * k); g.globalAlpha = 1;
    for (const e of N.ESPACOS) if (e.andar === a && !e.elev && temProblema(e) && J.x?.[1] !== 'luz') { g.fillStyle = 'rgba(255,70,70,.55)'; g.fillRect(e.x0 * k, e.z0 * k, (e.x1 - e.x0) * k, (e.z1 - e.z0) * k); }
    for (const q of N.PORTAS) if (q.andar === a && !N.aberta(q)) { g.fillStyle = '#ff3b4a'; const w = 3 * k; q.eixo === 'z' ? g.fillRect(q.x * k - w / 2, q.z * k - 1.5, w, 3) : g.fillRect(q.x * k - 1.5, q.z * k - w / 2, 3, w); }
    for (const s of N.ESCADAS) if (s.pisos[a]) { g.fillStyle = '#ff8a1f'; g.fillRect(s.xs * k - 2.5, s.z * k - 4, 5, 8); }
    if (gps?.pontos) { g.lineCap = 'round'; g.strokeStyle = '#c36bff'; g.lineWidth = 3; g.beginPath(); let d = false; for (const q of gps.pontos) { if (q.andar !== a) { d = false; continue; } d ? g.lineTo(q.x * k, q.z * k) : g.moveTo(q.x * k, q.z * k); d = true; } g.stroke(); }
    const bola = (q, c, r) => { const [x, z, fora] = mini.beira(p, q, k); g.fillStyle = c; g.strokeStyle = '#10232c'; g.lineWidth = 1.2; g.beginPath(); g.arc(x, z, fora ? r * .72 : r, 0, 7); g.fill(); g.stroke(); };
    if (J.f === 'jogo') TAREFAS.forEach((t, n) => { if (N.porId[t.sala].andar === a && pendente(n)) bola(t, '#ffc21a', 4); });
    for (const q of consertos()) if (q.andar === a) bola(q, '#ff3b30', 3.6 + pulsa * 1.6); for (const q of J.fo) if (N.porId[q[0]].andar === a) bola({ x: q[1], z: q[2] }, '#ff6a00', 4 + pulsa * 2); if (J.al?.[3] === a) bola({ x: J.al[1], z: J.al[2] }, '#e0123f', 4 + pulsa * 2);
  });
}
function abrirMapa(v) { $('mapa').hidden = !v; if (v) { mapaPag = Math.max(0, paresMapa().findIndex((q) => q.includes(jogador.andar))); desenharMapa(); } }
$('btMapa').addEventListener('click', () => { if (!travado()) abrirMapa($('mapa').hidden); });
$('mapaFechar').addEventListener('click', () => abrirMapa(false));
$('mapaPag').addEventListener('click', () => { mapaPag = 1 - mapaPag; desenharMapa(); });
$('mapaTela').addEventListener('click', (e) => {
  if (preso()) return;
  let m = null; for (const t of mapaT) { const x = (e.offsetX - t.ox) / t.k, z = (e.offsetY - t.oy) / t.k, s = N.espacoEm(x, z, t.andar, 1.2); if (s && !s.fechada && Math.abs(x) < N.MAPA.x + 1) { m = { x, z, andar: t.andar, nome: s.nome || (s.elev ? 'Elevador' : 'Corredor') }; break; } }
  if (!m) return;
  if (gps && gps.andar === m.andar && Math.hypot(gps.x - m.x, gps.z - m.z) < 2.2) { desmarcar(); return desenharMapa(); }
  const c = consertos().find((q) => q.andar === m.andar && Math.hypot(q.x - m.x, q.z - m.z) < 2.2); if (c) return marcarRota({ x: c.x, z: c.z, andar: c.andar, nome: c.nome, conserto: J.x[0] });
  const n = TAREFAS.findIndex((t, i) => J.f === 'jogo' && pendente(i) && N.porId[t.sala].andar === m.andar && Math.hypot(t.x - m.x, t.z - m.z) < 2.2); if (n >= 0) return marcarTarefa(n);
  marcarRota(m);
});

// ---------- telas da partida
const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e; };
const lista = (l) => (l.length < 2 ? l[0] ?? '' : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`);
function desenharRelogio() {
  const s = Math.max(0, Math.ceil(faseFim - agoraS()));
  if ($('tempo').textContent !== String(s)) $('tempo').textContent = s;
  const b = $('btMatar'), v = !menu && souImpostor() && J.f === 'jogo';
  if (b.hidden === v) b.hidden = !v;
  if (v) { const f = Math.ceil(facaEm - agoraS()), t = f > 0 ? String(f) : 'Matar'; if (b.textContent !== t) b.textContent = t; b.disabled = f > 0 || !alvoFaca(); }
  if (J.f !== 'espera' && !$('opcoes').hidden) $('opcoes').hidden = true;
  const l = !menu && !online && J.f === 'espera'; if ($('btAdmin').hidden === souDono) $('btAdmin').hidden = !souDono; if ((!l || !souDono) && !$('admin').hidden) $('admin').hidden = true;
  if ($('comando').hidden === l) $('comando').hidden = !l;
  if (l) {
    const n = pessoas().length + 1 + (souDono ? bonecos.length : [...outros.values()].filter((o) => o.bot).length), falta = R.MINIMO - n;
    const t = souDono ? 'Preparar partida' : rede.estado === 'ligando' || !dono() ? 'Conectando…' : `Esperando ${quem(dono()).nome} começar`;
    if ($('btPreparar').textContent !== t) $('btPreparar').textContent = t;
    $('btPreparar').disabled = !souDono;
    if (!souDono && !$('opcoes').hidden) $('opcoes').hidden = true;
    const c = falta > 0 ? `Faltam ${falta} para começar` : `Começar com ${n}`;
    if ($('btComecar').textContent !== c) $('btComecar').textContent = c;
    $('btComecar').disabled = falta > 0;
    for (const [k, , , , mostra] of AJUSTES) { const t = String(mostra(J.o[k], n)), b = $(`o_${k}`); if (b.textContent !== t) b.textContent = t; }
  }
}
$('btPreparar').addEventListener('click', () => { $('admin').hidden = true; $('opcoes').hidden = !$('opcoes').hidden; $('ajustes').scrollTop = 0; });
const seg = (v) => `${v} s`, simNao = (v) => (v ? 'Sim' : 'Não'), metros = (v) => (v ? `${R.VISAO[v]} m` : 'Livre');
// [chave, nome, título do grupo, [mínimo, máximo, passo], como mostrar]
const AJUSTES = [
  ['imp', 'Impostores', 'Partida', [1, 3, 1], (v, n) => Math.min(v, R.maxImpostores(Math.max(3, n)))], ['bot', 'Bonecos de treino', '', [0, 13, 1], (v) => v],
  ['and', 'Mapa', '', [0, 8, 2], (v) => ['Sorteado', 'Nave, 2 andares', 'Nave, 4 andares', 'Nave grande', 'Base lunar'][v / 2]], ['tar', 'Tarefas por pessoa', '', [1, 8, 1], (v, n) => R.tarefasPor(J.o, R.andares(J.o, n))],
  ['vel', 'Velocidade', 'Jogadores', [75, 150, 25], (v) => `${v}%`], ['ver', 'Visão da tripulação', '', [0, 4, 1], metros], ['vei', 'Visão do impostor', '', [0, 4, 1], metros],
  ['faca', 'Espera da faca', '', [10, 60, 5], seg], ['dis', 'Alcance da faca', '', [0, 2, 1], (v) => ['Curto', 'Médio', 'Longo'][v]],
  ['reu', 'Reuniões por pessoa', 'Reunião', [0, 5, 1], (v) => v], ['conv', 'Tempo de conversa', '', [15, 120, 15], seg], ['vot', 'Tempo de votação', '', [15, 180, 15], seg],
  ['sec', 'Voto secreto', '', [0, 1, 1], simNao], ['cla', 'Classes', '', [0, 1, 1], simNao], ['rev', 'Contar se era impostor', '', [0, 1, 1], simNao], ['pul', 'Pular pode vencer', '', [0, 1, 1], simNao],
];
const guardarRegras = (o) => guardar('nave-regras', JSON.stringify(Object.fromEntries(AJUSTES.map(([k]) => [k, o[k]]))));
const mudarRegras = (o) => { guardarRegras(o); mudarPartida({ ...J, v: J.v + 1, o }); };
{ let caixa_ = null; for (const [k, nome, grupo, [min, max, passo]] of AJUSTES) {
  if (grupo) { caixa_ = el('div', 'grupo'); caixa_.append(el('b', '', grupo)); $('colunas').append(caixa_); }
  const l = el('div', 'opcao'), v = el('b'); v.id = `o_${k}`; const bt = (t, d, r) => { const b = el('button', '', t); b.dataset.o = k; b.dataset.d = d; b.setAttribute('aria-label', `${nome}: ${r}`); b.addEventListener('click', () => {
    if (!souDono || J.f !== 'espera') return; let q = J.o[k]; if (k === 'tar') q = Math.min(q, R.tarefasPor({ tar: 8 }, R.andares(J.o, pessoas().length + 1 + bonecos.length))); // na nave pequena só há 4
    q += passo * d; if (max - min === passo && (q < min || q > max)) q = J.o[k] === min ? max : min; mudarRegras({ ...J.o, [k]: Math.max(min, Math.min(max, q)) });
  }); return b; };
  l.append(el('span', '', nome), bt('−', -1, 'diminuir'), v, bt('+', 1, 'aumentar')); caixa_.append(l);
} }
function lerRegras(o) { // regras da última vez, conferidas uma a uma
  let r = {}; try { r = JSON.parse(ler('nave-regras', '{}')) ?? {}; } catch { /* guardado estragado */ }
  const n = { ...o }; for (const [k, , , [min, max, passo]] of AJUSTES) if (Number.isInteger(r[k]) && r[k] >= min && r[k] <= max && (r[k] - min) % passo === 0) n[k] = r[k]; return n;
}
$('btPadrao').addEventListener('click', () => { if (souDono && J.f === 'espera') mudarRegras({ ...R.OPCOES, mus: J.o.mus, bot: J.o.bot }); });
$('btFecharOpcoes').addEventListener('click', () => { $('opcoes').hidden = true; });
$('btComecar').addEventListener('click', comecarPartida);
let classesAntes = {};
function comecarPartida() {
  if (!souDono) return;
  $('opcoes').hidden = true; testemunhas.clear(); ausentes.clear();
  const gente = [eu(), ...pessoas().map((o) => o.id)]; mudarPartida(R.comecar(J, [...gente, ...bonecos.map((b) => b.id)], [], gente, classesAntes)); classesAntes = J.cl;
}
function desenharPapel() {
  const v = J.f === 'papel' && J.j.includes(eu()); $('papel').hidden = !v;
  if (!v) return;
  const imp = J.i.includes(eu()), par = J.i.filter((x) => x !== eu()).map((x) => quem(x).nome);
  $('papel').classList.toggle('imp', imp);
  $('papelNome').textContent = imp ? 'Impostor' : 'Tripulante'; { const c = R.CLASSES[J.cl[eu()]]; $('papelClasse').hidden = !c; if (c) $('papelClasse').replaceChildren(el('b', '', c.nome), ` ${c.texto}`); }
  $('papelTexto').textContent = imp ? (par.length ? `Seu parceiro é ${lista(par)}. Elimine a tripulação sem ser visto.` : 'Elimine a tripulação sem ser visto.')
    : (J.ni ?? J.i.length) > 1 ? `Há ${J.ni ?? J.i.length} impostores entre nós. Descubra quem são.` : 'Há 1 impostor entre nós. Descubra quem é.';
}
function desenharMesa() {
  const v = R.naMesa(J) && !preso(); $('mesa').hidden = !v;
  if (!v) return;
  const [chamou, morto] = J.m ?? [], posso = J.f === 'votos' && !J.d.includes(eu()) && !J.z.includes(eu()) && meuVoto === null;
  const res = J.f === 'resultado' && J.r;
  $('mesaTitulo').textContent = res ? (J.r.x ? `${quem(J.r.x).nome} vai para a prisão` : J.r.e === 1 ? 'Empate' : 'Ninguém foi preso')
    : morto ? `${quem(chamou).nome} achou o corpo de ${quem(morto).nome}` : `${quem(chamou).nome} chamou a reunião`;
  $('mesaFase').textContent = res ? (J.r.x ? (!J.o.rev ? 'Ninguém sabe se era impostor.' : J.i.includes(J.r.x) ? 'Era impostor.' : 'Não era impostor.') : ['A nave segue viagem.', 'Ninguém foi preso.', 'Faltaram votos: são precisos 2 para prender alguém.', 'Pular teve mais votos.', 'Todos pularam.'][J.r.e] ?? '')
    : J.f === 'reuniao' ? 'Conversem. A votação já vai abrir.' : fantasma() ? 'Os vivos estão votando.' : posso ? 'Toque em quem você quer prender.' : 'Voto feito. Esperando os outros.';
  $('barra').style.setProperty('--p', `${Math.round(R.progresso(J, !J.o.rev) * 100)}%`); $('barraTexto').textContent = `Tarefas da tripulação: ${Math.round(R.progresso(J, !J.o.rev) * 100)}%`;
  $('mesa').classList.toggle('muitos', J.j.length > 9); $('votantes').replaceChildren(...J.j.map((id) => {
    const q = quem(id), fora = J.d.includes(id) && !(res && J.r.x === id), b = el('button', 'votante'); b.dataset.id = id;
    b.append(verFoto(id, J.y.includes(id) ? 2 : fora || J.d.includes(id) ? 1 : 0), comSimbolo(el('span', '', id === eu() ? (Number.isInteger(q.rk) ? 'Você' : `${q.nome} (você)`) : q.nome), q.rk));
    if (J.i.includes(id) && J.i.includes(eu())) b.classList.add('parceiro');
    if (fora) { b.classList.add('morto'); b.append(el('small', '', J.y.includes(id) ? 'preso' : 'morto')); }
    else if (res) { const m = el('small', 'marcas'); for (const [q2, a] of J.r.l) if (a === id) { const p = el('i'); p.style.background = q2 ? hexCor(quem(q2).cor) : '#7b888d'; p.title = q2 ? quem(q2).nome : 'Voto secreto'; m.append(p); } b.append(m); }
    else if (J.z.includes(id)) b.append(el('small', '', 'votou'));
    b.disabled = !posso || fora || id === eu(); b.setAttribute('aria-pressed', String(escolha === id));
    b.addEventListener('click', () => { escolha = escolha === id ? null : id; desenharMesa(); });
    return b;
  }));
  const pl = res ? J.r.l.filter(([, a]) => !a) : []; $('pularam').hidden = !pl.length; // quem pulou também aparece
  if (pl.length) $('pularam').replaceChildren(el('span', '', pl.length === 1 ? '1 pulou' : `${pl.length} pularam`), ...pl.map(([q2]) => { const p = el('i'); p.style.background = q2 ? hexCor(quem(q2).cor) : '#7b888d'; p.title = q2 ? quem(q2).nome : 'Voto secreto'; return p; }));
  $('btVotar').hidden = $('btPular').hidden = !posso;
  $('btVotar').disabled = !escolha; $('btVotar').textContent = escolha ? `Votar em ${quem(escolha).nome}` : 'Escolha alguém';
  $('tempoCaixa').hidden = !!res; desenharVoz();
}
// ---------- voz: só no servidor, só na reunião e na votação. Quem morreu ouve, mas não fala
let voz = null;
const horaDeFalar = () => !!online && conversa_.voz && (J.f === 'reuniao' || J.f === 'votos') && J.j.includes(eu()) && !preso(), possoFalar = () => horaDeFalar() && !J.d.includes(eu()) && Voz.serve();
const FALTA_VOZ = { negado: 'O microfone está bloqueado. Libere nas permissões do site, no cadeado do navegador.', sem: 'Não encontrei um microfone livre neste aparelho.', solte: 'Microfone liberado. Segure o botão para falar.' };
function desenharVoz() {
  const v = horaDeFalar(), b = $('btVoz'), ouvidos = v && voz ? [...voz.gente.keys()].filter((id) => id !== eu()) : []; $('vozMesa').hidden = !v; if (!v) return;
  b.hidden = !possoFalar(); b.classList.toggle('falando', !!voz?.falando); b.lastElementChild.textContent = voz?.falando ? 'Falando… solte para parar' : PC ? 'Segure para falar (tecla V)' : 'Segure para falar';
  $('vozes').hidden = !ouvidos.length; $('vozes').replaceChildren(...ouvidos.map((id) => { const m = voz.mudos.has(id), q = quem(id), c = el('button', `${voz.fala(id) ? 'fala' : ''}${m ? ' mudo' : ''}`), i = el('i'); c.type = 'button'; i.style.background = hexCor(q.cor); c.append(i, m ? `${q.nome} (mudo)` : q.nome); c.setAttribute('aria-pressed', String(m)); c.setAttribute('aria-label', m ? `Voltar a ouvir ${q.nome}` : `Silenciar ${q.nome}`); c.addEventListener('click', () => voz.mudo(id)); return c; }));
  for (const c of $('votantes').children) c.classList.toggle('fala', c.dataset.id === eu() ? !!voz?.falando : !!voz?.fala(c.dataset.id) && !voz.mudos.has(c.dataset.id));
}
function prepararVoz() { if (!voz) voz = new Voz({ enviar: (b) => online?.rede.falar?.(b), mudou: desenharVoz }); voz.volume = comSom ? 1 : 0; return voz; }
async function apertouVoz() { if (!possoFalar() || voz?.falando) return; $('textoMesa').blur(); const r = await prepararVoz().apertou(); if (r) avisar(FALTA_VOZ[r], 5000); else if (voz.falando && !possoFalar()) voz.soltou(); }
{
  const b = $('btVoz'), solta = () => voz?.soltou(); b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* sem captura */ } apertouVoz(); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, solta); b.addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('blur', solta); document.addEventListener('visibilitychange', () => { if (document.hidden) voz?.soltou(); });
  const digita = () => document.activeElement?.matches?.('input, textarea'); addEventListener('keydown', (e) => { if (e.code === 'KeyV' && !e.repeat && !digita()) apertouVoz(); }); addEventListener('keyup', (e) => { if (e.code === 'KeyV') solta(); });
}
function ouvirVoz(id, b) { if (horaDeFalar() && id !== eu()) prepararVoz().chegou(id, b); }
function vozNaFase() { if (!voz) return desenharVoz(); if (!online) voz.acabou(); else { if (J.f === 'reuniao') voz.novaReuniao(); if (!possoFalar()) voz.soltou(); if (!horaDeFalar()) voz.desligar(); } desenharVoz(); }
const votar = (a) => { if (meuVoto !== null || J.f !== 'votos') return; meuVoto = a; pedir('voto', a); desenharMesa(); };
$('btVotar').addEventListener('click', () => { if (escolha) votar(escolha); });
$('btPular').addEventListener('click', () => votar(''));
function anotar(id, x) {
  if (!R.naMesa(J) || !x) return;
  const q = quem(id), p = el('p', id === eu() ? 'minha' : ''), n = el('b', '', id === eu() ? 'Você' : q.nome), i = el('i'); i.style.background = hexCor(q.cor);
  p.append(i, n, ` ${x}`); const c = $('conversa'); c.querySelector('.vazia')?.remove(); c.append(p);
  while (c.children.length > 40) c.firstChild.remove();
  c.scrollTop = 1e6; if (souDono) { acusar(id, x); responderBonecos(id, x); }
}
// ---------- frases prontas: tocar envia; as que terminam em … pedem uma sala ou uma pessoa
const NO = { ref: 'no', lab: 'no', oxi: 'no', rea: 'no', dep: 'no', lim: 'no', obs: 'no', dor: 'no', han: 'no', tan: 'nos', bat: 'nas', pat: 'no', sol: 'no' };
const naSala = (id) => (N.porId[id]?.nome ? `${NO[id] ?? 'na'} ${N.porId[id].nome.toLowerCase()}` : 'no corredor');
let conversa_ = { texto: true, voz: true, avisa: false }; // no servidor, quem não foi liberado só usa frases prontas e não ouve voz
let fraseEm = 0;
function desenharFrases(k = -1, onde = 'prontas') {
  const perto_ = onde !== 'prontas', FR = perto_ ? R.FRASES_PERTO : R.FRASES, c = $(onde), bt = (t, faz, cl = '') => { const b = el('button', cl, t); b.type = 'button'; b.addEventListener('click', faz); return b; };
  const manda = (t) => { const h = performance.now(); if (h - fraseEm < 700) return; fraseEm = h; dizer(limpo(t, 80)); if (perto_) abrirFala(false); else desenharFrases(); };
  if (k < 0) c.replaceChildren(...FR.map(([t, tipo], i) => bt(t, () => (tipo ? desenharFrases(i, onde) : manda(t)))));
  else {
    const [, tipo, molde] = FR[k], monta = (x) => molde.replace('{}', () => x);
    c.replaceChildren(bt('Voltar', () => desenharFrases(-1, onde), 'volta'), ...(tipo === 'pista' ? R.FATOS.map((f) => bt(f, () => manda(monta(f)))) : tipo === 'sala' ? [...N.ORDEM.filter((a) => N.abertos.has(a)).flatMap((a) => N.ESPACOS.filter((e) => e.sala && !e.fechada && e.andar === a)).map((e) => bt(e.nome, () => manda(monta(naSala(e.id))))), bt('Corredor', () => manda(monta('no corredor')))] : (J.j.length ? J.j : [...outros.keys()]).filter((id) => id !== eu() && (!J.d.includes(id) || perto_)).map((id) => bt(quem(id).nome, () => manda(monta(quem(id).nome))))));
  }
  c.scrollLeft = c.scrollTop = 0;
}
function pintarConversa() { // o que esta conta pode usar
  const so = !conversa_.texto; $('mesa').classList.toggle('sofrases', so); $('falar').classList.toggle('sofrases', so); $('falaMesa').hidden = so; $('prontasPerto').hidden = !so; $('textoMesa').placeholder = conversa_.avisa ? 'Nem todos vão ler' : 'Escreva para a mesa'; $('texto').placeholder = conversa_.avisa ? 'Nem todos vão ler' : 'Quem está perto vai ler';
}
// os bonecos respondem às perguntas prontas (ou parecidas). O impostor inventa onde estava
let ondeCorpo = '';
function guardarLugares(corpo) { ondeCorpo = corpo ? N.espacoEm(corpo.x, corpo.z, N.andarDe(corpo.y), .6)?.id ?? '' : ''; for (const b of bonecos) b.estava = N.espacoEm(b.x, b.z, b.andar, .6)?.id ?? ''; }
// quem é acusado na conversa vira suspeito para os bonecos; "eu vi" pesa mais
const suspeitas = new Map(), liso = (x) => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function acusar(id, x) {
  const t = liso(x); if (J.d.includes(id) || J.f === 'resultado' || !/\b(foi|votem|votar|vote|vi|viu|impostor|matou|suspeito|suspeita)\b/.test(t) || /nao foi|estava com|\?/.test(t)) return;
  for (const q of R.vivos(J)) { const n = liso(quem(q).nome); if (q !== id && n.length > 1 && ` ${t.replace(/[^a-z0-9_ ]/g, ' ')} `.includes(` ${n} `)) suspeitas.set(q, (suspeitas.get(q) || 0) + (/\bvi\b/.test(t) ? 2 : 1)); }
}
function palpite(b) { // de vez em quando um boneco desconfia de alguém; o impostor faz isso mais, para despistar
  const imp = J.i.includes(b.id), alvos = R.vivos(J).filter((x) => x !== b.id && !(imp && J.i.includes(x))); if (!alvos.length || Math.random() > (imp ? .35 : .14)) return;
  const x = quem(alvos[Math.floor(Math.random() * alvos.length)]).nome; falaBoneco(b, [`Acho que foi ${x}`, `Votem em ${x}`, `${x} é suspeito`][Math.floor(Math.random() * 3)]);
}
function votoDoBoneco(b) { // viu o crime: vota nele. Senão, quase sempre segue as acusações; sem nenhuma, às vezes arrisca
  const alvos = R.vivos(J).filter((x) => x !== b.id && !(J.i.includes(b.id) && J.i.includes(x))), s = testemunhas.get(b.id); if (s && alvos.includes(s)) return s; if (!alvos.length) return '';
  const l = alvos.map((x) => [x, suspeitas.get(x) || 0]).filter((q) => q[1]), soma = l.reduce((n, q) => n + q[1], 0), segue = Math.min(.8, .15 + .2 * Math.max(0, ...l.map((q) => q[1]))), sorte = Math.random(); // uma acusação só convence poucos
  if (soma && sorte < segue) { let r = Math.random() * soma; for (const [x, n] of l) if ((r -= n) < 0) return x; }
  return Math.random() < .45 ? '' : alvos[Math.floor(Math.random() * alvos.length)];
}
function responderBonecos(id, x) {
  if (/^b/.test(id) || J.d.includes(id) || J.f === 'resultado') return;
  const t = x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), vivos = R.embaralhar(bonecos.filter((b) => !J.d.includes(b.id))), fase = J.p, salas = N.ESPACOS.filter((e) => e.sala && !e.fechada && N.abertos.has(e.andar)); let l = [];
  const achou = J.m?.[1] ? vivos.find((b) => b.id === J.m[0]) : null;
  if (/quem achou/.test(t)) l = achou ? [[achou, `Fui eu, ${naSala(ondeCorpo)}`]] : [];
  else if (/onde foi/.test(t)) l = achou ? [[achou, `Foi ${naSala(ondeCorpo)}`]] : [];
  else if (/onde.*(estava|estao)/.test(t)) l = vivos.slice(0, 4).map((b) => [b, `Eu estava ${naSala(J.i.includes(b.id) ? salas[Math.floor(Math.random() * salas.length)].id : b.estava)}`]);
  else if (/viu|viram/.test(t)) { const v = vivos.find((b) => testemunhas.has(b.id)); l = v ? [[v, `Eu vi! Foi ${quem(testemunhas.get(v.id)).nome}`]] : vivos.slice(0, 2).map((b) => [b, 'Não vi nada']); }
  else if (/robo/.test(t)) l = vivos.slice(0, 2).map((b) => [b, 'Não fui eu']);
  else if (/pular/.test(t)) l = vivos.slice(0, 1).map((b) => [b, 'Pode ser']);
  l.forEach(([b, f], i) => setTimeout(() => { if (J.p === fase || J.f === 'votos') if (souDono && !J.d.includes(b.id)) falaBoneco(b, f); }, 900 + i * 1100 + Math.random() * 700));
}
$('falaMesa').addEventListener('submit', (e) => { e.preventDefault(); dizer(limpo($('textoMesa').value, 80)); $('textoMesa').value = ''; });
$('textoMesa').addEventListener('pointerdown', (e) => { if (girado) { e.preventDefault(); abrirFala(true); } });
$('textoMesa').addEventListener('focus', () => { if (girado) $('textoMesa').blur(); else if (TOQUE) $('mesa').classList.add('digitando'); });
$('textoMesa').addEventListener('blur', () => $('mesa').classList.remove('digitando'));
{ // teclado aberto: o chat ocupa só a parte visível
  const v = window.visualViewport, mede = () => { const d = $('mesa').classList.contains('digitando'); $('mesaChat').style.maxHeight = d && v ? `${Math.max(110, v.height)}px` : ''; $('conversa').scrollTop = 1e6; };
  v?.addEventListener('resize', mede); $('textoMesa').addEventListener('focus', () => setTimeout(mede, 60)); $('textoMesa').addEventListener('blur', () => setTimeout(mede, 60));
}
function desenharFim() {
  const v = J.f === 'fim'; $('fim').hidden = !v;
  if (!v) return;
  const imp = J.i.includes(eu()), jogou = J.j.includes(eu()), ganhei = jogou && (J.w === 'impostor') === imp;
  $('fim').classList.toggle('imp', J.w === 'impostor');
  $('fimTitulo').textContent = !jogou ? 'Fim da partida' : ganhei ? 'Vitória!' : 'Derrota';
  desenharResumo(); $('btProxima').disabled = !souDono && !online; $('btProxima').textContent = souDono || online ? 'Próxima partida' : 'Esperando o dono da sala';
  $('fimTexto').textContent = `${J.q === 'oxigenio' ? 'O oxigênio acabou e o impostor venceu.' : J.w === 'impostor' ? (J.i.length > 1 ? 'Os impostores tomaram a nave.' : 'O impostor tomou a nave.') : J.q === 'tarefas' ? 'A tripulação completou as tarefas.' : 'A tripulação salvou a nave.'}`;
}

// quem era quem e o que cada um fez: impostores primeiro, depois quem mais ajudou
function desenharResumo() {
  const l = R.resumo(J).sort((a, b) => b.imp - a.imp || b.elim - a.elim || b.certos - a.certos || b.fez - a.fez), t = el('table'), h = el('tr');
  for (const [c, x] of [['', 'Jogador'], ['', 'Era'], ['', 'Fim'], ['n', 'Elimin.'], ['n', 'Tarefas'], ['n', 'Votos certos']]) { const e = el('th', c, x); e.scope = 'col'; h.append(e); }
  const cab = el('thead'), corpo = el('tbody'); cab.append(h);
  for (const q of l) {
    const p = quem(q.id), r = el('tr', `${q.imp ? 'impostor' : ''}${q.id === eu() ? ' eu' : ''}`), n = el('td'), f = verFoto(q.id, 0), d = el('div'); if (online && !/^b/.test(q.id) && q.id !== eu()) { r.dataset.nick = p.nome; r.tabIndex = 0; } d.append(f, comSimbolo(el('b', '', q.id === eu() ? `${p.nome} (você)` : p.nome), p.rk)); n.append(d);
    r.append(n, classeNoFim(q), el('td', '', q.fim), el('td', 'n', q.imp ? q.elim : '–'), el('td', 'n', q.imp ? '–' : `${q.fez}/${q.de}`), el('td', 'n', q.imp ? '–' : q.certos)); corpo.append(r);
  }
  t.append(cab, corpo); $('resumo').replaceChildren(t); $('resumo').scrollTop = 0;
}
$('btProxima').addEventListener('click', () => { if (online) return sairDaPartida(true); if (!souDono || J.f !== 'fim') return; mudarPartida(R.avancar(J, votos)); comecarPartida(); });
function sairDaPartida(outra = false) { // volta para a tela inicial; os outros seguem jogando
  $('confirmaSair').hidden = true; fecharTarefa(); if (carro.q === eu()) soltarCarro();
  const o = online; conversa_ = { texto: true, voz: true, avisa: false }; pintarConversa(); if (o) { if (outra !== true) o.sair(); rede.sair(); online = null; rede = redeLocal; for (const q of [...outros.values()]) tirarOutro(q); N.PORTAS.forEach((p) => { p.n = 0; delete p.dif; }); }
  salaAtual = ''; if (!o) rede.sair(); esquecerPartida(); sentar(); abrirMenu(true); if (o && outra === true) o.proxima(); else if (o) o.voltou?.();
}
$('btSairFim').addEventListener('click', () => sairDaPartida());
$('btSair').addEventListener('click', () => { $('confirmaSair').querySelector('p').textContent = online && J.j.includes(eu()) && !J.d.includes(eu()) ? 'Sair agora conta como abandono.' : 'Ela continua sem você.'; $('confirmaSair').hidden = false; });
$('btFicar').addEventListener('click', () => { $('confirmaSair').hidden = true; });
$('btSairMesmo').addEventListener('click', () => sairDaPartida());
// ---------- partida no servidor: ele manda o que este jogador pode ver, e o celular só desenha e pede
export function entrarOnline(ligacao) {
  Som.iniciar(); redeLocal.sair(); for (const o of [...outros.values()]) tirarOutro(o);
  online = ligacao; rede = ligacao.rede; rede.aoEstado = mostrarSala; rede.aoPacote = receberPacote; rede.aoVoz = ouvirVoz; rede.aoFim = (motivo) => { if (online === ligacao) { const f = J.f === 'fim'; if (f && motivo === 'acabou') return; sairDaPartida(); if (!f) ligacao.caiu?.(motivo); } };
  conversa_ = { texto: ligacao.eu.tx === true, voz: ligacao.eu.vz === true, avisa: ligacao.eu.tx === true && ligacao.eu.so === true }; pintarConversa();
  moedasDaPartida(''); meuNome = ligacao.eu.nome; escolhido = ligacao.eu.animal; pintar(ligacao.eu.cor); vestir(); salaAtual = ligacao.nome; chegada = Date.now(); esquecerPartida(); navePor = 0;
  N.PORTAS.forEach((p) => { p.n = 0; delete p.dif; }); Object.assign(carro, { v: 0, x: -5.2, z: 4.7, rumo: .6, q: '', y: 0, vai: null }); N.viajar(0, 0, 0, true); sentar(); jaEntrou = true; primeiroPacote = true;
  if (TOQUE) (async () => { try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* segue girando a página */ } })();
  fecharVitrine(); abrirMenu(false); cam.giro = jogador.rumo + Math.PI; tocar('Parado'); jogador.gesto = ''; enviado = ''; mostrarSala(); rede.comecar();
}
export function moedasDaPartida(t) { $('fimMoedas').textContent = t; $('fimMoedas').hidden = !t; }
let primeiroPacote = false;
function receberPacote(p, dados) { // dados: tudo que já se sabe de cada um
  const h = performance.now(), el_ = N.elevador;
  if (Array.isArray(p.l)) for (const [id] of p.l) if (typeof id === 'string' && dados.has(id)) atualizarOutro(id, dados.get(id));
  if (Array.isArray(p.o)) rede.portas = p.o; if (Array.isArray(p.e)) rede.elevador = p.e; if (p.r) lerRobos(p.r);
  if (rede.portas) N.PORTAS.forEach((q, k) => { const v = rede.portas[k]; if (!Number.isSafeInteger(v)) return; if (v > q.n || primeiroPacote) q.n = v; if (v === q.n) delete q.dif; else if (h - (q.dif ??= h) > 1500) { q.n = v; delete q.dif; } }); // o que o servidor não aceitou volta atrás
  if (rede.elevador) { const [n, de, para] = rede.elevador; if (n > el_.n || primeiroPacote) N.viajar(n, de, para, primeiroPacote); if (n === el_.n) delete rede.difE; else if (h - (rede.difE ??= h) > 1500) { N.viajar(n, de, para, true); delete rede.difE; } }
  if (Array.isArray(p.k)) { const [v, x, z, r, q, y] = p.k; carro.vai = [x, z, r, y]; if (v >= carro.v) { const era = carro.q === eu(); carro.v = v; carro.q = String(q ?? ''); if (era && carro.q !== eu()) avisar('Você soltou o carrinho', 1500); } if (primeiroPacote) Object.assign(carro, { x, z, rumo: r, y }); }
  if (p.lu && !fantasma()) { const [x, z, y] = p.lu; Object.assign(jogador, { sobe: null, duto: null, caixa: null, armario: null, tombo: null, ocupado: !!tarefaAberta }); jogador.pos.set(x, y, z); jogador.andar = N.andarDe(y); cam.foco.set(x, y + 1.4, z); }
  if (Array.isArray(p.ra) && p.ra.length === 3 && p.ra.every(Number.isFinite)) radarPonto = p.ra;
  if (p.j) { p.j.cl ??= {}; p.j.df ??= null; p.j.es ??= null; p.j.rd ??= null; p.j.al ??= null; p.j.nt ??= null; p.j.iv ??= ''; p.j.mt ??= []; p.j.ex ??= {}; if (p.j.o) p.j.o.cla ??= 0; if (R.valido(p.j)) mudarPartida(p.j); }
  primeiroPacote = false;
}
// ---------- caça ao tesouro: outro lugar e outras regras (ilha.js). Aqui só entram a tela, os controles e os personagens
let ilha = null;
export function entrarIlha(ligacao) {
  Som.iniciar(); redeLocal.sair(); for (const o of [...outros.values()]) tirarOutro(o); salaAtual = ''; esquecerPartida();
  if (TOQUE) (async () => { try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* segue girando a página */ } })();
  fecharVitrine(); abrirMenu(false); $('hud').classList.add('naIlha'); $('rotulos').hidden = true; cam.modo = 'atras'; cam.dist = 5.4; cam.alt = .3;
  ilha = ({ ruinas: criarPlaneta, bandeira: criarArena, infiltracao: criarInfiltra, cosmica: criarGuerra }[ligacao.evento] ?? criarIlha)(ligacao, { boneco, trocarCor, CORES, tocarEm, Som, camera, cam, vontade, avisar, largar, PC, tamanho: () => [LARG, ALT], giraToque: (x, y) => (girado ? [y, -x] : [x, y]), acabou(l, outra, calado, fase) { ilha = null; $('hud').classList.remove('naIlha'); $('rotulos').hidden = false; abrirMenu(true); if (calado) return; if (outra) l.proxima?.(); else l.sair?.(fase); } });
}
export const moedasDaIlha = (t) => ilha?.moedas(t);
const BONECOS_ILHA = ['Pipoca', 'Faísca', 'Cometa', 'Bolacha', 'Parafuso', 'Biscoito', 'Sucata', 'Foguete'];
export function treinarNaIlha(nome, faz) { // faz.evento: 'ilha' ou 'ruinas'
  // sozinho contra equipes de bonecos, sem servidor
  const cs = Object.keys(CORES).filter((c) => c !== cor), as = ['Guaxinim', 'Pinguim', 'Lemure', 'Castor', 'Ornitorrinco', 'Furao'], cinco = faz?.evento === 'infiltracao'; entrarIlha({ local: true, eu: { id: 'p0', nome, animal: escolhido, cor }, bonecos: (cinco ? [...BONECOS_ILHA, 'Turbina'] : BONECOS_ILHA.slice(0, 7)).map((n, i) => ({ nome: n, animal: as[i % 6], cor: cs[i % cs.length], eq: cinco ? (i < 4 ? 0 : 1) : 1 + (i >> 1) })), ...faz });
}
// ---------- laço
function passo(dt) {
  const j = jogador, q = !menu && !j.ocupado && !travado() ? vontade() : null, alma = fantasma();
  if (tarefaAberta) { const t = tarefaAberta.t, k = 1 - Math.exp(-dt * 8); j.pos.x += (t.x - j.pos.x) * k; j.pos.z += (t.z - j.pos.z) * k; j.rumo += difAng(j.rumo, t.rumo) * k; }
  else if (j.faz) passoFazer(dt);
  else if (j.tombo) passoTombo(dt);
  else if (j.caixa) passoCaixa(dt);
  else if (naCarona(j, eu())) { j.andar = N.carro.andar; j.gesto = ''; j.passageiro = true; tocar(falando ? 'Gesticular_Digitando' : 'Agachado_Olhando', { transicao: .3 }); }
  else if (j.armario) passoArmario(dt);
  else if (j.duto) passoDuto(dt);
  else if (j.sobe) {
    andarNaEscada(j.escadaCorpo, dt, (r) => { j.rumo += difAng(j.rumo, r) * (1 - Math.exp(-dt * 10)); }, (a, r) => tocar(alma ? 'Flutuar' : a, { ritmo: alma ? 1 : r }));
    if (!j.sobe) { j.ocupado = false; cam.giro = j.rumo + Math.PI; }
  } else if (j.ir) {
    const k = 1 - Math.exp(-dt * 9);
    j.pos.x += (j.ir.x - j.pos.x) * k; j.pos.z += (j.ir.z - j.pos.z) * k;
    j.rumo += difAng(j.rumo, j.ir.olhar) * k;
  } else if (q) {
    const solto = !alma && semPeso(eu(), j.pos), puxa = carro.q === eu(), leva = !alma && !R.maosLivres(J, eu()), minhaCx = !alma && R.caixaDe(J, eu()) >= 0, m = j.andar === N.NO_DUTO ? RASTEJAR : solto ? FLUTUAR : puxa ? (R.grande(J) ? PESADO : EMPURRAR) : minhaCx ? CAIXA_NO_COLO : leva ? SEGURAR : q.corre ? CORRER : ANDAR;
    if (!puxa || Math.abs(difAng(j.rumo, q.a)) <= 2.1) j.rumo += difAng(j.rumo, q.a) * (1 - Math.exp(-dt * (puxa ? 2.6 : 11)));
    const re = puxa && Math.abs(difAng(j.rumo, q.a)) > 2.1, ir = puxa ? j.rumo : q.a, v = re ? -m.vel * .6 : m.vel * (puxa ? Math.max(0, Math.cos(difAng(j.rumo, q.a))) : 1); // com o carrinho, vai para onde ele aponta, ou de ré
    const lua = !alma && noVacuo(j.pos) ? .86 : 1; j.pos.x += Math.sin(ir) * v * lua * RAPIDEZ() * dt; j.pos.z += Math.cos(ir) * v * lua * RAPIDEZ() * dt;
    if (alma) { { const [a0, a1] = N.limites(j.andar), l = N.MAPA.x - .6; j.pos.x = Math.max(-l, Math.min(l, j.pos.x)); j.pos.z = Math.max(a0 + .5, Math.min(a1 - .4, j.pos.z)); } } else N.colidir(j.pos, RAIO, j.andar, puxa ? N.carro : null);
    if (minhaCx && !puxa) { const c = { x: j.pos.x + Math.sin(j.rumo) * 1.05, z: j.pos.z + Math.cos(j.rumo) * 1.05 }, x = c.x, z = c.z; N.colidir(c, .47, j.andar); j.pos.x += c.x - x; j.pos.z += c.z - z; N.colidir(j.pos, RAIO, j.andar); }
    if (!alma) for (const f of J.fo) if (N.porId[f[0]].andar === j.andar) { const x = j.pos.x - f[1], z = j.pos.z - f[2], d = Math.hypot(x, z) || .01; if (d < 1.15) { j.pos.x = f[1] + x / d * 1.15; j.pos.z = f[2] + z / d * 1.15; } } // quente demais para atravessar
    j.gesto = '';
    if (alma) tocar('Flutuar'); else if (j.andar === N.NO_DUTO) tocar('Engatinhar', { ritmo: m.ritmo * RAPIDEZ() }); else if (solto) tocar('Gravidade_Zero', { transicao: .4 }); else tocar(puxa ? 'Carrinho_Empurrar' : minhaCx ? 'Carregar_Caixa_Andando' : leva && !pistaNaBoca() ? 'Andar_Segurando' : q.corre && !leva ? 'Correr' : lanterna ? 'Lanterna_Andando' : 'Andar', { ritmo: (leva && pistaNaBoca() && m === SEGURAR ? SEGURAR.vel / .75 : m.ritmo) * RAPIDEZ() * (lua < 1 ? .62 : 1) });
  } else if (j.andar === N.NO_DUTO && !j.ocupado) { j.gesto = ''; tocar('Engatinhar', { ritmo: 0 }); }
  else if (alma && !j.ocupado) { j.gesto = ''; tocar('Flutuar'); }
  else if (!j.ocupado && semPeso(eu(), j.pos)) { j.gesto = ''; tocar('Gravidade_Zero', { transicao: .4 }); }
  else if (!j.ocupado && carro.q === eu()) { j.gesto = ''; tocar('Carrinho_Parado'); }
  else if (!j.ocupado && R.caixaDe(J, eu()) >= 0) { j.gesto = ''; tocar('Caixa_Parado', { transicao: .2 }); }
  else if (!j.ocupado && !j.gesto && !falando && !R.maosLivres(J, eu()) && !pistaNaBoca()) tocar('Segurar_e_Olhar');
  else if (falando && !j.ocupado) { j.gesto = 'Gesticular_Digitando'; tocar(j.gesto); }
  else if (!j.gesto && !j.ocupado) tocar(lanterna ? 'Lanterna_Parado' : 'Parado', { transicao: .25 });
  if (j.passageiro && J.pg !== eu()) { j.passageiro = false; if (!travado() && !preso() && !alma) { const p = { x: carro.x + Math.cos(carro.rumo) * 1.45, z: carro.z - Math.sin(carro.rumo) * 1.45 }; N.colidir(p, RAIO, j.andar); j.pos.x = p.x; j.pos.z = p.z; } tocar('Parado', { transicao: .25 }); }
  j.grupo.position.copy(j.pos); j.grupo.rotation.y = j.rumo; erguer(j, eu(), dt);
  j.mix?.update(dt); tentaculos(j); if (alma) j.fasePe = null; else passos(j, true); for (const c of corpos.values()) c.mix?.update(dt);
  moverElevador(dt); rodarPartida(dt); moverRobos(dt); moverSacos(); moverFogo(dt); moverExtintores(); moverArmarios(); moverRadios(); moverCaixas(); moverOutros(dt); moverLendas(dt); transmitir(dt); sonsDeFala();
  const mexendo = [...outros.values()].filter((o) => o.corpo && /^Duto_/.test(o.atual)).map((o) => ({ x: o.pos.x, z: o.pos.z, andar: N.andarDe(o.pos.y) }));
  if (j.duto && (j.duto.sai || j.duto.t > .9)) mexendo.push({ x: j.pos.x, z: j.pos.z, andar: j.andar });
  nave.mexerGrades(mexendo); if (souDono && !online && N.comportas()) enviado = '';
  moverCarro(dt);
  nave.atualizar(dt);
  iluminar(dt); moverLanternas();
  if (semPeso(eu(), j.pos) && !preso()) { if (carro.q === eu()) soltarCarro(); if (R.levando(J, eu()) && !j.soltou) { j.soltou = true; pedir('soltar'); avisar('Sem gravidade: você soltou a pista', 2400); } } else j.soltou = false;
  sol.position.set(j.pos.x + 3, j.pos.y + 11, j.pos.z + 4); sol.target.position.copy(j.pos);
  const acoes = !menu && (!j.ocupado || j.armario || (j.caixa && !j.faz)) && !travado() ? acoesPerto() : [];
  ['btAcao', 'btAcao2'].forEach((id, n) => { const b = $(id), a = acoes[n]; if (b.hidden === !!a) b.hidden = !a; if (a && b.textContent !== a.texto) { b.textContent = a.texto; b.classList.toggle('alerta', !!a.alerta); } });
  if (tarefaAberta) tarefaAberta.jogo?.passo?.(dt);
  marcos.forEach((m, n) => { m.visible = !menu && pendente(n); m.material.opacity = .55 + .4 * Math.sin(performance.now() / 300); });
  nave.deCima = cam.modo === 'cima'; moverCamera(dt); nave.ceu(camera.position); camera.updateMatrixWorld(); desenharRotulos(); moverPistas(); desenharGps();
}
function ajustar() {
  if (document.activeElement?.matches?.('input') && TOQUE && !menu) return; // teclado aberto: não mexe na tela
  girado = TOQUE && (!menu || !!vitrine) && innerHeight > innerWidth;
  LARG = girado ? innerHeight : innerWidth; ALT = girado ? innerWidth : innerHeight;
  const c = document.documentElement.classList; c.toggle('girado', girado); c.toggle('pc', PC); c.toggle('baixo', ALT < 520 && LARG > ALT);
  render.setSize(LARG, ALT, false);
  camera.aspect = LARG / ALT;
  camera.fov = ALT > LARG ? 62 : 50;
  camera.updateProjectionMatrix();
}
addEventListener('resize', ajustar); ajustar();
document.addEventListener('focusout', () => setTimeout(ajustar, 250));
let antes = performance.now();
render.setAnimationLoop((t) => {
  const dt = Math.min(.05, Math.max(0, (t - antes) / 1000)); antes = t;
  if (ilha) { luzPorSala(1, []); ilha.passo(dt); if (ilha) render.render(ilha.cena, camera); return; }
  passo(dt);
  if (vista.quadro++ % 2 === 0) desenharVista();
  render.render(cena, camera);
});

sentar(); cam.giro = jogador.rumo + Math.PI; mostrarSala(); atualizarQuadro();
vestir().then(mobiliar);
// para testes
window.__nave = { get ilha() { return ilha; }, treinarNaIlha, quadroIlha(dt, desenha = true) { luzPorSala(1, []); ilha?.passo(dt); if (ilha && desenha) render.render(ilha.cena, camera); }, get pesoIlha() { render.render(ilha.cena, camera); return [render.info.render.calls, render.info.render.triangles]; }, porNave, get nave() { return nave; }, get camera() { return camera; }, get peso() { render.info.autoReset = true; render.render(cena, camera); return [render.info.render.calls, render.info.render.triangles]; }, pularClasse() { classeEm = 0; esperasClasse.clear(); }, acabarFase() { faseFim = 0; }, get voz() { return voz; }, pedir, N, subirCaixa, descerCaixa, tombar, trocarLanterna, refletores, CAIXAS, lugarCaixa, abrirCarga, get mus() { return MUSICAS; }, fogueiras, EXTINTORES, pontoFogo, entrarArmario, sairArmario, abrirAdmin, get fogoDesde() { return fogoDesde; }, robos, robosNaBase, get L() { return J.l; }, marcarRota, marcarTarefa, desmarcar, get gps() { return gps; }, seta, pedirElevador, get mapaT() { return mapaT; }, quadro, fotos, piscas, consertos, abrirConserto, usarPoder, get giro() { return giro.intensity; }, get nevoa() { return cena.fog.far; }, preso, fantasma, get sabFim() { return sabFim; }, set sabFim(v) { sabFim = v; }, liberar() { poderEm = sabotarEm = 0; }, Som, carro, pistas, TAREFAS, acoesPerto, abrirTarefa, get tarefaAberta() { return tarefaAberta; }, get feitas() { return feitas; }, R, camera, tocarEm, segurarFaca, entrarDuto, sairDuto, facaOk: () => !!facaModelo, get J() { return J; }, get dono() { return souDono; }, get bonecos() { return bonecos; }, FACA, corpos, pedir, eu, prontoJa() { facaEm = botaoEm = 0; esperasFaca.clear(); }, acabarFase() { faseFim = 0; }, por(N) { mudarPartida(N); }, outros, rede, nave, N, jogador, usarEscada, get local() { return local; }, get cor() { return cor; }, cam, render, passo, desenhar: () => { desenharVista(); render.render(cena, camera); }, parar: () => render.setAnimationLoop(null), agir, trocarCamera, cena };
// tocar fora de um campo de texto fecha o teclado e devolve o painel ao lugar
document.addEventListener('pointerdown', (e) => {
  const c = document.activeElement;
  if (c?.matches?.('input') && !e.target.closest?.('form, input')) c.blur();
}, true);
