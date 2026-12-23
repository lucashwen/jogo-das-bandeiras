/* Modo "Achar no mapa": aparece o nome e a pessoa toca no país, num mapa-múndi em branco com zoom.
   Fronteiras: Natural Earth, pelo pacote world-atlas. */
const MAPAS = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-';
const ISO = 'af004 bd050 bt064 in356 ir364 mv462 np524 pk586 lk144 sa682 am051 az031 bh048 qa634 ae784 ge268 ye887 iq368 il376 jo400 kw414 lb422 om512 ps275 sy760 tr792 bn096 kh116 ph608 id360 la418 my458 mm104 sg702 th764 tl626 vn704 kz398 kg417 tj762 tm795 uz860 cn156 kp408 kr410 jp392 mn496 za710 bw072 sz748 ls426 na516 ao024 cm120 td148 ga266 gq226 cf140 cd180 cg178 st678 ss728 dz012 eg818 ly434 ma504 sd729 tn788 bj204 bf854 cv132 ci384 gm270 gh288 gn324 gw624 lr430 ml466 mr478 ne562 ng566 sn686 sl694 tg768 bi108 km174 dj262 er232 et231 mg450 mw454 mu480 mz508 ke404 rw646 sc690 so706 tz834 ug800 zm894 zw716 al008 ba070 bg100 hr191 mk807 me499 ro642 rs688 de276 be056 fr250 li438 lu442 mc492 nl528 ch756 ad020 cy196 es724 gr300 it380 mt470 pt620 sm674 va336 at040 sk703 si705 hu348 pl616 cz203 by112 md498 ru643 ua804 dk208 ee233 fi246 ie372 is352 lv428 lt440 no578 gb826 se752 ag028 bs044 bb052 cu192 dm212 gd308 ht332 jm388 do214 lc662 kn659 vc670 tt780 ar032 bo068 br076 cl152 co170 ec218 gy328 py600 pe604 sr740 uy858 ve862 bz084 cr188 sv222 gt320 hn340 ni558 pa591 ca124 us840 mx484 au036 nz554 fj242 sb090 pg598 vu548 mh584 fm583 nr520 pw585 ki296 ws882 to776 tv798'.split(' ');
const porNumero = Object.fromEntries(ISO.map(x => [x.slice(2), lista.find(p => p.id === x.slice(0, 2))]));
// territórios que não são países: contam como o país que governa cada um
const DONOS = { us: '580 850 316 016 630', gb: '239 086 654 612 660 238 136 060 092 796 500 832 831 833', fr: '666 876 663 652 258 540 260', nl: '533 531 534', dk: '304 234', nz: '570 184', au: '334 574 Indian', cn: '446 344', fi: '248' };
const donoDe = Object.fromEntries(Object.entries(DONOS).flatMap(([id, n]) => n.split(' ').map(x => [x, lista.find(p => p.id === id)])));

// o mundo inteiro mede 1000 de largura (projeção de Mercator)
const mundoX = lon => (lon + 180) / .36;
const mundoY = lat => 500 - Math.log(Math.tan(Math.PI / 4 + Math.max(-80, Math.min(84, lat)) * Math.PI / 360)) * 500 / Math.PI;

// lê o arquivo do mapa e devolve os países: { p, aneis, caixa, foco, centro, tam }
async function carregarMapa(detalhe) {
  const t = await (await fetch(`${MAPAS}${detalhe}.json`)).json();
  const { scale: e, translate: d } = t.transform;
  const arcos = t.arcs.map(a => { let x = 0, y = 0; return a.map(q => [mundoX((x += q[0]) * e[0] + d[0]), mundoY((y += q[1]) * e[1] + d[1])]); });
  const anel = ids => ids.flatMap((i, n) => { const a = i < 0 ? [...arcos[~i]].reverse() : arcos[i]; return n ? a.slice(1) : a; });
  // quem passa da borda do mapa (Rússia, Fiji) continua do outro lado, sem riscar o mundo todo
  const emendar = a => { let x0 = a[0][0], volta = 0; return a.map(([x, y]) => { if (x - x0 > 500) volta -= 1000; else if (x - x0 < -500) volta += 1000; x0 = x; return [x + volta, y]; }); };
  const paises = new Map();
  t.objects.countries.geometries.forEach((g, i) => {
    if (g.id === '010' || !g.arcs) return; // sem a Antártida
    const dono = donoDe[g.id || g.properties.name.split(' ')[0]];
    const chave = g.id || 'x' + i, c = paises.get(chave) || { p: porNumero[g.id] || dono, territorio: !!dono, aneis: [] };
    (g.type === 'Polygon' ? [g.arcs] : g.arcs).forEach(pol => pol.forEach(a => c.aneis.push(emendar(anel(a)))));
    paises.set(chave, c);
  });
  if (!paises.has('798')) { // Tuvalu não vem no mapa: entra como um ponto
    const x = mundoX(179.2), y = mundoY(-8.5), m = .03;
    paises.set('798', { p: porNumero['798'], aneis: [[[x - m, y - m], [x + m, y - m], [x + m, y + m], [x - m, y + m]]] });
  }
  const medir = a => { let c = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of a) c = [Math.min(c[0], x), Math.min(c[1], y), Math.max(c[2], x), Math.max(c[3], y)]; return c; };
  return [...paises.values()].map(c => {
    const caixas = c.aneis.map(medir), area = q => (q[2] - q[0]) * (q[3] - q[1]);
    c.foco = caixas.reduce((a, b) => area(b) > area(a) ? b : a);
    c.caixa = medir(caixas.flatMap(q => [[q[0], q[1]], [q[2], q[3]]]));
    c.centro = [(c.foco[0] + c.foco[2]) / 2, (c.foco[1] + c.foco[3]) / 2];
    c.tam = Math.max(c.foco[2] - c.foco[0], c.foco[3] - c.foco[1]);
    return c;
  });
}
// transforma os anéis em desenho; folga pula pontos muito juntos (fica mais leve)
function desenhoDe(aneis, folga) {
  const d = new Path2D();
  for (const a of aneis) {
    let u = a[0]; const pts = [u];
    for (const q of a) if (Math.abs(q[0] - u[0]) + Math.abs(q[1] - u[1]) > folga) pts.push(u = q);
    if (pts.length < 3) continue;
    pts.forEach((q, i) => i ? d.lineTo(q[0], q[1]) : d.moveTo(q[0], q[1])); d.closePath();
  }
  return d;
}

(() => {
  // [oeste, sul, leste, norte] que aparece no começo de cada continente
  const VISTAS = { mundo: [-180, -56, 180, 78], famosas: [-180, -56, 180, 78], americas: [-125, -56, -34, 58], europa: [-24, 34, 45, 69], africa: [-20, -36, 53, 38], asia: [26, -11, 147, 54], oceania: [110, -48, 215, 18] };
  const COR = { mar: '#8fcedc', terra: '#fff', linha: '#12303b', certo: '#1f9d55', errado: '#ff8f5a', tocado: '#c9341f' };
  let paises = null, L = 0, A = 0, v = { x: 500, y: 450, s: 1 }, voo = 0, pedido = 0, tocado = null;

  const caixa = el('div', 'mapa'), tela2 = el('canvas'), ctx = tela2.getContext('2d'), titulo = el('h1', 'pais pais-mapa');
  tela2.setAttribute('aria-label', 'Mapa-múndi. Toque no país.');
  const zoom = el('div', 'zoom'), pe = el('div', 'mapa-pe');
  const bz = (txt, rotulo, fn) => { const b = botao('', txt, fn); b.setAttribute('aria-label', rotulo); zoom.append(b); };
  bz('+', 'Aproximar', () => voar(perto(2.2))); bz('−', 'Afastar', () => voar(perto(1 / 2.2))); bz('⤢', 'Ver tudo', () => voar(vistaInicial()));
  caixa.append(tela2, zoom, pe);

  const menor = () => L / 1000, maior = () => menor() * 1500;
  const ajustar = q => {
    q.s = Math.max(menor(), Math.min(maior(), q.s)); q.x = (q.x % 1000 + 1000) % 1000;
    const m = A / 2 / q.s, topo = 95, base = 700;
    q.y = Math.max(Math.min(topo + m, base - m), Math.min(Math.max(topo + m, base - m), q.y));
    return q;
  };
  const perto = f => ({ ...v, s: v.s * f });
  const encaixar = ([x0, y0, x1, y1], f = 1) => ({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, s: Math.min(L / (x1 - x0), A / (y1 - y0)) * f });
  const vistaInicial = () => { const [o, s, l, n] = VISTAS[grupo.id] || VISTAS.mundo; return encaixar([mundoX(o), mundoY(n), mundoX(l), mundoY(s)]); };
  const noTela = (x, y) => [(x - v.x) * v.s + L / 2, (y - v.y) * v.s + A / 2];
  const temPonto = c => c.p && !c.territorio && c.tam * v.s < 12 && v.s >= menor() * 5; // bolinha nos países minúsculos, só com zoom

  const redesenhar = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; pintarMapa(); }); };
  const pintarMapa = () => {
    if (!L || !r?.mapa) return;
    const n = tela2.width / L; ctx.setTransform(n, 0, 0, n, 0, 0); ctx.fillStyle = COR.mar; ctx.fillRect(0, 0, L, A);
    if (!paises) return;
    const leve = v.s < menor() * 4, cor = c => c === tocado ? COR.tocado : COR[c.p && r.mapa.get(c.p)] || COR.terra;
    for (const volta of [-1000, 0, 1000]) {
      const e = v.x - L / 2 / v.s - volta, d = v.x + L / 2 / v.s - volta, t = v.y - A / 2 / v.s, b = v.y + A / 2 / v.s;
      const vistos = paises.filter(c => c.caixa[0] < d && c.caixa[2] > e && c.caixa[1] < b && c.caixa[3] > t);
      ctx.setTransform(n * v.s, 0, 0, n * v.s, n * (L / 2 - (v.x - volta) * v.s), n * (A / 2 - v.y * v.s));
      ctx.lineWidth = (leve ? .5 : .9) / v.s; ctx.strokeStyle = COR.linha; ctx.lineJoin = 'round';
      for (const c of vistos) { const q = leve ? c.leve : c.inteiro; ctx.fillStyle = cor(c); ctx.fill(q, 'evenodd'); ctx.stroke(q); }
      ctx.setTransform(n, 0, 0, n, 0, 0); ctx.lineWidth = 1.6;
      for (const c of vistos) if (temPonto(c)) { const [x, y] = noTela(c.centro[0] + volta, c.centro[1]); ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fillStyle = cor(c); ctx.fill(); ctx.stroke(); }
    }
  };
  // vai suavemente até outra posição
  const voar = (q, ms = 450) => {
    q = ajustar({ ...q }); cancelAnimationFrame(voo);
    const a = { ...v }, t0 = performance.now(); let dx = q.x - a.x; if (dx > 500) dx -= 1000; if (dx < -500) dx += 1000;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) ms = 0;
    const passo = agora => {
      const t = ms ? Math.min(1, Math.max(0, agora - t0) / ms) : 1, k = t * t * (3 - 2 * t), s = a.s * (q.s / a.s) ** k;
      const w = Math.abs(q.s / a.s - 1) < .01 ? k : (1 / a.s - 1 / s) / (1 / a.s - 1 / q.s); // mantém o alvo sempre à vista
      v = ajustar({ s, x: a.x + dx * w, y: a.y + (q.y - a.y) * w }); redesenhar();
      if (t < 1) voo = requestAnimationFrame(passo);
    };
    voo = requestAnimationFrame(passo);
  };

  const teste = document.createElement('canvas').getContext('2d');
  const paisEm = (px, py) => {
    const pontos = paises.filter(temPonto).map(c => {
      const [x, y] = noTela(c.centro[0], c.centro[1]), volta = 1000 * v.s;
      return [c, Math.hypot(Math.min(...[x, x - volta, x + volta].map(q => Math.abs(q - px))), y - py)];
    }).sort((a, b) => a[1] - b[1])[0];
    if (pontos && pontos[1] < 11) return pontos[0];
    const em = (x, y) => { const X = (((x - L / 2) / v.s + v.x) % 1000 + 1000) % 1000, Y = (y - A / 2) / v.s + v.y; return paises.find(c => Y >= c.caixa[1] && Y <= c.caixa[3] && [X, X - 1000, X + 1000].some(q => q >= c.caixa[0] && q <= c.caixa[2] && teste.isPointInPath(c.inteiro, q, Y, 'evenodd'))); };
    let c = em(px, py);
    if (!c && pontos && pontos[1] < 20) return pontos[0];
    for (let i = 0; !c && i < 16; i++) c = em(px + Math.cos(i * .785) * (i < 8 ? 5 : 10), py + Math.sin(i * .785) * (i < 8 ? 5 : 10)); // perdoa um toque quase em cima
    return c;
  };
  const errar = texto => {
    r.mapa.set(r.p, 'errado'); resolver(false); aviso(texto, 'errado');
    const c = paises.find(q => q.p === r.p && !q.territorio), q = encaixar(c.foco, .3); q.s = Math.min(q.s, menor() * 45); voar(q, 900);
    pe.replaceChildren(botao('botao', 'Próximo país', proxima)); timer = setTimeout(proxima, 3600);
  };
  const tocar = (x, y) => {
    if (!paises || !r || r.feito) return;
    const c = paisEm(x, y);
    if (!c) return aviso('Aí é mar. Toque dentro de um país.');
    if (!c.p) return aviso('Esse lugar não está no jogo. Tente outro.');
    if (r.mapa.has(c.p)) return aviso(`${c.p.nome} já foi. Tente outro.`);
    if (c.p === r.p) { r.mapa.set(c.p, 'certo'); resolver(true); aviso('Acertou!', 'certo'); pe.replaceChildren(); redesenhar(); timer = setTimeout(proxima, 900); }
    else { tocado = c; errar(`Você tocou em: ${c.p.nome}${c.territorio ? ' (território)' : ''}`); }
  };

  // dedos e mouse: arrastar, pinça, rodinha e toque
  const dedos = new Map(); let andou = 0;
  const lugar = e => { const q = tela2.getBoundingClientRect(); return [e.clientX - q.left, e.clientY - q.top]; };
  const ampliar = (f, x, y) => { const s = Math.max(menor(), Math.min(maior(), v.s * f)), k = 1 / v.s - 1 / s; v = ajustar({ s, x: v.x + (x - L / 2) * k, y: v.y + (y - A / 2) * k }); redesenhar(); };
  tela2.onpointerdown = e => { cancelAnimationFrame(voo); tela2.setPointerCapture(e.pointerId); if (!dedos.size) andou = 0; dedos.set(e.pointerId, lugar(e)); if (dedos.size > 1) andou = 99; };
  tela2.onpointermove = e => {
    const a = dedos.get(e.pointerId); if (!a) return;
    const b = lugar(e), outro = [...dedos].find(([i]) => i !== e.pointerId)?.[1];
    andou += Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (outro) { ampliar(Math.hypot(b[0] - outro[0], b[1] - outro[1]) / (Math.hypot(a[0] - outro[0], a[1] - outro[1]) || 1), (a[0] + outro[0]) / 2, (a[1] + outro[1]) / 2); v = ajustar({ ...v, x: v.x - (b[0] - a[0]) / 2 / v.s, y: v.y - (b[1] - a[1]) / 2 / v.s }); }
    else if (andou > 7) v = ajustar({ ...v, x: v.x - (b[0] - a[0]) / v.s, y: v.y - (b[1] - a[1]) / v.s });
    dedos.set(e.pointerId, b); redesenhar();
  };
  tela2.onpointerup = e => { const q = dedos.get(e.pointerId); dedos.delete(e.pointerId); if (q && !dedos.size && andou <= 7) tocar(...q); };
  tela2.onpointercancel = e => dedos.delete(e.pointerId);
  tela2.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(voo); ampliar(Math.exp(-e.deltaY * (e.ctrlKey ? .012 : .0022)), ...lugar(e)); }, { passive: false });

  new ResizeObserver(() => {
    const l = caixa.clientWidth, a = caixa.clientHeight; if (!l || (l === L && a === A)) return;
    const antes = L; L = l; A = a; const n = Math.min(2, devicePixelRatio || 1);
    tela2.width = l * n; tela2.height = a * n; if (r?.mapa) { v = ajustar(antes ? { ...v, s: v.s * l / antes } : vistaInicial()); pintarMapa(); }
  }).observe(caixa);

  const montarMapa = async p => {
    const rodada = r, nova = !r.mapa; document.querySelector('.palco').hidden = true;
    if (nova) r.mapa = new Map();
    tocado = null; titulo.textContent = p.nome;
    if (caixa.parentNode !== $('resposta') || nova) $('resposta').replaceChildren(titulo, caixa);
    const naoSei = () => { if (paises && !r.feito) errar(`${p.nome} fica aqui`); };
    pe.replaceChildren(botao('botao claro', 'Não sei', naoSei));
    if (!paises) {
      aviso('Carregando o mapa…');
      try { const q = await carregarMapa('50m'); q.forEach(c => { c.leve = desenhoDe(c.aneis, .7); c.inteiro = desenhoDe(c.aneis, 0); }); paises = q; }
      catch { return aviso('O mapa não carregou. Veja a internet, saia e entre de novo.', 'errado'); }
      if (r !== rodada) return;
      r.inicio = Date.now(); aviso();
    }
    if (!L) return; // ainda sem tamanho: o ResizeObserver desenha
    if (nova) { cancelAnimationFrame(voo); v = ajustar(vistaInicial()); redesenhar(); } else voar(vistaInicial(), 600);
  };
  // quando o modo é o mapa, a pergunta é montada aqui
  const montarNomes = montarOpcoes;
  montarOpcoes = p => r.modo === 'mapa' ? montarMapa(p) : montarNomes(p);
})();
