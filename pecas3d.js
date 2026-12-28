// Peças feitas no Meshy para os eventos. Até chegarem (ou se a internet falhar), fica no lugar o desenho simples.
import * as THREE from 'three';
import { GLTFLoader } from './lib/GLTFLoader.js?v=261228072100';
const prontas = new Map(), leitor = new GLTFLoader();
const baixar = async (nome) => { const r = await fetch(`./modelos/${nome}.txt`); if (!r.ok) throw new Error(`${nome}: ${r.status}`); const t = atob(await r.text()), b = new Uint8Array(t.length); for (let i = 0; i < b.length; i++) b[i] = t.charCodeAt(i); let m = null; (await leitor.parseAsync(b.buffer, './')).scene.traverse((o) => { if (o.isMesh) m ??= o; }); return m; };
const peca = (nome) => { if (!prontas.has(nome)) prontas.set(nome, baixar(nome).catch((e) => { console.warn('peça não carregou', e); prontas.delete(nome); return null; })); return prontas.get(nome); };
export const trocarPeca = (grupo, nome) => peca(nome).then((m) => { if (!m) return; grupo.clear(); const q = new THREE.Mesh(m.geometry, m.material); q.castShadow = q.receiveShadow = true; grupo.add(q); });
export const trocarSerie = (serie, nome) => peca(nome).then((m) => { if (m) { serie.geometry = m.geometry; serie.material = m.material; } });
