// Cartão de presente: a arte do jogo com o prêmio e o código escritos na hora
export const bonito = (c) => (c.length === 12 ? c.replace(/(.{4})(?=.)/g, '$1-') : c);
// cada faixa de valor tem a sua turma. Prêmio com personagem mostra só ele
export const TURMAS = [[30000, ['Ciclope', 'Lula', 'Gremlin', 'Ferrugem']], [20000, ['Gnomo', 'Ninja', 'Goblin', 'Anubis', 'Soldado']], [10000, ['Coruja', 'Jacare', 'Gosma']], [3001, ['Tartaruga', 'Quati', 'Raposa', 'Macaco', 'Texugo', 'Tatu']], [0, ['Castor', 'Pinguim', 'Guaxinim', 'Lemure', 'Furao', 'Ornitorrinco']]];
const turmaDe = (moedas) => TURMAS.find(([n]) => moedas >= n)[1];
const abertas = new Map();
const abrir = (src) => { if (!abertas.has(src)) abertas.set(src, new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { abertas.delete(src); erro(new Error('arte')); }; i.src = src; })); return abertas.get(src); };
export async function cartaoPresente({ codigo, moedas = 0, personagem = null, nome = '', premio, ate, site, varios, para }) { // devolve o canvas pronto
  const quem = personagem ? [personagem] : turmaDe(moedas), [fundo, ...l] = await Promise.all([abrir('modelos/presente.jpg'), ...quem.map((id) => abrir(`modelos/c_${id}.webp`))]);
  const c = document.createElement('canvas'), x = c.getContext('2d'), k = 1600 / 2576, letra = getComputedStyle(document.body).fontFamily || 'sans-serif'; c.width = 1600; c.height = 900; await document.fonts?.ready; x.drawImage(fundo, 0, 0, 1600, 900);
  const poe = (i, cx, pe, esc) => { const w = i.width * esc, h = i.height * esc, g = x.createRadialGradient(0, 0, 0, 0, 0, w * .5); g.addColorStop(0, '#06262ccc'); g.addColorStop(.55, '#06262c80'); g.addColorStop(1, '#06262c00'); x.save(); x.translate(cx, pe - h * .02); x.scale(1, .16); x.fillStyle = g; x.beginPath(); x.arc(0, 0, w * .5, 0, 7); x.fill(); x.restore(); x.drawImage(i, cx - w / 2, pe - h, w, h); };
  const escreve = (t, cx, cy, larg, tam, peso = 800) => { x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; do x.font = `${peso} ${tam}px ${letra}`; while (x.measureText(t).width > larg && (tam -= 1) > 10); x.fillText(t, cx * k, cy * k + tam * .04); return tam; };
  if (personagem) { poe(l[0], 262, 698, Math.min(.74, 385 / l[0].width)); x.lineJoin = 'round'; x.strokeStyle = '#10232c'; x.lineWidth = 18; let tam = 104; do x.font = `800 ${tam}px ${letra}`; while (x.measureText(nome).width > 620 && (tam -= 2) > 20); x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText(nome, 800, 520); x.fillStyle = '#fff'; x.fillText(nome, 800, 520); }
  else { const n = l.length, meio = (n - 1) / 2, passo = [0, 0, 0, 330, 292, 248, 214][n], ordem = l.map((_, i) => i).sort((a, b) => Math.abs(b - meio) - Math.abs(a - meio)); for (const i of ordem) { const d = Math.abs(i - meio) / Math.max(1, meio); poe(l[i], 800 + (i - meio) * passo, 696 - d * 34, .515 - d * .03); } } // quem está no meio fica à frente
  escreve(personagem ? (moedas ? `+ ${moedas.toLocaleString('pt-BR')} moedas` : 'Personagem novo') : premio, 917, 1266, 372, 78); escreve('Digite no jogo, em Resgatar', 1684, 1178, 318, 21, 600); escreve(bonito(codigo), 1684, 1241, 316, 40); escreve(para ? `Só para ${para}` : varios ? 'Uma vez por conta' : 'Vale para uma pessoa só', 1684, 1303, 318, 21, 600); escreve(`Jogue em ${site}  •  Válido até ${ate}`, 1288, 1392, 800, 25, 600); return c;
}
export async function mandarCartao(c, codigo, texto) { // compartilha no celular; no computador, baixa
  const b = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', .92)), f = new File([b], `presente-${codigo}.jpg`, { type: 'image/jpeg' });
  try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text: texto }); return 'Cartão enviado.'; } } catch (e) { if (e.name === 'AbortError') return ''; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); return 'Cartão salvo no aparelho.';
}
// Pix Copia e Cola com valor e número do pedido (padrão BR Code do Banco Central). Não fala com banco nenhum: só monta o texto
export function pixCopiaECola({ chave, nome, cidade, centavos, numero }) {
  const c = (id, v) => id + String(v.length).padStart(2, '0') + v, puro = (t, n) => t.normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').replace(/ +/g, ' ').trim().slice(0, n).trim().toUpperCase();
  const t = `${c('00', '01') + c('26', c('00', 'br.gov.bcb.pix') + c('01', chave)) + c('52', '0000') + c('53', '986') + (centavos ? c('54', (centavos / 100).toFixed(2)) : '') + c('58', 'BR') + c('59', puro(nome, 25)) + c('60', puro(cidade, 15)) + c('62', c('05', numero.replace(/[^A-Za-z0-9]/g, '')))}6304`;
  let r = 0xffff; for (const x of t) { r ^= x.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) r = (r & 0x8000 ? (r << 1) ^ 0x1021 : r << 1) & 0xffff; }
  return t + r.toString(16).toUpperCase().padStart(4, '0');
}
