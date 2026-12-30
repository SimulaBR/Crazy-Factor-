// A portaria: confere quem é cada um, junta os amigos em grupos e forma as partidas.
import { ENDERECO, CHAVE } from '../config.js';
import { PISTAS } from './corridaPistas.js';
const PONTOS = [25, 20, 17, 15, 13, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2], PAUSA = 180000, JA = 5000, SEM_GENTE = 5; // campeonato: espera máxima entre as corridas, segundos depois que todos ficam prontos e quantas vezes espera por gente antes de cancelar
const PLATEIA = 10; // quantos podem abrir o link da transmissão
const LICENCA = 10; // só vale enquanto o banco não tiver a prova da Superlicença (MD5)
// motores guardados na conta: um bit para cada um (K2 = 2, K3 = 4, K4 = 8). As moedas sem fim só valem para o administrador
const motores = (d, admin) => (admin && d?.free === true ? 14 : (Array.isArray(d?.own?.eng) ? d.own.eng : []).reduce((n, i) => ([1, 2, 3].includes(i) ? n | (1 << i) : n), 0));
const PREMIO = [4000, 2500, 1500], PREMIO_MAX = 100000;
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
    if (u.pathname.startsWith('/ver/')) { // quem assiste não tem conta: recebe só em que sala a corrida está e a tabela
      const c = u.pathname.slice(5), v = await this.s.get(`tv:${c}`); if (!v) return new Response('Transmissão encerrada', { status: 404 }); if (this.telas(c).length >= PLATEIA) return new Response('Lotada', { status: 429 });
      const p = new WebSocketPair(), [cl, f] = Object.values(p); this.ctx.acceptWebSocket(f); f.serializeAttachment({ id: '', tv: c, em: agora() }); await this.avisarTv(c, f); return new Response(null, { status: 101, webSocket: cl });
    }
    if (u.pathname === '/etapa') return Response.json(await this.etapa(await req.json()));
    const par = new WebSocketPair(), [cliente, fio] = Object.values(par); this.ctx.acceptWebSocket(fio); fio.serializeAttachment({ id: '', em: agora() }); return new Response(null, { status: 101, webSocket: cliente });
  }
  todos() { return this.ctx.getWebSockets().map((f) => [f, f.deserializeAttachment() ?? {}]).filter(([, a]) => a.id && !a.velho); }
  telas(c) { return this.ctx.getWebSockets().filter((f) => (f.deserializeAttachment() ?? {}).tv === c); }
  async avisarTv(c, so) {
    const v = await this.s.get(`tv:${c}`), fs = so ? [so] : this.telas(c); if (!v || !fs.length) return; const g = await this.s.get(`g:${v.g}`), cp = g?.cp ? this.camp(g, '') : null; if (cp) { cp.conta = null; cp.tab = cp.tab.map(([n, p]) => [n, p, 0, 0]); }
    for (const f of fs) this.mandar(f, { t: 'tv', sala: v.sala ?? '', cp });
  }
  async transmitir(a, on) { // o líder liga e desliga o link
    if (!a.g || a.busca) return; const g = await this.s.get(`g:${a.g}`); if (!g || g.l !== a.id || !g.op?.s) return;
    if (on && !g.tv) { g.tv = codigo() + codigo(); await this.s.put(`tv:${g.tv}`, { g: a.g, sala: '', em: agora() }); }
    if (!on && g.tv) { for (const f of this.telas(g.tv)) { this.mandar(f, { t: 'tvfim' }); try { f.close(4000, 'fim'); } catch { /* já caiu */ } } await this.s.delete(`tv:${g.tv}`); g.tv = ''; }
    await this.s.put(`g:${a.g}`, g); await this.avisarGrupo(a.g);
  }
  mandar(f, o) { try { f.send(JSON.stringify(o)); } catch { /* já caiu */ } }
  por(f, a, m) { Object.assign(a, m); f.serializeAttachment(a); }

  async webSocketMessage(f, txt) {
    if (typeof txt !== 'string' || txt.length > 6000) return; let d; try { d = JSON.parse(txt); } catch { return; } const a = f.deserializeAttachment() ?? {}; if (!d || typeof d !== 'object' || a.velho) return; if (a.tv) { if (d.t === 'p') this.mandar(f, { t: 'p' }); return; }
    const h = agora(); a.n = h - (a.t ?? 0) > 5000 ? 1 : (a.n ?? 0) + 1; if (a.n === 1) a.t = h; f.serializeAttachment(a); if (a.n > 25) return;
    if (d.t === 'p') return this.mandar(f, { t: 'p' });
    if (d.t === 'oi') return this.oi(f, a, d); if (!a.id) return; if (d.t === 'motor') return this.motor(f, a, d); if (d.t === 'premio') return this.premio(a, d.v);
    if (d.t === 'criar') return this.criar(f, a); if (d.t === 'entrar') return this.entrar(f, a, String(d.c ?? '')); if (d.t === 'sair') return this.sairGrupo(f, a); if (d.t === 'opcoes') return this.opcoes(f, a, d); if (d.t === 'encerrar') return this.encerrar(a); if (d.t === 'pronto') return this.ficarPronto(a, d.on === 1); if (d.t === 'tv') return this.transmitir(a, d.on === 1); if (d.t === 'juiz') return this.escolherJuiz(a, String(d.n ?? '').slice(0, 40));
    if (d.t === 'livre') { if (a.fora) { this.por(f, a, { fora: 0 }); await this.avisarGrupo(a.g); } return; }
    if (d.t === 'buscar') return this.buscar(f, a, TAMANHOS.includes(d.n) ? d.n : 0, MODOS.includes(d.m) ? d.m : 'classico'); if (d.t === 'menor') return this.menor(f, a, d.n); if (d.t === 'ja') return this.comecarJa(f, a); if (d.t === 'parar') return this.parar(a);
  }
  async webSocketClose(f) { const a = f.deserializeAttachment() ?? {}; if (!a.id || a.velho) return; this.por(f, a, { velho: 1 }); if (a.busca) await this.parar(a); if (a.g) { const g = await this.s.get(`g:${a.g}`); if (g?.cp && !g.cp.on && g.cp.pronto?.[a.id]) { delete g.cp.pronto[a.id]; await this.s.put(`g:${a.g}`, g); await this.conferir(a.g, g); } } await this.avisarGrupo(a.g); this.avisarFila(); }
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
    this.por(f, a, { id, nick: c.nick, animal: c.meus.includes(c.personagem) ? c.personagem : c.meus[0], cor: c.cor, mp: Number.isInteger(d.mp) ? d.mp : 1, il: Date.parse(c.ilha?.ate ?? '') || 0, ru: Date.parse(c.ilha?.ruinas?.ate ?? '') || 0, ba: Date.parse(c.ilha?.bandeira?.ate ?? '') || 0, cr: Date.parse(c.ilha?.infiltracao?.ate ?? '') || 0, co: Date.parse(c.ilha?.cosmica?.ate ?? '') || 0, vs: (Array.isArray(c.ilha?.cosmica?.meus) ? c.ilha.cosmica.meus : []).reduce((n, k) => (VISUAIS.includes(k) ? n | (1 << VISUAIS.indexOf(k)) : n), 1), tx: c.idade?.texto === true ? 1 : 0, vz: c.idade?.voz === true ? 1 : 0, rk, cd: corre?.pode ? 1 : 0, ck: corre?.ck ?? '', nv: corre?.nv ? 1 : 0, mt: corre?.mt ?? 0, ad: c.cargo === 'administrador' ? 1 : 0, pr: corre?.pr ? 1 : 0, lim: Number.isInteger(c.regra?.resta) ? agora() + c.regra.resta * 1000 : 0, g: '', busca: 0 });
    const v = await this.s.get(`j:${id}`); if (v && agora() - v.em < DURA_VOLTA) this.mandar(f, { t: 'volta', sala: v.sala, b: v.b });
    g = String(d.g || g || ''); if (!g) { const v = await this.s.get(`cg:${id}`); if (v && (await this.s.get(`g:${v.g}`))?.cp?.id === v.cp) g = v.g; } if (g) await this.entrar(f, a, g, true); if (!a.g) this.mandar(f, { t: 'grupo', c: '', l: [] }); this.mandar(f, { t: 'pronto' });
  }
  // corrida: vê se está aberta para esta pessoa e o contrato dela. Quando é o administrador, apresenta o servidor ao banco (só a impressão digital da chave)
  async corrida(token, admin) {
    const rpc = (n, x = {}) => fetch(`${ENDERECO.trim().replace(/\/+$/, '')}/rest/v1/rpc/${n}`, { method: 'POST', headers: { apikey: CHAVE.trim(), Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(x) });
    try {
      if (admin && this.env.CHAVE_PARTIDAS && !this.selado) { const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(this.env.CHAVE_PARTIDAS.trim()))), r = await rpc('corrida_servidor', { p_selo: [...h].map((b) => b.toString(16).padStart(2, '0')).join('') }); if (r.ok && (await r.json())?.ok) this.selado = true; else console.error('selo', r.status); }
      const r = await rpc('corrida_ler'); if (!r.ok) return null; const q = await r.json(); return q?.online ? { pode: admin || q.aberta === true, ck: String(q.online.ct?.k ?? '').slice(0, 12), nv: !(q.online.lic ?? q.online.c >= LICENCA), mt: motores(q.dados, admin), pr: q.online.pr === 1 } : null;
    } catch (e) { console.error('corrida', e); return null; }
  }
  // comprou motor agora: confere de novo, com a entrada da própria pessoa
  async motor(f, a, d) {
    if (agora() - (a.mo ?? 0) < 2000) return; this.por(f, a, { mo: agora() }); const token = String(d.token ?? ''); let id = ''; try { id = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub; } catch { /* sem número */ }
    if (id !== a.id) return; const c = await this.corrida(token, a.ad === 1); if (c) this.por(f, a, { mt: c.mt });
  }
  // ---------- grupo de amigos
  async criar(f, a) {
    if (a.g) return this.avisarGrupo(a.g); let c; do c = codigo(); while (await this.s.get(`g:${c}`));
    await this.s.put(`g:${c}`, { l: a.id, cod: c, em: agora() }); this.por(f, a, { g: c }); await this.avisarGrupo(c); await this.limpar();
  }
  async entrar(f, a, c, calado = false) {
    c = c.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); const g = c.length === 6 && await this.s.get(`g:${c}`), diz = (e) => { if (!calado) this.mandar(f, { t: 'erro', e }); };
    if (!g || agora() - g.em > DURA_GRUPO) return diz('codigo'); const l = this.todos().filter(([, b]) => b.g === c); if (l.length >= (g.op?.s ? GRADE + (g.j ? 1 : 0) : CHEIA) && a.g !== c) return diz('cheio'); if (l.some(([, b]) => b.busca)) return diz('buscando');
    if (a.busca) await this.parar(a, f); if (g.cp?.saiu?.[a.id]) { delete g.cp.saiu[a.id]; await this.s.put(`g:${c}`, g); await this.s.put(`cg:${a.id}`, { g: c, cp: g.cp.id, em: agora() }); }
    const antes = a.g; this.por(f, a, { g: c, busca: 0 }); if (antes && antes !== c) await this.avisarGrupo(antes); await this.avisarGrupo(c);
  }
  // corrida só entre amigos: o líder liga e desliga, e escolhe a pista (-1 = sorteada) e as voltas (0 = sorteadas)
  async opcoes(f, a, d) {
    if (!a.g || a.busca) return; const g = await this.s.get(`g:${a.g}`); if (!g || g.l !== a.id || (g.cp && !g.cp.fim)) return; g.cp = null;
    g.op = { s: d.s ? 1 : 0, c: d.s && d.c ? 1 : 0, p: Number.isInteger(d.p) && d.p >= 0 && d.p < PISTAS.length ? d.p : -1, v: [3, 5, 10].includes(d.v) ? d.v : 0 }; await this.s.put(`g:${a.g}`, g); await this.avisarGrupo(a.g);
  }
  // prêmio do próximo campeonato, em moedas da Corrida: só o administrador escolhe, antes de começar. Vale uma vez e depois volta ao padrão
  async premio(a, v) {
    if (a.ad !== 1 || a.pr !== 1 || !a.g || a.busca) return; const g = await this.s.get(`g:${a.g}`); if (!g?.op?.c || (g.cp && !g.cp.fim)) return;
    if (v === null) delete g.pm; else if (Array.isArray(v) && v.length === 3 && v.every((n) => Number.isInteger(n) && n >= 0 && n <= PREMIO_MAX)) g.pm = v; else return; await this.s.put(`g:${a.g}`, g); await this.avisarGrupo(a.g);
  }
  // ---------- campeonato: 4 pistas em sequência, pontos somados aqui
  camp(g, eu) { const c = g.cp; if (!c) return null; const q = this.esperados(g), nao = q.filter(([id]) => !c.pronto?.[id]); return { pm: c.pm ?? PREMIO, pr: q.length - nao.length, tot: q.length, nao: c.n ? nao.map(([, n]) => n) : [], eu: c.pronto?.[eu] ? 1 : 0, max: PAUSA / 1000, n: c.n, de: PISTAS.length, on: c.on ? 1 : 0, fim: c.fim ? 1 : 0, parou: c.parou ?? 0, falta: c.on || c.fim ? 0 : Math.max(0, Math.ceil((c.prox - agora()) / 1000)), tab: this.tabela(c).map(([id, q]) => [q.n, q.p, id === eu ? 1 : 0, c.premio?.[id] ?? 0]), pago: c.pago ?? 0, conta: c.contas?.[eu] ?? null }; }
  // juiz: alguém do grupo que assiste e manda na corrida, sem carro
  async escolherJuiz(a, nick) {
    if (!a.g || a.busca) return; const g = await this.s.get(`g:${a.g}`); if (!g || g.l !== a.id || !g.op?.s || (g.cp && g.cp.on)) return;
    const q = nick && this.todos().find(([, b]) => b.g === a.g && b.nick === nick); if (q && (q[1].mp ?? 1) < 10) { for (const [f, b] of this.todos()) if (b.id === a.id) this.mandar(f, { t: 'erro', e: 'versao' }); return; }
    g.j = q ? q[1].id : ''; await this.s.put(`g:${a.g}`, g); await this.avisarGrupo(a.g);
  }
  // quem precisa dizer que está pronto: quem já correu e não saiu nem foi expulso, quem entrou depois e o juiz
  esperados(g) {
    const c = g.cp, m = new Map(); for (const [id, q] of Object.entries(c.pts)) m.set(id, q.n); for (const [, b] of this.todos()) if (g.cod && b.g === g.cod) m.set(b.id, b.nick); if (g.j && c.juiz === g.j && !m.has(g.j)) m.set(g.j, c.juizN ?? 'juiz');
    return [...m].filter(([id]) => !c.ban?.[id] && !c.saiu?.[id]);
  }
  async reconferir(c) { const g = await this.s.get(`g:${c}`); if (g?.cp) { await this.conferir(c, g); await this.avisarGrupo(c); } }
  async conferir(c, g) { // todos prontos: larga em 5 segundos. Alguém voltou atrás: volta a esperar
    const k = g.cp; if (!k || k.on || k.fim || !k.n) return; const q = this.esperados(g), tudo = q.length > 1 && q.every(([id]) => k.pronto?.[id]) && q.filter(([id]) => id !== g.j).length > 1, h = agora();
    if (tudo && !k.ja) { k.ja = 1; k.prox = Math.min(k.max, h + JA); } else if (!tudo && k.ja) { k.ja = 0; k.prox = Math.max(k.max, h + 1000); } else return; await this.s.put(`g:${c}`, g); await this.marcar(c, k.prox);
  }
  async ficarPronto(a, on) { if (!a.g) return; const g = await this.s.get(`g:${a.g}`), k = g?.cp; if (!k || k.on || k.fim || !k.n || k.ban?.[a.id]) return; k.pronto ??= {}; if (on) k.pronto[a.id] = 1; else delete k.pronto[a.id]; await this.s.put(`g:${a.g}`, g); await this.conferir(a.g, g); await this.avisarGrupo(a.g); }
  tabela(c) { return Object.entries(c.pts).sort(([, a], [, b]) => b.p - a.p || b.v - a.v || a.m - b.m || a.u - b.u); } // empate: mais vitórias, melhor chegada, última corrida
  async marcar(c, quando) { const l = await this.s.get('camps') ?? {}; if (quando) l[c] = quando; else delete l[c]; await this.s.put('camps', l); if (quando) { const j = await this.s.getAlarm(); if (!j || j > quando) await this.s.setAlarm(quando); } }
  async etapa({ g: c, id: cp, n, res }) { // a sala conta como terminou a corrida
    const g = await this.s.get(`g:${c}`), k = g?.cp; if (!k || k.id !== cp || k.fim) return null; if (!k.on || k.n !== n) return this.camp(g, '');
    for (const q of res) { const e = k.pts[q.uid] ??= { n: q.nick, p: 0, v: 0, m: 99, u: 99, f: 0 }, vale = !q.fora && !q.saiu; e.p += vale ? PONTOS[q.pos - 1] ?? 0 : 0; e.u = vale ? q.pos : 99; if (vale) { e.f++; e.m = Math.min(e.m, q.pos); if (q.pos === 1) e.v++; } if (q.fora === 'expulso') (k.ban ??= {})[q.uid] = 1; } // expulso pelo juiz não corre mais neste campeonato
    k.n++; k.on = 0; k.vazio = 0; g.em = agora(); if (k.n >= PISTAS.length) k.fim = 1; else { k.max = k.prox = agora() + PAUSA; k.ja = 0; k.pronto = {}; } await this.s.put(`g:${c}`, g); await this.marcar(c, k.fim ? 0 : k.prox);
    if (k.fim) this.ctx.waitUntil?.(this.premiar(c, k)); await this.avisarGrupo(c); return this.camp(g, '');
  }
  async premiar(c, k) { // o banco confere se houve gente bastante; quem não terminou ao menos duas corridas não conta
    const p = { id: k.id, ...(k.pm ? { premio: k.pm } : {}), jogadores: this.tabela(k).map(([uid, q], i) => ({ uid, pos: i + 1, pontos: q.p, corridas: q.f })) }; let o = null; if (!this.env.CHAVE_PARTIDAS) return;
    for (let i = 0; i < 3 && !o; i++) { try { const r = await fetch(`${ENDERECO.trim().replace(/\/+$/, '')}/rest/v1/rpc/gravar_campeonato`, { method: 'POST', headers: { apikey: CHAVE.trim(), 'Content-Type': 'application/json' }, body: JSON.stringify({ p_chave: this.env.CHAVE_PARTIDAS.trim(), p }) }); if (r.ok) o = await r.json(); else { console.error('campeonato', r.status, await r.text()); if (r.status >= 400 && r.status < 500) break; } } catch (e) { console.error('campeonato', e); } if (!o) await new Promise((s) => setTimeout(s, 1500 * (i + 1))); }
    const g = await this.s.get(`g:${c}`); if (g?.cp?.id !== k.id) return; g.cp.pago = o ? 1 : -1; g.cp.contas = o ?? {}; g.cp.premio = Object.fromEntries(Object.entries(o ?? {}).map(([id, q]) => [id, q.premio ?? 0])); await this.s.put(`g:${c}`, g); await this.avisarGrupo(c);
  }
  async correrEtapa(c, ja) { // chegou a hora: leva quem estiver no grupo
    const g = await this.s.get(`g:${c}`), k = g?.cp; if (!k || k.fim || k.on) return this.marcar(c, 0);
    const l = this.todos().filter(([, b]) => b.g === c && !b.fora && !b.busca && !(b.lim && agora() > b.lim) && !k.ban?.[b.id] && (!k.n || k.pronto?.[b.id] || ja === b.id)), corre = l.filter(([, b]) => b.id !== g.j);
    if (corre.length < 2 && ja) { for (const [f, b] of this.todos()) if (b.id === ja) this.mandar(f, { t: 'erro', e: 'prontos' }); return; } if (corre.length < 2) { if (++k.vazio > SEM_GENTE) { k.fim = 1; k.pago = 0; k.parou = 1; } else { k.max = k.prox = agora() + PAUSA / 3; k.ja = 0; } await this.s.put(`g:${c}`, g); await this.marcar(c, k.fim ? 0 : k.prox); return this.avisarGrupo(c); }
    k.on = agora(); for (const [, b] of l) { if (b.id === g.j) { k.juiz = b.id; k.juizN = b.nick; } delete k.saiu?.[b.id]; if (b.id !== g.j) k.pts[b.id] ??= { n: b.nick, p: 0, v: 0, m: 99, u: 99, f: 0 }; await this.s.put(`cg:${b.id}`, { g: c, cp: k.id, em: agora() }); } if (!l.some(([, b]) => b.id === g.l) && !this.todos().some(([, b]) => b.g === c && b.id === g.l)) g.l = l[0][1].id;
    await this.s.put(`g:${c}`, g); await this.marcar(c, 0); await this.levar(l, l.length, 'corrida', { p: k.n, v: g.op?.v ?? 0, j: g.j ?? '', tv: g.tv ?? '', cp: { g: c, id: k.id, n: k.n } });
  }
  async encerrar(a) { const g = a.g && await this.s.get(`g:${a.g}`); if (!g?.cp || g.l !== a.id || g.cp.on) return; g.cp = null; await this.s.put(`g:${a.g}`, g); await this.marcar(a.g, 0); await this.avisarGrupo(a.g); }
  async sairGrupo(f, a) { const g = a.g; if (!g) return; await this.s.delete(`cg:${a.id}`); { const x = await this.s.get(`g:${g}`); if (x?.cp && !x.cp.fim) { (x.cp.saiu ??= {})[a.id] = 1; delete x.cp.pronto?.[a.id]; await this.s.put(`g:${g}`, x); } } if (a.busca) await this.parar(a); this.por(f, a, { g: '', busca: 0 }); this.mandar(f, { t: 'grupo', c: '', l: [] }); await this.reconferir(g); await this.avisarGrupo(g); }
  async avisarGrupo(c) {
    if (!c) return; const l = this.todos().filter(([, b]) => b.g === c), g = await this.s.get(`g:${c}`); if (g?.tv) await this.avisarTv(g.tv); if (!g || !l.length) return;
    if (!l.some(([, b]) => b.id === g.l) && !(g.cp && !g.cp.fim && await this.s.get(`cg:${g.l}`))) { g.l = l[0][1].id; } g.em = agora(); await this.s.put(`g:${c}`, g); // o líder saiu: passa para o próximo
    for (const [f, b] of l) this.mandar(f, { t: 'grupo', c, lider: b.id === g.l, op: g.op ?? null, pm: g.pm ?? PREMIO, tv: g.op?.s && g.tv ? (b.id === g.l ? g.tv : '1') : '', cp: this.camp(g, b.id), l: l.map(([, q]) => ({ nick: q.nick, animal: q.animal, cor: q.cor, lider: q.id === g.l, juiz: !!g.op?.s && q.id === g.j, eu: q.id === b.id, fora: !!q.fora })) });
  }
  // ---------- fila
  async buscar(f, a, tam, modo) { // tam: 8, 10, 14 ou 0 = tanto faz
    const passou = (b) => b.lim && agora() > b.lim; if (passou(a)) return this.mandar(f, { t: 'erro', e: 'pausa' });
    let op = null; if (a.busca) return; let l = [[f, a]]; if (a.g) { const g = await this.s.get(`g:${a.g}`); if (g && g.l !== a.id) return this.mandar(f, { t: 'erro', e: 'lider' }); l = this.todos().filter(([, b]) => b.g === a.g && !b.fora && !passou(b)); if (modo === 'corrida' && g?.op?.s) op = { ...g.op, j: g.j ?? '', tv: g.tv ?? '' }; }
    this.por(f, a, { fora: 0 }); if (!l.some(([q]) => q === f)) l.push([f, a]); if (modo === 'rank' && l.length > DUPLA) return this.mandar(f, { t: 'erro', e: 'dupla' }); if (EVENTO[modo]) { tam = cabeDe(modo); if (l.filter(([, b]) => !op?.j || b.id !== op.j).length > turmaDe(modo)) return this.mandar(f, { t: 'erro', e: modo === 'infiltracao' ? 'quinteto' : 'quarteto' }); if (l.some(([, b]) => (b.mp ?? 1) < EVENTO[modo])) return this.mandar(f, { t: 'erro', e: 'versao' }); if (!(({ ilha: a.il, ruinas: a.ru, bandeira: a.ba, infiltracao: a.cr, cosmica: a.co, corrida: a.cd ? Infinity : 0 }[modo] ?? 0) > agora())) return this.mandar(f, { t: 'erro', e: 'ilha' }); } if (tam && !op && l.length > tam) return this.mandar(f, { t: 'erro', e: 'grupao' }); const pilotos = op ? l.filter(([, b]) => b.id !== op.j).length : 0; if (op?.c && pilotos > 1) { const g = await this.s.get(`g:${a.g}`); if (!g.cp || g.cp.fim) { g.cp = { id: crypto.randomUUID(), n: 0, on: 0, fim: 0, vazio: 0, prox: agora(), pts: {}, ...(g.pm ? { pm: g.pm } : {}) }; delete g.pm; await this.s.put(`g:${a.g}`, g); } else if (g.cp.on) return this.mandar(f, { t: 'erro', e: 'correndo' }); return this.correrEtapa(a.g, a.id); }
    if (op) { if (pilotos < 2) return this.mandar(f, { t: 'erro', e: 'poucos' }); return this.levar(l, l.length, modo, op); } // sala de amigos: não passa pela fila e não leva computador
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
    for (const t of Object.values(await this.s.get('camps') ?? {})) marca(Math.max(t, agora() + 200)); if (alarme) await this.s.setAlarm(alarme); this.avisarFila();
  }
  // sorteia o mapa entre os que todo celular da sala conhece (jogo antigo aberto = menos mapas). O que a turma acabou de jogar tem menos chance
  async mapa(vai) {
    const n = Math.max(1, Math.min(MAPAS, ...vai.map(([, b]) => b.mp ?? 1))), foi = Array(n).fill(0); for (const [, b] of vai) { const v = await this.s.get(`m:${b.id}`); if (v && v.m < n) foi[v.m]++; }
    const peso = foi.map((q) => 1 - .75 * q / vai.length); let r = sorte(1)[0] / 256 * peso.reduce((a, b) => a + b, 0), k = 0; while (k < n - 1 && (r -= peso[k]) >= 0) k++;
    for (const [, b] of vai) await this.s.put(`m:${b.id}`, { m: k, em: agora() }); return k;
  }
  async abrir(vai, tam, modo, op = null) {
    if (EVENTO[modo]) tam = modo === 'corrida' ? (op ? vai.length : GRADE) : modo === 'infiltracao' ? CINCO : Math.max(ILHA_MIN, vai.length); // bonecos só completam até 8
    const eqs = [], id = crypto.randomUUID(), gente = vai.map(([, b]) => ({ uid: b.id, nick: b.nick, animal: b.animal, cor: b.cor, rk: b.rk ?? null, tx: b.tx === 1, vz: b.vz === 1, vs: b.vs ?? 1, ck: b.ad === 1 ? '*' : b.ck ?? '', nv: b.nv === 1, mt: b.mt ?? 0, jz: !!op?.j && b.id === op.j, b: hexa(16), eq: EVENTO[modo] ? (eqs.includes(b.g || b.id) ? eqs.indexOf(b.g || b.id) : eqs.push(b.g || b.id) - 1) : 0 })); if (modo === 'classico') for (const p of gente) p.cl = (await this.s.get(`c:${p.uid}`))?.c ?? '';
    try {
      const mapa = EVENTO[modo] ? 0 : await this.mapa(vai), r = await this.env.SALA.get(this.env.SALA.idFromName(id), { locationHint: 'sam' }).fetch('https://sala/preparar', { method: 'POST', body: JSON.stringify({ id, modo, mapa, gente, bots: Math.max(0, tam - gente.length), ...(op ? { pista: op.p, voltas: op.v, cp: op.cp ?? null, tv: op.tv ?? '' } : {}) }) }); if (!r.ok) throw new Error(`sala ${r.status}`);
      if (op?.tv) { const v = await this.s.get(`tv:${op.tv}`); if (v) { v.sala = id; v.em = agora(); await this.s.put(`tv:${op.tv}`, v); await this.avisarTv(op.tv); } }
      for (const [i, [f]] of vai.entries()) { await this.s.put(`j:${gente[i].uid}`, { sala: id, b: gente[i].b, em: agora() }); this.mandar(f, { t: 'sala', sala: id, b: gente[i].b, n: gente.length }); }
    } catch (e) { console.error('abrir', e); for (const [f] of vai) { this.por(f, f.deserializeAttachment(), { fora: 0 }); this.mandar(f, { t: 'parou' }); this.mandar(f, { t: 'erro', e: 'servidor' }); }
      if (op?.cp) { const g = await this.s.get(`g:${op.cp.g}`); if (g?.cp?.id === op.cp.id) { g.cp.on = 0; g.cp.max = g.cp.prox = agora() + PAUSA / 6; await this.s.put(`g:${op.cp.g}`, g); await this.marcar(op.cp.g, g.cp.prox); await this.avisarGrupo(op.cp.g); } } }
  }
  async alarm() { for (const [c, t] of Object.entries(await this.s.get('camps') ?? {})) if (t <= agora() + 100) await this.correrEtapa(c); await this.formar(); }
  async limpar() { const h = agora(); for (const [k, v] of await this.s.list({ limit: 200 })) if (h - (v.em ?? 0) > DURA_GRUPO) await this.s.delete(k); }
}
