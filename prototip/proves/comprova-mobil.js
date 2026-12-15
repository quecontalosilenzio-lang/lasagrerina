// Prova repetible de la portada a 390 × 844 (mateix mètode que l'auditoria de Codex Astra):
// posicions amb getBoundingClientRect().top des de l'inici de la pàgina, menú mòbil amb teclat
// i contrast amb la fórmula de luminància relativa (WCAG) sobre els colors d'estil.css.
//
// Ús:  node proves/comprova-mobil.js [URL base]
// Per defecte: http://localhost:8766/   (python -m http.server 8766 des de prototip/)
// Necessita playwright-core i Chrome instal·lat (no descarrega navegadors).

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
  console.log('\n== Contrast (WCAG, AA text normal ≥ 4,5) ==');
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
      'Últimes notícies': top('.portada .titol-petit'),
      'Més que notícies': top('.mes-que'),
      'Agenda': top('#agenda'),
      'Tauler': top('#tauler'),
      'Què passa al barri': top('#t-noticies'),
      'Fes-la teva': top('#fes-la-teva'),
      'Final del titular': (() => { const el = document.querySelector('.obertura h2'); return el ? Math.round(el.getBoundingClientRect().bottom + scrollY) : null; })(),
      'Alçada total': document.documentElement.scrollHeight,
    };
  });
  console.log('\n== Posicions a 390 × 844 (px CSS des de dalt) ==');
  for (const [k, v] of Object.entries(pos)) console.log(`  ${k.padEnd(20)} ${v ?? '—'}`);
  console.log(`  Titular dins la primera pantalla (sencer, sense la barra inferior de 64 px): ${pos['Final del titular'] <= 844 - 64 ? 'sí' : 'no'}`);

  // ---------- Menú amb teclat ----------
  console.log('\n== Menú mòbil amb teclat ==');
  const estat = () => page.evaluate(() => {
    const a = document.activeElement;
    return {
      focus: a ? (a.closest('#menu') ? 'menú: ' : a.closest('.boto-menu') ? '' : 'FORA: ') + (a.textContent.trim().slice(0, 30) || a.getAttribute('aria-label') || a.tagName) : '—',
      expanded: document.querySelector('.boto-menu').getAttribute('aria-expanded'),
      obert: document.getElementById('menu').classList.contains('obert'),
    };
  });
  await page.focus('.boto-menu');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  console.log('  En obrir:         ', await estat());
  await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  console.log('  Tab ×2:           ', await estat());
  // Recorre tot el menú endavant fins tornar-hi
  let fora = false;
  for (let i = 0; i < 60; i++) { await page.keyboard.press('Tab'); const e = await estat(); if (e.focus.startsWith('FORA')) { fora = e.focus; break; } }
  console.log('  Tab ×60 surt?:    ', fora || 'no, el focus es queda al menú o al botó');
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Shift+Tab');
  console.log('  Mayús+Tab ×2:     ', await estat());
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  console.log('  Escape:           ', await estat());
  const nom = await page.getAttribute('.boto-menu', 'aria-label');
  console.log('  Nom del botó:     ', nom);

  await page.screenshot({ path: path.join(__dirname, 'portada-390.png') });

  // ---------- Concurs: després de respondre, el centre del botó és el botó (no la barra inferior) ----------
  console.log('\n== Concurs: botó «Següent» lliure de la barra inferior ==');
  for (const zoom of [1, 1.3]) {
    await page.goto(BASE + 'concurs.html?sense-carrega', { waitUntil: 'networkidle' });
    await page.evaluate(z => { localStorage.removeItem('sagrerina-repte'); document.documentElement.style.fontSize = (z * 100) + '%'; }, zoom);
    await page.reload({ waitUntil: 'networkidle' });
    await page.evaluate(z => (document.documentElement.style.fontSize = (z * 100) + '%'), zoom);
    await page.click('[data-comenca]');
    const fallades = [];
    for (let n = 0; n < 8; n++) {
      await page.click('.cq-op >> nth=0');
      await page.waitForTimeout(700); // desplaçament suau
      const ok = await page.evaluate(() => {
        const b = document.querySelector('[data-seguent]'), r = b.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
        return b.contains(hit) ? '' : (hit?.closest('a,button')?.textContent.trim() || hit?.tagName);
      });
      if (ok) fallades.push(`pregunta ${n + 1}: rep «${ok}»`);
      await page.click('[data-seguent]');
      await page.waitForTimeout(250);
    }
    console.log(`  Text al ${zoom * 100}%: ${fallades.length ? fallades.join('; ') : 'OK a les 8 preguntes'}`);
  }

  // ---------- Entitats: bostik → fitxa → Enrere → Endavant ----------
  console.log('\n== Entitats: historial ==');
  await page.goto(BASE + 'index.html?sense-carrega', { waitUntil: 'networkidle' });
  await page.goto(BASE + 'entitats.html?sense-carrega', { waitUntil: 'networkidle' });
  await page.fill('[data-dir-q]', 'bostik'); await page.waitForTimeout(300);
  await page.click('[data-e="nau-bostik"]'); await page.waitForTimeout(300);
  const fitxa = await page.$eval('[data-dir-fitxa] h2', e => e.textContent).catch(() => '—');
  await page.goBack(); await page.waitForTimeout(400);
  const enrere = await page.evaluate(() => ({ pagina: location.pathname.split('/').pop(), cerca: document.querySelector('[data-dir-q]')?.value, fitxa: !!document.querySelector('[data-dir-fitxa].oberta'), focus: document.activeElement?.dataset?.e }));
  await page.goForward(); await page.waitForTimeout(400);
  const endavant = await page.$eval('[data-dir-fitxa].oberta h2', e => e.textContent).catch(() => 'tancada');
  console.log('  Fitxa oberta:  ', fitxa);
  console.log('  Enrere:        ', enrere, enrere.pagina === 'entitats.html' && enrere.cerca === 'bostik' && !enrere.fitxa ? 'OK' : 'FALLA');
  console.log('  Endavant:      ', endavant);
  const actes = await page.$$eval('.dir-actes b', l => l.map(e => e.textContent.slice(0, 40)));
  console.log('  Pròximes activitats a la fitxa:', actes.length ? actes : 'cap');

  // ---------- Agenda: enllaç directe al mapa ----------
  await page.goto(BASE + 'agenda.html?v=mapa&r=setmana&sense-carrega', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  const mapa = await page.evaluate(() => { const m = document.querySelector('.ag-mapa, #ag-contingut'); return m ? Math.round(m.getBoundingClientRect().top + scrollY) : null; });
  console.log('\n== Agenda ?v=mapa ==\n  El mapa comença a', mapa, 'px', mapa < 844 ? '(primera pantalla)' : '');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
