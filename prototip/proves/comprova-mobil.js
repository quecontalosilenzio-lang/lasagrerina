// Prova repetible de la portada a 390 Ã— 844 (mateix mÃ¨tode que l'auditoria de Codex Astra):
// posicions amb getBoundingClientRect().top des de l'inici de la pÃ gina, menÃº mÃ²bil amb teclat
// i contrast amb la fÃ³rmula de luminÃ ncia relativa (WCAG) sobre els colors d'estil.css.
//
// Ãšs:  node proves/comprova-mobil.js [URL base]
// Per defecte: http://localhost:8766/   (python -m http.server 8766 des de prototip/)
// Necessita playwright-core i Chrome instalÂ·lat (no descarrega navegadors).

const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const BASE = (process.argv[2] || 'http://localhost:8766/').replace(/\/?$/, '/');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

// ---------- Contrast ----------
function lum(hex) {
  const h = hex.replace('#', '');
  const v = h.length === 3 ? h.split('').map(c => c + c) : h.match(/../g);
  const [r, g, b] = v.map(x => parseInt(x, 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

function variables(css) {
  // Primer bloc :root (tema clar) i bloc [data-tema="fosc"] (tema fosc)
  const llegeix = bloc => Object.fromEntries([...bloc.matchAll(/--([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,6})\b/g)].map(m => [m[1], m[2]]));
  const clar = llegeix(css.match(/:root\s*\{([\s\S]*?)\}/)[1]);
  const foscM = css.match(/:root\[data-tema="fosc"\]\s*\{([\s\S]*?)\}/);
  return { clar, fosc: { ...clar, ...(foscM ? llegeix(foscM[1]) : {}) } };
}

(async () => {
  const css = fs.readFileSync(path.join(__dirname, '..', 'estil.css'), 'utf8');
  const V = variables(css);
  const parells = [
    ['clar', 'tinta', 'fons'], ['clar', 'text-2', 'fons'], ['clar', 'gris', 'fons'], ['clar', 'c-agenda', 'fons'], ['clar', 'teula', 'fons'], ['clar', 'enllac', 'fons'],
    ['fosc', 'tinta', 'fons'], ['fosc', 'gris', 'fons'], ['fosc', 'teula-text', 'fons'], ['fosc', 'teula-text', 'fons-2'], ['fosc', 'c-opinio', 'fons'],
  ];
  console.log('\n== Contrast (WCAG, AA text normal â‰¥ 4,5) ==');
  for (const [t, a, b] of parells) {
    if (!V[t][a] || !V[t][b]) { console.log(`  ${t}: --${a} o --${b} no trobada`); continue; }
    const r = ratio(V[t][a], V[t][b]);
    console.log(`  ${t.padEnd(5)} --${a} ${V[t][a]} sobre --${b} ${V[t][b]}: ${r.toFixed(2)}:1 ${r >= 4.5 ? 'OK' : 'BAIX'}`);
  }

  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ca-ES', timezoneId: 'Europe/Madrid', hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto(BASE + 'index.html?sense-carrega', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  // ---------- Posicions ----------
  const pos = await page.evaluate(() => {
    const top = sel => { const el = document.querySelector(sel); return el ? Math.round(el.getBoundingClientRect().top + scrollY) : null; };
    return {
      'Primera foto': top('.obertura-imatge'),
      'Titular principal': top('.obertura h2'),
      'TambÃ© avui': top('.portada .titol-petit'),
      'MÃ©s que notÃ­cies': top('.mes-que'),
      'Agenda': top('#agenda'),
      'Tauler': top('#tauler'),
      'QuÃ¨ passa al barri': top('#t-noticies'),
      'Fes-la teva': top('#fes-la-teva'),
      'Final del titular': (() => { const el = document.querySelector('.obertura h2'); return el ? Math.round(el.getBoundingClientRect().bottom + scrollY) : null; })(),
      'AlÃ§ada total': document.documentElement.scrollHeight,
    };
  });
  console.log('\n== Posicions a 390 Ã— 844 (px CSS des de dalt) ==');
  for (const [k, v] of Object.entries(pos)) console.log(`  ${k.padEnd(20)} ${v ?? 'â€”'}`);
  console.log(`  Titular dins la primera pantalla (sencer, sense la barra inferior de 64 px): ${pos['Final del titular'] <= 844 - 64 ? 'sÃ­' : 'no'}`);

  // ---------- MenÃº amb teclat ----------
  console.log('\n== MenÃº mÃ²bil amb teclat ==');
  const estat = () => page.evaluate(() => {
    const a = document.activeElement;
    return {
      focus: a ? (a.closest('#menu') ? 'menÃº: ' : a.closest('.boto-menu') ? '' : 'FORA: ') + (a.textContent.trim().slice(0, 30) || a.getAttribute('aria-label') || a.tagName) : 'â€”',
      expanded: document.querySelector('.boto-menu').getAttribute('aria-expanded'),
      obert: document.getElementById('menu').classList.contains('obert'),
    };
  });
  await page.focus('.boto-menu');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  console.log('  En obrir:         ', await estat());
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  console.log('  Tab Ã—2:           ', await estat());
  // Recorre tot el menÃº endavant fins tornar-hi
  let fora = false;
  for (let i = 0; i < 60; i++) { await page.keyboard.press('Tab'); const e = await estat(); if (e.focus.startsWith('FORA')) { fora = e.focus; break; } }
  console.log('  Tab Ã—60 surt?:    ', fora || 'no, el focus es queda al menÃº o al botÃ³');
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Shift+Tab');
  console.log('  MayÃºs+Tab Ã—2:     ', await estat());
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  console.log('  Escape:           ', await estat());
  const nom = await page.getAttribute('.boto-menu', 'aria-label');
  console.log('  Nom del botÃ³:     ', nom);

  await page.screenshot({ path: path.join(__dirname, 'portada-390.png') });
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
