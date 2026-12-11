/* La Sagrerina · arxiu d'articles (llistes completes amb cerca, filtres i «mostra'n més»)
   <section data-arxiu="Història" data-series='[["Pegaso","40 anys del parc de la Pegaso"],…]'> */
(() => {
  if (!window.ARTICLES) return;
  const MESOS = ['gen', 'febr', 'març', 'abr', 'maig', 'juny', 'jul', 'ag', 'set', 'oct', 'nov', 'des'];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const PAS = 15;

  document.querySelectorAll('[data-arxiu]').forEach(arrel => {
    const cat = arrel.dataset.arxiu;
    const series = JSON.parse(arrel.dataset.series || '[]');
    const exclou = new Set((arrel.dataset.exclou || '').split(',').filter(Boolean));
    const tots = Object.values(ARTICLES).filter(a => (a.cats || []).includes(cat) && !exclou.has(String(a.id))).sort((a, b) => b.d.localeCompare(a.d));
    let filtre = 'tots', q = '', visibles = PAS;

    arrel.querySelector('.arxiu-n').textContent = tots.length;
    arrel.querySelector('.arxiu-xips').innerHTML = [['tots', 'Tots'], ...series.map(([k, nom]) => [k, nom])]
      .map(([k, nom]) => `<button type="button" data-f="${esc(k)}" aria-pressed="${k === 'tots'}">${esc(nom)} <span>${k === 'tots' ? tots.length : tots.filter(a => norm(a.t).includes(norm(k))).length}</span></button>`).join('');

    const pinta = () => {
      const llista = tots.filter(a => (filtre === 'tots' || norm(a.t).includes(norm(filtre))) && (!q || norm(a.t + ' ' + a.ex + ' ' + a.autor).includes(norm(q))));
      const mostra = llista.slice(0, visibles);
      const anys = [...new Set(mostra.map(a => a.d.slice(0, 4)))];
      arrel.querySelector('.arxiu-llista').innerHTML = llista.length ? anys.map(any => `
        <section class="arxiu-any"><h3>${any}</h3><ol>${mostra.filter(a => a.d.startsWith(any)).map(a => `
          <li><a href="noticia.html?id=${a.id}">
            ${a.img ? `<img class="foto" loading="lazy" src="${a.img}" alt="">` : '<span class="arxiu-sense"><svg aria-hidden="true"><use href="#torre-linia"/></svg></span>'}
            <span><b>${esc(a.t)}</b><small>${+a.d.slice(8, 10)} ${MESOS[+a.d.slice(5, 7) - 1]} ${a.d.slice(0, 4)} · ${esc(a.autor)}</small></span>
          </a></li>`).join('')}</ol></section>`).join('')
        : `<p class="arxiu-buit">Cap article coincideix amb «${esc(q)}».</p>`;
      const mes = arrel.querySelector('.arxiu-mes');
      mes.hidden = llista.length <= visibles;
      mes.textContent = `Mostra'n més (${llista.length - visibles})`;
      arrel.querySelector('.arxiu-recompte').textContent = `${Math.min(visibles, llista.length)} de ${llista.length}`;
    };
    arrel.querySelector('.arxiu-xips').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      filtre = b.dataset.f; visibles = PAS;
      arrel.querySelectorAll('.arxiu-xips button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      pinta();
    });
    let t; arrel.querySelector('.arxiu-q').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { q = e.target.value.trim(); visibles = PAS; pinta(); }, 200); });
    arrel.querySelector('.arxiu-mes').addEventListener('click', () => { visibles += PAS; pinta(); });
    pinta();
  });
})();
