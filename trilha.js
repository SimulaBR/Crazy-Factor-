// Música de fundo: uma no lobby e outra nas partidas de bandeira. Toca direto do arquivo, sem carregar tudo antes. Cada uma tem o seu botão de silenciar.
import * as Som from './audio.js?v=261229150840';
const FAIXA = { lobby: { arquivo: 'modelos/trilha-lobby.mp3', volume: .34 }, partida: { arquivo: 'modelos/trilha-partida.mp3', volume: .15 } }, abertas = {}; // partida mais baixa, para não cobrir os golpes
let quer = '', vigia = 0;
const chave = (k) => `nave-trilha-${k}`;
export const ligada = (k) => { try { return localStorage.getItem(chave(k)) !== '0'; } catch { return true; } };
export function trocar(k) { const v = !ligada(k); try { localStorage.setItem(chave(k), v ? '1' : '0'); } catch { /* sem armazenamento */ } cuidar(); return v; }
function abrir(k) {
  const c = Som.contexto(); if (!c || c.state !== 'running') return null;
  if (!abertas[k]) { const a = new Audio(FAIXA[k].arquivo), g = c.createGain(); a.loop = true; a.preload = 'auto'; g.gain.value = 0; c.createMediaElementSource(a).connect(g); g.connect(c.destination); abertas[k] = { a, g, some: 0 }; }
  return abertas[k];
}
function cuidar() { // confere de tempo em tempo: o som geral, a tela apagada e o toque que libera o áudio
  const c = Som.contexto(), h = performance.now();
  for (const k in FAIXA) {
    const toca = quer === k && ligada(k) && Som.somAtivo() && !document.hidden, m = toca ? abrir(k) : abertas[k]; if (!m || !c) continue;
    if (toca) { m.some = 0; if (m.a.paused) m.a.play().catch(() => {}); m.g.gain.setTargetAtTime(FAIXA[k].volume, c.currentTime, .6); }
    else if (!m.a.paused) { m.g.gain.setTargetAtTime(0, c.currentTime, .18); m.some ||= h; if (h - m.some > 900 || document.hidden) { m.a.pause(); m.some = 0; if (quer !== k && !document.hidden) m.a.currentTime = 0; } }
  }
}
export function tocar(k) { quer = k; if (!vigia) { vigia = setInterval(cuidar, 400); document.addEventListener('visibilitychange', cuidar); addEventListener('pointerdown', () => { if (quer && Som.contexto()?.state !== 'running') Som.iniciar(); }, { capture: true, passive: true }); } cuidar(); }
export function parar(k) { if (quer === k) { quer = ''; cuidar(); } }
export const estado = () => ({ quer, tocando: Object.keys(abertas).filter((k) => !abertas[k].a.paused), volume: Object.fromEntries(Object.entries(abertas).map(([k, m]) => [k, +m.g.gain.value.toFixed(3)])) });
