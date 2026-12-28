// Personagens Lendários: o que aparece junto das animações deles. É só enfeite: não esconde, não machuca e não muda a partida.
import * as THREE from 'three';
import { trocarPeca } from './pecas3d.js?v=261228143822';
const PI = Math.PI, V = () => new THREE.Vector3();
export const LENDAS = {
  Mago: { botao: 'Magia', ritmo: 1, transicao: .2 },
  Gorila: { botao: 'Corda', ritmo: 1, transicao: .32 },
  Samurai: { botao: 'Espada', ritmo: 1, transicao: .2 },
};
export const OCIOSO = 'Lendario_Ocioso', GESTO = 'Lendario_Gesto', GIRO = 'Lendario_Giro', PARADO_DEMAIS = 45, ESPERA_GESTO = 8;
const desenho = (n, pinta) => { const c = document.createElement('canvas'); c.width = c.height = n; pinta(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
let T_ = null;
const texturas = () => (T_ ??= {
  luz: desenho(64, (g, n) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); r.addColorStop(0, '#fff'); r.addColorStop(.2, 'rgba(255,255,255,.7)'); r.addColorStop(.45, 'rgba(255,255,255,.22)'); r.addColorStop(.75, 'rgba(255,255,255,.04)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, n, n); }),
  fumaca: desenho(128, (g, n) => { for (let i = 0; i < 46; i++) { const a = i * 2.4, d = Math.sqrt(i / 46) * n * .3, x = n / 2 + Math.cos(a) * d, y = n / 2 + Math.sin(a) * d, r0 = n * (.1 + .09 * ((i * 7) % 5) / 5), r = g.createRadialGradient(x, y, 0, x, y, r0), v = 205 + (i * 13) % 50; r.addColorStop(0, `rgba(${v},${v},${v},.34)`); r.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = r; g.fillRect(0, 0, n, n); } }),
  corda: (() => { const t = desenho(64, (g, n) => { g.fillStyle = '#8a6233'; g.fillRect(0, 0, n, n); g.strokeStyle = '#c69a5c'; g.lineWidth = 9; for (let i = -n; i < n * 2; i += 21) { g.beginPath(); g.moveTo(i, n); g.lineTo(i + n * .8, 0); g.stroke(); } g.strokeStyle = '#5a3d1c'; g.lineWidth = 3; for (let i = -n + 9; i < n * 2; i += 21) { g.beginPath(); g.moveTo(i, n); g.lineTo(i + n * .8, 0); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(),
});
const luz = (cor, soma = true) => new THREE.SpriteMaterial({ map: texturas().luz, color: cor, transparent: true, depthWrite: false, fog: false, ...(soma ? { blending: THREE.AdditiveBlending } : {}) });
const gAnel = new THREE.RingGeometry(.82, 1, 48); gAnel.rotateX(-PI / 2);
const gPlano = new THREE.PlaneGeometry(1, 1); gPlano.rotateX(PI / 2); // olha para baixo: de cima ninguém é coberto

// teto(o): { y, x0, x1, z0, z1 } da sala, ou null ao ar livre. som(nome, o, força)
export function criarLendas({ cena, teto, som }) {
  const vivos = [], estados = new Map(), a = V(), b = V(), c = V();
  const solta = (obj, dura, faz) => { cena.add(obj); vivos.push({ obj, t: 0, dura, faz }); return obj; };
  const joga = (obj) => { cena.remove(obj); obj.traverse((m) => { if (m.material && !m.userData.fica) m.material.dispose(); if (m.userData.geo) m.geometry.dispose(); }); };
  const osso = (o, n) => { const k = (o.ossosL?.corpo === o.corpo ? o.ossosL : (o.ossosL = { corpo: o.corpo })); return k[n] ??= o.corpo.getObjectByName(n); };
  const anel = (x, y, z, cor, raio, dura = .6) => solta(Object.assign(new THREE.Mesh(gAnel, new THREE.MeshBasicMaterial({ color: cor, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }))), dura, (m, k) => { m.position.set(x, y, z); m.scale.setScalar(.2 + raio * (1 - (1 - k) ** 2)); m.material.opacity = .85 * (1 - k); });
  const faiscas = (x, y, z, cor, n, forca, dura = .7, sobe = 2.4) => { for (let i = 0; i < n; i++) { const an = i / n * PI * 2 + Math.random() * .5, v = forca * (.5 + Math.random() * .6), vy = sobe * (.4 + Math.random() * .8), s = .1 + Math.random() * .1; solta(new THREE.Sprite(luz(cor)), dura * (.7 + Math.random() * .5), (m, k, t) => { m.position.set(x + Math.sin(an) * v * t, Math.max(.05, y + vy * t - 4.2 * t * t), z + Math.cos(an) * v * t); m.scale.setScalar(s * (1 - k * .7)); m.material.opacity = 1 - k; }); } };

  // ---------- mago
  function fumaca(o, x, z, chao) {
    const t = teto(o), y = t ? t.y - .1 : chao + 4.2, cores = [0xb79cff, 0x8f6bff, 0xd9c8ff, 0x7fd0ff];
    for (let i = 0; i < 18; i++) {
      const an = i * 2.4, longe = .25 + Math.sqrt(i / 18) * 3.1, r = 1.5 + (i % 4) * .28, atraso = longe * .13, gira = (i % 2 ? 1 : -1) * (.12 + (i % 3) * .05), m = new THREE.Mesh(gPlano, new THREE.MeshBasicMaterial({ map: texturas().fumaca, color: cores[i % 4], transparent: true, depthWrite: false, opacity: 0, fog: false }));
      solta(m, 6.2, (q, k, s) => { const f = Math.max(0, s - atraso), e = 1 - Math.exp(-f * 1.5), l = r * (.35 + .65 * e) / 2; let px = x + Math.sin(an + f * .05) * longe * e, pz = z + Math.cos(an + f * .05) * longe * e; if (t) { px = Math.max(t.x0 + l, Math.min(t.x1 - l, px)); pz = Math.max(t.z0 + l, Math.min(t.z1 - l, pz)); } q.position.set(px, y - .004 * i - .05 * Math.sin(f + i), pz); q.scale.setScalar(l * 2); q.rotation.y = an + f * gira; q.material.opacity = .62 * Math.min(1, f * 3) * Math.min(1, (1 - k) * 2.4); });
    }
    anel(x, y - .02, z, 0xc9b2ff, 2.2, .7); som('fumaca', o, .8);
  }
  function mago(o, s, dt, t) {
    const d = osso(o, 'mixamorigRightHand'), e = osso(o, 'mixamorigLeftHand'); if (!d || !e) return;
    s.bola ??= (() => { const g = new THREE.Group(), n = new THREE.Sprite(luz(0xffffff)), h = new THREE.Sprite(luz(0x9a6bff)); g.add(h, n); g.graos = Array.from({ length: 7 }, (_, i) => { const q = new THREE.Sprite(luz(i % 2 ? 0x7fd8ff : 0xffd27a)); q.scale.setScalar(.07 + (i % 3) * .025); g.add(q); return q; }); g.nucleo = n; g.halo = h; cena.add(g); return g; })();
    const g = s.bola; let tam;
    if (o.atual === OCIOSO) { d.getWorldPosition(a); e.getWorldPosition(b); c.copy(a).add(b).multiplyScalar(.5); const perto = Math.max(0, 1 - a.distanceTo(b) / 1.3); c.x += Math.sin(o.rumo) * .34; c.z += Math.cos(o.rumo) * .34; c.y += .2 + Math.sin(t * 2.2) * .05; tam = (.3 + .22 * perto + .03 * Math.sin(t * 9)) * Math.min(1, t * 1.4) * Math.min(1, Math.max(0, (s.dura - t) * 1.6)); if (!s.soou) { s.soou = 1; som('feitico', o, .45); } }
    else { d.getWorldPosition(c); c.x += Math.sin(o.rumo) * .1; c.z += Math.cos(o.rumo) * .1; c.y += .12; tam = t < 1.06 ? .5 * Math.min(1, t * 1.3) : 0; if (!s.soou) { s.soou = 1; som('feitico', o, .6); }
      if (t >= 1.06 && !s.foi) { s.foi = 1; const x = c.x, y0 = c.y, z = c.z, chao = o.grupo.position.y, y1 = teto(o)?.y ?? chao + 4.2; som('lanca', o, .7); solta(new THREE.Sprite(luz(0xb48cff)), .2, (m, k) => { m.position.set(x, y0 + (y1 - y0) * k, z); m.scale.set(.6, 1.1, 1); }); setTimeout(() => { if (!acabou) { faiscas(x, y1 - .12, z, 0xffd98a, 9, 1.7, .9, .2); fumaca(o, x, z, chao); } }, 190); } }
    g.visible = tam > .01; if (!g.visible) return; g.position.lerp(c, g.nova ? 1 - Math.exp(-dt * 14) : 1); g.nova = 1; g.nucleo.scale.setScalar(tam * .62); g.halo.scale.setScalar(tam * 1.75); g.graos.forEach((q, i) => { const w = t * (2.4 + i * .23) + i * .9, r = tam * (.75 + .25 * Math.sin(t * 1.3 + i)); q.position.set(Math.cos(w) * r, Math.sin(w * 1.3 + i) * r * .6, Math.sin(w) * r); });
  }

  // ---------- gorila
  function navezinha() {
    const g = new THREE.Group(), p = (geo, cor, y, mais = {}) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: cor, roughness: .45, metalness: .2, ...mais })); m.userData.geo = 1; m.position.y = y; g.add(m); return m; };
    p(new THREE.SphereGeometry(.62, 20, 12).scale(1, .32, 1), 0xe6ecee, 0); p(new THREE.TorusGeometry(.6, .07, 8, 28).rotateX(PI / 2), 0xff8a1f, 0); p(new THREE.SphereGeometry(.3, 16, 10, 0, PI * 2, 0, PI / 2), 0x8fe3ff, .12, { transparent: true, opacity: .75 }); p(new THREE.CylinderGeometry(.16, .22, .12, 14), 0x39464d, -.2); return g;
  }
  function gorila(o, s, dt, t) {
    if (o.atual === OCIOSO) { // cada batida no peito faz som e uma ondinha
      const p = osso(o, 'mixamorigSpine2'); if (!p) return; p.getWorldPosition(c);
      for (const n of ['mixamorigLeftHand', 'mixamorigRightHand']) { const m = osso(o, n); if (!m) continue; m.getWorldPosition(a); const q = a.distanceTo(c), v = (q - (s[n] ?? q)) / Math.max(dt, .001); if (v < -.5) s[n + 'v'] = 1; else if (s[n + 'v'] && v >= 0) { s[n + 'v'] = 0; if (t > .5 && t - (s.bateu ?? -1) > .14) { s.bateu = t; som('peito', o, .8); const x = a.x, y = a.y, z = a.z; solta(new THREE.Sprite(luz(0xffe2a8)), .28, (m_, k) => { m_.position.set(x, y, z); m_.scale.setScalar(.25 + .5 * k); m_.material.opacity = .55 * (1 - k); }); } } s[n] = q; }
      return;
    }
    const e = osso(o, 'mixamorigLeftHand'), d = osso(o, 'mixamorigRightHand'); if (!e || !d) return;
    if (!s.corda) { const alto = teto(o), y1 = alto ? alto.y : o.grupo.position.y + 4.9, tx = texturas().corda.clone(); tx.repeat.set(1, 9); s.y1 = y1; const g = new THREE.CylinderGeometry(.045, .045, 1, 8); g.translate(0, -.5, 0); s.corda = new THREE.Group(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tx, roughness: .9 })); m.userData.geo = 1; const no = new THREE.Mesh(new THREE.SphereGeometry(.085, 10, 8), new THREE.MeshStandardMaterial({ color: 0x9b7040, roughness: .9 })); no.userData.geo = 1; s.corda.add(m, no); s.fio = m; s.no = no; if (!alto) { s.nav = navezinha(); s.corda.add(s.nav); } cena.add(s.corda); som('corda', o, .6); }
    e.getWorldPosition(a); d.getWorldPosition(b); const LARGA = .72;
    if (t < LARGA || s.x === undefined) { s.x = (a.x + b.x) / 2; s.z = (a.z + b.z) / 2; s.base = Math.min(a.y, b.y) - .75; }
    const k = Math.max(0, t - LARGA), desce = Math.min(1, t / .16), some = Math.min(1, Math.max(0, (k - .55) / .5)), comp = Math.max(.02, (s.y1 - s.base) * desce * (1 - some));
    s.corda.visible = some < 1; s.corda.position.set(s.x, s.y1, s.z); s.corda.rotation.set(0, 0, 0); const g_ = k ? Math.sin(k * 7) * .16 * Math.exp(-k * 1.4) : 0; s.fio.scale.set(1, comp, 1); s.fio.rotation.x = s.no.rotation.x = g_; s.no.position.set(0, -comp * Math.cos(g_), -comp * Math.sin(g_)); if (s.nav) { s.nav.position.y = .15 + some * 3; s.nav.rotation.y = t * 2; }
    if (!s.pulou && t > LARGA) { s.pulou = 1; som('salto', o, .6); }
    if (!s.caiu && t > 1.0) { const f = osso(o, 'mixamorigLeftFoot'); f?.getWorldPosition(c); if (!f || c.y < o.grupo.position.y + .32 || t > 1.7) { s.caiu = 1; const p = o.grupo.position; som('pouso', o, 1); anel(p.x, p.y + .04, p.z, 0xffd9a0, 1.7, .55); poeira(p.x, p.y, p.z); } }
  }
  const poeira = (x, y, z) => { for (let i = 0; i < 9; i++) { const an = i / 9 * PI * 2, m = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturas().fumaca, color: 0xd8cdb8, transparent: true, depthWrite: false })); solta(m, .8, (q, k) => { const r = .35 + 1.0 * (1 - (1 - k) ** 2); q.position.set(x + Math.sin(an) * r, y + .15 + k * .2, z + Math.cos(an) * r); q.scale.setScalar(.35 + k * .55); q.material.opacity = .5 * (1 - k); }); } };

  // ---------- samurai: a espada vai para a mão e deixa um rastro
  const N = 16;
  function espada(o) {
    if (o.corpo.userData.katana) return o.corpo.userData.katana; const mao = osso(o, 'mixamorigRightHand'), dedo = osso(o, 'mixamorigRightHandMiddle1'), polegar = osso(o, 'mixamorigRightHandThumb1'); if (!mao || !dedo || !polegar) return null;
    const g = new THREE.Group(), m = new THREE.Group(); o.corpo.updateWorldMatrix(true, true); mao.getWorldScale(a); const f = dedo.position.clone().normalize(), l = polegar.position.clone().addScaledVector(f, -polegar.position.dot(f)).normalize(), x = V().crossVectors(l, f).normalize();
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, l, f)); g.position.copy(dedo.position).multiplyScalar(.95); g.scale.setScalar(1 / a.x); m.position.y = .47; m.scale.set(1.7, 1, 1.7); g.add(m); trocarPeca(m, 'KatanaL'); mao.add(g); return (o.corpo.userData.katana = g);
  }
  function samurai(o, s, dt, t) {
    const k = espada(o); if (!k) return; k.visible = true; k.updateWorldMatrix(true, false); a.set(0, .3, 0).applyMatrix4(k.matrixWorld); b.set(0, 1.1, 0).applyMatrix4(k.matrixWorld);
    if (!s.rastro) { const g = new THREE.BufferGeometry(), p = new Float32Array(N * 6), q = new Float32Array(N * 8), ix = []; for (let i = 0; i < N - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('color', new THREE.BufferAttribute(q, 4)); g.setIndex(ix); s.rastro = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false })); s.rastro.frustumCulled = false; s.rastro.userData.geo = 1; s.hist = []; cena.add(s.rastro); }
    const v = s.ponta ? b.distanceTo(s.ponta) / Math.max(dt, .001) : 0; s.ponta = b.clone(); s.hist.unshift([a.clone(), b.clone(), Math.min(1, Math.max(0, (v - 2.5) / 6))]); s.hist.length = Math.min(s.hist.length, N);
    const p = s.rastro.geometry.attributes.position, q = s.rastro.geometry.attributes.color; for (let i = 0; i < N; i++) { const [x, y, f] = s.hist[Math.min(i, s.hist.length - 1)], w = f * (1 - i / (N - 1)) ** 1.5; p.setXYZ(i * 2, x.x, x.y, x.z); p.setXYZ(i * 2 + 1, y.x, y.y, y.z); q.setXYZW(i * 2, 1, .62, .2, 0); q.setXYZW(i * 2 + 1, 1, .86 - .5 * i / N, .45 - .4 * i / N, w * .85); } p.needsUpdate = q.needsUpdate = true;
    if (v > 7 && !s.zunindo) { s.zunindo = 1; som('espada', o, .6); } else if (v < 3) s.zunindo = 0;
    const chao = o.grupo.position.y;
    if (o.atual === GESTO && !s.bateu && t > 1.17) { s.bateu = 1; osso(o, 'mixamorigLeftHand')?.getWorldPosition(c); const x = c.x, z = c.z; /* cai do salto com o punho no chão */ som('golpe', o, .9); anel(x, chao + .05, z, 0xffc23a, 2.3, .75); anel(x, chao + .06, z, 0xff5a3c, 1.3, .5); faiscas(x, chao + .1, z, 0xffcf6a, 14, 2.6, .7, 2.6); solta(new THREE.Sprite(luz(0xfff0c0)), .3, (m, k_) => { m.position.set(x, chao + .3, z); m.scale.setScalar(1.1 * (1 - k_ * .5)); m.material.opacity = 1 - k_; }); }
    if (o.atual === OCIOSO && !s.gritou && t > 1.5) { s.gritou = 1; som('grito', o, .7); for (let i = 0; i < 3; i++) setTimeout(() => { if (acabou) return; const y = o.grupo.position; anel(y.x, y.y + .06, y.z, i % 2 ? 0xff7a4a : 0xffd98a, 1.9, .8); }, i * 230); solta(new THREE.Sprite(luz(0xffffff)), 1, (m, k_) => { m.position.copy(s.ponta ?? b); m.scale.setScalar(.25 + .75 * Math.sin(k_ * PI)); m.material.opacity = Math.sin(k_ * PI); }); }
  }

  const FAZ = { Mago: mago, Gorila: gorila, Samurai: samurai }; let acabou = false;
  const guardarTudo = (o, s) => { for (const k of ['bola', 'corda', 'rastro']) if (s[k]) joga(s[k]); if (o.corpo?.userData.katana) o.corpo.userData.katana.visible = false; estados.delete(o); };
  return {
    // chamada a cada quadro para cada pessoa, depois de mexer a animação dela
    passo(o, dt) {
      const qual = o.clipes && (o.lenda?.c === o.clipes ? o.lenda.n : (o.lenda = { c: o.clipes, n: o.clipes.some((x) => x.name === GESTO) ? o.corpo?.getObjectByProperty('isSkinnedMesh', true)?.name : '' }).n), s0 = estados.get(o), vale = FAZ[qual] && o.grupo.visible && (o.atual === OCIOSO || o.atual === GESTO || (o.atual === GIRO && qual === 'Samurai')) ? o.acoes[o.atual] : null;
      if (qual === 'Samurai' && !o.corpo.userData.katana) { const k = espada(o); if (k) k.visible = false; } // já deixa a espada carregada
      if (!vale) { if (s0) guardarTudo(o, s0); return; }
      let s = s0; if (s && (s.anim !== o.atual || s.corpo !== o.corpo || vale.time < s.t - .3 && o.atual !== GIRO)) { guardarTudo(o, s); s = null; } if (!s) estados.set(o, s = { anim: o.atual, corpo: o.corpo, t: 0, dura: vale.getClip().duration });
      s.t = vale.time; s.visto = 1; FAZ[qual](o, s, dt, vale.time);
    },
    fim(dt) { for (const [o, s] of estados) { if (!s.visto) guardarTudo(o, s); s.visto = 0; } for (let i = vivos.length - 1; i >= 0; i--) { const v = vivos[i]; v.t += dt; if (v.t >= v.dura) { joga(v.obj); vivos.splice(i, 1); } else v.faz(v.obj, v.t / v.dura, v.t); } },
    acabar() { acabou = true; for (const v of vivos) joga(v.obj); vivos.length = 0; for (const [o, s] of [...estados]) guardarTudo(o, s); },
  };
}
