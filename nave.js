// Cenário construído a partir do mapa.js: paredes, portas, placas, escadas e móveis simples.
// Paredes e teto só aparecem pelo lado de dentro: assim a câmera de cima enxerga a sala.
import * as THREE from 'three';
import { mergeGeometries } from './lib/BufferGeometryUtils.js?v=261227214657';
import * as N from './mapa.js?v=261227214657';
import { mobiliaGrande } from './naveGrande.js?v=261227214657';
import { mobiliaLunar, texturasLunares, cenarioLunar } from './baseLunar.js?v=261227214657';
const { DUTO, ALTURA, VAO, ALTO_PORTA, FUNDO, PASSO, ORDEM, CABINE, elevador, abertos, yDo, aberta, redondo, caixa, alcance, espacoEm } = N;

function pintar(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

const texPiso = pintar(256, 256, (g) => {
  g.fillStyle = '#b9c2c4'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#c8d0d1';
  g.beginPath(); g.roundRect(7, 7, 242, 242, 20); g.fill();
  g.strokeStyle = '#aeb8ba'; g.lineWidth = 3;
  g.beginPath(); g.roundRect(30, 30, 196, 196, 14); g.stroke();
  g.fillStyle = '#98a4a7';
  for (const [x, y] of [[24, 24], [232, 24], [24, 232], [232, 232]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
});

const texMetal = pintar(256, 256, (g) => {
  g.fillStyle = '#7f8b90'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#8c989d'; g.fillRect(4, 4, 248, 248);
  g.strokeStyle = '#6d797e'; g.lineWidth = 5; g.lineCap = 'round';
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const s = (x + y) % 2 ? 1 : -1, X = x * 32 + 16, Y = y * 32 + 16; g.beginPath(); g.moveTo(X - 7, Y - 7 * s); g.lineTo(X + 7, Y + 7 * s); g.stroke(); }
});
const texParede = (cor) => pintar(256, 512, (g) => {
  g.fillStyle = '#e4e8e6'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#f1f3f0'; g.beginPath(); g.roundRect(10, 40, 236, 250, 24); g.fill();
  g.fillStyle = '#d5dcda'; g.beginPath(); g.roundRect(10, 330, 236, 96, 20); g.fill();
  g.fillStyle = cor; g.fillRect(0, 302, 256, 16);
  g.fillStyle = '#ff8a1f'; g.beginPath(); g.roundRect(112, 306, 32, 8, 4); g.fill();
  g.fillStyle = '#4b575e'; g.fillRect(0, 440, 256, 72);
  g.fillStyle = '#5d6a71'; g.fillRect(0, 440, 256, 8);
  g.fillStyle = '#c3cccb'; g.fillRect(0, 0, 4, 440);
});
const texTeto = pintar(256, 256, (g) => {
  g.fillStyle = '#8f9ca1'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#9da9ad'; g.beginPath(); g.roundRect(8, 8, 240, 240, 18); g.fill();
});

const texEspaco = pintar(1024, 512, (g, w, h) => {
  const f = g.createLinearGradient(0, 0, w, h);
  f.addColorStop(0, '#0b1a3a'); f.addColorStop(.6, '#1b2f63'); f.addColorStop(1, '#3a2f6e');
  g.fillStyle = f; g.fillRect(0, 0, w, h);
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) {
    g.globalAlpha = .35 + rnd() * .65; g.fillStyle = rnd() > .85 ? '#ffd9a8' : '#fff';
    g.beginPath(); g.arc(rnd() * w, rnd() * h, .6 + rnd() * 1.9, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  const p = g.createRadialGradient(700, 250, 20, 760, 310, 200);
  p.addColorStop(0, '#ffc98a'); p.addColorStop(.55, '#e9794f'); p.addColorStop(1, '#7c2f55');
  g.fillStyle = p; g.beginPath(); g.arc(760, 300, 150, 0, 7); g.fill();
  g.strokeStyle = '#ffe3bdcc'; g.lineWidth = 14; g.beginPath(); g.ellipse(760, 300, 250, 46, -.28, .1, 3.04); g.stroke();
});

const pad = (cor, mais = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: .6, ...mais });
const M1 = {
  piso: new THREE.MeshStandardMaterial({ map: texPiso, roughness: .55 }),
  metal: new THREE.MeshStandardMaterial({ map: texMetal, roughness: .5, metalness: .1 }),
  teto: new THREE.MeshStandardMaterial({ map: texTeto, roughness: .9 }),
  cinza: pad(0x4b575e), escuro: pad(0x27323a), branco: pad(0xe9ecea), azul: pad(0x12a3a8), aviso: pad(0xff8a1f), cano: pad(0xb7683a, { roughness: .4 }), verde: pad(0x2f9e63),
  luz: new THREE.MeshBasicMaterial({ color: 0xf6fffb }), brilho: new THREE.MeshBasicMaterial({ color: 0x3fe0dc }), fogo: new THREE.MeshBasicMaterial({ color: 0xffb04a }),
  espaco: new THREE.MeshBasicMaterial({ map: texEspaco }),
};
// nave grande: paredes claras com azul-escuro e dourado
const texParede2 = (cor) => pintar(256, 512, (g) => {
  g.fillStyle = '#e9ebf0'; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#f8f9fb'; g.beginPath(); g.roundRect(12, 26, 232, 236, 46); g.fill();
  g.strokeStyle = '#cfd5de'; g.lineWidth = 4; g.beginPath(); g.roundRect(26, 40, 204, 208, 36); g.stroke();
  const l = g.createLinearGradient(0, 270, 0, 292); l.addColorStop(0, '#ffe2a0'); l.addColorStop(1, '#e8a93a'); g.fillStyle = l; g.fillRect(0, 270, 256, 20);
  g.fillStyle = '#1d2c4c'; g.fillRect(0, 290, 256, 222); g.fillStyle = '#26385e'; g.beginPath(); g.roundRect(12, 306, 232, 128, 18); g.fill();
  g.fillStyle = cor; g.beginPath(); g.roundRect(30, 326, 196, 12, 6); g.fill(); g.fillStyle = '#141f37'; g.fillRect(0, 452, 256, 60); g.fillStyle = '#c99a45'; g.fillRect(0, 448, 256, 5); g.fillStyle = '#d5dae2'; g.fillRect(0, 0, 3, 268);
});
const texPiso2 = pintar(256, 256, (g) => {
  g.fillStyle = '#5d6b86'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#6a7894'; g.beginPath(); g.moveTo(40, 5); g.lineTo(216, 5); g.lineTo(251, 40); g.lineTo(251, 216); g.lineTo(216, 251); g.lineTo(40, 251); g.lineTo(5, 216); g.lineTo(5, 40); g.fill();
  g.strokeStyle = '#7e8ba5'; g.lineWidth = 3; g.beginPath(); g.moveTo(56, 26); g.lineTo(200, 26); g.lineTo(230, 56); g.lineTo(230, 200); g.lineTo(200, 230); g.lineTo(56, 230); g.lineTo(26, 200); g.lineTo(26, 56); g.closePath(); g.stroke();
  g.fillStyle = '#d2a552'; for (const [x, y] of [[4, 4], [252, 4], [4, 252], [252, 252]]) { g.beginPath(); g.moveTo(x - 15, y); g.lineTo(x, y - 15); g.lineTo(x + 15, y); g.lineTo(x, y + 15); g.fill(); }
});
const M2 = { ...M1, piso: new THREE.MeshStandardMaterial({ map: texPiso2, roughness: .6 }), metal: new THREE.MeshStandardMaterial({ map: texMetal, color: 0xaebbd6, roughness: .5, metalness: .1 }), teto: new THREE.MeshStandardMaterial({ map: texTeto, color: 0xdfe6f5, roughness: .9 }),
  cinza: pad(0x2a3a5c), escuro: pad(0x141f37), azul: pad(0x2f5fb8), aviso: pad(0xd9a441, { roughness: .4 }), cano: pad(0xc08a3e, { roughness: .35 }), brilho: new THREE.MeshBasicMaterial({ color: 0xffd27a }), fogo: new THREE.MeshBasicMaterial({ color: 0xffb04a }), ciano: new THREE.MeshBasicMaterial({ color: 0x5fd9ff }) };
const LUA = texturasLunares(pintar), M3 = { ...M1, espaco: LUA.vista, piso: new THREE.MeshStandardMaterial({ map: LUA.piso, roughness: .75 }), metal: new THREE.MeshStandardMaterial({ map: texMetal, color: 0xc9b9a6, roughness: .6, metalness: .1 }), teto: new THREE.MeshStandardMaterial({ map: texTeto, color: 0xf3ece2, roughness: .9 }),
  cinza: pad(0x4a4640), escuro: pad(0x24211e), branco: pad(0xf1ede5), azul: pad(0xe07b39), aviso: pad(0xf0b429), cano: pad(0x8d8378, { roughness: .45 }), brilho: new THREE.MeshBasicMaterial({ color: 0xffc27a }), ciano: new THREE.MeshBasicMaterial({ color: 0x7fe3ff }) };
const tela = (tipo) => new THREE.MeshBasicMaterial({ map: pintar(256, 160, (g) => {
  g.fillStyle = '#08222c'; g.fillRect(0, 0, 256, 160); g.lineWidth = 4;
  if (tipo === 'mapa') { g.strokeStyle = '#3fe0dc'; for (const [x, y, w, h] of [[98, 50, 60, 50], [18, 30, 50, 36], [188, 30, 50, 36], [18, 90, 50, 36], [188, 90, 50, 36], [92, 8, 72, 26]]) g.strokeRect(x, y, w, h); }
  if (tipo === 'pulso') { g.strokeStyle = '#6dffa0'; g.beginPath(); g.moveTo(0, 90); for (const [x, y] of [[60, 90], [74, 60], [90, 130], [104, 30], [118, 100], [130, 90], [196, 90], [208, 70], [220, 90], [256, 90]]) g.lineTo(x, y); g.stroke(); }
  if (tipo === 'barras') [70, 40, 95, 60, 110, 80].forEach((h, i) => { g.fillStyle = i % 2 ? '#ff8a1f' : '#3fe0dc'; g.fillRect(24 + i * 36, 140 - h, 22, h); });
  if (tipo === 'camera') { g.fillStyle = '#21424d'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#35606d'; g.beginPath(); g.moveTo(0, 160); g.lineTo(90, 70); g.lineTo(166, 70); g.lineTo(256, 160); g.fill(); g.fillStyle = '#ff5a3c'; g.beginPath(); g.arc(232, 22, 8, 0, 7); g.fill(); }
}) });
const T = { mapa: tela('mapa'), pulso: tela('pulso'), barras: tela('barras'), camera: tela('camera') };

function placa(nome, cor) {
  const t = pintar(512, 96, (g) => {
    g.fillStyle = '#10232c'; g.beginPath(); g.roundRect(0, 0, 512, 96, 26); g.fill();
    g.fillStyle = cor; g.fillRect(26, 78, 460, 8);
    g.fillStyle = '#f4f6f4'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let n = 54; do g.font = `800 ${n}px 'Baloo 2', system-ui, sans-serif`; while (g.measureText(nome).width > 460 && (n -= 3));
    g.fillText(nome, 256, 42);
  });
  return new THREE.MeshBasicMaterial({ map: t, transparent: true });
}

// tinta de estêncil gasta, para o chão do duto
function pintura(nome) {
  const t = pintar(384, 384, (g) => {
    g.fillStyle = '#ffd24a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const p = nome.toUpperCase().split(' '), l = p.length > 2 ? [p.slice(0, 2).join(' '), p.slice(2).join(' ')] : p;
    let n = 110; do g.font = `800 ${n}px 'Baloo 2', system-ui, sans-serif`; while (l.some((q) => g.measureText(q).width > 356) && (n -= 3) > 30);
    g.beginPath(); g.moveTo(192, 262); g.lineTo(262, 332); g.lineTo(122, 332); g.fill(); g.fillRect(166, 328, 52, 44); // seta para a saída
    l.forEach((q, i) => g.fillText(q, 192, 130 + (i - (l.length - 1) / 2) * n * .95));
    g.globalCompositeOperation = 'destination-out'; let s = nome.length * 977 + 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 420; i++) { g.globalAlpha = .25 + r() * .6; g.beginPath(); g.arc(r() * 384, r() * 384, .6 + r() * 2.6, 0, 7); g.fill(); }
    g.globalAlpha = .5; for (let i = 0; i < 9; i++) g.fillRect(r() * 384, 0, 1.5 + r() * 2, 384);
  });
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .8, polygonOffset: true, polygonOffsetFactor: -2 });
}

export function montarNave(cena) { // monta o mapa que estiver ligado; as listas são copiadas, porque ele pode ser trocado depois
  const mapa = N.MAPA.id, grande = mapa === 1, lunar = mapa === 2, [topoAndar] = N.MAPA.andares, fimAndar = N.MAPA.andares.at(-1), M = lunar ? M3 : grande ? M2 : M1, [ESPACOS, PASSAGENS, PORTAS, ESCADAS, GRADES] = [N.ESPACOS, N.PASSAGENS, N.PORTAS, N.ESCADAS, N.GRADES].map((l) => [...l]), porId = { ...N.porId };
  const tudo = new THREE.Group(); cena.add(tudo);
  const grupos = ESPACOS.map((e) => { const g = new THREE.Group(); g.position.y = yDo(e.andar); tudo.add(g); return g; });
  const baldes = ESPACOS.map(() => new Map());
  // junta peças do mesmo material em uma malha só, para o celular desenhar rápido
  const por = (e, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)));
    const b = baldes[e.i]; if (!b.has(mat)) b.set(mat, []); b.get(mat).push(geo);
  };
  const bloco = (e, mat, w, h, d, x, y, z, ry = 0, rx = 0) => por(e, new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry);
  const rolo = (e, mat, r, l, x, y, z, rx = 0, rz = 0) => por(e, new THREE.CylinderGeometry(r, r, l, 14), mat, x, y, z, rx, 0, rz);
  const plano = (e, mat, w, h, x, y, z, rx = 0, ry = 0, rep = 0) => {
    const g = new THREE.PlaneGeometry(w, h);
    if (rep) { const u = g.attributes.uv, k = Array.isArray(rep) ? rep : [w / rep, h / rep]; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * k[0], u.getY(i) * k[1]); }
    por(e, g, mat, x, y, z, rx, ry);
  };

  // cada espaço tem a própria lâmpada, para apagar e piscar sozinha
  const lampada = ESPACOS.map((e) => new THREE.MeshBasicMaterial({ color: e.luz < .6 ? 0xffb04a : 0xf6fffb })), corLampada = lampada.map((m) => m.color.clone());
  // ---------- piso, teto e paredes de cada espaço
  const paredes = new Map();
  const recorta = (r, furos) => furos.reduce((l, f) => l.flatMap((q) => (f.x1 <= q.x0 || f.x0 >= q.x1 || f.z1 <= q.z0 || f.z0 >= q.z1 ? [q] : [{ x0: q.x0, x1: Math.max(q.x0, f.x0), z0: q.z0, z1: q.z1 }, { x0: Math.min(q.x1, f.x1), x1: q.x1, z0: q.z0, z1: q.z1 }, { x0: Math.max(q.x0, f.x0), x1: Math.min(q.x1, f.x1), z0: q.z0, z1: f.z0 }, { x0: Math.max(q.x0, f.x0), x1: Math.min(q.x1, f.x1), z0: f.z1, z1: q.z1 }])), [r]);
  for (const e of ESPACOS) {
    if (e.elev) continue; // a cabine e o poço são feitos à parte
    const chave = e.cor + e.piso + (e.fora ? 'fora' : ''); if (!paredes.has(chave)) paredes.set(chave, new THREE.MeshStandardMaterial({ map: (e.fora ? LUA.casco : e.piso === 'rocha' ? LUA.rocha : lunar ? LUA.parede : grande ? texParede2 : texParede)(e.cor), roughness: .8 }));
    const mp = paredes.get(chave), mPiso = e.fora ? LUA.chao : e.piso ? M.metal : M.piso, furos = ESCADAS.filter((s) => s.pisos.includes(e.id)).map((s) => s.furo), partes = recorta(e, furos);
    const chao = (l, mat, y, rx, rep) => { for (const r of l) if (r.x1 - r.x0 > .01 && r.z1 - r.z0 > .01) plano(e, mat, r.x1 - r.x0, r.z1 - r.z0, (r.x0 + r.x1) / 2, y, (r.z0 + r.z1) / 2, rx, 0, rep); };
    chao(e.andar !== fimAndar ? partes : [e], mPiso, 0, -Math.PI / 2, e.fora ? 7 : 1.75);
    if (e.id === 'obs') { // teto de vidro para o espaço
      plano(e, M.espaco, e.x1 - e.x0, e.z1 - e.z0, (e.x0 + e.x1) / 2, ALTURA, (e.z0 + e.z1) / 2, Math.PI / 2, 0, [1, .9]);
      for (let x = e.x0; x < e.x1 + .1; x += (e.x1 - e.x0) / Math.round((e.x1 - e.x0) / 4)) bloco(e, M.cinza, .14, .12, e.z1 - e.z0, x, ALTURA - .07, (e.z0 + e.z1) / 2); for (let z = e.z0 + 3; z < e.z1 - 1; z += 3) bloco(e, M.cinza, e.x1 - e.x0, .1, .12, (e.x0 + e.x1) / 2, ALTURA - .06, z);
    } else if (!e.fora) chao(e.andar !== topoAndar ? partes : [e], M.teto, ALTURA, Math.PI / 2, 2.8);
    for (const [eixo, w, ry] of [['z', e.z0, 0], ['z', e.z1, Math.PI], ['x', e.x0, Math.PI / 2], ['x', e.x1, -Math.PI / 2]]) {
      const [a, b] = eixo === 'z' ? [e.x0, e.x1] : [e.z0, e.z1]; if (e.fora && (Math.abs(w) === 25 || w === -25.3)) continue; // fim do mapa ao ar livre: pedras no lugar de parede
      const vaos = PASSAGENS.filter((p) => p.andar === e.andar && p.eixo === eixo && (p.a === e.id || p.b === e.id) && Math.abs(p.w - w) < .2).sort((p, q) => p.c - q.c);
      let i = a;
      const pano = (l, m, h0, h1, mat, rep) => { if (m - l > .01) { const c = (l + m) / 2; plano(e, mat, m - l, h1 - h0, eixo === 'z' ? c : w, (h0 + h1) / 2, eixo === 'z' ? w : c, 0, ry, rep); } };
      for (const p of [...vaos, null]) {
        const m = p?.m ?? VAO, fim = p ? p.c - m : b;
        pano(i, fim, 0, ALTURA, mp, [Math.max(1, Math.round((fim - i) / 1.8)), 1]);
        if (p?.aberto) i = p.c + m; else if (p) { pano(p.c - m, p.c + m, p.y1 ?? ALTO_PORTA, ALTURA, M.branco); if (p.y0) pano(p.c - m, p.c + m, 0, p.y0, M.cinza); i = p.c + m; }
      }
    }
    if (e.fora) continue;
    // luminárias
    const nx = Math.max(1, Math.round((e.x1 - e.x0) / 7)), nz = Math.max(1, Math.round((e.z1 - e.z0) / 6));
    for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) {
      const X = e.x0 + (x + .5) * (e.x1 - e.x0) / nx, Z = e.z0 + (z + .5) * (e.z1 - e.z0) / nz;
      if (e.id !== 'obs' && !furos.some((f) => X > f.x0 - .8 && X < f.x1 + .8)) plano(e, lampada[e.i], e.sala ? 2.2 : 1.3, .38, X, ALTURA - .02, Z, Math.PI / 2);
    }
    if (!e.sala) { // linhas de luz no chão dos corredores
      const deitado = e.x1 - e.x0 > e.z1 - e.z0, l = (deitado ? e.x1 - e.x0 : e.z1 - e.z0) - .3, fio = e.andar % 2 ? M.fogo : M.brilho;
      for (const s of [-1, 1]) deitado ? plano(e, fio, l, .06, (e.x0 + e.x1) / 2, .012, s < 0 ? e.z0 + .1 : e.z1 - .1, -Math.PI / 2) : plano(e, fio, .06, l, s < 0 ? e.x0 + .1 : e.x1 - .1, .012, (e.z0 + e.z1) / 2, -Math.PI / 2);
    }
  }

  // ---------- passagens: batente, folhas da porta e placa com o nome da sala
  const nomes = new Map();
  const vidroPorta = new THREE.MeshStandardMaterial({ color: 0xbfeef5, transparent: true, opacity: .2, roughness: .05, depthWrite: false }), nomeElevador = placa('Elevador', '#ff8a1f');
  const vaos = PASSAGENS.map((p) => {
    const g = new THREE.Group(); g.position.set(p.x, yDo(p.andar), p.z); if (p.eixo === 'x') g.rotation.y = Math.PI / 2; tudo.add(g);
    const b = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    if (p.aberto) { // só emenda o chão e tapa a quina das paredes
      const q = new THREE.PlaneGeometry(p.m * 2 + .7, .5), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * p.m * .3, u.getY(i) * .07); const m = new THREE.Mesh(q, LUA.chao); m.rotation.x = -Math.PI / 2; m.position.y = -.004; m.receiveShadow = true; g.add(m);
      for (const s of [-1, 1]) if (Math.abs(p.c + s * p.m) < 25) b(.32, ALTURA, .32, M.branco, (p.eixo === 'x' ? -s : s) * (p.m + .16), ALTURA / 2, 0);
      return { p, g, folhas: [], luz: null };
    }
    if (p.vidro) { // vidraça da prisão
      const h = p.y1 - p.y0, y = (p.y0 + p.y1) / 2, vermelho = pad(0xc23b30);
      for (const k of [p.y0, p.y1]) b(p.m * 2 + .2, .14, .42, vermelho, 0, k, 0); for (const k of [-p.m, -p.m / 3, p.m / 3, p.m]) b(.12, h, k % p.m ? .16 : .42, M.cinza, k, y, 0);
      // vidro com brilho: riscos claros na diagonal, para se ver que há vidraça
      const c = document.createElement('canvas'); c.width = 1024; c.height = 384; const q = c.getContext('2d'); q.fillStyle = 'rgba(150,225,240,.17)'; q.fillRect(0, 0, 1024, 384);
      for (const [x, w, a] of [[70, 60, .34], [150, 18, .28], [430, 90, .26], [545, 22, .3], [790, 46, .34], [855, 14, .26]]) { const t = q.createLinearGradient(0, 0, 0, 384); t.addColorStop(0, `rgba(255,255,255,${a})`); t.addColorStop(1, `rgba(255,255,255,${a * .25})`); q.fillStyle = t; q.beginPath(); q.moveTo(x + 130, 0); q.lineTo(x + 130 + w, 0); q.lineTo(x + w, 384); q.lineTo(x, 384); q.fill(); }
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
      const v0 = new THREE.Mesh(new THREE.PlaneGeometry(p.m * 2, h), new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide, depthWrite: false })); v0.position.y = y; g.add(v0);
      const n = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .36), placa('Prisão', '#c23b30')); n.position.set(0, 3.33, -.2); n.rotation.y = Math.PI; g.add(n);
      return { p, g, folhas: [], luz: null };
    }
    b(.2, ALTO_PORTA + .2, .46, M.cinza, -VAO - .02, (ALTO_PORTA + .2) / 2, 0); b(.2, ALTO_PORTA + .2, .46, M.cinza, VAO + .02, (ALTO_PORTA + .2) / 2, 0);
    b(VAO * 2 + .24, .22, .46, M.cinza, 0, ALTO_PORTA + .11, 0);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(VAO * 2, .3), M.cinza); chao.rotation.x = -Math.PI / 2; chao.position.y = .002; g.add(chao);
    const v = { p, g, folhas: [], luz: null };
    if (p.porta) {
      v.luz = b(1, .07, .5, new THREE.MeshBasicMaterial({ color: 0x3ddc84 }), 0, ALTO_PORTA + .11, 0); v.luz.castShadow = false;
      const cor = p.elev ? M.aviso : pad(porId[porId[p.b].sala ? p.b : p.a].cor), chapa = p.elev ? vidroPorta : M.branco;
      for (const s of [-1, 1]) {
        const f = new THREE.Group();
        const corpo = new THREE.Mesh(new THREE.BoxGeometry(VAO, ALTO_PORTA, .13), chapa), faixa = new THREE.Mesh(new THREE.BoxGeometry(VAO, .26, .15), cor), borda = new THREE.Mesh(new THREE.BoxGeometry(.1, ALTO_PORTA, .16), M.cinza);
        faixa.position.y = -.1; borda.position.x = -s * (VAO / 2 - .05); corpo.castShadow = !p.elev; corpo.receiveShadow = true;
        f.add(corpo, faixa, borda); f.position.set(s * VAO / 2, ALTO_PORTA / 2, 0); g.add(f); v.folhas.push({ f, s });
      }
    }
    if (p.elev) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .4), nomeElevador); m.position.set(0, ALTO_PORTA + .5, -.19); m.rotation.y = Math.PI; g.add(m); }
    // de cada lado, o nome da sala que fica do outro
    for (const [de, para] of [[porId[p.a], porId[p.b]], [porId[p.b], porId[p.a]]]) {
      if (!para.sala) continue;
      const lado = p.eixo === 'z' ? Math.sign((de.z0 + de.z1) / 2 - p.w) : Math.sign((de.x0 + de.x1) / 2 - p.w);
      if (!nomes.has(para.id)) nomes.set(para.id, placa(para.nome, para.cor));
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .45), nomes.get(para.id));
      m.position.set(0, ALTO_PORTA + .52, lado * .19); if (lado < 0) m.rotation.y = Math.PI; g.add(m);
    }
    return v;
  });

  // ---------- poços das escadas: um trecho entre cada par de andares
  const pocos = ESCADAS.flatMap((s, i) => N.MAPA.andares.slice(1).map((_, n) => {
    const g = new THREE.Group(), f = s.furo, h = PASSO - ALTURA, cx = (f.x0 + f.x1) / 2, w = f.x1 - f.x0, l = f.z1 - f.z0, em = N.MAPA.andares[n], emb = N.MAPA.andares[n + 1], zc = (f.z0 + f.z1) / 2, topo = yDo(em), y = topo - h / 2; tudo.add(g);
    for (const [W, x, z, ry] of [[w, cx, f.z0, 0], [w, cx, f.z1, Math.PI], [l, f.x0, zc, Math.PI / 2], [l, f.x1, zc, -Math.PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, h), M.cinza); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); }
    // tampa para a nave de 2 andares
    const tampa = new THREE.Mesh(new THREE.BoxGeometry(w, .08, l), M.aviso); tampa.position.set(cx, n === 0 ? topo - h + .05 : topo - .02, zc); g.add(tampa); tampa.visible = false;
    return { g, i, em, emb, tampa };
  }));
  for (const s of ESCADAS) {
    const f = s.furo, cx = (f.x0 + f.x1) / 2, w = f.x1 - f.x0, l = f.z1 - f.z0, dentro = s.x < 0 ? f.x1 : f.x0;
    for (const a of N.MAPA.andares.slice(0, -1)) {
      const c = porId[s.pisos[a]]; bloco(c, M.aviso, .1, .05, l, dentro, .025, s.z); for (const z of [f.z0, f.z1]) bloco(c, M.aviso, w, .05, .1, cx, .025, z);
      for (const z of [f.z0, f.z1]) { rolo(c, M.aviso, .045, w, cx, 1, z, 0, Math.PI / 2); for (const x of [f.x0 + .06, cx, f.x1 - .06]) rolo(c, M.cinza, .04, 1, x, .5, z); } // corrimão
      caixa(a, cx + (s.x < 0 ? -.2 : .2), s.z, w, l);
    }
    caixa(fimAndar, s.x, s.z, .3, 1); plano(porId[s.pisos[fimAndar]], M.aviso, 1.9, .12, s.x < 0 ? f.x1 + .05 : f.x0 - .05, .013, s.z, -Math.PI / 2, Math.PI / 2);
  }

  // ---------- elevador: poço fixo e cabine que anda
  const elev = new THREE.Group(), cabine = new THREE.Group(); tudo.add(elev); elev.add(cabine);
  {
    const { x0, x1, z0, z1, x, z } = CABINE, w = x1 - x0, h = yDo(2) + ALTURA - FUNDO, y = FUNDO + h / 2, escuroP = pad(0x1c262c), pl = (g, mat, W, H, px, py, pz, rx, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat); m.position.set(px, py, pz); m.rotation.set(rx, ry, 0, 'YXZ'); m.receiveShadow = true; g.add(m); return m; };
    pl(elev, escuroP, w, h, x, y, z1, 0, Math.PI); pl(elev, escuroP, w, h, x0, y, z, 0, Math.PI / 2); pl(elev, escuroP, w, h, x1, y, z, 0, -Math.PI / 2);
    for (const a of ORDEM) { const b = yDo(a), q = (w - VAO * 2) / 2; for (const k of [-1, 1]) pl(elev, escuroP, q, PASSO, x + k * (VAO + q / 2), b + PASSO / 2, z0, 0, 0); pl(elev, escuroP, VAO * 2, PASSO - ALTO_PORTA, x, b + (PASSO + ALTO_PORTA) / 2, z0, 0, 0); }
    for (const k of [x0 + .12, x1 - .12]) { const m = new THREE.Mesh(new THREE.BoxGeometry(.09, h, .09), M.aviso); m.position.set(k, y, z1 - .1); elev.add(m); }
    const lado = new THREE.MeshStandardMaterial({ map: texMetal, roughness: .4, metalness: .15 }), c0 = .07;
    pl(cabine, M.piso, w - .1, z1 - z0, x, .01, z, -Math.PI / 2, 0); pl(cabine, M.teto, w - .1, z1 - z0, x, 3.05, z, Math.PI / 2, 0); pl(cabine, M.luz, 1.8, 1.8, x, 3.03, z, Math.PI / 2, 0);
    pl(cabine, lado, w - .1, 1.05, x, .53, z1 - c0, 0, Math.PI); pl(cabine, lado, z1 - z0, 1.05, x0 + c0, .53, z, 0, Math.PI / 2); pl(cabine, lado, z1 - z0, 1.05, x1 - c0, .53, z, 0, -Math.PI / 2);
    for (const [px, pz, sx, sz] of [[x, z1 - .1, w - .1, .06], [x0 + .1, z, .06, z1 - z0], [x1 - .1, z, .06, z1 - z0]]) for (const py of [1.08, 3]) { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, .07, sz), M.aviso); m.position.set(px, py, pz); cabine.add(m); }
    const visor = new THREE.Mesh(new THREE.BoxGeometry(.7, .42, .06), M.escuro); visor.position.set(x, 1.75, z1 - .12); cabine.add(visor);
  }

  // ---------- janelas
  const janela = (id, eixo, w, c, l, h = 1.6) => {
    const e = porId[id], z = eixo === 'z', s = z ? (w === e.z0 ? 1 : -1) : (w === e.x0 ? 1 : -1), em = (k) => (z ? [c, w + s * k] : [w + s * k, c]);
    const [ax, az] = em(.03), [bx, bz] = em(.09), ry = z ? (s > 0 ? 0 : Math.PI) : s * Math.PI / 2;
    bloco(e, M.cinza, z ? l + .4 : .1, h + .4, z ? .1 : l + .4, ax, 1.95, az); plano(e, M.espaco, l, h, bx, 1.95, bz, 0, ry);
    for (let i = 1; i < Math.round(l / 2.2); i++) { const q = c - l / 2 + i * l / Math.round(l / 2.2); bloco(e, M.cinza, z ? .1 : .14, h, z ? .14 : .1, z ? q : w + s * .1, 1.95, z ? w + s * .1 : q); }
  };
  // ---------- móveis simples; mesa(id, x, z, giro, comprimento, telas)
  const console_ = (id, x, z, ry, l, telas, cor = M.azul) => {
    const e = porId[id], c = Math.cos(ry), s = Math.sin(ry), em = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
    const p = (mat, w, h, d, dx, y, dz, rx = 0) => { const [X, Z] = em(dx, dz); bloco(e, mat, w, h, d, X, y, Z, ry, rx); };
    p(M.branco, l, .78, .7, 0, .39, 0); p(cor, l + .02, .1, .72, 0, .7, 0); p(M.cinza, l + .06, .07, .78, 0, .81, 0);
    telas.forEach((t, i) => {
      const dx = (i - (telas.length - 1) / 2) * (l / telas.length); p(M.escuro, Math.min(1.25, l / telas.length - .12), .74, .08, dx, 1.28, -.18, -.12);
      const [X, Z] = em(dx, -.13); plano(e, T[t], Math.min(1.13, l / telas.length - .24), .62, X, 1.285, Z, -.12, ry);
    });
    const giro = Math.abs(s) > .7; caixa(e.andar, x, z, giro ? .76 : l, giro ? l : .76);
  };
  const armarios = [], portasArm = new Map();
  const armario = (id, x, z, ry, w = 1, h = 2, cor = M.azul, d = .55) => {
    const e = porId[id], s = Math.sin(ry), c = Math.cos(ry), f = d / 2; bloco(e, M.branco, w, h, d, x, h / 2, z, ry); bloco(e, M.cinza, w + .04, .1, d + .04, x, .05, z, ry);
    if (id === 'ele') { bloco(e, cor, w * .8, .1, d + .02, x, h - .25, z, ry); bloco(e, M.cinza, .05, .4, .05, x + s * (f + .02) + c * w * .3, h * .5, z + c * (f + .02) - s * w * .3, ry); } // quadros de força: não abrem
    else { // fundo escuro atrás de uma porta com frestas
      plano(e, M.escuro, w - .14, h - .24, x + s * (f + .004), h / 2 + .03, z + c * (f + .004), 0, ry);
      const l = w - .1, dobra = new THREE.Group(); dobra.position.set(x + s * (f + .035) - c * l / 2, h / 2 + .03, z + c * (f + .035) + s * l / 2); dobra.rotation.y = ry;
      if (!portasArm.has(cor)) portasArm.set(cor, new THREE.MeshStandardMaterial({ map: pintar(256, 512, (g) => { g.fillStyle = '#eef1ef'; g.fillRect(0, 0, 256, 512); g.strokeStyle = '#a9b4b6'; g.lineWidth = 6; g.strokeRect(9, 9, 238, 494); g.fillStyle = `#${cor.color.getHexString()}`; g.fillRect(24, 26, 208, 34); g.fillStyle = '#1c2a31'; for (let i = 0; i < 6; i++) g.fillRect(46, 92 + i * 24, 164, 11); g.fillStyle = '#56646c'; g.fillRect(208, 262, 16, 84); g.fillStyle = '#c4ccca'; for (let i = 0; i < 3; i++) g.fillRect(60, 420 + i * 18, 136, 6); }), roughness: .65 }));
      const p = new THREE.Mesh(new THREE.BoxGeometry(l, h - .2, .05), portasArm.get(cor)); p.position.x = l / 2; p.castShadow = p.receiveShadow = true; dobra.add(p); grupos[e.i].add(dobra);
      armarios.push({ i: armarios.length, h, e, andar: e.andar, x, z, ry, fx: x + s * (f + .72), fz: z + c * (f + .72), dobra, abre: 0, alvo: 0 });
    }
    const g = Math.abs(s) > .7; caixa(e.andar, x, z, g ? d : w, g ? w : d);
  };
  const banco = (id, x, z) => { const e = porId[id]; rolo(e, M.cinza, .07, .5, x, .25, z); rolo(e, M.azul, .32, .1, x, .52, z); redondo(e.andar, x, z, .3); };
  if (lunar) mobiliaLunar({ N, M, T, LUA, pad, porId, por, bloco, rolo, plano, janela, console_, armario, banco });
  else if (grande) mobiliaGrande({ N, M, T, pad, porId, por, bloco, rolo, plano, janela, console_, armario, banco });
  else {
  janela('pon', 'z', -25.3, 0, 13, 2.1); janela('pon', 'x', -8, -20.3, 5); janela('pon', 'x', 8, -20.3, 5);
  janela('med', 'x', -18, -7.3, 4.6); janela('lab', 'x', 18, -7.3, 4.6); janela('oxi', 'x', 18, 6.8, 4.6); janela('pri', 'z', 16.6, 0, 8); for (const x of [-3.6, 0, 3.6]) rolo(porId.pri, M.aviso, .07, 5.6, x, 3.3, 13.6, Math.PI / 2);
  janela('rea', 'x', -18, -7.8, 4); janela('dep', 'x', 18, -7.8, 4);
  janela('obs', 'z', -14.3, 0, 13.5, 2.3); janela('dor', 'x', -18, -7.3, 4.6); janela('est', 'x', 18, -7.3, 6); janela('tre', 'z', 11.3, -3.8, 4); janela('han', 'z', -17.3, 0, 7, 1.9);
  // ponte
  console_('pon', -3.4, -23.6, 0, 3.6, ['barras', 'mapa', 'pulso']); console_('pon', 3.4, -23.6, 0, 3.6, ['mapa', 'camera', 'barras']);
  console_('pon', -5.6, -19.2, Math.PI / 2, 2.4, ['mapa', 'barras']); console_('pon', 5.6, -19.2, -Math.PI / 2, 2.4, ['barras', 'camera']);
  rolo(porId.pon, M.cinza, 1.15, .7, 0, .35, -20.2); rolo(porId.pon, M.azul, 1.25, .1, 0, .75, -20.2); rolo(porId.pon, M.brilho, .95, .03, 0, .82, -20.2); redondo(0, 0, -20.2, 1.25);
  // medicina, laboratório, segurança, oxigênio
  console_('med', -9.3, -4.4, -Math.PI / 2, 2.2, ['pulso', 'barras'], M.verde); armario('med', -15.4, -2.75, Math.PI, 1.2, 2.1, M.verde); armario('med', -16.7, -2.75, Math.PI, 1.2, 2.1, M.verde); banco('med', -10.8, -4.4);
  console_('lab', 13, -11.7, 0, 5.4, ['barras', 'pulso', 'mapa', 'barras']); console_('lab', 13, -7.4, 0, 2.6, ['pulso', 'barras']); armario('lab', 17.55, -3.6, -Math.PI / 2, 1.4, 2.1); banco('lab', 11.6, -10.4); banco('lab', 14.6, -10.4);
  console_('seg', -13, 10.6, Math.PI, 5.4, ['camera', 'camera', 'mapa', 'camera'], M.aviso); console_('seg', -17.3, 6, Math.PI / 2, 2.6, ['camera', 'camera'], M.aviso); armario('seg', -8.5, 4, -Math.PI / 2, 1.6, 2.2, M.aviso); banco('seg', -12, 9.2); banco('seg', -14, 9.2);
  for (const y of [2.9, 3.2]) rolo(porId.oxi, M.azul, .1, 9.6, 13, y, 10.9, 0, Math.PI / 2);
  console_('oxi', 9.0, 3.9, Math.PI / 2, 1.7, ['barras', 'pulso']);
  // máquinas, reator, elétrica, depósito, limpeza
  const maq = porId.maq;
  for (const x of [-5.4, 5.4]) { rolo(maq, M.cano, .9, 3.4, x, 1.15, 4.7, Math.PI / 2); for (const z of [3.2, 4.7, 6.2]) rolo(maq, M.cinza, .98, .16, x, 1.15, z, Math.PI / 2); bloco(maq, M.escuro, 1.7, .4, 3.2, x, .2, 4.7); caixa(1, x, 4.7, 1.96, 3.5); rolo(maq, M.cano, .16, 2.4, x, 2.6, 4.7); }
  for (const [y, z] of [[3.25, -6.6], [2.95, -6.6], [3.25, 6.7]]) rolo(maq, M.cano, .13, 15.6, 0, y, z, 0, Math.PI / 2);
  console_('maq', -7.3, -4.6, Math.PI / 2, 2.2, ['barras', 'mapa'], M.aviso);
  console_('rea', -9.2, -6.4, -Math.PI / 2, 1.8, ['pulso', 'barras'], M.verde); for (const z of [-3.1, -12.5]) rolo(porId.rea, M.verde, .14, 9.6, -13, 3.2, z, 0, Math.PI / 2);
  const aro = new THREE.RingGeometry(1.75, 1.95, 48); por(porId.rea, aro, M.aviso, -13, .014, -7.8, -Math.PI / 2);
  for (let i = 0; i < 5; i++) { armario('ele', -16.4 + i * 1.7, 10.95, Math.PI, 1.35, 2.3, i % 2 ? M.aviso : M.escuro); rolo(porId.ele, i % 2 ? M.cano : M.escuro, .06, 1.1, -16.4 + i * 1.7, 2.9, 10.95); }
  console_('ele', -17.4, 6.4, Math.PI / 2, 2.2, ['barras', 'pulso'], M.aviso); armario('ele', -8.45, 4.2, -Math.PI / 2, 1.6, 2.3, M.escuro);
  for (const x of [10.2, 12.4]) { const d = porId.dep; for (const y of [.5, 1.35, 2.2]) bloco(d, M.cinza, 1.9, .07, .8, x, y, -12.8); for (const s of [-.92, .92]) for (const z of [-13.15, -12.45]) bloco(d, M.escuro, .07, 2.6, .07, x + s, 1.3, z); for (const [y, k] of [[.72, 0], [1.57, .4], [2.42, -.3]]) { bloco(d, M.aviso, .5, .36, .5, x - .4 + k, y, -12.8); bloco(d, M.branco, .42, .3, .5, x + .35 + k * .4, y - .03, -12.8); } caixa(1, x, -12.8, 1.95, .85); }
  armario('lim', 9.2, 10.95, Math.PI, 1.4, 2.1); for (const [x, c] of [[8.7, M.aviso], [9.4, M.azul]]) { rolo(porId.lim, c, .26, .5, x, .25, 3); redondo(1, x, 3, .3); }

  // catorze lugares em volta da mesa de reunião
  const ref = porId.ref; por(ref, new THREE.RingGeometry(3.16, 3.24, 80), M.azul, 0, .008, 0, -Math.PI / 2);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + Math.PI / 14; por(ref, new THREE.CircleGeometry(.28, 28), M.brilho, Math.sin(a) * 3.2, .014, Math.cos(a) * 3.2, -Math.PI / 2); }
  armario('ref', -6.6, -4.4, Math.PI / 2, 1.8, 2.1); armario('ref', -6.6, -6, Math.PI / 2, 1.2, 2.1, M.aviso); console_('ref', 4.6, -6.5, 0, 2.6, []);

  // ---------- topo
  { const o = porId.obs; // telescópio
    rolo(o, M.cinza, 1.1, .3, 0, .15, -10.2); rolo(o, M.escuro, .28, 1.3, 0, .9, -10.2); rolo(o, M.branco, .42, 2.6, 0, 2.05, -10.7, .95 - Math.PI / 2 + .0); rolo(o, M.azul, .47, .35, 0, 2.62, -11.55, .95 - Math.PI / 2); rolo(o, M.escuro, .16, .6, 0, 1.3, -9.55, .95 - Math.PI / 2); redondo(2, 0, -10.2, 1.15);
    console_('obs', -5, -13.6, 0, 3, ['mapa', 'barras']); console_('obs', 5, -13.6, 0, 3, ['pulso', 'mapa']); banco('obs', -4.2, -12.3); banco('obs', 4.2, -12.3); }
  for (const z of [-11, -8.7, -6.4, -4.1]) { const d = porId.dor; for (const y of [.4, 1.75]) { bloco(d, M.cinza, 2.2, .1, 1.05, -16.75, y, z); bloco(d, M.branco, 2.1, .2, .98, -16.75, y + .15, z); bloco(d, y < 1 ? M.azul : M.aviso, 1.35, .06, 1, -16.4, y + .27, z); bloco(d, M.branco, .4, .14, .7, -17.55, y + .3, z); } for (const x of [-17.8, -15.7]) for (const k of [-.5, .5]) bloco(d, M.escuro, .07, 2.1, .07, x, 1.05, z + k); caixa(2, -16.75, z, 2.25, 1.1); }
  armario('dor', -9, -2.7, Math.PI, 1.2, 2.1); armario('dor', -8.65, -4.3, -Math.PI / 2, 1.2, 2.1, M.aviso); { const t = porId.dor; por(t, new THREE.CircleGeometry(1.7, 36), M.azul, -12.2, .012, -7.4, -Math.PI / 2); por(t, new THREE.CircleGeometry(1.35, 36), M.branco, -12.2, .016, -7.4, -Math.PI / 2); }
  { const e = porId.est, folha = pad(0x3f9d3a), folha2 = pad(0x7cc24a), terra = pad(0x5b4030), fruta = pad(0xe0412f), roxo = new THREE.MeshBasicMaterial({ color: 0xe58bff });
    for (const [k, z] of [-5, -7.6, -10.2].entries()) { bloco(e, M.branco, 4, .6, 1, 15, .3, z); bloco(e, terra, 3.8, .08, .82, 15, .62, z); bloco(e, roxo, 3.6, .05, .16, 15, 2.75, z); for (const x of [13.4, 16.6]) bloco(e, M.cinza, .05, 2.1, .05, x, 1.7, z); caixa(2, 15, z, 4, 1);
      for (let i = 0; i < 8; i++) { const x = 13.3 + i * .49, h = .5 + ((i * 7 + k * 5) % 5) * .13; por(e, new THREE.ConeGeometry(.2, h, 7), i % 2 ? folha : folha2, x, .62 + h / 2, z + ((i * 3) % 3 - 1) * .18); if ((i + k) % 3 === 0) por(e, new THREE.SphereGeometry(.07, 8, 6), fruta, x + .12, .62 + h * .55, z + .16); } }
    rolo(e, M.azul, .5, 1.6, 9.2, .8, -11.4); redondo(2, 9.2, -11.4, .52); }
  { const e = porId.tre, tatame = pad(0x2f6fd0), saco = pad(0xb3302a);
    for (const z of [4, 6.2]) { bloco(e, M.escuro, 2, .22, .95, -13.6, .11, z); bloco(e, M.cinza, .08, 1.2, .9, -14.5, .8, z); bloco(e, M.azul, .1, .3, .7, -14.45, 1.35, z); caixa(2, -13.6, z, 2.1, 1); }
    bloco(e, tatame, 4.2, .05, 3.4, -4.6, .02, 4.6); rolo(e, saco, .34, 1.3, -11.6, 1.55, 9.6); rolo(e, M.escuro, .02, 1.4, -11.6, 2.9, 9.6); redondo(2, -11.6, 9.6, .36);
    for (let i = 0; i < 4; i++) { rolo(e, M.cinza, .04, 1.1, -3 , .4 + i * .35, 10.75, 0, Math.PI / 2); for (const k of [-.45, .45]) rolo(e, M.escuro, .13 + i * .02, .12, -3 + k, .4 + i * .35, 10.75, 0, Math.PI / 2); } bloco(e, M.aviso, .08, 1.7, .5, -3.7, .85, 10.75); bloco(e, M.aviso, .08, 1.7, .5, -2.3, .85, 10.75); caixa(2, -3, 10.8, 1.6, .7); }
  // ---------- porão
  { const e = porId.han, casco = pad(0xf1f3f0), v = new THREE.MeshStandardMaterial({ color: 0x173a52, roughness: .1 }); // nave de passeio
    const elips = (mat, r, sx, sy, sz, x, y, z) => { const g = new THREE.SphereGeometry(r, 22, 14); g.scale(sx, sy, sz); por(e, g, mat, x, y, z); };
    elips(casco, 1, 1.35, .85, 2.6, 0, 1.35, -11); elips(v, .8, .95, .75, 1.15, 0, 1.85, -9.9); bloco(e, M.aviso, 4.6, .12, 1.5, 0, 1.2, -11.9); for (const x of [-2.2, 2.2]) { rolo(e, M.cinza, .34, 1.9, x, 1.25, -12, Math.PI / 2); rolo(e, M.brilho, .24, .05, x, 1.25, -12.98, Math.PI / 2); } for (const [x, z] of [[-.9, -9.6], [.9, -9.6], [0, -12.6]]) { rolo(e, M.escuro, .07, .8, x, .4, z); rolo(e, M.escuro, .22, .08, x, .04, z); }
    caixa(3, 0, -11.2, 5, 5); por(e, new THREE.RingGeometry(3.7, 3.9, 60), M.aviso, 0, .014, -11.1, -Math.PI / 2);
    for (let i = 0; i < 8; i++) bloco(e, i % 2 ? M.aviso : M.escuro, 1, .35, .1, -3.5 + i, .55, -17.2); console_('han', -7.3, -14.6, Math.PI / 2, 2.2, ['mapa', 'barras'], M.aviso); armario('han', 7.6, -14, -Math.PI / 2, 1.6, 2.2, M.aviso); }
  { const e = porId.tan, agua = new THREE.MeshStandardMaterial({ color: 0x3aa8e8, emissive: 0x0d4a72, transparent: true, opacity: .82, roughness: .1 }); for (const z of [-10.6, -7.4, -4.2]) { rolo(e, agua, 1.02, 2.3, -16.4, 1.45, z); for (const y of [.18, 2.7]) rolo(e, M.cinza, 1.16, .34, -16.4, y, z); for (const k of [0, 1.57, 3.14, 4.71]) bloco(e, M.escuro, .09, 2.4, .09, -16.4 + Math.sin(k) * 1.08, 1.45, z + Math.cos(k) * 1.08); redondo(3, -16.4, z, 1.18); }
    for (const x of [-16.4, -15.4]) rolo(e, M.azul, .13, 9.6, x, 3.3, -7.3, Math.PI / 2); console_('tan', -9.05, -4.4, -Math.PI / 2, 2, ['barras', 'pulso']); }
  { const e = porId.bat, cel = new THREE.MeshBasicMaterial({ color: 0x9cff5a }); for (const z of [-11, -8.7, -6.4, -4.1]) { bloco(e, M.escuro, .8, 2.3, 1.9, 17.5, 1.15, z); for (let y = 0; y < 4; y++) for (let k = 0; k < 4; k++) bloco(e, (y * 3 + k + z * 10) % 5 ? cel : M.fogo, .05, .3, .28, 17.08, .42 + y * .5, z - .63 + k * .42); caixa(3, 17.5, z, .85, 1.95); } for (const y of [2.9, 3.2]) rolo(e, M.cano, .07, 9.6, 17.6, y, -7.3, Math.PI / 2); console_('bat', 9.1, -4.4, Math.PI / 2, 2, ['pulso', 'barras'], M.verde); }
  { const e = porId.rec; for (const [i, c] of [0x2f6fd0, 0xe0b020, 0x2f9e63, 0xc23b30].entries()) { const m = pad(c), z = 3.6 + i * 1.5; bloco(e, m, 1, 1.15, 1.05, -14.2, .58, z); bloco(e, M.escuro, 1.06, .1, 1.1, -14.2, 1.18, z); caixa(3, -14.2, z, 1.05, 1.1); }
    bloco(e, M.escuro, 4.6, .16, 1, -4.1, .92, 10.5); bloco(e, M.cinza, 4.7, .5, .8, -4.1, .55, 10.5); for (let i = 0; i < 9; i++) rolo(e, M.cinza, .09, .98, -6.2 + i * .52, .96, 10.5, Math.PI / 2); for (const [x, m] of [[-5.6, M.azul], [-4.4, M.branco], [-3.1, M.aviso]]) bloco(e, m, .34, .3, .34, x, 1.18, 10.5, x); caixa(3, -4.1, 10.5, 4.7, 1); }
  }
  // giroflex de emergência de cada sala: apagado, até a sala ter problema
  const vidroG = new THREE.MeshBasicMaterial({ color: 0x5a3a1c }), vidroA = new THREE.MeshBasicMaterial({ color: 0xffa02a }), feixe = new THREE.MeshBasicMaterial({ color: 0xff8a1f, transparent: true, opacity: .09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const giroflex = ESPACOS.map((e, i) => {
    if (!e.sala || e.fora) return null;
    const g = new THREE.Group(); g.position.set((e.x0 + e.x1) / 2, ALTURA - .16, (e.z0 + e.z1) / 2); grupos[i].add(g);
    const bola = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 10, 0, 6.3, Math.PI / 2, Math.PI / 2), vidroG); g.add(bola);
    const roda = new THREE.Group(); g.add(roda); roda.visible = false;
    for (const s of [0, Math.PI]) { const l = 5.5, c = new THREE.Mesh(new THREE.ConeGeometry(1.5, l, 20, 1, true), feixe), q = new THREE.Group(); c.position.y = -l / 2; q.add(c); q.rotation.set(0, s, 0); c.rotation.x = 0; const t = new THREE.Group(); t.rotation.z = 1.08; t.add(q.clone()); const u = new THREE.Group(); u.rotation.y = s; u.add(t); t.children[0].rotation.y = 0; roda.add(u); }
    return { bola, roda };
  });

  baldes.forEach((b, i) => { for (const [mat, l] of b) { const m = new THREE.Mesh(l.length > 1 ? mergeGeometries(l.some((g) => !g.index) ? l.map((g) => (g.index ? g.toNonIndexed() : g)) : l) : l[0], mat); m.receiveShadow = true; m.castShadow = ![...paredes.values(), M.piso, M.metal, M.teto, M.luz, M.brilho, M.fogo, M.espaco, ...lampada].includes(mat); grupos[i].add(m); } });

  // ---------- dutos: o túnel por dentro e a boca de cada grade
  const breu = new THREE.MeshBasicMaterial({ color: 0x0a1216 }), claro = new THREE.MeshBasicMaterial({ color: 0xdff6f2 });
  const janelas = [];
  const tunel = (() => {
    const d = DUTO;
    const g = new THREE.Group(), H = 1.7, l = new Map(), pl = (mat, w, h, x, y, z, rx = 0, ry = 0) => {
      const q = new THREE.PlaneGeometry(w, h), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 1.7, u.getY(i) * h / 1.7);
      q.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z)); if (!l.has(mat)) l.set(mat, []); l.get(mat).push(q);
    };
    g.position.y = yDo(d.andar); tudo.add(g);
    d.ret.forEach((r, i) => {
      pl(M.metal, r.x1 - r.x0, r.z1 - r.z0, (r.x0 + r.x1) / 2, i * .001, (r.z0 + r.z1) / 2, -Math.PI / 2); pl(M.teto, r.x1 - r.x0, r.z1 - r.z0, (r.x0 + r.x1) / 2, H - i * .001, (r.z0 + r.z1) / 2, Math.PI / 2);
      for (const [z, w, ry] of [[true, r.z0, 0], [true, r.z1, Math.PI], [false, r.x0, Math.PI / 2], [false, r.x1, -Math.PI / 2]]) {
        let v = [z ? [r.x0, r.x1] : [r.z0, r.z1]]; // tira o trecho aberto para o pedaço seguinte
        for (const o of d.ret) if (o !== r && w > (z ? o.z0 : o.x0) + .01 && w < (z ? o.z1 : o.x1) - .01) { const [a, b] = z ? [o.x0, o.x1] : [o.z0, o.z1]; v = v.flatMap(([p, q]) => [[p, Math.min(q, a)], [Math.max(p, b), q]].filter(([p2, q2]) => q2 - p2 > .02)); }
        for (const [p, q] of v) { const c = (p + q) / 2; pl(M.cinza, q - p, H, z ? c : w, H / 2, z ? w : c, 0, ry); pl(M.fogo, q - p, .05, z ? c : w + Math.sign((r.x0 + r.x1) / 2 - w) * .01, .28, z ? w + Math.sign((r.z0 + r.z1) / 2 - w) * .01 : c, 0, ry); }
      }
    });
    for (const q of GRADES) {
      const [ox, oz] = q.o, x = q.p[0] + ox * .83, z = q.p[1] + oz * .83, ry = Math.atan2(-ox, -oz);
// janela: longe mostra só claridade; de perto o jogo põe aqui a vista real da sala
      const v = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 1.3), claro); v.position.set(x + ox * .005, .87, z + oz * .005); v.rotation.y = ry; g.add(v); janelas.push(v);
      for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, .03, .07), M.escuro); b.position.set(x - ox * .02, .3 + i * .228, z - oz * .02); b.rotation.set(0, ry, 0); b.rotateX(.5); g.add(b); }
      for (const k of [-.74, .74]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.42, .1), M.azul); b.position.set(x - ox * .02 + oz * k, .87, z - oz * .02 - ox * k); b.rotation.y = ry; g.add(b); }
      // nome da sala pintado no chão, legível para quem chega engatinhando
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), pintura(porId[q.e].nome));
      m.rotation.set(-Math.PI / 2, 0, Math.atan2(-ox, -oz)); m.position.set(q.p[0] - ox * .5, .02, q.p[1] - oz * .5); g.add(m);
    }
    for (const [mat, q] of l) { const m = new THREE.Mesh(mergeGeometries(q), mat); m.receiveShadow = true; g.add(m); }
    return g;
  })();
  const alaFechada = new THREE.Group(); tunel.add(alaFechada); alaFechada.visible = false; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.7, .1, .1), M.aviso); m.position.set(0, .2 + i * .33, 10.3); alaFechada.add(m); }
  const bocas = GRADES.map((q) => {
    const g = new THREE.Group(); g.position.set(q.x + q.nx * .012, .86, q.z + q.nz * .012); g.rotation.y = Math.atan2(q.nx, q.nz); grupos[porId[q.e].i].add(g);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 1.5), breu); g.add(f);
    const grade = new THREE.Group(); g.add(grade);
    return { q, andar: porId[q.e].andar, grade, abre: 0, alvo: 0 };
  });

  // ---------- painéis: dois por porta, um de cada lado; no elevador, só do lado de fora
  const paineis = [...PORTAS, ...PASSAGENS.filter((p) => p.elev)].flatMap((p) => (p.elev ? [porId[p.a]] : [porId[p.a], porId[p.b]]).map((e) => {
    const m = p.eixo === 'z' ? (e.z0 + e.z1) / 2 : (e.x0 + e.x1) / 2, s = Math.sign(m - p.w), [lo, hi] = p.eixo === 'z' ? [e.x0, e.x1] : [e.z0, e.z1];
    // no corredor estreito o painel fica no batente
    const c = p.c + VAO + .95 < hi ? p.c + VAO + .55 : p.c - VAO - .95 > lo ? p.c - VAO - .55 : p.c + VAO + .02, w = p.w + s * (Math.abs(c - p.c) < VAO + .1 ? .24 : .15);
    const q = p.c + Math.sign(c - p.c) * Math.min(Math.abs(c - p.c), hi - .6 - p.c);
    const r = p.eixo === 'z' ? { px: c, pz: w, ry: s > 0 ? 0 : Math.PI, x: q, z: p.w + s * .8, olhar: s > 0 ? Math.PI : 0 } : { px: w, pz: c, ry: s * Math.PI / 2, x: p.w + s * .8, z: q, olhar: s > 0 ? -Math.PI / 2 : Math.PI / 2 };
    return { ...r, porta: p, elev: !!p.elev, espaco: e, andar: e.andar };
  }));

  // ---------- mini rádios
  const radios = (lunar ? [['ref', 5.2, .85, -5.92, 0], ['ofi', 13.4, .85, -14, Math.PI / 2], ['est', -6.6, .72, -3.3, .4], ['sol', 22.6, .72, 5.2, Math.PI + .5]] : grande ? [['ref', 5.6, .85, -5.92, 0], ['dor', 20.6, .72, 3.4, -.5], ['tre', 14.4, .72, -13.3, .6], ['han', -9.25, .85, -13, Math.PI / 2]] : [['ref', 4.6, .85, -6.42, 0], ['dor', -14.3, .72, -11.7, .3], ['tre', -9, .72, 10.5, Math.PI], ['han', -7.25, .85, -14.6, Math.PI / 2]]).map(([id, x, y, z, ry]) => {
    const visorRadio = new THREE.MeshBasicMaterial({ color: 0x26333a }), e = porId[id], g = new THREE.Group(), b = (w, h, d, mat, X, Y, Z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(X, Y, Z); m.castShadow = true; g.add(m); }, c = (r, l, mat, X, Y, Z) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 20), mat); m.rotation.x = Math.PI / 2; m.position.set(X, Y, Z); g.add(m); };
    b(.74, .4, .2, M.aviso, 0, .2, 0); for (const k of [-.23, .23]) { c(.135, .03, M.escuro, k, .18, .105); c(.055, .04, M.cinza, k, .18, .112); } b(.2, .1, .02, visorRadio, 0, .29, .105); b(.05, .12, .05, M.cinza, -.31, .45, 0); b(.05, .12, .05, M.cinza, .31, .45, 0); b(.67, .045, .05, M.cinza, 0, .52, 0);
    const a = new THREE.Mesh(new THREE.CylinderGeometry(.009, .009, .55, 6), M.cinza); a.position.set(.36, .64, -.05); a.rotation.z = -.35; g.add(a);
    tudo.add(g); if (y < .8) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.36, .42, .72, 18), M.azul); m.position.set(x, .36, z); m.castShadow = true; grupos[e.i].add(m); redondo(e.andar, x, z, .42); }
    return { id, andar: e.andar, x, z, y, ry, g, visor: visorRadio };
  });

  const ceu = lunar ? cenarioLunar({ N, M, LUA, pad, porId, tudo }) : null; let vistos = new Set();
  return {
    mapa, tudo, deCima: false, ceu: (p) => ceu?.seguir(p), grupos, paineis, armarios, radios, moveis: porId,
    ligar(v) { tudo.visible = v; if (!v) for (const r of radios) r.g.visible = false; },
    prender(id, objeto) { grupos[porId[id].i].add(objeto); },
    janela(i, mat) { janelas.forEach((v, k) => { v.material = mat && k === i ? mat : claro; }); },
    dutos(modelo) { for (const b of bocas) b.grade.add(modelo.clone()); },
    // a grade abre quando alguém está mexendo nela ou passando
    mexerGrades(gente) { for (const b of bocas) b.alvo = gente.some((p) => p.andar === b.andar && Math.hypot(p.x - b.q.x, p.z - b.q.z) < 2.6) ? 1 : 0; },
    escada(modelo) {
      for (const { g, i, em, emb } of pocos) { const s = ESCADAS[i], pe = (y, k) => { const m = modelo.clone(); m.scale.y = k; m.position.set(s.x, y, s.z); m.rotation.y = Math.PI / 2; g.add(m); }; for (const k of [0, 1]) pe(yDo(emb) + k * 2.3, .92); if (em === topoAndar) pe(yDo(em), .46); }
    },
    andares() { const f = !mapa && !abertos.has(2); for (const p of pocos) p.tampa.visible = f && (p.em === 2 || p.emb === 3); alaFechada.visible = f; },
    atualizar(dt) {
      cabine.position.y = elevador.y;
      for (const a of armarios) if (a.abre !== a.alvo) { a.abre += Math.sign(a.alvo - a.abre) * Math.min(Math.abs(a.alvo - a.abre), dt * 3.4); a.dobra.rotation.y = a.ry - a.abre * a.abre * (3 - 2 * a.abre) * 1.9; }
      for (const b of bocas) if (b.abre !== b.alvo) {
        b.abre += Math.sign(b.alvo - b.abre) * Math.min(Math.abs(b.alvo - b.abre), dt * 2.4);
        const e = b.abre * b.abre * (3 - 2 * b.abre); b.grade.position.set(-e * 1.62, 0, Math.min(1, b.abre * 4) * .06);
      }
      for (const v of vaos) {
        const { p } = v; if (!p.porta) continue;
        const alvo = aberta(p) ? 1 : 0;
        if (p.abertura !== alvo) p.abertura += Math.sign(alvo - p.abertura) * Math.min(Math.abs(alvo - p.abertura), dt * 2.2);
        const e = p.abertura * p.abertura * (3 - 2 * p.abertura);
        for (const { f, s } of v.folhas) f.position.x = s * (VAO / 2 + e * (VAO - .03));
        v.luz.material.color.set(alvo ? 0x3ddc84 : 0xff5a3c);
      }
    },
    // quanto(e) diz a luz de cada espaço (1 = normal) e problema(e) liga o giroflex
    luzes(t, quanto, problema) {
      ESPACOS.forEach((e, i) => {
        lampada[i].color.copy(corLampada[i]).multiplyScalar(.12 + .88 * quanto(e)); const g = giroflex[i]; if (!g) return;
        const p = problema(e); g.roda.visible = p; g.bola.material = p ? vidroA : vidroG; if (p) g.roda.rotation.y = t * 3.4;
      });
    },
    aparece: (e) => vistos.has(e),
    // mostra só o que dá para ver daqui. camera: posição, ou null; apertado: a câmera saiu pela parede
    mostrar(pos, andar, subindo, camera, apertado) {
      const aqui = espacoEm(pos.x, pos.z, andar, 1) ?? porId.ref;
      vistos = alcance(aqui, 3); tunel.visible = andar === 4; ceu?.mostrar([...vistos].some((e) => e.fora), aqui, camera, apertado, this.deCima);
      if (subindo) { const s = ESCADAS[subindo.i]; vistos.add(porId[s.pisos[subindo.de]]); vistos.add(porId[s.pisos[subindo.para]]); }
      if (camera && apertado) { const c = espacoEm(camera.x, camera.z, andar, .2); if (c && c !== aqui) vistos.delete(c); }
      ESPACOS.forEach((e, i) => { grupos[i].visible = vistos.has(e); });
      for (const b of bocas) b.grade.parent.visible = !(camera && (camera.x - b.q.x) * b.q.nx + (camera.z - b.q.z) * b.q.nz < 0);
      for (const { p, g } of vaos) {
        let v = vistos.has(porId[p.a]) || vistos.has(porId[p.b]);
        if (v && camera && p.andar === andar) { // porta entre a câmera e o jogador
          const [pw, pc, cw] = p.eixo === 'z' ? [pos.z, pos.x, camera.z] : [pos.x, pos.z, camera.x];
          if ((pw < p.w) !== (cw < p.w) && Math.abs(cw - p.w) < 6.5 && Math.abs(pc - p.c) < 5) v = false;
        }
        g.visible = v;
      }
      for (const { g, i, em, emb } of pocos) { const s = ESCADAS[i]; g.visible = (vistos.has(porId[s.pisos[em]]) || vistos.has(porId[s.pisos[emb]])) && !(camera && !subindo && Math.abs(camera.x) > Math.abs(s.x) - .45 && Math.sign(camera.x) === Math.sign(s.x)); }
      elev.visible = [0, 1, 2, 3].some((a) => vistos.has(porId[`el${a}`]));
      return aqui;
    },
    ve: (x, z, andar) => { const e = espacoEm(x, z, andar, .3); return !!e && vistos.has(e); },
  };
}
