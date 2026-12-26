// Voz da reunião: apertar para falar. O som vai para o servidor da partida, que repassa a quem pode ouvir.
// 16 mil amostras por segundo, 4 bits cada (ADPCM). Cada pacote de 60 ms se entende sozinho.
const TAXA = 16000, TAM = 960;
const PASSOS = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767];
const ANDA = [-1, -1, -1, -1, 2, 4, 6, 8], limite = (v, a, b) => (v < a ? a : v > b ? b : v);
const passoDe = (e, c) => { // e = { p: valor, i: índice }; c = 4 bits
  const s = PASSOS[e.i]; let d = s >> 3; if (c & 4) d += s; if (c & 2) d += s >> 1; if (c & 1) d += s >> 2;
  e.p = limite(c & 8 ? e.p - d : e.p + d, -32768, 32767); e.i = limite(e.i + ANDA[c & 7], 0, 88); return e.p;
};
export function apertar(som, e) { // Float32 → bytes
  const b = new Uint8Array(4 + som.length / 2), v = new DataView(b.buffer); v.setInt16(1, e.p, true); b[3] = e.i;
  for (let n = 0; n < som.length; n++) {
    let d = Math.round(limite(som[n], -1, 1) * 32767) - e.p, c = 0, s = PASSOS[e.i]; if (d < 0) { c = 8; d = -d; }
    if (d >= s) { c |= 4; d -= s; } s >>= 1; if (d >= s) { c |= 2; d -= s; } s >>= 1; if (d >= s) c |= 1;
    passoDe(e, c); b[4 + (n >> 1)] |= n & 1 ? c << 4 : c;
  } return b;
}
export function abrir(b) { // bytes → Float32
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), e = { p: v.getInt16(1, true), i: Math.min(88, b[3]) }, f = new Float32Array((b.length - 4) * 2);
  for (let n = 0; n < f.length; n++) f[n] = passoDe(e, (b[4 + (n >> 1)] >> (n & 1 ? 4 : 0)) & 15) / 32768; return f;
}
const OUVIDO = `registerProcessor('ouvido', class extends AudioWorkletProcessor {
  constructor() { super(); this.f = new Float32Array(${TAM}); this.n = 0; this.r = sampleRate / ${TAXA}; this.t = 0; this.s = 0; this.k = 0; }
  process([e]) { const c = e[0]; if (c) for (const x of c) { this.s += x; this.k++; if (++this.t >= this.r) { this.t -= this.r; this.f[this.n++] = this.s / this.k; this.s = this.k = 0; if (this.n === ${TAM}) { this.port.postMessage(this.f.slice()); this.n = 0; } } } return true; }
});`;

export class Voz { // enviar(bytes), mudou(): avisa que alguém começou ou parou de falar
  constructor({ enviar, mudou }) { this.enviar = enviar; this.mudou = mudou; this.ctx = null; this.mic = null; this.falando = false; this.quer = false; this.e = { p: 0, i: 0 }; this.seq = 0; this.gente = new Map(); this.mudos = new Set(); this.volume = 1; this.recebidos = 0; }
  static serve() { return !!(navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode); }
  contexto() { this.ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); return this.ctx; }
  async ligar() { // pede o microfone uma vez por reunião
    if (this.mic) return this.mic; return this.pedindo ??= (async () => {
      const c = this.contexto(), fluxo = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      try {
        if (!this.modulo) { const u = URL.createObjectURL(new Blob([OUVIDO], { type: 'text/javascript' })); this.modulo = c.audioWorklet.addModule(u).finally(() => URL.revokeObjectURL(u)); } await this.modulo;
        const fonte = c.createMediaStreamSource(fluxo), no = new AudioWorkletNode(c, 'ouvido', { numberOfOutputs: 1 }), quieto = c.createGain(); quieto.gain.value = 0;
        no.port.onmessage = ({ data }) => { if (this.falando) { const b = apertar(data, this.e); b[0] = this.seq = (this.seq + 1) & 255; this.enviar(b); } };
        fonte.connect(no).connect(quieto).connect(c.destination); this.mic = { fluxo, fonte, no, quieto };
      } catch (e) { fluxo.getTracks().forEach((t) => t.stop()); throw e; }
      if (this.fechou) { this.fechou = false; this.desligar(); } return this.mic;
    })().finally(() => { this.pedindo = null; });
  }
  async apertou() { // devolve '' ou o motivo de não falar: 'negado', 'sem', 'solte' (a permissão tirou o dedo do botão)
    this.quer = true; this.fechou = false; const t = performance.now();
    try { await this.ligar(); } catch (e) { this.quer = false; return e?.name === 'NotAllowedError' || e?.name === 'SecurityError' ? 'negado' : 'sem'; }
    if (!this.quer) return performance.now() - t > 600 ? 'solte' : ''; this.falando = true; this.mudou(); return '';
  }
  soltou() { this.quer = false; if (this.falando) { this.falando = false; this.mudou(); } }
  desligar() { this.soltou(); if (this.pedindo && !this.mic) this.fechou = true; const m = this.mic; this.mic = null; if (m) { m.no.port.onmessage = null; m.fonte.disconnect(); m.no.disconnect(); m.quieto.disconnect(); m.fluxo.getTracks().forEach((t) => t.stop()); } }
  chegou(id, b) {
    if (b.length < 8) return; let g = this.gente.get(id); if (!g) this.gente.set(id, g = { vez: 0, ate: 0 }); const era = g.ate > performance.now(); g.ate = performance.now() + 350; clearTimeout(g.fim); g.fim = setTimeout(this.mudou, 380); if (!era) this.mudou();
    if (this.mudos.has(id) || !this.volume) return; const c = this.contexto(); if (c.state !== 'running') return; this.recebidos++;
    const f = abrir(b), s = c.createBuffer(1, f.length, TAXA), q = c.createBufferSource(), v = c.createGain(), h = c.currentTime; s.copyToChannel(f, 0); q.buffer = s; v.gain.value = this.volume;
    if (g.vez > h + .7) return; if (g.vez < h + .01) { g.vez = h + .14; v.gain.setValueAtTime(0, g.vez); v.gain.linearRampToValueAtTime(this.volume, g.vez + .012); } // folga contra atraso da internet
    q.connect(v).connect(c.destination); q.start(g.vez); g.vez += f.length / TAXA;
  }
  fala(id) { return (this.gente.get(id)?.ate ?? 0) > performance.now(); }
  mudo(id) { if (!this.mudos.delete(id)) this.mudos.add(id); this.mudou(); }
  novaReuniao() { this.gente.clear(); } acabou() { this.desligar(); this.gente.clear(); this.mudos.clear(); }
}
