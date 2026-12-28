// Clãs: criar, procurar, entrar, cargos, avisos prontos e o painel do administrador. As peças de tela vêm do conta.js.
import { logo, FORMAS, SIMBOLOS, TINTAS, PADRAO, partes } from './logo.js?v=261228134919';
import * as S from './servidor.js?v=261228134919';
export const FRASES = ['Vamos jogar hoje?', 'Bora de 5v5!', 'Estou no jogo agora', 'Hoje eu não consigo', 'Amanhã eu jogo', 'Falta um para o time', 'Bom jogo, pessoal!', 'Parabéns pela vitória!', 'Boas-vindas ao clã!', 'Obrigado!'];
export const RECADO_CLA = {
  cla_nome: 'O nome precisa de 3 a 16 letras ou números, sem símbolos.', cla_sigla: 'A sigla precisa de 2 a 4 letras ou números, sem acento.', cla_palavra: 'Esse nome ou sigla não pode. Escolha outro.', cla_nome_usado: 'Já existe um clã com esse nome.', cla_sigla_usada: 'Essa sigla já é de outro clã.',
  cla_ja: 'Você já está em um clã.', cla_ja_outro: 'Essa pessoa já entrou em outro clã.', cla_espera: 'Quem sai de um clã espera alguns dias para entrar em outro.', cla_sumiu: 'Esse clã não existe mais.', cla_cheio: 'Esse clã está cheio.', cla_pedidos: 'Você já pediu para entrar em 3 clãs. Cancele um antes.', cla_convite: 'Esse convite não existe ou foi trocado.',
  cla_cargo: 'O seu cargo não permite isso.', cla_capitaes: 'O clã já tem 3 capitães.', cla_confirma: 'Escreva o nome do clã igual para encerrar.', cla_calma: 'Espere um minuto para mandar outro aviso.', cla_suspenso: 'Sua conta está suspensa. Clãs ficam fechados até acabar.' };
const CARGO = { lider: 'Líder', capitao: 'Capitão', membro: 'Membro' };
export function criarCla({ el, botao, linha, topo, mostrar, moeda, aviso, tentar, duasVezes, texto, inicio, administracao, verOutro, telaEntrar, conta, pintarNumero }) {
  let m = null, aba = 'membros';
  const guarda = (n) => { m = n; const c = conta(); if (c && Number.isFinite(n.moedas)) c.moedas = n.moedas; pintarNumero?.(); return n; };
  const numero = () => (m?.cla?.pedidos?.length ?? 0), denuncias = () => m?.denuncias ?? 0;
  async function ler() { try { return guarda(await S.meuCla()); } catch { return null; } }
  const tela = (titulo, volta, ...p) => { const d = el('section', 'lateral largo claTela'); d.append(...p.filter(Boolean)); mostrar('ranking', .24, [topo(titulo, volta), d]); return d; };
  const campo = (dica, extra) => { const i = el('input'); Object.assign(i, { autocomplete: 'off', spellcheck: false, placeholder: dica, ...extra }); i.setAttribute('aria-label', dica); return i; };
  const nome = (c) => { const n = el('span', 'claNome'); n.append(el('b', '', c.nome), el('small', '', `[${c.sigla}] ${c.gente} de ${m?.v?.max ?? 30}`)); return n; };
  const faixa = (c, faz) => { const b = botao('', 'claLinha', faz); b.append(logo(c.logo), nome(c)); return b; };
  const erro = (d, e, sql) => { if (e.tipo === 'sessao') return telaEntrar('Sua entrada venceu. Entre de novo.'); d.replaceChildren(el('p', 'explica', e.tipo === 'falta' ? (sql ? 'Rode o arquivo clas.sql no Supabase.' : 'Os clãs chegam em breve.') : texto(e))); };

  async function abrir() {
    const d = tela('Clã', inicio, el('p', 'miudo', 'Carregando…')); if (m) pinta(); let n; try { n = guarda(await S.meuCla()); } catch (e) { if (!m || e.tipo === 'sessao') erro(d, e); return; } if (d.isConnected || document.querySelector('#lobby .claInicio')) pinta(n);
  }
  function pinta() { if (m.cla) meu(); else procurar(); }

  // ---------- sem clã: procurar, criar ou usar um convite
  function procurar(busca = '') {
    const [r, diz] = aviso(), f = el('form', 'claBusca'), i = campo('Nome ou sigla do clã', { maxLength: 16, value: busca }), b = el('button', '', 'Procurar'), l = el('div', 'claLista'), d = tela('Clã', inicio); d.classList.add('claInicio'); f.append(i, b); f.noValidate = true;
    const criar = botao(`Criar um clã (${moeda(m.v.custo)})`, 'forte', () => criarTela()), conv = botao('Tenho um convite', 'claro', () => convite()); d.append(linha(criar, conv), r, f, l);
    if (m.espera) { criar.disabled = conv.disabled = true; diz(`Você saiu de um clã. Pode entrar em outro a partir de ${new Date(m.espera).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}.`); }
    const busca_ = async () => { try { const n = await S.procurarClas(i.value.trim()); if (!l.isConnected) return; l.replaceChildren(...n.map((c) => { const x = faixa(c, () => umCla(c.id, () => procurar(i.value.trim()))); if (m.pedi.includes(c.id)) x.append(el('em', '', 'Pedido enviado')); return x; })); if (!n.length) l.append(el('p', 'miudo', i.value.trim() ? 'Nenhum clã com esse nome.' : 'Ainda não há clãs. Que tal criar o primeiro?')); } catch (e) { diz(texto(e)); } };
    f.addEventListener('submit', (e) => { e.preventDefault(); i.blur(); busca_(); }); busca_();
  }
  function convite() {
    const [r, diz] = aviso(), f = el('form', 'codigo'), i = campo('Código do convite', { maxLength: 9, autocapitalize: 'characters' }), b = el('button', 'forte', 'Entrar no clã'); f.noValidate = true; f.append(i, r, b);
    f.addEventListener('submit', async (e) => { e.preventDefault(); if (b.disabled) return; i.blur(); if (i.value.replace(/[^a-z0-9]/gi, '').length !== 6) return diz('O código tem 6 letras ou números.'); b.disabled = true; const n = await tentar(diz, () => S.entrarCla(i.value)); b.disabled = false; if (n) { guarda(n); aba = 'membros'; meu(); } });
    tela('Entrar com convite', () => procurar(), el('p', 'explica', 'Peça o código ao líder ou a um capitão do clã.'), f);
  }
  async function umCla(id, volta) {
    const d = tela('Clã', volta, el('p', 'miudo', 'Carregando…')); let c; try { c = await S.verCla(id); } catch (e) { return erro(d, e); } if (!d.isConnected) return; if (c.erro) return d.replaceChildren(el('p', 'explica', RECADO_CLA[c.erro] ?? 'Não deu certo. Tente de novo.'));
    const [r, diz] = aviso(), pedi = m && m.pedi.includes(c.id), cheio = c.gente >= (m?.v?.max ?? 30), entra = m && !m.cla && !m.espera ? botao(pedi ? 'Cancelar pedido' : cheio ? 'Clã cheio' : 'Pedir para entrar', pedi ? 'claro' : 'forte', async () => { entra.disabled = true; const n = await tentar(diz, () => S.pedirCla(c.id, !pedi)); entra.disabled = false; if (n) { guarda(n); umCla(id, volta); } }) : null; if (entra) entra.disabled = !pedi && cheio;
    const den = m?.cla?.id === c.id ? null : botao('Denunciar clã', 'claro', () => { const g = el('div', 'fichas'); for (const [k, t] of [['nome', 'Nome ofensivo'], ['sigla', 'Sigla ofensiva'], ['comportamento', 'Comportamento']]) g.append(botao(t, '', async () => { const n = await tentar(diz, () => S.denunciarCla(c.id, k)); if (n) { g.replaceWith(el('p', 'miudo', 'Denúncia enviada. A equipe vai conferir.')); } })); den.replaceWith(g); });
    d.replaceChildren(cabeca(c), r, ...[entra].filter(Boolean), gente(c.membros, (q) => verOutro(q.nick)), ...[den].filter(Boolean)); diz('');
  }
  const cabeca = (c) => { const x = el('div', 'claCabeca'); x.append(logo(c.logo, c.nome), nome(c)); return x; };
  const gente = (l, faz) => { const g = el('div', 'claLista gente'); for (const q of l) { const b = botao('', `claLinha ${q.cargo}`, () => faz(q)); b.append(el('b', '', q.nick), el('small', '', q.personagem ?? ''), el('em', '', CARGO[q.cargo])); g.append(b); } return g; };

  // ---------- montar o logo
  function editor(valor, mudou) {
    const v = partes(valor), d = el('div', 'claEditor'), ver = el('div', 'claVer'), lado = el('div', 'claOpcoes'), pintaE = () => { const t = v.join(':'); ver.replaceChildren(logo(t)); for (const b of lado.querySelectorAll('button')) { const [i, k] = b.dataset.q.split(',').map(Number); b.setAttribute('aria-pressed', String(v[i] === k)); if (i >= 2) b.disabled = v[5 - i] === k; else b.firstChild.replaceWith(logo(v.map((x, n) => (n === i ? k : x)).join(':'))); } mudou(t); };
    for (const [i, t, l] of [[0, 'Escudo', FORMAS], [1, 'Símbolo', SIMBOLOS], [2, 'Cor do fundo', TINTAS], [3, 'Cor do detalhe', TINTAS]]) { const g = el('div', i < 2 ? 'claDesenhos' : 'claCores'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', t); l.forEach(([n, c], k) => { const b = botao('', '', () => { v[i] = k; pintaE(); }); b.dataset.q = `${i},${k}`; b.setAttribute('aria-label', n); if (i < 2) b.append(el('i')); else b.style.background = c; g.append(b); }); lado.append(el('small', '', t), g); }
    d.append(ver, lado); pintaE(); return d;
  }
  function criarTela() {
    const [r, diz] = aviso(), n = campo('Nome do clã', { maxLength: 16 }), s = campo('Sigla (2 a 4)', { maxLength: 4, autocapitalize: 'characters' }), f = el('div', 'claDados'); let t = PADRAO, certo = false; const ok = botao('', 'forte', async () => {
      if (ok.disabled) return; diz(''); const nm = n.value.trim().replace(/\s+/g, ' '), sg = s.value.trim().toUpperCase(); if (nm.length < 3) return diz(RECADO_CLA.cla_nome); if (!/^[A-Z0-9]{2,4}$/.test(sg)) return diz(RECADO_CLA.cla_sigla); const falta = m.v.custo - conta().moedas; if (falta > 0) return diz(`Faltam ${moeda(falta)} moedas.`);
      if (!certo) { certo = true; ok.textContent = `Confirmar: ${nm} [${sg}] por ${moeda(m.v.custo)}`; return; } ok.disabled = true; const q = await tentar(diz, () => S.novoCla(nm, sg, t)); ok.disabled = false; volta(); if (q) { guarda(q); aba = 'membros'; meu(); } }), volta = () => { certo = false; ok.textContent = `Criar por ${moeda(m.v.custo)} moedas`; };
    for (const i of [n, s]) i.addEventListener('input', volta); s.addEventListener('input', () => { const x = s.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (x !== s.value) s.value = x; }); volta(); f.append(n, s); tela('Criar um clã', () => procurar(), f, editor(t, (x) => { t = x; volta(); }), r, ok);
  }

  // ---------- o meu clã
  function meu() {
    const c = m.cla, mando = c.cargo !== 'membro', d = tela('Clã', inicio), [r, diz] = aviso(), g = el('div', 'fichas claAbas'); d.classList.add('claInicio'); if (!mando && aba === 'pedidos') aba = 'membros';
    for (const [k, t] of [['membros', 'Membros'], ['avisos', 'Avisos'], ...(mando ? [['pedidos', c.pedidos.length ? `Entrada (${c.pedidos.length})` : 'Entrada']] : []), ['ajustes', 'Ajustes']]) { const b = botao(t, '', () => { aba = k; meu(); }); b.setAttribute('aria-pressed', String(aba === k)); g.append(b); }
    d.append(cabeca(c), g, r); const faz = async (b, q) => { if (b) b.disabled = true; const n = await tentar(diz, q); if (b) b.disabled = false; if (n) { guarda(n); if (d.isConnected) pinta(); } return n; };
    if (aba === 'membros') d.append(gente(c.membros, (q) => umMembro(q)));
    else if (aba === 'avisos') {
      const f = el('div', 'fichas'), l = el('div', 'claLista falas'); FRASES.forEach((t, i) => { const b = botao(t, '', () => faz(b, () => S.avisarCla(i))); f.append(b); }); for (const q of c.avisos) { const x = el('p'); x.append(el('b', '', q.nick), ` ${FRASES[q.f] ?? ''} `, el('small', '', new Date(q.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))); l.append(x); } if (!c.avisos.length) l.append(el('p', 'miudo', 'Nenhum aviso ainda. Toque em uma frase para mandar.')); d.append(f, l);
    } else if (aba === 'pedidos') {
      const l = el('div', 'claLista'), k = el('div', 'claConvite'), novo = botao('Trocar código', 'claro', () => {}); duasVezes(novo, 'Confirmar: trocar', () => faz(novo, () => S.conviteCla())); k.append(el('small', '', 'Código do convite'), el('b', 'sigla', c.convite), linha(botao('Mandar convite', 'forte', async () => { const t = `Entra no meu clã ${c.nome} no Crazy Factor! Código: ${c.convite}\n${location.origin}${location.pathname}`; try { if (navigator.share) return await navigator.share({ text: t }); await navigator.clipboard.writeText(t); diz('Convite copiado. Cole na conversa.', true); } catch (e) { if (e.name !== 'AbortError') diz('Passe o código para a pessoa.', true); } }), novo));
      for (const q of c.pedidos) { const x = el('div', 'claPede'), s = botao('Aceitar', 'forte', () => faz(s, () => S.decidirPedidoCla(q.nick, true))), n = botao('Recusar', 'claro', () => faz(n, () => S.decidirPedidoCla(q.nick, false))); x.append(botao(q.nick, 'nick', () => verOutro(q.nick)), s, n); l.append(x); } if (!c.pedidos.length) l.append(el('p', 'miudo', 'Ninguém pediu para entrar.')); d.append(l, k);
    } else {
      if (c.cargo === 'lider') d.append(botao(`Trocar o logo (${moeda(m.v.logo)})`, 'claro', () => trocarLogo())); const s = botao('Sair do clã', 'claro', () => {}); duasVezes(s, 'Confirmar: sair', () => faz(s, () => S.sairCla())); d.append(el('p', 'miudo', `${c.cargo === 'lider' && c.gente > 1 ? 'Se você sair, o capitão mais antigo vira líder. ' : c.gente === 1 ? 'Só tem você: se sair, o clã acaba. ' : ''}Depois de sair, você espera ${m.v.dias} dias para entrar em outro.`), s); if (c.cargo === 'lider' && c.gente > 1) d.append(botao('Encerrar o clã', 'claro', () => encerrar()));
    } diz('');
  }
  function umMembro(q) {
    const c = m.cla, eu = conta().nick; if (q.nick === eu || c.cargo === 'membro' || q.cargo === 'lider' || (c.cargo === 'capitao' && q.cargo !== 'membro')) return verOutro(q.nick); const [r, diz] = aviso(), faz = async (f) => { const n = await tentar(diz, f); if (n) { guarda(n); pinta(); } }, dv = (t, certeza, f) => duasVezes(botao(t, 'claro', () => {}), certeza, () => faz(f));
    tela(q.nick, meu, el('p', 'grande', q.nick), el('p', 'miudo', CARGO[q.cargo]), r, botao('Ver perfil', 'forte', () => verOutro(q.nick)), ...(c.cargo === 'lider' ? [q.cargo === 'membro' ? botao('Virar capitão', 'claro', () => faz(() => S.cargoCla(q.nick, 'capitao'))) : botao('Voltar a membro', 'claro', () => faz(() => S.cargoCla(q.nick, 'membro'))), dv('Passar a liderança', `Confirmar: ${q.nick} vira líder`, () => S.cargoCla(q.nick, 'lider'))] : []), dv('Tirar do clã', `Confirmar: tirar ${q.nick}`, () => S.tirarDoCla(q.nick)));
  }
  function trocarLogo() { const [r, diz] = aviso(); let t = m.cla.logo; const ok = botao('', 'forte', () => {}), nome_ = `Trocar por ${moeda(m.v.logo)} moedas`; ok.textContent = nome_; duasVezes(ok, 'Confirmar a troca', async () => { if (t === m.cla.logo) return diz('Escolha um logo diferente.'); const f = m.v.logo - conta().moedas; if (f > 0) return diz(`Faltam ${moeda(f)} moedas.`); const n = await tentar(diz, () => S.logoCla(t)); if (n) { guarda(n); meu(); } }); tela('Trocar o logo', meu, editor(t, (x) => { t = x; }), r, ok); }
  function encerrar() { const [r, diz] = aviso(), i = campo('Nome do clã', { maxLength: 16 }), b = botao('Encerrar para sempre', 'claro', async () => { b.disabled = true; const n = await tentar(diz, () => S.encerrarCla(i.value)); b.disabled = false; if (n) { guarda(n); pinta(); } }), f = el('div', 'claDados'); f.append(i); tela('Encerrar o clã', meu, el('p', 'explica', `Todos saem e o clã ${m.cla.nome} deixa de existir. Isso não tem volta, e as moedas não voltam.`), el('p', 'miudo', 'Para confirmar, escreva o nome do clã.'), f, r, b); }

  // ---------- administrador
  async function painel(dados, busca = '') {
    const l = el('div', 'claLista'), f = el('form', 'claBusca'), i = campo('Nome ou sigla do clã', { maxLength: 16, value: busca }), b = el('button', '', 'Procurar'), r = el('p', 'miudo', 'Carregando…'), d = tela('Clãs', administracao, r, f, l); f.append(i, b); f.noValidate = true; f.addEventListener('submit', (e) => { e.preventDefault(); painel(null, i.value.trim()); });
    let a = dados; try { a ??= await S.adminClas(busca); } catch (e) { return erro(d, e, true); } if (a.erro) { r.textContent = 'Só o administrador vê esta tela.'; return; } r.textContent = `${a.total} ${a.total === 1 ? 'clã' : 'clãs'}. Os denunciados aparecem primeiro.`; for (const c of a.lista) { const x = faixa(c, () => umAdmin(c)); if (c.denuncias) x.append(el('em', 'ruim', `${c.denuncias} ${c.denuncias === 1 ? 'denúncia' : 'denúncias'}`)); l.append(x); } if (!a.lista.length) l.append(el('p', 'miudo', 'Nenhum clã.'));
  }
  function umAdmin(c) {
    const [r, diz] = aviso(), M = { nome: 'nome', sigla: 'sigla', comportamento: 'comportamento' }, faz = async (acao, t) => { const n = await tentar(diz, () => S.adminCla(c.id, acao, t)); if (n) { ler(); painel(n); } }, dv = (t, certeza, a) => duasVezes(botao(t, 'claro', () => {}), certeza, () => faz(a)), troca = (dica, max, k) => { const f = el('form', 'claBusca'), i = campo(dica, { maxLength: max }), b = el('button', '', 'Trocar'); f.noValidate = true; f.append(i, b); f.addEventListener('submit', (e) => { e.preventDefault(); if (i.value.trim()) faz(k, i.value.trim()); }); return f; };
    tela('Clã', () => painel(), cabeca(c), el('p', 'miudo', `Líder: ${c.lider ?? 'nenhum'}.${c.denuncias ? ` Denunciado por ${c.motivos.map((x) => M[x]).join(' e ')}.` : ''}`), r, linha(botao('Ver membros', 'claro', () => umCla(c.id, () => umAdmin(c))), ...(c.denuncias ? [botao('Está tudo certo', 'claro', () => faz('nada'))] : [])), troca('Nome novo', 16, 'nome'), troca('Sigla nova', 4, 'sigla'), linha(dv('Tirar o líder', 'Confirmar: tirar', 'lider'), dv('Encerrar o clã', 'Confirmar: encerrar', 'encerrar')));
  }
  return { abrir, ler, painel, numero, denuncias, zerar() { m = null; aba = 'membros'; }, get meu() { return m?.cla ?? null; }, umCla };
}
// etiqueta com logo e sigla, para o perfil
export function etiqueta(c, faz) { const b = document.createElement('button'); b.type = 'button'; b.className = 'etiquetaCla'; b.setAttribute('aria-label', `Clã ${c.nome}`); const s = document.createElement('span'); s.textContent = c.sigla; b.append(logo(c.logo), s); b.addEventListener('click', faz); return b; }
