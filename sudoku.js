{
const NIVEIS = { facil: ['Fácil', 42], medio: ['Médio', 34], dificil: ['Difícil', 28] };
let s = ler('sudoku', null), sel = -1, notas = false;
const LIN = i => i / 9 | 0, COL = i => i % 9, QUA = i => (i / 27 | 0) * 3 + (i % 9 / 3 | 0);
const vizinhas = [...Array(81)].map((_, i) => [...Array(81).keys()].filter(j => j !== i && (LIN(i) === LIN(j) || COL(i) === COL(j) || QUA(i) === QUA(j))));

function livres(g, i) { const u = new Set(vizinhas[i].map(j => g[j])); return [1,2,3,4,5,6,7,8,9].filter(n => !u.has(n)); }
// conta soluções até o limite; sempre preenche a casa com menos opções
function resolverGrade(g, limite, sorteia) {
  let casa = -1, ops = null;
  for (let i = 0; i < 81; i++) if (!g[i]) { const l = livres(g, i); if (!ops || l.length < ops.length) { casa = i; ops = l; } if (l.length < 2) break; }
  if (casa < 0) return 1;
  let total = 0;
  for (const n of sorteia ? embaralhar(ops) : ops) {
    g[casa] = n; total += resolverGrade(g, limite - total, sorteia);
    if (total >= limite) { if (!sorteia) g[casa] = 0; return total; }
  }
  g[casa] = 0; return total;
}
function novo(nivel) {
  const sol = Array(81).fill(0); resolverGrade(sol, 1, true);
  const ini = [...sol]; let cheias = 81;
  for (const i of embaralhar([...Array(81).keys()])) {
    if (cheias <= NIVEIS[nivel][1]) break;
    const v = ini[i]; ini[i] = 0;
    if (resolverGrade([...ini], 2) > 1) ini[i] = v; else cheias--;
  }
  s = { nivel, sol, ini, val: [...ini], nota: Array(81).fill(0), hist: [], tempo: 0, fim: false };
  sel = -1; salvar(); desenhar();
}
const salvar = () => gravar('sudoku', s);
const relogio = t => `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`;

function desenhar() {
  const alvo = sel >= 0 ? s.val[sel] : 0;
  [...$('tabuleiro').children].forEach((b, i) => {
    const v = s.val[i], c = ['cel'];
    if (s.ini[i]) c.push('fixa');
    if (v && vizinhas[i].some(j => s.val[j] === v)) c.push('repetida');
    if (i === sel) c.push('sel'); else if (alvo && v === alvo) c.push('igual'); else if (sel >= 0 && vizinhas[sel].includes(i)) c.push('perto');
    b.className = c.join(' ');
    if (!v && s.nota[i]) { const m = el('span', 'notas'); for (let n = 1; n < 10; n++) m.append(el('i', '', s.nota[i] >> n & 1 ? n : '')); b.replaceChildren(m); }
    else b.textContent = v || '';
    b.setAttribute('aria-label', `Linha ${LIN(i) + 1}, coluna ${COL(i) + 1}: ${v || 'vazia'}`);
  });
  [...$('numeros').children].forEach((b, k) => b.disabled = s.fim || s.val.filter(v => v === k + 1).length >= 9);
  $('nivel').value = s.nivel; $('tempo').textContent = relogio(s.tempo);
  $('sud-notas').setAttribute('aria-pressed', notas); $('sud-notas').textContent = notas ? 'Notas: sim' : 'Notas: não';
}
function dizer(t, c = '') { $('sud-aviso').textContent = t; $('sud-aviso').className = 'sud-aviso ' + c; }
function mudar(i, v, nota) {
  s.hist.push([i, s.val[i], s.nota[i]]); if (s.hist.length > 200) s.hist.shift();
  s.val[i] = v; s.nota[i] = nota; dizer('');
  if (s.val.every((x, j) => x === s.sol[j])) { s.fim = true; sel = -1; dizer(`Completou em ${relogio(s.tempo)}!`, 'certo'); toque([523, 659, 784, 1047]); }
  else if (!s.val.includes(0)) dizer('Tem número errado. Veja os que estão em vermelho.', 'errado');
  salvar(); desenhar();
}
function numero(n) {
  if (s.fim) return;
  if (sel < 0) return dizer('Toque primeiro numa casa vazia.');
  if (s.ini[sel]) return dizer('Esse número já veio no jogo.');
  if (notas && n) return s.val[sel] ? dizer('Apague o número antes de anotar.') : mudar(sel, 0, s.nota[sel] ^ 1 << n);
  if (n || s.val[sel] || s.nota[sel]) mudar(sel, s.val[sel] === n ? 0 : n, 0);
}
function dica() {
  if (s.fim) return;
  const erradas = [...Array(81).keys()].filter(i => s.val[i] !== s.sol[i]);
  const i = erradas.includes(sel) ? sel : embaralhar(erradas)[0];
  sel = i; mudar(i, s.sol[i], 0);
}

for (let i = 0; i < 81; i++) $('tabuleiro').append(botao('cel', '', () => { if (!s.fim) { sel = i; dizer(''); desenhar(); } }));
for (let n = 1; n < 10; n++) $('numeros').append(botao('letra', n, () => numero(n)));
for (const k in NIVEIS) $('nivel').append(new Option(NIVEIS[k][0], k));
$('abrir-sudoku').onclick = () => { tela('sudoku'); dizer(''); s ? desenhar() : novo('facil'); };
$('fechar-sudoku').onclick = inicio;
$('sud-novo').onclick = () => { dizer(''); novo($('nivel').value); };
$('nivel').onchange = () => { $('sud-novo').focus(); dizer('Toque em Novo jogo para começar nesse nível.'); };
$('sud-notas').onclick = () => { notas = !notas; desenhar(); };
$('sud-apagar').onclick = () => numero(0);
$('sud-dica').onclick = dica;
$('sud-voltar').onclick = () => { const h = !s.fim && s.hist.pop(); if (h) { [sel, s.val[h[0]], s.nota[h[0]]] = [h[0], h[1], h[2]]; dizer(''); salvar(); desenhar(); } };
setInterval(() => { if (s && !s.fim && !$('sudoku').hidden && !document.hidden) { s.tempo++; $('tempo').textContent = relogio(s.tempo); if (s.tempo % 5 === 0) salvar(); } }, 1000);
addEventListener('keydown', e => {
  if ($('sudoku').hidden || e.ctrlKey || e.metaKey || e.target.tagName === 'SELECT') return;
  const d = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (d) { e.preventDefault(); sel = sel < 0 ? 40 : (sel + d + 81) % 81; desenhar(); }
  else if (/^[1-9]$/.test(e.key)) numero(+e.key);
  else if (e.key === 'Backspace' || e.key === 'Delete') numero(0);
});
}
