// Servidor das partidas do Crazy Factor (Cloudflare Workers).
export { Sala } from './sala.js';
export { Portaria } from './portaria.js';
const pode = (origem, env) => String(env.SITES || '').split(',').map((s) => s.trim()).includes(origem);
export default {
  async fetch(req, env) {
    const u = new URL(req.url), ws = req.headers.get('Upgrade')?.toLowerCase() === 'websocket';
    if (!ws) return new Response(u.pathname === '/' ? `Crazy Factor: servidor das partidas no ar.\nGravar resultados: ${env.CHAVE_PARTIDAS ? 'ligado' : 'falta a CHAVE_PARTIDAS'}` : 'Não existe', { status: u.pathname === '/' ? 200 : 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    if (!pode(req.headers.get('Origin') ?? '', env)) return new Response('Site não autorizado', { status: 403 });
    if (u.pathname === '/portaria') return env.PORTARIA.get(env.PORTARIA.idFromName('unica'), { locationHint: 'sam' }).fetch(new Request('https://portaria/ligar', req));
    const tv = /^\/ver\/([A-Z0-9]{12})$/.exec(u.pathname); if (tv) return env.PORTARIA.get(env.PORTARIA.idFromName('unica'), { locationHint: 'sam' }).fetch(new Request(`https://portaria/ver/${tv[1]}`, req)); // transmissão: só assiste
    const as = /^\/assistir\/([0-9a-f-]{36})\/([A-Z0-9]{12})$/.exec(u.pathname); if (as) return env.SALA.get(env.SALA.idFromName(as[1]), { locationHint: 'sam' }).fetch(new Request(`https://sala/assistir/${as[2]}`, req));
    const s = /^\/sala\/([0-9a-f-]{36})$/.exec(u.pathname); if (s) return env.SALA.get(env.SALA.idFromName(s[1]), { locationHint: 'sam' }).fetch(new Request('https://sala/ligar', req));
    return new Response('Não existe', { status: 404 });
  },
};
