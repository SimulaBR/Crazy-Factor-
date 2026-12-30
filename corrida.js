// Página da corrida: confere a conta, traz o progresso, carrega o jogo e devolve para o Crazy Factor.
import * as S from './servidor.js?v=261229150840';
import { lerCorrida, guardarCorrida, abrirCorrida, assinar, romper, criarConvite, testar, casos, decidir, licenca } from './corridaConta.js?v=261230130000';
import { resgate, cartoes } from './corridaCartao.js?v=261230130000';
import { criarRede, criarTv, temRede } from './corridaRede.js?v=261230130000';
const V = '261230130000', $ = (i) => document.getElementById(i), voltar = () => { location.href = './'; };
for (const b of document.querySelectorAll('[data-voltar]')) b.addEventListener('click', (e) => { e.stopPropagation(); mandar(true); voltar(); });

// aviso que cobre a tela: conta pausada, tempo acabado, sem entrada
function parar(titulo, texto, outro) {
  window.CORRIDA?.pausar?.(); $('fechaT').textContent = titulo; $('fechaX').textContent = texto; $('fecha').hidden = false; $('load').hidden = true;
  const b = $('fechaB'); b.hidden = !outro; if (outro) { b.textContent = outro[0]; b.onclick = outro[1]; }
}
const MOTIVO = {
  pausa: () => ['Conta pausada', 'Seu responsável pausou a sua conta. Fale com ele para voltar a jogar.'],
  hora: (r) => ['Fora do horário', `Seu responsável deixou jogar das ${r.das} às ${r.ate} h.`],
  tempo: (r) => ['O tempo de hoje acabou', `Você já jogou os ${r.minutos} minutos de hoje. Volte amanhã!`],
  sem: () => ['Falta o seu responsável', 'Volte ao Crazy Factor para convidar quem cuida de você.'] };
const impedido = (r) => { if (r?.pode !== false) return false; parar(...(MOTIVO[r.motivo] ?? MOTIVO.pausa)(r)); return true; };

// ---------- progresso: fica no aparelho na hora e vai para a conta logo depois
let eu = null, chaveLocal = '', n = 0, naConta = false, texto = null, mudou = false, indo = false, relogio = 0;
const local = (v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(chaveLocal)); localStorage.setItem(chaveLocal, JSON.stringify(v)); } catch { return null; } };
let motorVisto = ''; const motorDe = (t) => { try { const d = JSON.parse(t); return JSON.stringify([d.own?.eng, d.free]); } catch { return ''; } };
async function mandar(saindo = false) {
  clearTimeout(relogio); if (!naConta || !mudou || !texto || (indo && !saindo)) return; indo = true; mudou = false; const t = texto;
  try {
    const r = await guardarCorrida(JSON.parse(t), n, saindo);
    if (Number.isInteger(r?.n) && !r.erro) { n = r.n; const m = motorDe(t); if (m !== motorVisto) { motorVisto = m; window.CORRIDA?.rede?.motor?.(); } local({ t: texto, n, ok: !mudou }); }
    else if (r?.erro === 'velho') { local({ t: JSON.stringify(r.dados), n: r.n, ok: true }); parar('Aberta em outro aparelho', 'A corrida foi jogada em outro aparelho com a sua conta. Abra de novo para continuar de onde ela parou.', ['Abrir de novo', () => location.reload()]); }
  } catch (e) { mudou = true; if (e.tipo === 'falta') naConta = false; else if (e.tipo === 'sessao') parar('Entre de novo', 'Sua entrada venceu. Volte ao Crazy Factor e entre na sua conta.'); }
  indo = false; if (mudou && naConta) relogio = setTimeout(mandar, 15000);
}
addEventListener('pagehide', () => mandar(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) mandar(true); });

// ---------- tempo do responsável, contado como no resto do jogo
let avisou = false;
setInterval(async () => {
  if (eu?.regra?.estado !== 'ligado' || document.hidden) return; let r; try { r = await S.marcarUso(); } catch { return; } if (!r) return;
  if (r.pode && r.resta !== null && r.resta <= 300) { if (!avisou) { avisou = true; window.CORRIDA?.avisar?.('Faltam 5 minutos do seu tempo'); } } else avisou = false;
  if (!r.pode) { mandar(true); impedido({ ...eu.regra, ...r }); }
}, 60000);

const script = (src) => new Promise((ok, erro) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = () => erro(new Error(src)); document.body.append(e); });
const arquivo = (k) => `modelos/corrida/${k}.js?v=${V}`;
const abreJogo = async () => { window.boot(2); await script(arquivo('som')); await script(arquivo('placas')); await script(arquivo('modelos')); window.boot(3); await script(`corridaJogo.js?v=${V}`); };
(async () => {
  // link da transmissão: não precisa de conta
  const tv = (new URLSearchParams(location.search).get('assistir') ?? '').toUpperCase();
  if (/^[A-Z0-9]{12}$/.test(tv) && temRede) { window.CORRIDA = { tv, nick: '', admin: false, arquivo, online: null, volta: false, rede: criarTv(tv), ler: () => null, gravar() {} }; try { await abreJogo(); } catch (e) { console.error(e); parar('A transmissão não abriu', 'Confira a internet e tente de novo.', ['Tentar de novo', () => location.reload()]); } return; }
  if (!S.temSessao()) return parar('Entre na sua conta', 'Volte ao Crazy Factor e entre para correr.');
  try { eu = await S.minhaConta(); } catch (e) { return parar(e.tipo === 'internet' ? 'Sem internet' : 'Não deu para entrar', e.tipo === 'internet' ? 'Confira a conexão e tente de novo.' : 'Volte ao Crazy Factor e entre na sua conta.', ['Tentar de novo', () => location.reload()]); }
  if (!eu || eu.erro) return parar('Termine a sua conta', 'Volte ao Crazy Factor e escolha o seu nick.');
  if (['suspensao', 'banimento'].includes(eu.punicao?.tipo)) return parar('Conta suspensa', 'Volte ao Crazy Factor para ver o motivo.');
  if (impedido(eu.regra)) return;
  const admin = eu.cargo === 'administrador'; chaveLocal = `corrida-${eu.nick}`; const l = local(); let aberta = false, todos = false, online = null, r;
  // link de teste mandado pelo administrador
  const busca = new URLSearchParams(location.search), teste = busca.get('teste'), volta = busca.has('volta'); if (teste) { try { await testar(teste); } catch { /* o código venceu: segue a regra normal */ } } const cartao = (busca.get('cartao') ?? '').slice(0, 20); if (teste || volta || cartao) history.replaceState(null, '', location.pathname);
  try {
    r = await lerCorrida(); naConta = true; aberta = r.aberta === true; todos = r.todos ?? aberta; online = r.online ?? null; n = r.n;
    // o que ficou só no aparelho (sem internet) vale se a conta não andou desde então
    if (l && !l.ok && l.n === r.n) { texto = l.t; mudou = true; } else if (r.dados) texto = JSON.stringify(r.dados);
  } catch (e) { if (e.tipo === 'internet') return parar('Sem internet', 'Confira a conexão e tente de novo.', ['Tentar de novo', () => location.reload()]); if (l) texto = l.t; if (admin && e.tipo === 'falta') $('faltaSql').hidden = false; }
  if (!aberta && !admin) { parar('A corrida está fechada agora', 'Volte mais tarde!', online?.gc && ['Tenho um código', () => resgate({ fechada: true })]); if (cartao && online?.gc) resgate({ codigo: cartao, fechada: true }); return; }
  window.CORRIDA = { nick: eu.nick, admin, arquivo, online, volta, rede: online && temRede ? criarRede() : null, assinar, romper, ler: () => texto, gravar(t) { if (t === texto) return; texto = t; mudou = true; local({ t, n, ok: false }); clearTimeout(relogio); relogio = setTimeout(mandar, 2500); } };
  if (admin && naConta) { // só o administrador vê o botão que abre para todos
    const c = $('abre'), b = $('abreB'), pinta = () => { b.textContent = todos ? 'Aberta para todos' : 'Só você vê'; b.setAttribute('aria-pressed', todos); }; let certo = false; c.hidden = false; pinta();
    b.onclick = async () => { if (!certo) { certo = true; b.textContent = todos ? 'Confirmar: fechar?' : 'Confirmar: abrir para todos?'; setTimeout(() => { if (certo) { certo = false; pinta(); } }, 8000); return; } certo = false; b.disabled = true; try { const r = await abrirCorrida(!todos); if (typeof r?.aberta === 'boolean') todos = r.aberta; pinta(); if (r?.erro) b.textContent = 'Não foi: confira o corrida.sql'; } catch { b.textContent = 'Não foi. Tente de novo'; } b.disabled = false; };
  }
  if (online?.gc) { const b = $('rgB'); b.hidden = false; b.onclick = () => resgate(); }
  if (admin && naConta) { $('gcL').hidden = false; $('gcA').onclick = () => { $('cfg').hidden = true; cartoes(); }; }
  if (online && ['administrador', 'moderador'].includes(eu.cargo)) equipe();
  if (admin && online) { // link para liberar uma segunda conta antes de abrir para todos
    const b = $('convida'); b.hidden = false; b.onclick = async () => { b.disabled = true; try { const x = await criarConvite(); if (!x?.convite) throw 0; const u = `${location.origin}${location.pathname}?teste=${x.convite}`; try { if (navigator.share) await navigator.share({ title: 'Teste da Corrida', url: u }); else throw 0; } catch { await navigator.clipboard.writeText(u).then(() => { b.textContent = 'Link copiado'; }, () => { prompt('Copie o link:', u); }); } } catch { b.textContent = 'Não foi. Tente de novo'; } b.disabled = false; };
  }
  try { await abreJogo(); if (mudou) mandar(); if (cartao && online?.gc) resgate({ codigo: cartao }); }
  catch (e) { console.error(e); parar('A corrida não abriu', 'Um arquivo não chegou. Confira a internet e tente de novo.', ['Tentar de novo', () => location.reload()]); }
})();

// ---------- painel da equipe: quem decide sobre a Superlicença são os administradores e moderadores
const PISTA = ['Vale Kitsune', 'Porto Neon', 'Serra Alta', 'Baía dos Ventos'], FALTA = { capotou: 'capotou sozinho', derrubou: 'fez alguém capotar', batidas: 'bateu demais', contramao: 'contramão', abandono: 'abandonou', irregular: 'corrida irregular' };
function equipe() {
  const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; }, quando = (t) => new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }), faltas = (l) => (l ?? []).map((k) => FALTA[k] ?? k).join(', ') || 'nenhuma falta marcada pelo servidor';
  const item = (nome, linha, bs) => { const d = el('div', null, 'eqi'), t = el('div'); t.append(el('b', nome), el('small', linha)); d.append(t); for (const [x, f] of bs) { const b = el('button', x); let pede = false; b.onclick = async () => { if (!pede) { pede = true; b.textContent = 'Confirmar?'; b.classList.add('ask'); setTimeout(() => { if (pede) { pede = false; b.textContent = x; b.classList.remove('ask'); } }, 4000); return; } pede = false; b.disabled = true; try { await f(); } catch { b.disabled = false; b.textContent = 'Não foi'; } }; d.append(b); } return d; };
  const enche = (id, l, vazio) => $(id).replaceChildren(...(l.length ? l : [el('small', vazio)]));
  const abre = async () => { $('eqp').hidden = false; enche('eqC', [], 'Carregando…'); enche('eqG', [], ''); try { const r = await casos(); if (r?.erro) throw 0;
    enche('eqC', r.casos.map((c) => item(c.nick, `${quando(c.em)}, ${PISTA[c.pista] ?? ''}. Juiz: ${c.juiz}. ${faltas(c.gr)}.${c.lic ? '' : ' Já está sem licença.'}`, [['Tirar licença', async () => { if ((await decidir(c.id, true))?.erro) throw 0; abre(); }], ['Arquivar', async () => { if ((await decidir(c.id, false))?.erro) throw 0; abre(); }]])), 'Nenhum pedido aberto.');
    enche('eqG', r.faltas.map((c) => item(c.nick, `${quando(c.em)}, ${PISTA[c.pista] ?? ''}: ${faltas(c.gr)}`, [])), 'Ninguém cometeu falta grave.'); } catch { enche('eqC', [], 'Não consegui carregar. Rode o corrida-online.sql novo no Supabase.'); } };
  const mostra = (q) => { if (q?.erro === 'voce') return enche('eqR', [], 'Você não pode mudar a sua própria licença. Peça a um administrador.'); if (!q || q.erro) return enche('eqR', [], 'Não achei esse piloto. Só aparece quem já correu online.'); $('eqR').replaceChildren(item(q.nick, `${q.lic ? 'Tem a Superlicença' : `Sem licença, ${q.md.filter((x) => x === 1).length} de 4 limpas na MD5`}. ${q.c} corridas, ${q.v} vitórias.`, [q.lic ? ['Tirar licença', async () => mostra(await licenca(q.nick, false))] : ['Dar licença', async () => mostra(await licenca(q.nick, true))]])); };
  $('eqL').hidden = false; $('eqB').onclick = () => { $('cfg').hidden = true; $('eqR').replaceChildren(); abre(); }; $('eqX').onclick = () => { $('eqp').hidden = true; };
  $('eqF').onsubmit = async (e) => { e.preventDefault(); const n = $('eqN').value.trim(); if (!n) return; $('eqN').blur(); try { mostra(await licenca(n)); } catch { mostra(null); } };
}
