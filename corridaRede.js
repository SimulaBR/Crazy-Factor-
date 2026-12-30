// Ligação da corrida com o servidor das partidas: a portaria (grupo e fila) e a sala (a corrida em si).
import { vale } from './servidor.js?v=261229150840';
import { SALAS } from './salas.js?v=261229150840';
const base = SALAS.trim().replace(/\/+$/, '').replace(/^http/, 'ws'), VERSAO = 10;
export const temRede = /^wss?:\/\//.test(base);
function fio(rota, { abriu, chegou, caiu }) {
  const w = new WebSocket(base + rota); let ouvi = Date.now(), vivo = true;
  const fim = (c) => { if (!vivo) return; vivo = false; clearInterval(t); caiu(c); }, t = setInterval(() => { if (Date.now() - ouvi > 25000) { fim(0); w.close(); } else if (w.readyState === 1) w.send('{"t":"p"}'); }, 10000);
  w.onopen = () => { ouvi = Date.now(); abriu(); }; w.onmessage = (e) => { ouvi = Date.now(); if (typeof e.data !== 'string') return; let d; try { d = JSON.parse(e.data); } catch { return; } if (d?.t !== 'p' && vivo) chegou(d); }; w.onclose = (e) => fim(e.code); w.onerror = () => {};
  return { mandar(o) { if (w.readyState === 1 && w.bufferedAmount < 20000) { w.send(JSON.stringify(o)); return true; } return false; }, fechar() { if (!vivo) return; vivo = false; clearInterval(t); w.close(); } };
}
const ERRO = { sessao: 'Entre de novo na sua conta.', conta: 'Termine a sua conta no Crazy Factor.', outro: 'Sua conta foi aberta em outro lugar.', pausa: 'Sua conta está em pausa.', codigo: 'Esse código não existe ou venceu.', cheio: 'Esse grupo está cheio.', buscando: 'Esse grupo já está procurando corrida.', lider: 'Só quem criou o grupo pode procurar.', versao: 'Alguém do grupo ainda não abriu a Corrida.', ilha: 'O online está fechado agora.', quarteto: 'O grupo é grande demais.', grupao: 'O grupo é grande demais.', correndo: 'A corrida do campeonato já começou.', prontos: 'Precisa de pelo menos mais um piloto pronto.', poucos: 'Chame pelo menos mais uma pessoa para a sala de amigos.', servidor: 'O servidor não respondeu. Tente de novo.' };
const camp = (c) => c && { ...c, ate: Date.now() + c.falta * 1000 };
export function criarRede() {
  let p = null, vez = 0, tentou = 0, s = null, sala = null, tentouS = 0, desde = 0;
  const R = { passo: 'fora', grupo: { c: '', l: [] }, fila: null, volta: null, recado: '', aoMudar: null, aoPacote: null, aoFim: null, aoPago: null };
  const diz = () => R.aoMudar?.(), mudar = (x) => { R.passo = x; diz(); };
  // ---------- portaria
  R.ligar = async () => {
    if (p || R.passo === 'sala') return; const eu = ++vez; mudar('ligando'); let token; try { token = await vale(); } catch { R.recado = ERRO.sessao; return mudar('fora'); } if (eu !== vez) return;
    p = fio('/portaria', {
      abriu: () => p.mandar({ t: 'oi', token, g: R.grupo.c, mp: VERSAO }),
      chegou: (d) => {
        if (d.t === 'pronto') { tentou = 0; R.recado = ''; if (R.passo === 'ligando') R.passo = 'pronto'; p.mandar({ t: 'livre' }); }
        else if (d.t === 'grupo') R.grupo = { c: d.c ?? '', lider: !!d.lider, op: d.op ?? null, pm: d.pm ?? null, tv: d.tv ?? '', cp: camp(d.cp), l: d.l ?? [] };
        else if (d.t === 'fila') { R.passo = 'fila'; const h = Date.now(); R.fila = { ...d, ate: h + d.falta * 1000, desde: h - d.ha * 1000 }; } else if (d.t === 'parou') { R.passo = 'pronto'; R.fila = null; }
        else if (d.t === 'volta') R.volta = { sala: d.sala, b: d.b }; else if (d.t === 'sala') return entrarSala(d);
        else if (d.t === 'erro') { R.recado = ERRO[d.e] ?? ERRO.servidor; if (['sessao', 'conta', 'outro', 'pausa'].includes(d.e)) { p?.fechar(); p = null; vez++; R.passo = 'fora'; } }
        diz();
      },
      caiu: () => { p = null; if (eu !== vez || R.passo === 'sala') return; R.fila = null; if (++tentou > 5) { R.recado = ERRO.servidor; return mudar('fora'); } mudar('ligando'); setTimeout(() => { if (eu === vez && !p) R.ligar(); }, Math.min(8000, 600 * 2 ** tentou)); },
    });
  };
  R.motor = async () => { if (!p) return; try { p?.mandar({ t: 'motor', token: await vale() }); } catch { /* confere na próxima entrada */ } }; // comprou motor: a portaria olha a conta de novo
  R.desligar = () => { vez++; p?.fechar(); p = null; if (R.passo !== 'sala') R.passo = 'fora'; };
  const manda = (o) => { R.recado = ''; if (!p?.mandar(o)) { R.recado = 'Ligando ao servidor…'; R.ligar(); } diz(); };
  R.buscar = () => { R.volta = null; manda({ t: 'buscar', m: 'corrida', n: 0 }); }; R.parar = () => manda({ t: 'parar' }); R.ja = () => manda({ t: 'ja' });
  R.pronto = (on) => manda({ t: 'pronto', on: on ? 1 : 0 }); R.tv = (on) => manda({ t: 'tv', on: on ? 1 : 0 }); R.juiz = (n) => manda({ t: 'juiz', n }); R.premio = (v) => manda({ t: 'premio', v }); R.encerrar = () => manda({ t: 'encerrar' }); R.opcoes = (o) => manda({ t: 'opcoes', ...o }); R.criar = () => manda({ t: 'criar' }); R.entrar = (c) => manda({ t: 'entrar', c }); R.sairGrupo = () => { R.grupo = { c: '', l: [] }; manda({ t: 'sair' }); };
  setInterval(() => { const f = R.fila; if (R.passo === 'pronto' && R.grupo.cp && !R.grupo.cp.fim) return diz(); if (R.passo !== 'fila' || !f) return; f.falta = Math.max(0, Math.ceil((f.ate - Date.now()) / 1000)); f.ha = Math.round((Date.now() - f.desde) / 1000); diz(); }, 1000);
  // ---------- sala
  function entrarSala(d) { sala = { sala: d.sala, b: d.b }; R.volta = null; R.fila = null; tentouS = 0; desde = 0; R.passo = 'sala'; vez++; p?.fechar(); p = null; ligarSala(); diz(); }
  R.voltar = () => { if (R.volta) entrarSala(R.volta); };
  function ligarSala() {
    const minha = sala; s = fio(`/sala/${minha.sala}`, {
      abriu: () => s?.mandar({ t: 'oi', b: minha.b }),
      chegou: (d) => { if (d.t === 'eu') { tentouS = 0; desde = 0; R.meu = d.id; R.caiu = false; R.aoEntrar?.(); } else if (d.t === 'q') R.aoPacote?.(d); else if (d.t === 'gravada') R.aoPago?.(d); else if (d.t === 'camp') { R.grupo = { ...R.grupo, cp: camp(d.cp) }; R.aoCamp?.(); } },
      caiu: (c) => { s = null; if (sala !== minha) return; if ([4000, 4001, 4003, 4004, 4005].includes(c) || Date.now() - (desde ||= Date.now()) > 110000) { sala = null; return R.aoFim?.(c === 4001 ? 'outro' : c === 4005 || c === 4004 ? 'acabou' : 'internet'); } R.caiu = true; R.aoCaiu?.(); setTimeout(() => { if (sala === minha && !s) ligarSala(); }, Math.min(4000, 400 * 2 ** ++tentouS)); },
    });
  }
  R.enviar = (d) => s?.mandar({ t: 'e', d }) ?? false;
  R.sairSala = (abandona) => { const f = s; if (abandona) f?.mandar({ t: 'sair' }); sala = null; s = null; R.meu = ''; R.passo = 'fora'; setTimeout(() => f?.fechar(), 300); };
  return R;
}

// Transmissão: abre sem conta, só com o link. Espera na portaria e acompanha cada corrida do grupo.
export function criarTv(codigo) {
  let p = null, s = null, sala = '', velha = '', tent = 0;
  const R = { tv: true, passo: 'tv', grupo: { c: '', l: [], cp: null }, fila: null, volta: null, recado: '', meu: 'tv', enviar: () => false, buscar() {}, parar() {}, sairSala() {}, desligar() {} };
  const espera = () => { if (p || s || R.fim) return; p = fio(`/ver/${codigo}`, { abriu: () => { tent = 0; R.recado = ''; R.aoEspera?.(); }, chegou: (d) => { if (d.t === 'tvfim') { R.fim = true; R.recado = 'A transmissão foi encerrada.'; } if (d.t === 'tv') { R.grupo.cp = camp(d.cp); if (d.sala && d.sala !== velha) return assiste(d.sala); } R.aoEspera?.(); }, caiu: (c) => { p = null; if (c === 4000) { R.fim = true; R.recado = 'A transmissão foi encerrada.'; R.aoEspera?.(); } if (s || R.fim) return; if (++tent > 2) R.recado = 'Este link não está transmitindo agora, ou já tem 10 pessoas assistindo.'; R.aoEspera?.(); setTimeout(espera, Math.min(30000, 2000 * 2 ** tent)); } }); };
  const assiste = (id) => { sala = id; let teve = false; p?.fechar(); p = null; s = fio(`/assistir/${id}/${codigo}`, { abriu() {}, chegou: (d) => { if (d.t === 'q') { if (!teve) { teve = true; R.aoEntrarTv?.(); } R.aoPacote?.(d); } }, caiu: (c) => { s = null; if (c === 4005 || !teve || ++tent > 6) { velha = id; tent = 0; if (teve) R.aoAcabar?.(); return espera(); } setTimeout(() => assiste(id), 1500); } }); };
  R.deixar = () => { if (!s) return; velha = sala; const f = s; s = null; f.fechar(); tent = 0; R.aoAcabar?.(); espera(); }; // mostrou o resultado: volta para a espera
  R.ligar = espera; return R;
}
