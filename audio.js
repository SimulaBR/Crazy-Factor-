// Som dos animais, com distância e lado. O navegador só libera áudio depois de um toque: iniciar() vem do botão de entrar.
import { SONS, VOLTA_CARRINHO } from './sons.js?v=261229150840';
import { criarRadio } from './radio.js?v=261229150840';

let ctx = null, saida = null, ligado = true;
const prontos = new Map();
export function iniciar() {
  try {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); saida = ctx.createDynamicsCompressor(); saida.connect(ctx.destination); }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch { ctx = null; }
}
export const ligar = (v) => { ligado = v; }, contexto = () => ctx, somAtivo = () => ligado;
function trechos(animal) {
  if (!prontos.has(animal)) prontos.set(animal, Promise.all((SONS[animal] ?? []).map((b) => { const t = atob(b), u = new Uint8Array(t.length); for (let i = 0; i < u.length; i++) u[i] = t.charCodeAt(i); return new Promise((ok, erro) => { ctx.decodeAudioData(u.buffer, ok, erro); }); })).catch(() => []));
  return prontos.get(animal);
}
// toca um trecho ao acaso e devolve quantos segundos ele dura (0 se não tocou)
const ultimo = new Map(), dura = new Map();
export function falar(quem, animal, volume, lado = 0) {
  if (!ctx || !ligado || ctx.state !== 'running' || volume < .01 || !SONS[animal]?.length) return 0; // Gosma, Ninja e Caçador Galáctico são mudos
  let k = Math.floor(Math.random() * (SONS[animal]?.length ?? 0)); if (k === ultimo.get(quem)) k = (k + 1) % SONS[animal].length; ultimo.set(quem, k);
  trechos(animal).then((l) => {
    if (!l[k]) return;
    dura.set(`${animal}${k}`, l[k].duration);
    const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = l[k]; f.playbackRate.value = .94 + Math.random() * .12; g.gain.value = volume; f.connect(g);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, lado)); g.connect(p); p.connect(saida); } else g.connect(saida);
    f.start(); tocados.n++; tocados.ult = [quem, animal, volume, lado];
  });
  return dura.get(`${animal}${k}`) ?? SONS[animal][k].length * .75 / 6000; // antes de abrir, calcula pelo tamanho
}
export const tocados = { n: 0, ult: null, estado: () => ctx?.state };
// bipe do alarme, feito na hora
export function bipe(volume = .12) {
  if (!ctx || !ligado || ctx.state !== 'running') return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(620, t); o.frequency.linearRampToValueAtTime(430, t + .32);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume, t + .03); g.gain.linearRampToValueAtTime(0, t + .36); o.connect(g); g.connect(saida); o.start(t); o.stop(t + .38);
}
// efeito curto: um dos trechos da lista, sem repetir o anterior
export function efeito(lista, volume, lado = 0, taxa = 1) {
  if (!ctx || !ligado || ctx.state !== 'running' || volume < .008) return;
  let k = Math.floor(Math.random() * SONS[lista].length); if (k === ultimo.get(lista)) k = (k + 1) % SONS[lista].length; ultimo.set(lista, k);
  trechos(lista).then((l) => {
    if (!l[k]) return;
    const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = l[k]; f.playbackRate.value = taxa * (.93 + Math.random() * .14); g.gain.value = volume; f.connect(g);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, lado)); g.connect(p); p.connect(saida); } else g.connect(saida);
    f.start(); tocados[lista] = (tocados[lista] || 0) + 1;
  });
}
// som contínuo das rodas: fica tocando em volta e só o volume muda
let rodas = null;
export function carrinho(volume, lado = 0) {
  if (!ctx || ctx.state !== 'running') return;
  if (!ligado) volume = 0;
  if (!rodas) {
    if (volume < .008) return;
    rodas = {}; trechos('Carrinho').then((l) => {
      if (!l[0]) return; const f = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner?.(); f.buffer = l[0]; f.loop = true; f.loopStart = .1; f.loopEnd = .1 + VOLTA_CARRINHO; g.gain.value = 0;
      f.connect(g); if (p) { g.connect(p); p.connect(saida); } else g.connect(saida); f.start(0, .1); rodas = { g, p };
    });
    return;
  }
  if (rodas.g) { rodas.g.gain.setTargetAtTime(volume, ctx.currentTime, .09); rodas.p?.pan.setTargetAtTime(Math.max(-.8, Math.min(.8, lado)), ctx.currentTime, .1); tocados.rodas = volume; }
}
export function campainha(volume, lado = 0) { // elevador chegou
  if (!ctx || !ligado || ctx.state !== 'running' || volume < .01) return;
  for (const [f, d] of [[880, 0], [660, .16]]) { const t = ctx.currentTime + d, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume * .3, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + .7); o.connect(g); g.connect(saida); o.start(t); o.stop(t + .72); }
}
export function robo(volume, lado = 0, tipo = 'liga') { // liga: sobe; desliga: desce; pronto: dois toques
  if (!ctx || !ligado || ctx.state !== 'running' || volume < .01) return;
  const N = { liga: [[520, 0], [700, .12], [1040, .24]], desliga: [[900, 0], [600, .14], [380, .28]], pronto: [[1040, 0], [1040, .16]] }[tipo];
  for (const [f, d] of N) { const t = ctx.currentTime + d, o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume * .22, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + .13); o.connect(g); g.connect(saida); o.start(t); o.stop(t + .15); }
}
const caixinhas = [];
export function musica(i, faixa, volume, lado = 0) { // um aparelho por rádio; devolve a duração da faixa
  if (!ctx || ctx.state !== 'running') return 0;
  if (!caixinhas[i]) { if (faixa < 0) return 0; caixinhas[i] = criarRadio(ctx, saida); }
  return caixinhas[i].tocar(faixa, ligado ? volume : 0, lado);
}
// respiração abafada: puxa o ar e solta
let ar = null;
export function respirar(volume, lado = 0) {
  if (!ctx || !ligado || ctx.state !== 'running' || volume < .01) return;
  if (!ar) { const n = ctx.sampleRate * 2, d = (ar = ctx.createBuffer(1, n, ctx.sampleRate)).getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  for (const [d, dura_, f0, f1, v] of [[0, .85, 520, 980, .7], [1.05, 1.15, 760, 380, 1]]) {
    const t = ctx.currentTime + d, f = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner?.(); f.buffer = ar; q.type = 'bandpass'; q.Q.value = 1.1;
    q.frequency.setValueAtTime(f0, t); q.frequency.linearRampToValueAtTime(f1, t + dura_); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume * v, t + dura_ * .4); g.gain.linearRampToValueAtTime(0, t + dura_);
    f.connect(q); q.connect(g); if (p) { p.pan.value = Math.max(-.8, Math.min(.8, lado)); g.connect(p); p.connect(saida); } else g.connect(saida); f.start(t, Math.random() * .5); f.stop(t + dura_ + .02);
  }
  tocados.respira = (tocados.respira || 0) + 1;
}
// chiado contínuo: o fogo estala e o extintor sopra
const chiados = {};
export function chiado(nome, volume, lado = 0) {
  if (!ctx || ctx.state !== 'running') return; if (!ligado) volume = 0; let c = chiados[nome];
  if (!c) {
    if (volume < .01) return; const n = ctx.sampleRate * 2, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let v = 0;
    for (let i = 0; i < n; i++) { v = v * .97 + (Math.random() * 2 - 1) * .03; d[i] = nome === 'fogo' ? v * 5 + (Math.random() < .0006 ? (Math.random() * 2 - 1) * .9 : 0) : (Math.random() * 2 - 1) * .5; }
    const f = ctx.createBufferSource(), g = ctx.createGain(), q = ctx.createBiquadFilter(), p = ctx.createStereoPanner?.(); f.buffer = b; f.loop = true; q.type = nome === 'fogo' ? 'lowpass' : 'bandpass'; q.frequency.value = nome === 'fogo' ? 1500 : 3200; g.gain.value = 0; f.connect(q); q.connect(g); if (p) { g.connect(p); p.connect(saida); } else g.connect(saida); f.start(); c = chiados[nome] = { g, p };
  }
  c.g.gain.setTargetAtTime(volume, ctx.currentTime, .07); c.p?.pan.setTargetAtTime(Math.max(-.8, Math.min(.8, lado)), ctx.currentTime, .07);
}

// magia da arena: bola de cada elemento, acerto, escudo, onda, ponto e torcida, tudo feito na hora
let areia = null;
const VOZ = { feitico: [['sine', 520, 980, .7, .1], ['triangle', 780, 1470, .6, .07, .12], ['sine', 1040, 1960, .5, .05, .26]], lanca: [['ar', 500, 3200, .35, .6], ['sine', 300, 1300, .3, .16]], fumaca: [['ar', 900, 220, 1.6, .7], ['sine', 180, 70, .5, .22]], corda: [['ar', 1600, 600, .3, .4], ['triangle', 210, 150, .22, .12, .1]], salto: [['ar', 400, 1500, .4, .6]], pouso: [['sine', 130, 38, .38, .6], ['ar', 700, 160, .3, .6]], peito: [['sine', 150, 62, .17, .6], ['ar', 420, 180, .08, .3]], espada: [['ar', 2600, 6200, .24, .5], ['triangle', 2300, 3100, .16, .04]], golpe: [['sine', 160, 40, .5, .5], ['ar', 5200, 900, .4, .6], ['triangle', 1900, 1500, .6, .09]], grito: [['sawtooth', 150, 210, .6, .12], ['ar', 700, 1300, .8, .5], ['triangle', 2400, 2900, .9, .05, .1]],
  agua: [['ar', 900, 260, .5, .9], ['ar', 2600, 900, .35, .4, .08], ['sine', 240, 70, .3, .25]], laser: [['sawtooth', 1900, 260, .16, .075], ['sine', 900, 180, .2, .12], ['ar', 5200, 1800, .1, .22]], faisca: [['ar', 6200, 2600, .12, .4], ['square', 1300, 420, .07, .05]], corte: [['ar', 900, 3400, .22, .8], ['triangle', 320, 120, .16, .1]], machado: [['ar', 2400, 500, .16, .7], ['square', 190, 60, .16, .16]], giro: [['ar', 500, 1500, .5, .6], ['ar', 700, 1900, .5, .5, .5], ['ar', 700, 1900, .5, .5, 1.05], ['ar', 700, 1500, .6, .45, 1.6], ['sine', 140, 260, 2.2, .1]], chute: [['ar', 300, 900, .2, .6], ['sine', 150, 45, .22, .35, .2]], quebra: [['ar', 5200, 1200, .4, .6], ['triangle', 1500, 300, .4, .12]], recarga: [['square', 500, 700, .06, .05], ['ar', 2600, 3200, .08, .3, .5], ['square', 700, 1100, .08, .06, 1.4]], nasce: [['sine', 260, 1040, .7, .14], ['triangle', 520, 1560, .6, .07, .15]],
  bola0: [['sawtooth', 420, 120, .28, .1], ['ar', 900, 300, .3, .5]], bola1: [['triangle', 1500, 700, .22, .16], ['ar', 4200, 2600, .16, .25]], bola2: [['square', 1900, 240, .13, .07], ['ar', 6000, 3000, .09, .35]], bola3: [['ar', 700, 1900, .3, .7]], acerto: [['square', 240, 70, .13, .12], ['ar', 1800, 500, .12, .5]], parede: [['ar', 1400, 400, .1, .3]], escudo: [['sine', 330, 760, .3, .22], ['triangle', 660, 990, .3, .08]], impulso: [['ar', 500, 2600, .34, .7], ['sine', 260, 620, .26, .12]], onda: [['sine', 170, 42, .6, .42], ['ar', 1100, 180, .5, .8]], pegou: [['triangle', 660, 660, .1, .2], ['triangle', 990, 990, .22, .2, .1]], ponto: [['triangle', 523, 523, .12, .22], ['triangle', 659, 659, .12, .22, .12], ['triangle', 784, 784, .4, .24, .24]], torcida: [['ar', 900, 1500, 1.9, .55], ['ar', 1700, 1100, 1.5, .3, .15]] };
// gravações curtas dos golpes: [arquivo, volume, intervalo mínimo em ms]. Enquanto o arquivo não chega, vale o som feito na hora
const GRAVADO = { laser: ['laser', .9, 60], faisca: ['acerto', .8, 90], machado: ['machado', .8, 110], estouro: ['estouro', .9, 160] }, gravados = {}, tocouEm = {};
export function prepararGolpes() { if (!ctx) return; for (const k in GRAVADO) gravados[k] ??= fetch(`modelos/som-${GRAVADO[k][0]}.mp3`).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => new Promise((ok, erro) => { ctx.decodeAudioData(b, ok, erro); })).then((b) => (gravados[k] = b)).catch(() => { delete gravados[k]; }); }
function gravacao(nome, volume, lado) {
  const b = gravados[nome]; if (!b?.duration) { prepararGolpes(); return false; } const h = performance.now(), [, v, min] = GRAVADO[nome]; if (h - (tocouEm[nome] ?? -999) < min) return true; tocouEm[nome] = h;
  const f = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner?.(); f.buffer = b; f.playbackRate.value = .95 + Math.random() * .1; g.gain.value = volume * v; f.connect(g); if (p) { p.pan.value = Math.max(-.8, Math.min(.8, lado)); g.connect(p); p.connect(saida); } else g.connect(saida); f.start(); tocados[`g_${nome}`] = (tocados[`g_${nome}`] || 0) + 1; return true;
}
export function magia(nome, volume, lado = 0) {
  if (GRAVADO[nome] && ctx && ligado && ctx.state === 'running' && volume >= .02 && gravacao(nome, volume, lado)) return;
  if (!ctx || !ligado || ctx.state !== 'running' || volume < .02 || !VOZ[nome]) return;
  if (!areia) { const n = ctx.sampleRate * 2, d = (areia = ctx.createBuffer(1, n, ctx.sampleRate)).getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  const sai = ctx.createStereoPanner?.() ?? ctx.createGain(); if (sai.pan) sai.pan.value = Math.max(-.8, Math.min(.8, lado)); sai.connect(saida);
  for (const [tipo, f0, f1, dura_, v, d = 0] of VOZ[nome]) { const t = ctx.currentTime + d, g = ctx.createGain(); let o; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(volume * v, t + Math.min(.02, dura_ * .1) + (nome === 'torcida' ? .25 : 0)); g.gain.exponentialRampToValueAtTime(.0008, t + dura_); if (tipo === 'ar') { o = ctx.createBufferSource(); o.buffer = areia; const q = ctx.createBiquadFilter(); q.type = 'bandpass'; q.Q.value = .9; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + dura_); o.connect(q); q.connect(g); } else { o = ctx.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dura_); o.connect(g); } g.connect(sai); o.start(t); o.stop(t + dura_ + .03); }
}
