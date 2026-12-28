// Conversa com o Supabase: login, sessão guardada e as funções do banco.
import { ENDERECO, CHAVE } from './config.js?v=261228135043';
const base = ENDERECO.trim().replace(/\/+$/, ''), chave = CHAVE.trim(), GUARDA = 'nave-sessao';
export const pronto = /^https?:\/\//.test(base) && !!chave;
export class Falha extends Error { constructor(tipo) { super(tipo); this.tipo = tipo; } }
let sessao = null, renovando = null;
const ler = () => { try { return JSON.parse(localStorage.getItem(GUARDA)); } catch { return null; } };
const guardar = (d) => {
  sessao = d && { a: d.access_token, r: d.refresh_token, ate: Date.now() + (d.expires_in || 3600) * 1000 };
  try { if (sessao) localStorage.setItem(GUARDA, JSON.stringify(sessao)); else localStorage.removeItem(GUARDA); } catch { /* sem armazenamento: vale até fechar */ }
};
sessao = ler();
export const temSessao = () => !!sessao?.r;

async function pedir(caminho, corpo, { metodo = 'POST', dono = false } = {}) {
  const h = { apikey: chave, 'Content-Type': 'application/json' }; if (dono) h.Authorization = `Bearer ${await vale()}`;
  let r; try { r = await fetch(base + caminho, { method: metodo, headers: h, body: corpo === undefined ? undefined : JSON.stringify(corpo), signal: AbortSignal.timeout?.(20000) }); } catch { throw new Falha('internet'); }
  const d = await r.json().catch(() => null); if (r.ok) return d;
  const c = String(d?.error_code || d?.code || ''), m = String(d?.message || d?.msg || '');
  if (r.status === 429) throw new Falha(c === 'over_email_send_rate_limit' ? 'emails' : 'espere');
  if (r.status === 401 && dono) throw new Falha('sessao');
  if (/sem_login/.test(m)) throw new Falha('sessao');
  if (r.status === 404 || c === 'PGRST202') throw new Falha('falta');
  console.warn(caminho.split('?')[0], r.status, c); throw new Falha({ invalid_credentials: 'errado', email_not_confirmed: 'confirmar', weak_password: 'fraca', same_password: 'mesma', email_address_invalid: 'gmail', user_already_exists: 'existe', email_address_not_authorized: 'correio' }[c] || (r.status >= 500 ? 'servidor' : 'outro'));
}
function renovar() {
  return renovando ??= (async () => {
    const outra = ler(); if (outra?.r && outra.r !== sessao?.r && outra.ate > Date.now() + 60000) { sessao = outra; return; } // outra aba já renovou
    try { guardar(await pedir('/auth/v1/token?grant_type=refresh_token', { refresh_token: sessao.r })); }
    catch (e) { if (['internet', 'espere', 'servidor'].includes(e.tipo)) throw e; guardar(null); throw new Falha('sessao'); }
  })().finally(() => { renovando = null; });
}
export async function vale() { if (!sessao) throw new Falha('sessao'); if (sessao.ate < Date.now() + 60000) await renovar(); return sessao.a; }

const volta = () => encodeURIComponent(location.origin + location.pathname);
const ehGmail = (t) => /^[a-z0-9.+_-]+@gmail\.com$/i.test(t);
export const gmailCerto = ehGmail;
export async function entrar(quem, senha) {
  quem = quem.trim();
  if (quem.includes('@')) return guardar(await pedir('/auth/v1/token?grant_type=password', { email: quem.toLowerCase(), password: senha }));
  const d = await pedir('/functions/v1/smart-service', { nick: quem, senha }); if (d?.erro) throw new Falha(d.erro); guardar(d);
}
// devolve true se já entrou, ou false se falta abrir o link que foi para o Gmail
export async function criar(nick, gmail, senha) {
  const d = await pedir(`/auth/v1/signup?redirect_to=${volta()}`, { email: gmail.trim().toLowerCase(), password: senha, data: { nick } });
  if (d?.access_token) { guardar(d); return true; } return false;
}
export const nickLivre = (nick) => pedir('/rest/v1/rpc/nick_livre', { p_nick: nick });
export const recuperar = (gmail) => pedir(`/auth/v1/recover?redirect_to=${volta()}`, { email: gmail.trim().toLowerCase() });
export async function novaSenha(senha) { await pedir('/auth/v1/user', { password: senha }, { metodo: 'PUT', dono: true }); await pedir('/auth/v1/logout?scope=others', undefined, { dono: true }).catch(() => {}); }
export async function sair() { try { await pedir('/auth/v1/logout?scope=local', undefined, { dono: true }); } catch { /* sai deste aparelho de qualquer jeito */ } guardar(null); }
export const minhaConta = (nick) => pedir('/rest/v1/rpc/minha_conta', nick ? { p_nick: nick } : {}, { dono: true });
export const adminLoja = () => pedir('/rest/v1/rpc/admin_loja', {}, { dono: true });
export const abrirVenda = (id, preco, dias, missao, meta) => pedir('/rest/v1/rpc/abrir_venda', { p_id: id, p_preco: preco, p_dias: dias, p_missao: missao, p_meta: meta }, { dono: true });
export const fecharVenda = (id) => pedir('/rest/v1/rpc/fechar_venda', { p_id: id }, { dono: true });
export const resgatar = (c) => pedir('/rest/v1/rpc/resgatar_presente', { p_codigo: c }, { dono: true });
export const adminPresentes = () => pedir('/rest/v1/rpc/admin_presentes', {}, { dono: true });
export const criarPresentes = (q) => pedir('/rest/v1/rpc/criar_presentes', { p_moedas: q.moedas, p_personagem: q.personagem, p_usos: q.usos, p_quantos: q.quantos, p_dias: q.dias, p_codigo: q.codigo || null, p_nota: q.nota, p_para: q.para || null }, { dono: true });
export const cancelarPresente = (id) => pedir('/rest/v1/rpc/cancelar_presente', { p_id: id }, { dono: true });
const rpc = (n, d = {}) => pedir(`/rest/v1/rpc/${n}`, d, { dono: true });
export const mandarEmail = (tipo, id, cartao) => pedir('/functions/v1/enviar-email', { tipo, id, cartao }, { dono: true });
export const meusChamados = () => rpc('meus_chamados'), abrirChamado = (tipo, texto, codigo, dados) => rpc('abrir_chamado', { p_tipo: tipo, p_texto: texto, p_codigo: codigo, p_dados: dados }), falarChamado = (id, texto) => rpc('falar_chamado', { p_id: id, p_texto: texto }), lerChamado = (id) => rpc('ler_chamado', { p_id: id });
export const adminChamados = () => rpc('admin_chamados'), responderChamado = (id, texto, fechar) => rpc('responder_chamado', { p_id: id, p_texto: texto, p_fechar: fechar });
export const dizerIdade = (d) => rpc('dizer_idade', { p_nascimento: d }), adminIdades = (nick) => rpc('admin_idades', { p_nick: nick }), liberarConversa = (nick, texto, voz) => rpc('liberar_conversa', { p_nick: nick, p_texto: texto, p_voz: voz }), refazerIdade = (nick) => rpc('refazer_idade', { p_nick: nick });
export const dadosDoacao = () => rpc('dados_doacao'), adminDoacao = () => rpc('admin_doacao'), guardarDoacao = (v) => rpc('guardar_doacao', { p_ligada: v.ligada, p_chave: v.chave, p_nome: v.nome, p_cidade: v.cidade });
export const marcarUso = () => rpc('marcar_uso'), convidarResponsavel = (email) => rpc('convidar_responsavel', { p_email: email }), desligarResponsavel = (nick) => rpc('desligar_responsavel', { p_nick: nick });
export const denunciar = (nick, motivo, detalhe) => rpc('denunciar', { p_nick: nick, p_motivo: motivo, p_detalhe: detalhe }), genteRecente = () => rpc('gente_recente'), minhasPunicoes = () => rpc('minhas_punicoes'), recorrer = (id, t) => rpc('recorrer', { p_id: id, p_texto: t }), lerRecado = (id) => rpc('ler_recado', { p_id: id }), apagarConta = (nick) => rpc('apagar_conta', { p_nick: nick }), esquecerSessao = () => guardar(null);
export const equipeDenuncias = () => rpc('equipe_denuncias'), decidirDenuncia = (id, acao, dias, motivo) => rpc('decidir_denuncia', { p_id: id, p_acao: acao, p_dias: dias, p_motivo: motivo }), receberSalario = () => rpc('receber_salario');
export const adminEquipe = () => rpc('admin_equipe'), decidirRecurso = (id, sim, t) => rpc('decidir_recurso', { p_id: id, p_aceita: sim, p_resposta: t }), punirJogador = (nick, acao, dias, motivo) => rpc('punir_jogador', { p_nick: nick, p_acao: acao, p_dias: dias, p_motivo: motivo }), tirarPunicao = (id) => rpc('tirar_punicao', { p_id: id }), mudarCargo = (nick, sim) => rpc('mudar_cargo', { p_nick: nick, p_moderador: sim }), exigirResponsavel = (sim) => rpc('exigir_responsavel', { p_sim: sim });
export const adminIlha = () => rpc('admin_ilha'), abrirIlha = (dias, gente) => rpc('abrir_ilha', { p_dias: dias, p_gente: gente });
export const adminRuinas = () => rpc('admin_ruinas'), abrirRuinas = (dias, gente) => rpc('abrir_ruinas', { p_dias: dias, p_gente: gente });
export const adminInfiltracao = () => rpc('admin_infiltracao'), abrirInfiltracao = (dias, gente) => rpc('abrir_infiltracao', { p_dias: dias, p_gente: gente });
export const adminBandeira = () => rpc('admin_bandeira'), abrirBandeira = (dias, gente) => rpc('abrir_bandeira', { p_dias: dias, p_gente: gente });
export const adminDesafios = () => rpc('admin_desafios'), encerrarDesafio = (id) => rpc('encerrar_desafio', { p_id: id }), criarDesafio = (v) => rpc('criar_desafio', { p_nome: v.nome, p_missao: v.missao, p_meta: v.meta, p_gente: v.gente, p_moedas: v.moedas, p_personagem: v.personagem, p_espera: v.espera, p_dias: v.dias });
export const entregueiPresente = (id) => rpc('entreguei_presente', { p_id: id });
// pedido de cartão presente
export const cartoesAPedir = () => rpc('cartoes_a_pedir'), pedirCartao = (q) => rpc('pedir_cartao', { p_moedas: q.moedas, p_para: q.para, p_pagador: q.pagador, p_centavos: q.centavos }), cancelarPedido = (id) => rpc('cancelar_pedido', { p_id: id });
export const aprovarPedido = (id, x) => rpc('aprovar_pedido', { p_id: id, p_pagador: x?.nome ?? '', p_pix: x?.pix ?? '', p_pago: x?.pago ?? null }), recusarPedido = (id) => rpc('recusar_pedido', { p_id: id }), pedidoDevolvido = (id) => rpc('pedido_devolvido', { p_id: id });
export const devolverPedido = (id, usado, x) => rpc('devolver_pedido', { p_id: id, p_mesmo_usado: usado, p_pagador: x?.nome ?? '', p_pix: x?.pix ?? '', p_pago: x?.pago ?? null });
export const adminVenda = () => rpc('admin_venda'), guardarVenda = (v) => rpc('guardar_venda', { p_ligada: v.ligada, p_chave: v.chave, p_nome: v.nome, p_cidade: v.cidade, p_precos: v.precos });
export const adminCosmica = () => rpc('admin_cosmica'), abrirCosmica = (dias, gente) => rpc('abrir_cosmica', { p_dias: dias, p_gente: gente }), comprarVisual = (id) => pedir('/rest/v1/rpc/comprar_visual', { p_id: id }, { dono: true });
export const comprar = (id) => pedir('/rest/v1/rpc/comprar_personagem', { p_id: id }, { dono: true });
export const meuRank = () => pedir('/rest/v1/rpc/meu_rank', {}, { dono: true });
export const melhores = () => pedir('/rest/v1/rpc/melhores', {}, { dono: true });
export const verOutro = (nick) => pedir('/rest/v1/rpc/ver_perfil', { p_nick: nick }, { dono: true });
export const missoes = () => pedir('/rest/v1/rpc/minhas_missoes', {}, { dono: true });
export const mostrarSelos = (ids) => pedir('/rest/v1/rpc/mostrar_selos', { p_ids: ids }, { dono: true });
export const mostrarOficial = (sim) => pedir('/rest/v1/rpc/mostrar_oficial', { p_sim: sim }, { dono: true });
export const trocarNick = (nick) => pedir('/rest/v1/rpc/trocar_nick', { p_nick: nick }, { dono: true });
export const usar = (id, cor) => pedir('/rest/v1/rpc/usar_personagem', { p_id: id, p_cor: cor }, { dono: true });
// quem chega pelo link do Gmail traz a sessão no endereço; devolve 'senha', 'entrou', 'vencido' ou ''
export function lerEndereco() {
  const q = new URLSearchParams(location.hash.slice(1)); if (!q.has('access_token') && !q.has('error')) return '';
  history.replaceState(null, '', location.pathname);
  if (q.has('error')) return 'vencido';
  guardar({ access_token: q.get('access_token'), refresh_token: q.get('refresh_token'), expires_in: Number(q.get('expires_in')) || 3600 });
  return q.get('type') === 'recovery' ? 'senha' : 'entrou';
}
export const meuPerfil = () => pedir('/rest/v1/rpc/meu_perfil', {}, { dono: true });
export const guardarFoto = (foto) => pedir('/rest/v1/rpc/guardar_foto', { p_foto: foto }, { dono: true });
// clãs
export const meuCla = () => rpc('meu_cla'), procurarClas = (b) => rpc('procurar_clas', { p_busca: b }), verCla = (id) => rpc('ver_cla', { p_id: id }), claDe = (nick) => rpc('cla_de', { p_nick: nick }), novoCla = (nome, sigla, logo) => rpc('criar_cla', { p_nome: nome, p_sigla: sigla, p_logo: logo }), pedirCla = (id, sim) => rpc('pedir_cla', { p_id: id, p_sim: sim }), entrarCla = (c) => rpc('entrar_cla', { p_convite: c });
export const decidirPedidoCla = (nick, sim) => rpc('decidir_pedido_cla', { p_nick: nick, p_sim: sim }), sairCla = () => rpc('sair_cla'), tirarDoCla = (nick) => rpc('tirar_do_cla', { p_nick: nick }), cargoCla = (nick, cargo) => rpc('cargo_cla', { p_nick: nick, p_cargo: cargo }), logoCla = (l) => rpc('logo_cla', { p_logo: l }), conviteCla = () => rpc('convite_cla'), encerrarCla = (n) => rpc('encerrar_cla', { p_nome: n });
export const avisarCla = (n) => rpc('avisar_cla', { p_frase: n }), denunciarCla = (id, motivo) => rpc('denunciar_cla', { p_id: id, p_motivo: motivo }), adminClas = (b) => rpc('admin_clas', { p_busca: b ?? '' }), adminCla = (id, acao, t) => rpc('admin_cla', { p_id: id, p_acao: acao, p_texto: t ?? '' });
