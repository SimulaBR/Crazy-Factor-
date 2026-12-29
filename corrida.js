// Página da corrida: confere a conta, traz o progresso, carrega o jogo e devolve para o Crazy Factor.
import * as S from './servidor.js?v=261229150840';
import { lerCorrida, guardarCorrida, abrirCorrida, assinar, romper, criarConvite, testar } from './corridaConta.js?v=261229164500';
import { criarRede, temRede } from './corridaRede.js?v=261229164500';
const V = '261229164500', $ = (i) => document.getElementById(i), voltar = () => { location.href = './'; };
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
async function mandar(saindo = false) {
  clearTimeout(relogio); if (!naConta || !mudou || !texto || (indo && !saindo)) return; indo = true; mudou = false; const t = texto;
  try {
    const r = await guardarCorrida(JSON.parse(t), n, saindo);
    if (Number.isInteger(r?.n) && !r.erro) { n = r.n; local({ t: texto, n, ok: !mudou }); }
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
(async () => {
  if (!S.temSessao()) return parar('Entre na sua conta', 'Volte ao Crazy Factor e entre para correr.');
  try { eu = await S.minhaConta(); } catch (e) { return parar(e.tipo === 'internet' ? 'Sem internet' : 'Não deu para entrar', e.tipo === 'internet' ? 'Confira a conexão e tente de novo.' : 'Volte ao Crazy Factor e entre na sua conta.', ['Tentar de novo', () => location.reload()]); }
  if (!eu || eu.erro) return parar('Termine a sua conta', 'Volte ao Crazy Factor e escolha o seu nick.');
  if (['suspensao', 'banimento'].includes(eu.punicao?.tipo)) return parar('Conta suspensa', 'Volte ao Crazy Factor para ver o motivo.');
  if (impedido(eu.regra)) return;
  const admin = eu.cargo === 'administrador'; chaveLocal = `corrida-${eu.nick}`; const l = local(); let aberta = false, todos = false, online = null, r;
  // link de teste mandado pelo administrador
  const busca = new URLSearchParams(location.search), teste = busca.get('teste'), volta = busca.has('volta'); if (teste) { try { await testar(teste); } catch { /* o código venceu: segue a regra normal */ } } if (teste || volta) history.replaceState(null, '', location.pathname);
  try {
    r = await lerCorrida(); naConta = true; aberta = r.aberta === true; todos = r.todos ?? aberta; online = r.online ?? null; n = r.n;
    // o que ficou só no aparelho (sem internet) vale se a conta não andou desde então
    if (l && !l.ok && l.n === r.n) { texto = l.t; mudou = true; } else if (r.dados) texto = JSON.stringify(r.dados);
  } catch (e) { if (e.tipo === 'internet') return parar('Sem internet', 'Confira a conexão e tente de novo.', ['Tentar de novo', () => location.reload()]); if (l) texto = l.t; if (admin && e.tipo === 'falta') $('faltaSql').hidden = false; }
  if (!aberta && !admin) return parar('A corrida está fechada agora', 'Volte mais tarde!');
  window.CORRIDA = { nick: eu.nick, admin, arquivo, online, volta, rede: online && temRede ? criarRede() : null, assinar, romper, ler: () => texto, gravar(t) { if (t === texto) return; texto = t; mudou = true; local({ t, n, ok: false }); clearTimeout(relogio); relogio = setTimeout(mandar, 2500); } };
  if (admin && naConta) { // só o administrador vê o botão que abre para todos
    const c = $('abre'), b = $('abreB'), pinta = () => { b.textContent = todos ? 'Aberta para todos' : 'Só você vê'; b.setAttribute('aria-pressed', todos); }; let certo = false; c.hidden = false; pinta();
    b.onclick = async () => { if (!certo) { certo = true; b.textContent = todos ? 'Confirmar: fechar?' : 'Confirmar: abrir para todos?'; setTimeout(() => { if (certo) { certo = false; pinta(); } }, 8000); return; } certo = false; b.disabled = true; try { const r = await abrirCorrida(!todos); if (typeof r?.aberta === 'boolean') todos = r.aberta; pinta(); if (r?.erro) b.textContent = 'Não foi: confira o corrida.sql'; } catch { b.textContent = 'Não foi. Tente de novo'; } b.disabled = false; };
  }
  if (admin && online) { // link para liberar uma segunda conta antes de abrir para todos
    const b = $('convida'); b.hidden = false; b.onclick = async () => { b.disabled = true; try { const x = await criarConvite(); if (!x?.convite) throw 0; const u = `${location.origin}${location.pathname}?teste=${x.convite}`; try { if (navigator.share) await navigator.share({ title: 'Teste da Corrida', url: u }); else throw 0; } catch { await navigator.clipboard.writeText(u).then(() => { b.textContent = 'Link copiado'; }, () => { prompt('Copie o link:', u); }); } } catch { b.textContent = 'Não foi. Tente de novo'; } b.disabled = false; };
  }
  try { window.boot(2); await script(arquivo('som')); await script(arquivo('placas')); await script(arquivo('modelos')); window.boot(3); await script(`corridaJogo.js?v=${V}`); if (mudou) mandar(); }
  catch (e) { console.error(e); parar('A corrida não abriu', 'Um arquivo não chegou. Confira a internet e tente de novo.', ['Tentar de novo', () => location.reload()]); }
})();
