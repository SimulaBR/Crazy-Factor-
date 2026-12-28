// Logo do clã: escudo, símbolo e duas cores, tudo desenhado em código. O texto guardado é "forma:símbolo:fundo:detalhe".
export const FORMAS = [
  ['Escudo', 'M50 5C62 12 76 15 90 15V48C90 72 73 87 50 96 27 87 10 72 10 48V15C24 15 38 12 50 5Z'],
  ['Círculo', 'M50 5A45 45 0 1 1 49.900 5Z'],
  ['Hexágono', 'M50 3 91 26.500V73.500L50 97 9 73.500V26.500Z'],
  ['Estandarte', 'M12 6H88V92L50 76 12 92Z'],
  ['Losango', 'M50 2 97 50 50 98 3 50Z'],
  ['Brasão', 'M14 8 32 14 50 6 68 14 86 8 92 34 84 66 50 96 16 66 8 34Z']];
const roda = (n, r1, r2, giro = 0) => { let s = ''; for (let i = 0; i < n * 2; i++) { const a = giro - Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r2 : r1; s += `${i ? 'L' : 'M'}${(12 + Math.cos(a) * r).toFixed(2)} ${(12 + Math.sin(a) * r).toFixed(2)}`; } return `${s}Z`; };
const dentes = () => { let s = ''; const n = 8; for (let i = 0; i < n; i++) for (const [d, r] of [[-.2, 8], [-.14, 10.700], [.14, 10.700], [.2, 8]]) { const a = i / n * Math.PI * 2 + d * 1.300; s += `${s ? 'L' : 'M'}${(12 + Math.cos(a) * r).toFixed(2)} ${(12 + Math.sin(a) * r).toFixed(2)}`; } return `${s}ZM12 8.200a3.800 3.800 0 1 0 .01 0Z`; };
export const SIMBOLOS = [
  ['Raio', 'M14 1 4 14H11L9 23 20 9H12.500Z'],
  ['Estrela', roda(5, 11, 4.600)],
  ['Pata', 'M12 11.500C8.500 11.500 5.500 15 5.500 18 5.500 21.500 9 21.500 12 20.500 15 21.500 18.500 21.500 18.500 18 18.500 15 15.500 11.500 12 11.500ZM4 8.500a2.200 3 0 1 0 .01 0ZM9 2.500a2.200 3.100 0 1 0 .01 0ZM15 2.500a2.200 3.100 0 1 0 .01 0ZM20 8.500a2.200 3 0 1 0 .01 0Z'],
  ['Coroa', 'M2 6 7.500 11 12 3 16.500 11 22 6 20 18H4ZM4 19.500H20V22H4Z'],
  ['Chama', 'M13 1C14 6 19.500 8.500 19.500 15 19.500 20 16 23 12 23S4.500 20 4.500 15C4.500 11.500 6.500 9.500 7.500 7 8.500 8.500 9 9.500 9.500 10.500 11.500 8 13 5 13 1ZM12 13C11 15 9 16 9 18.300 9 20 10.300 21.200 12 21.200S15 20 15 18.300C15 16 13 15 12 13Z'],
  ['Lua', 'M15.500 2A10.500 10.500 0 1 0 22 16.500 8.500 8.500 0 0 1 15.500 2Z'],
  ['Foguete', 'M12 1C15.500 4 16.500 8 16.500 12L20 16V20L15.500 18H8.500L4 20V16L7.500 12C7.500 8 8.500 4 12 1ZM12 7.200a2.200 2.200 0 1 0 .01 0ZM10 19H14L12 23.500Z'],
  ['Planeta', 'M12 5.500a6.500 6.500 0 0 1 6.400 5.400C21.500 11 23.500 9.500 22.800 8 22.300 7 20.500 6.800 18.200 7.300 23 5.500 25 7.500 23.500 10 21 14 12 18.500 6 19 1 19.500-.5 17 2.500 14 3.300 13.200 4.300 12.400 5.500 11.700A6.500 6.500 0 0 1 12 5.500ZM6.400 15.500C10.500 15 15.500 12.700 18.500 10.500L18.500 12A6.500 6.500 0 0 1 8 17.100Z'],
  ['Espada', 'M12 1 14.500 4V14H18V16.500H13.800V20.500A2 2 0 1 1 10.200 20.500V16.500H6V14H9.500V4Z'],
  ['Machado', 'M11 2H13.500V5.500C16 3.500 19 3 21.500 3.500 23 8 22 12.500 19 15.500 17.500 13.500 15.500 12.500 13.500 12.500V23H11V12.500L6 11V6.500L11 5.500Z'],
  ['Garra', 'M4 2C8 7 8.500 14 5 22 11 15 10.500 7 4 2ZM10.500 1C14.500 7 15 14.500 11.500 23 17.500 16 17 6.500 10.500 1ZM17 2C21 7 21.500 14 18 22 24 15 23.500 7 17 2Z'],
  ['Olho', 'M12 4C17.500 4 21.500 8 23.500 12 21.500 16 17.500 20 12 20S2.500 16 .5 12C2.500 8 6.500 4 12 4ZM12 7.300a4.700 4.700 0 1 0 .01 0ZM12 9.700a2.300 2.300 0 1 1-.01 0Z'],
  ['Cristal', 'M12 1 19 8 16 20 12 23 8 20 5 8ZM12 4.500 8 9 12 10.500 16 9ZM11 12.500 8 11.300 10 19 11 19.800ZM13 12.500 16 11.300 14 19 13 19.800Z'],
  ['Âncora', 'M12 1A3.200 3.200 0 0 1 13.500 7V9H17V11.500H13.500V19.800C16.500 19.300 18.500 17.500 19 15.500L17 16 20.500 11.500 23 16.500 21.200 16C20 20.500 16 23 12 23S4 20.500 2.800 16L1 16.500 3.500 11.500 7 16 5 15.500C5.500 17.500 7.500 19.300 10.500 19.800V11.500H7V9H10.500V7A3.200 3.200 0 0 1 12 1ZM12 3a1.200 1.200 0 1 0 .01 0Z'],
  ['Montanha', 'M1 21 8.500 7 12 12.500 15.500 4 23 21ZM15.500 8.500 13.800 13 15.500 12 17.400 13.300Z'],
  ['Folha', 'M21 2C22 13 17 20 8.500 19.500L5 23 3 21.500 6.500 17.500C3 9 9 3 21 2ZM17 6C12 8.500 9 12 7.800 16.200 11.500 14.500 15 11 17 6Z'],
  ['Engrenagem', dentes()],
  ['Órbita', 'M12 9a3 3 0 1 0 .01 0ZM12 1.500C15 1.500 17 6 17 12S15 22.500 12 22.500 7 18 7 12 9 1.500 12 1.500ZM12 3.700C10.500 3.700 9 7.300 9 12S10.500 20.300 12 20.300 15 16.700 15 12 13.500 3.700 12 3.700ZM1.500 12C1.500 9 6 7 12 7S22.500 9 22.500 12 18 17 12 17 1.500 15 1.500 12ZM3.700 12C3.700 13.500 7.300 15 12 15S20.300 13.500 20.300 12 16.700 9 12 9 3.700 10.500 3.700 12Z']];
export const TINTAS = [['Vermelho', '#d92f2f'], ['Laranja', '#ff8a1f'], ['Amarelo', '#ffc53d'], ['Verde', '#2f9e4f'], ['Turquesa', '#16a6a8'], ['Azul', '#2f6be0'], ['Marinho', '#1b2a55'], ['Roxo', '#7a4fd0'], ['Rosa', '#f26fb0'], ['Branco', '#f4f6f4'], ['Cinza', '#7d8b91'], ['Preto', '#161c20']];
export const PADRAO = '0:0:5:2';
export function partes(t) { const q = String(t ?? '').split(':').map(Number), bom = [FORMAS.length, SIMBOLOS.length, TINTAS.length, TINTAS.length].every((n, i) => Number.isInteger(q[i]) && q[i] >= 0 && q[i] < n) && q[2] !== q[3]; return bom ? q : partes(PADRAO); }
const N = 'http://www.w3.org/2000/svg', no = (n, a) => { const e = document.createElementNS(N, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
export function logo(t, nome = '') { // para as telas
  const [f, s, a, b] = partes(t), e = no('svg', { viewBox: '-3 -3 106 106', class: 'logocla' }), d = FORMAS[f][1]; if (nome) { e.setAttribute('role', 'img'); e.setAttribute('aria-label', `Logo do clã ${nome}`); } else e.setAttribute('aria-hidden', 'true');
  e.append(no('path', { d, fill: TINTAS[a][1], stroke: '#0b1218', 'stroke-width': 10, 'stroke-linejoin': 'round' }), no('path', { d, fill: TINTAS[a][1], stroke: TINTAS[b][1], 'stroke-width': 5, 'stroke-linejoin': 'round' }), no('path', { d: SIMBOLOS[s][1], fill: TINTAS[b][1], 'fill-rule': 'evenodd', transform: 'translate(24 21) scale(2.170)' })); return e;
}
export function pintarLogo(g, t, x, y, lado) { // para o chão e a mesa da arena, num quadro de pintura
  const [f, s, a, b] = partes(t); g.save(); g.translate(x, y); g.scale(lado / 106, lado / 106); g.translate(3, 3); const p = new Path2D(FORMAS[f][1]); g.lineJoin = 'round'; g.fillStyle = TINTAS[a][1]; g.strokeStyle = '#0b1218'; g.lineWidth = 10; g.stroke(p); g.fill(p); g.strokeStyle = TINTAS[b][1]; g.lineWidth = 5; g.stroke(p);
  g.translate(24, 21); g.scale(2.17, 2.17); g.fillStyle = TINTAS[b][1]; g.fill(new Path2D(SIMBOLOS[s][1]), 'evenodd'); g.restore();
}
