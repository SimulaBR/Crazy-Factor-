// Minimapa quase transparente no canto. Mostra o lugar, você e o que é seu para fazer; nunca entrega onde os outros estão.
const LARGURA = 136, PAUSA = 90;
export function criarMinimapa(classe, abrir, ALTURA = 96) {
  const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); c.className = `minimapa ${classe}`.trim(); c.width = LARGURA * d; c.height = ALTURA * d; c.setAttribute('role', 'button'); c.setAttribute('aria-label', 'Abrir o mapa'); c.addEventListener('click', abrir); let em = 0;
  // desenha(g, k): tudo em metros vezes k, com o jogador no centro
  function pintar(p, rumo, k, cor, desenha) {
    const h = performance.now(); if (h - em < PAUSA) return; em = h; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, LARGURA, ALTURA); g.save(); g.beginPath(); g.roundRect(1, 1, LARGURA - 2, ALTURA - 2, 14); g.clip(); g.fillStyle = 'rgba(11,18,48,.62)'; g.fillRect(0, 0, LARGURA, ALTURA);
    g.save(); g.translate(LARGURA / 2 - p.x * k, ALTURA / 2 - p.z * k); g.lineJoin = 'round'; desenha(g, k); g.restore();
    g.translate(LARGURA / 2, ALTURA / 2); g.rotate(-rumo); g.fillStyle = cor; g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 11); g.lineTo(5.6, -6); g.lineTo(0, -3.4); g.lineTo(-5.6, -6); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(1, 1, LARGURA - 2, ALTURA - 2, 14); g.stroke();
  }
  // o que ficou fora da janela aparece como uma marca na beirada, na direção certa
  const beira = (p, q, k, folga = 8) => { const x = (q.x - p.x) * k, z = (q.z - p.z) * k, f = Math.min(1, (LARGURA / 2 - folga) / Math.max(1e-3, Math.abs(x)), (ALTURA / 2 - folga) / Math.max(1e-3, Math.abs(z))); return [p.x * k + x * f, p.z * k + z * f, f < 1]; };
  return { el: c, pintar, beira };
}
