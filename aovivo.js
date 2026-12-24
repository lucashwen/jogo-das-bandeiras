/* Ao vivo: conta quem está jogando e mostra o que o ADM manda pelo adm.html */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js';
import { getDatabase, ref, push, set, onValue, onDisconnect, serverTimestamp } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js';
import { config } from './firebase.js';

const db = getDatabase(initializeApp(config));

// presença: só um horário, sem nome nem dado de ninguém; some quando a pessoa sai
const eu = push(ref(db, 'online'));
onValue(ref(db, '.info/connected'), async s => {
  if (!s.val()) return;
  try { await onDisconnect(eu).remove(); await set(eu, serverTimestamp()); } catch {}
});

// recado gigante
let fechado = null;
function recado(m) {
  const velho = document.getElementById('recado');
  if (!m || !m.txt || m.n === fechado) { velho?.remove(); return; }
  const b = velho || document.createElement('button');
  b.id = 'recado'; b.textContent = m.txt;
  b.onclick = () => { fechado = m.n; b.remove(); };
  document.body.append(b);
  // maior letra que couber na tela
  let px = Math.min(innerWidth * .27, 192);
  do b.style.fontSize = px + 'px'; while ((b.scrollWidth > innerWidth || b.scrollHeight > innerHeight) && (px *= .92) > 14);
}

// cor de fundo
function cor(c) {
  const e = document.documentElement.style;
  if (!/^#[0-9a-f]{6}$/i.test(c || '')) { e.removeProperty('--ceu'); e.removeProperty('--ceu2'); return; }
  e.setProperty('--ceu', c); e.setProperty('--ceu2', `color-mix(in srgb, ${c}, #12303b 16%)`);
}

// levar todo mundo para uma tela
const TELAS = { capa: null, bandeiras: 'jogar-bandeiras', mapa: 'jogar-mapa', sudoku: 'abrir-sudoku', album: 'abrir-album' };
function ir(p) {
  if (!(p in TELAS)) return;
  document.getElementById('fechar-inicio').click(); // larga a rodada e volta para a capa
  if (TELAS[p]) document.getElementById(TELAS[p]).click();
}

let ultimoIr;
onValue(ref(db, 'tela'), s => {
  const t = s.val() || {};
  recado(t.msg || { txt: 'Ana Julía', n: 0 });
  cor(t.cor);
  const n = t.ir?.n || 0;
  if (ultimoIr !== undefined && n !== ultimoIr) ir(t.ir?.p); // quem acabou de abrir não é levado
  ultimoIr = n;
}, () => {});
