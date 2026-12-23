const $ = id => document.getElementById(id);
const FAMOSAS = 'br ar us ca mx pt es fr it de gb jp cn kr in ru au za eg ch se no gr tr uy cl co pe ve py bo jm cu nl be ie il sa ng ma ua pl dk fi nz'.split(' ');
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
const GEMEAS = [['td','ro'], ['id','mc']];
const lista = PAISES.map(([id, nome, reg, sub]) => ({ id, nome, reg, sub }));
const porId = Object.fromEntries(lista.map(p => [p.id, p]));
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
const limpar = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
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
    const ps = lista.filter(f), b = botao('regiao', null, () => comecar(ps));
    const m = el('span', 'mini'); caps.forEach(c => { const i = el('img'); i.src = img(c); i.alt = ''; m.append(i); });
    b.append(m, el('b', '', nome), el('small', '', `${ps.filter(p => album.has(p.id)).length} de ${ps.length} no álbum`));
    return b;
  }));
  tela('inicio');
}

function comecar(ps, tudo) {
  const n = tudo ? 0 : +document.querySelector('[name=qtd]:checked').value;
  const fila = embaralhar(ps);
  r = { ps, tudo, fila: n ? fila.slice(0, n) : fila, i: 0, certas: 0, erradas: [], modo: document.querySelector('[name=modo]:checked').value };
  tela('jogo'); pergunta();
}

function aviso(txt = '', cls = '') { $('aviso').textContent = txt; $('aviso').className = cls; }
function placar() {
  $('contador').textContent = `${Math.min(r.i + 1, r.fila.length)}/${r.fila.length}`;
  $('progresso').style.width = (r.i + (r.feito ? 1 : 0)) / r.fila.length * 100 + '%';
}

function pergunta() {
  if (r.i >= r.fila.length) return fim();
  const p = r.p = r.fila[r.i]; r.feito = false; r.errou = false;
  aviso(); placar(); $('acoes').replaceChildren();
  const b = $('bandeira'); b.classList.remove('hastear'); b.src = img(p.id); void b.offsetWidth; b.classList.add('hastear');
  if (r.fila[r.i + 1]) new Image().src = img(r.fila[r.i + 1].id);
  r.modo === 'letras' ? montarLetras(p) : montarOpcoes(p);
}

function resolver(acertou) {
  r.feito = true;
  if (acertou) { r.certas++; album.add(r.p.id); gravar('album', [...album]); toque([660, 880]); }
  else { r.erradas.push(r.p); toque([220, 170]); }
  placar();
}
function proxima() { clearTimeout(timer); r.i++; pergunta(); }

/* ---- 4 opções ---- */
function montarOpcoes(p) {
  const livres = lista.filter(x => x !== p && !gemeas(x.id, p.id));
  const perto = embaralhar(livres.filter(x => x.sub === p.sub)).slice(0, 2);
  const outros = embaralhar(livres.filter(x => x.reg === p.reg && !perto.includes(x)));
  const ops = embaralhar([p, ...perto, ...outros].slice(0, 4));
  const g = el('div', 'opcoes');
  ops.forEach(o => {
    const b = botao('opcao', o.nome, () => {
      if (r.feito) return;
      const ok = o === p; resolver(ok);
      [...g.children].forEach((c, i) => c.classList.add(ops[i] === p ? 'certo' : c === b ? 'errado' : 'apagada'));
      if (ok) { aviso('Acertou!', 'certo'); timer = setTimeout(proxima, 850); }
      else { aviso(`Essa é: ${p.nome}`, 'errado'); $('acoes').replaceChildren(botao('botao', 'Próxima bandeira', proxima)); }
    });
    g.append(b);
  });
  $('resposta').replaceChildren(g);
}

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
    $('acoes').replaceChildren(botao('botao', 'Próxima bandeira', proxima));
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
  const n = r.certas + r.erradas.length, { ps, erradas, certas, tudo } = r;
  if (!n) return inicio();
  $('fim-titulo').textContent = `${certas} de ${n}`;
  $('fim-texto').textContent = erradas.length ? 'Estas foram as que você errou:' : 'Você acertou todas!';
  $('erradas').replaceChildren(...erradas.map(p => figura(p)));
  $('fim-acoes').replaceChildren(
    ...(erradas.length ? [botao('botao', 'Treinar as que errei', () => comecar(erradas, true))] : []),
    botao(erradas.length ? 'botao claro' : 'botao', 'Jogar de novo', () => comecar(ps, tudo)),
    botao('link', 'Voltar ao início', inicio));
  tela('fim'); toque([523, 659, 784]);
}

$('sair').onclick = fim;
$('som').onclick = () => { som = !som; gravar('som', som); mostrarSom(); };
$('abrir-album').onclick = () => {
  $('album-titulo').textContent = `Meu álbum: ${album.size} de ${lista.length}`;
  $('grade').replaceChildren(...lista.map(p => figura(p, !album.has(p.id)))); tela('album');
};
$('fechar-album').onclick = inicio;
['modo', 'qtd'].forEach(n => {
  const s = ler(n), i = document.querySelector(`[name=${n}][value="${s}"]`); if (i) i.checked = true;
  $(n).onchange = e => gravar(n, e.target.value);
});
addEventListener('keydown', e => {
  if (!r || $('jogo').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
  if (r.feito) { if (e.key === 'Enter' && $('acoes').firstChild) { e.preventDefault(); proxima(); } return; }
  if (r.modo === 'opcoes') { if (/^[1-4]$/.test(e.key)) $('resposta').querySelectorAll('.opcao')[e.key - 1].click(); }
  else if (e.key === 'Backspace' || /^\p{L}$/u.test(e.key)) r.tecla(e.key);
});
mostrarSom(); inicio();
