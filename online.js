// Ligação com o servidor das partidas: a portaria (grupos e fila) e a sala (a partida em si).
import { SALAS } from './salas.js?v=261228124521';
const base = SALAS.trim().replace(/\/+$/, '').replace(/^http/, 'ws');
export const temSalas = /^wss?:\/\//.test(base);
const GUARDA = 'nave-volta';
export const pendente = () => { try { const v = JSON.parse(localStorage.getItem(GUARDA)); return v && Date.now() - v.em < 2 * 3600e3 ? v : null; } catch { return null; } };
const anotar = (v) => { try { if (v) localStorage.setItem(GUARDA, JSON.stringify({ ...v, em: Date.now() })); else localStorage.removeItem(GUARDA); } catch { /* sem armazenamento */ } };

// fio que avisa se morreu em silêncio (troca de Wi-Fi para 4G, por exemplo)
function fio(rota, { abriu, chegou, caiu, som }) {
  const w = new WebSocket(base + rota); w.binaryType = 'arraybuffer'; let ouvi = Date.now(), vivo = true;
  const fim = (c) => { if (!vivo) return; vivo = false; clearInterval(t); caiu(c); };
  const t = setInterval(() => { if (Date.now() - ouvi > 25000) { fim(0); w.close(); } else if (w.readyState === 1) w.send('{"t":"p"}'); }, 10000);
  w.onopen = () => { ouvi = Date.now(); abriu(); }; w.onmessage = (e) => { ouvi = Date.now(); if (typeof e.data !== 'string') { if (vivo) som?.(new Uint8Array(e.data)); return; } let d; try { d = JSON.parse(e.data); } catch { return; } if (d?.t !== 'p' && vivo) chegou(d); }; w.onclose = (e) => fim(e.code); w.onerror = () => {};
  return { mandar(o) { if (w.readyState === 1) w.send(JSON.stringify(o)); return w.readyState === 1; }, falar(b) { if (w.readyState === 1 && w.bufferedAmount < 6000) w.send(b); }, fechar() { if (!vivo) return; vivo = false; clearInterval(t); w.close(); } };
}

export class Portaria { // aviso(mensagem) recebe tudo que a portaria diz
  constructor(vale, aviso) { this.vale = vale; this.aviso = aviso; this.grupo = ''; this.f = null; this.vez = 0; this.fechada = false; this.pronta = false; }
  async ligar(grupo = '') {
    if (grupo) this.grupo = grupo; const vez = ++this.vez; let token; try { token = await this.vale(); } catch (e) { return this.aviso({ t: 'erro', e: e.tipo ?? 'servidor' }); } if (vez !== this.vez || this.fechada) return;
    this.f?.fechar(); this.f = fio('/portaria', {
      abriu: () => this.f.mandar({ t: 'oi', token, g: this.grupo, mp: 7 }),
      chegou: (d) => { if (d.t === 'pronto') { this.pronta = true; this.tentou = 0; } if (d.t === 'grupo') this.grupo = d.c; if (d.t === 'erro' && ['sessao', 'conta', 'outro', 'pausa'].includes(d.e)) this.fechar(); if (d.t === 'sala' || d.t === 'volta') anotar({ sala: d.sala, b: d.b }); this.aviso(d); },
      caiu: () => { this.pronta = false; if (this.fechada || vez !== this.vez) return; this.tentou = (this.tentou ?? 0) + 1; this.aviso({ t: 'caiu', n: this.tentou }); setTimeout(() => { if (!this.fechada && vez === this.vez) this.ligar(); }, Math.min(8000, 700 * 2 ** this.tentou)); },
    });
  }
  mandar(o) { return this.f?.mandar(o) ?? false; }
  fechar() { this.fechada = true; this.vez++; this.f?.fechar(); this.f = null; }
}

// mesma forma da rede local do jogo: publicar(estado), sair(), estado
export class RedeSala {
  constructor(sala, b, aviso) { Object.assign(this, { nome: sala, b, aviso, eu: '', estado: 'ligando', sala: null, dados: new Map(), espera: [], correndo: false, ultimo: {}, tentou: 0, fim: false, desde: Date.now() }); this.ligar(); }
  mudar(e) { if (this.estado !== e) { this.estado = e; this.aoEstado?.(e); } }
  ligar() {
    this.sala = fio(`/sala/${this.nome}`, {
      som: (b) => { if (this.correndo && b.length > 6) this.aoVoz?.(`p${b[0]}`, b.subarray(1)); },
      abriu: () => { this.dados.clear(); this.ultimo = {}; this.sala?.mandar({ t: 'oi', b: this.b }); },
      chegou: (d) => {
        if (d.t === 'eu') { this.eu = d.id; this.quem = d; this.tentou = 0; this.desde = 0; this.mudar('junto'); this.aviso({ t: 'dentro' }); return; }
        if (d.t !== 'q') return this.aviso(d);
        if (Array.isArray(d.l)) for (const [id, x] of d.l) this.dados.set(id, { ...this.dados.get(id), ...x });
        if (this.correndo) this.aoPacote(d, this.dados); else { this.espera.push(d); if (this.espera.length === 1) this.aviso({ t: 'comecou' }); }
      },
      caiu: (c) => {
        const motivo = { 4000: 'saiu', 4001: 'outro', 4003: 'vencida', 4004: 'vencida', 4005: 'acabou' }[c]; if (this.fim) return; this.mudar('ligando'); this.desde ||= Date.now(); this.ultimoFio = null;
        if (motivo || Date.now() - this.desde > 120000 || (!this.eu && this.tentou >= 4)) { this.fim = true; if (motivo !== 'outro') anotar(null); return this.correndo ? this.aoFim(motivo ?? 'internet') : this.aviso({ t: 'fim', motivo: motivo ?? 'internet' }); }
        this.tentou++; setTimeout(() => { if (!this.fim) this.ligar(); }, Math.min(5000, 500 * 2 ** this.tentou));
      },
    });
  }
  comecar() { this.correndo = true; const l = this.espera; this.espera = []; for (const d of l) this.aoPacote(d, this.dados); }
  publicar(r) { // manda só o que mudou
    if (this.estado !== 'junto') return; const { p, a, d, f, w, m, o, q, z, k, e } = r, d_ = { p, a, d, f, w, m, o, q, z, e, k: [k[0], 0, 0, 0, k[4], 0] }, sai = {}; let tem = false;
    for (const n in d_) { const s = JSON.stringify(d_[n]); if (this.ultimo[n] !== s) { this.ultimo[n] = s; sai[n] = d_[n]; tem = true; } } if (tem) this.sala?.mandar({ t: 'e', d: sai });
  }
  enviar(d) { if (this.estado === 'junto') this.sala?.mandar({ t: 'e', d }); }
  falar(b) { if (this.estado === 'junto') this.sala?.falar(b); }
  abandonar() { this.sala?.mandar({ t: 'sair' }); anotar(null); this.sair(); }
  terminou() { anotar(null); }
  sair() { this.fim = true; const s = this.sala; this.sala = null; setTimeout(() => s?.fechar(), 300); }
}
