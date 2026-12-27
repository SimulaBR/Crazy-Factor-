// Rádio da nave: músicas originais, tocadas por instrumentos feitos na hora.
// Para pôr uma gravação na lista: { nome, dura: segundos, arquivo: 'modelos/nome.mp3' }. O servidor usa a duração para passar à próxima.
const N = (n) => 440 * 2 ** ((n - 69) / 12);
export const MUSICAS = [
  { nome: 'Órbita calma', bpm: 80, dura: 96, base: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]], voz: 'triangle', ritmo: 'calmo', tema: [76, 0, 74, 72, 0, 0, 67, 0, 69, 0, 72, 0, 71, 0, 0, 0, 72, 0, 71, 67, 0, 0, 64, 0, 67, 0, 0, 69, 0, 0, 0, 0] },
  { nome: 'Baile dos guaxinins', bpm: 116, dura: 99, base: [[50, 57, 62, 65], [55, 59, 62, 65], [48, 55, 60, 64], [57, 61, 64, 67]], voz: 'square', ritmo: 'baile', tema: [74, 0, 77, 0, 74, 72, 0, 69, 71, 0, 74, 0, 71, 67, 0, 0, 72, 0, 76, 0, 72, 71, 0, 67, 69, 0, 73, 0, 76, 0, 73, 0] },
  { nome: 'Fuga no corredor', bpm: 142, dura: 94, base: [[52, 59, 64, 67], [48, 55, 60, 64], [50, 57, 62, 66], [47, 54, 59, 63]], voz: 'sawtooth', ritmo: 'rapido', tema: [76, 0, 76, 79, 0, 76, 0, 74, 72, 0, 72, 76, 0, 72, 0, 71, 74, 0, 74, 78, 0, 74, 0, 72, 71, 0, 75, 0, 78, 0, 75, 71] },
  { nome: 'Bolso de molas', dura: 180.5, arquivo: 'modelos/musica-molas.mp3' },
  { nome: 'Abertura tropeçante', dura: 181.5, arquivo: 'modelos/musica-tropeco.mp3' },
  { nome: 'Valsa do garçom bambo', dura: 180, arquivo: 'modelos/musica-valsa.mp3' },
];
// gravações abertas, divididas por todos os rádios. Em 22 kHz e um canal gastam pouca memória; some a que ninguém está tocando
const abertas = new Map(), ouvindo = new Map();
function abrir(m) {
  if (!abertas.has(m)) {
    const p = fetch(m.arquivo).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => { const c = new OfflineAudioContext(1, 1, 22050); return new Promise((ok, erro) => { c.decodeAudioData(b, ok, erro); }); });
    abertas.set(m, p); p.catch(() => { setTimeout(() => abertas.delete(m), 15000); }); // sem internet: tenta de novo depois
  }
  return abertas.get(m);
}
function trocarOuvida(radio, m) { if (m) ouvindo.set(radio, m); else ouvindo.delete(radio); const l = new Set(ouvindo.values()); for (const k of abertas.keys()) if (!l.has(k)) abertas.delete(k); }
export function criarRadio(ctx, destino) {
  const eu = {};
  const vol = ctx.createGain(), lado = ctx.createStereoPanner?.(), filtro = ctx.createBiquadFilter(); vol.gain.value = 0; filtro.type = 'highpass'; filtro.frequency.value = 170; // caixinha pequena, pouco grave
  filtro.connect(vol); if (lado) { vol.connect(lado); lado.connect(destino); } else vol.connect(destino);
  const ruido = ctx.createBuffer(1, ctx.sampleRate * .3, ctx.sampleRate); { const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  let atual = -1, prox = 0, passo = 0, fonte = null, vez = 0, inicio = 0, pedida = false;
  const nota = (f, t, d, g, tipo) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = tipo; o.frequency.value = f; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .012); a.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(a); a.connect(filtro); o.start(t); o.stop(t + d + .02); };
  const chiado = (t, d, g, corte) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = ruido; f.type = 'highpass'; f.frequency.value = corte; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(f); f.connect(a); a.connect(filtro); s.start(t); s.stop(t + d); };
  const bumbo = (t, g) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(90, t + .12); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0008, t + .18); o.connect(a); a.connect(filtro); o.start(t); o.stop(t + .2); };
  function colcheia(m, n, t, s) { // 32 colcheias = 4 compassos
    const k = n % 32, ac = m.base[k >> 3], c = k % 8, volta = (n >> 5) % 4;
    if (m.ritmo === 'calmo') { nota(N(ac[c % 4] + (c > 3 ? 12 : 0)), t, s * 2.4, .1, 'sine'); if (!c) { nota(N(ac[0] - 12), t, s * 7, .2, 'triangle'); for (const x of ac) nota(N(x), t, s * 7.5, .035, 'triangle'); } if (volta && c % 4 === 2) chiado(t, .05, .03, 6000); }
    else {
      if (c % 2 === 0) bumbo(t, c % 4 ? .2 : .42); if (c % 4 === 2) chiado(t, .14, .16, 1800); chiado(t, .035, c % 2 ? .07 : .04, 7000);
      const b = m.ritmo === 'baile' ? [1, 0, 0, 1, 0, 1, 1, 0] : [1, 1, 0, 1, 1, 0, 1, 1]; if (b[c]) nota(N(ac[0] - 12 + (c === 5 || c === 6 ? 7 : 0)), t, s * .9, .24, 'triangle');
      if (c % 2) for (const x of ac.slice(1)) nota(N(x), t, s * .6, .035, 'square');
    }
    const q = m.tema[(k + (volta === 2 ? 8 : 0)) % 32]; if (q && volta) nota(N(q + (volta === 3 ? 12 : 0)), t, s * (m.ritmo === 'calmo' ? 2.6 : 1.3), m.voz === 'triangle' ? .17 : .06, m.voz);
  }
  const parar = () => { vez++; try { fonte?.stop(); } catch { /* já parou */ } fonte = null; };
  return {
    // i: faixa ou -1. Devolve quantos segundos a faixa dura (0 se ainda não sabe)
    tocar(i, volume, pan) {
      vol.gain.setTargetAtTime(i < 0 ? 0 : volume, ctx.currentTime, .08); if (lado) lado.pan.setTargetAtTime(pan, ctx.currentTime, .08);
      if (i !== atual) {
        parar(); atual = i; passo = 0; prox = ctx.currentTime + .1; inicio = ctx.currentTime; pedida = false; trocarOuvida(eu, null);
      }
      const g = MUSICAS[i]?.arquivo && MUSICAS[i];
      if (g && !pedida && volume > .004) { // só baixa quando alguém está perto para ouvir, e entra no ponto certo da música
        pedida = true; const v = vez; trocarOuvida(eu, g);
        abrir(g).then((b) => { const t = ctx.currentTime - inicio; if (v !== vez || t >= b.duration) return; fonte = ctx.createBufferSource(); fonte.buffer = b; fonte.connect(filtro); fonte.start(0, t); }).catch(() => { if (v === vez) setTimeout(() => { if (v === vez) pedida = false; }, 16000); });
      }
      const m = MUSICAS[i]; if (!m || m.arquivo) return m?.dura ?? 0;
      const s = 30 / m.bpm; if (prox < ctx.currentTime - .5) { const p = Math.ceil((ctx.currentTime - prox) / s); passo += p; prox += p * s; }
      while (prox < ctx.currentTime + .25) { if (volume > .004) colcheia(m, passo, prox, s); passo++; prox += s; }
      return m.dura;
    },
  };
}
