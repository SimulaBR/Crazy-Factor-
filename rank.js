// Nomes e contas do Rank. Quem soma e tira estrela é o banco; aqui só se escreve o resultado.
export const ELOS = ['Recruta', 'Tripulante', 'Engenheiro', 'Piloto', 'Comandante', 'Lenda da Nave'];
const ACIMA = [[201, 'Supremacia'], [151, 'Glória Galáctica'], [101, 'Mito'], [51, 'Lenda Viva'], [1, 'Lenda da Nave']];
export const CORES_ELO = ['#8a939a', '#2d9b4b', '#f08228', '#2f6fd0', '#8241c3', '#d72828'];
export function rankDe(t, md = null) { // { elo, nome, estrelas, de }
  if (md) { const r = rankDe(md - 1); return { ...r, estrelas: 5, md: md === 125 ? 10 : 5, para: ELOS[md / 25] }; }
  if (t >= 125) { const n = t - 124; return { elo: 5, nome: ACIMA.find(([m]) => n >= m)[1], estrelas: n, de: 0 }; }
  const elo = Math.floor(t / 25), r = t % 25; return { elo, nome: `${ELOS[elo]} ${5 - Math.floor(r / 5)}`, estrelas: r % 5, de: 5 };
}
import { simbolo } from './partida.js?v=261227120853';
export const imagem = (t, p = '') => `modelos/rank${simbolo(t)}${p}.webp`;
export const imagemTemporada = (n) => (n <= 10 ? `modelos/s${n}.webp` : '');
export const estrelas = (r) => (r.de ? '★'.repeat(r.estrelas) + '☆'.repeat(r.de - r.estrelas) : `★ ${r.estrelas}`);
export function contar(q) { // frase do fim da partida
  if (!q || q.t === undefined) return ''; const r = rankDe(q.t, q.md), era = rankDe(q.era), n = q.t - q.era, l = [];
  if (q.aviso === 'passou') l.push(`Você passou! Agora é ${r.nome}`); else if (q.aviso === 'abriu') l.push(`MD${r.md} aberta: ganhe ${r.md === 10 ? 6 : 3} de ${r.md} para virar ${r.para}`); else if (q.aviso === 'falhou') l.push(`A MD não deu. Você voltou para ${r.nome}`);
  else if (q.md) l.push(`MD${r.md}: ${q.md_v} ${q.md_v === 1 ? 'vitória' : 'vitórias'} e ${q.md_d} ${q.md_d === 1 ? 'derrota' : 'derrotas'}`);
  else if (q.salvou) l.push('A estrela de proteção segurou sua estrela'); else if (!n) l.push('Nenhuma estrela perdida'); else l.push(`${n > 0 ? `+${n}` : n} ${Math.abs(n) === 1 ? 'estrela' : 'estrelas'}${r.nome !== era.nome ? `: ${r.nome}` : ''}`);
  if (q.premio) l.push(`prêmio de ${q.premio.toLocaleString('pt-BR')} moedas`); return l.join(', ');
}
