// Telas de conta (em pé, com teclado) e tela inicial (sempre deitada). O jogo (jogo.js) só avisa e obedece.
import { usarConta, entrarNaNave, escolher, pintarTraje, traje, abrirVitrine, fecharVitrine, girarVitrine, pontoNaTela, fotoDePreso, somLigado, trocarSom } from './jogo.js?v=261226114309';
import { CORES } from './trocaCor.js?v=261226114309';
import * as S from './servidor.js?v=261226114309';
const $ = (id) => document.getElementById(id), painel = $('conta'), lobby = $('lobby');
const el = (t, c = '', x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const moeda = (n) => n.toLocaleString('pt-BR');
const RECADO = {
  internet: 'Sem conexão. Confira a internet e tente de novo.', espere: 'Muitas tentativas. Espere alguns minutos e tente de novo.', emails: 'Muitos pedidos de e-mail agora. Tente de novo em uma hora.',
  errado: 'Gmail ou senha incorretos.', confirmar: 'Falta abrir o link que enviamos para o seu Gmail.', fraca: 'Senha fraca. Use pelo menos 8 caracteres, com letras e números.', mesma: 'Essa já é a sua senha. Escolha outra.',
  gmail: 'Esse Gmail não parece certo.', existe: 'Este Gmail já tem conta. Entre ou use "Esqueci a senha".', correio: 'O envio de e-mails do jogo ainda não foi configurado.', sessao: 'Sua entrada venceu. Entre de novo.',
  falta: 'O servidor do jogo ainda não está completo. Avise o administrador.', servidor: 'O servidor não respondeu direito. Tente de novo em instantes.', outro: 'Não deu certo. Tente de novo.',
  so_gmail: 'A conta precisa de um endereço @gmail.com.', gmail_usado: 'Este Gmail já está em outra conta.', sem_moedas: 'Moedas insuficientes.', fora_da_loja: 'Este personagem saiu da loja.', ja_tem: 'Você já tem este personagem.',
};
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
  tela('entrada', 'Criar conta', [formulario([campo('nick', 'Nick', NICK), campo('gmail', 'Gmail (só para recuperar a senha)', GMAIL), campo('senha', 'Senha (8 ou mais, com letras e números)', { ...SENHA, autocomplete: 'new-password' })], 'Criar conta', async ({ nick, gmail, senha }) => {
    nick = nick.trim(); gmail = gmail.trim();
    if (!nickBom(nick)) return REGRA_NICK; if (!S.gmailCerto(gmail)) return 'Use um endereço @gmail.com.'; if (!senhaBoa(senha)) return RECADO.fraca;
    if (!await S.nickLivre(nick)) return 'Esse nick já está em uso. Tente outro.';
    if (await S.criar(nick, gmail, senha)) return abrir();
    telaAviso('Confira seu Gmail', `Enviamos um link para ${gmail}. Abra o link para ativar a conta. Se não aparecer, olhe também no spam. Se esse Gmail já tinha conta, use "Esqueci a senha".`);
  }), linha(botao('Já tenho conta', 'claro', () => telaEntrar()))]);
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
async function sairDaConta() { tela('entrada', '', [el('p', 'explica', 'Saindo…')]); await S.sair(); telaEntrar(); }

// ---------- depois de entrar
async function abrir(nick) {
  tela('entrada', '', [el('p', 'explica', 'Entrando…')]);
  try {
    const d = await S.minhaConta(nick);
    if (d.erro === 'nick') return telaNick(d.valido); if (d.erro) { await S.sair(); return telaEntrar(RECADO[d.erro] ?? RECADO.outro); }
    eu = d; perfil = null; if (d.cor in CORES) pintarTraje(d.cor);
    S.meuPerfil().then((p) => { perfil = p; pintarAvatar(); }).catch(() => {});
    if (!d.meus.length) return personagens(); escolher(meu()); inicio();
  } catch (e) { if (e.tipo === 'sessao') return telaEntrar(RECADO.sessao); telaAviso('Não deu para entrar', texto(e), 'Tentar de novo', () => abrir(nick)); }
}
const meu = () => (eu.meus.includes(eu.personagem) ? eu.personagem : eu.meus[0]);
const nomeDe = (id) => eu.loja.find((x) => x.id === id)?.nome ?? id;
const lerFoto = () => { const [a, c, l] = (perfil?.foto || `${meu()}:${eu.cor}:0`).split(':'); return { animal: a, cor: c, lado: Number(l) || 0 }; };
const RISCO = { // desenhos de linha dos botões
  animais: 'M5 9.5a2 2.4 0 1 0 .01 0M9.5 5.5a2 2.4 0 1 0 .01 0M14.5 5.5a2 2.4 0 1 0 .01 0M19 9.5a2 2.4 0 1 0 .01 0M12 12c-3 0-5.5 3-5.5 5.2 0 3 3.300 2.300 5.500 2.300s5.500.7 5.500-2.300C17.500 15 15 12 12 12z',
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
const topo = (titulo, volta) => { const t = el('header'); if (volta) t.append(comIcone('voltar', 'Voltar', 'volta', volta)); t.append(el('h1', '', titulo), dinheiro()); return t; };
function pintarAvatar() { const b = lobby.querySelector('.avatar i'); if (!b || !eu?.meus.length) return; const f = lerFoto(); fotoDePreso(f.animal, f.cor, f.lado, eu.nick).then((u) => { b.style.backgroundImage = `url(${u})`; }).catch(() => {}); }

function inicio() {
  if (traje().animal !== meu()) escolher(meu()); if (traje().cor !== eu.cor && eu.cor in CORES) pintarTraje(eu.cor);
  const a = botao('', 'avatar', verPerfil), n = el('span'); n.append(el('b', '', eu.nick), el('small', '', 'Ver perfil')); a.append(el('i'), n);
  const t = el('header'); t.append(a, dinheiro(), comIcone('opcoes', 'Opções', 'opc', opcoes));
  const barra = el('nav'); barra.append(comIcone('animais', 'Personagens', '', personagens), comIcone('trajes', 'Trajes', '', trajes));
  const jogar = botao('Jogar', 'jogar', partidas);
  mostrar('inicio', .46, [t, barra, jogar]); pintarAvatar();
}
// só entram na lista os modos que já funcionam; Clássico e Rank chegam com o servidor da partida
const MODOS = [['Treino', 'Você e os bonecos, sem valer nada', () => { lobby.hidden = true; fecharVitrine(); entrarNaNave(); }]];
function partidas() {
  const l = el('div', 'modos'); for (const [nome, t, faz] of MODOS) { const b = botao('', 'modo', () => { if (!ultimaCarga) faz(); }); b.append(el('b', '', nome), el('span', '', t)); l.append(b); }
  mostrar('partidas', .24, [topo('Partidas', inicio), l, el('p', 'nota', 'Clássico e Rank entram aqui quando o servidor das partidas ficar pronto.')]);
}
let comprando = false;
function personagens() {
  const novo = !eu.meus.length, g = el('div', 'grade'), r = el('p', 'recado'), ok = botao('', 'forte', agir), lado = el('section', 'lateral'); r.setAttribute('role', 'alert'); confirmar = '';
  const diz = (t, dica) => { r.textContent = t; r.hidden = !t; r.classList.toggle('bom', !!dica); }, atual = () => traje().animal, daLoja = () => eu.loja.find((x) => x.id === atual());
  const pinta = () => {
    for (const b of g.children) b.setAttribute('aria-pressed', String(b.dataset.id === atual())); const p = daLoja(), tem = eu.meus.includes(atual());
    ok.disabled = comprando || !!ultimaCarga; ok.textContent = comprando ? 'Comprando…' : tem ? (atual() === meu() ? 'Em uso' : `Usar ${nomeDe(atual())}`) : !p ? 'Fora da loja' : confirmar === p.id ? `Confirmar: gastar ${moeda(p.preco)}` : `Comprar por ${moeda(p.preco)}`;
  };
  for (const p of [...eu.loja, ...eu.meus.filter((m) => !eu.loja.some((x) => x.id === m)).map((id) => ({ id, nome: id }))]) {
    const tem = eu.meus.includes(p.id), b = botao('', tem ? 'tem' : '', () => { confirmar = ''; if (!novo) diz(''); escolher(p.id); pinta(); }); b.dataset.id = p.id; b.append(el('b', '', p.nome), el('small', '', tem ? 'Seu' : moeda(p.preco))); if (!tem) b.lastChild.className = 'preco'; g.append(b);
  }
  async function agir() {
    if (comprando || ultimaCarga) return; const id = atual(), p = daLoja();
    if (eu.meus.includes(id)) { eu.personagem = id; S.usar(id, eu.cor).catch(() => {}); return inicio(); }
    if (!p) return; if (eu.moedas < p.preco) return diz(`Faltam ${moeda(p.preco - eu.moedas)} moedas para ${p.nome}.`); if (confirmar !== id) { confirmar = id; return pinta(); }
    comprando = true; pinta();
    try { const d = await S.comprar(id); if (d.erro) diz(RECADO[d.erro] ?? RECADO.outro); else { eu = d; comprando = false; return inicio(); } }
    catch (e) { if (e.tipo === 'sessao') { comprando = false; return telaEntrar(RECADO.sessao); } diz(texto(e)); }
    comprando = false; confirmar = ''; pinta();
  }
  lado.append(g, r, ok); mostrar('personagens', .24, [topo(novo ? 'Escolha seu primeiro personagem' : 'Personagens', novo ? null : inicio), lado]); aoCarregar = pinta; diz(novo ? 'Suas moedas dão para um. Toque em cada animal para ver de perto.' : '', true); pinta();
}
function trajes() {
  const g = el('div', 'cores'), lado = el('section', 'lateral'), ok = botao('Usar esta cor', 'forte', () => { eu.cor = traje().cor; S.usar(meu(), eu.cor).catch(() => {}); inicio(); }), pinta = () => { for (const b of g.children) b.setAttribute('aria-pressed', String(b.dataset.id === traje().cor)); };
  for (const [id, hex] of Object.entries(CORES)) { const b = botao('', '', () => { pintarTraje(id); pinta(); }); b.dataset.id = id; b.style.background = `#${hex.toString(16).padStart(6, '0')}`; b.setAttribute('aria-label', `Traje ${id}`); g.append(b); }
  lado.append(g, ok); mostrar('trajes', .24, [topo('Trajes', inicio), lado]); pinta();
}
function verPerfil() {
  const f = lerFoto(), foto = el('img', 'preso'), d = el('section', 'lateral'), dl = el('dl'); foto.alt = `Foto de ${eu.nick} segurando a placa com o nome`; const item = (a, b) => { const x = el('div'); x.append(el('dt', '', a), el('dd', '', b)); dl.append(x); };
  item('Personagens', `${eu.meus.length} de ${Math.max(eu.loja.length, eu.meus.length)}`); if (perfil?.desde) item('Na nave desde', new Date(perfil.desde).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })); if (eu.cargo !== 'jogador') item('Cargo', eu.cargo === 'administrador' ? 'Administrador' : 'Moderador');
  d.append(el('h2', '', eu.nick), dl, botao('Trocar foto', 'forte', trocarFoto)); mostrar('perfil', -.24, [topo('Perfil', inicio), foto, d]); fotoDePreso(f.animal, f.cor, f.lado, eu.nick).then((u) => { foto.src = u; }).catch(() => {});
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
function opcoes() {
  const d = el('section', 'lateral'), som = botao('', 'claro', () => { trocarSom(); p(); }), cheia = botao('', 'claro', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape').catch(() => {}); } } catch { /* aparelho sem tela cheia */ } p(); });
  const p = () => { som.textContent = somLigado() ? 'Som: ligado' : 'Som: desligado'; cheia.textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; }; p();
  d.append(som, document.fullscreenEnabled ? cheia : '', botao('Sair da conta', 'claro', sairDaConta)); mostrar('opcoes', .24, [topo('Opções', inicio), d]);
}
// arrastar o dedo no vazio gira o personagem
let dedo = null;
lobby.addEventListener('pointerdown', (e) => { if (e.target !== lobby) return; dedo = { id: e.pointerId, x: pontoNaTela(e).x }; lobby.setPointerCapture(e.pointerId); girarVitrine(0, true); });
lobby.addEventListener('pointermove', (e) => { if (dedo?.id !== e.pointerId) return; const { x } = pontoNaTela(e); girarVitrine((x - dedo.x) * .012, true); dedo.x = x; });
for (const n of ['pointerup', 'pointercancel']) lobby.addEventListener(n, (e) => { if (dedo?.id === e.pointerId) { dedo = null; girarVitrine(0, false); } });

usarConta({ carga(t) { ultimaCarga = t; pintarCarga(); }, menu(aberto) { if (aberto && eu) inicio(); else if (!aberto) painel.hidden = lobby.hidden = true; } });
if (!S.pronto) telaAviso('Falta ligar o servidor', 'Preencha o arquivo config.js com o endereço e a chave pública do seu projeto Supabase.', 'Recarregar', () => location.reload());
else { const v = S.lerEndereco(); if (v === 'senha') telaNova(); else if (v === 'vencido') telaEntrar('Esse link venceu ou já foi usado. Peça outro.'); else if (S.temSessao()) abrir(); else telaEntrar(); }
