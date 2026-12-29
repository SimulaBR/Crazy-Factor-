// A portaria: confere quem é cada um, junta os amigos em grupos e forma as partidas.
import { ENDERECO, CHAVE } from '../config.js';
import { PISTAS } from './corridaPistas.js';
const LICENCA = 10; // corridas online terminadas para trocar a luz azul de novato pela vermelha
const MAPAS = 3, CHEIA = 14, PADRAO = 10, TAMANHOS = [14, 10, 8], ESPERA = 30000, SOZINHO = 9000, MODOS = ['classico', 'rank', 'ilha', 'ruinas', 'bandeira', 'infiltracao', 'cosmica', 'corrida'], EVENTO = { ilha: 4, ruinas: 5, bandeira: 6, infiltracao: 7, cosmica: 8, corrida: 9 }, GRADE = 15, ILHA = 16, CINCO = 10, VISUAIS = ['Tripulante', 'Ametista', 'Cristal', 'Farao', 'Cerbero', 'Felina', 'Lobo', 'Octo', 'Aurora', 'Stella'], cincoDe = (m) => m === 'infiltracao' || m === 'cosmica', cabeDe = (m) => (m === 'corrida' ? GRADE : cincoDe(m) ? CINCO : ILHA), turmaDe = (m) => (m === 'corrida' ? GRADE : m === 'infiltracao' ? 5 : TURMA), TURMA = 4, ILHA_MIN = 8, ESPERA_RANK = 60000, DUPLA = 2, GENTE = { 8: 6, 10: 7, 14: 10 }, // no Rank: mínimo de gente de verdade em cada tamanho
  DURA_GRUPO = 6 * 3600e3, DURA_VOLTA = 2 * 3600e3, LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
// no 5v5 os grupos precisam caber em dois times de 5 sem separar amigos
const doisDeCinco = (ns) => { const s = ns.reduce((a, b) => a + b, 0); let pode = new Set([0]); for (const n of ns) pode = new Set([...pode, ...[...pode].map((x) => x + n)]); return [...pode].some((x) => x <= 5 && s - x <= 5); };
const agora = () => Date.now(), sorte = (n) => crypto.getRandomValues(new Uint8Array(n)), hexa = (n) => [...sorte(n)].map((b) => b.toString(16).padStart(2, '0')).join('');
const codigo = () => { let s = ''; while (s.length < 6) for (const b of sorte(12)) if (b < 248 && s.length < 6) s += LETRAS[b % 31]; return s; };

export class Portaria {
  constructor(ctx, env) { this.ctx = ctx; this.env = env; this.s = ctx.storage; ctx.setWebSocketAutoResponse?.(new WebSocketRequestResponsePair('{"t":"p"}', '{"t":"p"}')); }
  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === '/rank') { const q = await req.json(); for (const [f, a] of this.todos()) if (Number.isInteger(q[a.id])) this.por(f, a, { rk: q[a.id] }); return new Response('ok'); }
    if (u.pathname === '/classes') { const q = await req.json(); for (const [id, c] of Object.entries(q)) { if (c) await this.s.put(`c:${id}`, { c, em: agora() }); else await this.s.delete(`c:${id}`); } return new Response('ok'); } // para a próxima partida não repetir
    if (u.pathname === '/terminou' || u.pathname === '/soltou') { const { sala, uids } = await req.json(); for (const id of uids) { const v = await this.s.get(`j:${id}`); if (v?.sala === sala) await this.s.delete(`j:${id}`); } return new Response('ok'); }
    const par = new WebSocketPair(), [cliente, fio] = Object.values(par); this.ctx.acceptWebSocket(fio); fio.serializeAttachment({ id: '', em: agora() }); return new Response(null, { status: 101, webSocket: cliente });
  }
  todos() { return this.ctx.getWebSockets().map((f) => [f, f.deserializeAttachment() ?? {}]).filter(([, a]) => a.id && !a.velho); }
  mandar(f, o) { try { f.send(JSON.stringify(o)); } catch { /* já caiu */ } }
  por(f, a, m) { Object.assign(a, m); f.serializeAttachment(a); }

  async webSocketMessage(f, txt) {
    if (typeof txt !== 'string' || txt.length > 6000) return; let d; try { d = JSON.parse(txt); } catch { return; } const a = f.deserializeAttachment() ?? {}; if (!d || typeof d !== 'object' || a.velho) return;
    const h = agora(); a.n = h - (a.t ?? 0) > 5000 ? 1 : (a.n ?? 0) + 1; if (a.n === 1) a.t = h; f.serializeAttachment(a); if (a.n > 25) return;
    if (d.t === 'p') return this.mandar(f, { t: 'p' });
    if (d.t === 'oi') return this.oi(f, a, d); if (!a.id) return;
    if (d.t === 'criar') return this.criar(f, a); if (d.t === 'entrar') return this.entrar(f, a, String(d.c ?? '')); if (d.t === 'sair') return this.sairGrupo(f, a); if (d.t === 'opcoes') return this.opcoes(f, a, d);
    if (d.t === 'livre') { if (a.fora) { this.por(f, a, { fora: 0 }); await this.avisarGrupo(a.g); } return; }
    if (d.t === 'buscar') return this.buscar(f, a, TAMANHOS.includes(d.n) ? d.n : 0, MODOS.includes(d.m) ? d.m : 'classico'); if (d.t === 'menor') return this.menor(f, a, d.n); if (d.t === 'ja') return this.comecarJa(f, a); if (d.t === 'parar') return this.parar(a);
  }
  async webSocketClose(f) { const a = f.deserializeAttachment() ?? {}; if (!a.id || a.velho) return; this.por(f, a, { velho: 1 }); if (a.busca) await this.parar(a); await this.avisarGrupo(a.g); this.avisarFila(); }
  async webSocketError(f) { return this.webSocketClose(f); }

  async oi(f, a, d) {
    if (a.id) return; const token = String(d.token ?? ''); let c;
    try { // o Supabase confere a entrada; só depois disso o número de dentro dela vale
      const r = await fetch(`${ENDERECO.trim().replace(/\/+$/, '')}/rest/v1/rpc/minha_conta`, { method: 'POST', headers: { apikey: CHAVE.trim(), Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: '{}' });
      if (r.status === 401 || r.status === 403) return this.mandar(f, { t: 'erro', e: 'sessao' }); if (!r.ok) throw new Error(`banco ${r.status}`); c = await r.json();
    } catch (e) { console.error('oi', e); return this.mandar(f, { t: 'erro', e: 'servidor' }); }
    if (c.erro || !c.meus?.length) return this.mandar(f, { t: 'erro', e: 'conta' });
    if (c.regra?.pode === false || ['suspensao', 'banimento'].includes(c.punicao?.tipo)) return this.mandar(f, { t: 'erro', e: 'pausa' }); // regras do responsável
    let rk = null; try { const r = await fetch(`${ENDERECO.trim().replace(/\/+$/, '')}/rest/v1/rpc/meu_rank`, { method: 'POST', headers: { apikey: CHAVE.trim(), Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: '{}' }), q = r.ok ? await r.json() : null; if (Number.isInteger(q?.t)) rk = q.t; } catch { /* sem símbolo */ }
    let id = ''; try { id = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub; } catch { /* sem número */ } if (typeof id !== 'string' || !id) return this.mandar(f, { t: 'erro', e: 'sessao' });
    const corre = (Number.isInteger(d.mp) ? d.mp : 1) >= 9 ? await this.corrida(token, c.cargo === 'administrador') : null;
    let g = ''; for (const [q, b] of this.todos()) if (b.id === id) { g = b.g || g; this.por(q, b, { velho: 1 }); this.mandar(q, { t: 'erro', e: 'outro' }); q.close(4001, 'outro aparelho'); }
    this.por(f, a, { id, nick: c.nick, animal: c.meus.includes(c.personagem) ? c.personagem : c.meus[0], cor: c.cor, mp: Number.isInteger(d.mp) ? d.mp : 1, il: Date.parse(c.ilha?.ate ?? '') || 0, ru: Date.parse(c.ilha?.ruinas?.ate ?? '') || 0, ba: Date.parse(c.ilha?.bandeira?.ate ?? '') || 0, cr: Date.parse(c.ilha?.infiltracao?.ate ?? '') || 0, co: Date.parse(c.ilha?.cosmica?.ate ?? '') || 0, vs: (Array.isArray(c.ilha?.cosmica?.meus) ? c.ilha.cosmica.meus : []).reduce((n, k) => (VISUAIS.includes(k) ? n | (1 << VISUAIS.indexOf(k)) : n), 1), tx: c.idade?.texto === true ? 1 : 0, vz: c.idade?.voz === true ? 1 : 0, rk, cd: corre?.pode ? 1 : 0, ck: corre?.ck ?? '', nv: corre?.nv ? 1 : 0, lim: Number.isInteger(c.regra?.resta) ? agora() + c.regra.resta * 1000 : 0, g: '', busca: 0 });
    const v = await this.s.get(`j:${id}`); if (v && agora() - v.em < DURA_VOLTA) this.mandar(f, { t: 'volta', sala: v.sala, b: v.b });
    g = String(d.g || g || ''); if (g) await this.entrar(f, a, g, true); if (!a.g) this.mandar(f, { t: 'grupo', c: '', l: [] }); this.mandar(f, { t: 'pronto' });
  }
  // corrida: vê se está aberta para esta pessoa e o contrato dela. Quando é o administrador, apresenta o servidor ao banco (só a impressão digital da chave)
  async corrida(token, admin) {
    const rpc = (n, x = {}) => fetch(`${ENDERECO.trim().replace(/\/+$/, '')}/rest/v1/rpc/${n}`, { method: 'POST', headers: { apikey: CHAVE.trim(), Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(x) });
    try {
      if (admin && this.env.CHAVE_PARTIDAS && !this.selado) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(this.env.CHAVE_PARTIDAS.trim()))), r = await rpc('corrida_servidor', { p_selo: [...h].map((b) => b.toString(16).padStart(2, '0')).join('') }); if (r.ok && (await r.json())?.ok) this.selado = true; else console.error('selo', r.status); }
      const r = await rpc('corrida_ler'); if (!r.ok) return null; const q = await r.json(); return q?.online ? { pode: admin || q.aberta === true, ck: String(q.online.ct?.k ?? '').slice(0, 12), nv: !(q.online.c >= LICENCA) } : null;
    } catch (e) { console.error('corrida', e); return null; }
  }
  // ---------- grupo de amigos
  async criar(f, a) {
    if (a.g) return this.avisarGrupo(a.g); let c; do c = codigo(); while (await this.s.get(`g:${c}`));
    await this.s.put(`g:${c}`, { l: a.id, em: agora() }); this.por(f, a, { g: c }); await this.avisarGrupo(c); await this.limpar();
  }
  async entrar(f, a, c, calado = false) {
    c = c.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); const g = c.length === 6 && await this.s.get(`g:${c}`), diz = (e) => { if (!calado) this.mandar(f, { t: 'erro', e }); };
    if (!g || agora() - g.em > DURA_GRUPO) return diz('codigo'); const l = this.todos().filter(([, b]) => b.g === c); if (l.length >= (g.op?.s ? GRADE : CHEIA) && a.g !== c) return diz('cheio'); if (l.some(([, b]) => b.busca)) return diz('buscando');
    if (a.busca) await this.parar(a, f); const antes = a.g; this.por(f, a, { g: c, busca: 0 }); if (antes && antes !== c) await this.avisarGrupo(antes); await this.avisarGrupo(c);
  }
  // corrida só entre amigos: o líder liga e desliga, e escolhe a pista (-1 = sorteada) e as voltas (0 = sorteadas)
  async opcoes(f, a, d) {
    if (!a.g || a.busca) return; const g = await this.s.get(`g:${a.g}`); if (!g || g.l !== a.id) return;
    g.op = { s: d.s ? 1 : 0, p: Number.isInteger(d.p) && d.p >= 0 && d.p < PISTAS.length ? d.p : -1, v: [3, 5, 10].includes(d.v) ? d.v : 0 }; await this.s.put(`g:${a.g}`, g); await this.avisarGrupo(a.g);
  }
  async sairGrupo(f, a) { const g = a.g; if (!g) return; if (a.busca) await this.parar(a); this.por(f, a, { g: '', busca: 0 }); this.mandar(f, { t: 'grupo', c: '', l: [] }); await this.avisarGrupo(g); }
  async avisarGrupo(c) {
    if (!c) return; const l = this.todos().filter(([, b]) => b.g === c), g = await this.s.get(`g:${c}`); if (!g || !l.length) return;
    if (!l.some(([, b]) => b.id === g.l)) { g.l = l[0][1].id; } g.em = agora(); await this.s.put(`g:${c}`, g); // o líder saiu: passa para o próximo
    for (const [f, b] of l) this.mandar(f, { t: 'grupo', c, lider: b.id === g.l, op: g.op ?? null, l: l.map(([, q]) => ({ nick: q.nick, animal: q.animal, cor: q.cor, lider: q.id === g.l, eu: q.id === b.id, fora: !!q.fora })) });
  }
  // ---------- fila
  async buscar(f, a, tam, modo) { // tam: 8, 10, 14 ou 0 = tanto faz
    const passou = (b) => b.lim && agora() > b.lim; if (passou(a)) return this.mandar(f, { t: 'erro', e: 'pausa' });
    let op = null; if (a.busca) return; let l = [[f, a]]; if (a.g) { const g = await this.s.get(`g:${a.g}`); if (g && g.l !== a.id) return this.mandar(f, { t: 'erro', e: 'lider' }); l = this.todos().filter(([, b]) => b.g === a.g && !b.fora && !passou(b)); if (modo === 'corrida' && g?.op?.s) op = g.op; }
    this.por(f, a, { fora: 0 }); if (!l.some(([q]) => q === f)) l.push([f, a]); if (modo === 'rank' && l.length > DUPLA) return this.mandar(f, { t: 'erro', e: 'dupla' }); if (EVENTO[modo]) { tam = cabeDe(modo); if (l.length > turmaDe(modo)) return this.mandar(f, { t: 'erro', e: modo === 'infiltracao' ? 'quinteto' : 'quarteto' }); if (l.some(([, b]) => (b.mp ?? 1) < EVENTO[modo])) return this.mandar(f, { t: 'erro', e: 'versao' }); if (!(({ ilha: a.il, ruinas: a.ru, bandeira: a.ba, infiltracao: a.cr, cosmica: a.co, corrida: a.cd ? Infinity : 0 }[modo] ?? 0) > agora())) return this.mandar(f, { t: 'erro', e: 'ilha' }); } if (tam && l.length > tam) return this.mandar(f, { t: 'erro', e: 'grupao' }); if (op) { if (l.length < 2) return this.mandar(f, { t: 'erro', e: 'poucos' }); return this.levar(l, l.length, modo, op); } // sala de amigos: não passa pela fila e não leva computador
    const h = agora(); for (const [q, b] of l) this.por(q, b, { busca: h, tam, modo }); await this.formar();
  }
  async parar(a, so = null) { const l = this.todos().filter(([, b]) => b.busca && (b.id === a.id || (a.g && b.g === a.g))); for (const [q, b] of l) { this.por(q, b, { busca: 0 }); if (q !== so) this.mandar(q, { t: 'parou' }); } a.busca = 0; this.avisarFila(); }
  fila(modo) { return this.todos().filter(([, b]) => b.busca && (b.modo || 'classico') === modo).sort((p, q) => p[1].busca - q[1].busca); }
  turmas(modo) { const m = new Map(); for (const q of this.fila(modo)) { const k = q[1].g || q[1].id; if (!m.has(k)) m.set(k, { em: q[1].busca, tam: q[1].tam || 0, l: [] }); m.get(k).l.push(q); } return [...m.values()]; } // grupo entra inteiro ou não entra
  encher(ts, tam) { const vai = [], ns = [], cinco = cincoDe(ts[0]?.l[0]?.[1].modo); for (const t of ts) if ((!t.tam || t.tam === tam) && vai.length + t.l.length <= tam && (!cinco || doisDeCinco([...ns, t.l.length]))) { vai.push(...t.l); ns.push(t.l.length); } return vai; }
  // o tamanho para quem já esperou demais: o que escolheu ou, no "tanto faz", o que junta mais gente
  tamanhoDe(ts, t) { if (t.tam) return t.tam; const cabe = TAMANHOS.filter((n) => n >= t.l.length), q = (n) => this.encher([t, ...ts.filter((x) => x !== t)], n).length; return cabe.sort((a, b) => q(b) - q(a) || Math.abs(a - PADRAO) - Math.abs(b - PADRAO))[0] ?? CHEIA; }
  rankDe(ts, t) { return (t.tam ? [t.tam] : TAMANHOS).find((n) => this.encher([t, ...ts.filter((x) => x !== t)], n).length >= GENTE[n]) ?? 0; } // maior sala que já dá para abrir com esta turma
  avisarFila() {
    const h = agora();
    for (const modo of MODOS) {
      const ts = this.turmas(modo), rank = modo === 'rank';
      for (const t of ts) {
        const tam = this.tamanhoDe(ts, t), juntos = this.encher([t, ...ts.filter((x) => x !== t)], tam), primeiro = Math.min(...juntos.map(([, b]) => b.busca));
        // escolheu uma sala grande que não enche: há gente para uma menor?
        const menor = rank && t.tam ? TAMANHOS.find((n) => n < t.tam && this.encher([{ ...t, tam: n }, ...ts.filter((x) => x !== t)], n).length >= GENTE[n]) : 0;
        for (const [f] of t.l) this.mandar(f, { t: 'fila', m: modo, n: juntos.length, tam, min: rank ? GENTE[tam] : 1, menor: menor || 0, so: !rank && juntos.length === t.l.length, falta: Math.max(0, Math.ceil((primeiro + (rank ? ESPERA_RANK : ESPERA) - h) / 1000)), ha: Math.round((h - t.em) / 1000) });
      }
    }
  }
  async menor(f, a, n) { if (!a.busca || a.modo !== 'rank' || !TAMANHOS.includes(n)) return; if (a.g) { const g = await this.s.get(`g:${a.g}`); if (g && g.l !== a.id) return; } for (const [q, b] of this.fila('rank')) if (b.id === a.id || (a.g && b.g === a.g)) this.por(q, b, { tam: n }); await this.formar(); }
  async comecarJa(f, a) { // ninguém mais na fila: não precisa esperar o relógio
    if (!a.busca || a.modo === 'rank' || agora() - a.busca < SOZINHO) return; const md = a.modo || 'classico'; if (a.g) { const g = await this.s.get(`g:${a.g}`); if (g && g.l !== a.id) return; }
    const ts = this.turmas(md), t = ts.find((x) => x.l.some(([, b]) => b.id === a.id)); if (!t) return; const tam = this.tamanhoDe(ts, t); if (this.encher([t, ...ts.filter((x) => x !== t)], tam).length > t.l.length) return this.avisarFila(); await this.levar(t.l, tam, md);
  }
  async levar(vai, tam, modo, op) { for (const [f, b] of vai) this.por(f, b, { busca: 0, fora: 1 }); await this.abrir(vai, tam, modo, op); }
  async formar() {
    let alarme = 0; const marca = (t) => { alarme = alarme ? Math.min(alarme, t) : t; };
    for (const modo of MODOS) for (;;) {
      const ts = this.turmas(modo); if (!ts.length) break; const pedidos = new Set(ts.map((t) => t.tam)), h = agora(), rank = modo === 'rank'; let feito = false;
      for (const tam of EVENTO[modo] ? [cabeDe(modo)] : TAMANHOS) { if (!EVENTO[modo] && tam !== PADRAO && !pedidos.has(tam)) continue; const vai = this.encher(ts, tam); if (vai.length === tam) { await this.levar(vai, tam, modo); feito = true; break; } } // sala cheia começa na hora
      if (feito) continue; const espera = rank ? ESPERA_RANK : ESPERA;
      if (!rank) { const t = ts[0]; if (h - t.em < espera - 200) { marca(t.em + espera); break; } const tam = this.tamanhoDe(ts, t); await this.levar(this.encher(ts, tam), tam, modo); continue; } // passou do tempo: bonecos completam
      const velhas = ts.filter((t) => h - t.em >= espera - 200), t = velhas.find((x) => this.rankDe(ts, x)), nova = ts.find((x) => !velhas.includes(x)); // no Rank só abre com gente suficiente
      if (!t) { if (nova) marca(nova.em + espera); break; } const tam = this.rankDe(ts, t); await this.levar(this.encher([t, ...ts.filter((x) => x !== t)], tam), tam, modo);
    }
    if (alarme) await this.s.setAlarm(alarme); this.avisarFila();
  }
  // sorteia o mapa entre os que todo celular da sala conhece (jogo antigo aberto = menos mapas). O que a turma acabou de jogar tem menos chance
  async mapa(vai) {
    const n = Math.max(1, Math.min(MAPAS, ...vai.map(([, b]) => b.mp ?? 1))), foi = Array(n).fill(0); for (const [, b] of vai) { const v = await this.s.get(`m:${b.id}`); if (v && v.m < n) foi[v.m]++; }
    const peso = foi.map((q) => 1 - .75 * q / vai.length); let r = sorte(1)[0] / 256 * peso.reduce((a, b) => a + b, 0), k = 0; while (k < n - 1 && (r -= peso[k]) >= 0) k++;
    for (const [, b] of vai) await this.s.put(`m:${b.id}`, { m: k, em: agora() }); return k;
  }
  async abrir(vai, tam, modo, op = null) {
    if (EVENTO[modo]) tam = modo === 'corrida' ? (op ? vai.length : GRADE) : modo === 'infiltracao' ? CINCO : Math.max(ILHA_MIN, vai.length); // bonecos só completam até 8
    const eqs = [], id = crypto.randomUUID(), gente = vai.map(([, b]) => ({ uid: b.id, nick: b.nick, animal: b.animal, cor: b.cor, rk: b.rk ?? null, tx: b.tx === 1, vz: b.vz === 1, vs: b.vs ?? 1, ck: b.ck ?? '', nv: b.nv === 1, b: hexa(16), eq: EVENTO[modo] ? (eqs.includes(b.g || b.id) ? eqs.indexOf(b.g || b.id) : eqs.push(b.g || b.id) - 1) : 0 })); if (modo === 'classico') for (const p of gente) p.cl = (await this.s.get(`c:${p.uid}`))?.c ?? '';
    try {
      const mapa = EVENTO[modo] ? 0 : await this.mapa(vai), r = await this.env.SALA.get(this.env.SALA.idFromName(id), { locationHint: 'sam' }).fetch('https://sala/preparar', { method: 'POST', body: JSON.stringify({ id, modo, mapa, gente, bots: Math.max(0, tam - gente.length), ...(op ? { pista: op.p, voltas: op.v } : {}) }) }); if (!r.ok) throw new Error(`sala ${r.status}`);
      for (const [i, [f]] of vai.entries()) { await this.s.put(`j:${gente[i].uid}`, { sala: id, b: gente[i].b, em: agora() }); this.mandar(f, { t: 'sala', sala: id, b: gente[i].b, n: gente.length }); }
    } catch (e) { console.error('abrir', e); for (const [f] of vai) { this.por(f, f.deserializeAttachment(), { fora: 0 }); this.mandar(f, { t: 'parou' }); this.mandar(f, { t: 'erro', e: 'servidor' }); } }
  }
  async alarm() { await this.formar(); }
  async limpar() { const h = agora(); for (const [k, v] of await this.s.list({ limit: 200 })) if (h - (v.em ?? 0) > DURA_GRUPO) await this.s.delete(k); }
}
