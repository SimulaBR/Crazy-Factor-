// "Como jogar": cartões com foto do próprio jogo. Abre sozinho antes da primeira partida de cada modo e pelo botão, a qualquer hora.
const CONTROLES = { f: 'c1', t: 'Os controles', x: ['O círculo da esquerda anda. Arraste no resto da tela para girar a câmera.', 'O botão grande da direita muda conforme o lugar: fazer tarefa, abrir, denunciar.', 'No canto de cima fica o minimapa. A seta é você. Toque nele para abrir o mapa inteiro.', 'Segure Falar para usar a voz.'] };
const CLASSICO = [
  { f: 'c0', t: 'O seu papel', x: ['Quase todos são tripulantes. Um ou mais são impostores, e ninguém sabe quem.', 'O seu papel aparece só para você no começo. Não mostre a tela!'] }, CONTROLES,
  { f: 'c3', t: 'Tripulante: faça as tarefas', x: ['A lista de tarefas fica embaixo do minimapa. Vá até o lugar e toque no botão grande.', 'Quando todos terminam as tarefas, a tripulação vence.', 'Fique de olho em quem finge que está trabalhando.'] },
  { f: 'c9', t: 'Impostor: não seja descoberto', x: ['Chegue perto de alguém sozinho e toque em Matar. Depois, espere o botão voltar.', 'Finja que faz tarefas, use os dutos e sabote a nave: luz, oxigênio ou gravidade.', 'Você vence quando sobram tantos impostores quanto tripulantes, ou quando o oxigênio acaba.'] },
  { f: 'c4', t: 'Achou um corpo?', x: ['Chegue perto e toque em Denunciar. Todos param e a reunião começa.', 'No refeitório também há um botão para chamar a reunião sem corpo.'] },
  { f: 'c6', t: 'Reunião e voto', x: ['Primeiro conversem: quem estava onde? Depois, toque em quem você quer prender.', 'O mais votado vai preso, com pelo menos 2 votos. Empate não prende ninguém.', 'Prendam todos os impostores e a tripulação vence.'] },
  { f: 'c2', t: 'Dicas finais', x: ['Quem é eliminado vira fantasma: ainda faz as suas tarefas e ajuda o time.', 'Algumas pessoas ganham uma classe com poder especial, como Médico ou Mecânico.', 'Luz apagada ou oxigênio cortado? Corram para consertar!'] }];
const MODOS = {
  classico: ['Clássico', CLASSICO],
  rank: ['Rank', [
    { i: 'modelos/rank4.webp', t: 'O Rank vale estrelas', x: ['A partida é igual à do Clássico, mas sem classes: ninguém tem poder especial.', 'Você entra sozinho ou em dupla.'] },
    { i: 'modelos/rank2.webp', t: 'Ganhar e perder estrelas', x: ['Vitória dá 1 estrela. Derrota tira 1.', 'A cada 4 vitórias seguidas, você ganha 1 estrela a mais.', 'A cada 4 vitórias, ganha também uma proteção, que segura a estrela em uma derrota.'] },
    { i: 'modelos/rank5.webp', t: 'Subir de rank', x: ['Recruta, Tripulante, Engenheiro, Piloto, Comandante e Lenda da Nave.', 'Para mudar de rank, você joga uma série: melhor de 5, ou melhor de 10 para virar Lenda.', 'A temporada dura 3 meses. No fim, você ganha moedas pelo rank em que parou.'] },
    ...CLASSICO.slice(2, 6)]],
  ilha: ['Caça ao tesouro', [
    { f: 't1', t: 'O objetivo', x: ['Sua equipe procura baús enterrados na ilha. Só vale o que sair da ilha com vocês!', 'Cada partida dura 12 minutos.'] },
    { f: 't2', t: 'O detector', x: ['As barras no alto da tela acendem quando você chega perto de um baú.', 'Quanto mais barras, mais perto. No máximo do sinal, pare e cave.'] },
    { f: 't3', t: 'Cavar', x: ['Toque em Cavar e espere. Se você andar, para de cavar.', 'Quem carrega o baú anda mais devagar. Peça proteção para a equipe!'] },
    { f: 't1', t: 'O taco', x: ['O taco derruba quem estiver perto por alguns segundos. Ninguém é eliminado.', 'Quem cai solta o tesouro no chão, e qualquer um pode pegar.'] },
    { f: 't2', t: 'Sair com o tesouro', x: ['Use a Pedra do retorno e fique parado até ela terminar.', 'Se derrubarem você antes, precisa começar de novo.', 'Junte os fragmentos da bússola para ganhar um cartão de moedas.'] }]],
  ruinas: ['Ruínas do planeta', [
    { f: 'r1', t: 'Escolha onde descer', x: ['Toque em um lugar do mapa antes de a nave pousar.', 'Lugares famosos têm mais tesouro, e também mais gente.'] },
    { f: 'r2', t: 'Procure coisas de valor', x: ['Quebre vasos, abra caixas e procure bombas.', 'Portas trancadas e baús só abrem com bomba. Depois de colocar, corra para longe!'] },
    { f: 'r3', t: 'O taco', x: ['O taco derruba por alguns segundos e faz a pessoa soltar parte do que leva.', 'Ande com a equipe: sozinho é mais fácil de cair.'] },
    { f: 'r2', t: 'A nave de saída', x: ['A seta no alto mostra a nave de saída mais perto e a distância.', 'Fique dentro do círculo dela até a contagem acabar. Quem não sai perde tudo.', 'Quando o tempo acaba, sobra só uma nave. Corra!', 'A relíquia é muito rara e vale um cartão de moedas.'] }]],
  bandeira: ['Pega a bandeira', [
    { f: 'b2', t: 'O objetivo', x: ['Pegue a bandeira do outro time e traga para a sua base.', 'Ganha quem fizer 3 pontos primeiro, ou quem tiver mais pontos em 8 minutos.'] },
    { f: 'b1', t: 'Escolha o seu elemento', x: ['Fogo ataca, Gelo defende, Raio caça e Vento corre com a bandeira.', 'Combinem antes: um time com elementos diferentes fica mais forte.'] },
    { f: 'b3', t: 'Os quatro poderes', x: ['Bola: atira no adversário que está na sua frente.', 'Escudo: segura os ataques por pouco tempo.', 'Impulso: uma arrancada para fugir ou alcançar alguém.', 'Onda: acerta todo mundo em volta de você.'] },
    { f: 'b2', t: 'Atacar e defender', x: ['Quem leva a bandeira anda mais devagar e precisa de proteção.', 'Se derrubarem quem leva, a bandeira cai. Encoste na sua para ela voltar à base.', 'Quem cai levanta depois de alguns segundos.'] }]],
  infiltracao: ['Infiltração 5v5', [
    { f: 'i1', t: 'Dois times, dois espiões', x: ['São 5 contra 5. Cada time tem um espião escondido na ala do outro.', 'Você sabe quem é o espião do seu time. Não sabe quem é o espião na sua ala.', 'Ganha o time com mais pontos.'] },
    { f: 'i2', t: 'Faça as tarefas', x: ['Cada tarefa vale 10 pontos. O time que terminar todas vence na hora.', 'No centro aparece uma tarefa neutra, que vale 25 para quem chegar primeiro.'] },
    { f: 'i3', t: 'Junte 3 provas', x: ['Para prender alguém, a sua ala precisa de 3 provas. Elas aparecem no painel da esquerda.', 'Leve o corpo caído até a Enfermaria e examine, siga as pegadas e use o Aparelho de provas.', 'Todos usam o mesmo uniforme. Olhe o número de cada um!'] },
    { f: 'i5', t: 'A reunião', x: ['Achou um corpo ou tem provas? Chame a reunião na mesa do centro.', 'Cada ala vota só na própria gente, e precisa de mais da metade dos votos.', 'Prender o espião dá 100 pontos. Prender um inocente tira 50.'] },
    { f: 'i4', t: 'Se você for o espião', x: ['Finja que trabalha e espere alguém ficar sozinho. Cada eliminação vale 20 pontos.', 'Você pode sabotar, usar dutos e se disfarçar com o número de outro.', 'Se sobrar só um tripulante na ala, o seu time ganha 50 pontos e a partida acaba.'] }]],
  cosmica: ['Bandeira cósmica', [
    { f: 'k1', t: 'O objetivo', x: ['Pegue a bandeira do outro time e traga para a sua base.', 'Ganha quem fizer 3 pontos primeiro, ou quem tiver mais pontos em 8 minutos.', 'O visual não muda nada na força: todos têm as mesmas armas e a mesma vida.'] },
    { f: 'k2', t: 'Rifle e machado', x: ['Segure o botão grande para atirar. O botão pequeno troca para o machado.', 'Giro: gira com o machado, acerta quem está em volta e recupera a sua vida.', 'Escudo: a poeira galática segura os golpes por pouco tempo.'] },
    { f: 'k3', t: 'O chute e a água', x: ['O chute joga a pessoa longe. Use nas pontes e na beira do tanque!', 'Na água não dá para atacar. Empurre contra a beirada para sair.', 'Quem cai na água com a bandeira perde ela.'] },
    { f: 'k4', t: 'Três pisos', x: ['Suba pelas rampas. As pontes de cima são o caminho mais curto, mas não têm proteção.', 'Dá para pular de qualquer piso sem perder vida.', 'Quem é eliminado volta em 15 segundos na própria bandeira.'] }]] };
const guarda = (k) => `nave-aprendi-${k}`;
export const jaAprendeu = (k) => { try { return localStorage.getItem(guarda(k)) === '1'; } catch { return false; } };
const aprendeu = (k) => { try { localStorage.setItem(guarda(k), '1'); } catch { /* sem armazenamento */ } };
const el = (t, c = '', x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
// depois: o que acontece ao terminar (a partida, quando abriu sozinho). Sem ele, só fecha.
export function comoJogar(k, dentro, depois) {
  const [nome, l] = MODOS[k]; let n = 0; dentro.querySelector('.ajuda')?.remove();
  const a = el('section', 'ajuda'), foto = el('img'), fig = el('div', 'a-foto'), lado = el('div', 'a-texto'), conta = el('small'), h = el('h2'), ul = el('ul'), pontos = el('div', 'a-pontos'), pe = el('div', 'a-pe');
  const b = (t, c, faz) => { const q = el('button', c, t); q.type = 'button'; q.addEventListener('click', faz); return q; };
  a.setAttribute('role', 'dialog'); a.setAttribute('aria-label', `Como jogar: ${nome}`); foto.alt = ''; fig.append(foto); pontos.setAttribute('aria-hidden', 'true');
  const sair = (vai) => { aprendeu(k); a.remove(); if (vai) depois?.(); }, volta = b('Voltar', 'claro', () => { if (n) { n--; pinta(); } }), vai = b('', 'forte', () => { if (n < l.length - 1) { n++; pinta(); } else sair(true); }), fecha = b(depois ? 'Pular' : 'Fechar', 'a-fecha', () => sair(true));
  pe.append(volta, vai); lado.append(conta, h, ul, pontos, pe); a.append(fig, lado, fecha); l.forEach(() => pontos.append(el('i')));
  function pinta() {
    const c = l[n], fim = n === l.length - 1; foto.src = c.i ?? `modelos/j_${c.f}.webp`; fig.classList.toggle('medalha', !!c.i); conta.textContent = `${nome}, ${n + 1} de ${l.length}`; h.textContent = c.t; ul.replaceChildren(...c.x.map((t) => el('li', '', t))); ul.scrollTop = 0;
    [...pontos.children].forEach((p, i) => p.classList.toggle('aqui', i === n)); volta.disabled = !n; vai.textContent = fim ? (depois ? 'Jogar' : 'Entendi') : 'Próximo'; const s = l[n + 1]; if (s?.f) new Image().src = `modelos/j_${s.f}.webp`;
  }
  pinta(); dentro.append(a);
}
// antes da primeira partida do modo mostra as regras; depois disso entra direto
export const antesDeJogar = (k, dentro, faz) => () => (jaAprendeu(k) ? faz() : comoJogar(k, dentro, faz));
