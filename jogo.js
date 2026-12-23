const $ = id => document.getElementById(id);
const FAMOSAS = 'br ar us ca mx pt es fr it de gb jp cn kr in ru au za eg ch se no gr tr uy cl co pe ve py bo jm cu nl be ie il sa ng ma ua pl dk fi nz'.split(' ');
// depois das famosas, da mais conhecida para a menos conhecida (as que faltam aqui vão para os últimos níveis)
const MEDIAS = 'hr at ro cz hu is rs sk si bg al by lt lv ee cy mt mc va lu ba mk me ec cr pa do ht gt hn sv ni tt bs bb sy iq ir af pk bd th vn id my ph sg ae qa kw lb jo kz np lk mn kh kp cm ci sn gh ke et ao mz cv tn dz ly sd cd tz ug zw mg na so pg fj ws to'.split(' ');
const REGIOES = [
  ['mundo', 'Mundo inteiro', ['br','jp','za','ca','kr','jm'], () => true],
  ['famosas', 'Mais famosas', ['us','fr','ar'], p => FAMOSAS.includes(p.id)],
  ['americas', 'Américas', ['mx','cu','cl'], p => p.reg === 'americas'],
  ['europa', 'Europa', ['pt','gr','se'], p => p.reg === 'europa'],
  ['africa', 'África', ['ke','ma','gh'], p => p.reg === 'africa'],
  ['asia', 'Ásia', ['in','lb','vn'], p => p.reg === 'asia'],
  ['oceania', 'Oceania', ['au','fj','ki'], p => p.reg === 'oceania'],
];
// bandeiras praticamente iguais: nunca aparecem juntas nas opções
const GEMEAS = [['td','ro'], ['id','mc'], ['nl','lu'], ['sv','ni'], ['sv','hn'], ['au','nz']];
// cores de cada bandeira, na ordem de paises.js: v vermelho, a amarelo, l laranja, g verde, z azul, c azul-claro, b branco, p preto
const CORES = 'pgv gv avb lgb vgb vg bvz gb valg gb vza cgv vb vb vgbp bv vbp vpb bz vpgb gvpb vbg vbg pgvb gpbv vb abpv zvb zvba vb vzb vbz avgb bv vzb vpa va cag va bvg gv cbgv v vzb bpzv bv vca gvzbpa cpb zvapb bzg vgzb vpa gav zav gaz gvbc gzabv cva agv gav cpgvb bgv vpb pvg v vpgb vb gav vg zbv lbg vzgb vga vag vag vbz gav gva lgb gb gva gbc gav bvg gazbv cgb vgca gvaz bvg vgp vazg zavpb vpgb cag vzabg cb pgca apvb glvp gavbp vp zab bgv vzb va val zav bvz pva pav zbv vz vbc vb vbz vb zavl bl va cb gbv vb vga bcg ab vb vbz zvb vbg bv bvz vgb vzal bzv ca vb cpb bz gbl zbv vb agv vzb vbz za vpcab zpa za zvb gvabp vag zv agp vzb capb pgva agz vpb cb vga gaz vbz azv avzl gvabp vzb vb gvb bza avz zvbg zbv zb cb zb cb bzv vb vbz gvb zbv zvb cvbz zgab pva vgpa zbl z za ca vbza vz vb cvbz'.split(' ');
// bandeiras que dá para confundir: aparecem como opção uma da outra
const PARECIDAS = `ie ci it|in ne|nl lu py hr|ru sk si rs|no is dk se fi|au nz fj tv gb|pl mc id sg|at lv pe lb|be de|be td ro md ad|co ec ve
ar uy hn sv ni gt|ml gn sn cm|gh bo et lt|eg iq sy ye|jo ps sd kw ae|qa bh|tr tn mv pk|cu cz ph bs|us lr my cl|jp bd pw|th cr kp|hu bg ir tj|it mx hu
fr nl it|lt mm|za vu|ke mw ss|bj gw mg|st gw gh|tz na cg kn|ge gb ch to dk|cn vn kg ma|so fm vn|sl uz ls gm|ga rw sl|ua kz pw|mr pk dz sa|dm gd|jm tz|vc bb lc
al me|kh la th|az uz ly|mh nr|ee bw|ht li|cd ba|sm ar|kr jp|zw ug|zm mr|om ae|bi jm|tt kn|cv nr|pt es`.split(/[|\n]/).map(g => g.split(' '));
const lista = PAISES.map(([id, nome, reg, sub]) => ({ id, nome, reg, sub }));
const img = id => `https://cdn.jsdelivr.net/npm/flag-icons@7.9.0/flags/4x3/${id}.svg`;

const ler = (k, v) => { try { return JSON.parse(localStorage.getItem('bandeiras.' + k)) ?? v; } catch { return v; } };
const gravar = (k, v) => { try { localStorage.setItem('bandeiras.' + k, JSON.stringify(v)); } catch {} };
const album = new Set(ler('album', []));
let som = ler('som', true);
let r = null; // rodada atual
let timer;

const embaralhar = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const botao = (cls, txt, fn) => { const b = el('button', cls, txt); b.type = 'button'; b.onclick = fn; return b; };
const limpar = s => s.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
const gemeas = (a, b) => GEMEAS.some(g => g.includes(a) && g.includes(b));

let audio;
function toque(notas) {
  if (!som) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    notas.forEach((f, i) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .09;
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .18);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .2);
    });
  } catch {}
}
function mostrarSom() {
  $('som').setAttribute('aria-pressed', som);
  $('som').innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/>${som ? '<path d="M17 9a4 4 0 0 1 0 6"/>' : '<path d="m17 9 5 6m0-6-5 6"/>'}</svg>`;
}

function tela(id) {
  clearTimeout(timer);
  document.querySelectorAll('.tela').forEach(t => t.hidden = t.id !== id);
  scrollTo(0, 0);
}

function inicio() {
  r = null;
  $('regioes').replaceChildren(...REGIOES.map(([id, nome, caps, f]) => {
    const ps = lista.filter(f), b = botao('regiao', null, () => abrirNiveis(id, nome, ps));
    const m = el('span', 'mini'); caps.forEach(c => { const i = el('img'); i.src = img(c); i.alt = ''; m.append(i); });
    b.append(m, el('b', '', nome), el('small', '', `${ps.filter(p => album.has(p.id)).length} de ${ps.length} no álbum`));
    return b;
  }));
  tela('inicio');
}

/* ---- níveis ---- */
const POR_NIVEL = 10, NIVEIS_MUNDO = 10; // o mundo tem sempre 10 níveis, do mais fácil ao mais difícil
const recordes = ler('niveis', {}), tempos = ler('tempos', {}); // melhores acertos e melhores tempos (em segundos)
if (!ler('mundo10')) { // os níveis do mundo mudaram de tamanho: zera só os recordes antigos deles
  [recordes, tempos].forEach(o => Object.keys(o).forEach(k => { if (/^mundo-\d/.test(k)) delete o[k]; }));
  gravar('niveis', recordes); gravar('tempos', tempos); gravar('mundo10', true);
}
const estrelas = (certas, total) => { // 3 = todas, 2 = 80%, 1 = metade
  const n = certas == null ? 0 : certas >= total ? 3 : certas >= total * .8 ? 2 : certas >= total / 2 ? 1 : 0, e = el('span', 'estrelas');
  for (let i = 0; i < 3; i++) e.append(el('i', i < n ? 'cheia' : '', '★'));
  e.setAttribute('role', 'img'); e.setAttribute('aria-label', `${n} de 3 estrelas`); return e;
};
const modoAtual = () => document.querySelector('[name=modo]:checked').value;
const minutos = t => `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`;
let grupo = null; // continente aberto: { id, nome, ps, niveis }
function dividir(ps, id) {
  const ordem = [...FAMOSAS, ...MEDIAS], peso = p => (ordem.indexOf(p.id) + 1) || 999;
  const a = [...ps].sort((x, y) => peso(x) - peso(y)), niveis = [];
  if (id === 'mundo') { const corte = i => Math.round(i * a.length / NIVEIS_MUNDO); return Array.from({ length: NIVEIS_MUNDO }, (_, i) => a.slice(corte(i), corte(i + 1))); }
  while (a.length) niveis.push(a.splice(0, POR_NIVEL));
  if (niveis.length > 1 && niveis.at(-1).length < 4) niveis.at(-2).push(...niveis.pop());
  return niveis;
}
function abrirNiveis(id, nome, ps) {
  r = null; grupo = { id, nome, ps, niveis: dividir(ps, id) };
  const coisas = modoAtual() === 'mapa' ? 'países' : 'bandeiras', dificuldade = i => id !== 'mundo' ? '' : ['Fácil', 'Fácil', 'Fácil', 'Médio', 'Médio', 'Médio', 'Difícil', 'Difícil', 'Muito difícil', 'Muito difícil'][i] + ' · ';
  $('niveis-titulo').textContent = nome;
  const cartao = (titulo, texto, caps, fn) => {
    const b = botao('regiao', null, fn), m = el('span', 'mini');
    caps.forEach(p => { const i = el('img'); i.src = img(p.id); i.alt = ''; m.append(i); });
    b.append(m, el('b', '', titulo), el('small', '', texto)); return b;
  };
  const melhor = n => { const t = tempos[`${id}-${n}-${modoAtual()}`]; return t == null ? '' : ` · ${minutos(t)}`; };
  const todas = cartao('Todas seguidas', `${ps.length} ${coisas} sem parar${melhor('todas')}`, grupo.niveis.flat().slice(0, 6), () => comecar(ps));
  todas.classList.add('larga');
  $('lista-niveis').replaceChildren(
    ...grupo.niveis.map((n, i) => {
      const m = recordes[`${id}-${i}`];
      const b = cartao(`Nível ${i + 1}`, dificuldade(i) + (m == null ? `${n.length} ${coisas}` : `${m} de ${n.length}`) + melhor(i), n.slice(0, 3), () => comecar(n, i));
      b.append(estrelas(m, n.length)); return b;
    }), todas);
  tela('niveis');
}

// passa por todas as bandeiras recebidas; nivel só vem quando é um nível do continente
function comecar(ps, nivel) {
  r = { ps, nivel, fila: embaralhar(ps), i: 0, certas: 0, erradas: [], modo: modoAtual(), inicio: Date.now(), ops: new Map(), ajudas: { tirar: 3, certa: 1 } };
  document.querySelector('.palco').hidden = r.modo === 'bandeiras';
  tela('jogo'); cronometro(); pergunta();
}

const segundos = () => (Date.now() - r.inicio) / 1000 | 0;
function cronometro() { if (!r || $('jogo').hidden) return; $('cronometro').textContent = minutos(segundos()); if (r.prazo && !r.feito && Date.now() > r.prazo) r.esgotou(); }
setInterval(cronometro, 250);

function aviso(txt = '', cls = '') { $('aviso').textContent = txt; $('aviso').className = cls; }
function placar() {
  $('contador').textContent = `${Math.min(r.i + 1, r.fila.length)}/${r.fila.length}`;
  $('progresso').style.width = (r.i + (r.feito ? 1 : 0)) / r.fila.length * 100 + '%';
  $('meta').firstChild.style.width = r.certas / r.fila.length * 100 + '%';
  [.5, .8, 1].forEach((x, i) => $('meta').children[i + 1].classList.toggle('cheia', r.certas >= r.fila.length * x));
}

function pergunta() {
  if (r.i >= r.fila.length) return fim();
  const p = r.p = r.fila[r.i]; r.feito = false; r.errou = false; r.prazo = 0;
  aviso(); placar(); $('acoes').replaceChildren();
  const b = $('bandeira'); b.classList.remove('hastear'); b.src = img(p.id); void b.offsetWidth; b.classList.add('hastear');
  const depois = r.fila[r.i + 1]; // já deixa carregadas as próximas imagens
  if (depois) (r.modo === 'bandeiras' ? sortear(depois) : [depois]).forEach(x => { new Image().src = img(x.id); });
  ({ bandeiras: montarBandeiras, letras: montarLetras }[r.modo] || montarOpcoes)(p);
}

function resolver(acertou) {
  r.feito = true;
  if (acertou) { r.certas++; album.add(r.p.id); gravar('album', [...album]); toque([660, 880]); }
  else { r.erradas.push(r.p); toque([220, 170]); }
  placar();
}
function proxima() { clearTimeout(timer); r.i++; pergunta(); }

/* ---- 4 opções ---- */
// quanto dois nomes se parecem: pares de letras em comum + começo igual
function parecido(a, b) {
  a = limpar(a); b = limpar(b);
  const pares = s => new Set([...s].slice(1).map((l, i) => s[i] + l)), x = pares(a), y = pares(b);
  let inicio = 0; while (inicio < 5 && a[inicio] && a[inicio] === b[inicio]) inicio++;
  return 2 * [...x].filter(q => y.has(q)).length / (x.size + y.size) + inicio * .12;
}
// posição de cada país, do mais fácil ao mais difícil
const ORDEM = (o => new Map([...lista].sort((a, b) => ((o.indexOf(a.id) + 1) || 999) - ((o.indexOf(b.id) + 1) || 999)).map((p, i) => [p, i])))([...FAMOSAS, ...MEDIAS]);
const cores = p => CORES[lista.indexOf(p)];
// de 0 a 1: quanto as cores de duas bandeiras combinam
const mesmasCores = (a, b) => { const x = cores(a), y = cores(b), n = [...x].filter(c => y.includes(c)).length; return n / (x.length + y.length - n); };
// erradas: sempre da mesma dificuldade do país certo, com bandeira, nome ou região parecidos, e nunca duas iguais
function sortear(p) {
  if (r.ops.has(p)) return r.ops.get(p);
  const lugar = ORDEM.get(p), ops = [p], cabe = x => !ops.includes(x) && !ops.some(o => gemeas(o.id, x.id));
  const por = (a, max) => { for (const x of a) if (ops.length < max && cabe(x)) ops.push(x); };
  // parecidas de verdade; se a certa é difícil, uma muito famosa não entra
  por(embaralhar(lista.filter(x => PARECIDAS.some(g => g.includes(p.id) && g.includes(x.id)) && ORDEM.get(x) > lugar - 45)), 3);
  const perto = [...lista].sort((a, b) => Math.abs(ORDEM.get(a) - lugar) - Math.abs(ORDEM.get(b) - lugar)).slice(1, 36);
  const nota = new Map(perto.map(x => [x, mesmasCores(p, x) + (r.modo === 'bandeiras' ? 0 : parecido(p.nome, x.nome)) + (x.reg === p.reg ? .25 : 0) + Math.random() * .35]));
  por(perto.sort((a, b) => nota.get(b) - nota.get(a)), 4);
  const fim = embaralhar(ops); r.ops.set(p, fim); return fim;
}
// tela de escolha: bandeira em cima e 4 nomes, ou nome em cima e 4 bandeiras
const TEMPO = 20; // segundos por pergunta
function escolha(p, porBandeira) {
  const ops = sortear(p), g = el('div', 'opcoes duas'), capital = CAPITAIS[p.id];
  const responder = b => {
    if (r.feito) return;
    const o = ops[[...g.children].indexOf(b)], ok = o === p; resolver(ok); prazo.classList.add('parado');
    [...g.children].forEach((c, i) => c.classList.add(ops[i] === p ? 'certo' : c === b ? 'errado' : 'apagada'));
    if (ok) { aviso(porBandeira || !capital ? 'Acertou!' : `Acertou! Capital: ${capital}`, 'certo'); $('acoes').replaceChildren(); timer = setTimeout(proxima, porBandeira ? 700 : 1100); return; }
    aviso(!o ? `Acabou o tempo! Era: ${p.nome}` : porBandeira ? `Essa que você tocou é: ${o.nome}` : `Essa é: ${p.nome}`, 'errado');
    $('acoes').replaceChildren(botao('botao', 'Próxima bandeira', proxima)); timer = setTimeout(proxima, 2200);
  };
  ops.forEach((o, i) => {
    const b = botao(porBandeira ? 'opcao band' : 'opcao', porBandeira ? null : o.nome, () => responder(b));
    if (porBandeira) { const m = el('img'); m.src = img(o.id); m.alt = ''; b.append(m); b.setAttribute('aria-label', `Bandeira ${i + 1}`); }
    g.append(b);
  });
  const prazo = el('div', 'prazo'); prazo.append(el('i')); prazo.firstChild.style.animationDuration = TEMPO + 's';
  const topo = porBandeira ? [el('h1', 'pais', p.nome), ...(capital ? [el('p', 'capital', `Capital: ${capital}`)] : [])] : [];
  $('resposta').replaceChildren(...topo, prazo, g);
  r.prazo = Date.now() + TEMPO * 1000; r.esgotou = () => responder(null);

  const ajuda = (tipo, texto, fn) => { const b = botao('botao claro', `${texto} (${r.ajudas[tipo]})`, () => { if (r.feito || !r.ajudas[tipo]) return; r.ajudas[tipo]--; b.disabled = true; fn(); }); b.disabled = !r.ajudas[tipo]; return b; };
  const l = el('div', 'linha ajudas');
  l.append(
    ajuda('tirar', 'Tirar 2 erradas', () => embaralhar([...g.children].filter((c, i) => ops[i] !== p)).slice(0, 2).forEach(c => { c.disabled = true; c.classList.add('apagada'); })),
    ajuda('certa', 'Mostrar a certa', () => responder(g.children[ops.indexOf(p)])));
  $('acoes').replaceChildren(l);
}
function montarOpcoes(p) { escolha(p, false); }
function montarBandeiras(p) { escolha(p, true); }

/* ---- montar o nome ---- */
function montarLetras(p) {
  const palavras = limpar(p.nome).split(/[^A-Z]+/).filter(Boolean), alvo = palavras.join('');
  const total = Math.max(14, Math.ceil((alvo.length + 2) / 7) * 7);
  const extra = Array.from({ length: total - alvo.length }, () => 'AEIOURSTNLMCDPBG'[Math.random() * 16 | 0]);
  const pecas = embaralhar([...alvo, ...extra]).map(l => ({ l }));
  const casas = Array(alvo.length).fill(null); // {peca, dica}
  const nome = el('div', 'nome'), quadro = el('div', 'letras'), bc = [];
  palavras.forEach(w => { const d = el('div', 'palavra'); [...w].forEach(() => { const i = bc.length, b = botao('casa', '', () => tirar(i)); bc.push(b); d.append(b); }); nome.append(d); });
  pecas.forEach(x => { x.b = botao('letra', x.l, () => por(x)); quadro.append(x.b); });
  const pintar = () => {
    bc.forEach((b, i) => { const c = casas[i]; b.textContent = c ? c.peca.l : ''; b.className = 'casa' + (c ? c.dica ? ' dica' : ' cheia' : '') + (r.feito ? ' ok' : ''); b.setAttribute('aria-label', c ? `Letra ${c.peca.l}` : 'Espaço vazio'); });
    pecas.forEach(x => x.b.classList.toggle('usada', casas.some(c => c && c.peca === x)));
  };
  const tirar = i => { if (r.feito || !casas[i] || casas[i].dica) return; casas[i] = null; aviso(); pintar(); };
  const conferir = () => {
    if (casas.includes(null)) return;
    if (casas.map(c => c.peca.l).join('') === alvo) {
      resolver(true); pintar(); aviso(`Acertou! ${p.nome}`, 'certo'); $('acoes').replaceChildren(); timer = setTimeout(proxima, 1200);
    } else { aviso('Ainda não é esse. Toque numa letra para tirar.', 'errado'); toque([220]); nome.classList.remove('treme'); void nome.offsetWidth; nome.classList.add('treme'); }
  };
  const por = x => { const i = casas.indexOf(null); if (r.feito || i < 0 || casas.some(c => c && c.peca === x)) return; casas[i] = { peca: x }; pintar(); conferir(); };
  const dica = () => {
    const erradas = casas.map((c, i) => c && c.dica ? -1 : i).filter(i => i >= 0 && !(casas[i] && casas[i].peca.l === alvo[i]));
    if (r.feito || !erradas.length) return;
    const i = erradas[0]; casas[i] = null;
    let x = pecas.find(q => q.l === alvo[i] && !casas.some(c => c && c.peca === q));
    if (!x) { const j = casas.findIndex((c, k) => c && !c.dica && c.peca.l === alvo[i] && alvo[k] !== alvo[i]); x = casas[j].peca; casas[j] = null; }
    casas[i] = { peca: x, dica: true }; aviso(); pintar(); conferir();
  };
  const pular = () => {
    if (r.feito) return;
    resolver(false); quadro.remove(); nome.remove(); aviso(`Essa é: ${p.nome}`, 'errado');
    $('acoes').replaceChildren(botao('botao', 'Próxima bandeira', proxima)); timer = setTimeout(proxima, 2200);
  };
  r.tecla = k => {
    if (k === 'Backspace') { for (let i = casas.length - 1; i >= 0; i--) if (casas[i] && !casas[i].dica) return tirar(i); return; }
    const x = pecas.find(q => q.l === limpar(k) && !casas.some(c => c && c.peca === q)); if (x) por(x);
  };
  $('resposta').replaceChildren(nome, quadro);
  const l = el('div', 'linha'); l.append(botao('botao claro', 'Dica: 1 letra', dica), botao('botao claro', 'Não sei', pular)); $('acoes').replaceChildren(l);
  pintar();
}

function figura(p, escondida) {
  const f = el('figure');
  if (escondida) f.append(el('div', 'vazia', '?'));
  else { const i = el('img'); i.src = img(p.id); i.alt = ''; i.loading = 'lazy'; f.append(i, el('figcaption', '', p.nome)); }
  return f;
}

function fim() {
  const n = r.certas + r.erradas.length, { ps, erradas, certas, nivel } = r;
  const { id, nome, ps: todas, niveis } = grupo, voltar = () => abrirNiveis(id, nome, todas);
  if (!n) return voltar();
  const tempo = segundos(), oficial = n === ps.length && (nivel != null || ps === todas), ct = `${id}-${nivel ?? 'todas'}-${r.modo}`, antes = tempos[ct];
  let relogio = `Tempo: ${minutos(tempo)}`;
  if (oficial && (antes == null || tempo < antes)) { tempos[ct] = tempo; gravar('tempos', tempos); if (antes != null) relogio += ' (novo recorde!)'; }
  else if (oficial) relogio += ` (seu melhor: ${minutos(antes)})`;
  const acabou = nivel != null && n === ps.length, chave = `${id}-${nivel}`;
  if (acabou && certas > (recordes[chave] ?? -1)) { recordes[chave] = certas; gravar('niveis', recordes); }
  const seguinte = acabou && niveis[nivel + 1];
  $('fim-titulo').textContent = nivel == null ? `${certas} de ${n}` : `Nível ${nivel + 1}: ${certas} de ${n}`;
  $('fim-texto').replaceChildren(...(acabou ? [estrelas(certas, n), el('br')] : []), el('b', '', relogio), el('br'), erradas.length ? 'Estas foram as que você errou:' : 'Você acertou todas!');
  $('erradas').replaceChildren(...erradas.map(p => figura(p)));
  $('fim-acoes').replaceChildren(
    ...(seguinte ? [botao('botao', `Ir para o nível ${nivel + 2}`, () => comecar(seguinte, nivel + 1))] : []),
    ...(erradas.length ? [botao(seguinte ? 'botao claro' : 'botao', 'Treinar as que errei', () => comecar(erradas))] : []),
    botao(seguinte || erradas.length ? 'botao claro' : 'botao', 'Jogar de novo', () => comecar(ps, nivel)),
    botao('link', 'Ver os níveis', voltar));
  tela('fim'); toque([523, 659, 784]);
}

$('sair').onclick = fim;
$('som').onclick = () => { som = !som; gravar('som', som); mostrarSom(); };
$('abrir-album').onclick = () => {
  $('album-titulo').textContent = `Meu álbum: ${album.size} de ${lista.length}`;
  $('grade').replaceChildren(...lista.map(p => figura(p, !album.has(p.id)))); tela('album');
};
$('fechar-album').onclick = inicio;
$('fechar-niveis').onclick = inicio;
const modoSalvo = document.querySelector(`[name=modo][value="${ler('modo')}"]`);
if (modoSalvo) modoSalvo.checked = true;
$('modo').onchange = e => gravar('modo', e.target.value);
addEventListener('keydown', e => {
  if (!r || $('jogo').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (r.feito) { if (e.key === 'Enter' && $('acoes').firstChild) { e.preventDefault(); proxima(); } return; }
  if (r.modo !== 'letras') { if (/^[1-4]$/.test(e.key)) $('resposta').querySelectorAll('.opcao')[e.key - 1].click(); }
  else if (e.key === 'Backspace' || /^\p{L}$/u.test(e.key)) r.tecla(e.key);
});
mostrarSom(); inicio();
