// Cartão de presente da Corrida: a arte, a tela do administrador e o resgate. Dá moedas da Corrida, separadas das do Crazy Factor.
import { rpc } from './corridaConta.js?v=261230130000';
const $ = (i) => document.getElementById(i), num = (n) => Number(n).toLocaleString('pt-BR'), limpo = (t) => String(t ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12), data = (t) => new Date(t).toLocaleDateString('pt-BR');
export const bonito = (c) => limpo(c).replace(/(.{4})(?=.)/g, '$1-');
const el = (t, x, c) => { const e = document.createElement(t); if (x != null) e.textContent = x; if (c) e.className = c; return e; }, bt = (x, f, c = 'opt') => { const b = el('button', x, c); b.type = 'button'; b.onclick = f; return b; };
const ERRO = { codigo: 'Esse código não existe. Confira as letras.', venceu: 'Esse cartão já venceu.', esgotado: 'Esse cartão já foi usado.', ja: 'Você já resgatou este cartão.', outro: 'Esse cartão é de outra pessoa.', cancelado: 'Esse cartão foi cancelado.', calma: 'Muitas tentativas. Espere uma hora.', cargo: 'Só o administrador pode fazer isso.', dados: 'Confira os números.' };
const falha = (e) => e?.tipo === 'internet' ? 'Sem internet. Tente de novo.' : e?.tipo === 'falta' ? 'Falta rodar o corrida-online.sql novo no Supabase.' : e?.tipo === 'sessao' ? 'Sua entrada venceu. Entre de novo no Crazy Factor.' : 'Não deu certo. Tente de novo.';

// ---------- resgate
export function resgate({ codigo = '', fechada = false } = {}) {
  const m = $('rgM'), i = $('rgC'), r = $('rgE'), ok = $('rgOk'); m.hidden = false; r.textContent = ''; ok.hidden = i.hidden = false; ok.disabled = false; i.value = bonito(codigo); $('rgT').textContent = 'Resgatar código';
  i.oninput = () => { const fim = i.selectionStart === i.value.length; if (fim) i.value = bonito(i.value); r.textContent = ''; };
  const sai = () => { m.hidden = true; }; $('rgX').onclick = sai;
  $('rgF').onsubmit = async (e) => {
    e.preventDefault(); const c = limpo(i.value); if (c.length !== 12) { r.textContent = 'O código tem 12 letras e números.'; return; } if (ok.disabled) return; ok.disabled = true; r.textContent = 'Conferindo…'; i.blur();
    let x; try { x = await rpc('corrida_resgatar', { p_codigo: c }); } catch (f) { r.textContent = falha(f); ok.disabled = false; return; }
    if (x?.erro) { r.textContent = ERRO[x.erro] ?? falha(); ok.disabled = false; return; }
    ok.hidden = i.hidden = true; $('rgT').textContent = `+${num(x.moedas)} moedas`;
    if (!fechada) { window.CORRIDA?.creditar?.(x.online); r.textContent = 'Já estão na sua conta da Corrida.'; }
    else if (x.aberta) { r.textContent = 'Já estão na sua conta, e a Corrida abriu para você.'; $('rgX').onclick = () => location.reload(); }
    else r.textContent = 'Estão guardadas na sua conta. Você usa quando a Corrida abrir.';
  };
}

// ---------- arte
let foto; const arte = () => foto ??= new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { foto = null; erro(new Error('arte')); }; i.src = 'modelos/corrida/cartao.jpg?v=261230130000'; });
export async function desenhar({ codigo, moedas, ate, para, usos }) {
  const f = await arte(); try { await Promise.all([document.fonts.load('800 40px "Saira Condensed"'), document.fonts.load('italic 800 40px "Saira Condensed"')]); } catch { /* usa a letra do aparelho */ }
  const c = document.createElement('canvas'), x = c.getContext('2d'), L = getComputedStyle(document.body).fontFamily, X = 1062, W = 482; c.width = 1600; c.height = 900; x.drawImage(f, 0, 0);
  const faixa = (d, cor) => { x.fillStyle = cor; x.beginPath(); x.moveTo(938 - d, 0); x.lineTo(1018 - d, 900); x.lineTo(1600, 900); x.lineTo(1600, 0); x.fill(); };
  faixa(26, '#f7b718'); faixa(16, '#17a3b0'); faixa(0, '#111418');
  const t = (s, y, tam, cor = '#fff', peso = '700', larg = W) => { x.fillStyle = cor; x.textBaseline = 'alphabetic'; do x.font = `${peso} ${tam}px ${L}`; while (x.measureText(s).width > larg && --tam > 12); x.fillText(s, X, y); };
  t('NEON APEX', 128, 92, '#fff', 'italic 800'); t('Grand Prix  •  Crazy Factor', 172, 34, '#aeb7bf');
  t('Cartão presente', 262, 46, '#f7b718', '800'); x.fillStyle = '#39414a'; x.fillRect(X, 288, W, 3);
  t(num(moedas), 432, 158, '#fff', '800'); t('moedas da Corrida', 486, 44, '#fff');
  x.fillStyle = '#fff'; x.fillRect(X, 536, W, 118); x.fillStyle = '#111418'; x.textAlign = 'center'; let z = 72; do x.font = `800 ${z}px ${L}`; while (x.measureText(bonito(codigo)).width > W - 40 && --z > 20); x.fillText(bonito(codigo), X + W / 2, 595 + z * .35); x.textAlign = 'left';
  t('Resgate na Loja da Corrida', 700, 34, '#fff'); t(para ? `Só para ${para}` : usos > 1 ? 'Uma vez por conta' : 'Vale para uma pessoa', 746, 34, '#f7b718');
  t(`Válido até ${ate}`, 792, 32, '#aeb7bf'); t(`${location.host}${location.pathname}`.replace(/corrida\.html$/, '').replace(/\/$/, ''), 838, 30, '#aeb7bf'); return c;
}
async function mandar(c, q, texto) {
  const b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', .92)), f = new File([b], `cartao-corrida-${q.codigo}.jpg`, { type: 'image/jpeg' });
  try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text: texto }); return 'Cartão enviado.'; } } catch (e) { if (e.name === 'AbortError') return ''; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); return 'Cartão salvo no aparelho.';
}

// ---------- administrador
const situacao = (q) => q.cancelado ? 'cancelado' : new Date(q.ate) < Date.now() ? 'venceu' : q.usados >= q.usos ? 'todo usado' : q.usados ? `${q.usados} de ${q.usos} usaram` : 'ninguém usou ainda';
export async function cartoes() {
  const m = $('gcM'), corpo = $('gcB'); m.hidden = false; $('gcX').onclick = () => { m.hidden = true; }; $('gcV').onclick = () => lista(); let d = null;
  const tela = (titulo, volta, ...l) => { $('gcT').textContent = titulo; $('gcV').hidden = !volta; corpo.replaceChildren(...l); m.firstElementChild.scrollTop = 0; };
  const lista = async (novo) => {
    if (novo) d = novo; else { tela('Cartões', false, el('p', 'Carregando…')); try { d = await rpc('corrida_cartoes'); if (d?.erro) throw 0; } catch (e) { return tela('Cartões', false, el('p', falha(e))); } }
    tela('Cartões', false, bt('Criar cartão', criar, 'go'), ...(d.lista.length ? d.lista.map((q) => { const i = el('div', null, 'eqi'), t = el('div'); t.append(el('b', `${num(q.moedas)} moedas${q.para ? `, para ${q.para}` : ''}`), el('small', `${bonito(q.codigo)}, ${situacao(q)}${q.nota ? `. ${q.nota}` : ''}`)); i.append(t, bt('Ver', () => um(q))); return i; }) : [el('p', 'Nenhum cartão criado.')]));
  };
  const criar = () => {
    const f = el('form', null, 'gcf'), campo = (nome, o) => { const l = el('label', nome), i = el('input'); Object.assign(i, { autocomplete: 'off', ...o }); l.append(i); f.append(l); return i; }, n = (min, max, value) => ({ type: 'number', inputMode: 'numeric', min, max, step: 1, value, required: true });
    const mo = campo('Moedas da Corrida', n(1, 100000, 5000)), us = campo('Quantas pessoas', n(1, 1000, 1)), di = campo('Vale por quantos dias', n(1, 365, 30)), pa = campo('Só para o nick', { maxLength: 12, placeholder: 'Opcional', autocapitalize: 'none' }), no = campo('Anotação só sua', { maxLength: 60, placeholder: 'Opcional' });
    const e = el('label', null, 'gce'), en = el('input'); en.type = 'checkbox'; en.checked = true; e.append(en, ' Quem resgatar já pode correr, mesmo com a Corrida fechada'); if (!d.todos) f.append(e);
    const r = el('p'), ok = el('button', 'Criar cartão', 'go'); r.setAttribute('role', 'status'); f.append(r, ok); f.noValidate = true; pa.oninput = () => { us.disabled = !!pa.value.trim(); if (us.disabled) us.value = 1; };
    f.onsubmit = async (ev) => { ev.preventDefault(); const v = [mo, us, di].map((i) => Number(i.value)); if (!v.every((q, k) => Number.isInteger(q) && q >= 1 && q <= [100000, 1000, 365][k])) { r.textContent = 'Moedas até 100.000, pessoas até 1.000 e dias até 365.'; return; } if (ok.disabled) return; ok.disabled = true; r.textContent = 'Criando…';
      try { const x = await rpc('corrida_cartao_criar', { p_moedas: v[0], p_usos: v[1], p_dias: v[2], p_para: pa.value.trim() || null, p_nota: no.value.trim() || null, p_entra: !d.todos && en.checked }); if (x?.erro) { r.textContent = ERRO[x.erro] ?? falha(); ok.disabled = false; return; } d = x; um(x.lista.find((q) => q.id === x.novo)); } catch (y) { r.textContent = falha(y); ok.disabled = false; } };
    tela('Criar cartão', true, f);
  };
  const um = (q) => {
    const foto_ = el('div', 'Montando o cartão…', 'gci'), r = el('p'), vale = !q.cancelado && new Date(q.ate) > Date.now() && q.usados < q.usos, u = `${location.origin}${location.pathname}?cartao=${q.codigo}`; r.setAttribute('role', 'status'); let c = null, certo = false;
    const texto = `Presente da Corrida do Crazy Factor: ${num(q.moedas)} moedas! Código: ${bonito(q.codigo)}. Entre na sua conta e resgate aqui: ${u} (vale até ${data(q.ate)})`;
    const envia = bt('Enviar cartão', async () => { if (c) r.textContent = await mandar(c, q, texto); }, 'go'), copia = bt('Copiar texto', async () => { try { await navigator.clipboard.writeText(texto); r.textContent = 'Texto copiado.'; } catch { prompt('Copie:', texto); } }), tira = bt('Cancelar cartão', async () => { if (!certo) { certo = true; tira.textContent = 'Confirmar?'; setTimeout(() => { certo = false; tira.textContent = 'Cancelar cartão'; }, 4000); return; } tira.disabled = true; try { const x = await rpc('corrida_cartao_cancelar', { p_id: q.id }); if (x?.erro) throw 0; lista(x); } catch (y) { r.textContent = falha(y); tira.disabled = false; } });
    const l = el('div', null, 'row'); l.append(copia, tira); const quem = q.quem.length ? [el('h3', 'Quem resgatou'), el('p', q.quem.map((z) => `${z.nick ?? 'Conta apagada'} (${data(z.em)})`).join(', '))] : []; envia.disabled = true;
    const lado = el('div'); lado.append(el('p', `${q.para ? `Só para ${q.para}. ` : ''}${situacao(q)[0].toUpperCase()}${situacao(q).slice(1)}. Vale até ${data(q.ate)}.${q.entra ? ' Libera a entrada na Corrida.' : ''}`), ...(vale ? [envia, l] : []), r, ...quem); const d2 = el('div', null, 'gcu'); d2.append(foto_, lado); tela(`${num(q.moedas)} moedas`, true, d2);
    desenhar({ codigo: q.codigo, moedas: q.moedas, ate: data(q.ate), para: q.para, usos: q.usos }).then((k) => { c = k; envia.disabled = false; foto_.replaceChildren(k); }).catch(() => { foto_.textContent = 'A imagem não abriu. Confira a internet.'; });
  };
  lista();
}
