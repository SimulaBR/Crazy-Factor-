// Modo Corrida: progresso guardado na conta. As moedas da corrida são separadas das moedas do Crazy Factor.
import { vale, Falha } from './servidor.js?v=261229150840';
import { ENDERECO, CHAVE } from './config.js?v=261229150840';
const base = ENDERECO.trim().replace(/\/+$/, ''), chave = CHAVE.trim();
export async function rpc(nome, corpo = {}, vivo = false) {
  const token = await vale(); let r;
  try { r = await fetch(`${base}/rest/v1/rpc/${nome}`, { method: 'POST', headers: { apikey: chave, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(corpo), keepalive: vivo, ...(vivo ? {} : { signal: AbortSignal.timeout?.(20000) }) }); } catch { throw new Falha('internet'); }
  const d = await r.json().catch(() => null); if (r.ok) return d;
  throw new Falha(r.status === 401 ? 'sessao' : r.status === 404 || d?.code === 'PGRST202' ? 'falta' : 'servidor');
}
export const lerCorrida = () => rpc('corrida_ler');
export const guardarCorrida = (dados, n, vivo) => rpc('corrida_guardar', { p_dados: dados, p_n: n }, vivo);
export const abrirCorrida = (sim) => rpc('corrida_abrir', { p_sim: sim });
export const assinar = (k) => rpc('corrida_assinar', { p_k: k }), romper = () => rpc('corrida_romper');
export const criarConvite = () => rpc('corrida_convite'), testar = (c) => rpc('corrida_testar', { p_codigo: c });

// painel da equipe (administradores e moderadores): pedidos dos juízes, faltas graves e licenças
export const casos = () => rpc('corrida_casos'), decidir = (id, tirar) => rpc('corrida_decidir', { p_id: id, p_tirar: tirar }), licenca = (nick, dar = null) => rpc('corrida_licenca', { p_nick: nick, p_dar: dar });
