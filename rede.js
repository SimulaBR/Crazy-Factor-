// Conexão entre os jogadores. O jogo só conhece esta classe, então dá para
// trocar o serviço por trás (hoje: o canal ao vivo da página) sem mexer no resto.
//
//   estado: 'fora' | 'ligando' | 'junto' | 'sozinho'
//   entrar(sala, dados), publicar(dados) com o estado absoluto deste jogador, sair()
//   aoMudar(outros) recebe [{ id, dados }] de quem está na mesma sala
export const LIMITE = 14;

export class Rede {
  constructor({ aoMudar, aoEstado }) {
    this.aoMudar = aoMudar; this.aoEstado = aoEstado;
    this.estado = 'fora'; this.sala = null; this.nome = ''; this.vez = 0; this.eu = ''; this.ouvindo = false;
    this.canal = Promise.resolve().then(() => window.claude?.use?.('room') ?? null).catch(() => null);
  }
  mudar(e) { if (this.estado !== e) { this.estado = e; this.aoEstado(e); } }

  async entrar(nome, dados) {
    const vez = ++this.vez;
    if (this.nome !== nome) this.aoMudar([]);
    this.nome = nome;
    if (!this.sala) this.mudar('ligando');
    const canal = await this.canal;
    if (vez !== this.vez) return;
    if (!canal) return this.mudar('sozinho');
    // todos usam o mesmo canal da página; o campo "s" separa os grupos
    this.sala = canal;
    this.enviar({ ...dados, s: nome });
    if (this.ouvindo) { this.receber(canal.peers()); this.mudar(canal.connected() ? 'junto' : 'ligando'); return; }
    this.ouvindo = true;
    const fim = () => { this.sala = null; this.ouvindo = false; this.aoMudar([]); this.mudar('sozinho'); };
    canal.onPeers(({ peers }) => this.receber(peers), fim);
    canal.onConnection((on) => { if (this.nome && this.sala) this.mudar(on ? 'junto' : 'ligando'); });
  }
  receber(peers) {
    if (!this.nome) return;
    const outros = [];
    for (const p of peers) {
      if (p.kind !== 'viewer') continue;
      if (p.sameTab) this.eu = p.peer;
      else if (p.presence?.s === this.nome && typeof p.presence.an === 'string') outros.push({ id: p.peer, dados: p.presence });
    }
    this.aoMudar(outros);
  }
  enviar(dados) { this.sala?.presence(dados).catch(() => {}); }
  publicar(dados) { if (this.nome) this.enviar(dados); }
  sair() { this.vez++; this.nome = ''; this.enviar({ s: null }); this.aoMudar([]); this.mudar('fora'); }
}
