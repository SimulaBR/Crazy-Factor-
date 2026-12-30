// Telas de conta (em pé, com teclado) e tela inicial (sempre deitada). O jogo (jogo.js) só avisa e obedece.
import { rankDe, imagem, imagemTemporada, estrelas, contar, ELOS, CORES_ELO } from './rank.js?v=261229150840';
import { medalha, oficial, NIVEL } from './selos.js?v=261229150840';
import { Voz, abrir as abrirSom } from './voz.js?v=261229150840';
import { usarConta, entrarNaNave, entrarOnline, entrarIlha, treinarNaIlha, moedasDaIlha, moedasDaPartida, escolher, pintarTraje, traje, abrirVitrine, fecharVitrine, girarVitrine, pontoNaTela, fotoDePreso, somLigado, trocarSom, sairDoTreino, recadoNoJogo } from './jogo.js?v=261229150840';
import { CORES } from './trocaCor.js?v=261229150840';
import { bonito, cartaoPresente, mandarCartao, pixCopiaECola } from './presente.js?v=261229150840';
import * as Trilha from './trilha.js?v=261229150840';
import { comoJogar, antesDeJogar } from './ajuda.js?v=261229150840';
import { criarCla, RECADO_CLA, etiqueta } from './cla.js?v=261229150840';
import * as S from './servidor.js?v=261229150840';
import { lerCorrida } from './corridaConta.js?v=261230130000';
import { temSalas, pendente, Portaria, RedeSala } from './online.js?v=261229150840';
const $ = (id) => document.getElementById(id), painel = $('conta'), lobby = $('lobby');
const el = (t, c = '', x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const moeda = (n) => n.toLocaleString('pt-BR');
const RECADO = {
  visual_tem: 'Você já tem este visual.', visual_fora: 'Este visual saiu da loja.', visual_fechado: 'A Bandeira cósmica está fechada agora.',
  internet: 'Sem conexão. Confira a internet e tente de novo.', espere: 'Muitas tentativas. Espere alguns minutos e tente de novo.', emails: 'Muitos pedidos de e-mail agora. Tente de novo em uma hora.',
  errado: 'Gmail ou senha incorretos.', confirmar: 'Falta abrir o link que enviamos para o seu Gmail.', fraca: 'Senha fraca. Use pelo menos 8 caracteres, com letras e números.', mesma: 'Essa já é a sua senha. Escolha outra.',
  gmail: 'Esse Gmail não parece certo.', existe: 'Este Gmail já tem conta. Entre ou use "Esqueci a senha".', correio: 'O envio de e-mails do jogo ainda não foi configurado.', sessao: 'Sua entrada venceu. Entre de novo.',
  falta: 'O servidor do jogo ainda não está completo. Avise o administrador.', servidor: 'O servidor não respondeu direito. Tente de novo em instantes.', outro: 'Não deu certo. Tente de novo.',
  evento_nome: 'Dê um nome ao evento, com 3 a 40 letras.', evento_cheio: 'Já são 6 eventos abertos. Encerre um antes.',
  so_gmail: 'A conta precisa de um endereço @gmail.com.', gmail_usado: 'Este Gmail já está em outra conta.', sem_moedas: 'Moedas insuficientes.', fora_da_loja: 'Este personagem saiu da loja.', ja_tem: 'Você já tem este personagem.', nick_usado: 'Esse nick já está em uso. Tente outro.', nick_ruim: 'Use de 3 a 12 letras sem acento, números ou _. Alguns nomes são reservados.', nick_igual: 'Esse já é o seu nick.', chamado_curto: 'Conte um pouco mais, com pelo menos 10 letras.', chamado_muitos: 'Você já tem 3 pedidos abertos. Espere a resposta ou continue em um deles.', chamado_dia: 'Você já mandou muitos pedidos hoje. Tente amanhã.', chamado_fechado: 'Este pedido foi encerrado. Abra outro se precisar.', codigo_outro: 'Este código foi reservado para outra conta.', para_ninguem: 'Não achei esse nick. Confira como está no perfil da pessoa.', para_um: 'Código para um nick vale para uma pessoa e um código só.', para_tem: 'Essa pessoa já tem este personagem.', email_ja: 'Este e-mail já foi enviado.', email_limite: 'O limite de e-mails de hoje acabou.', email_chave: 'Falta a chave do Brevo no Supabase (BREVO_CHAVE).', email_remetente: 'O Brevo não tem um remetente confirmado, ou a chave está errada.', email_falhou: 'O Brevo não aceitou o envio. Tente de novo mais tarde.', banido: 'Este Gmail está suspenso ou banido do jogo. Fale com a equipe: crazyfactor.jogo2@gmail.com', den_eu: 'Você não pode denunciar a si mesmo.', den_ja: 'Você já denunciou essa pessoa por esse motivo hoje. A equipe vai conferir.', den_limite: 'Muitas denúncias hoje. Tente amanhã.', pun_equipe: 'Essa conta é da equipe. Só o administrador decide, e ninguém pune a si mesmo.', pun_motivo: 'Escreva o motivo, com pelo menos 5 letras.', pun_poder: 'Isso só o administrador pode fazer.', mod_adulto: 'Primeiro confirme em Idade e conversa que essa pessoa é adulta.', sal_cedo: 'Ainda não dá para receber.', apagar_admin: 'A conta do administrador não pode ser apagada pelo jogo.', apagar_nick: 'O nick não confere. Escreva igual, com maiúsculas e minúsculas.', resp_adulto: 'Só conta de menor de 18 convida um responsável.', resp_ja: 'Seu responsável já está ligado à conta. Para trocar, fale com a equipe pelo Suporte.', resp_email: 'Confira o e-mail. Exemplo: nome@email.com', resp_seu: 'Esse é o seu próprio e-mail. Escreva o do seu responsável.', resp_nao: 'Essa pessoa pediu para não receber convites.', resp_limite: 'Muitos convites por hoje. Tente amanhã.', idade_estranha: 'Essa data não combina com a que você deu antes. Fale com a equipe: crazyfactor.jogo2@gmail.com', doacao_fechada: 'As doações estão fechadas agora.', doacao_falta: 'Para ligar, preencha a chave, o nome e a cidade.', pedido_idade: 'Só adulto confirmado pela equipe pode comprar.', data_ruim: 'Confira a data de nascimento.', idade_ja: 'Sua idade já está anotada. Se errou, fale com a equipe pelo Suporte.', idade_menor: 'Esta conta não disse que é de adulto. Texto e voz continuam fechados.', pedido_ja: 'Você já tem um pedido esperando. Veja em Suporte.', pedido_mudou: 'Os cartões mudaram agora. Volte e abra esta tela de novo.', pedido_nome: 'Escreva o nome e o sobrenome de quem vai pagar, igual aparece no banco.', pedido_cheio: 'Muitos pedidos deste valor agora. Tente outro valor ou volte mais tarde.', pedido_andou: 'Este pedido já mudou de situação. Volte e abra de novo.', pedido_aberto: 'Termine o pedido antes de encerrar a conversa.', pix_id: 'Esse ID não parece certo. Copie do comprovante do banco: começa com E.', pix_repetido: 'Esse Pix já foi usado em outro pedido. Confira o comprovante.', pix_chave: 'Use uma chave Pix aleatória, daquelas com letras, números e traços.', devolver_usado: 'O código acabou de ser usado. Volte e abra o pedido de novo para conferir.', preco_ruim: 'Confira os preços. O mínimo é R$ 2,00.', venda_falta: 'Para ligar, preencha a chave, o nome, a cidade e pelo menos um preço.', codigo_ruim: 'Esse código não existe ou foi cancelado. Confira as letras.', codigo_espere: 'Muitos códigos errados. Espere meia hora e tente de novo.', codigo_usei: 'Você já usou este código.', codigo_venceu: 'Este código venceu.', codigo_acabou: 'Este código já foi usado.', codigo_tem: 'Você já tem este personagem. O código continua valendo: dê para um amigo!', codigo_curto: 'O código próprio precisa de 5 a 16 letras ou números, e vale para um código só.', codigo_existe: 'Já existe um código igual. Escolha outro.', so_admin: 'Só o administrador pode fazer isso.', ja_aberta: 'Este personagem já está à venda.', valor: 'Confira os valores e tente de novo.',
};
Object.assign(RECADO, RECADO_CLA);
const texto = (e) => { if (!e?.tipo) console.error(e); return RECADO[e?.tipo] ?? RECADO.outro; };
let eu = null, vista = '', confirmar = '', perfil = null;

// ---------- montagem das telas
function tela(nome, titulo, partes) {
  vista = nome; painel.className = `folha ${nome}`; painel.replaceChildren(...(titulo ? [el('h1', '', titulo)] : []), ...partes.filter(Boolean)); painel.hidden = false; $('escolha').hidden = lobby.hidden = true; fecharVitrine(); painel.scrollTop = 0;
}
const recado = (t, bom) => { const p = painel.querySelector('.recado'); p.textContent = t; p.hidden = !t; p.classList.toggle('bom', !!bom); };
const botao = (t, c, faz) => { const b = el('button', c, t); b.type = 'button'; b.addEventListener('click', faz); return b; };
const linha = (...b) => { const d = el('div', 'linha'); d.append(...b); return d; };
function campo(nome, rotulo, extra = {}) {
  const l = el('label', '', rotulo), i = el('input'); Object.assign(i, { name: nome, id: `c_${nome}`, autocapitalize: 'none', spellcheck: false, ...extra }); i.setAttribute('autocorrect', 'off');
  i.addEventListener('focus', () => { if (matchMedia('(pointer:coarse)').matches) painel.classList.add('digitando'); });
  i.addEventListener('blur', () => setTimeout(() => { if (!painel.contains(document.activeElement) || document.activeElement.tagName !== 'INPUT') painel.classList.remove('digitando'); }, 60));
  if (extra.type !== 'password') { l.append(i); return l; }
  const q = el('span', 'senha'), olho = botao('Mostrar', '', () => { const v = i.type === 'password'; i.type = v ? 'text' : 'password'; olho.textContent = v ? 'Ocultar' : 'Mostrar'; }); olho.addEventListener('pointerdown', (e) => e.preventDefault()); q.append(i, olho); l.append(q); return l;
}
function formulario(campos, acao, faz) { // um envio por vez, com o recado de erro no próprio painel
  const f = el('form'), r = el('p', 'recado'), b = el('button', 'forte', acao); r.hidden = true; r.setAttribute('role', 'alert'); b.type = 'submit'; f.noValidate = true; f.append(...campos, r, b);
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (b.disabled) return; const v = Object.fromEntries(new FormData(f)); recado(''); b.disabled = true; b.textContent = 'Aguarde…';
    try { const t = await faz(v); if (t) recado(t); } catch (x) { if (f.isConnected) recado(texto(x)); } finally { b.disabled = false; b.textContent = acao; }
  }); return f;
}
const SENHA = { type: 'password', maxLength: 72 }, NICK = { maxLength: 12, autocomplete: 'username' }, GMAIL = { type: 'email', inputMode: 'email', autocomplete: 'email', maxLength: 80 };
const senhaBoa = (s) => s.length >= 8 && /[a-z]/i.test(s) && /\d/.test(s), nickBom = (n) => /^[A-Za-z0-9_]{3,12}$/.test(n);
const REGRA_NICK = 'O nick precisa de 3 a 12 letras sem acento, números ou _.';

function telaEntrar(aviso = '', bom) {
  eu = null;
  tela('entrada', 'Crazy Factor', [formulario([campo('quem', 'Nick ou Gmail', { autocomplete: 'username', maxLength: 80 }), campo('senha', 'Senha', { ...SENHA, autocomplete: 'current-password' })], 'Entrar', async ({ quem, senha }) => {
    if (!quem.trim() || !senha) return 'Preencha o nick e a senha.';
    try { await S.entrar(quem, senha); } catch (e) { if (e.tipo === 'errado' && !quem.includes('@')) return 'Nick ou senha incorretos. Conta nova? Abra primeiro o link que enviamos para o seu Gmail.'; throw e; }
    await abrir();
  }), linha(botao('Criar conta', 'claro', telaCriar), botao('Esqueci a senha', 'claro', telaEsqueci))]);
  if (aviso) recado(aviso, bom);
}
function telaCriar() {
  tela('entrada', 'Criar conta', [formulario([campo('nick', 'Nick', NICK), campo('gmail', 'Gmail (para a senha e respostas da equipe)', GMAIL), campo('senha', 'Senha (8 ou mais, com letras e números)', { ...SENHA, autocomplete: 'new-password' })], 'Criar conta', async ({ nick, gmail, senha }) => {
    nick = nick.trim(); gmail = gmail.trim();
    if (!nickBom(nick)) return REGRA_NICK; if (!S.gmailCerto(gmail)) return 'Use um endereço @gmail.com.'; if (!senhaBoa(senha)) return RECADO.fraca;
    if (!await S.nickLivre(nick)) return 'Esse nick já está em uso. Tente outro.';
    if (await S.criar(nick, gmail, senha)) return abrir();
    telaAviso('Confira seu Gmail', `Enviamos um link para ${gmail}. Abra o link para ativar a conta. Se não aparecer, olhe também no spam. Se esse Gmail já tinha conta, use "Esqueci a senha".`);
  }), documentos(), linha(botao('Já tenho conta', 'claro', () => telaEntrar()))]);
  painel.querySelector('.documentos').prepend('Ao criar a conta, você concorda com: ');
}
function telaEsqueci() {
  tela('entrada', 'Recuperar senha', [formulario([campo('gmail', 'Gmail da sua conta', GMAIL)], 'Enviar link', async ({ gmail }) => {
    if (!S.gmailCerto(gmail.trim())) return 'Use um endereço @gmail.com.'; await S.recuperar(gmail);
    telaAviso('Confira seu Gmail', `Se existe uma conta com ${gmail.trim()}, o link para trocar a senha chega em instantes. Olhe também no spam.`);
  }), linha(botao('Voltar', 'claro', () => telaEntrar()))]);
}
function telaNova() {
  tela('entrada', 'Nova senha', [formulario([campo('senha', 'Nova senha (8 ou mais, com letras e números)', { ...SENHA, autocomplete: 'new-password' })], 'Trocar senha', async ({ senha }) => { if (!senhaBoa(senha)) return RECADO.fraca; await S.novaSenha(senha); await abrir(); })]);
}
function telaNick(usado) {
  tela('entrada', 'Escolha seu nick', [formulario([campo('nick', 'Nick', NICK)], 'Continuar', async ({ nick }) => { nick = nick.trim(); if (!nickBom(nick)) return REGRA_NICK; if (!await S.nickLivre(nick)) return 'Esse nick já está em uso. Tente outro.'; await abrir(nick); }), linha(botao('Sair', 'claro', sairDaConta))]);
  recado(usado ? 'O nick que você queria já está em uso. Escolha outro.' : REGRA_NICK);
}
function telaAviso(titulo, t, b = 'Voltar para entrar', faz = () => telaEntrar()) { tela('entrada', titulo, [el('p', 'explica', t), botao(b, 'forte', faz)]); }
async function sairDaConta() { sairDaFila(); cla.zerar(); claEm = 0; tela('entrada', '', [el('p', 'explica', 'Saindo…')]); await S.sair(); telaEntrar(); }

// ---------- idade: guarda só a faixa. Todo mundo começa com frases prontas; adulto confirmado pela equipe ganha texto e voz
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const situacaoConversa = () => { const i = eu.idade, l = [i.texto && 'texto livre', i.voz && 'voz'].filter(Boolean); return l.length ? `Conversa: frases prontas, ${l.join(' e ')}.` : i.faixa === 'adulto' ? 'Conversa: só frases prontas. Texto e voz abrem quando a equipe confirma que a conta é de um adulto.' : 'Conversa: só frases prontas, para a sua proteção.'; };
function telaIdade() {
  const lista = (nome, rotulo, itens) => { const l = el('label', '', rotulo), s = el('select'); s.name = nome; s.id = `c_${nome}`; const v = el('option', '', '–'); v.value = ''; s.append(v, ...itens.map(([k, t]) => { const o = el('option', '', t); o.value = k; return o; })); l.append(s); return l; }, n = (a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => a + Math.sign(b - a) * i).map((x) => [x, String(x)]), ano = new Date().getFullYear();
  const caixa = el('div', 'data'); caixa.append(lista('dia', 'Dia', n(1, 31)), lista('mes', 'Mês', MESES.map((m, i) => [i + 1, m])), lista('ano', 'Ano', n(ano, ano - 100)));
  tela('entrada', 'Quando você nasceu?', [formulario([caixa], 'Continuar', async ({ dia, mes, ano: a }) => {
    if (!dia || !mes || !a) return 'Escolha o dia, o mês e o ano.'; const d = new Date(Date.UTC(a, mes - 1, dia)); if (d.getUTCDate() !== Number(dia) || d > new Date()) return RECADO.data_ruim;
    const r = await S.dizerIdade(d.toISOString().slice(0, 10)); if (r.erro && r.erro !== 'idade_ja') return RECADO[r.erro] ?? RECADO.outro;
    telaAviso('Conversa protegida', r.faixa === 'adulto' ? 'Nas partidas, todos conversam por frases prontas. Texto livre e voz abrem só para adultos que a equipe confirmar.' : 'Nas partidas, você conversa por frases prontas. Assim ninguém manda recado estranho para você. Nunca conte seu nome completo, endereço, escola ou telefone.', 'Entendi', () => (r.faixa && r.faixa !== 'adulto' ? telaResponsavel(abrir) : abrir()));
  }), el('p', 'explica', 'Responda a data certa. O jogo guarda só a sua faixa de idade, não a data.'), linha(botao('Sair', 'claro', sairDaConta))]);
}
// ---------- responsável: o menor manda o convite; as regras vêm do painel dele
function telaResponsavel(depois = () => { painel.hidden = true; opcoes(); }, exige = false) { // exige: até 16 anos, só joga com o responsável ligado
  const r = eu?.regra, ligado = r?.estado === 'ligado', cancela = exige ? botao('Já autorizou? Conferir', 'claro', () => depois()) : botao('Agora não', 'claro', () => depois());
  if (ligado) return tela('entrada', 'Meu responsável', [el('p', 'explica', `${r.email} cuida desta conta. ${[r.minutos && `Você pode jogar ${r.minutos} minutos por dia e já usou ${r.usados}`, (r.das > 0 || r.ate < 24) && `o horário é das ${r.das} às ${r.ate} h`].filter(Boolean).join('. ') || 'Não há limite de tempo agora'}.`), ...(r.id ? [linha(botao('Mandar o link de novo', 'claro', async (e) => { const b = e.currentTarget; b.disabled = true; try { const x = await S.mandarEmail('responsavel', r.id); b.textContent = x.erro ? 'Tente mais tarde' : 'Enviado'; } catch { b.textContent = 'Não foi'; } }))] : []), botao('Voltar', 'forte', () => depois())]);
  tela('entrada', exige ? 'Falta o seu responsável' : 'Seu responsável', [el('p', 'explica', r?.estado === 'convidado' ? `Convite enviado para ${r.email}. Ainda sem resposta. Escreveu errado? Mande outro.` : r?.estado === 'recusado' ? 'Quem cuidava da sua conta saiu, ou recusou o convite. Convide seu pai, sua mãe ou quem cuida de você.' : 'Escreva o e-mail do seu pai, da sua mãe ou de quem cuida de você. Ele recebe um link para cuidar do seu tempo de jogo.'),
    formulario([campo('email', 'E-mail do responsável', { type: 'email', inputMode: 'email', autocomplete: 'off', maxLength: 120 })], 'Mandar convite', async ({ email }) => {
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) return RECADO.resp_email; const x = await S.convidarResponsavel(email.trim()); if (x.erro) return RECADO[x.erro] ?? RECADO.outro; if (eu) eu.regra = x.regra;
      let m; try { m = await S.mandarEmail('responsavel', x.id); } catch (e) { if (e.tipo === 'sessao') throw e; m = { erro: 'email_falhou' }; }
      if (m.erro) return m.erro === 'email_limite' ? RECADO.email_limite : 'O e-mail não saiu agora. Tente de novo mais tarde.'; telaAviso('Convite enviado', `Peça para o seu responsável abrir o e-mail em ${email.trim()}. Se não aparecer, ele deve olhar no spam.`, 'Continuar', () => depois());
    }), linha(cancela, ...(exige ? [botao('Sair', 'claro', sairDaConta)] : []))]);
}
const MOTIVO = { pausa: () => ['Conta pausada', 'Seu responsável pausou a sua conta. Fale com ele para voltar a jogar.'], hora: (r) => ['Fora do horário', `Seu responsável deixou jogar das ${r.das} às ${r.ate} h.`], tempo: (r) => ['O tempo de hoje acabou', `Você já jogou os ${r.minutos} minutos de hoje. Volte amanhã!`] };
function parado() { // true = não pode jogar agora, e mostra o porquê
  if (['suspensao', 'banimento'].includes(eu?.punicao?.tipo)) { sairDaFila(); telaPunido(); return true; }
  const r = eu?.regra; if (r?.pode !== false) return false; sairDaFila(); if (r.motivo === 'sem') { telaResponsavel(() => abrir(), true); return true; } const [t, x] = (MOTIVO[r.motivo] ?? MOTIVO.pausa)(r); telaAviso(t, x, 'Conferir de novo', () => abrir()); painel.append(linha(botao('Sair da conta', 'claro', sairDaConta))); return true;
}
let avisouTempo = false;
async function contarTempo() { // de minuto em minuto, só para conta com responsável ligado e com o jogo na tela
  if (eu?.regra?.estado !== 'ligado' || document.hidden) return; let r; try { r = await S.marcarUso(); } catch { return; } if (!eu) return; const antes = eu.regra; eu.regra = r ? { ...antes, ...r, resta: r.resta } : null; if (!r) return;
  if (r.pode && r.resta !== null && r.resta <= 300) { if (!avisouTempo) { avisouTempo = true; recadoNoJogo('Faltam 5 minutos do seu tempo de hoje'); } } else avisouTempo = false;
  if (!r.pode && !sala) { if (painel.hidden && lobby.hidden) sairDoTreino(); if (painel.hidden) parado(); } // no meio de uma partida online, espera ela acabar
}
setInterval(contarTempo, 60000);

// ---------- depois de entrar
async function abrir(nick) {
  tela('entrada', '', [el('p', 'explica', 'Entrando…')]);
  try {
    const d = await S.minhaConta(nick);
    if (d.erro === 'nick') return telaNick(d.valido); if (d.erro) { await S.sair(); return telaEntrar(RECADO[d.erro] ?? RECADO.outro); }
    eu = d; perfil = null; contarTempo(); if (d.cor in CORES) pintarTraje(d.cor);
    if (parado()) return; if (d.idade && !d.idade.faixa) return telaIdade(); // antes de tudo; banco antigo não tem essa pergunta
    S.meuPerfil().then((p) => { perfil = p; pintarAvatar(); }).catch(() => {}); lerRank();
    const cartao = pegarCodigo(); if (d.meus.length) escolher(meu()); if (cartao) return resgate(cartao); if (!d.meus.length) return personagens(); if (temSalas && (convite || pendente())) return classico(); inicio();
  } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); telaAviso('Não deu para entrar', texto(e), 'Tentar de novo', () => abrir(nick)); }
}
const meu = () => (eu.meus.includes(eu.personagem) ? eu.personagem : eu.meus[0]);
// personagens que estão no jogo; os que o banco ainda não conhece aparecem como "Em breve"
const NOVOS = { Tartaruga: 'Tartaruga', Quati: 'Quati', Texugo: 'Texugo', Raposa: 'Raposa', Tatu: 'Tatu', Macaco: 'Macaco', Jacare: 'Crocodilo', Lula: 'Polvo', Gremlin: 'Monstro Azul', Goblin: 'Gato Alienígena', Gosma: 'Gosma', Coruja: 'Coruja', Ciclope: 'B32', Ferrugem: 'B52', Anubis: 'Anúbis', Soldado: 'Caçador Galáctico', Ninja: 'Ninja', Gnomo: 'Gnomo', Mago: 'Mago', Gorila: 'Gorila', Samurai: 'Samurai' };
// edição limitada: nunca vão para a loja
const LIMITADO = { Goblin: 'evento', Gnomo: 'evento', Anubis: 'evento', Soldado: 'evento', Ninja: 'evento', Ciclope: 'mitico', Ferrugem: 'mitico', Gremlin: 'mitico', Lula: 'mitico', Mago: 'lendario', Gorila: 'lendario', Samurai: 'lendario' };
const SELO = { evento: 'Limitado', mitico: 'Mítico', lendario: 'Lendário' };
const SOBRE_LIMITADO = { lendario: 'Lendário! Faz um movimento só dele quando fica parado e outro no botão especial da partida.', Mago: 'Lendário! Brinca com magia quando fica parado. O botão Magia solta uma fumaça que se espalha pelo teto.', Gorila: 'Lendário! Bate no peito quando fica parado. O botão Corda faz ele se pendurar e dar um salto mortal.', Samurai: 'Lendário! Levanta a espada quando fica parado. O botão Espada faz o julgamento da espada.', evento: 'Edição limitada: só aparece em evento, por tempo contado.', mitico: 'Mítico, o mais raro do jogo. Ele guarda as pistas na boca!', Lula: 'Mítico, o mais raro do jogo. Os tentáculos dele se mexem sozinhos!' };
const aVenda = () => (eu.limitados ?? []).filter((x) => x.preco && Date.parse(x.fim) > Date.now()), vendaDe = (id) => aVenda().find((x) => x.id === id);
const prazo = (f) => { const h = (Date.parse(f) - Date.now()) / 36e5; return h > 48 ? `até ${diaDe(f)}` : h > 1 ? `só mais ${Math.floor(h)} horas` : 'última hora'; };
const deRank = (id) => eu.de_rank?.find((x) => x.id === id);
const nomeDe = (id) => (eu.loja.find((x) => x.id === id) ?? deRank(id))?.nome ?? NOVOS[id] ?? id;
const lerFoto = () => { const [a, c, l] = (perfil?.foto || `${meu()}:${eu.cor}:0`).split(':'); return { animal: a, cor: c, lado: Number(l) || 0 }; };
const RISCO = { // desenhos de linha dos botões
  presente: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C10.500 3 6 3 6.500 5.500 6.800 7 9.500 7 12 7zM12 7c1.500-4 6-4 5.500-1.500C17.200 7 14.500 7 12 7z',
  animais: 'M5 9.5a2 2.4 0 1 0 .01 0M9.5 5.5a2 2.4 0 1 0 .01 0M14.5 5.5a2 2.4 0 1 0 .01 0M19 9.5a2 2.4 0 1 0 .01 0M12 12c-3 0-5.5 3-5.5 5.2 0 3 3.300 2.300 5.500 2.300s5.500.7 5.500-2.300C17.500 15 15 12 12 12z',
  suporte: 'M4 14v-2a8 8 0 0 1 16 0v2M4 13.500h3v5H5.500A1.500 1.500 0 0 1 4 17zM20 13.500h-3v5h1.500A1.500 1.500 0 0 0 20 17zM18.500 18.500c0 2-2 2.500-5 2.500',
  loja: 'M5 9h14l-1 11H6zM9 9V7a3 3 0 0 1 6 0v2',
  cla: 'M12 3c2.500 1.500 5 2 8 2v6c0 5-3.500 8-8 10-4.500-2-8-5-8-10V5c3 0 5.500-.500 8-2zM12 8l1.200 2.500 2.800.4-2 1.900.5 2.700-2.500-1.300-2.500 1.300.5-2.700-2-1.900 2.800-.4z',
  trajes: 'M8 4 3.500 7l2 4L8 10v10h8V10l2.500 1 2-4L16 4c-1 2-7 2-8 0z', opcoes: 'M4 7h9M17 7h3M15 4.500v5M4 17h3M11 17h9M9 14.500v5', voltar: 'M14.500 5 8 12l6.500 7',
};
const icone = (n) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('viewBox', '0 0 24 24'); e.setAttribute('aria-hidden', 'true'); p.setAttribute('d', RISCO[n]); e.append(p); return e; };
const comIcone = (n, t, c, faz) => { const b = botao('', c, faz); b.append(icone(n), el('span', '', t)); return b; };

let carga = null, aoCarregar = null;
function mostrar(nome, lado, partes) { // monta uma tela do lobby
  vista = nome; painel.hidden = $('escolha').hidden = true; lobby.hidden = false; lobby.className = nome; abrirVitrine(lado);
  carga = el('p', 'carga'); carga.setAttribute('role', 'status'); lobby.replaceChildren(...partes.filter(Boolean), carga); aoCarregar = null; pintarCarga();
}
let ultimaCarga = '';
function pintarCarga() { if (carga) { carga.textContent = ultimaCarga; carga.hidden = !ultimaCarga; } aoCarregar?.(ultimaCarga); }
const dinheiro = () => { const m = el('span', 'moedas', moeda(eu.moedas)); m.setAttribute('aria-label', `${moeda(eu.moedas)} moedas`); return m; };
const topo = (titulo, volta, regras) => { const t = el('header'); if (volta) t.append(comIcone('voltar', 'Voltar', 'volta', volta)); t.append(el('h1', '', titulo)); if (regras) t.append(botao('Como jogar', 'ajudar', () => comoJogar(regras(), lobby))); t.append(dinheiro()); return t; };
const primeira = (k, faz) => antesDeJogar(k, lobby, faz); // mostra as regras só antes da primeira vez
function pintarAvatar() { const b = lobby.querySelector('.avatar i'); if (!b || !eu?.meus.length) return; const f = lerFoto(); fotoDePreso(f.animal, f.cor, f.lado, eu.nick).then((u) => { b.style.backgroundImage = `url(${u})`; }).catch(() => {}); }

// número no botão do Suporte (resposta nova) e no das Opções (pedidos esperando o administrador)
function pintarAvisos(onde = lobby) { for (const [q, n] of [['.suporte', eu?.avisos?.suporte], ['.opc:not(.suporte)', (eu?.avisos?.fila ?? 0) + (eu?.avisos?.denuncias ?? 0) + (eu?.avisos?.recursos ?? 0)]]) { const b = onde.querySelector(`header>${q}`) ?? onde.querySelector(q); if (!b) continue; b.querySelector('.bola')?.remove(); if (n) { const x = el('i', 'bola', n > 9 ? '9+' : String(n)); x.setAttribute('aria-label', `${n} ${n === 1 ? 'novo' : 'novos'}`); b.append(x); } } }
let avisosEm = Date.now(), vezes = 0; // evento e loja se revezam na faixa a cada visita
function pintarFaixa() {
  if (vista !== 'inicio' || virada) return; lobby.querySelector('.virada')?.remove();
  const evento = abertos().find((q) => !q.ganhou), aberta = aVenda().filter((x) => !eu.meus.includes(x.id)), poe = (titulo, resto, faz, c = '') => { const f = botao('', `virada ${c}`.trim(), () => faz(f)); f.append(el('b', '', titulo), el('span', '', resto)); lobby.append(f); };
  if (eu.ganhou?.length) poe('Missão completa!', `Você ganhou ${eu.ganhou.join(' e ')}. Toque para ver.`, () => { eu.ganhou = []; personagens(); });
  else if (eu.avisos?.recado) poe('Recado da equipe', 'Toque para ler.', () => telaRecado(eu.avisos.recado));
  else if (eu.avisos?.presente) poe('Chegou um presente para você!', 'Toque para abrir.', () => resgate(eu.avisos.presente));
  else { // evento, ilha e loja se revezam a cada visita
    const l = [evento && (() => poe(evento.nome, `${contaDe(evento)}. Prêmio: ${premioEvento(evento)}`, () => verEventos(), 'evento')), ...Object.keys(LUGAR).map((k) => temSalas && lugarAberto(k) && (() => poe(LUGAR[k].aberto, `Até ${ultimoDia(dadosDo(k).ate)}. Toque para ver.`, () => telaIlha(k), 'evento'))),
      aberta.length && (() => poe(aberta.length > 1 ? `${aberta.length} personagens limitados na loja` : `${aberta[0].nome} na loja`, aberta.length > 1 ? aberta.slice(0, 3).map((x) => x.nome).join(', ') + (aberta.length > 3 ? '…' : '') : `${moeda(aberta[0].preco)} moedas, ${prazo(aberta[0].fim)}`, personagens, 'evento'))].filter(Boolean); if (l.length) l[vezes % l.length]();
  }
}
async function lerAvisos() { if (Date.now() - avisosEm < 45000) return; avisosEm = Date.now(); try { const c = await S.minhaConta(); if (c.erro || !eu) return; eu = { ...eu, avisos: c.avisos, moedas: c.moedas, limitados: c.limitados, desafios: c.desafios, ilha: c.ilha, ganhou: eu.ganhou?.length ? eu.ganhou : c.ganhou }; if (vista === 'inicio') { pintarAvisos(); pintarFaixa(); lobby.querySelector('.moedas')?.replaceWith(dinheiro()); } } catch { /* tenta na próxima */ } }
let vistoEm = Date.now();
async function versaoNova() { // o site mudou enquanto o jogo estava aberto? recarrega, só quando a pessoa está parada na tela inicial
  if (!window.VERSAO || Date.now() - vistoEm < 60000) return; vistoEm = Date.now();
  try { const r = await fetch('versao.js', { cache: 'no-store' }), v = r.ok ? (await r.text()).trim() : ''; if (/^\d+$/.test(v) && v > window.VERSAO && !location.search.includes(v) && vista === 'inicio') location.replace(`${location.pathname}?${v}`); } catch { /* sem internet: fica como está */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && vista === 'inicio') { versaoNova(); lerAvisos(); } });
setInterval(() => { if (!document.hidden && vista === 'inicio' && !lobby.hidden) lerAvisos(); }, 60000);
function inicio() {
  if (parado()) return; vezes++;
  versaoNova();
  if (traje().animal !== meu()) escolher(meu()); if (traje().cor !== eu.cor && eu.cor in CORES) pintarTraje(eu.cor);
  const a = botao('', 'avatar', verPerfil), n = el('span'); n.append(el('b', '', eu.nick), el('small', '', 'Ver perfil')); a.append(el('i'), n);
  const t = el('header'); t.append(a, dinheiro(), comIcone('suporte', 'Suporte', 'opc suporte', suporte), comIcone('opcoes', 'Opções', 'opc', opcoes)); pintarAvisos(t); lerAvisos();
  if (virada) { const f = el('button', 'virada'), k = rankDe(virada.t); f.type = 'button'; f.append(el('b', '', 'A temporada acabou!'), el('span', '', `Você terminou em ${k.nome} e ganhou ${moeda(virada.premio)} moedas${virada.personagem ? ` e o personagem ${virada.personagem}` : ''}.`)); f.addEventListener('click', () => { virada = null; f.remove(); }); setTimeout(() => { if (vista === 'inicio') lobby.append(f); }); }
  const barra = el('nav'); barra.append(comIcone('animais', 'Personagens', '', personagens), comIcone('trajes', 'Trajes', '', trajes), comIcone('loja', 'Loja', '', loja), comIcone('cla', 'Clã', 'cla', () => cla.abrir()), comIcone('presente', 'Resgatar', 'dar', () => resgate()));
  const jogar = botao('Jogar', 'jogar', partidas);
  mostrar('inicio', .46, [t, barra, jogar]); pintarAvatar(); pintarFaixa(); numeroCla(); if (Date.now() - claEm > 60000) { claEm = Date.now(); cla.ler(); }
}
let claEm = 0; const numeroCla = () => { const b = lobby.querySelector('nav .cla'); if (!b) return; b.querySelector('.bola')?.remove(); const n = cla.numero(); if (n) { const x = el('i', 'bola', n > 9 ? '9+' : String(n)); x.setAttribute('aria-label', `${n} ${n === 1 ? 'pedido' : 'pedidos'}`); b.append(x); } };
// os eventos de equipe: os números de cada um chegam junto com a conta
const LUGAR = {
  ilha: { nome: 'Caça ao tesouro', aberto: 'Caça ao tesouro aberta!', abre: 'Abrir a caça ao tesouro', sql: 'ilha.sql', cartoes: 'Cartões da bússola', vale: 'Pessoas para valer fragmento', ler: () => S.adminIlha(), abrir: (d, n) => S.abrirIlha(d, n), fechado: 'A caça ao tesouro está fechada agora.' },
  ruinas: { nome: 'Ruínas do planeta', aberto: 'Ruínas do planeta abertas!', abre: 'Abrir as ruínas do planeta', sql: 'ruinas.sql', cartoes: 'Cartões da relíquia', vale: 'Pessoas para valer cartão', ler: () => S.adminRuinas(), abrir: (d, n) => S.abrirRuinas(d, n), fechado: 'As ruínas do planeta estão fechadas agora.' },
  bandeira: { nome: 'Pega a bandeira', aberto: 'Pega a bandeira aberto!', abre: 'Abrir o pega a bandeira', sql: 'bandeira.sql', cartoes: 'Moedas dadas na semana', vale: 'Pessoas para valer moedas inteiras', ler: () => S.adminBandeira(), abrir: (d, n) => S.abrirBandeira(d, n), fechado: 'O pega a bandeira está fechado agora.' },
  infiltracao: { nome: 'Infiltração 5v5', aberto: 'Infiltração 5v5 aberta!', abre: 'Abrir a Infiltração 5v5', sql: 'infiltracao.sql', cartoes: 'Moedas dadas na semana', vale: 'Pessoas para valer moedas inteiras', turma: 5, ler: () => S.adminInfiltracao(), abrir: (d, n) => S.abrirInfiltracao(d, n), fechado: 'A Infiltração 5v5 está fechada agora.' },
  cosmica: { nome: 'Bandeira cósmica', aberto: 'Bandeira cósmica aberta!', abre: 'Abrir a Bandeira cósmica', sql: 'cosmica.sql', cartoes: 'Moedas dadas na semana', vale: 'Pessoas para valer moedas inteiras', ler: () => S.adminCosmica(), abrir: (d, n) => S.abrirCosmica(d, n), fechado: 'A Bandeira cósmica está fechada agora.' } };
const dadosDo = (k) => (k === 'ilha' ? eu?.ilha : eu?.ilha?.[k]), lugarAberto = (k) => Date.parse(dadosDo(k)?.ate ?? '') > Date.now();
// a corrida é uma página à parte: abre só quando a pessoa escolhe, e volta para cá ao sair
let corridaAberta = false, corridaEm = 0;
async function olharCorrida() { if (Date.now() - corridaEm < 60000) return; corridaEm = Date.now(); try { const v = (await lerCorrida()).aberta === true; if (v !== corridaAberta) { corridaAberta = v; if (vista === 'partidas') partidas(); } } catch { /* sem o corrida.sql ainda: só o administrador vê */ } }
const irCorrer = () => { if (!parado()) location.href = 'corrida.html'; };
const modos = () => [...Object.keys(LUGAR).filter((k) => temSalas && lugarAberto(k)).map((k) => [LUGAR[k].nome, `Evento até ${ultimoDia(dadosDo(k).ate)}. Sozinho ou em até ${LUGAR[k].turma ?? 4}`, () => telaIlha(k), 'evento']), ...(eu?.cargo === 'administrador' && !lugarAberto('infiltracao') ? [['Infiltração 5v5', 'Só você vê, para testar com bonecos', () => telaIlha('infiltracao'), 'evento']] : []), ...(eu?.cargo === 'administrador' && !lugarAberto('cosmica') ? [['Bandeira cósmica', 'Só você vê, para testar', () => telaIlha('cosmica'), 'evento']] : []), ...(temSalas ? [['Clássico', 'Com gente de verdade. Dá para chamar amigos', primeira('classico', () => classico({ modo: 'classico' }))]] : []), ...(temSalas && rank ? [['Rank', 'Vale estrelas. Sozinho ou em dupla', primeira('rank', () => classico({ modo: 'rank' }))]] : []), ...(corridaAberta || eu?.cargo === 'administrador' ? [['Corrida', corridaAberta ? 'Grand Prix com até 15 pilotos, online ou sozinho' : 'Só você vê, para testar', irCorrer, 'evento']] : []), ['Treino', 'Você e os bonecos, sem valer nada', primeira('classico', () => { lobby.hidden = true; fecharVitrine(); entrarNaNave(); })]];
// a arte de cada modo: enquanto a splash não chega, aparece um personagem. ARTES guarda quais já chegaram (modelos/m_<nome>.webp)
const ARTES = new Set(['tesouro', 'ruinas', 'bandeira', 'infiltracao', 'cosmica', 'classico', 'rank', 'treino', 'corrida']), FUNDO = { 'Corrida': ['corrida', 'c_Raposa', '#b3261e'], 'Caça ao tesouro': ['tesouro', 'c_Guaxinim', '#c9822e'], 'Ruínas do planeta': ['ruinas', 'c_Ornitorrinco', '#b5563a'], 'Pega a bandeira': ['bandeira', 'c_Tatu', '#2f63c9'], 'Infiltração 5v5': ['infiltracao', 'g_Tripulante', '#1f6d8c'], 'Bandeira cósmica': ['cosmica', 'g_Lobo', '#6a45c9'], 'Clássico': ['classico', 'c_Castor', '#0b7d82'], 'Rank': ['rank', 'c_Pinguim', '#a9761c'], 'Treino': ['treino', 'c_Lemure', '#2d8a58'] };
function partidas() {
  olharCorrida();
  const l = el('div', 'modos'); for (const [nome, t, faz, cl] of modos()) { const b = botao('', `modo ${cl ?? ''}`.trim(), () => { if (!ultimaCarga) faz(); }); const fu = FUNDO[nome]; if (fu) { const tem = ARTES.has(fu[0]), f = figura(`modelos/${tem ? `m_${fu[0]}` : fu[1]}.webp`, ''); f.className = tem ? 'arte' : 'arte quem'; b.style.setProperty('--fundo', fu[2]); b.append(f); } if (nome === 'Rank' && imagemTemporada(rank.temporada)) b.append(figura(imagemTemporada(rank.temporada), `Temporada ${rank.temporada}`)); b.append(el('b', '', nome), el('span', '', t)); l.append(b); }
  mostrar('partidas', .24, [topo('Partidas', inicio, () => 'classico'), l, el('p', 'nota', temSalas ? (rank ? `Temporada ${rank.temporada}: até ${diaDe(rank.fim)}` : 'O Rank chega em breve.') : 'Clássico e Rank entram aqui quando o servidor das partidas ficar pronto.')]);
}
// ---------- caça ao tesouro: o que é, os fragmentos da bússola e a entrada
const treinoIlha = (k) => { lobby.hidden = true; treinarNaIlha(eu.nick, { evento: k, sair: () => telaIlha(k), proxima: () => treinoIlha(k) }); };
function telaIlha(k) {
  if (k === 'ruinas') return telaRuinas(); if (k === 'bandeira') return telaBandeira(); if (k === 'infiltracao') return telaInfiltracao(); if (k === 'cosmica') return telaCosmica();
  const d = el('section', 'lateral ilhinha'), q = eu.ilha ?? { frag: 0, meta: 5, premio: 5000, gente: 4 }, b = el('div', 'bussola'), pode = temSalas && lugarAberto('ilha'); const rosa = el('i'); rosa.style.setProperty('--tem', `${Math.min(1, q.frag / q.meta) * 100}%`); b.append(rosa); b.append(el('span', '', `${Math.min(q.frag, q.meta)} de ${q.meta} fragmentos da bússola`));
  d.append(el('p', '', 'Ache os baús escondidos na ilha, defenda com o taco e saia com a pedra do retorno. Só vale o que sair da ilha!'), b, el('p', 'miudo', `${q.meta} fragmentos viram um cartão de ${moeda(q.premio)} moedas, no máximo um por semana.${q.proximo ? ` O próximo sai a partir de ${diaDe(q.proximo)}.` : ''} Fragmento só com ${q.gente} pessoas ou mais, sem contar bonecos; com menos, vale metade das moedas.`));
  if (pode) d.append(botao('Procurar partida', 'forte', primeira('ilha', () => { modo = 'ilha'; classico({ modo: 'ilha' }); }))); d.append(botao('Treinar com bonecos', 'claro', primeira('ilha', () => { if (!ultimaCarga) treinoIlha('ilha'); }))); mostrar('loja', .24, [topo('Caça ao tesouro', partidas, () => 'ilha'), d]);
}
function telaRuinas() {
  const d = el('section', 'lateral ilhinha'), q = dadosDo('ruinas') ?? { gente: 4, premio: 5000 }; d.append(el('p', '', 'Escolha onde descer, procure coisas de valor e leve até uma nave de saída. Portas trancadas e baús só abrem com bomba!'), el('p', 'miudo', `As moedas da equipe são divididas por igual entre quem sair. A relíquia é rara: vale um cartão de ${moeda(q.premio)} moedas, também dividido, no máximo um por semana.${q.proximo ? ` O seu próximo pode sair a partir de ${diaDe(q.proximo)}.` : ''} O cartão só sai com ${q.gente} pessoas ou mais, sem contar bonecos; com menos, vale metade das moedas.`));
  if (temSalas && lugarAberto('ruinas')) d.append(botao('Procurar partida', 'forte', primeira('ruinas', () => { modo = 'ruinas'; classico({ modo: 'ruinas' }); }))); d.append(botao('Treinar com bonecos', 'claro', primeira('ruinas', () => { if (!ultimaCarga) treinoIlha('ruinas'); }))); mostrar('loja', .24, [topo('Ruínas do planeta', partidas, () => 'ruinas'), d]);
}
function telaBandeira() {
  const d = el('section', 'lateral ilhinha'), q = dadosDo('bandeira') ?? { gente: 4, dia: 300 }; d.append(el('p', '', 'Vermelho contra azul! Escolha fogo, gelo, raio ou vento, pegue a bandeira do outro time e traga para a sua base. Ganha quem fizer 3 pontos.'), el('p', 'miudo', `Você e seus amigos ficam no mesmo time. Os dois times ganham moedas, e quem vence ganha mais: até ${moeda(q.dia)} por dia. Com menos de ${q.gente} pessoas, sem contar bonecos, vale metade.`));
  if (temSalas && lugarAberto('bandeira')) d.append(botao('Procurar partida', 'forte', primeira('bandeira', () => { modo = 'bandeira'; classico({ modo: 'bandeira' }); }))); d.append(botao('Treinar com bonecos', 'claro', primeira('bandeira', () => { if (!ultimaCarga) treinoIlha('bandeira'); }))); mostrar('loja', .24, [topo('Pega a bandeira', partidas, () => 'bandeira'), d]);
}
function telaInfiltracao() {
  const d = el('section', 'lateral ilhinha'), q = dadosDo('infiltracao') ?? { gente: 6, dia: 300 }; d.append(el('p', '', 'Dois times de 5, cada um na sua ala. Faça as tarefas e ache o espião do outro time, que está escondido com o seu uniforme.'), el('p', 'miudo', `Você e até 4 amigos ficam no mesmo time. Quem vence ganha 40 moedas e quem perde ganha 15, até ${moeda(q.dia)} por dia. Com menos de ${q.gente} pessoas, sem contar bonecos, vale metade.`));
  if (temSalas && lugarAberto('infiltracao')) d.append(botao('Procurar partida', 'forte', primeira('infiltracao', () => { modo = 'infiltracao'; classico({ modo: 'infiltracao' }); }))); d.append(botao('Treinar com bonecos', 'claro', primeira('infiltracao', () => { if (!ultimaCarga) treinoIlha('infiltracao'); }))); mostrar('loja', .24, [topo('Infiltração 5v5', partidas, () => 'infiltracao'), d]);
}
function telaCosmica() {
  const d = el('section', 'lateral ilhinha'), q = dadosDo('cosmica') ?? { gente: 4, dia: 300 }, k = 'cosmica'; d.append(el('p', '', 'Pegue a bandeira do outro time com rifle a laser e machado. Cuidado com o tanque de água! Ganha quem fizer 3 pontos.'), el('p', 'miudo', `Você e até 3 amigos ficam no mesmo time. Quem vence ganha 40 moedas e quem perde ganha 15, até ${moeda(q.dia)} por dia. Com menos de ${q.gente} pessoas, sem contar bonecos, vale metade.`));
  if (temSalas && lugarAberto(k)) d.append(botao('Procurar partida', 'forte', primeira(k, () => { modo = k; classico({ modo: k }); }))); d.append(linha(botao('Treinar', 'claro', primeira(k, () => { if (!ultimaCarga) treinoIlha(k); })), ...(vendeVisual() ? [botao('Visuais', 'claro', () => verVisuais(telaCosmica))] : []))); mostrar('loja', .24, [topo('Bandeira cósmica', partidas, () => k), d]);
}
// ---------- visuais da Bandeira cósmica: ficam à parte dos animais, porque só existem naquele modo
const vendeVisual = () => !!dadosDo('cosmica')?.loja && (lugarAberto('cosmica') || eu?.cargo === 'administrador' || dadosDo('cosmica').meus.length > 0), GUARDA_VISUAL = 'nave-visual'; // artes em modelos/: f_<nome> é a splash inteira e e_<nome> o recorte da miniatura
const visualEmUso = () => { let k = ''; try { k = localStorage.getItem(GUARDA_VISUAL) ?? ''; } catch { /* sem armazenamento */ } return dadosDo('cosmica')?.meus.includes(k) ? k : 'Tripulante'; };
let comprandoVisual = false;
function verVisuais(volta = loja) {
  const d = el('section', 'lateral largo visuais'), fundo = figura(''), titulo = el('h2'), g = el('div', 'grade'), r = el('p', 'recado'), ok = botao('', 'forte', agir), q = () => dadosDo('cosmica'), l = [{ id: 'Tripulante', nome: 'Tripulante' }, ...q().loja, ...q().meus.filter((m) => !q().loja.some((x) => x.id === m)).map((id) => ({ id, nome: id }))]; let qual = visualEmUso(), certeza = ''; r.setAttribute('role', 'status');
  const meu_ = (id) => id === 'Tripulante' || q().meus.includes(id), diz = (t, erro) => { r.textContent = t; r.classList.toggle('bom', !erro); }, AVISO = 'Só funciona na Bandeira cósmica. Muda só o visual: armas e vida são iguais para todos.';
  for (const p of l) { const b = botao('', '', () => { qual = p.id; certeza = ''; diz(AVISO); pinta(); }), c = el('span', 'carinha capa-toda'), f = figura(`modelos/e_${p.id}.webp`); c.append(f); b.dataset.id = p.id; b.append(c, el('b', '', p.nome), el('small')); g.append(b); }
  function pinta() {
    const uso = visualEmUso(), p = l.find((x) => x.id === qual); if (fundo.dataset.id !== p.id) { fundo.dataset.id = p.id; fundo.src = `modelos/f_${p.id}.webp`; fundo.style.objectPosition = `50% ${{ Ametista: 30, Cristal: 50, Cerbero: 42, Felina: 55, Lobo: 35, Tripulante: 20, Aurora: 12, Stella: 12 }[p.id] ?? 12}%`; fundo.classList.remove('entra'); void fundo.offsetWidth; fundo.classList.add('entra'); } titulo.textContent = p.nome; for (const b of g.children) { const x = l.find((y) => y.id === b.dataset.id), m = meu_(x.id); b.setAttribute('aria-pressed', String(x.id === qual)); b.lastChild.textContent = x.id === uso ? 'Em uso' : m ? (x.id === 'Tripulante' ? 'Grátis' : 'Seu') : moeda(x.preco); b.lastChild.className = m ? '' : 'preco'; }
    [...g.children].find((b) => b.dataset.id === qual)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); ok.disabled = comprandoVisual || qual === uso; ok.textContent = comprandoVisual ? 'Comprando…' : qual === uso ? 'Em uso' : meu_(qual) ? `Usar ${p.nome}` : certeza === qual ? `Confirmar: gastar ${moeda(p.preco)}` : `Comprar por ${moeda(p.preco)}`;
  }
  const usar_ = (id) => { try { localStorage.setItem(GUARDA_VISUAL, id); } catch { /* sem armazenamento */ } };
  async function agir() {
    if (comprandoVisual) return; const id = qual, p = l.find((x) => x.id === id); if (meu_(id)) { usar_(id); diz(`${p.nome} em uso na Bandeira cósmica.`); return pinta(); }
    if (eu.moedas < p.preco) return diz(`Faltam ${moeda(p.preco - eu.moedas)} moedas para ${p.nome}.`, true); if (certeza !== id) { certeza = id; diz(AVISO); return pinta(); }
    comprandoVisual = true; pinta(); try { const c = await S.comprarVisual(id); if (c.erro) diz(RECADO[c.erro] ?? RECADO.outro, true); else { eu = c; usar_(id); comprandoVisual = false; if (d.isConnected) { verVisuais(volta); lobby.querySelector('.visuais .recado').textContent = `${p.nome} é seu! Já está em uso na Bandeira cósmica.`; } return; } } catch (e) { if (e.tipo === 'sessao') { comprandoVisual = false; return telaEntrar(RECADO.sessao); } diz(e.tipo === 'falta' ? 'Rode o arquivo cosmica.sql no Supabase.' : texto(e), true); } comprandoVisual = false; certeza = ''; pinta();
  }
  d.append(fundo, titulo, r, linha(g, ok)); mostrar('visuais', .24, [topo('Visuais da Bandeira cósmica', volta), d]); diz(AVISO); pinta();
}
async function painelIlha(k, dados) { // só o administrador: abre e fecha o evento
  const d = el('section', 'lateral'), r = el('p', 'recado'), diz = (t) => { r.textContent = t; r.hidden = !t; }; diz(''); d.append(r); const L = LUGAR[k]; mostrar('loja', .24, [topo(L.nome, administracao), d]);
  try {
    const a = dados ?? await L.ler(); if (a.erro) return diz(RECADO[a.erro] ?? RECADO.outro); const v = { dias: 7, gente: a.gente }, l = el('div', 'ajustes'), aberta = !!a.ate, dl = el('dl'), item = (x, y) => { const z = el('div'); z.append(el('dt', '', x), el('dd', '', y)); dl.append(z); };
    item('Situação', aberta ? `Aberta até o fim do dia ${ultimoDia(a.ate)}` : 'Fechada'); item('Partidas jogadas', moeda(a.partidas)); item('Pessoas na semana', moeda(a.semana)); item(L.cartoes, moeda(a.cartoes)); if (a.visuais !== undefined) item('Visuais vendidos', moeda(a.visuais)); const passo = passos(l, () => pinta()), linhas = [passo('Aberta por', () => `${v.dias === 1 ? '1 dia' : `${v.dias} dias`}, até ${diaBr(v.dias - 1)}`, (q) => { v.dias = roda([1, 2, 3, 5, 7, 10, 15, 20, 30, 60, 90], v.dias, q); }), passo(L.vale, () => (v.gente < 2 ? 'Tanto faz' : `${v.gente} ou mais`), (q) => { v.gente = roda([1, 2, 3, 4, 6, 8, 10, 12].filter((n) => n <= (L.turma ? 10 : 12)), v.gente, q); })], pinta = () => { for (const f of linhas) f(); };
    const vai = async (dias) => { const n = await tentar(diz, () => L.abrir(dias, v.gente)); if (n) { S.minhaConta().then((c) => { if (!c.erro && eu) eu = c; }).catch(() => {}); painelIlha(k, n); } }, abre = botao(aberta ? 'Mudar o prazo' : L.abre, 'forte', () => {}); duasVezes(abre, 'Confirmar', () => vai(v.dias)); d.replaceChildren(dl, l, r, abre); if (aberta) { const f = botao('Fechar agora', 'claro', () => {}); duasVezes(f, 'Confirmar: fechar', () => vai(0)); d.append(f); } d.append(botao('Treinar com bonecos', 'claro', () => { if (!ultimaCarga) treinoIlha(k); })); pinta();
  } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); diz(e.tipo === 'falta' ? `Rode o arquivo ${L.sql} no Supabase.` : texto(e)); }
}
// ---------- Clássico: grupo de amigos, fila e entrada na partida
let convite = (/^#convite=([A-Za-z0-9]{6})$/.exec(location.hash) ?? [])[1] ?? ''; if (convite) history.replaceState(null, '', location.pathname);
const GUARDA_CODIGO = 'nave-presente';
function codigoDoLink() { const c = (/^#presente=([A-Za-z0-9-]{5,24})$/.exec(location.hash) ?? [])[1]; if (!c) return false; history.replaceState(null, '', location.pathname); try { localStorage.setItem(GUARDA_CODIGO, c); } catch { codigoSolto = c; } return true; }
let codigoSolto = ''; codigoDoLink();
function pegarCodigo() { let c = codigoSolto; codigoSolto = ''; try { c ||= localStorage.getItem(GUARDA_CODIGO) ?? ''; localStorage.removeItem(GUARDA_CODIGO); } catch { /* sem armazenamento */ } return c; }
addEventListener('hashchange', () => { if (codigoDoLink() && eu && !lobby.hidden && ['inicio', 'loja', 'personagens', 'trajes', 'ranking', 'perfil'].includes(vista)) resgate(pegarCodigo()); });
let portaria = null, sala = null, fila = null, modo = 'classico', rank = null;
const TITULO = { classico: 'Clássico', rank: 'Rank', ilha: LUGAR.ilha.nome, ruinas: LUGAR.ruinas.nome, bandeira: LUGAR.bandeira.nome, infiltracao: LUGAR.infiltracao.nome, cosmica: LUGAR.cosmica.nome }, diaDe = (d) => new Date(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
let virada = null; // recado da temporada que acabou
async function lerRank() { try { const r = await S.meuRank(); rank = r; if (r.virou) { virada = r.virou; const c = await S.minhaConta(); if (!c.erro && eu) eu = c; } if (vista === 'classico') pintarFila(); else if (vista === 'partidas') partidas(); else if (vista === 'perfil' && lobby.querySelector('.meuperfil')) verPerfil(true); else if (vista === 'inicio' && r.virou) inicio(); } catch { /* banco ainda sem o Rank */ } }
let tamanho = Number(localStorage.getItem('nave-tamanho')) || 0; if (![8, 10, 14].includes(tamanho)) tamanho = 0;
const procurarJa = () => portaria.mandar({ t: 'buscar', n: tamanho, m: modo });
const AVISO_FILA = { quarteto: 'Neste evento, a equipe é de no máximo 4 pessoas.', quinteto: 'No 5v5, o grupo é de no máximo 5 pessoas.', versao: 'Alguém do grupo está com o jogo antigo. Fechem e abram o jogo de novo.', dupla: 'No Rank, o grupo é de no máximo 2 pessoas.', grupao: 'Seu grupo não cabe nesse tamanho. Escolha um maior.', codigo: 'Esse código não existe ou já venceu.', cheio: 'Esse grupo já está cheio.', buscando: 'Esse grupo já está procurando partida. Peça para cancelarem e tente de novo.', lider: 'Só o líder do grupo procura a partida.', outro: 'Sua conta abriu o jogo em outro aparelho.', servidor: 'O servidor não respondeu. Tente de novo.', conta: 'Escolha um personagem antes de jogar.', sessao: RECADO.sessao, internet: RECADO.internet };
const FIM_SALA = { outro: 'Você entrou na partida por outro aparelho.', vencida: 'Essa partida já acabou.', acabou: 'Essa partida já acabou.', internet: 'A conexão caiu e a partida seguiu sem você.' };
function sairDaFila() { portaria?.fechar(); portaria = null; fila = null; }
function classico({ recado: r = '', buscar = false, modo: m = modo } = {}) {
  if (parado()) return;
  modo = m === 'rank' && !rank ? 'classico' : m;
  const antes = fila?.grupo ?? { c: '', l: [] }, codigo = convite; convite = '';
  fila = { passo: 'ligando', grupo: antes, n: 0, ate: 0, recado: r, volta: null, digita: false };
  mostrar('classico', .24, [topo(TITULO[modo], () => { const m = modo; sairDaFila(); if (LUGAR[m]) { modo = 'classico'; telaIlha(m); } else partidas(); }, () => modo), el('section', 'lateral')]); pintarFila(); if (modo === 'rank') lerRank();
  if (portaria?.pronta) { fila.passo = 'livre'; portaria.mandar({ t: 'livre' }); if (codigo) portaria.mandar({ t: 'entrar', c: codigo }); else if (buscar && (!antes.c || antes.lider)) procurarJa(); return pintarFila(); }
  portaria?.fechar(); fila.buscar = buscar; portaria = new Portaria(S.vale, ouvirPortaria); portaria.ligar(codigo || antes.c);
}
function ouvirPortaria(d) {
  if (!fila) return;
  if (d.t === 'erro' && d.e === 'pausa') { sairDaFila(); return abrir(); }
  if (d.t === 'erro' && d.e === 'sessao') { sairDaFila(); return telaEntrar(RECADO.sessao); }
  if (d.t === 'pronto' && fila.passo === 'ligando') { fila.passo = 'livre'; if (fila.buscar && !fila.volta && (!fila.grupo.c || fila.grupo.lider)) procurarJa(); fila.buscar = false; }
  else if (d.t === 'grupo') fila.grupo = d; else if (d.t === 'fila') { fila.passo = 'fila'; fila.min = d.min; fila.menor = d.menor; if (d.m && d.m !== modo) { modo = d.m; const h = lobby.querySelector('h1'); if (h && vista === 'classico') h.textContent = TITULO[modo]; } fila.n = d.n; fila.tam = d.tam; fila.so = d.so; fila.desde = Date.now() - d.ha * 1000; fila.ate = Date.now() + d.falta * 1000; fila.recado = ''; }
  else if (d.t === 'parou') { if (fila.passo === 'fila') fila.passo = 'livre'; } else if (d.t === 'caiu') { if (fila.passo !== 'sala') { fila.passo = 'ligando'; if (d.n > 2) fila.recado = 'Sem resposta do servidor. Tentando de novo…'; } }
  else if (d.t === 'erro') { fila.recado = (d.e === 'ilha' ? LUGAR[modo]?.fechado : AVISO_FILA[d.e]) ?? RECADO.outro; if (['outro', 'conta'].includes(d.e)) fila.passo = 'parado'; }
  else if (d.t === 'volta') fila.volta = d; else if (d.t === 'sala') return entrarNaSala(d);
  pintarFila();
}
function entrarNaSala(d, sairLogo = false) {
  fila.passo = 'sala'; fila.volta = null; fila.recado = ''; fila.n = 0; fila.de = d.n ?? 0; pintarFila();
  let correu = false; sala = new RedeSala(d.sala, d.b, (m) => {
    if (correu) return;
    if (m.t === 'dentro' && !sairLogo && sala.quem?.modo === 'corrida') { const r = sala; correu = true; sala = null; r.terminou(); r.sair(); setTimeout(() => { location.href = 'corrida.html?volta'; }, 400); return; } // a corrida tem página própria
    if (m.t === 'dentro' && sairLogo) { sala.abandonar(); sala = null; classico(); }
    else if (m.t === 'espera' && fila) { fila.n = m.n; fila.de = m.de; pintarFila(); } else if (m.t === 'gravada' && 'ilha' in m) { const q = m.ilha; moedasDaIlha(!m.ok || !q ? 'Não deu para guardar o prêmio agora.' : `Você ganhou ${moeda(q.moedas)} moedas${q.frag ? ` e ${q.frag} ${q.frag === 1 ? 'fragmento' : 'fragmentos'} da bússola` : ''}${q.cartao ? ` e um cartão de ${moeda(q.cartao)} moedas! Ele está no seu recado de presente` : ''}.${q.limite ? ' Você chegou ao limite de hoje.' : ''}${q.pouca ? (q.arena ? ' Com pouca gente, vale metade.' : q.rel === undefined ? ' Com pouca gente, vale metade e não dá fragmento.' : ' Com pouca gente, vale metade e não dá cartão.') : ''}`); }
    else if (m.t === 'gravada') { perfil = null; const q = contar(m.rank); if (q) { const n = Number.isFinite(m.moedas) && m.moedas ? `. +${moeda(m.moedas)} moedas` : ''; lerRank(); return moedasDaPartida(q + n + selos(m)); } if (Number.isFinite(m.moedas)) moedasDaPartida((m.moedas ? `+${moeda(m.moedas)} moedas${m.limite ? '. Você chegou ao limite de hoje' : ''}` : 'Você já chegou ao limite de moedas de hoje') + selos(m)); }
    else if (m.t === 'comecou') { const r = sala; modo = TITULO[r.quem.modo] ? r.quem.modo : 'classico'; if (LUGAR[modo]) { const k = modo; return entrarIlha({ evento: k, rede: r, eu: r.quem, sair: (f) => { f === 'fim' ? r.terminou() : r.abandonar(); r.sair(); depois(); classico({ modo: k }); }, proxima: () => { r.terminou(); r.sair(); depois(); classico({ modo: k, buscar: true }); }, caiu: (x) => { depois(); classico({ modo: k, recado: FIM_SALA[x] ?? '' }); } }); } entrarOnline({ rede: r, nome: TITULO[modo], eu: r.quem, sair: () => { r.abandonar(); depois(); }, proxima: () => { r.terminou(); depois(); classico({ buscar: true }); }, caiu: (x) => { depois(); classico({ recado: FIM_SALA[x] ?? '' }); } }); }
    else if (m.t === 'fim') { sala = null; classico({ recado: FIM_SALA[m.motivo] ?? '' }); }
  });
  const depois = () => { sala = null; if (traje().animal !== meu()) escolher(meu()); if (eu.cor in CORES) pintarTraje(eu.cor); S.minhaConta().then((c) => { if (!c.erro && eu) eu = c; }).catch(() => {}); S.meuPerfil().then((p) => { perfil = p; }).catch(() => {}); };
}
async function convidar() {
  const c = fila?.grupo.c; if (!c) return; const url = `${location.origin}${location.pathname}#convite=${c}`, text = `Entra no meu grupo no Crazy Factor! Código: ${c}`;
  try { if (navigator.share) return await navigator.share({ title: 'Crazy Factor', text, url }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); fila.recado = 'Convite copiado. Cole na conversa com seu amigo.'; } catch { fila.recado = `Passe este código para seus amigos: ${c}`; } pintarFila();
}
const selos = (m) => (m.selos?.length ? `. Selo novo: ${m.selos.map((q) => `${q.nome} de ${NIVEL[q.nivel]}`).join(', ')}, +${moeda(m.selos.reduce((n, q) => n + q.premio, 0))} moedas!` : '');
let relogioFila = 0;
function pintarFila() {
  const d = lobby.querySelector('.classico .lateral'); if (vista !== 'classico' || !d || !fila) return; const { passo, grupo: g } = fila, em = !!g.c, r = el('p', 'recado', fila.recado); r.hidden = !fila.recado; r.setAttribute('role', 'status'); clearTimeout(relogioFila);
  const turma = el('div', 'turma'); for (const q of g.l) { const x = botao('', q.eu ? 'eu' : '', () => { if (!q.eu) verOutro(q.nick); }); x.append( q.nick + (q.lider ? ' (líder)' : '') + (q.fora ? ' (na partida)' : '')); const i = el('i'); i.style.background = `#${(CORES[q.cor] ?? 0xffffff).toString(16).padStart(6, '0')}`; x.prepend(i); turma.append(x); }
  let l = [];
  if (passo === 'ligando') l = [el('p', 'grande', 'Conectando…'), r];
  else if (passo === 'parado') l = [r, botao('Tentar de novo', 'forte', () => { sairDaFila(); classico(); })];
  else if (passo === 'sala') l = [el('p', 'grande', 'Partida encontrada!'), el('p', 'meio', fila.de ? `Esperando todos entrarem: ${fila.n} de ${fila.de}` : 'Entrando…')];
  else if (fila.volta) { const v = fila.volta; l = [el('p', 'grande', 'Sua partida ainda está rolando'), el('p', 'meio', 'Se sair agora, ela conta como abandono, a não ser que você já tenha morrido.'), botao('Voltar à partida', 'forte', () => entrarNaSala(v)), botao('Abandonar', 'claro', () => entrarNaSala(v, true))]; }
  else if (passo === 'fila') { const s = Math.max(0, Math.ceil((fila.ate - Date.now()) / 1000)); l = [el('p', 'grande', 'Procurando partida…'), el('p', 'meio', modo === 'rank' ? `${fila.n} de ${fila.tam} jogadores. ${s ? `Em ${s} s, começa se tiver ${fila.min} ou mais.` : `Começa assim que tiver ${fila.min}.`}` : LUGAR[modo] ? `${fila.n} de até 16 pessoas. Começa em até ${s} s, e os bonecos completam as equipes se faltar gente.` : `${fila.n} de ${fila.tam} jogadores. Começa em até ${s} s, e os bonecos completam o que faltar.`), fila.menor && (!em || g.lider) ? botao(`Aceitar sala de ${fila.menor}`, 'forte', () => portaria.mandar({ t: 'menor', n: fila.menor })) : '', em ? turma : '', r, fila.so && Date.now() - fila.desde > 10000 && (!em || g.lider) ? botao('Começar agora com bonecos', 'forte', () => portaria.mandar({ t: 'ja' })) : '', botao('Cancelar', 'claro', () => portaria.mandar({ t: 'parar' }))]; relogioFila = setTimeout(pintarFila, 1000); }
  else if (fila.digita) { const f = el('form', 'codigo'), i = el('input'), b = el('button', 'forte', 'Entrar no grupo'); Object.assign(i, { maxLength: 6, autocapitalize: 'characters', autocomplete: 'off', spellcheck: false, placeholder: 'Código' }); i.setAttribute('aria-label', 'Código do grupo'); f.append(i, b); f.addEventListener('submit', (e) => { e.preventDefault(); i.blur(); fila.digita = false; fila.recado = ''; portaria.mandar({ t: 'entrar', c: i.value }); pintarFila(); }); l = [f, botao('Voltar', 'claro', () => { fila.digita = false; pintarFila(); })]; }
  else {
    const procurar = botao(em && !g.lider ? 'O líder começa a busca' : 'Procurar partida', 'forte', procurarJa); procurar.disabled = em && !g.lider;
    const junto = g.l.filter((q) => !q.fora).length; if (tamanho && junto > tamanho) tamanho = 0;
    const tams = el('div', 'fichas tamanhos'); tams.setAttribute('role', 'group'); tams.setAttribute('aria-label', 'Jogadores na sala'); for (const [n, t] of [[0, 'Tanto faz'], [8, '8'], [10, '10'], [14, '14']]) { const b = botao(t, '', () => { tamanho = n; try { localStorage.setItem('nave-tamanho', String(n)); } catch { /* vale só agora */ } pintarFila(); }); b.disabled = !!n && junto > n; b.setAttribute('aria-pressed', String(tamanho === n)); if (n) b.setAttribute('aria-label', `${n} jogadores`); tams.append(b); }
    if (LUGAR[modo] && junto > (LUGAR[modo].turma ?? 4)) { procurar.disabled = true; r.textContent = LUGAR[modo].turma === 5 ? AVISO_FILA.quinteto : AVISO_FILA.quarteto; r.hidden = false; }
    const escolha = em && !g.lider || LUGAR[modo] ? '' : el('div', 'escolhe'); if (escolha) escolha.append(...(modo === 'rank' ? [] : [el('p', '', 'Jogadores na sala')]), tams);
    if (modo === 'rank' && junto > 2) { procurar.disabled = true; r.textContent = AVISO_FILA.dupla; r.hidden = false; }
    const placa = modo === 'rank' && rank ? distintivo(rank) : '', extra = modo === 'rank' ? linha(botao('Melhores', 'claro', verMelhores), botao('Prêmios', 'claro', verPremios)) : ''; if (extra) extra.classList.add('fina');
    l = em ? [el('p', 'sigla', g.c), turma, r, placa, escolha, procurar, linha(botao('Convidar', 'claro', convidar), botao('Sair do grupo', 'claro', () => { fila.recado = ''; portaria.mandar({ t: 'sair' }); }))]
      : [r, placa, escolha, procurar, linha(botao(modo === 'rank' ? 'Jogar em dupla' : 'Jogar com amigos', 'claro', () => { fila.recado = ''; portaria.mandar({ t: 'criar' }); }), botao('Tenho um código', 'claro', () => { fila.digita = true; fila.recado = ''; pintarFila(); lobby.querySelector('.codigo input')?.focus(); })), extra];
  }
  d.replaceChildren(...l.filter(Boolean));
}
let comprando = false;
const PARADO = matchMedia('(prefers-reduced-motion:reduce)');
const COROA = '<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M2 5l5 4 5-8 5 8 5-4-2 12H4z" fill="#ffd34d" stroke="#fff3c4" stroke-width="1.2" stroke-linejoin="round"/><circle cx="12" cy="12" r="2" fill="#12a3a8"/></svg>';
const GEMA = '<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M6 1h12l5 6-11 12L1 7z" fill="#e0123f" stroke="#ffd56a" stroke-width="1.6" stroke-linejoin="round"/><path d="M6 1l2 6 4-6 4 6 2-6 5 6h-7l-4 12L8 7H1z" fill="#ff6b88" opacity=".75"/><path d="M8 7h8l-4 12z" fill="#a80730"/></svg>';
const ESTRELA = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.700 5.900 6.300.700-4.700 4.300 1.300 6.300L10 15l-5.600 3.200 1.300-6.300L1 7.600l6.300-.7z" fill="#e9d8ff"/></svg>';
// foto do personagem com o selo dele. Nos raros a foto é uma animação, para todo mundo: baixa e toca só enquanto está à vista, porque cada uma pesa cerca de 1 MB
const aVista = new IntersectionObserver((l) => { for (const { target: i, isIntersecting: v } of l) { if (!i.isConnected) { aVista.unobserve(i); continue; } const s = v ? i.dataset.vivo : i.dataset.fixa; if (!i.dataset.falhou && !i.src.endsWith(s)) i.src = s; } }, { threshold: .25 });
function retrato(id) {
  const q = el('span', 'carinha'), i = el('img'), vivo = LIMITADO[id] && !PARADO.matches && !navigator.connection?.saveData, fixa = `modelos/a_${id}.webp`, k = deRank(id);
  Object.assign(i, { alt: '', width: 96, height: 96, loading: 'lazy', decoding: 'async' }); q.classList.add('capa-toda');
  i.addEventListener('error', () => { if (i.src.endsWith(fixa)) return i.remove(); i.dataset.falhou = '1'; i.src = fixa; }); i.src = fixa; q.append(i); if (vivo) { i.dataset.vivo = `modelos/v_${id}.webp`; i.dataset.fixa = fixa; requestAnimationFrame(() => aVista.observe(i)); }
  if (k && imagemTemporada(k.temporada)) { const t = figura(imagemTemporada(k.temporada), `Prêmio da temporada ${k.temporada}`); t.className = 'temporada'; q.append(t); }
  if (LIMITADO[id]) { const c = el('span', `selo ${LIMITADO[id]}`); c.innerHTML = { mitico: GEMA, lendario: COROA }[LIMITADO[id]] ?? ESTRELA; c.append(SELO[LIMITADO[id]]); q.append(c); }
  return q;
}
function personagens() {
  const novo = !eu.meus.length, g = el('div', 'grade'), r = el('p', 'recado'), ok = botao('', 'forte', agir), lado = el('section', 'lateral'); r.setAttribute('role', 'alert'); confirmar = '';
  const diz = (t, dica) => { r.textContent = t; r.hidden = !t; r.classList.toggle('bom', !!dica); }, atual = () => traje().animal, daLoja = () => eu.loja.find((x) => x.id === atual()) ?? (novo ? undefined : vendaDe(atual()));
  const pinta = () => {
    for (const b of g.children) b.setAttribute('aria-pressed', String(b.dataset.id === atual())); const p = daLoja(), tem = eu.meus.includes(atual());
    ok.disabled = comprando || !!ultimaCarga; ok.textContent = comprando ? 'Comprando…' : tem ? (atual() === meu() ? 'Em uso' : `Usar ${nomeDe(atual())}`) : !p ? (deRank(atual()) ? `Prêmio do Rank, temporada ${deRank(atual()).temporada}` : LIMITADO[atual()] ? (LIMITADO[atual()] === 'lendario' ? 'Lendário: em breve' : 'Skin de evento limitado') : NOVOS[atual()] ? 'Em breve' : 'Fora da loja') : confirmar === p.id ? `Confirmar: gastar ${moeda(p.preco)}` : `Comprar por ${moeda(p.preco)}`;
  };
  const sobre = (id) => { // o que dizer do personagem tocado
    if (novo || eu.meus.includes(id)) return ''; const k = deRank(id), v = vendaDe(id); if (k) return `Ganha quem terminar a temporada ${k.temporada} com mais de 50 estrelas na Lenda da Nave.`;
    if (v) return `À venda ${prazo(v.fim)}.${v.missao ? ` Ou de graça: ${v.missao.toLowerCase()}, ${v.feito} de ${v.meta}.` : ''}`; return SOBRE_LIMITADO[id] ?? SOBRE_LIMITADO[LIMITADO[id]] ?? '';
  };
  for (const p of [...(novo ? [] : aVenda().filter((x) => !eu.meus.includes(x.id))), ...eu.loja, ...eu.meus.filter((m) => !eu.loja.some((x) => x.id === m)).map((id) => ({ id, nome: nomeDe(id) })), ...(novo ? [] : Object.keys(NOVOS).filter((k) => !eu.loja.some((x) => x.id === k) && !eu.meus.includes(k) && !vendaDe(k)).map((id) => ({ id, nome: nomeDe(id) })))]) {
    const tem = eu.meus.includes(p.id), b = botao('', tem ? 'tem' : '', () => { confirmar = ''; diz(sobre(p.id), true); escolher(p.id); pinta(); }); b.dataset.id = p.id; b.append(retrato(p.id), el('b', '', p.nome), el('small', '', tem ? 'Seu' : p.preco == null ? (deRank(p.id) ? `Rank S${deRank(p.id).temporada}` : LIMITADO[p.id] ? 'Fora da loja' : 'Em breve') : moeda(p.preco))); if (!tem && p.preco != null) b.lastChild.className = 'preco'; if (LIMITADO[p.id]) b.classList.add(LIMITADO[p.id]); if (!tem && vendaDe(p.id)) b.classList.add('aberta'); g.append(b);
  }
  async function agir() {
    if (comprando || ultimaCarga) return; const id = atual(), p = daLoja();
    if (eu.meus.includes(id)) { eu.personagem = id; S.usar(id, eu.cor).catch(() => {}); return inicio(); }
    if (!p) return; if (eu.moedas < p.preco) return diz(`Faltam ${moeda(p.preco - eu.moedas)} moedas para ${p.nome}.`); if (confirmar !== id) { confirmar = id; return pinta(); }
    comprando = true; pinta();
    try { const d = await S.comprar(id); if (d.erro) diz(d.erro === 'fora_da_loja' && LIMITADO[id] ? 'O prazo deste personagem acabou.' : RECADO[d.erro] ?? RECADO.outro); else { eu = d; comprando = false; return inicio(); } }
    catch (e) { if (e.tipo === 'sessao') { comprando = false; return telaEntrar(RECADO.sessao); } diz(texto(e)); }
    comprando = false; confirmar = ''; pinta();
  }
  lado.append(g, r, ok); if (novo) lado.append(linha(ok, botao('Tenho um código', 'claro', () => resgate()))); mostrar('personagens', .24, [topo(novo ? 'Escolha seu primeiro personagem' : 'Personagens', novo ? null : inicio), lado]); aoCarregar = pinta; diz(novo ? 'Suas moedas dão para um. Toque em cada animal para ver de perto.' : '', true); pinta();
}
function trajes() {
  const g = el('div', 'cores'), lado = el('section', 'lateral'), ok = botao('Usar esta cor', 'forte', () => { eu.cor = traje().cor; S.usar(meu(), eu.cor).catch(() => {}); inicio(); }), pinta = () => { for (const b of g.children) b.setAttribute('aria-pressed', String(b.dataset.id === traje().cor)); };
  for (const [id, hex] of Object.entries(CORES)) { const b = botao('', '', () => { pintarTraje(id); pinta(); }); b.dataset.id = id; b.style.background = `#${hex.toString(16).padStart(6, '0')}`; b.setAttribute('aria-label', `Traje ${id}`); g.append(b); }
  lado.append(g, ok); mostrar('trajes', .24, [topo('Trajes', inicio), lado]); pinta();
}
let lendoPerfil = 0;
// ---------- Rank: distintivo, melhores e prêmios
const figura = (src, alt = '') => { const i = el('img'); i.src = src; i.alt = alt; i.draggable = false; return i; };
function distintivo(k) {
  const r = rankDe(k.t, k.md), d = el('div', 'distintivo'), n = el('span'), e = el('b', '', r.nome), s = el('small', 'estrelas', estrelas(r)), p = el('em', '', r.md ? `MD${r.md} para ${r.para}: ${k.md_v} V, ${k.md_d} D` : `Proteção: ${k.protecao} de 5`);
  d.style.setProperty('--elo', CORES_ELO[r.elo]); s.setAttribute('aria-label', `${r.estrelas} estrelas`); n.append(e, s); d.append(figura(imagem(k.t)), n, p); if (imagemTemporada(k.temporada)) d.append(figura(imagemTemporada(k.temporada), `Temporada ${k.temporada}`)); return d;
}
const voltaRank = () => classico({ modo: 'rank' });
async function verMelhores() {
  const d = el('section', 'lateral'), l = el('div', 'melhores'), r = el('p', 'miudo', 'Carregando…'); d.append(r, l); mostrar('ranking', .24, [topo('Melhores', voltaRank), d]);
  try { const t = await S.melhores(); r.textContent = t.length ? `Temporada ${rank.temporada}, até ${diaDe(rank.fim)}` : 'Ninguém jogou o Rank nesta temporada ainda. Seja o primeiro!'; for (const q of t) { const k = rankDe(q.t, q.md), x = botao('', q.eu ? 'eu' : '', () => (q.eu ? verPerfil() : verOutro(q.nick))); const i = figura(imagem(q.t, 'p')); x.append(el('b', '', `${q.n}º`), i, el('span', '', q.nick), el('em', '', k.nome), el('small', '', `★ ${k.estrelas}`)); l.append(x); } } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = texto(e); }
}
function verPremios() {
  const v = eu.valores ?? {}, d = el('section', 'lateral'), t = el('table', 'premios'), h = el('tr'); for (const x of ['Rank', 'Ao chegar', 'No fim']) h.append(el('th', '', x)); t.append(h);
  ELOS.forEach((n, i) => { const x = el('tr', rankDe(rank.t, rank.md).elo === i ? 'eu' : ''), c = el('td'); c.append(figura(`modelos/rank${i}p.webp`), n); x.append(c, el('td', '', i ? moeda(v[`chegou_${i}`] ?? 0) : '–'), el('td', '', moeda(v[`fim_${i}`] ?? 0))); t.append(x); });
  d.append(t, el('p', 'miudo', 'Chegada: uma vez por temporada. E dizem que há algo acima de Lenda…')); mostrar('ranking', .24, [topo('Prêmios', voltaRank), d]);
}
// ---------- loja: trocar de nick e como se ganha moeda. Os preços vêm do banco
function loja() {
  const v = eu.valores ?? {}, preco = v.trocar_nick, d = el('section', 'lateral'), dl = el('dl'), item = (a, b) => { const x = el('div'); x.append(el('dt', '', a), el('dd', '', b)); dl.append(x); };
  const itens = el('div', 'grade itens'), n = botao('', '', novoNick), p = botao('', '', personagens); n.append(el('b', '', 'Trocar de nick'), el('small', 'preco', preco === undefined ? '' : moeda(preco))); p.append(el('b', '', 'Personagens'), el('small', '', aVenda().length ? 'Tem limitado à venda!' : `${eu.meus.length} de ${Math.max(eu.loja.length, eu.meus.length)}`)); { const c = botao('', '', resgate); c.append(el('b', '', 'Resgatar código'), el('small', '', 'Já tenho um cartão')); const k = botao('', '', () => pedirCartao()); k.append(el('b', '', 'Pedir cartão'), el('small', '', 'Para você ou um amigo')); itens.append(p, c, k, n); } n.disabled = preco === undefined; if (vendeVisual()) { const b = botao('', 'vis', () => verVisuais()), q = dadosDo('cosmica'), f = el('span'); f.append(el('b', '', 'Bandeira cósmica'), el('small', '', `Visuais: ${q.meus.length} de ${q.loja.length}`)); for (const k of ['Lobo', 'Farao', 'Cristal']) b.append(figura(`modelos/g_${k}.webp`)); b.prepend(f); itens.prepend(b); }
  if (v.jogou !== undefined) { item('Jogar até o fim', `+${v.jogou}`); item('Ganhar a partida', `+${v.ganhou}`); item('Voto certo ou eliminação', v.voto === v.elim ? `+${v.voto} cada` : `+${v.voto} e +${v.elim}`); item('Fazer todas as tarefas', `+${v.tarefas}`); }
  d.append(itens, el('h2', '', 'Moedas no Clássico'), dl, el('p', 'miudo', v.jogou === undefined ? 'Em breve.' : `Só com bonecos, vale ${v.so_bonecos}%. Limite de ${moeda(v.limite_dia)} por dia.`)); mostrar('loja', .24, [topo('Loja', inicio), d]);
}
// ---------- suporte
const ASSUNTOS = { codigo: 'Código de presente', reembolso: 'Reembolso', moedas: 'Moedas ou personagem', conta: 'Minha conta', erro: 'Erro no jogo', outro: 'Outro', cartao: 'Cartão presente' }, SITUACAO = { aberto: 'Esperando resposta', respondido: 'Respondido', fechado: 'Encerrado' };
const diaHora = (q) => new Date(q).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const caixaTexto = (dica, linhas = 3) => { const t = el('textarea'); Object.assign(t, { maxLength: 800, rows: linhas, placeholder: dica }); t.setAttribute('aria-label', dica); return t; };
const conversa = (falas, nome) => { const l = el('div', 'conversa'); for (const f of falas) { const x = el('div', f.equipe ? 'equipe' : ''); x.append(el('small', '', `${f.equipe ? 'Equipe Crazy Factor' : nome}, ${diaHora(f.quando)}`), el('p', '', f.texto)); l.append(x); } return l; };
async function suporte(dados) {
  const d = el('section', 'lateral largo'), r = el('p', 'miudo', 'Carregando…'), l = el('div', 'historico chamados'), novo = botao('Pedir ajuda', 'forte', novoChamado); r.setAttribute('role', 'status'); d.append(linha(novo, botao('Denunciar jogador', 'claro', telaDenuncia)), r, l); mostrar('ranking', .24, [topo('Suporte', () => casa()), d]);
  try {
    const a = Array.isArray(dados) ? dados : await S.meusChamados(); r.textContent = a.length ? 'Toque no pedido para ver a resposta.' : 'Teve um problema? Conte para a equipe. A resposta chega aqui mesmo.'; eu.avisos = { ...eu.avisos, suporte: a.filter((q) => q.novo).length };
    for (const q of a) { const b = botao('', q.novo ? 'novo' : q.estado === 'fechado' ? 'gasto' : '', () => meuChamado(q)); b.append(el('b', '', nomeChamado(q)), el('span', '', q.falas.at(-1)?.texto ?? ''), el('em', '', q.novo ? 'Resposta nova!' : q.pedido ? estadoPedido(q.pedido) : SITUACAO[q.estado])); l.append(b); }
  } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = e.tipo === 'falta' ? 'O suporte abre em breve.' : texto(e); if (e.tipo === 'falta') novo.disabled = true; }
}
function novoChamado() {
  const d = el('section', 'lateral largo escrever'), f = el('form', 'pedido'), g = el('div', 'fichas'), t = caixaTexto('O que aconteceu? Conte quando foi e o que você estava fazendo.'), c = el('input'), r = el('p', 'recado'), b = el('button', 'forte', 'Enviar'); let tipo = ''; const diz = (x) => { r.textContent = x; r.hidden = !x; }; diz(''); r.setAttribute('role', 'alert'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Assunto');
  Object.assign(c, { maxLength: 24, autocapitalize: 'characters', autocomplete: 'off', spellcheck: false, placeholder: 'Código do cartão' }); c.setAttribute('aria-label', 'Código do cartão'); c.hidden = true;
  for (const [k, n] of Object.entries(ASSUNTOS)) { if (['cartao', 'reembolso'].includes(k)) continue; const x = botao(n, '', () => { tipo = k; for (const y of g.children) y.setAttribute('aria-pressed', String(y === x)); c.hidden = !['codigo', 'reembolso'].includes(k); diz(''); }); x.setAttribute('aria-pressed', 'false'); g.append(x); }
  f.append(g, c, t, r, b); f.noValidate = true; f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (b.disabled) return; document.activeElement?.blur(); if (!tipo) return diz('Escolha o assunto.'); if (t.value.trim().length < 10) return diz(RECADO.chamado_curto); if (!c.hidden && !c.value.trim()) return diz('Digite o código do cartão.'); b.disabled = true; b.textContent = 'Enviando…';
    try { const q = await S.abrirChamado(tipo, t.value.trim(), c.hidden ? '' : c.value, { versao: window.VERSAO ?? '', aparelho: navigator.userAgent, tela: `${innerWidth}x${innerHeight}` }); if (!q.erro) return suporte(q.lista); diz(RECADO[q.erro] ?? RECADO.outro); } catch (x) { if (x.tipo === 'sessao') return telaEntrar(RECADO.sessao); diz(texto(x)); } b.disabled = false; b.textContent = 'Enviar';
  }); d.append(f, el('p', 'miudo', 'Vai junto: seu nick, o modelo do aparelho e a versão do jogo. Nunca escreva sua senha.')); mostrar('ranking', .24, [topo('Pedir ajuda', () => suporte()), d]);
}
function responder(d, aberto, mandar, rotulo = 'Enviar', extra = []) { // caixa de resposta, igual para o jogador e para a equipe
  const t = caixaTexto('Escreva aqui', 2), r = el('p', 'recado'), b = botao(rotulo, 'forte', () => vai(false)); r.hidden = true; r.setAttribute('role', 'alert'); const todos = [b];
  const vai = async (fechar) => { if (b.disabled) return; if (!fechar && !t.value.trim()) return; t.blur(); for (const x of todos) x.disabled = true; try { const q = await mandar(t.value.trim(), fechar); if (!q?.erro) return; r.textContent = RECADO[q.erro] ?? RECADO.outro; } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = texto(e); } r.hidden = false; for (const x of todos) x.disabled = false; };
  if (!aberto) return; for (const [n, f] of extra) { const x = botao(n, 'claro', () => f(vai)); todos.push(x); } d.append(t, r, linha(...todos.slice(1), b));
}
function meuChamado(q) {
  const d = el('section', 'lateral largo'); if (q.novo) { q.novo = false; S.lerChamado(q.id).catch(() => {}); } d.append(q.pedido ? meuPedido(q) : el('p', 'miudo', SITUACAO[q.estado]), conversa(q.falas, eu.nick));
  responder(d, q.estado !== 'fechado', async (t) => { const n = await S.falarChamado(q.id, t); if (!n.erro) meuChamado(n.lista.find((x) => x.id === q.id)); return n; }); mostrar('ranking', .24, [topo(nomeChamado(q), () => suporte()), d]);
}
let chamadosVistos = [];
async function painelSuporte(dados, cartoes = false) { // cartoes: só os pedidos de cartão; senão, só o resto
  const d = el('section', 'lateral largo'), r = el('p', 'miudo', 'Carregando…'), l = el('div', 'historico chamados'); r.setAttribute('role', 'status'); d.append(r, l); mostrar('ranking', .24, [topo(cartoes ? 'Pedidos de cartão' : 'Suporte dos jogadores', administracao), d]);
  try {
    const a = dados?.lista ? dados : await S.adminChamados(); if (a.erro) { r.textContent = RECADO[a.erro] ?? RECADO.outro; return; } const abertos = a.lista.filter((q) => q.estado === 'aberto'), lista = a.lista.filter((q) => (q.tipo === 'cartao') === cartoes), n = lista.filter((q) => q.estado === 'aberto').length; chamadosVistos = a.lista; eu.avisos = { ...eu.avisos, fila: abertos.length, pedidos: abertos.filter((q) => q.tipo === 'cartao').length };
    r.textContent = n ? `${n} esperando resposta. O mais antigo vem primeiro.` : lista.length ? 'Tudo respondido!' : 'Nenhum pedido ainda.';
    if (cartoes && lista.length > 3) { const i = el('input', 'procurar'); Object.assign(i, { placeholder: 'Procurar valor, nome, nick ou número', autocomplete: 'off', spellcheck: false }); i.setAttribute('aria-label', i.placeholder); i.addEventListener('input', () => { const t = i.value.trim().toLowerCase(); for (const b of l.children) b.hidden = !b.textContent.toLowerCase().includes(t); }); l.before(i); }
    for (const q of lista) { const b = botao('', q.estado === 'aberto' ? 'novo' : q.estado === 'fechado' ? 'gasto' : '', () => umChamado(q)); const k = q.tipo === 'cartao' && q.pedido; b.append(el('b', '', k ? `${k.numero}: ${q.nick}` : `${q.nick}: ${ASSUNTOS[q.tipo]}`), el('span', '', k ? (k.centavos ? `${reais(k.pago ?? k.centavos)}, ${k.pagador}` : `${moeda(k.moedas)} moedas de presente`) : q.falas.at(-1)?.texto ?? ''), el('em', '', k ? estadoPedido(k) : q.estado === 'aberto' ? 'Responder' : SITUACAO[q.estado])); l.append(b); }
  } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = e.tipo === 'falta' ? 'Rode o arquivo loja-e-rank.sql novo no Supabase.' : texto(e); }
}
function situacaoCodigo(q) { // para o reembolso: o código foi usado? por quem? ainda está nos 7 dias?
  const g = q.presente; if (!q.codigo) return []; if (!g) return ['ruim', `O código ${bonito(q.codigo)} não existe.`]; const u = g.quem.find((x) => x.mesmo) ?? g.quem[0], dias = Math.floor((Date.now() - Date.parse(g.entregue ?? g.criado)) / 864e5), de = `${premioDe(g)}, ${g.entregue ? 'entregue' : 'criado'} ${dias < 1 ? 'hoje' : dias === 1 ? 'há 1 dia' : `há ${dias} dias`}${g.nota ? ` (${g.nota})` : ''}`;
  if (g.cancelado) return ['ruim', `Código cancelado. ${de}.`]; if (u) return ['ruim', `JÁ USADO por ${u.nick} em ${diaHora(u.quando)}${u.mesmo ? '' : ', que é outra conta'}. ${de}.`]; if (Date.parse(g.fim) <= Date.now()) return ['ruim', `Código vencido e nunca usado. ${de}.`]; return ['bom', `NÃO foi usado. ${de}. ${dias <= 7 ? 'Está nos 7 dias.' : g.entregue ? 'Passou dos 7 dias.' : 'A entrega não foi marcada: conte os 7 dias a partir de quando você mandou.'} Se for devolver o dinheiro, cancele o código antes.`];
}
const avisoEmail = (t) => { const r = vista === 'ranking' && lobby.querySelector('.chamados')?.parentNode.querySelector('.miudo'); if (r) r.textContent = t; };
function umChamado(q) {
  const d = el('section', 'lateral largo'), [tom, cod] = situacaoCodigo(q), n = (x) => `${moeda(x)} ${x === 1 ? 'partida' : 'partidas'}`; d.append(el('p', 'miudo', `${q.nick}: ${moeda(q.moedas)} moedas, ${n(q.partidas)}, na nave desde ${new Date(q.desde).toLocaleDateString('pt-BR')}`));
  if (cod) { const c = el('div', `situacao ${tom}`); c.append(el('p', '', cod)); if (q.presente) c.append(botao('Ver código', 'claro', () => umCodigo(q.presente))); d.append(c); }
  if (q.pedido) { if (q.tipo === 'cartao') d.append(pedidoDaEquipe(q)); else { const k = chamadosVistos.find((x) => x.id === q.pedido.chamado); if (k) d.append(botao(`Ver o pedido ${q.pedido.numero}`, 'claro', () => umChamado(k))); } }
  d.append(conversa(q.falas, q.nick), el('p', 'miudo', [(/\(([^)]*)\)/.exec(q.dados.aparelho ?? '') ?? [])[1], q.dados.tela, q.dados.versao && `versão ${q.dados.versao}`].filter(Boolean).join(' · ')));
  responder(d, true, async (t, fechar) => { const n = await S.responderChamado(q.id, t, fechar); if (!n.erro) { painelSuporte(n, q.tipo === 'cartao'); if (t) porEmail(q); } return n; }, 'Responder', q.estado === 'fechado' || (q.tipo === 'cartao' && ['esperando', 'devolvendo'].includes(q.pedido?.estado)) ? [] : [['Encerrar', (vai) => vai(true)]]); mostrar('ranking', .24, [topo(nomeChamado(q), () => painelSuporte(null, q.tipo === 'cartao')), d]);
}
// ---------- pedir cartão presente. Com a venda desligada é só um pedido; ligada, o banco dá um valor de Pix diferente para cada pedido
const reais = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }), lerReais = (t) => { const m = /^(?:R\$)?(\d{1,4})(?:[.,](\d{1,2}))?$/i.exec(t.replace(/\s/g, '')); return m ? Number(m[1]) * 100 + Number((m[2] ?? '').padEnd(2, '0')) : NaN; };
const ESTADO_PEDIDO = { esperando: 'Esperando a equipe', aprovado: 'Cartão entregue', recusado: 'Não aprovado', cancelado: 'Cancelado', devolvendo: 'Devolução em andamento', devolvido: 'Pix devolvido' };
const nomeChamado = (q) => (q.tipo === 'cartao' && q.pedido ? `Cartão ${q.pedido.numero}` : ASSUNTOS[q.tipo]), estadoPedido = (k) => (k.estado === 'esperando' && k.centavos ? 'Esperando o Pix' : ESTADO_PEDIDO[k.estado]);
const lista_ = (itens) => { const dl = el('dl'); for (const [a, b] of itens) { if (!b) continue; const x = el('div'); x.append(el('dt', '', a), el('dd', '', b)); dl.append(x); } return dl; };
const copiar = async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } };
function duasVezes(b, certeza, faz) { // primeiro toque pergunta, segundo faz
  const antes = b.textContent; let certo = false; b.onclick = async () => { if (b.disabled) return; if (!certo) { certo = true; b.textContent = certeza; return; } b.disabled = true; await faz(); b.disabled = false; certo = false; b.textContent = antes; }; return b;
}
async function tentar(diz, faz) { diz(''); try { const n = await faz(); if (!n.erro) return n; diz(RECADO[n.erro] ?? RECADO.outro); } catch (e) { if (e.tipo === 'sessao') { telaEntrar(RECADO.sessao); return null; } diz(texto(e)); } return null; }
const aviso = () => { const r = el('p', 'recado'), diz = (t, bom) => { r.textContent = t; r.hidden = !t; r.classList.toggle('bom', !!bom); }; r.setAttribute('role', 'alert'); diz(''); return [r, diz]; };
async function pedirCartao(volta = loja) {
  const d = el('section', 'lateral largo escrever'), espera = el('p', 'miudo', 'Carregando…'); d.append(espera); mostrar('ranking', .24, [topo('Pedir cartão presente', volta), d]); let a;
  try { a = await S.cartoesAPedir(); } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); espera.textContent = e.tipo === 'falta' ? 'Os pedidos abrem em breve.' : texto(e); return; }
  if (!d.isConnected) return; if (!a.lista.length) { espera.textContent = 'Nenhum cartão disponível agora.'; return; }
  const f = el('form', 'pedido'), [r, diz] = aviso(), b = el('button', 'forte', 'Pedir cartão'), v = { moedas: a.lista[0].moedas, amigo: false }, caixa = (dica, extra) => { const i = el('input'); Object.assign(i, { autocomplete: 'off', spellcheck: false, placeholder: dica, ...extra }); i.setAttribute('aria-label', dica); return i; };
  const nick = caixa('Nick do amigo', { maxLength: 12, autocapitalize: 'none' }), nome = caixa('Nome completo de quem vai pagar, igual no banco', { maxLength: 60, autocapitalize: 'words' });
  const grupo = (rotulo, itens, chave) => { const g = el('div', 'fichas'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', rotulo); for (const [k, t] of itens) { const x = botao(t, '', () => { v[chave] = k; pinta(); }); x.valor = k; g.append(x); } g.pinta = () => { for (const x of g.children) x.setAttribute('aria-pressed', String(x.valor === v[chave])); }; return g; };
  const g1 = grupo('Valor', a.lista.map((c) => [c.moedas, `${moeda(c.moedas)} moedas${c.centavos ? `: ${reais(c.centavos)}` : ''}`]), 'moedas'), g2 = grupo('Para quem', [[false, 'Para mim'], [true, 'Para um amigo']], 'amigo'), pinta = () => { g1.pinta(); g2.pinta(); nick.hidden = !v.amigo; diz(''); }; nome.hidden = !a.venda;
  f.noValidate = true; f.append(g1, g2, nick, nome, r, b); f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (b.disabled) return; document.activeElement?.blur(); if (v.amigo && !nickBom(nick.value.trim())) return diz(RECADO.para_ninguem); if (a.venda && !/\S \S/.test(nome.value.trim())) return diz(RECADO.pedido_nome); b.disabled = true; b.textContent = 'Enviando…';
    const n = await tentar(diz, () => S.pedirCartao({ moedas: v.moedas, para: v.amigo ? nick.value.trim() : '', pagador: a.venda ? nome.value.trim() : '', centavos: a.lista.find((c) => c.moedas === v.moedas).centavos ?? null })); if (n) return meuChamado(n.lista.find((q) => q.id === n.id)); b.disabled = false; b.textContent = 'Pedir cartão';
  });
  espera.replaceWith(f); d.append(el('p', 'miudo', a.venda ? 'Os centavos mudam um pouco, sempre para menos: é assim que a equipe acha o seu Pix. A compra deve ser feita por maior de 18 anos.' : 'É um pedido de presente: não precisa pagar nada. A equipe olha e responde aqui no jogo.'), botao('Termos do cartão', 'claro', () => termos('', () => pedirCartao(volta)))); pinta();
}
function meuPedido(q) { // o que o jogador vê do próprio pedido
  const k = q.pedido, d = el('div', 'meupedido'), [r, diz] = aviso(), dias = k.entregue ? (Date.now() - Date.parse(k.entregue)) / 864e5 : 99; d.append(lista_([['Cartão', `${moeda(k.moedas)} moedas`], ['Para', k.para], ['Situação', estadoPedido(k)], ['Quem paga', k.pagador]]));
  if (k.pix) {
    const c = el('div', 'pix'), codigo = pixCopiaECola({ ...k.pix, centavos: k.centavos, numero: k.numero }), b = botao('Copiar Pix', 'forte', async () => { const foi = await copiar(codigo); if (!foi) { t.textContent = codigo; t.classList.add('codigopix'); } b.textContent = foi ? 'Copiado!' : 'Segure no código para copiar'; }), t = el('p', '', `Cole no aplicativo do banco, em Pix Copia e Cola. Confira se aparece ${k.pix.nome} e pague exatamente ${reais(k.centavos)}.`);
    c.append(el('b', '', reais(k.centavos)), t, b); d.append(c);
  } else if (k.estado === 'esperando' && k.centavos) d.append(el('p', 'miudo', 'O Pix está em pausa agora. Se você já pagou, não se preocupe: a equipe vai conferir.'));
  if (k.codigo) d.append(botao('Resgatar agora', 'forte', () => resgate(k.codigo)));
  const pequenos = []; if (k.estado === 'esperando') pequenos.push(duasVezes(botao('Cancelar pedido', 'claro', () => {}), k.centavos ? 'Não paguei. Cancelar' : 'Confirmar: cancelar', async () => { const n = await tentar(diz, () => S.cancelarPedido(k.id)); if (n) suporte(n.lista); }));
  if (k.estado === 'aprovado' && k.centavos && !k.usado && dias <= 7) pequenos.push(duasVezes(botao('Desistir e pedir o dinheiro de volta', 'claro', () => {}), 'Confirmar: quero desistir', async () => { const n = await tentar(diz, () => S.falarChamado(q.id, 'Quero desistir da compra e receber o Pix de volta.')); if (n) meuChamado(n.lista.find((x) => x.id === q.id)); }));
  d.append(r, ...(pequenos.length ? [linha(...pequenos)] : [])); return d;
}
const porEmail = (q, certo = `Resposta enviada para ${q.nick}, no jogo e no Gmail.`) => S.mandarEmail('suporte', q.id).then((e) => avisoEmail(e.erro ? `Resposta salva no jogo, mas o e-mail não saiu: ${RECADO[e.erro] ?? RECADO.outro}` : certo)).catch((e) => avisoEmail(e.tipo === 'falta' ? 'Resposta salva no jogo. O envio por e-mail ainda não foi ligado no Supabase.' : 'Resposta salva no jogo, mas o e-mail não saiu.'));
function pedidoDaEquipe(q) { // conferir o Pix, aprovar, recusar e devolver
  const k = q.pedido, d = el('div', 'meupedido'), [r, diz] = aviso(), dia = (x) => x && diaHora(x), volta = (n) => painelSuporte(n, true);
  d.append(lista_([['Cartão', `${moeda(k.moedas)} moedas`], ['Para', k.para ?? q.nick], ['Situação', estadoPedido(k)], ['Valor do pedido', k.centavos && reais(k.centavos)], ['Quem paga', k.pagador], ['Caiu na conta', k.pago && `${reais(k.pago)}, ${dia(k.pago_em)}`], ['ID do Pix', k.pix_id], ['Entregue', dia(k.entregue)], ['Código', k.usado ? `JÁ USADO em ${dia(k.usado_em)}` : k.cancelado ? 'Cancelado' : k.presente ? 'NÃO foi usado' : ''], ['Devolvido', dia(k.devolvido)]]));
  const campos = () => { // o que está escrito no comprovante do banco
    const l = el('div', 'ajustes'), c = (nome, extra) => { const x = el('div'), i = el('input'); Object.assign(i, { autocomplete: 'off', spellcheck: false, ...extra }); i.setAttribute('aria-label', nome); x.append(el('small', '', nome), i); l.append(x); return i; }, nome = c('Nome no banco', { value: k.pagador, maxLength: 60 }), pago = c('Valor que caiu', { value: reais(k.centavos), maxLength: 12, inputMode: 'decimal' }), pix = c('ID do Pix', { maxLength: 60, placeholder: 'Começa com E', autocapitalize: 'none' });
    l.ler = () => { const x = { nome: nome.value.trim(), pago: lerReais(pago.value), pix: pix.value.trim() }; if (!x.pix) { diz('Cole o ID do Pix, que está no comprovante do seu banco.'); return null; } if (!Number.isFinite(x.pago) || x.pago < 1) { diz('Confira o valor que caiu.'); return null; } return x; }; return l;
  };
  const devolver = (l) => duasVezes(botao(l ? 'O Pix caiu: devolver' : 'Devolver o dinheiro', 'claro', () => {}), k.usado ? 'JÁ USADO. Devolver assim mesmo?' : 'Confirmar: cancelar o cartão e devolver', async () => { const x = l ? l.ler() : null; if (l && !x) return; const n = await tentar(diz, () => S.devolverPedido(k.id, !!k.usado, x)); if (n) { chamadosVistos = n.lista; umChamado(n.lista.find((y) => y.id === q.id)); } });
  if (k.estado === 'esperando') {
    const l = k.centavos ? campos() : null; if (l) { const s = el('div', 'situacao aviso_'); s.append(el('p', '', `Procure no banco um Pix de ${reais(k.centavos)} de ${k.pagador}. Se o nome for outro, pergunte ao jogador antes de aprovar.`)); d.append(s, l); }
    const ok = duasVezes(botao('Aprovar e mandar cartão', 'forte', () => {}), l ? 'Confirmar: o Pix caiu' : 'Confirmar: dar de presente', async () => { const x = l ? l.ler() : null; if (l && !x) return; if (l && x.pago !== k.centavos && !ok.diferente) { ok.diferente = true; return diz(`Caiu ${reais(x.pago)}, mas o pedido é de ${reais(k.centavos)}. Se está certo assim, aprove de novo.`); } const n = await tentar(diz, () => S.aprovarPedido(k.id, x)); if (n) { eu.avisos = { ...eu.avisos, fila: Math.max(0, (eu.avisos?.fila ?? 1) - 1), pedidos: Math.max(0, (eu.avisos?.pedidos ?? 1) - 1) }; umCodigo(n.lista.find((g) => g.id === n.novos[0]), n, true, () => painelSuporte(null, true)); } });
    d.append(r, ok, linha(duasVezes(botao('Recusar', 'claro', () => {}), l ? 'Confirmar: não caiu Pix' : 'Confirmar: recusar', async () => { const n = await tentar(diz, () => S.recusarPedido(k.id)); if (n) { volta(n); porEmail(q); } }), ...(l ? [devolver(l)] : [])));
  } else if (k.estado === 'aprovado' && k.centavos) d.append(r, devolver(null));
  else if (['cancelado', 'recusado'].includes(k.estado) && k.centavos) { const abre = botao('Mesmo assim caiu um Pix deste pedido', 'claro', () => { const l = campos(); abre.replaceWith(l, devolver(l)); }); d.append(r, abre); }
  else if (k.estado === 'devolvendo') {
    const s = el('div', 'situacao aviso_'); s.append(el('p', '', `${k.presente ? 'O código já foi cancelado. ' : ''}Agora, no banco: abra o extrato, ache o Pix de ${reais(k.pago)} de ${k.pagador} (${dia(k.pago_em)}), confira o ID e toque em Devolver. Nunca mande um Pix novo para outra chave.`)); const c = botao('Copiar ID', 'claro', async () => { c.textContent = await copiar(k.pix_id) ? 'Copiado!' : 'Não copiou'; }); s.append(c);
    d.prepend(s); d.append(r, duasVezes(botao('Já devolvi o Pix', 'forte', () => {}), `Confirmar: devolvi ${reais(k.pago)}`, async () => { const n = await tentar(diz, () => S.pedidoDevolvido(k.id)); if (n) { volta(n); porEmail(q, `Devolução marcada. ${q.nick} recebeu o aviso, no jogo e no Gmail.`); } }));
  } else d.append(r);
  return d;
}
const FAIXAS = { ate11: 'Até 11 anos', '12a16': '12 a 16 anos', 17: '17 anos', adulto: 'Disse que é adulto' };
async function painelIdades(nick = '') { // só o administrador: liberar texto e voz para adulto que ele conhece
  const d = el('section', 'lateral largo'), f = el('form', 'pedido'), i = el('input'), b = el('button', 'forte', 'Procurar'), [r, diz] = aviso(), l = el('div', 'liberados'), dica = el('p', 'miudo', 'Carregando…'); Object.assign(i, { maxLength: 12, autocomplete: 'off', autocapitalize: 'none', spellcheck: false, placeholder: 'Nick da pessoa', value: nick }); i.setAttribute('aria-label', 'Nick da pessoa');
  const p = linha(i, b); p.classList.add('procura'); f.append(p, r); f.noValidate = true; f.addEventListener('submit', (e) => { e.preventDefault(); i.blur(); painelIdades(i.value.trim()); }); d.append(f, dica, l); mostrar('ranking', .24, [topo('Idade e conversa', nick ? () => painelIdades() : administracao), d]);
  const pinta = (a) => {
    dica.textContent = nick ? (a.lista.length ? 'Libere só quem você conhece pessoalmente e sabe que é adulto. Nunca peça foto de documento.' : 'Não achei esse nick.') : a.lista.length ? 'Quem já está liberado. Para liberar outra pessoa, procure o nick.' : 'Ninguém liberado ainda. Procure o nick de um adulto que você conhece.';
    l.replaceChildren(...a.lista.map((q) => {
      const c = el('div', 'situacao'), t = el('p'), muda = (x, v) => tentar(diz, () => S.liberarConversa(q.nick, x, v)).then((n) => { if (n) { if (q.nick === eu.nick) eu.idade = { ...eu.idade, texto: x, voz: v, confirmado: x || v }; nick ? pinta(n) : painelIdades(); } }); c.classList.toggle('bom', q.confirmado); if (!q.confirmado) c.classList.add('aviso_');
      t.append(el('b', '', q.nick), el('br'), `${q.faixa ? FAIXAS[q.faixa] : 'Ainda não disse a idade'}. ${q.confirmado ? [q.texto && 'Texto', q.voz && 'Voz'].filter(Boolean).join(' e ') + (q.texto && q.voz ? ' liberados' : q.voz ? ' liberada' : ' liberado') : 'Só frases prontas'}`); c.append(t);
      if (q.faixa === 'adulto' && !q.confirmado) c.append(duasVezes(botao('Liberar', 'forte', () => {}), 'Conheço e é adulto', () => muda(true, true)));
      if (q.confirmado) c.append(botao(q.texto ? 'Tirar texto' : 'Liberar texto', 'claro', () => muda(!q.texto, q.voz)), botao(q.voz ? 'Tirar voz' : 'Liberar voz', 'claro', () => muda(q.texto, !q.voz)));
      if (q.responsavel?.email) t.append(el('br'), `Responsável: ${q.responsavel.email} (${{ ligado: 'ligado', convidado: 'convite enviado', recusado: 'saiu' }[q.responsavel.estado]})`);
      if (nick && q.responsavel) c.append(duasVezes(botao('Tirar responsável', 'claro', () => {}), 'Confirmar: tirar', async () => { const n = await tentar(diz, () => S.desligarResponsavel(q.nick)); if (n) pinta(n); }));
      if (nick && q.faixa) c.append(duasVezes(botao('Refazer idade', 'claro', () => {}), 'Trancar e perguntar de novo?', async () => { const n = await tentar(diz, () => S.refazerIdade(q.nick)); if (n) pinta(n); })); return c;
    }));
  };
  try { const a = await S.adminIdades(nick); if (a.erro) { dica.textContent = RECADO[a.erro] ?? RECADO.outro; return; } pinta(a); } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); dica.textContent = e.tipo === 'falta' ? 'Rode o arquivo loja-e-rank.sql novo no Supabase.' : texto(e); }
}
// ---------- apoie o jogo: doação sem nada em troca, só para maior de 18. O jogo não fica sabendo quem doou
async function apoiar() {
  const d = el('section', 'lateral largo escrever'), espera = el('p', 'miudo', 'Carregando…'); d.append(espera); mostrar('ranking', .24, [topo('Apoie o jogo', opcoes), d]); let a;
  try { a = await S.dadosDoacao(); if (a.erro) { espera.textContent = RECADO[a.erro] ?? RECADO.outro; return; } } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); espera.textContent = e.tipo === 'falta' ? RECADO.doacao_fechada : texto(e); return; }
  if (!d.isConnected) return; const g = el('div', 'fichas'), i = el('input'), [r, diz] = aviso(), c = el('p', 'codigopix'), VALORES = [500, 1000, 2000, 5000]; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Valor'); c.hidden = true;
  Object.assign(i, { placeholder: 'Outro valor, em reais', maxLength: 10, inputMode: 'decimal', autocomplete: 'off' }); i.setAttribute('aria-label', 'Outro valor, em reais'); const pinta = () => { for (const x of g.children) x.setAttribute('aria-pressed', String(lerReais(i.value) === x.valor)); b.textContent = 'Copiar Pix'; c.hidden = true; diz(''); };
  const b = botao('Copiar Pix', 'forte', async () => {
    i.blur(); const v = lerReais(i.value); if (!(v >= 100)) return diz('Escolha um valor de pelo menos R$ 1,00.'); const t = pixCopiaECola({ ...a, centavos: v, numero: 'APOIO' });
    if (await copiar(t)) { b.textContent = 'Copiado!'; diz(`Cole no app do banco, em Pix Copia e Cola. Confira o nome ${a.nome} e o valor ${reais(v)}. Obrigado!`, true); } else { c.textContent = t; c.hidden = false; diz('Segure no código abaixo para copiar.', true); }
  });
  for (const v of VALORES) { const x = botao(reais(v), '', () => { i.value = (v / 100).toFixed(2).replace('.', ','); pinta(); }); x.valor = v; g.append(x); } i.addEventListener('input', pinta);
  const f = el('div', 'pedido'); f.append(el('p', 'explica', 'Sua doação ajuda a melhorar o Crazy Factor. Você não recebe nada em troca: nem moedas, nem personagens, nem vantagem. Não muda nada na sua conta.'), g, i, r, c, b);
  espera.replaceWith(f); d.append(el('p', 'miudo', 'Só para maiores de 18 anos. Doe apenas se não for fazer falta. O jogo não guarda quem doou. Mandou por engano? Fale com a equipe pelo Suporte.')); pinta();
}
async function painelDoacao() { // só o administrador
  const d = el('section', 'lateral'), espera = el('p', 'miudo', 'Carregando…'); d.append(espera); mostrar('personagens criando', .24, [topo('Doações', administracao), d]); let a;
  try { a = await S.adminDoacao(); if (a.erro) { espera.textContent = RECADO[a.erro] ?? RECADO.outro; return; } } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); espera.textContent = e.tipo === 'falta' ? 'Rode o arquivo loja-e-rank.sql novo no Supabase.' : texto(e); return; }
  if (!d.isConnected) return; const l = el('div', 'ajustes'), [r, diz] = aviso(); let ligada = a.ligada; const liga = passos(l, () => { liga(); diz(''); })('Botão Apoie o jogo', () => (ligada ? 'Aparece' : 'Escondido'), (k) => { ligada = k > 0; });
  const campo_ = (nome, value, extra) => { const x = el('div'), i = el('input'); Object.assign(i, { autocomplete: 'off', spellcheck: false, value, ...extra }); i.setAttribute('aria-label', nome); i.addEventListener('input', () => diz('')); x.append(el('small', '', nome), i); l.append(x); return i; };
  const chave = campo_('Chave Pix aleatória', a.chave, { maxLength: 40, autocapitalize: 'none', placeholder: 'Nunca CPF ou celular' }), nome = campo_('Seu nome no banco', a.nome, { maxLength: 60, autocapitalize: 'words' }), cidade = campo_('Cidade', a.cidade, { maxLength: 40, autocapitalize: 'words' });
  const ok = duasVezes(botao('Guardar', 'forte', () => {}), 'Conferi a chave: guardar', async () => { const n = await tentar(diz, () => S.guardarDoacao({ ligada, chave: chave.value.trim(), nome: nome.value.trim(), cidade: cidade.value.trim() })); if (n) { a = n; S.minhaConta().then((c) => { if (!c.erro && eu) eu = c; }).catch(() => {}); diz(n.ligada ? 'Guardado. O botão aparece em Opções para maiores de 18.' : 'Guardado. O botão está escondido.', true); } });
  espera.remove(); d.append(l, r, ok); liga();
}
// ---------- denunciar, punições e recurso
const MOTIVOS = { ofensa: 'Xingou ou humilhou', perigo: 'Conversa estranha ou perigosa', nick: 'Nick ofensivo', trapaca: 'Trapaça', atrapalha: 'Atrapalha de propósito', outro: 'Outro' };
const PUNICAO = { aviso: 'Aviso', nick: 'Troca de nick', silencio: 'Sem texto e voz', suspensao: 'Conta suspensa', banimento: 'Conta banida' };
function formDenuncia(nick, depois) { // serve no cartão do perfil e no Suporte
  const f = el('form', 'pedido'), g = el('div', 'fichas'), t = caixaTexto('Conte o que aconteceu (opcional)', 2), [r, diz] = aviso(), b = el('button', 'forte', 'Denunciar'), perigo = el('p', 'miudo', 'Se alguém pediu foto, endereço ou para se encontrar com você, conte para um adulto de confiança. O Disque 100 atende de graça, a qualquer hora.'); let m = ''; t.maxLength = 300; perigo.hidden = true; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Motivo');
  for (const [k, n] of Object.entries(MOTIVOS)) { const x = botao(n, '', () => { m = k; for (const y of g.children) y.setAttribute('aria-pressed', String(y === x)); perigo.hidden = k !== 'perigo'; diz(''); }); x.setAttribute('aria-pressed', 'false'); g.append(x); }
  f.noValidate = true; f.append(g, perigo, t, r, b); f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (b.disabled) return; t.blur(); const quem = typeof nick === 'function' ? nick() : nick; if (!quem) return diz('Escolha ou escreva o nick da pessoa.'); if (!m) return diz('Escolha o motivo.'); if (m === 'outro' && t.value.trim().length < 10) return diz(RECADO.chamado_curto);
    b.disabled = true; const n = await tentar(diz, () => S.denunciar(quem, m, t.value.trim())); b.disabled = false; if (n) depois(quem);
  }); return f;
}
async function telaDenuncia() {
  const d = el('section', 'lateral largo escrever'), g = el('div', 'fichas'), i = el('input'); Object.assign(i, { maxLength: 12, autocomplete: 'off', autocapitalize: 'none', spellcheck: false, placeholder: 'Nick de quem você quer denunciar' }); i.setAttribute('aria-label', i.placeholder);
  const f = formDenuncia(() => i.value.trim(), (q) => { d.replaceChildren(el('p', 'grande', 'Denúncia enviada'), el('p', 'explica', `A equipe vai conferir o que ${q} fez. Você recebe um recado com o resultado. ${q} não fica sabendo quem denunciou.`), botao('Voltar', 'forte', () => suporte())); });
  f.prepend(g, i); d.append(f); mostrar('ranking', .24, [topo('Denunciar jogador', () => suporte()), d]); i.addEventListener('input', () => { for (const x of g.children) x.setAttribute('aria-pressed', String(x.textContent === i.value)); });
  try { for (const n of (await S.genteRecente()).slice(0, 12)) { const x = botao(n, '', () => { i.value = n; i.dispatchEvent(new Event('input')); }); x.setAttribute('aria-pressed', 'false'); g.append(x); } } catch { /* escreve o nick */ }
}
const linhaPunicao = (u) => `${PUNICAO[u.tipo]}${u.ate ? `, até ${diaHora(u.ate)}` : ''}`;
function formRecurso(u, depois) {
  const f = el('form', 'pedido'), t = caixaTexto('Explique por que a punição deve ser desfeita', 2), [r, diz] = aviso(), b = el('button', 'forte', 'Recorrer'); t.maxLength = 500; f.noValidate = true; f.append(t, r, b);
  f.addEventListener('submit', async (e) => { e.preventDefault(); if (b.disabled) return; if (t.value.trim().length < 10) return diz(RECADO.chamado_curto); b.disabled = true; const n = await tentar(diz, () => S.recorrer(u.id, t.value.trim())); b.disabled = false; if (n) depois(n.lista); }); return f;
}
const cartaoPunicao = (u, depois) => {
  const c = el('div', `situacao${u.vale ? '' : ' aviso_'}`), p = el('p'); p.append(el('b', '', linhaPunicao(u)), el('br'), u.motivo); if (u.desfeita) p.append(el('br'), 'Desfeita pela equipe.'); if (u.recurso) p.append(el('br'), u.recurso === 'aberto' ? 'Recurso em análise.' : `Recurso ${u.recurso}: ${u.resposta}`); c.append(p);
  if (u.pode) { const b = botao('Recorrer', 'claro', () => { b.replaceWith(); c.after(formRecurso(u, depois)); }); c.append(b); } return c;
};
async function minhasPunicoes(lista) {
  const d = el('section', 'lateral largo'), r = el('p', 'miudo', 'Carregando…'); d.append(r); mostrar('ranking', .24, [topo('Minhas punições', opcoes), d]);
  try { const l = Array.isArray(lista) ? lista : await S.minhasPunicoes(); r.textContent = l.length ? 'Você pode recorrer uma vez de cada punição. O administrador responde.' : 'Nenhuma punição. Continue assim!'; const g = el('div', 'liberados'); for (const u of l) g.append(cartaoPunicao(u, minhasPunicoes)); d.append(g); } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = texto(e); }
}
async function telaPunido() { // conta suspensa ou banida: motivo, prazo e recurso
  const u = eu.punicao; telaAviso(PUNICAO[u.tipo], `Motivo: ${u.motivo}${u.ate ? `. Vale até ${diaHora(u.ate)}.` : ''}`, 'Conferir de novo', () => abrir());
  try { const q = (await S.minhasPunicoes()).find((x) => x.id === u.id); if (!painel.isConnected || painel.hidden) return; if (q?.pode) painel.append(formRecurso(q, () => abrir())); else if (q?.recurso) painel.append(el('p', 'explica', q.recurso === 'aberto' ? 'Seu recurso está em análise.' : `Recurso ${q.recurso}: ${q.resposta}`)); } catch { /* fica sem o recurso agora */ }
  painel.append(linha(botao('Apagar conta', 'claro', () => telaApagar(() => abrir())), botao('Sair', 'claro', sairDaConta)));
}
function telaRecado(q) { // recado da equipe
  const d = el('section', 'lateral'), b = botao('Entendi', 'forte', async () => { b.disabled = true; try { eu.avisos = { ...eu.avisos, ...await S.lerRecado(q.id) }; } catch { eu.avisos = { ...eu.avisos, recado: null }; } inicio(); }); d.append(el('p', 'explica', q.texto), b); mostrar('loja', .24, [topo('Recado da equipe', null), d]);
}
function telaApagar(volta = () => { painel.hidden = true; opcoes(); }) {
  tela('entrada', 'Apagar minha conta', [el('p', 'explica', 'Some para sempre: personagens, moedas, rank, selos e histórico. Não dá para desfazer.'), formulario([campo('nick', `Para confirmar, escreva ${eu.nick}`, { maxLength: 12, autocomplete: 'off' })], 'Apagar para sempre', async ({ nick }) => {
    const n = await S.apagarConta(nick.trim()); if (n.erro) return RECADO[n.erro] ?? RECADO.outro; sairDaFila(); S.esquecerSessao(); telaEntrar('Conta apagada. Obrigado por jogar!', true);
  }), linha(botao('Não apagar', 'claro', volta))]);
}
const documentos = () => { const p = el('p', 'miudo documentos'); for (const [t, u] of [['Privacidade', 'privacidade.html'], ['Termos de uso', 'termos-de-uso.html']]) { const a = el('a', '', t); a.href = u; a.target = '_blank'; a.rel = 'noopener'; if (p.childNodes.length) p.append(' e '); p.append(a); } return p; };
// ---------- equipe: moderador e administrador conferem denúncias
const DIAS = { silencio: [1, 3, 7, 30], suspensao: [1, 3, 7, 30, 90] };
function formPunir(adm, faz, comNada) { // escolhe o que fazer, por quanto tempo e o motivo
  const f = el('div', 'pedido'), g = el('div', 'fichas'), h = el('div', 'fichas'), i = el('input'), [r, diz] = aviso(), v = { acao: '', dias: 1 }; Object.assign(i, { maxLength: 200, autocomplete: 'off', placeholder: 'Motivo, que a pessoa vai ler' }); i.setAttribute('aria-label', i.placeholder);
  const acoes = [...(comNada ? [['nada', 'Não quebrou regra']] : []), ['aviso', 'Avisar'], ['nick', 'Trocar o nick'], ['silencio', 'Tirar texto e voz'], ['suspensao', 'Suspender'], ...(adm ? [['banimento', 'Banir']] : [])];
  const pinta = () => { for (const b of g.children) b.setAttribute('aria-pressed', String(b.dataset.k === v.acao)); h.replaceChildren(...(DIAS[v.acao] ?? []).filter((n) => adm || n <= (v.acao === 'silencio' ? 7 : 3)).map((n) => { const b = botao(n === 1 ? '1 dia' : `${n} dias`, '', () => { v.dias = n; pinta(); }); b.setAttribute('aria-pressed', String(n === v.dias)); return b; })); h.hidden = !DIAS[v.acao]; i.hidden = !v.acao || v.acao === 'nada'; ok.hidden = !v.acao; ok.textContent = 'Concluir'; diz(''); };
  for (const [k, n] of acoes) { const b = botao(n, '', () => { v.acao = k; v.dias = 1; pinta(); }); b.dataset.k = k; g.append(b); }
  const ok = duasVezes(botao('Concluir', 'forte', () => {}), 'Confirmar', async () => { if (v.acao !== 'nada' && i.value.trim().length < 5) return diz(RECADO.pun_motivo); await tentar(diz, () => faz(v.acao, DIAS[v.acao] ? v.dias : null, i.value.trim())); }); f.append(g, h, i, r, ok); pinta(); return f;
}
async function painelDenuncias(dados) {
  const d = el('section', 'lateral largo'), r = el('p', 'miudo', 'Carregando…'), l = el('div', 'historico chamados'); r.setAttribute('role', 'status'); d.append(r, l); mostrar('ranking', .24, [topo(eu.cargo === 'administrador' ? 'Denúncias' : 'Moderação', eu.cargo === 'administrador' ? administracao : opcoes), d]);
  try {
    const a = dados?.lista ? dados : await S.equipeDenuncias(); if (a.erro) { r.textContent = RECADO[a.erro] ?? RECADO.outro; return; } const n = a.lista.filter((q) => q.estado === 'aberta').length; eu.avisos = { ...eu.avisos, denuncias: n }; r.textContent = n ? `${n} ${n === 1 ? 'denúncia' : 'denúncias'} para conferir. As mais graves vêm primeiro.` : 'Nenhuma denúncia esperando.';
    if (a.salario) { const s = a.salario, falta = s.minimo - s.feitas, cedo = s.proximo && Date.parse(s.proximo) > Date.now(), [e, diz] = aviso(), b = botao(cedo ? `Próximo salário em ${diaDe(s.proximo)}` : falta > 0 ? `Salário: faltam ${falta} denúncias nesta semana` : `Receber salário: ${moeda(s.valor)} moedas`, 'claro', async () => { b.disabled = true; const x = await tentar(diz, () => S.receberSalario()); if (x) { eu.moedas += x.pago; painelDenuncias(x); } else b.disabled = false; }); b.disabled = cedo || falta > 0; r.after(b, e); }
    for (const q of a.lista) { const b = botao('', q.estado === 'aberta' ? 'novo' : 'gasto', () => umaDenuncia(q, a)); b.append(el('b', '', q.nick), el('span', '', MOTIVOS[q.motivo]), el('em', '', q.estado === 'aberta' ? 'Conferir' : q.decisao === 'nada' ? 'Sem punição' : PUNICAO[q.decisao] ?? '')); l.append(b); }
  } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = e.tipo === 'falta' ? 'Rode o SQL novo no Supabase.' : texto(e); }
}
const provas = (l, nick) => { if (!l?.length) return el('p', 'miudo', 'Sem texto livre guardado. Voz não é gravada, e frases prontas não ficam na lista.'); const c = el('div', 'conversa'); for (const f of l) { const x = el('div'); x.append(el('small', '', `${nick}, ${diaHora(f.q)}`), el('p', '', f.t)); c.append(x); } return c; };
function umaDenuncia(q, a) {
  const d = el('section', 'lateral largo'), k = lista_([['Motivo', MOTIVOS[q.motivo]], ['Quando', diaHora(q.criado)], ['Jogaram juntos', q.juntos ? 'Sim, nos últimos 7 dias' : 'Não achei partida'], ['Pessoas que denunciaram em 30 dias', String(q.denuncias)], ['Quem denunciou', q.autor], ['Conferida por', q.por]]), m = el('div', 'meupedido'); m.append(k); d.append(m);
  if (q.motivo === 'perigo') { const s = el('div', 'situacao'); s.append(el('p', '', 'Pode envolver risco para uma criança. Na dúvida, suspenda primeiro e confira depois. Se for grave, o administrador guarda os prints e avisa a polícia ou o Disque 100.')); d.append(s); }
  if (q.detalhe) d.append(el('p', 'explica', `“${q.detalhe}”`)); d.append(provas(q.provas, q.nick)); if (q.antes.length) d.append(el('p', 'miudo', `Já teve: ${q.antes.map((u) => `${PUNICAO[u.tipo].toLowerCase()} (${u.motivo})`).join('; ')}`));
  if (q.estado === 'aberta') d.append(q.minha && !a.admin ? el('p', 'miudo', 'Você faz parte desta denúncia. Outra pessoa da equipe confere.') : formPunir(a.admin, async (acao, dias, motivo) => { const n = await S.decidirDenuncia(q.id, acao, dias, motivo); if (!n.erro) painelDenuncias(n); return n; }, true)); mostrar('ranking', .24, [topo(`Denúncia: ${q.nick}`, () => painelDenuncias(a)), d]);
}
async function painelEquipe(dados) { // só o administrador: recursos, punições que valem, moderadores
  const d = el('section', 'lateral largo'), r = el('p', 'miudo', 'Carregando…'); d.append(r); mostrar('ranking', .24, [topo('Equipe e punições', administracao), d]); let a; try { a = dados?.ativas ? dados : await S.adminEquipe(); if (a.erro) { r.textContent = RECADO[a.erro] ?? RECADO.outro; return; } } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = e.tipo === 'falta' ? 'Rode o SQL novo no Supabase.' : texto(e); return; }
  if (!d.isConnected) return; eu.avisos = { ...eu.avisos, recursos: a.recursos.length }; r.remove(); const [e, diz] = aviso(), vai = (faz) => tentar(diz, faz).then((n) => { if (n) painelEquipe(n); }), g = () => el('div', 'liberados'), nick = (dica) => { const i = el('input'); Object.assign(i, { maxLength: 12, autocomplete: 'off', autocapitalize: 'none', spellcheck: false, placeholder: dica }); i.setAttribute('aria-label', dica); return i; }; d.append(e);
  if (a.recursos.length) { const l = g(); for (const u of a.recursos) { const c = el('div', 'situacao aviso_'), p = el('p'), i = el('input', 'procurar'); Object.assign(i, { maxLength: 300, placeholder: 'Resposta, que a pessoa vai ler', autocomplete: 'off' }); i.setAttribute('aria-label', i.placeholder); p.append(el('b', '', `${u.nick}: ${linhaPunicao(u)}`), el('br'), `Motivo${u.por ? `, por ${u.por}` : ''}: ${u.motivo}`, el('br'), `Recurso: “${u.recurso}”`); c.append(p, ...(u.provas.length ? [provas(u.provas, u.nick)] : []), i, linha(duasVezes(botao('Manter punição', 'claro', () => {}), 'Confirmar: manter', () => vai(() => S.decidirRecurso(u.id, false, i.value))), duasVezes(botao('Desfazer punição', 'claro', () => {}), 'Confirmar: desfazer', () => vai(() => S.decidirRecurso(u.id, true, i.value))))); l.append(c); } d.append(el('h2', '', 'Recursos para responder'), l); }
  const m = g(), nm = nick('Nick do novo moderador'), pm = linha(nm, duasVezes(botao('Fazer moderador', 'forte', () => {}), 'Confirmar', () => vai(() => S.mudarCargo(nm.value.trim(), true)))); pm.classList.add('procura'); for (const q of a.moderadores) { const c = el('div', 'situacao bom'), p = el('p'); p.append(el('b', '', q.nick), el('br'), `${q.feitas} ${q.feitas === 1 ? 'denúncia resolvida' : 'denúncias resolvidas'} em 30 dias`); c.append(p, duasVezes(botao('Tirar', 'claro', () => {}), 'Confirmar', () => vai(() => S.mudarCargo(q.nick, false)))); m.append(c); }
  d.append(el('h2', '', 'Moderadores'), m, pm, el('p', 'miudo', 'Só adulto liberado em Idade e conversa. Moderador avisa, troca nick, tira a conversa até 7 dias e suspende até 3. Banir e responder recurso é só com você.'));
  const np = nick('Nick de quem vai ser punido'), caixa = el('div', 'pedido'); caixa.append(np, formPunir(true, async (acao, dias, motivo) => { const n = await S.punirJogador(np.value.trim(), acao, dias, motivo); if (!n.erro) painelEquipe(n); return n; }, false)); d.append(el('h2', '', 'Punir sem denúncia'), caixa);
  if (a.ativas.length) { const l = g(); for (const u of a.ativas) { const c = el('div', 'situacao'), p = el('p'); p.append(el('b', '', `${u.nick}: ${linhaPunicao(u)}`), el('br'), `${u.motivo}${u.por ? ` (por ${u.por})` : ''}`); c.append(p, duasVezes(botao('Desfazer', 'claro', () => {}), 'Confirmar', () => vai(() => S.tirarPunicao(u.id)))); l.append(c); } d.append(el('h2', '', 'Punições valendo agora'), l); }
  const c = el('div', `situacao ${a.exige ? 'bom' : 'aviso_'}`), p = el('p'); p.append(el('b', '', a.exige ? 'Responsável obrigatório: ligado' : 'Responsável obrigatório: desligado'), el('br'), a.exige ? 'Até 16 anos, só joga com o responsável ligado à conta.' : 'Hoje o menor pode tocar em Agora não. Ligue antes de abrir para o público.'); c.append(p, duasVezes(botao(a.exige ? 'Desligar' : 'Ligar', 'claro', () => {}), 'Confirmar', () => vai(() => S.exigirResponsavel(!a.exige)))); d.append(el('h2', '', 'Contas até 16 anos'), c);
}
async function venda() { // guardada, fora do menu: o jogo não vende cartões. Preços e chave Pix
  const d = el('section', 'lateral'), espera = el('p', 'miudo', 'Carregando…'); d.append(espera); mostrar('personagens criando', .24, [topo('Venda de cartões', administracao), d]); let a;
  try { a = await S.adminVenda(); if (a.erro) { espera.textContent = RECADO[a.erro] ?? RECADO.outro; return; } } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); espera.textContent = e.tipo === 'falta' ? 'Rode o arquivo loja-e-rank.sql novo no Supabase.' : texto(e); return; }
  if (!d.isConnected) return; const l = el('div', 'ajustes'), [r, diz] = aviso(), ok = botao('Guardar', 'forte', () => {}); let ligada = a.ligada, certo = false; const mexeu = () => { certo = false; ok.textContent = 'Guardar'; diz(''); liga(); }, liga = passos(l, () => mexeu())('Cobrar por Pix', () => (ligada ? 'Ligado' : 'Desligado'), (k) => { ligada = k > 0; });
  const campo_ = (nome, value, extra) => { const x = el('div'), i = el('input'); Object.assign(i, { autocomplete: 'off', spellcheck: false, value, ...extra }); i.setAttribute('aria-label', nome); i.addEventListener('input', mexeu); x.append(el('small', '', nome), i); l.append(x); return i; };
  const precos = a.cartoes.map((c) => [c.moedas, campo_(`${moeda(c.moedas)} moedas`, c.centavos ? reais(c.centavos) : '', { placeholder: 'Sem preço', maxLength: 12, inputMode: 'decimal' })]), chave = campo_('Chave Pix aleatória', a.chave, { maxLength: 40, autocapitalize: 'none', placeholder: 'Nunca CPF ou celular' }), nome = campo_('Seu nome no banco', a.nome, { maxLength: 60, autocapitalize: 'words' }), cidade = campo_('Cidade', a.cidade, { maxLength: 40, autocapitalize: 'words' });
  ok.onclick = async () => {
    if (ok.disabled) return; const p = {}; for (const [m, i] of precos) { const t = i.value.trim(), c = t ? lerReais(t) : null; if (t && !(c >= 200)) return diz(RECADO.preco_ruim); p[m] = c; }
    if (ligada && !a.ligada && !certo) { certo = true; ok.textContent = 'Confirmar: ligar a venda'; return diz('A parte de idade e responsável da Lei Felca ainda não está pronta no jogo. Não ligue para o público antes disso.'); }
    ok.disabled = true; const n = await tentar(diz, () => S.guardarVenda({ ligada, chave: chave.value.trim(), nome: nome.value.trim(), cidade: cidade.value.trim(), precos: p })); ok.disabled = false; certo = false; ok.textContent = 'Guardar'; if (n) { a = n; diz(n.ligada ? 'Guardado. A venda está ligada.' : 'Guardado. A venda está desligada: os pedidos são só de presente.', true); }
  }; espera.remove(); d.append(l, r, ok); liga();
}
const premioDe = (g) => [g.moedas ? `${moeda(g.moedas)} moedas` : '', g.nome ?? ''].filter(Boolean).join(' + ');
const TERMOS = [
  ['O que o código dá', 'Moedas ou personagens do jogo Crazy Factor, como está escrito no cartão. Não é dinheiro e não pode ser trocado por dinheiro.'],
  ['Só presente', 'Os cartões são presentes da equipe. O jogo não vende cartões nem moedas. Se alguém cobrar por um código, não pague e avise pelo Suporte.'],
  ['Validade', 'O código vale até a data escrita no cartão. Depois de resgatado, as moedas e o personagem não vencem.'],
  ['Se o código não funcionar', 'Se o código tiver defeito ou não entregar o que está no cartão, ele é trocado por outro.'],
  ['Cuide do seu código', 'Quem tem o código pode resgatar. Não mostre o cartão para quem você não conhece: depois de resgatado, não dá para transferir para outra conta.'],
  ['Precisa de ajuda?', 'Fale com a nossa tripulação no botão Suporte, na tela inicial.'],
];
function termos(codigo, volta = () => resgate(codigo)) {
  const d = el('section', 'lateral termos'); for (const [a, b] of TERMOS) d.append(el('h2', '', a), el('p', '', b)); mostrar('ranking', .24, [topo('Termos do cartão', volta), d]);
}
const casa = () => (eu.meus.length ? inicio() : personagens()), sairDoResgate = () => (eu.meus.length ? loja() : personagens());
// colaram o recado inteiro? fica só o código
const acharCodigo = (t) => (t.length <= 24 && !/[:!\n]/.test(t) ? t : (/c[óo]digo:?\s*([a-z0-9]+(?:-[a-z0-9]+)*)/i.exec(t) ?? /\b([a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4})\b/i.exec(t) ?? [])[1] ?? t.trim().slice(0, 24)).toUpperCase();
function resgate(pronto) {
  const d = el('section', 'lateral'), f = el('form', 'codigo'), i = el('input'), r = el('p', 'recado'), b = el('button', 'forte', 'Resgatar'); const diz = (t, bom) => { r.textContent = t; r.hidden = !t; r.classList.toggle('bom', !!bom); }; diz(''); r.setAttribute('role', 'alert');
  Object.assign(i, { maxLength: 500, autocapitalize: 'characters', autocomplete: 'off', spellcheck: false, placeholder: 'Código', value: typeof pronto === 'string' ? bonito(pronto) : '' }); i.setAttribute('aria-label', 'Código do presente'); f.append(i, r, b);
  i.addEventListener('input', () => { const c = acharCodigo(i.value); if (c !== i.value) i.value = c; });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (b.disabled) return; i.blur(); if (i.value.replace(/[^a-z0-9]/gi, '').length < 5) return diz('Digite o código do cartão.'); b.disabled = true; b.textContent = 'Conferindo…'; diz('');
    try { const g = await S.resgatar(i.value); if (g.erro) diz(RECADO[g.erro] ?? RECADO.outro); else { eu = g.conta; const ver = g.personagem ? botao(`Usar ${g.nome}`, 'forte', () => { eu.personagem = g.personagem; S.usar(g.personagem, eu.cor).catch(() => {}); casa(); }) : botao(eu.meus.length ? 'Oba!' : 'Escolher personagem', 'forte', casa); const q = el('section', 'lateral'); q.append(el('p', 'grande', 'Presente recebido!'), el('p', 'premio', premioDe(g)), ver); mostrar('loja', .24, [topo('Resgatar código', sairDoResgate), q]); if (g.personagem) escolher(g.personagem); return; } }
    catch (x) { if (x.tipo === 'sessao') return telaEntrar(RECADO.sessao); diz(x.tipo === 'falta' ? 'Os códigos chegam em breve.' : texto(x)); } b.disabled = false; b.textContent = 'Resgatar';
  }); d.append(el('h2', '', 'Digite o código do cartão'), f, el('p', 'miudo', 'Tanto faz maiúscula, minúscula ou traço.'), linha(botao('Pedir um cartão', 'claro', () => pedirCartao(() => resgate())), botao('Termos do cartão', 'claro', () => termos(i.value)))); mostrar('loja', .24, [topo('Resgatar código', sairDoResgate), d]);
}
function novoNick() {
  const preco = eu.valores.trocar_nick, d = el('section', 'lateral'), f = el('form', 'codigo nick'), i = el('input'), r = el('p', 'recado'), b = el('button', 'forte', `Trocar por ${moeda(preco)}`); let certo = '';
  Object.assign(i, { maxLength: 12, autocapitalize: 'none', autocomplete: 'off', spellcheck: false, value: eu.nick }); i.setAttribute('aria-label', 'Nick novo'); r.hidden = true; r.setAttribute('role', 'alert'); const diz = (t) => { r.textContent = t; r.hidden = !t; };
  i.addEventListener('input', () => { certo = ''; b.textContent = `Trocar por ${moeda(preco)}`; diz(''); });
  f.append(i, r, b); f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (b.disabled) return; i.blur(); const n = i.value.trim(); if (!nickBom(n)) return diz(REGRA_NICK); if (n === eu.nick) return diz(RECADO.nick_igual); if (eu.moedas < preco) return diz(`Faltam ${moeda(preco - eu.moedas)} moedas.`);
    if (certo !== n) { certo = n; b.textContent = `Confirmar: virar ${n}`; return; } b.disabled = true;
    try { const c = await S.trocarNick(n); if (c.erro) diz(RECADO[c.erro] ?? RECADO.outro); else { eu = c; sairDaFila(); return inicio(); } } catch (x) { if (x.tipo === 'sessao') return telaEntrar(RECADO.sessao); diz(texto(x)); }
    b.disabled = false; certo = ''; b.textContent = `Trocar por ${moeda(preco)}`;
  }); d.append(el('h2', '', 'Nick novo'), f, el('p', 'miudo', 'Para entrar no jogo, use o nick novo ou o seu Gmail.')); mostrar('loja', .24, [topo('Trocar de nick', loja), d]);
}
// segura, fala, solta: toca a própria voz igual os outros ouvem na reunião
function testeDeMicrofone() {
  const b = botao('Testar microfone', 'claro', () => {}), dica = el('p', 'miudo', 'Segure, fale e solte. O jogo toca sua voz como os outros ouvem.'); dica.setAttribute('role', 'status'); if (!Voz.serve()) return []; let l = [], fim = 0, tocando = false;
  const v = new Voz({ enviar: (q) => l.push(q), mudou: () => {} }), diz = (t) => { dica.textContent = t; }, pinta = (t) => { b.textContent = t; };
  const solta = async () => {
    clearTimeout(fim); const falava = v.falando; v.soltou(); if (!falava) return; v.desligar(); if (l.length < 5) { pinta('Testar microfone'); return diz('Foi rápido demais. Segure enquanto fala.'); }
    const f = l.map(abrirSom), n = f.reduce((s, q) => s + q.length, 0), c = v.contexto(), s = c.createBuffer(1, n, 16000), q = c.createBufferSource(); let k = 0, alto = 0; for (const p of f) { s.copyToChannel(p, 0, k); k += p.length; for (const x of p) alto = Math.max(alto, Math.abs(x)); }
    tocando = true; pinta('Tocando…'); diz(alto < .02 ? 'Quase não saiu som. Veja se o microfone não está coberto.' : alto > .98 ? 'Bem alto. Fale um pouco mais longe do microfone.' : 'Microfone funcionando.'); q.buffer = s; q.connect(c.destination); q.onended = () => { tocando = false; pinta('Testar de novo'); }; q.start();
  };
  b.addEventListener('pointerdown', async (e) => { e.preventDefault(); if (tocando || v.falando) return; try { b.setPointerCapture(e.pointerId); } catch { /* sem captura */ } l = []; pinta('Gravando… solte para ouvir'); const r = await v.apertou(); if (r || !v.falando) { v.desligar(); pinta('Testar microfone'); diz({ negado: 'O microfone está bloqueado. Libere no cadeado do navegador.', sem: 'Não encontrei um microfone livre neste aparelho.' }[r] ?? 'Microfone liberado. Segure de novo e fale.'); return; } fim = setTimeout(solta, 8000); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, solta); b.addEventListener('contextmenu', (e) => e.preventDefault()); b.className = 'claro teste'; return [b, dica];
}
function verPerfil(ja) {
  if (ja !== true) { const n = ++lendoPerfil, antes = JSON.stringify(perfil); S.meuPerfil().then((p) => { const mudou = JSON.stringify(p) !== antes; perfil = p; if (mudou && n === lendoPerfil && lobby.querySelector('.meuperfil')) verPerfil(true); }).catch(() => {}); }
  const f = lerFoto(), foto = el('img', 'preso'), d = el('section', 'lateral meuperfil'), dl = el('dl'); foto.alt = `Foto de ${eu.nick} segurando a placa com o nome`; const item = (a, b) => { const x = el('div'); x.append(el('dt', '', a), el('dd', '', b)); dl.append(x); };
  if (perfil?.n) { const n = perfil.n; item('Partidas', moeda(n.partidas)); item('Vitórias e derrotas', `${moeda(n.ganhou)} e ${moeda(n.perdeu)}`); item('Abandonos (AFK)', moeda(n.afk)); item('Eliminações / mortes / votos certos', `${moeda(n.elim)} / ${moeda(n.mortes)} / ${moeda(n.certos)}`); }
  if (!rank) item('Personagens', `${eu.meus.length} de ${Math.max(eu.loja.length, eu.meus.length)}`); if (perfil?.desde && !rank) item('Na nave desde', new Date(perfil.desde).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })); if (eu.cargo === 'moderador') item('Cargo', 'Moderador'); else if (eu.cargo === 'administrador' && !perfil?.selos) item('Cargo', 'Administrador');
  const fim = linha(...(perfil?.ultimas?.length ? [botao('Partidas', 'claro', ultimas)] : []), ...(perfil?.selos ? [botao('Missões', 'claro', () => verMissoes())] : []), botao('Foto', 'forte', trocarFoto));
  const cab = nomeComSelos(eu.nick, perfil); if (cla.meu) cab.querySelector('h2').after(etiqueta(cla.meu, () => cla.abrir())); d.append(cab, doisRanks(rank), dl, fim); mostrar('perfil', -.24, [topo('Perfil', inicio), foto, d]); fotoDePreso(f.animal, f.cor, f.lado, eu.nick).then((u) => { foto.src = u; }).catch(() => {});
}
function nomeComSelos(nick, p) { // nick, escudo da equipe e até 3 medalhas
  const h = el('div', 'nomeselos'), n = el('h2', '', nick); h.append(n); if (p?.oficial) { const o = botao('', 'oficial', () => o.classList.toggle('aberto')); o.append(oficial(), el('span', '', 'Oficial'), el('em', '', 'Conta da equipe do Crazy Factor')); h.append(o); } if (p?.moderador) h.append(el('small', 'mod', 'Moderador'));
  const m = el('span', 'medalhas'); for (const q of p?.selos ?? []) m.append(medalha(q.id, q.nivel, q.nome)); h.append(m); return h;
}
function doisRanks(k0) {
  if (!k0) return ''; const d = el('div', 'doisranks');
  for (const [r, t, md, s] of [['Rank atual', k0.t, k0.md, k0.temporada], ['Maior rank', Math.max(k0.maior ?? 0, k0.t), null, k0.maior_em ?? k0.temporada]]) { const k = rankDe(t, md), x = el('div'), n = el('span'); n.append(el('small', '', `${r} (S${s})`), el('b', '', k.nome), el('small', '', `★ ${k.estrelas}`)); x.append(figura(imagem(t)), n); d.append(x); } return d;
}
// perfil de outra pessoa, em um cartão por cima da tela (Melhores, grupo e fim da partida)
const cartao = el('div'); cartao.id = 'cartao'; cartao.hidden = true; $('palco').append(cartao); const fecharCartao = () => { cartao.hidden = true; cartao.replaceChildren(); }; cartao.addEventListener('click', (e) => { if (e.target === cartao) fecharCartao(); });
async function verOutro(nick) {
  const c = el('div', 'cartela'), foto = el('img', 'preso'), d = el('section'), x = botao('Fechar', 'claro', fecharCartao), r = el('p', 'miudo', 'Abrindo…'); foto.alt = ''; d.append(r, x); c.append(foto, d); cartao.replaceChildren(c); cartao.hidden = false; x.focus({ preventScroll: true });
  try {
    const p = await S.verOutro(nick); if (!c.isConnected) return; if (p.erro) { r.textContent = 'Esse jogador trocou de nick ou saiu do jogo.'; return; }
    const n = p.n, dl = el('dl'), item = (a, b) => { const q = el('div'); q.append(el('dt', '', a), el('dd', '', b)); dl.append(q); }; item('Partidas', moeda(n.partidas)); item('Vitórias e derrotas', `${moeda(n.ganhou)} e ${moeda(n.perdeu)}`); item('Abandonos (AFK)', moeda(n.afk)); item('Elimin. / mortes / votos certos', `${moeda(n.elim)} / ${moeda(n.mortes)} / ${moeda(n.certos)}`);
    const den = p.nick === eu?.nick ? null : botao('Denunciar', 'claro', () => { const f = formDenuncia(p.nick, () => f.replaceWith(el('p', 'explica', 'Denúncia enviada. A equipe vai conferir e você recebe um recado.'))); d.querySelector('.doisranks')?.remove(); dl.replaceWith(f); den.remove(); });
    const cab = nomeComSelos(p.nick, p); S.claDe(p.nick).then((k) => { if (k && cab.isConnected) cab.querySelector('h2').after(etiqueta(k, () => {})); }).catch(() => {}); d.replaceChildren(...[cab, doisRanks(p.rank), dl, den ? linha(den, x) : x].filter(Boolean)); const [a, cor, l] = (p.foto || 'Guaxinim:vermelho:0').split(':'); foto.alt = `Foto de ${p.nick} segurando a placa com o nome`; foto.src = await fotoDePreso(a, cor, Number(l) || 0, p.nick);
  } catch (e) { r.textContent = e?.tipo === 'falta' ? 'O perfil dos outros chega em breve.' : texto(e); }
}
const abreNick = (e) => { const t = e.target.closest?.('tr[data-nick]'); if (t && (e.type === 'click' || e.key === 'Enter')) verOutro(t.dataset.nick); }; $('resumo').addEventListener('click', abreNick); $('resumo').addEventListener('keydown', abreNick);
// ---------- missões: progresso de cada selo e quais aparecem no perfil
async function verMissoes() {
  const d = el('section', 'lateral largo'), l = el('div', 'missoes'), r = el('p', 'miudo', 'Carregando…'); r.setAttribute('role', 'status'); d.append(r, l); if (eu.desafios?.length) d.prepend(botao(`Ver eventos (${eu.desafios.length})`, 'claro', () => verEventos(verMissoes))); mostrar('ranking', -.24, [topo('Missões', verPerfil), d]);
  try {
    const m = await S.missoes(); let mostra = m.mostra; const v = eu.valores ?? {}, diz = () => { r.textContent = mostra.length ? `Toque no selo para mostrar no perfil (${mostra.length} de 3)` : `Ganhe selos jogando Clássico ou Rank. Prêmios: ${[1, 2, 3].map((k) => `${NIVEL[k]} ${moeda(v[`selo_${k}`] ?? 0)}`).join(', ')}.`; };
    const pinta = () => { l.replaceChildren(...m.lista.map((q) => { const alvo = q.niveis[q.nivel], b = botao('', '', async () => { if (!q.nivel) return; const era = mostra; mostra = mostra.includes(q.id) ? mostra.filter((x) => x !== q.id) : mostra.length < 3 ? [...mostra, q.id] : mostra; if (mostra === era) { r.textContent = 'Já são 3. Tire um para colocar outro.'; return; } pinta(); diz(); perfil = null; await S.mostrarSelos(mostra).catch((e) => { mostra = era; pinta(); r.textContent = texto(e); }); }), n = el('span'), p = el('progress'); p.max = alvo ?? 1; p.value = alvo ? Math.min(q.n, alvo) : 1; b.disabled = !q.nivel; b.setAttribute('aria-pressed', String(mostra.includes(q.id)));
      n.append(el('b', '', q.nome), el('small', '', q.para), p, el('em', '', alvo ? `${moeda(q.n)} de ${moeda(alvo)} para ${NIVEL[q.nivel + 1]}` : `Completo: ${moeda(q.n)}`)); b.append(medalha(q.id, q.nivel, q.nome), n); return b; })); };
    pinta(); diz();
  } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = texto(e); }
}
function ultimas() {
  const t = el('div', 'historico'), R_ = { ganhou: 'Vitória', perdeu: 'Derrota', afk: 'Abandono', anulada: 'Anulada' };
  for (const q of perfil.ultimas) { const x = el('div', q.resultado); x.append(el('b', '', R_[q.resultado] ?? ''), el('span', '', q.imp ? 'Impostor' : 'Tripulante'), el('span', '', q.imp ? `${q.elim} elimin.` : `${q.tarefas} ${q.tarefas === 1 ? 'tarefa' : 'tarefas'}, ${q.certos} ${q.certos === 1 ? 'voto certo' : 'votos certos'}`), el('time', '', new Date(q.quando).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }))); t.append(x); }
  const d = el('section', 'lateral largo'); d.append(t); mostrar('perfil', -.24, [topo('Últimas partidas', verPerfil), d]);
}
function trocarFoto() {
  const f = lerFoto(), foto = el('img', 'preso'), d = el('section', 'lateral'), r = el('p', 'recado'); foto.alt = 'Prévia da foto'; r.hidden = true; f.cor = eu.cor; if (!eu.meus.includes(f.animal)) f.animal = meu(); let vez = 0;
  const grupo = (nome, lista, campo_) => { const g = el('div', 'fichas'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', nome); for (const [v, t] of lista) { const b = botao(t, '', () => { f[campo_] = v; pinta(); }); b.dataset.v = v; b.dataset.c = campo_; g.append(b); } return g; };
  const pinta = () => { for (const b of d.querySelectorAll('.fichas button')) b.setAttribute('aria-pressed', String(b.dataset.v === String(f[b.dataset.c]))); const n = ++vez; fotoDePreso(f.animal, f.cor, f.lado, eu.nick).then((u) => { if (n === vez) foto.src = u; }).catch(() => {}); };
  const ok = botao('Guardar foto', 'forte', async () => {
    ok.disabled = true; try { const t = `${f.animal}:${f.cor}:${f.lado}`; if (!await S.guardarFoto(t)) throw new S.Falha('outro'); perfil = { ...perfil, foto: t }; verPerfil(); } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = texto(e); r.hidden = false; ok.disabled = false; }
  });
  d.append(el('h2', '', 'Quem aparece'), grupo('Quem aparece', eu.meus.map((id) => [id, nomeDe(id)]), 'animal'), el('h2', '', 'Lado'), grupo('Lado', [[-1, 'Esquerda'], [0, 'Frente'], [1, 'Direita']], 'lado'), r, ok); mostrar('perfil', -.24, [topo('Trocar foto', verPerfil), foto, d]); pinta();
}
// ---------- eventos com meta e prêmio. O banco conta e entrega; aqui só mostra
const abertos = () => (eu.desafios ?? []).filter((q) => Date.parse(q.inicio) <= Date.now() && Date.parse(q.fim) > Date.now());
const ultimoDia = (f) => new Date(Date.parse(f) - 1000).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' }), diaBr = (n = 0) => new Date(Date.now() + n * 864e5).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });
const contaDe = (q) => `${q.para}: ${moeda(q.feito)} de ${moeda(q.meta)}`, gentePedida = (n) => (n < 2 ? 'Vale até sozinho com bonecos.' : `Só partidas online com ${n} pessoas ou mais, sem contar bonecos.`);
const premioEvento = (q) => premioDe({ moedas: q.moedas, nome: q.personagem && (eu.limitados?.find((x) => x.id === q.personagem)?.nome ?? nomeDe(q.personagem)) });
function verEventos(volta = inicio) {
  const d = el('section', 'lateral largo'), l = el('div', 'eventos'), lista = eu.desafios ?? []; d.append(l); if (!lista.length) l.append(el('p', 'explica', 'Nenhum evento aberto agora.'));
  for (const q of lista) {
    const x = el('article', q.ganhou ? 'ganhou' : ''), foto = el('div', 'premiado'), n = el('div'), p = el('progress'), vai = Date.parse(q.inicio) > Date.now(); p.max = q.meta; p.value = q.feito; p.setAttribute('aria-label', contaDe(q));
    if (q.personagem) foto.append(retrato(q.personagem)); else foto.append(icone('presente')); foto.append(el('b', '', premioEvento(q)));
    n.append(el('h2', '', q.nome), el('p', '', `${q.para}: ${moeda(q.meta)}`), p, el('em', '', q.ganhou ? 'Completo! O cartão é seu.' : vai ? `Começa em ${diaBr((Date.parse(q.inicio) - Date.now()) / 864e5)}` : `${moeda(q.feito)} de ${moeda(q.meta)}, até ${ultimoDia(q.fim)}`), el('small', '', gentePedida(q.gente) + (q.missao === 'seguidas' ? ' Perder ou abandonar zera a sequência.' : ''))); x.append(foto, n); l.append(x);
  }
  if (lista.some((q) => q.personagem && eu.meus.includes(q.personagem) && !q.ganhou)) d.append(el('p', 'miudo', 'Se você já tem o personagem do prêmio, o cartão vem com metade do preço dele em moedas.'));
  mostrar('ranking', .24, [topo('Eventos', () => volta()), d]);
}
async function painelEventos(dados) { // só o administrador
  const d = el('section', 'lateral largo'), r = el('p', 'miudo', 'Carregando…'), l = el('div', 'historico codigos'), novo = botao('Criar evento', 'forte', () => {}); r.setAttribute('role', 'status'); novo.disabled = true; d.append(novo, r, l); mostrar('ranking', .24, [topo('Eventos', administracao), d]);
  try {
    const a = dados?.lista ? dados : await S.adminDesafios(); if (a.erro) { r.textContent = RECADO[a.erro] ?? RECADO.outro; return; } novo.disabled = false; novo.onclick = () => criarEvento(a); r.textContent = a.lista.length ? 'Toque no evento para ver ou encerrar.' : 'Nenhum evento ainda.';
    for (const q of a.lista) { const acabou = Date.parse(q.fim) <= Date.now(), vai = Date.parse(q.inicio) > Date.now(), b = botao('', acabou ? 'gasto' : '', () => umEvento(q, a)); b.append(el('b', '', q.nome), el('span', '', `${q.para}: ${moeda(q.meta)}`), el('span', '', premioDe({ moedas: q.moedas, nome: a.personagens.find((x) => x.id === q.personagem)?.nome })), el('em', '', acabou ? 'Acabou' : vai ? `Começa ${new Date(q.inicio).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}` : `Até ${ultimoDia(q.fim)}`)); l.append(b); }
  } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = e.tipo === 'falta' ? 'Rode o arquivo eventos.sql no Supabase.' : texto(e); }
}
function umEvento(q, a) {
  const d = el('section', 'lateral'), dl = el('dl'), r = el('p', 'recado'), item = (x, y) => { const z = el('div'); z.append(el('dt', '', x), el('dd', '', y)); dl.append(z); }; r.hidden = true; r.setAttribute('role', 'alert');
  item('Meta', `${q.para}: ${moeda(q.meta)}`); item('Prêmio', premioDe({ moedas: q.moedas, nome: a.personagens.find((x) => x.id === q.personagem)?.nome })); item('Pessoas na partida', q.gente < 2 ? 'Tanto faz' : `${q.gente} ou mais`); item('Começa', diaHora(q.inicio)); item('Acaba', Date.parse(q.fim) <= Date.now() ? 'Acabou' : `Fim do dia ${ultimoDia(q.fim)}`); item('Já ganharam', moeda(q.ganharam)); d.append(dl, r);
  if (Date.parse(q.fim) > Date.now()) { d.append(el('p', 'miudo', 'Se encerrar antes, quem já cumpriu a meta ainda recebe.')); const b = botao('Encerrar agora', 'claro', () => {}); duasVezes(b, 'Confirmar: encerrar', async () => { const n = await tentar((t) => { r.textContent = t; r.hidden = !t; }, () => S.encerrarDesafio(q.id)); if (n) painelEventos(n); }); d.append(b); }
  mostrar('perfil', .24, [topo(q.nome, () => painelEventos(a)), d]);
}
function criarEvento(a) {
  const d = el('section', 'lateral'), l = el('div', 'ajustes'), r = el('p', 'recado'), v = { missao: 0, meta: 3, gente: 4, premio: 0, moedas: 1000, espera: 0, dias: 7 }, quem = [null, ...a.personagens]; r.setAttribute('role', 'alert'); let certo = false; const diz = (t) => { r.textContent = t; r.hidden = !t; };
  const x = el('div'), nome = el('input'); Object.assign(nome, { autocomplete: 'off', maxLength: 40, placeholder: 'Ex.: Semana das tarefas' }); nome.setAttribute('aria-label', 'Nome do evento'); nome.addEventListener('input', () => { certo = false; pinta(); }); x.append(el('small', '', 'Nome do evento'), nome); l.append(x);
  const passo = passos(l, () => { certo = false; pinta(); }), missao = () => a.missoes[v.missao];
  const linhas = [passo('O que fazer', () => missao().para, (k) => { v.missao = (v.missao + k + a.missoes.length) % a.missoes.length; v.meta = missao().id === 'seguidas' ? 3 : missao().id === 'tarefas' ? 30 : 10; }), passo('Quantas vezes', () => String(v.meta), (k) => { v.meta = roda(missao().id === 'seguidas' ? [2, 3, 4, 5, 6, 7, 8, 10] : [1, 3, 5, 10, 15, 20, 30, 50, 75, 100, 150, 200, 300, 500], v.meta, k); }),
    passo('Personagem', () => quem[v.premio]?.nome ?? 'Nenhum', (k) => { v.premio = (v.premio + k + quem.length) % quem.length; }), passo('Moedas', () => (v.premio ? 'Nenhuma' : moeda(v.moedas)), (k) => { v.premio = 0; v.moedas = roda([100, 200, 300, 500, 1000, 1500, 2000, 3000, 5000, 8000, 10000], v.moedas, k); }),
    passo('Começa', () => (v.espera ? `${diaBr(v.espera)}, meia-noite` : 'Agora'), (k) => { v.espera = Math.max(0, Math.min(60, v.espera + k)); }), passo('Dura', () => `${v.dias === 1 ? '1 dia' : `${v.dias} dias`}, até ${diaBr(v.espera + v.dias - 1)}`, (k) => { v.dias = roda([1, 2, 3, 5, 7, 10, 15, 20, 30, 45, 60, 90], v.dias, k); }),
    passo('Pessoas na partida', () => (v.gente < 2 ? 'Tanto faz' : `${v.gente} ou mais`), (k) => { v.gente = roda([1, 2, 4, 6, 8, 10], v.gente, k); })];
  const ok = botao('', 'forte', async () => {
    if (ok.disabled) return; const n = nome.value.trim(); if (n.length < 3) return diz(RECADO.evento_nome); if (!certo) { certo = true; ok.textContent = `Confirmar: ${premioDe({ moedas: v.premio ? 0 : v.moedas, nome: quem[v.premio]?.nome })}`; return; } ok.disabled = true;
    const q = await tentar(diz, () => S.criarDesafio({ nome: n, missao: missao().id, meta: v.meta, gente: v.gente, moedas: v.premio ? 0 : v.moedas, personagem: quem[v.premio]?.id ?? null, espera: v.espera, dias: v.dias })); if (q) { S.minhaConta().then((c) => { if (!c.erro && eu) eu = c; }).catch(() => {}); return painelEventos(q); } const erro = r.textContent; ok.disabled = certo = false; pinta(); diz(erro);
  });
  const pinta = () => { diz(''); for (const f of linhas) f(); ok.textContent = 'Criar evento'; };
  d.append(l, r, ok); mostrar('personagens criando', .24, [topo('Criar evento', () => painelEventos(a)), d]); pinta();
}
// ---------- painel do administrador: liberar Míticos e eventos. O banco confere o cargo em cada pedido
async function painelLoja(dados) {
  const d = el('section', 'lateral largo'), r = el('p', 'miudo', 'Carregando…'), g = el('div', 'grade'); r.setAttribute('role', 'status'); d.append(r, g); mostrar('ranking', .24, [topo('Lendários e míticos', administracao), d]);
  try {
    const a = dados?.lista ? dados : await S.adminLoja(); if (a.erro) { r.textContent = RECADO[a.erro] ?? RECADO.outro; return; }
    r.textContent = 'Toque no personagem para liberar ou tirar da loja.';
    for (const q of a.lista) { const b = botao('', `${q.tipo}${q.aberta ? ' aberta' : ''}`, () => umaVenda(q, a)); b.append(retrato(q.id), el('b', '', q.nome), el('small', '', q.aberta ? `À venda ${prazo(q.fim)}` : 'Fechado')); g.append(b); }
  } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = e.tipo === 'falta' ? 'Rode o arquivo loja-e-rank.sql novo no Supabase.' : texto(e); }
}
const passos = (l, depois) => (nome, mostra, muda) => { const x = el('div'), t = el('b'), w = el('span'), pa = (s, k) => { const b = botao(s, '', () => { muda(k); depois(); }); b.setAttribute('aria-label', `${nome}: ${k < 0 ? 'menos' : 'mais'}`); return b; }; w.append(pa('−', -1), t, pa('+', 1)); x.append(el('small', '', nome), w); l.append(x); return () => { t.textContent = mostra(); }; };
const roda = (lista, n, k) => { const i = k > 0 ? lista.findIndex((x) => x > n) : lista.findLastIndex((x) => x < n); return i < 0 ? n : lista[i]; };
function administracao() {
  const g = el('div', 'grade itens'), d = el('section', 'lateral'), t = (a, b, faz) => { const x = botao('', '', faz); x.append(el('b', '', a), el('small', '', b)); g.append(x); };
  t('Eventos', 'Meta e prêmio', () => painelEventos()); for (const k in LUGAR) t(LUGAR[k].nome, lugarAberto(k) ? 'Aberto' : 'Abrir o evento', () => painelIlha(k)); t('Clãs', cla.denuncias() ? `${cla.denuncias()} ${cla.denuncias() === 1 ? 'denunciado' : 'denunciados'}` : 'Ver e corrigir', () => cla.painel()); t('Lendários e míticos', 'Liberar na loja', () => painelLoja()); t('Códigos de presente', 'Criar e ver', () => painelPresentes());  { const k = eu.avisos?.pedidos ?? 0, s = (eu.avisos?.fila ?? 0) - k; t('Pedidos de cartão', k ? `${k} esperando` : 'Aprovar presentes', () => painelSuporte(null, true)); t('Suporte', s > 0 ? `${s} esperando` : 'Dúvidas dos jogadores', () => painelSuporte()); t('Idade e conversa', 'Liberar texto e voz', () => painelIdades()); t('Doações', 'Ligar e chave Pix', () => painelDoacao()); t('Denúncias', eu.avisos?.denuncias ? `${eu.avisos.denuncias} para conferir` : 'Conferir e punir', () => painelDenuncias()); t('Equipe e punições', eu.avisos?.recursos ? `${eu.avisos.recursos} ${eu.avisos.recursos === 1 ? 'recurso' : 'recursos'}` : 'Moderadores e recursos', () => painelEquipe()); } d.append(g); mostrar('loja', .24, [topo('Administração', opcoes), d]);
}
// ---------- clãs
const cla = criarCla({ el, botao, linha, topo, mostrar, moeda, aviso, tentar, duasVezes, texto, inicio, administracao, verOutro, telaEntrar, conta: () => eu, pintarNumero: () => numeroCla() });
// ---------- códigos de presente
const estadoDe = (g) => (g.cancelado ? 'Cancelado' : g.usos >= g.max ? 'Usado' : Date.parse(g.fim) <= Date.now() ? 'Venceu' : g.max > 1 ? `${moeda(g.usos)} de ${moeda(g.max)}` : 'Livre');
async function painelPresentes(dados) {
  const d = el('section', 'lateral largo'), r = el('p', 'miudo', 'Carregando…'), l = el('div', 'historico codigos'), novo = botao('Criar código', 'forte', () => {}); r.setAttribute('role', 'status'); novo.disabled = true; d.append(novo, r, l); mostrar('ranking', .24, [topo('Códigos de presente', administracao), d]);
  try {
    const a = dados?.lista ? dados : await S.adminPresentes(); if (a.erro) { r.textContent = RECADO[a.erro] ?? RECADO.outro; return; } novo.disabled = false; novo.onclick = () => criarCodigo(a); const meus = new Set(a.novos ?? []);
    r.textContent = meus.size ? `${meus.size === 1 ? 'Código criado' : `${meus.size} códigos criados`}. Toque para ver o cartão.` : a.lista.length ? 'Toque no código para ver o cartão e quem usou.' : 'Nenhum código ainda.';
    for (const g of a.lista) { const e = estadoDe(g), b = botao('', /^(Livre|\d)/.test(e) ? (meus.has(g.id) ? 'novo' : '') : 'gasto', () => umCodigo(g, a)); b.append(el('b', '', bonito(g.codigo)), el('span', '', premioDe(g)), el('span', '', g.nota), el('em', '', e)); l.append(b); }
  } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); r.textContent = e.tipo === 'falta' ? 'Rode o arquivo loja-e-rank.sql novo no Supabase.' : texto(e); }
}
function criarCodigo(a) {
  const d = el('section', 'lateral'), l = el('div', 'ajustes'), r = el('p', 'recado'), v = { moedas: 5000, p: 0, usos: 1, quantos: 1, dias: 365 }, quem = [null, ...a.personagens]; r.setAttribute('role', 'alert'); let certo = false; const diz = (t) => { r.textContent = t; r.hidden = !t; }; diz('');
  const passo = passos(l, () => { certo = false; pinta(); }), campo_ = (nome, extra) => { const x = el('div'), i = el('input'); Object.assign(i, { autocomplete: 'off', spellcheck: false, ...extra }); i.setAttribute('aria-label', nome); i.addEventListener('input', () => { certo = false; pinta(); }); x.append(el('small', '', nome), i); l.append(x); return i; };
  const M = [0, 500, 1000, 2000, 3000, 5000, 8000, 10000, 15000, 20000, 30000, 50000, 100000], linhas = [passo('Moedas', () => (v.moedas ? moeda(v.moedas) : 'Nenhuma'), (k) => { v.moedas = roda(M, v.moedas, k); }), passo('Personagem', () => quem[v.p]?.nome ?? 'Nenhum', (k) => { v.p = (v.p + k + quem.length) % quem.length; }),
    passo('Quantas pessoas usam', () => (v.usos === 1 ? 'Só uma' : moeda(v.usos)), (k) => { v.usos = roda([1, 5, 10, 20, 50, 100, 200, 500, 1000, 5000, 10000], v.usos, k); }), passo('Quantos códigos', () => String(v.quantos), (k) => { v.quantos = roda([1, 2, 3, 5, 10, 20, 30, 50], v.quantos, k); }), passo('Vale por', () => (v.dias === 1 ? '1 dia' : `${v.dias} dias`), (k) => { v.dias = roda([1, 3, 7, 15, 30, 60, 90, 180, 365], v.dias, k); })];
  const nota = campo_('Anotação', { maxLength: 60, placeholder: 'Para quem, quanto pagou…' }), para = campo_('Só para o nick', { maxLength: 12, placeholder: 'Opcional', autocapitalize: 'none' }), proprio = campo_('Código próprio', { maxLength: 16, placeholder: 'Opcional', autocapitalize: 'characters' });
  const ok = botao('', 'forte', async () => {
    if (ok.disabled) return; if (!v.moedas && !v.p) return diz('Escolha moedas, um personagem ou os dois.'); if (proprio.value.trim() && v.quantos > 1) return diz(RECADO.codigo_curto); if (!certo) { certo = true; ok.textContent = `Confirmar: ${v.quantos > 1 ? `${v.quantos} de ` : ''}${premioDe({ moedas: v.moedas, nome: quem[v.p]?.nome })}`; return; } ok.disabled = true;
    try { const n = await S.criarPresentes({ moedas: v.moedas, personagem: quem[v.p]?.id ?? null, usos: v.usos, quantos: v.quantos, dias: v.dias, codigo: proprio.value.trim(), nota: nota.value.trim(), para: para.value.trim() }); if (n.erro) diz(RECADO[n.erro] ?? RECADO.outro); else { const u = n.novos.length === 1 && n.lista.find((x) => x.id === n.novos[0]); return u ? umCodigo(u, n, !!u.para) : painelPresentes(n); } } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); diz(texto(e)); }
    const erro = r.textContent; ok.disabled = false; certo = false; pinta(); diz(erro);
  });
  const pinta = () => { diz(''); for (const f of linhas) f(); ok.textContent = v.quantos > 1 ? `Criar ${v.quantos} códigos` : 'Criar código'; };
  l.prepend(para.parentNode); d.append(l, r, ok); mostrar('personagens criando', .24, [topo('Criar código', () => painelPresentes(a)), d]); pinta();
}
function umCodigo(g, a, mandaJa = false, volta = () => painelPresentes({ ...a, novos: [] })) {
  const entreguei = () => { if (!g.entregue) S.entregueiPresente(g.id).then((x) => { if (x.entregue) g.entregue = x.entregue; }).catch(() => {}); }; // os 7 dias da desistência contam daqui
  const d = el('section', 'lateral largo umcodigo'), foto = el('div', 'cartaz'), lado = el('div'), r = el('p', 'recado bom'), dl = el('dl'), item = (x, y) => { const z = el('div'); z.append(el('dt', '', x), el('dd', '', y)); dl.append(z); }, diz = (t) => { r.textContent = t; r.hidden = !t; }; diz(''); r.setAttribute('role', 'status');
  const estado = estadoDe(g), vale = /^(Livre|\d)/.test(estado), site = `${location.host}${location.pathname}`.replace(/(index\.html|\/)$/, '').replace(/\/$/, ''), dia = new Date(g.fim).toLocaleDateString('pt-BR'), texto_ = `Presente do Crazy Factor: ${premioDe(g)}! Código: ${bonito(g.codigo)}. Jogue em ${location.origin}${location.pathname} e toque em Resgatar. Vale até ${dia}. Os termos estão no jogo, na mesma tela.`; let pronto = null, certo = false;
  item('Prêmio', premioDe(g)); if (g.para) item('Só para', g.para); item('Situação', estado); if (g.entregue) item('Entregue', diaHora(g.entregue)); item('Vale até', dia); if (g.nota) item('Anotação', g.nota); for (const q of g.quem.slice(0, 5)) item(q.nick, new Date(q.quando).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })); if (g.usos > 5) item('E mais', moeda(g.usos - 5));
  const manda = botao('Mandar cartão', 'forte', async () => { if (pronto) { const t = await mandarCartao(pronto, g.codigo, texto_); diz(t); if (t) entreguei(); } }), copia = botao('Copiar código', 'claro', async () => { try { await navigator.clipboard.writeText(bonito(g.codigo)); diz('Código copiado.'); entreguei(); } catch { diz(bonito(g.codigo)); } });
  const tira = botao('Cancelar código', 'claro', async () => { if (!certo) { certo = true; tira.textContent = 'Confirmar: cancelar'; return; } tira.disabled = true; try { const n = await S.cancelarPresente(g.id); if (!n.erro) return painelPresentes(n); diz(RECADO[n.erro] ?? RECADO.outro); } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); diz(texto(e)); } tira.disabled = false; });
  const gmail = g.para && vale ? botao('Mandar por e-mail', 'forte', async () => { if (!pronto || gmail.disabled) return; gmail.disabled = true; diz('Enviando…'); try { const e = await S.mandarEmail('presente', g.id, pronto.toDataURL('image/jpeg', .85).split(',')[1]); diz(e.erro ? RECADO[e.erro] ?? RECADO.outro : `E-mail enviado para ${g.para}.`); if (!e.erro || e.erro === 'email_ja') return; } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); diz(['falta', 'internet'].includes(e.tipo) ? 'O e-mail não saiu: sem internet, ou o envio ainda não foi ligado no Supabase. O presente já aparece no jogo da pessoa.' : texto(e)); } gmail.disabled = false; }) : null;
  manda.disabled = true; if (gmail) manda.className = 'claro'; lado.append(dl, r, ...(vale ? [...(gmail ? [gmail] : []), manda, linha(copia, tira)] : [])); d.append(foto, lado); mostrar('ranking', .24, [topo(bonito(g.codigo), volta), d]);
  cartaoPresente({ codigo: g.codigo, moedas: g.moedas, personagem: g.personagem, nome: g.nome, premio: premioDe(g), ate: dia, site, varios: g.max > 1, para: g.para }).then((c) => { pronto = c; manda.disabled = false; foto.append(c); if (mandaJa) gmail?.click(); }).catch(() => { foto.textContent = 'A arte do cartão não abriu. Confira a internet.'; });
}
function umaVenda(q, a) {
  const d = el('section', 'lateral'), r = el('p', 'recado'), volta = () => painelLoja(a), diz = (t) => { r.textContent = t; r.hidden = !t; }; diz(''); r.setAttribute('role', 'alert'); let certo = false;
  let l = el('div', 'ajustes'); const v = { preco: q.preco, dias: 7, missao: 0, meta: 15 }, missoes = [null, ...a.missoes], ok = botao('', 'forte', async () => {
    if (ok.disabled) return; if (!certo) { certo = true; ok.textContent = q.aberta ? 'Confirmar: tirar agora' : `Confirmar: ${moeda(v.preco)}, ${v.dias} ${v.dias === 1 ? 'dia' : 'dias'}`; return; } ok.disabled = true;
    try { const m = missoes[v.missao], n = q.aberta ? await S.fecharVenda(q.id) : await S.abrirVenda(q.id, v.preco, v.dias, m?.id ?? null, m ? v.meta : null); if (n.erro) diz(RECADO[n.erro] ?? RECADO.outro); else { S.minhaConta().then((c) => { if (!c.erro && eu) eu = c; }).catch(() => {}); return painelLoja(n); } } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); diz(texto(e)); }
    const erro = r.textContent; ok.disabled = false; certo = false; pinta(); diz(erro);
  });
  const passo = passos(l, () => { certo = false; pinta(); }), entre = (n, a_, b_) => Math.max(a_, Math.min(b_, n));
  const linhas = q.aberta ? [] : [passo('Preço', () => moeda(v.preco), (k) => { v.preco = entre(v.preco + k * 1000, 1000, 1000000); }), passo('Dias na loja', () => String(v.dias), (k) => { v.dias = roda([1, 2, 3, 5, 7, 10, 14, 21, 30, 45, 60, 90], v.dias, k); }),
    ...(q.tipo === 'evento' ? [passo('Ganhar por missão', () => missoes[v.missao]?.para ?? 'Só com moedas', (k) => { v.missao = (v.missao + k + missoes.length) % missoes.length; }), passo('Quantas vezes', () => (v.missao ? String(v.meta) : '–'), (k) => { v.meta = roda([1, 3, 5, 10, 15, 20, 25, 30, 40, 50, 75, 100, 150, 200, 300, 500, 1000], v.meta, k); })] : [])];
  const pinta = () => { for (const f of linhas) f(); ok.textContent = q.aberta ? 'Tirar da loja' : 'Liberar na loja'; };
  if (q.aberta) { const dl = el('dl'), item = (x, y) => { const z = el('div'); z.append(el('dt', '', x), el('dd', '', y)); dl.append(z); }; item('Preço', moeda(q.preco)); item('À venda', prazo(q.fim)); if (q.missao) item('Missão', `${q.missao}: ${q.meta}`); item('Compraram agora', moeda(q.compraram)); if (q.missao) item('Ganharam na missão', moeda(q.ganharam)); item('Donos no total', moeda(q.donos)); l = dl; }
  d.append(l, r, ok, ...(q.aberta ? [el('p', 'miudo', 'Quem já tem continua com o personagem.')] : [])); mostrar('loja', .24, [topo(q.nome, volta), d]); escolher(q.id); pinta();
}
function opcoes() {
  const d = el('section', 'lateral'), som = botao('', 'claro', () => { trocarSom(); p(); }), cheia = botao('', 'claro', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape').catch(() => {}); } } catch { /* aparelho sem tela cheia */ } p(); });
  const p = () => { som.textContent = somLigado() ? 'Som: ligado' : 'Som: desligado'; cheia.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; mL.textContent = `Música do lobby: ${Trilha.ligada('lobby') ? 'ligada' : 'desligada'}`; mP.textContent = `Música da partida: ${Trilha.ligada('partida') ? 'ligada' : 'desligada'}`; }; const mL = botao('', 'claro', () => { Trilha.trocar('lobby'); p(); }), mP = botao('', 'claro', () => { Trilha.trocar('partida'); p(); }); p();
  d.append(document.fullscreenEnabled ? linha(som, cheia) : som, linha(mL, mP), ...(eu.idade?.voz ? testeDeMicrofone() : []), ...(eu.idade ? [el('p', 'miudo', situacaoConversa())] : []), ...(eu.idade?.faixa && eu.idade.faixa !== 'adulto' ? [botao(eu.regra ? 'Meu responsável' : 'Convidar meu responsável', 'claro', () => telaResponsavel())] : []), ...(eu.cargo === 'moderador' ? [botao(eu.avisos?.denuncias ? `Moderação: ${eu.avisos.denuncias} para conferir` : 'Moderação', 'forte', () => painelDenuncias())] : []), ...(eu.apoio ? [botao('Apoie o jogo', 'claro', apoiar)] : []), ...(eu.cargo === 'administrador' ? [botao('Administração', 'forte', administracao)] : []), linha(...[eu.cargo === 'administrador' && perfil?.oficial_visivel !== undefined ? (() => { const b = botao('', 'claro', async () => { b.disabled = true; try { perfil.oficial_visivel = await S.mostrarOficial(!perfil.oficial_visivel); perfil.oficial = perfil.oficial_visivel; } catch { /* fica como estava */ } b.disabled = false; q(); }), q = () => { b.textContent = perfil.oficial_visivel ? 'Selo Oficial: aparece' : 'Selo Oficial: escondido'; }; q(); return b; })() : '', botao('Sair da conta', 'claro', sairDaConta)].filter(Boolean)), linha(botao('Minhas punições', 'claro', minhasPunicoes), ...(eu.cargo === 'administrador' ? [] : [botao('Apagar conta', 'claro', () => telaApagar())])), documentos()); mostrar('opcoes', .24, [topo('Opções', inicio), d]);
}
// a música do lobby toca enquanto ele está na tela e para quando a partida começa
{ const ver = () => (!lobby.hidden && eu ? Trilha.tocar('lobby') : Trilha.parar('lobby')); new MutationObserver(ver).observe(lobby, { attributes: true, attributeFilter: ['hidden'] }); setTimeout(ver, 0); }
// arrastar o dedo no vazio gira o personagem
let dedo = null;
lobby.addEventListener('pointerdown', (e) => { if (e.target !== lobby) return; dedo = { id: e.pointerId, x: pontoNaTela(e).x }; lobby.setPointerCapture(e.pointerId); girarVitrine(0, true); });
lobby.addEventListener('pointermove', (e) => { if (dedo?.id !== e.pointerId) return; const { x } = pontoNaTela(e); girarVitrine((x - dedo.x) * .012, true); dedo.x = x; });
for (const n of ['pointerup', 'pointercancel']) lobby.addEventListener(n, (e) => { if (dedo?.id === e.pointerId) { dedo = null; girarVitrine(0, false); } });

usarConta({ carga(t) { ultimaCarga = t; pintarCarga(); }, menu(aberto) { if (aberto && eu) inicio(); else if (!aberto) painel.hidden = lobby.hidden = true; } });
if (!S.pronto) telaAviso('Falta ligar o servidor', 'Preencha o arquivo config.js com o endereço e a chave pública do seu projeto Supabase.', 'Recarregar', () => location.reload());
else { const v = S.lerEndereco(); if (v === 'senha') telaNova(); else if (v === 'vencido') telaEntrar('Esse link venceu ou já foi usado. Peça outro.'); else if (S.temSessao()) abrir(); else telaEntrar(); }
