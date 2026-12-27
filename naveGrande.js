// Móveis e janelas da nave grande. As paredes e portas vêm do mapa.js; aqui é só o recheio.
import * as THREE from 'three';
export function mobiliaGrande({ N, M, T, pad, porId, por, bloco, rolo, plano, janela, console_, armario, banco }) {
  const { redondo, caixa } = N, S = porId, PI = Math.PI;
  const anel = (e, mat, r0, r1, x, z, y = .012, de = 0, quanto = PI * 2) => por(e, new THREE.RingGeometry(r0, r1, 64, 1, de, quanto), mat, x, y, z, -PI / 2);
  const elips = (e, mat, sx, sy, sz, x, y, z) => { const g = new THREE.SphereGeometry(1, 22, 14); g.scale(sx, sy, sz); por(e, g, mat, x, y, z); };
  const couro = pad(0x3b2a22), marinho = pad(0x22345a), creme = pad(0xefe6d3), madeira = pad(0x8a5a34), verdeF = pad(0x3f9d3a), verdeC = pad(0x7cc24a), terra = pad(0x5b4030);

  // ---------- janelas
  janela('pon', 'z', -22.3, 0, 21, 2.6); janela('pon', 'x', -13, -18.4, 5, 2.2); janela('pon', 'x', 13, -18.4, 5, 2.2);
  janela('cn', 'z', -10.3, -6, 8, 1.9); janela('cn', 'z', -10.3, 6, 8, 1.9); janela('med', 'x', -25, -7.8, 5); janela('lab', 'x', 25, -7.8, 5); janela('est', 'x', 25, 7.8, 6.5); janela('seg', 'x', -25, 6, 3.4);
  janela('mps', 'z', -14.3, -19, 6); janela('tre', 'z', -14.3, 20, 6); janela('obs', 'z', 13.3, -5, 11, 2.3); janela('obs', 'x', -17, 7.8, 6, 2.3); janela('dor', 'x', 22, 8, 6);
  janela('han', 'z', -22.3, 0, 14, 2.4); janela('dep', 'x', -25, -5.4, 3); janela('pri', 'z', 16.6, 0, 8); for (const x of [-3.6, 0, 3.6]) rolo(S.pri, M.aviso, .07, 5.6, x, 3.3, 13.6, PI / 2);

  // ---------- ponte de comando: cadeira do capitão no meio, pilotos na frente e postos em volta
  { const e = S.pon;
    anel(e, M.brilho, 4.9, 5, 0, -11.5); anel(e, marinho, 2.15, 4.9, 0, -11.5, .009); anel(e, M.brilho, 2.05, 2.15, 0, -11.5);
    rolo(e, M.cinza, 1.35, .1, 0, .05, -11.5); rolo(e, M.aviso, 1.4, .05, 0, .03, -11.5); rolo(e, M.escuro, .26, .5, 0, .3, -11.5);
    bloco(e, couro, 1.05, .2, .95, 0, .62, -11.5); bloco(e, couro, .95, 1.15, .2, 0, 1.2, -11.02, 0, .14); bloco(e, creme, .62, .3, .1, 0, 1.68, -11.02, 0, .14); // encosto atrás: ela olha para a janela
    for (const k of [-.66, .66]) { bloco(e, M.cinza, .24, .5, .95, k, .75, -11.5); bloco(e, M.aviso, .26, .06, .98, k, 1.02, -11.5); bloco(e, M.ciano, .14, .03, .3, k, 1.06, -11.8); }
    redondo(2, 0, -11.5, 1);
    console_('pon', -2.9, -16.4, 0, 3, ['mapa', 'barras'], M.azul); console_('pon', 2.9, -16.4, 0, 3, ['pulso', 'mapa'], M.azul); banco('pon', -2.9, -15.1); banco('pon', 2.9, -15.1);
    console_('pon', -7.4, -20.8, 0, 5, ['barras', 'mapa', 'pulso', 'barras'], M.aviso); console_('pon', 7.4, -20.8, 0, 5, ['mapa', 'camera', 'barras', 'pulso'], M.aviso);
    console_('pon', -12.2, -12.6, PI / 2, 4, ['camera', 'barras', 'mapa'], M.azul); console_('pon', 12.2, -12.6, -PI / 2, 4, ['pulso', 'mapa', 'barras'], M.azul);
    // meia-lua de corrimão atrás da cadeira, aberta no meio
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = s * (.32 + i * .24), x = Math.sin(a) * 6, z = -11.5 + Math.cos(a) * 6; bloco(e, M.aviso, 1.5, .1, .12, x, 1.02, z, a); bloco(e, M.cinza, .08, 1, .08, x, .5, z, a); redondo(2, x, z, .42); }
    for (const x of [-9, 9]) { rolo(e, M.cinza, .5, N.ALTURA, x, N.ALTURA / 2, -5.6); for (const y of [.5, 1.9, 3.2]) rolo(e, M.brilho, .52, .07, x, y, -5.6); redondo(2, x, -5.6, .52); } }

  // ---------- andar de cima
  { const e = S.mps, holo = new THREE.MeshBasicMaterial({ color: 0x4fd0ff, transparent: true, opacity: .35, depthWrite: false }), fio = new THREE.MeshBasicMaterial({ color: 0x9fe8ff, wireframe: true });
    rolo(e, M.cinza, 1.9, .8, -19, .4, -9); rolo(e, M.aviso, 2, .1, -19, .82, -9); rolo(e, M.escuro, 1.8, .04, -19, .88, -9); redondo(2, -19, -9, 2);
    por(e, new THREE.SphereGeometry(.85, 18, 12), fio, -19, 1.95, -9); por(e, new THREE.SphereGeometry(.82, 18, 12), holo, -19, 1.95, -9); por(e, new THREE.TorusGeometry(1.35, .025, 6, 60), M.ciano, -19, 1.95, -9, 1.2, .3);
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .5; banco('mps', -19 + Math.sin(a) * 2.9, -9 + Math.cos(a) * 2.9); }
    console_('mps', -21.6, -3.2, PI, 3.2, ['mapa', 'mapa', 'mapa'], M.azul); armario('mps', -14.6, -13.9, 0, 1.6, 2.1); }
  { const e = S.tre, saco = pad(0xb3302a), tatame = pad(0x2f5fb8);
    bloco(e, tatame, 6, .05, 4.4, 19.4, .02, -9.6); anel(e, creme, 1.5, 1.62, 19.4, -9.6, .05);
    for (const z of [-5.4, -7.6]) { bloco(e, M.escuro, 2, .22, .95, 23.6, .11, z); bloco(e, M.cinza, .08, 1.2, .9, 24.5, .8, z); bloco(e, M.azul, .1, .3, .7, 24.45, 1.35, z); caixa(2, 23.6, z, 2.1, 1); }
    for (const x of [17.2, 21.8]) { rolo(e, saco, .34, 1.3, x, 1.55, -13); rolo(e, M.escuro, .02, 1.4, x, 2.9, -13); redondo(2, x, -13, .36); }
    armario('tre', 14.9, -2.75, PI, 1.4, 2.1, M.aviso); }
  { const e = S.obs; // telescópio grande
    rolo(e, M.cinza, 1.2, .3, -7, .15, 7.3); rolo(e, M.escuro, .3, 1.4, -7, .95, 7.3); rolo(e, M.branco, .5, 3, -7, 2.05, 6.8, .95 - PI / 2); rolo(e, M.aviso, .55, .4, -7, 2.75, 5.85, .95 - PI / 2); rolo(e, M.escuro, .18, .7, -7, 1.25, 8.05, .95 - PI / 2); redondo(2, -7, 7.3, 1.2); anel(e, M.brilho, 2.6, 2.7, -7, 7.3);
    for (const [x, z, r] of [[-13.6, 10.6, 0], [-3, 11.6, 0], [.9, 9.4, PI / 2]]) { const g = r ? [1, 2.6] : [2.6, 1]; bloco(e, marinho, 2.6, .42, 1, x, .25, z, r); bloco(e, M.aviso, 2.62, .05, 1.02, x, .07, z, r); caixa(2, x, z, ...g); } // bancos para ver as estrelas
    console_('obs', -15.9, 5, PI / 2, 2.6, ['mapa', 'pulso'], M.azul); }
  { const e = S.dor; for (const [k, z] of [10.9, 8.4, 5.9].entries()) for (const y of [.4, 1.75]) { bloco(e, M.cinza, 2.2, .1, 1.05, 20.8, y, z); bloco(e, creme, 2.1, .2, .98, 20.8, y + .15, z); bloco(e, k % 2 ^ (y < 1) ? marinho : M.aviso, 1.35, .06, 1, 20.45, y + .27, z); bloco(e, M.branco, .4, .14, .7, 21.55, y + .3, z); if (y < 1) { for (const x of [19.75, 21.85]) for (const q of [-.5, .5]) bloco(e, M.escuro, .07, 2.1, .07, x, 1.05, z + q); caixa(2, 20.8, z, 2.25, 1.1); } }
    por(e, new THREE.CircleGeometry(2, 40), marinho, 13.6, .012, 8, -PI / 2); anel(e, M.brilho, 1.7, 1.78, 13.6, 8, .016); rolo(e, madeira, .7, .08, 13.6, .62, 8); rolo(e, M.escuro, .1, .6, 13.6, .3, 8); redondo(2, 13.6, 8, .72); for (const [x, z] of [[12, 8], [15.2, 8], [13.6, 9.6]]) banco('dor', x, z);
    armario('dor', 9, 12.95, PI, 1.3, 2.1); armario('dor', 16, 12.95, PI, 1.3, 2.1, M.aviso); }

  // ---------- andar do meio
  { const e = S.ref; anel(e, M.azul, 3.16, 3.24, 0, 0, .008); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2 + PI / 14; por(e, new THREE.CircleGeometry(.28, 28), M.brilho, Math.sin(a) * 3.2, .014, Math.cos(a) * 3.2, -PI / 2); }
    console_('ref', 5.6, -6, 0, 3, [], M.azul); armario('ref', -8.6, -4.6, PI / 2, 1.8, 2.1); armario('ref', -8.6, -3, PI / 2, 1.2, 2.1, M.aviso);
    for (const [x, z] of [[-6.4, 5], [6, 4.4]]) { rolo(e, madeira, .75, .08, x, .78, z); rolo(e, M.escuro, .1, .76, x, .38, z); redondo(0, x, z, .78); } for (const [x, z] of [[-7.6, 4.6], [6, 5.8]]) banco('ref', x, z); }
  for (const x of [-12.6, 12.6]) for (const z of [-9.7]) vaso(S.cn, x, z, 0); for (const x of [-12.7, 12.7]) for (const z of [-5.6, 5.6]) vaso(x < 0 ? S.co : S.cl, x, z, 0);
  function vaso(e, x, z, a) { rolo(e, creme, .3, .55, x, .28, z); rolo(e, terra, .26, .04, x, .56, z); for (let i = 0; i < 5; i++) { const k = i * 1.26; por(e, new THREE.ConeGeometry(.13, .95, 6), i % 2 ? verdeF : verdeC, x + Math.sin(k) * .13, 1, z + Math.cos(k) * .13, Math.cos(k) * .3, 0, -Math.sin(k) * .3); } redondo(a, x, z, .34); }
  console_('med', -15, -12.6, 0, 2.2, ['pulso', 'barras'], M.verde); armario('med', -23.6, -12.85, 0, 1.2, 2.1, M.verde); armario('med', -22.3, -12.85, 0, 1.2, 2.1, M.verde); console_('med', -18, -8, PI / 2, 2.2, ['pulso'], M.verde); banco('med', -15.4, -11.3);
  console_('lab', 19.3, -8, 0, 3, ['pulso', 'barras']); console_('lab', 21.6, -12.6, 0, 5, ['barras', 'pulso', 'mapa', 'barras']); armario('lab', 14.05, -4.2, PI / 2, 1.4, 2.1); banco('lab', 20.4, -11.3); banco('lab', 22.8, -11.3);
  { const e = S.lab, vid = new THREE.MeshStandardMaterial({ color: 0x9fe8ff, transparent: true, opacity: .4, roughness: .1 }); for (const [z, c] of [[-10.6, 0x9cff5a], [-5.2, 0xc58bff]]) { rolo(e, M.cinza, .7, .4, 24.1, .2, z); rolo(e, vid, .6, 1.9, 24.1, 1.35, z); rolo(e, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .45 }), .52, 1.2, 24.1, 1, z); rolo(e, M.aviso, .7, .25, 24.1, 2.42, z); redondo(0, 24.1, z, .72); } }
  console_('seg', -20.6, 12.6, PI, 5.6, ['camera', 'camera', 'mapa', 'camera'], M.aviso); console_('seg', -24.2, 10.4, PI / 2, 2.6, ['camera', 'camera'], M.aviso); armario('seg', -14.05, 4.6, -PI / 2, 1.6, 2.2, M.aviso); banco('seg', -21.6, 11.2); banco('seg', -19.6, 11.2);
  { const e = S.seg, p = [-17.6, 7]; rolo(e, M.cinza, .9, .8, p[0], .4, p[1]); rolo(e, M.aviso, .95, .08, p[0], .82, p[1]); rolo(e, M.ciano, .7, .03, p[0], .88, p[1]); redondo(0, ...p, .95); }
  { const e = S.est, fruta = pad(0xe0412f), roxo = new THREE.MeshBasicMaterial({ color: 0xe58bff });
    for (const [k, z] of [5.6, 8, 10.4].entries()) { bloco(e, creme, 4, .6, 1, 20.6, .3, z); bloco(e, terra, 3.8, .08, .82, 20.6, .62, z); bloco(e, roxo, 3.6, .05, .16, 20.6, 2.75, z); for (const x of [19, 22.2]) bloco(e, M.cinza, .05, 2.1, .05, x, 1.7, z); caixa(0, 20.6, z, 4, 1);
      for (let i = 0; i < 8; i++) { const x = 18.9 + i * .49, h = .5 + ((i * 7 + k * 5) % 5) * .13; por(e, new THREE.ConeGeometry(.2, h, 7), i % 2 ? verdeF : verdeC, x, .62 + h / 2, z + ((i * 3) % 3 - 1) * .18); if ((i + k) % 3 === 0) por(e, new THREE.SphereGeometry(.07, 8, 6), fruta, x + .12, .62 + h * .55, z + .16); } }
    // árvore no canto, com canteiro redondo
    rolo(e, creme, 1.15, .5, 23.75, .25, 12); rolo(e, terra, 1.05, .04, 23.75, .51, 12); rolo(e, madeira, .17, 1.7, 23.75, 1.3, 12); for (const [x, y, z, r] of [[0, 2.5, 0, .85], [.6, 2.2, .3, .6], [-.6, 2.3, -.2, .62], [.1, 2.95, -.1, .5]]) elips(e, r > .7 ? verdeF : verdeC, r, r * .8, r, 23.75 + x, y, 12 + z); redondo(0, 23.75, 12, 1.15);
    rolo(e, M.azul, .5, 1.6, 14.4, .8, 3.1); redondo(0, 14.4, 3.1, .52); }

  // ---------- andar de baixo
  { const e = S.han, casco = pad(0xf1f3f8), v = new THREE.MeshStandardMaterial({ color: 0x173a52, roughness: .1 }), x0 = 0, z0 = -14; // nave de passeio, maior que a da outra
    elips(e, casco, 1.9, 1.05, 4, x0, 1.7, z0); elips(e, v, 1.2, .8, 1.5, x0, 2.25, z0 + 1.9); bloco(e, marinho, 7.4, .16, 2.2, x0, 1.5, z0 - 1.5); bloco(e, M.aviso, 7.5, .05, .3, x0, 1.6, z0 - .5); bloco(e, marinho, .16, 1.3, 1.4, x0, 2.85, z0 - 2.7, 0, -.25);
    for (const k of [-3.3, 3.3]) { rolo(e, M.cinza, .46, 2.8, k, 1.5, z0 - 1.6, PI / 2); rolo(e, M.aviso, .5, .2, k, 1.5, z0 - .4, PI / 2); rolo(e, M.ciano, .34, .05, k, 1.5, z0 - 3.02, PI / 2); }
    for (const [x, z] of [[-1.3, 2], [1.3, 2], [0, -2.4]]) { rolo(e, M.escuro, .09, 1, x, .5, z0 + z); rolo(e, M.escuro, .3, .08, x, .04, z0 + z); } caixa(1, x0, z0 - .1, 3.6, 7.6); caixa(1, x0, z0 - 1.6, 7.6, 2.9);
    anel(e, M.aviso, 5.2, 5.45, 0, z0, .014); for (let i = 0; i < 14; i++) bloco(e, i % 2 ? M.aviso : M.escuro, 1, .35, .1, -6.5 + i, .55, -22.2);
    console_('han', -9.3, -13, PI / 2, 2.6, ['mapa', 'barras'], M.aviso); armario('han', 9.65, -11.4, -PI / 2, 1.6, 2.2, M.aviso); for (const y of [2.9, 3.2]) rolo(e, M.cano, .09, 19.6, -9.75, y, -12.3, PI / 2); }
  { const e = S.maq, azulM = M.ciano; // dois motores deitados, com aros e o miolo aceso
    for (const x of [13.4, 21.4]) { rolo(e, M.cinza, 1.05, 4.6, x, 1.35, -10.4, 0, PI / 2); rolo(e, azulM, .7, 4.7, x, 1.35, -10.4, 0, PI / 2); for (const k of [-1.9, -.65, .65, 1.9]) rolo(e, M.cano, 1.16, .22, x + k, 1.35, -10.4, 0, PI / 2); bloco(e, M.escuro, 4.4, .4, 1.9, x, .2, -10.4); caixa(1, x, -10.4, 4.8, 2.1); }
    for (const [y, z] of [[3.25, -11.9], [2.95, -11.9], [3.25, -2.7]]) rolo(e, M.cano, .13, 14.4, 17.65, y, z, 0, PI / 2); console_('maq', 21, -3.1, PI, 2.8, ['barras', 'mapa'], M.aviso); armario('maq', 12.6, -2.75, PI, 1.5, 2.2, M.aviso); }
  { const e = S.rea; anel(e, M.aviso, 2.3, 2.5, 16.4, -17.8, .014); anel(e, M.verde, 3, 3.08, 16.4, -17.8, .014); console_('rea', 13, -21.5, 0, 2.2, ['pulso', 'barras'], M.verde); console_('rea', 21.2, -16, -PI / 2, 2.2, ['barras', 'pulso'], M.verde);
    for (const [x, z] of [[14, -20.2], [18.8, -20.2], [14, -15.4], [18.8, -15.4]]) { rolo(e, M.cinza, .22, N.ALTURA, x, N.ALTURA / 2, z); for (const y of [.8, 1.8, 2.8]) rolo(e, M.verde, .25, .1, x, y, z); redondo(1, x, z, .25); } for (const x of [11, 21.4]) rolo(e, M.verde, .14, 9.2, x, 3.2, -17.4, PI / 2); }
  { const e = S.dep; for (const x of [-22.6, -20.2]) { for (const y of [.5, 1.35, 2.2]) bloco(e, M.cinza, 1.9, .07, .8, x, y, -11.8); for (const s of [-.92, .92]) for (const z of [-12.15, -11.45]) bloco(e, M.escuro, .07, 2.6, .07, x + s, 1.3, z); for (const [y, k] of [[.72, 0], [1.57, .4], [2.42, -.3]]) { bloco(e, M.aviso, .5, .36, .5, x - .4 + k, y, -11.8); bloco(e, creme, .42, .3, .5, x + .35 + k * .4, y - .03, -11.8); } caixa(1, x, -11.8, 1.95, .85); }
    for (const [x, z, c] of [[-13, -11.5, M.azul], [-12.2, -11.5, M.aviso], [-12.6, -10.8, M.azul]]) { rolo(e, c, .38, 1.05, x, .53, z); for (const y of [.12, .95]) rolo(e, M.cinza, .4, .06, x, y, z); redondo(1, x, z, .4); } armario('dep', -10.65, -3.6, -PI / 2, 1.5, 2.2, M.aviso); }
  { const e = S.ele; for (let i = 0; i < 5; i++) { const x = -20.2 + i * 1.7; armario('ele', x, -21.95, 0, 1.35, 2.3, i % 2 ? M.aviso : M.escuro); rolo(e, i % 2 ? M.cano : M.escuro, .06, 1.1, x, 2.9, -21.95); } console_('ele', -21.1, -16.2, PI / 2, 2.4, ['barras', 'pulso'], M.aviso);
    const raio = new THREE.MeshBasicMaterial({ color: 0xffe25a }); for (const z of [-19.2, -15.6]) { rolo(e, M.escuro, .75, .5, -15.8, .25, z); for (let i = 0; i < 6; i++) rolo(e, i % 2 ? M.cano : M.aviso, .42 - i * .03, .2, -15.8, .6 + i * .22, z); por(e, new THREE.SphereGeometry(.3, 16, 12), raio, -15.8, 2.05, z); redondo(1, -15.8, z, .76); } }
  for (const y of [2.9, 3.2]) rolo(S.oxi, M.azul, .1, 10.2, -2.3, y, 10.9, 0, PI / 2); console_('oxi', -7.05, 8, PI / 2, 2, ['barras', 'pulso']);
  { const e = S.rec; for (const [i, c] of [0x2f6fd0, 0xe0b020, 0x2f9e63].entries()) { const m = pad(c), z = 7 + i * 1.4; bloco(e, m, 1, 1.15, 1.05, -15.8, .58, z); bloco(e, M.escuro, 1.06, .1, 1.1, -15.8, 1.18, z); caixa(1, -15.8, z, 1.05, 1.1); }
    bloco(e, M.escuro, 4.2, .16, 1, -10.4, .92, 10.5); bloco(e, M.cinza, 4.3, .5, .8, -10.4, .55, 10.5); for (let i = 0; i < 8; i++) rolo(e, M.cinza, .09, .98, -12.2 + i * .52, .96, 10.5, PI / 2); for (const [x, m] of [[-11.8, M.azul], [-10.6, creme], [-9.3, M.aviso]]) bloco(e, m, .34, .3, .34, x, 1.18, 10.5, x); caixa(1, -10.4, 10.5, 4.3, 1); }
  { const e = S.tan, agua = new THREE.MeshStandardMaterial({ color: 0x3aa8e8, emissive: 0x0d4a72, transparent: true, opacity: .82, roughness: .1 }); for (const z of [4, 6.8]) { rolo(e, agua, 1.02, 2.3, -23.5, 1.45, z); for (const y of [.18, 2.7]) rolo(e, M.cinza, 1.16, .34, -23.5, y, z); for (const k of [0, 1.57, 3.14, 4.71]) bloco(e, M.escuro, .09, 2.4, .09, -23.5 + Math.sin(k) * 1.08, 1.45, z + Math.cos(k) * 1.08); redondo(1, -23.5, z, 1.18); } console_('tan', -19.6, 10.5, PI, 2.6, ['barras', 'pulso']); }
  { const e = S.bat, cel = new THREE.MeshBasicMaterial({ color: 0x9cff5a }); for (const z of [4.2, 6.5, 8.8]) { bloco(e, M.escuro, .8, 2.3, 1.9, 24.5, 1.15, z); for (let y = 0; y < 4; y++) for (let k = 0; k < 4; k++) bloco(e, (y * 3 + k + Math.round(z * 10)) % 5 ? cel : M.fogo, .05, .3, .28, 24.08, .42 + y * .5, z - .63 + k * .42); caixa(1, 24.5, z, .85, 1.95); } for (const y of [2.9, 3.2]) rolo(e, M.cano, .07, 8.8, 24.6, y, 6.8, PI / 2); console_('bat', 19.1, 7.4, PI / 2, 2, ['pulso', 'barras'], M.verde); }
  armario('lim', 9.2, 10.95, PI, 1.4, 2.1); for (const [x, c] of [[9.4, M.aviso], [10.1, M.azul]]) { rolo(S.lim, c, .26, .5, x, .25, 3); redondo(1, x, 3, .3); }
}
