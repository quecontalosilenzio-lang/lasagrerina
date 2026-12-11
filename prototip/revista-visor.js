/* La Sagrerina · fullejar Tota la Sagrera
   Escriptori: doble pàgina amb gir de full 3D · Mòbil: pàgina a pàgina lliscant.
   A WordPress, les imatges de les pàgines es generaran soles en pujar el PDF. */
(() => {
  const NUMEROS = { 215: { pagines: 32, carpeta: 'img/revista-215', pdf: 'https://avvlasagrera.com/wp-content/uploads/2026/10/xarxes215_-tota-la-sagrera.pdf', mes: 'Octubre 2026' } };
  const pg = (n, i) => `${NUMEROS[n].carpeta}/p${String(i).padStart(2, '0')}.webp`;
  let num = null, total = 0, pos = 1, mobil = false, girant = false;

  function obre(n) {
    num = n; total = NUMEROS[n].pagines; mobil = innerWidth < 820; pos = 1;
    document.body.insertAdjacentHTML('beforeend', `
      <dialog class="visor" aria-label="Tota la Sagrera número ${n}">
        <header class="visor-cap">
          <p><b>Tota la Sagrera</b> · núm. ${n} · ${NUMEROS[n].mes}</p>
          <span class="visor-pag" aria-live="polite"></span>
          <span class="visor-eines">
            <a class="visor-btn" href="" target="_blank" rel="noopener" data-amplia aria-label="Amplia la pàgina">⤢</a>
            <a class="visor-btn" href="${NUMEROS[n].pdf}" target="_blank" rel="noopener" aria-label="Descarrega el PDF"><svg aria-hidden="true"><use href="#i-pdf"/></svg></a>
            <button type="button" class="visor-btn" data-tanca aria-label="Tanca">×</button>
          </span>
        </header>
        <div class="visor-escena">
          <button type="button" class="visor-fletxa ant" data-ant aria-label="Pàgina anterior">‹</button>
          <div class="llibre${mobil ? ' mobil' : ''}"></div>
          <button type="button" class="visor-fletxa seg" data-seg aria-label="Pàgina següent">›</button>
        </div>
        <nav class="visor-miniatures" aria-label="Pàgines">${Array.from({ length: total }, (_, i) => `<button type="button" data-va="${i + 1}"><img loading="lazy" src="${pg(n, i + 1)}" alt="Pàgina ${i + 1}"></button>`).join('')}</nav>
      </dialog>`);
    const d = document.querySelector('.visor');
    d.showModal(); pinta();
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-tanca],[data-ant],[data-seg],[data-va]');
      if (!b) return;
      if ('tanca' in b.dataset) d.close(); else if ('ant' in b.dataset) ves(-1); else if ('seg' in b.dataset) ves(1); else va(+b.dataset.va);
    });
    d.addEventListener('keydown', e => { if (e.key === 'ArrowRight') ves(1); if (e.key === 'ArrowLeft') ves(-1); });
    // lliscar al mòbil
    let x0 = null; const llibre = d.querySelector('.llibre');
    llibre.addEventListener('pointerdown', e => (x0 = e.clientX));
    llibre.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) ves(dx < 0 ? 1 : -1); });
  }

  // Pàgines visibles: mòbil = una; escriptori = portada sola i després parelles (2-3, 4-5…)
  const parella = p => p === 1 ? [null, 1] : (p % 2 === 0 ? [p, p + 1 <= total ? p + 1 : null] : [p - 1, p]);
  const img = i => i ? `<img src="${pg(num, i)}" alt="Pàgina ${i}" draggable="false">` : '';

  function pinta() {
    const d = document.querySelector('.visor'); if (!d) return;
    const llibre = d.querySelector('.llibre');
    if (mobil) llibre.innerHTML = `<div class="pagina unica">${img(pos)}</div>`;
    else { const [e, r] = parella(pos); llibre.innerHTML = `<div class="pagina esq">${img(e)}</div><div class="pagina dre">${img(r)}</div><div class="llom" aria-hidden="true"></div>`; llibre.classList.toggle('tancat', !e); }
    const [e, r] = mobil ? [pos, null] : parella(pos);
    d.querySelector('.visor-pag').textContent = mobil ? `${pos} / ${total}` : `${[e, r].filter(Boolean).join('–')} / ${total}`;
    d.querySelector('[data-amplia]').href = pg(num, r || e || pos);
    d.querySelector('[data-ant]').disabled = pos <= 1; d.querySelector('[data-seg]').disabled = mobil ? pos >= total : (parella(pos)[1] || 0) >= total || (!parella(pos)[1] && pos >= total);
    d.querySelectorAll('[data-va]').forEach(b => b.classList.toggle('actual', [e, r].includes(+b.dataset.va)));
    d.querySelector('[data-va].actual')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }

  function ves(dir) {
    if (girant) return;
    const d = document.querySelector('.visor'), llibre = d.querySelector('.llibre');
    let nou;
    if (mobil) nou = pos + dir;
    else { const [e, r] = parella(pos); nou = dir > 0 ? (r || e) + 1 : (e || 1) - 1; if (dir < 0 && nou >= 1) nou = parella(nou)[0] || 1; }
    if (nou < 1 || nou > total) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { pos = nou; return pinta(); }
    girant = true;
    if (mobil) {
      llibre.classList.add(dir > 0 ? 'surt-esq' : 'surt-dre');
      setTimeout(() => { pos = nou; pinta(); llibre.classList.remove('surt-esq', 'surt-dre'); llibre.classList.add(dir > 0 ? 'entra-dre' : 'entra-esq');
        setTimeout(() => { llibre.classList.remove('entra-dre', 'entra-esq'); girant = false; }, 260); }, 200);
      return;
    }
    // Gir de full: una fulla amb l'anvers (pàgina actual) i el revers (pàgina nova)
    const [e, r] = parella(pos), [ne, nr] = parella(nou);
    const full = document.createElement('div');
    full.className = 'full ' + (dir > 0 ? 'gira-endavant' : 'gira-enrere');
    full.innerHTML = dir > 0 ? `<div class="cara anvers">${img(r)}</div><div class="cara revers">${img(ne)}</div>` : `<div class="cara anvers">${img(e)}</div><div class="cara revers">${img(nr)}</div>`;
    // sota la fulla ja es veu la pàgina que quedarà
    if (dir > 0) llibre.querySelector('.dre').innerHTML = img(nr); else llibre.querySelector('.esq').innerHTML = img(ne);
    llibre.appendChild(full);
    if (dir > 0 && !e) llibre.classList.remove('tancat');
    full.addEventListener('animationend', () => { pos = nou; full.remove(); pinta(); girant = false; }, { once: true });
  }
  function va(p) { pos = p; pinta(); }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fulleja]');
    if (b) { e.preventDefault(); obre(+b.dataset.fulleja); }
  });
  if (/fulleja-(\d+)/.test(location.hash)) { const n = +location.hash.match(/fulleja-(\d+)/)[1]; if (NUMEROS[n]) addEventListener('load', () => obre(n)); }
  window.VISOR_NUMEROS = NUMEROS;
})();
