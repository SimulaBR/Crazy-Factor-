// Cada sala tem a sua luz, vista de qualquer lugar: quem está no corredor enxerga o escuro lá dentro.
// A luz do teto é uma só na cena; aqui o desenho multiplica por quanto cada ponto da nave está aceso.
// Precisa ser importado antes de qualquer material ser desenhado.
import * as THREE from 'three';
const MAX = 10, cheio = () => new THREE.Vector4(0, 0, 0, 0);
// planta: x0, x1, z0, z1; força: y do piso, y do teto, luz
const planta = Array.from({ length: MAX }, cheio), forca = Array.from({ length: MAX }, cheio), geral = new THREE.Vector4(1, 0, 0, 0); // luz do resto, quantas salas
for (const s of Object.values(THREE.ShaderLib)) Object.assign(s.uniforms, { salaPlanta: { value: planta }, salaForca: { value: forca }, salaGeral: { value: [geral] } }); // em lista, para todos os materiais dividirem os mesmos valores
const trocar = (nome, a, b) => { const c = THREE.ShaderChunk[nome]; if (!c.includes(a)) throw new Error(`luzSala: ${nome}`); THREE.ShaderChunk[nome] = c.replace(a, b); };
THREE.ShaderChunk.lights_pars_begin = `
uniform vec4 salaPlanta[ ${MAX} ];
uniform vec4 salaForca[ ${MAX} ];
uniform vec4 salaGeral[ 1 ];
float luzDaSala( const in vec3 p ) {
  for ( int i = 0; i < ${MAX}; i ++ ) {
    if ( float( i ) >= salaGeral[ 0 ].y ) break;
    vec4 a = salaPlanta[ i ]; vec4 b = salaForca[ i ];
    if ( p.x > a.x && p.x < a.y && p.z > a.z && p.z < a.w && p.y > b.x && p.y < b.y ) return b.z;
  }
  return salaGeral[ 0 ].x;
}
` + THREE.ShaderChunk.lights_pars_begin;
// o ponto anda um pouco para dentro da sala (na direção em que a parede olha), para cada lado da parede ficar com a sua luz
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace('vec3 geometryNormal = normal;', `vec3 geometryNormal = normal;
float luzSala = luzDaSala( cameraPosition + ( vec4( - vViewPosition + normal * 0.1, 0.0 ) * viewMatrix ).xyz );`);
if (!THREE.ShaderChunk.lights_fragment_begin.includes('luzSala')) throw new Error('luzSala: normal');
trocar('lights_fragment_begin', 'getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= luzSala;');
trocar('lights_fragment_begin', 'getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )', 'getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal ) * luzSala');

// lista: [{ x0, x1, z0, z1, y0, y1, luz }], já na ordem de importância
export function luzes(base, lista) {
  const n = Math.min(MAX, lista.length); geral.set(base, n, 0, 0);
  for (let i = 0; i < n; i++) { const e = lista[i]; planta[i].set(e.x0, e.x1, e.z0, e.z1); forca[i].set(e.y0, e.y1, e.luz, 0); }
}
export function semSalas(desenha) { const { x, y } = geral; geral.set(1, 0, 0, 0); try { desenha(); } finally { geral.x = x; geral.y = y; } } // retratos
