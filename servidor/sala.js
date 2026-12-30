// Uma sala = uma partida. Aqui se decide tudo: papéis, facadas, votos e quem ganhou. O celular só pede.
import { criarMotor, CORES } from './regras.js';
import { criarTesouro } from './tesouro.js';
import { criarRuinas } from './ruinas.js';
import { criarBandeira, MIN_TIME } from './bandeira.js';
import { criarCosmica } from './cosmica.js';
import { criarCorrida } from './corrida.js';
import { criarInfiltracao, POR_TIME } from './infiltracao.js';
import { ENDERECO, CHAVE } from '../config.js';
const NOMES_BOT = ['Pipoca', 'Faísca', 'Cometa', 'Bolacha', 'Parafuso', 'Biscoito', 'Sucata', 'Foguete', 'Bigode', 'Pudim', 'Turbina', 'Mochi', 'Pitanga'];
const ANIMAIS = ['Guaxinim', 'Pinguim', 'Lemure', 'Castor', 'Ornitorrinco', 'Furao', 'Tartaruga', 'Quati', 'Lula', 'Texugo', 'Raposa', 'Tatu', 'Jacare', 'Macaco', 'Gremlin', 'Goblin', 'Gosma', 'Coruja', 'Ciclope', 'Ferrugem', 'Anubis', 'Soldado', 'Ninja', 'Gnomo', 'Mago', 'Gorila', 'Samurai'], DOS_BONECOS = 6; // os bonecos ficam nos seis primeiros, para o celular não baixar todos
const PASSO = 50, VOZ = 484, VOZES = 4, JUNTAR = 15000, CAIU = 120000, VAZIA = 90000, MUDO = 45000;
export const impostores = (n) => (n >= 13 ? 3 : n >= 9 ? 2 : 1);
const agora = () => Date.now(), json = (o) => new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json' } });

const motorDe = (g) => (g.modo === 'ilha' ? criarTesouro() : g.modo === 'ruinas' ? criarRuinas() : g.modo === 'bandeira' ? criarBandeira() : g.modo === 'cosmica' ? criarCosmica() : g.modo === 'infiltracao' ? criarInfiltracao() : g.modo === 'corrida' ? criarCorrida({ pista: g.pista >= 0 ? g.pista : undefined, voltas: g.voltas || undefined, igual: !!g.cp }) : criarMotor({ ausente: CAIU, mapa: g.mapa ?? 0 }));
export class Sala {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.m = null; this.g = null; this.fios = new Map(); this.telas = new Set();
    ctx.blockConcurrencyWhile(async () => { // o servidor reiniciou no meio da partida: continua de onde parou
      const g = await ctx.storage.get('partida'); if (!g) return; this.g = g; this.m = motorDe(g); if (g.motor) this.m.voltar(g.motor); else this.povoar(); this.liberar(); this.rodar();
    });
  }
  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === '/preparar') { if (!this.g) await this.preparar(await req.json()); return json({ ok: true }); }
    if (!this.m) return new Response('Essa partida já acabou', { status: 410 });
    if (u.pathname.startsWith('/assistir/')) { // transmissão: recebe a corrida e não manda nada
      if (!this.g?.tv || u.pathname.slice(10) !== this.g.tv) return new Response('Transmissão encerrada', { status: 404 }); if (this.telas.size >= 10) return new Response('Lotada', { status: 429 });
      const p = new WebSocketPair(), [cl, f] = Object.values(p); f.accept(); f.visto = agora(); this.telas.add(f); const sai = () => this.telas.delete(f); f.addEventListener('close', sai); f.addEventListener('error', sai); f.addEventListener('message', () => { if (agora() - f.visto > 3000) this.mandar(f, { t: 'p' }); f.visto = agora(); });
      const q = this.m.pacote('tv', true); if (q) this.mandar(f, { t: 'q', ...q }); return new Response(null, { status: 101, webSocket: cl });
    }
    const par = new WebSocketPair(), [cliente, fio] = Object.values(par); fio.binaryType = 'arraybuffer'; fio.accept(); this.ouvir(fio); return new Response(null, { status: 101, webSocket: cliente });
  }
  async preparar({ id, modo, mapa = 0, gente, bots, pista = -1, voltas = 0, cp = null, tv = '' }) {
    const usadas = new Set(), cs = Object.keys(CORES), livre = (c) => { const x = Object.hasOwn(CORES, c) && !usadas.has(c) ? c : cs.find((q) => !usadas.has(q)); usadas.add(x); return x; };
    this.g = { id, modo, mapa, pista, voltas, cp, tv, criada: agora(), inicio: 0, gravada: false,
      gente: gente.map((p, i) => ({ id: `p${i}`, uid: p.uid, b: p.b, nome: p.nick, animal: ANIMAIS.includes(p.animal) ? p.animal : ANIMAIS[0], cor: livre(p.cor), rk: Number.isInteger(p.rk) ? p.rk : null, cl: typeof p.cl === 'string' ? p.cl : '', eq: Number.isInteger(p.eq) ? p.eq : 0, vs: Number.isInteger(p.vs) ? p.vs | 1 : 1, ck: typeof p.ck === 'string' ? p.ck : '', nv: p.nv === true, mt: Number.isInteger(p.mt) ? p.mt & 14 : 0, jz: p.jz === true, tx: p.tx === true, vz: p.vz === true, afk: false, saiu: false, caiu: agora() })) };
    const times = modo === 'bandeira' || modo === 'infiltracao' || modo === 'cosmica'; if (times) bots = this.doisTimes(modo === 'infiltracao' ? POR_TIME : MIN_TIME);
    this.g.bots = Array.from({ length: bots }, (_, i) => ({ nome: NOMES_BOT[i], animal: ANIMAIS[i % DOS_BONECOS], cor: livre('') })); if (modo === 'ilha' || modo === 'ruinas') { const n = Math.max(0, ...this.g.gente.map((p) => p.eq)) + 1; this.g.bots.forEach((b, i) => { b.eq = n + (i >> 1); }); } if (times) { const n = [0, 1].map((t) => this.g.gente.filter((p) => p.eq === t).length); for (const b of this.g.bots) { b.eq = n[0] <= n[1] ? 0 : 1; n[b.eq]++; } }
    this.m = motorDe(this.g); this.povoar(); this.liberar(); await this.guardar(); this.rodar();
  }
  doisTimes(minimo) { // amigos ficam juntos; as turmas maiores entram primeiro, sempre no time com menos gente. Devolve quantos bonecos faltam
    const m = new Map(), n = [0, 0]; for (const p of this.g.gente) { if (!m.has(p.eq)) m.set(p.eq, []); m.get(p.eq).push(p); } for (const l of [...m.values()].sort((a, b) => b.length - a.length)) { const t = n[0] === n[1] ? agora() & 1 : n[0] < n[1] ? 0 : 1; n[t] += l.length; for (const p of l) p.eq = t; } return Math.max(minimo, ...n) * 2 - n[0] - n[1];
  }
  povoar() { for (const p of this.g.gente) { if (p.jz) this.m.juiz(p.id); else this.m.pessoa(p.id, p); } this.g.bots.forEach((b, i) => this.m.boneco(i, b)); this.m.regras({ imp: impostores(this.g.gente.length + this.g.bots.length), cla: this.g.modo === 'classico' ? 1 : 0 }); }
  liberar() { for (const p of this.g.gente) this.m.livre(p.id, p.tx === true); } // quem pode escrever e ler texto livre
  async guardar() { if (!this.g) return; this.g.motor = this.m.J.f === 'espera' ? null : this.m.guardar(); await this.ctx.storage.put('partida', this.g); await this.ctx.storage.setAlarm(agora() + 10000); }
  async alarm() { if (this.g && this.m) await this.guardar(); } // mantém a sala acordada e a cópia de segurança em dia
  rodar() { clearInterval(this.relogio); this.antes = agora(); this.vez = 0; this.relogio = setInterval(() => { try { this.passo(); } catch (e) { console.error('passo', e?.stack ?? e); } }, PASSO); }
  mandar(fio, o) { try { fio.send(JSON.stringify(o)); } catch { /* caiu; o fechamento cuida */ } }
  ouvir(fio) {
    let eu = null, conta = 0, desde = agora(); fio.visto = agora(); const espera = setTimeout(() => { if (!eu) fio.close(4003, 'sem bilhete'); }, 8000);
    const fim = () => { clearTimeout(espera); if (eu && this.fios.get(eu.id) === fio) { this.fios.delete(eu.id); eu.caiu = agora(); this.m?.ligar(eu.id, false); } };
    fio.addEventListener('message', ({ data }) => {
      if (typeof data !== 'string') { fio.visto = agora(); if (eu && this.fios.get(eu.id) === fio) this.voz(eu, fio, data); return; }
      fio.visto = agora(); if (fio.visto - desde > 1000) { desde = fio.visto; conta = 0; } if (++conta > 40 || typeof data !== 'string' || data.length > 4000 || !this.m) return;
      let d; try { d = JSON.parse(data); } catch { return; } if (!d || typeof d !== 'object') return;
      if (!eu) {
        const p = d.t === 'oi' && this.g.gente.find((q) => q.b === d.b && !q.saiu); if (!p) return fio.close(4004, 'bilhete vencido');
        clearTimeout(espera); eu = p; const velho = this.fios.get(p.id); this.fios.set(p.id, fio); if (velho) velho.close(4001, 'entrou em outro aparelho');
        this.m.ligar(p.id, true); this.mandar(fio, { t: 'eu', id: p.id, cor: p.cor, nome: p.nome, animal: p.animal, rk: p.rk, modo: this.g.modo, tx: p.tx === true, vz: p.vz === true, so: this.g.gente.some((q) => q !== p && !q.tx) }); if (this.m.J.f === 'espera') this.contar(); return;
      }
      if (this.fios.get(eu.id) !== fio) return;
      if (d.t === 'p') return this.mandar(fio, { t: 'p' });
      if (d.t === 'sair') { this.sair(eu); return fio.close(4000, 'saiu'); }
      if (d.t === 'e' && d.d && typeof d.d === 'object') { try { this.m.receber(eu.id, d.d); this.anotarFala(eu); } catch (e) { console.error('receber', e?.stack ?? e); } }
    });
    fio.addEventListener('close', fim); fio.addEventListener('error', fim);
  }
  anotarFala(p) { // texto livre fica 7 dias no banco, só para conferir denúncia. Frase pronta não precisa
    const f = this.m.outros.get(p.id)?.fala; this.vistas ??= new Map(); if (!f || this.vistas.get(p.id) === f) return; this.vistas.set(p.id, f); const l = this.g.falas ??= []; if (!f.pr && l.length < 400) l.push({ u: p.uid, x: f.x, s: Math.round((agora() - (this.g.inicio || agora())) / 1000) });
  }
  voz(p, fio, som) { // apertar para falar: só vivo, só na reunião e na votação, no máximo quatro ao mesmo tempo
    if (!(som instanceof ArrayBuffer) || som.byteLength !== VOZ || !this.m || p.vz !== true || this.g.modo === 'infiltracao') return; const J = this.m.J, h = agora(); if ((J.f !== 'reuniao' && J.f !== 'votos') || !J.j.includes(p.id) || J.d.includes(p.id)) return;
    fio.vozes = Math.min(30, (fio.vozes ?? 30) + (h - (fio.vozEm ?? h)) * .019); fio.vozEm = h; if (fio.vozes < 1) return; fio.vozes--; // 60 ms por pacote, com folga
    this.falam ??= new Map(); for (const [id, t] of this.falam) if (h - t > 500) this.falam.delete(id); if (!this.falam.has(p.id) && this.falam.size >= VOZES) return; this.falam.set(p.id, h);
    const b = new Uint8Array(VOZ + 1); b[0] = Number(p.id.slice(1)); b.set(new Uint8Array(som), 1); for (const [id, f] of this.fios) if (id !== p.id && !J.y.includes(id) && this.g.gente.some((q) => q.id === id && q.vz === true)) { try { f.send(b); } catch { /* caiu */ } }
  }
  contar() { for (const f of this.fios.values()) this.mandar(f, { t: 'espera', n: this.fios.size, de: this.g.gente.length }); }
  sair(p) { // quem sai vivo abandona; quem já morreu pode ir embora sem perder nada
    const J = this.m.J; p.saiu = true; if (J.f !== 'fim' && !J.d.includes(p.id)) { p.afk = true; this.m.abandonar(p.id); } this.portaria('/soltou', { sala: this.g.id, uids: [p.uid] });
  }
  portaria(rota, d) { const r = this.env.PORTARIA.get(this.env.PORTARIA.idFromName('unica')).fetch(`https://portaria${rota}`, { method: 'POST', body: JSON.stringify(d) }).catch((e) => console.error(rota, e)); this.ctx.waitUntil?.(r); return r; }
  passo() {
    const h = agora(), dt = Math.min(.25, (h - this.antes) / 1000); this.antes = h; const { m, g } = this; if (!m) return;
    if (m.J.f === 'espera' && !g.inicio) { if ((this.fios.size && this.fios.size === g.gente.length) || h - g.criada > JUNTAR) { if (!this.fios.size) return h - g.criada > JUNTAR + 15000 ? this.fechar() : undefined; g.inicio = h; m.comecar(g.modo === 'rank', Object.fromEntries(g.gente.filter((p) => p.cl).map((p) => [p.id, p.cl]))); if (g.modo === 'classico') this.portaria('/classes', Object.fromEntries(g.gente.map((p) => [p.uid, m.J.cl[p.id] ?? '']))); this.guardar(); } else return; }
    for (const [id, f] of this.fios) if (h - f.visto > MUDO) { f.close(4002, 'sem sinal'); this.fios.delete(id); const p = g.gente.find((q) => q.id === id); p.caiu = h; m.ligar(id, false); }
    const vivos = g.gente.filter((p) => !m.J.d.includes(p.id));
    for (let r = dt; r > .001; r -= .05) m.passo(Math.min(.05, r));
    if (m.J.f !== 'fim') for (const p of vivos) if (!this.fios.has(p.id) && m.J.d.includes(p.id) && !m.J.y.includes(p.id) && !m.J.c.some((c) => c[0] === p.id) && h - p.caiu > CAIU) p.afk = true;
    if (m.J.p !== this.faseVista && !m.encerrado) { this.faseVista = m.J.p; // a fase também muda por pedido de jogador, fora deste passo
      if (m.J.f === 'fim') this.gravar(); this.guardar(); }
    if (this.telas.size && (this.vez + 1) % 2 === 0) { const q = m.pacote('tv'), x = q && JSON.stringify({ t: 'q', ...q }); for (const f of this.telas) { if (h - f.visto > 40000) { this.telas.delete(f); f.close(4002, 'sem sinal'); } else if (x) { try { f.send(x); } catch { this.telas.delete(f); } } } }
    if (++this.vez % 2 === 0) for (const [id, f] of this.fios) { const q = m.pacote(id); if (q) this.mandar(f, { t: 'q', ...q }); }
    const sozinha = !this.fios.size && g.gente.every((p) => p.saiu || h - p.caiu > VAZIA);
    if (m.encerrado || sozinha) { if (!g.gravada && g.inicio) { for (const p of g.gente) if (!m.J.d.includes(p.id)) p.afk = true; this.gravar(true); } this.fechar(); }
  }
  gravar(anulada = false) {
    const { g, m } = this; if (g.gravada) return; g.gravada = true; if (['ilha', 'ruinas', 'bandeira', 'infiltracao', 'cosmica', 'corrida'].includes(g.modo)) return this.gravarIlha(); const J = m.J, r = new Map(m.R.resumo(J).map((q) => [q.id, q]));
    const jogadores = g.gente.map((p) => { const q = r.get(p.id), imp = J.i.includes(p.id); return { uid: p.uid, imp, resultado: p.afk ? 'afk' : anulada ? 'anulada' : imp === (J.w === 'impostor') ? 'ganhou' : 'perdeu', elim: q?.elim ?? 0, ...(g.modo === 'rank' ? { elim_paga: m.eliminou(p.id) } : {}), certos: q?.certos ?? 0, tarefas: q?.fez ?? 0, ...m.feitos(p.id), todas: !!q && !imp && q.de > 0 && q.fez >= q.de, fim: { Vivo: 'vivo', Morto: 'morto', Preso: 'preso' }[q?.fim] ?? 'vivo', animal: p.animal, cor: p.cor, negados: m.outros.get(p.id)?.negados ?? 0 }; });
    const dados = { id: g.id, modo: g.modo, venceu: anulada ? 'ninguem' : J.w, motivo: J.q || '', segundos: Math.round((agora() - g.inicio) / 1000), bonecos: g.bots.length, jogadores };
    this.portaria('/terminou', { sala: g.id, uids: g.gente.map((p) => p.uid) }); const tarefa = this.enviarResultado(dados, g.falas ?? []); this.ctx.waitUntil?.(tarefa);
  }
  gravarIlha() { // a ilha só paga: não conta vitória, abandono nem Rank
    const { g, m } = this, r = new Map(m.resumo().map((q) => [q.id, q]));
    if (g.cp) { const fios = [...this.fios], t = this.portaria('/etapa', { ...g.cp, res: g.gente.filter((p) => !p.jz).map((p) => { const q = r.get(p.id); return { uid: p.uid, nick: p.nome, pos: q.pos, fora: q.fora, saiu: p.saiu ? 1 : 0 }; }) }).then((x) => x?.json()).then((cp) => { if (cp) for (const [id, f] of fios) this.mandar(f, { t: 'camp', cp: { ...cp, tab: cp.tab.map(([n, p]) => [n, p, n === g.gente.find((q) => q.id === id)?.nome ? 1 : 0, 0]) } }); }).catch((e) => console.error('etapa', e)); this.ctx.waitUntil?.(t); } this.portaria('/terminou', { sala: g.id, uids: g.gente.map((p) => p.uid) });
    const tarefa = this.pagarIlha({ id: g.id, segundos: Math.round((agora() - g.inicio) / 1000), bonecos: g.bots.length, ...(g.modo === 'corrida' ? { ...m.dados(), juiz: g.gente.find((p) => p.jz)?.nome ?? '' } : {}), jogadores: g.gente.filter((p) => !p.jz).map((p) => { const q = r.get(p.id); if (g.modo === 'corrida') return { uid: p.uid, nick: p.nome, ped: q.ped, pos: q.pos, saiu: p.saiu ? 1 : 0, fora: q.fora, melhor: q.melhor, tempo: q.tempo, faltas: q.faltas, gr: q.gr, av: q.av, exp: q.exp }; return { uid: p.uid, eq: p.eq, saiu: q.saiu, moedas: q.moedas, ...(g.modo === 'infiltracao' ? { r: q.r, esp: q.esp === 1, tar: q.tar, prova: q.prova, elim: q.elim } : g.modo === 'bandeira' || g.modo === 'cosmica' ? { r: q.r, ponto: q.ponto, volta: q.volta, der: q.der } : g.modo === 'ruinas' ? { rel: q.rel } : { frag: q.frag }) }; }) }); this.ctx.waitUntil?.(tarefa);
  }
  async pagarIlha(p) {
    const modo = this.g?.modo, gente = this.g?.gente ?? [], fios = [...this.fios]; // a sala pode fechar enquanto o banco responde
    if (!this.env.CHAVE_PARTIDAS) return console.warn('Falta a CHAVE_PARTIDAS: a caça não foi gravada'); let ok = false, pago = {};
    for (let k = 0; k < 4 && !ok; k++) {
      try { const r = await fetch(`${ENDERECO.trim().replace(/\/+$/, '')}/rest/v1/rpc/gravar_${['ruinas', 'bandeira', 'infiltracao', 'cosmica', 'corrida'].includes(modo) ? modo : 'ilha'}`, { method: 'POST', headers: { apikey: CHAVE.trim(), 'Content-Type': 'application/json' }, body: JSON.stringify({ p_chave: this.env.CHAVE_PARTIDAS.trim(), p }) }); ok = r.ok; if (ok) pago = (await r.json().catch(() => null)) ?? {}; else console.error('ilha', r.status, await r.text()); if (r.status >= 400 && r.status < 500) break; } catch (e) { console.error('ilha', e); }
      if (!ok) await new Promise((f) => setTimeout(f, 1500 * (k + 1)));
    }
    for (const [id, f] of fios) { const uid = gente.find((q) => q.id === id)?.uid; this.mandar(f, { t: 'gravada', ok, ilha: pago[uid] ?? null }); }
  }
  async enviarResultado(p, falas = []) {
    if (!this.env.CHAVE_PARTIDAS) return console.warn('Falta a CHAVE_PARTIDAS: o resultado não foi gravado'); let ok = false, pago = {};
    for (let k = 0; k < 4 && !ok; k++) {
      try { const r = await fetch(`${ENDERECO.trim().replace(/\/+$/, '')}/rest/v1/rpc/gravar_partida`, { method: 'POST', headers: { apikey: CHAVE.trim(), 'Content-Type': 'application/json' }, body: JSON.stringify({ p_chave: this.env.CHAVE_PARTIDAS.trim(), p }) }); ok = r.ok; if (ok) pago = (await r.json().catch(() => null)) ?? {}; else console.error('gravar', r.status, await r.text()); if (r.status >= 400 && r.status < 500) break; } catch (e) { console.error('gravar', e); }
      if (!ok) await new Promise((f) => setTimeout(f, 1500 * (k + 1)));
    }
    if (ok && falas.length) { try { const r = await fetch(`${ENDERECO.trim().replace(/\/+$/, '')}/rest/v1/rpc/guardar_falas`, { method: 'POST', headers: { apikey: CHAVE.trim(), 'Content-Type': 'application/json' }, body: JSON.stringify({ p_chave: this.env.CHAVE_PARTIDAS.trim(), p_id: p.id, p_falas: falas }) }); if (!r.ok) console.error('falas', r.status, await r.text()); } catch (e) { console.error('falas', e); } }
    const sobe = Object.fromEntries(Object.entries(pago).filter(([, q]) => Number.isInteger(q?.rank?.t)).map(([id, q]) => [id, q.rank.t])); if (Object.keys(sobe).length) this.portaria('/rank', sobe);
    for (const [id, f] of this.fios) { const uid = this.g?.gente.find((q) => q.id === id)?.uid; this.mandar(f, { t: 'gravada', ok, ...pago[uid] }); }
  }
  fechar() {
    clearInterval(this.relogio); if (this.g) this.portaria('/terminou', { sala: this.g.id, uids: this.g.gente.map((p) => p.uid) }); for (const f of this.fios.values()) { try { f.close(4005, 'acabou'); } catch { /* já caiu */ } }
    for (const f of this.telas) { try { f.close(4005, 'acabou'); } catch { /* já caiu */ } } this.telas.clear(); this.fios.clear(); this.m = null; this.g = null; this.ctx.waitUntil?.((async () => { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); })());
  }
}
