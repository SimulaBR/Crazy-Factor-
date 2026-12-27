// Painel do responsável: abre só com a chave que veio no link do e-mail. Não precisa de conta.
import { ENDERECO, CHAVE } from './config.js?v=261227194930';
const base = ENDERECO.trim().replace(/\/+$/, ''), painel = document.getElementById('painel'), chave = location.hash.slice(1);
const el = (t, c = '', x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const botao = (t, c, faz) => { const b = el('button', c, t); b.type = 'button'; b.addEventListener('click', faz); return b; };
const mostrar = (...x) => { painel.replaceChildren(...x.filter(Boolean)); scrollTo(0, 0); };
async function pedir(nome, d) {
  const r = await fetch(`${base}/rest/v1/rpc/${nome}`, { method: 'POST', headers: { apikey: CHAVE.trim(), 'Content-Type': 'application/json' }, body: JSON.stringify({ p_chave: chave, ...d }), signal: AbortSignal.timeout?.(20000) });
  if (!r.ok) throw new Error(`banco ${r.status}`); return r.json();
}
const FALHA = 'Não deu certo. Confira a internet e tente de novo.';
async function abrir() {
  if (!/^[0-9a-f]{64}$/.test(chave)) return linkRuim();
  try { mostra(await pedir('painel_responsavel')); } catch (e) { console.error(e); mostrar(el('h1', '', 'Não abriu'), el('p', '', FALHA), botao('Tentar de novo', 'forte', abrir)); }
}
const mostra = (d) => (d.erro ? linkRuim() : d.estado === 'saiu' ? fim() : d.estado === 'ligado' ? cuidar(d) : convite(d));
const linkRuim = () => mostrar(el('h1', '', 'Este link não vale mais'), el('p', '', 'Abra o botão do e-mail mais recente que você recebeu. Se não achar, peça para o jogador falar com o Suporte, dentro do jogo.'));
const fim = () => mostrar(el('h1', '', 'Tudo certo'), el('p', '', 'Este link foi desligado e você não cuida desta conta.'));
function convite(d) {
  const c = el('label', 'concordo'), i = el('input'), r = el('p', 'recado ruim'); i.type = 'checkbox'; c.append(i, el('span', '', `Sou maior de 18 anos e responsável legal por ${d.nick}.`)); r.setAttribute('role', 'alert');
  const responde = async (sim, b) => { r.textContent = ''; if (sim && !i.checked) { r.textContent = 'Marque a declaração para continuar.'; return; } b.disabled = true; try { mostra(await pedir('responder_convite', { p_sim: sim })); } catch { r.textContent = FALHA; b.disabled = false; } };
  const s = botao('Sou o responsável', 'forte', () => responde(true, s)), n = botao('Não sou o responsável', '', () => responde(false, n)), l = el('ul');
  for (const x of ['Limitar o tempo e o horário de jogo', 'Pausar a conta quando quiser', 'Ver quanto tempo jogou e com quem']) l.append(el('li', '', x));
  mostrar(el('h1', '', `${d.nick} pediu a sua autorização`), el('p', '', 'Crazy Factor é um jogo de descobrir o impostor, com animais astronautas. Menores de idade conversam só por frases prontas, sem texto livre nem voz. No painel você pode:'), l, c, r, s, n);
}
const horas = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`), FAIXA = { ate11: 'até 11 anos', '12a16': '12 a 16 anos', 17: '17 anos', adulto: 'maior de 18' };
function escolha(itens, v) { const s = el('select'); for (const [k, t] of itens) { const o = el('option', '', t); o.value = k; s.append(o); } s.value = String(v); return s; }
function cuidar(d) {
  const r = el('p', 'recado'); r.setAttribute('role', 'status'); const agora = { pausada: d.pausada, minutos: d.minutos, das: d.das, ate: d.ate };
  const guardar = async (m, b, certo) => { b.disabled = true; r.className = 'recado'; r.textContent = 'Guardando…'; try { const n = await pedir('regras_responsavel', { p_pausada: m.pausada, p_minutos: m.minutos, p_das: m.das, p_ate: m.ate }); if (n.erro === 'link') return linkRuim(); if (n.erro) throw new Error(n.erro); const y = scrollY; cuidar(n); scrollTo(0, y); const q = painel.querySelector('.recado'); q.textContent = certo; } catch { r.className = 'recado ruim'; r.textContent = FALHA; b.disabled = false; } };
  const topo = el('section'), st = el('p', `situacao${d.pausada ? ' parada' : ''}`, d.pausada ? `A conta de ${d.nick} está pausada.` : `${d.nick} pode jogar.`), pausa = botao(d.pausada ? 'Liberar a conta' : 'Pausar a conta', d.pausada ? 'forte' : '', () => guardar({ ...agora, pausada: !d.pausada }, pausa, d.pausada ? 'Conta liberada.' : 'Conta pausada.'));
  topo.append(el('h1', '', `Conta de ${d.nick}`), el('p', 'miudo', `No jogo desde ${new Date(d.desde).toLocaleDateString('pt-BR')}${d.faixa ? `. Idade informada: ${FAIXA[d.faixa]}` : ''}.`), st, r, pausa);
  const L = [[0, 'Sem limite'], ...[30, 60, 90, 120, 180, 240].map((m) => [m, horas(m)])]; if (d.minutos && !L.some(([m]) => m === d.minutos)) L.push([d.minutos, horas(d.minutos)]);
  const tempo = escolha(L, d.minutos ?? 0), das = escolha(Array.from({ length: 24 }, (_, h) => [h, `${h} h`]), d.das), ate = escolha(Array.from({ length: 24 }, (_, h) => [h + 1, h === 23 ? 'meia-noite' : `${h + 1} h`]), d.ate);
  tempo.id = 'tempo'; das.setAttribute('aria-label', 'Pode jogar a partir das'); ate.setAttribute('aria-label', 'Pode jogar até');
  const regras = el('section'), linhas = el('div', 'linhas'), a = el('label'), b = el('div'), h = el('span', 'horas'), aviso = el('p', 'recado ruim'); a.append(el('b', '', 'Tempo por dia'), tempo); h.append(das, 'até', ate); b.append(el('b', '', 'Horário'), h); linhas.append(a, b); aviso.setAttribute('role', 'alert');
  const ok = botao('Guardar regras', 'forte', () => { aviso.textContent = ''; if (Number(das.value) >= Number(ate.value)) { aviso.textContent = 'O horário de começo precisa vir antes do fim.'; return; } guardar({ ...agora, minutos: Number(tempo.value) || null, das: Number(das.value), ate: Number(ate.value) }, ok, 'Regras guardadas.'); });
  regras.append(el('h2', '', 'Tempo de jogo'), linhas, el('p', 'miudo', 'Se o tempo acabar no meio de uma partida, ela termina e depois o jogo fecha. Horário de Brasília.'), aviso, ok);
  const uso = el('section'), barras = el('div', 'barras'), maior = Math.max(30, ...d.uso.map((u) => u.minutos)); for (const u of d.uso) { const x = el('div'), i = el('i'); i.style.width = `${u.minutos / maior * 100}%`; x.append(el('span', '', new Date(`${u.dia}T12:00`).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })), i, el('span', '', horas(u.minutos))); barras.append(x); }
  uso.append(el('h2', '', 'Quanto jogou'), d.uso.length ? barras : el('p', 'miudo', 'Ainda não jogou desde que você ligou o painel.'));
  const com = el('section'), l = el('ul', 'jogos'); for (const p of d.partidas) { const x = el('li'); x.append(el('small', '', `${new Date(p.quando).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}, ${p.modo === 'rank' ? 'Rank' : 'Clássico'}`), el('br'), p.com.length ? p.com.join(', ') : 'Só com bonecos'); l.append(x); }
  com.append(el('h2', '', 'Com quem jogou'), d.partidas.length ? l : el('p', 'miudo', 'Nenhuma partida online ainda.'));
  const conversa = el('section'); conversa.append(el('h2', '', 'Conversa'), el('p', '', d.faixa === 'adulto' ? 'Esta conta informou que é de maior de 18. As regras deste painel não valem mais.' : `${d.nick} conversa só por frases prontas. Não manda nem recebe texto livre ou voz de outros jogadores. Por enquanto, não dá para liberar.`));
  let certo = false; const sai = botao('Deixar de cuidar desta conta', 'sair', async () => { if (!certo) { certo = true; sai.textContent = 'Toque de novo para confirmar: as regras deixam de valer'; return; } sai.disabled = true; try { mostra(await pedir('responder_convite', { p_sim: false })); } catch { sai.disabled = false; sai.textContent = FALHA; certo = false; } });
  mostrar(topo, regras, uso, com, conversa, el('p', 'miudo', 'Este link é a sua entrada. Não passe para ninguém, nem para o jogador. Dúvidas: responda ao e-mail do convite.'), sai);
}
abrir();
