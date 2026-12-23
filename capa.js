/* Capa: escolhe entre Bandeiras, Achar no mapa e Sudoku */
(() => {
  const capa = () => { r = null; tela('capa'); };
  const abrir = (modo, titulo) => {
    document.querySelector(`[name=modo][value=${modo}]`).checked = true;
    $('modo').hidden = modo === 'mapa'; $('inicio-titulo').textContent = titulo; inicio();
  };
  $('jogar-bandeiras').onclick = () => abrir(ler('modo') || 'bandeiras', 'Bandeiras');
  $('jogar-mapa').onclick = () => abrir('mapa', 'Achar no mapa');
  ['fechar-inicio', 'fechar-sudoku', 'fechar-album'].forEach(b => $(b).onclick = capa);
  $('capa-bandeiras').append(...['jp', 'za', 'br'].map(id => { const i = el('img'); i.src = img(id); i.alt = ''; return i; }));
  $('capa-sudoku').append(...'5 3  7 6 9'.split('').slice(0, 9).map(n => el('i', '', n.trim())));
  // mapinha da capa, com o Brasil pintado
  carregarMapa('110m').then(ps => {
    const c = $('capa-mapa'), x = c.getContext('2d'); x.setTransform(c.width / 1000, 0, 0, c.width / 1000, 0, -125 * c.width / 1000);
    x.strokeStyle = '#12303b'; x.lineWidth = 1.6;
    for (const volta of [0, -1000]) { x.translate(volta, 0); for (const q of ps) { const d = desenhoDe(q.aneis, 1); x.fillStyle = q.p && q.p.id === 'br' ? '#1f9d55' : '#fff'; x.fill(d, 'evenodd'); x.stroke(d); } }
  }).catch(() => {});
  capa();
})();
