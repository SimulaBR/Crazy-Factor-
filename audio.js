// Som dos animais, com distância e lado. O navegador só libera áudio depois de um toque: iniciar() vem do botão de entrar.
import { SONS, VOLTA_CARRINHO } from './sons.js?v=261226222821';
import { criarRadio } from './radio.js?v=261226222821';

// os animais novos ainda não têm som próprio: usam o de um parecido até chegar o deles
const VOZ = { Tartaruga: 'Castor', Quati: 'Guaxinim', Lula: 'Ornitorrinco', Texugo: 'Furao', Raposa: 'Furao', Tatu: 'Castor', Jacare: 'Ornitorrinco', Macaco: 'Lemure', Gremlin: 'Lemure', Goblin: 'Furao', Gosma: 'Ornitorrinco', Coruja: 'Pinguim', Ciclope: 'Pinguim', Ferrugem: 'Ornitorrinco', Anubis: 'Furao', Soldado: 'Castor', Ninja: 'Guaxinim', Gnomo: 'Castor' };
for (const [a, b] of Object.entries(VOZ)) SONS[a] ??= SONS[b];

let ctx = null, saida = null, ligado = true;
const prontos = new Map();
export function iniciar() {
  try {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); saida = ctx.createDynamicsCompressor(); saida.connect(ctx.destination); }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch { ctx = null; }
}
export const ligar = (v) => { ligado = v; };
function trechos(animal) {
  if (!prontos.has(animal)) prontos.set(animal, Promise.all((SONS[animal] ?? []).map((b) => { const t = atob(b), u = new Uint8Array(t.length); for (let i = 0; i < u.length; i++) u[i] = t.charCodeAt(i); return new Promise((ok, erro) => { ctx.decodeAudioData(u.buffer, ok, erro); }); })).catch(() => []));
  return prontos.get(animal);
}
// toca um trecho ao acaso e devolve quantos segundos ele dura (0 se não tocou)
const ultimo = new Map(), dura = new Map();
export function falar(quem, animal, volume, lado = 0) {
  if (!ctx || !ligado || ctx.state !== 'running' || volume < .01) return 0;
  let k = Math.floor(Math.random() * (SONS[animal]?.length ?? 0)); if (k === ultimo.get(quem)) k = (k + 1) % SONS[animal].length; ultimo.set(quem, k);
  trechos(animal).then((l) => {
    if (!l[k]) return;
    dura.set(`${animal}${k}`, l[k].duration);
    const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = l[k]; f.playbackRate.value = .94 + Math.random() * .12; g.gain.value = volume; f.connect(g);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, lado)); g.connect(p); p.connect(saida); } else g.connect(saida);
    f.start(); tocados.n++; tocados.ult = [quem, animal, volume, lado];
  });
  return dura.get(`${animal}${k}`) ?? .7;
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
