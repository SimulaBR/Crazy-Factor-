// O campo da bandeira cósmica: três pisos, pontes, rampas e o tanque de água. O celular e o servidor usam este mesmo arquivo.
export const LX = 55, LZ = 32, CANTO = 12, RAIO = .45, DEGRAU = .5, CORPO = 1.8, BASES = [{ x: -47, z: 0, y: .8 }, { x: 47, z: 0, y: .8 }];
export const AGUA = { x: 11, z: 9, nivel: -.5, nado: -.95, fundo: -3.4 }; // meia largura e meia profundidade, no meio do campo
// sólidos: retângulo, base e topo. Rampa: `e` diz o eixo, `h0` e `h1` a altura em cada ponta
export const SOLIDOS = [];
const poe = (x0, x1, z0, z1, b, h, t, r) => { const v = new Set(); for (const i of [1, -1]) for (const j of [1, -1]) { const [a, c] = i > 0 ? [x0, x1] : [-x1, -x0], [d, f] = j > 0 ? [z0, z1] : [-z1, -z0], vira = r && (r.e === 'x' ? i < 0 : j < 0), k = `${a},${d}`; if (v.has(k)) continue; v.add(k); SOLIDOS.push({ x0: a, x1: c, z0: d, z1: f, b, h, t, ...(r ? { e: r.e, h0: vira ? r.h1 : r.h0, h1: vira ? r.h0 : r.h1 } : {}) }); } };
const rampa = (x0, x1, z0, z1, b, e, h0, h1) => poe(x0, x1, z0, z1, b, Math.max(h0, h1), 'rampa', { e, h0, h1 }), laje = (x0, x1, z0, z1, h, t = 'laje') => poe(x0, x1, z0, z1, h - .4, h, t), caixa = (x, z, a, c, h, b = 0, t = 'caixa') => poe(x - a, x + a, z - c, z + c, b, b + h, t);
const P2 = 3.2, P3 = 6.4;
poe(41, 52, -6, 6, 0, .8, 'base'); rampa(37, 41, -4, 4, 0, 'x', 0, .8); rampa(43, 49, 6, 10, 0, 'z', .8, 0); // bases
laje(-15, 15, -1.7, 1.7, P2, 'ponte'); laje(-4.5, 4.5, 1.7, 4.5, P2, 'ponte'); rampa(15, 25, -1.7, 1.7, 0, 'x', P2, 0); // ponte do meio, por cima da água
laje(-16, 16, 16, 25, P2); rampa(16, 26, 19, 23, 0, 'x', P2, 0); // prédio dos lados
laje(-6, 6, 16, 25, P3, 'alto'); rampa(6, 15, 21, 25, P2, 'x', P3, P2); laje(-1.7, 1.7, 0, 16, P3, 'alto'); // terceiro piso, atravessa o campo
laje(32, 40, 12, 20, P2); rampa(34, 37, 3, 12, 0, 'z', 0, P2); laje(16, 32, 16, 18, P2, 'ponte'); // torre e passarela
for (const [x, z] of [[14.8, 16.8], [5.4, 17.2], [5.4, 24.4], [14.8, 24.4], [33, 12.9], [39.2, 12.9], [33, 19.2], [39.2, 19.2]]) caixa(x, z, .5, .5, P2 - .4, 0, 'pilar'); caixa(3.9, 3.9, .45, .45, P2 - .4 - AGUA.fundo, AGUA.fundo, 'pilar'); caixa(0, 12.3, .6, .6, P3 - .4, 0, 'pilar'); caixa(0, 16.9, .5, .4, P3 - P2 - .4, P2, 'pilar');
caixa(18.500, 6.4, 1.4, .7, 1.7); caixa(24, 11.6, .8, 1.6, 1.7); caixa(30, 6.4, 1.5, .75, 1.7); caixa(13.2, 12.4, 1.5, .5, 1.3, 0, 'barra'); caixa(22, 28, 1.5, .8, 1.7); caixa(9, 28.6, .9, .9, 1.9); caixa(35.500, 25, 1.6, .8, 1.7); caixa(46.5, 17, .8, 1.6, 1.7); caixa(30, 0, .6, 1.5, 1.7); caixa(28.4, 25.6, .7, .7, 1.5); caixa(0, 28, 1.8, .6, 1.4, 0, 'barra');
caixa(10, 18.3, 1, .4, 1.15, P2, 'barra'); caixa(3.6, 3.7, .6, .5, 1.1, P2, 'barra'); caixa(36.8, 17.4, 1.1, .4, 1.15, P2, 'barra'); caixa(4, 19, .9, .4, 1.15, P3, 'barra');

const lim = (v, a, b) => (v < a ? a : v > b ? b : v), topo = (s, x, z) => (s.e ? s.h0 + (s.h1 - s.h0) * (s.e === 'x' ? (lim(x, s.x0, s.x1) - s.x0) / (s.x1 - s.x0) : (lim(z, s.z0, s.z1) - s.z0) / (s.z1 - s.z0)) : s.h), dist2 = (s, x, z) => { const a = x < s.x0 ? s.x0 - x : x > s.x1 ? x - s.x1 : 0, b = z < s.z0 ? s.z0 - z : z > s.z1 ? z - s.z1 : 0; return a * a + b * b; };
// quadras de 4 metros, para olhar só o que está perto
const Q = 4, QX = Math.ceil(LX * 2 / Q) + 1, QZ = Math.ceil(LZ * 2 / Q) + 1, quadras = Array.from({ length: QX * QZ }, (_, k) => { const x = (k % QX) * Q - LX, z = ((k / QX) | 0) * Q - LZ; return SOLIDOS.filter((s) => s.x1 > x - .8 && s.x0 < x + Q + .8 && s.z1 > z - .8 && s.z0 < z + Q + .8); }), em = (x, z) => quadras[lim(((z + LZ) / Q) | 0, 0, QZ - 1) * QX + lim(((x + LX) / Q) | 0, 0, QX - 1)];
const noPoco = (x, z) => Math.abs(x) < AGUA.x && Math.abs(z) < AGUA.z;
export const naAgua = (p) => p.y < -.4 && noPoco(p.x, p.z);
// o chão de quem está na altura y: o piso mais alto que dá para pisar
export const altura = (x, z, y = .1) => { let h = noPoco(x, z) ? AGUA.nado : 0; for (const s of em(x, z)) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) { const t = topo(s, x, z); if (t <= y + DEGRAU && t > h) h = t; } return h; };
// laje por cima da cabeça, para a câmera não atravessar
export const teto = (x, z, y) => { let t = 99; for (const s of em(x, z)) if (s.b > y + 1.2 && s.b < t && !s.e && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) t = s.b; return t; };
const fora = (x, z, f) => Math.abs(x) > LX - f || Math.abs(z) > LZ - f || Math.abs(x) + Math.abs(z) > LX + LZ - CANTO - f * 1.4;
export const solidoEm = (x, z, y, f = RAIO) => fora(x, z, f) || em(x, z).some((s) => s.b < y + CORPO && dist2(s, x, z) < f * f - 1e-9 && topo(s, x, z) > y + DEGRAU) || (y < -.4 && noPoco(x, z) && (Math.abs(x) > AGUA.x - f || Math.abs(z) > AGUA.z - f));
// encostado em algo por cair do lado: só pode ir para longe dele
function pode(p, x, z, f = RAIO) {
  if (fora(x, z, f)) return false; const y = p.y; for (const s of em(x, z)) { if (s.b >= y + CORPO) continue; const d = dist2(s, x, z); if (d < f * f - 1e-9 && topo(s, x, z) > y + DEGRAU && d < dist2(s, p.x, p.z) - 1e-7) return false; }
  if (y < -.4) { if (!noPoco(x, z)) return false; const a = Math.min(AGUA.x - Math.abs(x), AGUA.z - Math.abs(z)); if (a < f && a < Math.min(AGUA.x - Math.abs(p.x), AGUA.z - Math.abs(p.z)) - 1e-7) return false; } return true;
}
export const cabe = pode;
export function andar(p, dx, dz) { // desce de qualquer beirada; sobe só pela rampa
  const vai = (a, b) => { if (!pode(p, p.x + a, p.z + b)) return false; p.x += a; p.z += b; const h = altura(p.x, p.z, p.y); if (h > p.y) p.y = h; return true; };
  if (vai(dx, dz) || (Math.abs(dx) > 1e-4 && vai(dx, 0)) || (Math.abs(dz) > 1e-4 && vai(0, dz))) return true; for (const g of [.7, -.7]) { const s = Math.sin(g), c = Math.cos(g); if (vai((dx * c - dz * s) * .7, (dx * s + dz * c) * .7)) return true; } return false;
}
// beirada do tanque na direção a: devolve onde a pessoa fica de pé, ou nada
export function beirada(p, a) { if (!naAgua(p)) return null; const s = Math.sin(a), c = Math.cos(a), fx = AGUA.x - Math.abs(p.x), fz = AGUA.z - Math.abs(p.z); let x = p.x, z = p.z; if (fx < .75 && s * Math.sign(p.x) > .45) x = Math.sign(p.x) * (AGUA.x + .6); else if (fz < .75 && c * Math.sign(p.z) > .45) z = Math.sign(p.z) * (AGUA.z + .6); else return null; return solidoEm(x, z, 0) ? null : { x, z }; }
export const tapaEm = (x, z, y) => fora(x, z, 0) ? y < 4 : (y < 0 && !noPoco(x, z)) || y < AGUA.fundo || em(x, z).some((s) => y > s.b && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1 && y < topo(s, x, z));
export function vista(a, b) { // a linha entre os dois cruza algum sólido?
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z; for (const s of SOLIDOS) { let t0 = 0, t1 = 1; const corta = (o, d, m, n) => { if (Math.abs(d) < 1e-9) return o > m && o < n; let u = (m - o) / d, v = (n - o) / d; if (u > v) [u, v] = [v, u]; if (u > t0) t0 = u; if (v < t1) t1 = v; return t0 < t1; }; if (!corta(a.x, dx, s.x0, s.x1) || !corta(a.z, dz, s.z0, s.z1) || !corta(a.y, dy, s.b, s.h)) continue; if (!s.e) return false; for (let i = 0; i <= 8; i++) { const t = t0 + (t1 - t0) * i / 8; if (a.y + dy * t < topo(s, a.x + dx * t, a.z + dz * t) - .02) return false; } } return true;
}
// ---------- caminho dos bonecos: malha de 1 metro com todos os pisos
const NX = LX * 2, NZ = LZ * 2; let M = null; const cx = (i) => i + .5 - LX, cz = (j) => j + .5 - LZ;
function malha() {
  const nos = [], cel = Array.from({ length: NX * NZ }, () => []); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = cx(i), z = cz(j), h = new Set([noPoco(x, z) ? AGUA.nado : 0]); for (const s of em(x, z)) if (s.t !== 'caixa' && s.t !== 'barra' && s.t !== 'pilar' && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1) h.add(topo(s, x, z)); for (const y of h) if (!solidoEm(x, z, y, RAIO + .02) && altura(x, z, y) < y + .01) { cel[j * NX + i].push(nos.length); const r = em(x, z).find((s) => s.e && x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1 && Math.abs(topo(s, x, z) - y) < .01); nos.push({ i, j, x, z, y, a: y < -.4, e: r?.e }); } }
  const liga = nos.map((n) => { const l = [], vai = (b, c) => { const u = n.i + c, v = n.j + b; if (u < 0 || v < 0 || u >= NX || v >= NZ) return -1; let m = -1; for (const k of cel[v * NX + u]) { const y = nos[k].y; if (y <= n.y + .42 && (m < 0 || y > nos[m].y)) m = k; } if (m < 0 && n.a) for (const k of cel[v * NX + u]) if (nos[k].y === 0) m = k; if (m >= 0 && altura(cx(u), cz(v), n.y) > nos[m].y + .1) return -1; if (m >= 0 && nos[m].y > n.y + .12 && nos[m].e && !(nos[m].e === 'x' ? c && !b : b && !c)) return -1; return m; };
    for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { if (!b && !c) continue; const m = vai(b, c); if (m < 0) continue; const q = nos[m], plano = Math.abs(q.y - n.y) < .43; if (b && c) { if (!plano) continue; const r = vai(b, 0), s = vai(0, c); if (r < 0 || s < 0 || Math.abs(nos[r].y - n.y) > .43 || Math.abs(nos[s].y - n.y) > .43) continue; } l.push(m, (b && c ? 1.414 : 1) * (q.a ? 2.4 : 1) + (plano ? 0 : n.a ? 3 : 1.5)); } return l; });
  return { nos, cel, liga, g: new Float32Array(nos.length), de: new Int32Array(nos.length) };
}
export function caminho(p, a, custo, seco) {
  M ??= malha(); const { nos, cel, liga, g, de } = M, perto = (x, z, y) => { let m = -1, d = 9; const u = Math.floor(x + LX), v = Math.floor(z + LZ); for (let j = -3; j < 4; j++) for (let i = -3; i < 4; i++) { if (u + i < 0 || v + j < 0 || u + i >= NX || v + j >= NZ) continue; for (const k of cel[(v + j) * NX + u + i]) { const n = nos[k], e = Math.hypot(n.x - x, n.z - z) + Math.abs(n.y - y) * 3; if (e < d) { d = e; m = k; } } } return m; }, s = perto(p.x, p.z, p.y ?? 0), f = perto(a.x, a.z, a.y ?? 0); if (s < 0 || f < 0) return null;
  g.fill(1e9); de.fill(-1); g[s] = 0; const hk = [s], hv = [0], fx = nos[f].x, fz = nos[f].z;
  while (hk.length) {
    const k = hk[0], uk = hk.pop(), uv = hv.pop(), n = hk.length; if (n) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && hv[c + 1] < hv[c]) c++; if (hv[c] >= uv) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = uk; hv[i] = uv; } if (k === f) break;
    const l = liga[k]; for (let i = 0; i < l.length; i += 2) { const q = l[i], o = nos[q]; if (seco && o.a && !nos[k].a) continue; const w = g[k] + l[i + 1] + (custo ? custo(o.x, o.z, o.y) : 0); if (w >= g[q] - 1e-4) continue; g[q] = w; de[q] = k; const z = w + Math.hypot(o.x - fx, o.z - fz); let t = hk.length; hk.push(q); hv.push(z); while (t) { const r = (t - 1) >> 1; if (hv[r] <= z) break; hk[t] = hk[r]; hv[t] = hv[r]; t = r; } hk[t] = q; hv[t] = z; }
  }
  if (de[f] < 0 && f !== s) return null; const l = []; for (let k = f; k >= 0; k = de[k]) l.push({ x: nos[k].x, z: nos[k].z, y: nos[k].y }); return l.reverse().slice(1);
}
