// Desenhos dos selos: medalha redonda para missão, escudo para a equipe do jogo.
const NS = 'http://www.w3.org/2000/svg', f = (d, fill, mais = {}) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('fill', fill); for (const k in mais) p.setAttribute(k, mais[k]); return p; };
const METAL = [['#7c8a90', '#5b686e', '#c4ced1'], ['#c9793a', '#7a3f16', '#ffd9b5'], ['#c3ced4', '#66767f', '#ffffff'], ['#ffc53d', '#a86c08', '#fff3c4']]; // sem nível, bronze, prata, ouro
export const NIVEL = ['', 'bronze', 'prata', 'ouro'];
const RISCOS = { // desenho do meio, em uma grade de 48
  tarefas: 'M16 25l6 6 11-13', certos: 'M21 14a8 8 0 1 0 .01 0M27 28l7 7', elim: 'M32 13 20 27l3 3 11-13zM20 27l-5 5 3 3 5-5', vivo: 'M24 34C10 24 15 13 24 19c9-6 14 5 0 15z', pistas: 'M20 13h8M22 13v8l-7 12h18l-7-12v-8M18 28h12',
  fogos: 'M24 12c1 6 8 8 8 15a8 8 0 0 1-16 0c0-4 3-5 3-9 3 1 4 3 4 5 2-3 2-7 1-11z', consertos: 'M26 12 16 26h7l-2 10 11-15h-7z', corpos: 'M17 30c2-2 2-5 2-8a5 5 0 0 1 10 0c0 3 0 6 2 8zM22 33h4M24 14v2', partidas: 'M24 12l3.500 7.500 8 1-6 5.500 1.500 8L24 30l-7 4 1.500-8-6-5.500 8-1z',
};
const base = (nome) => { const s = document.createElementNS(NS, 'svg'), t = document.createElementNS(NS, 'title'); s.setAttribute('viewBox', '0 0 48 48'); s.setAttribute('role', 'img'); s.setAttribute('class', 'selo'); t.textContent = nome; s.append(t); return s; };
export function medalha(id, nivel, nome = '') {
  const [a, b, c] = METAL[nivel], s = base(nivel ? `${nome}, ${NIVEL[nivel]}` : nome); let d = ''; for (let i = 0; i < 24; i++) { const r = i % 2 ? 20.5 : 23, g = i * Math.PI / 12; d += `${i ? 'L' : 'M'}${(24 + Math.sin(g) * r).toFixed(1)} ${(24 - Math.cos(g) * r).toFixed(1)}`; }
  s.append(f(`${d}z`, b), f('M24 4.500a19.500 19.500 0 1 0 .01 0z', a), f('M24 8.500a15.500 15.500 0 1 0 .01 0z', nivel ? '#10232c' : '#3c4a51'), f(RISCOS[id] ?? '', 'none', { stroke: c, 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), f('M10.500 15A17.500 17.500 0 0 1 21 6.800', 'none', { stroke: c, 'stroke-width': 2, 'stroke-linecap': 'round', opacity: .8 })); return s;
}
export function oficial() {
  const s = base('Conta da equipe do Crazy Factor'); s.append(f('M24 1.500 44 8.500V24c0 12-9 19-20 23C13 43 4 36 4 24V8.500z', '#ffc53d'), f('M24 6 40 11.500V24c0 9.500-7 15-16 18.500C15 39 8 33.500 8 24V11.500z', '#0b7d82'), f('M24 10c4.500 5 5.500 10 5 16l5.500 5.500V36l-7-3h-7l-7 3v-4.500L19 26c-.5-6 .5-11 5-16z', '#f4f6f4'), f('M24 18.500a2.600 2.600 0 1 0 .01 0z', '#0b7d82'), f('M21.500 34h5L24 39.500z', '#ff8a1f')); return s;
}
