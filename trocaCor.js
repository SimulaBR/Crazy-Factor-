// Troca a cor do traje de um personagem *_leve.glb no Three.js.
// A máscara do traje fica no canal vermelho da textura metallicRoughness,
// então pelo, bico, bandeiras e emblemas não mudam de cor.
import * as THREE from 'three';

export const CORES = {
  vermelho: 0xd72828, azul: 0x285ad7, verde: 0x2d9b4b, amarelo: 0xf5cd2d,
  laranja: 0xf08228, roxo: 0x8241c3, rosa: 0xeb6eaf, ciano: 0x46c8dc,
  marrom: 0x784b2d, preto: 0x3c3c44, branco: 0xf0f0f0, limao: 0x96d746,
  vinho: 0x7a1836, turquesa: 0x0c8a7e, bege: 0xdcbf8e, cinza: 0x8a939a,
};

// personagem: a cena do GLB já clonada para este jogador (SkeletonUtils.clone)
export function trocarCor(personagem, cor) {
  personagem.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    let mat = obj.material;
    if (!mat.userData.corTraje) {
      // cada jogador precisa do próprio material; sem isso todos mudam juntos
      mat = obj.material = mat.clone();
      const corTraje = { value: new THREE.Color(0xffffff) };
      mat.userData = { corTraje };
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.corTraje = corTraje;
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform vec3 corTraje;')
          .replace(
            '#include <metalnessmap_fragment>',
            '#include <metalnessmap_fragment>\ndiffuseColor.rgb *= mix(vec3(1.0), corTraje, texelMetalness.r);'
          );
      };
    }
    mat.userData.corTraje.value.set(cor);
  });
}
