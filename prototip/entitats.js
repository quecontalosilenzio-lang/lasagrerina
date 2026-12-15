/* La Sagrerina · directori d'entitats i equipaments (dades: directori-dades.js, de lasagrera.cat)
   Toca una entitat → fitxa amb què fa, on és, web i notícies relacionades de La Sagrerina. */
(() => {
  const D = window.DIRECTORI || [], A = Object.values(window.ARTICLES || {});
  const $ = q => document.querySelector(q);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const MESOS = ['gen.', 'febr.', 'març', 'abr.', 'maig', 'juny', 'jul.', 'ag.', 'set.', 'oct.', 'nov.', 'des.'];
  const data = d => `${+d.slice(8, 10)} ${MESOS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`;
  // Sigles (GATS, SAAC…) en majúscules exactes; la resta, sense distingir majúscules
  const regs = e => e.k.split('|').map(t => new RegExp('(^|[^\\p{L}])' + t.replace(/[.*+?^${}()[\]\\]/g, '\\$&') + '(?![\\p{L}])', t === t.toUpperCase() ? 'u' : 'iu'));
  const noticies = e => { const res = regs(e); return A.filter(a => res.some(r => r.test(a.t + ' ' + a.ex + ' ' + a.html))).sort((a, b) => b.d.localeCompare(a.d)); };
  // Pròximes activitats: organitzador o lloc de l'agenda que coincideix amb l'entitat (sense taula a mà)
  const AVUI = window.AVUI || new Date().toISOString().slice(0, 10), LL = window.LLOCS || {};
  const actes = e => { const res = regs(e); return (window.ACTES || []).filter(a => (a.df || a.d) >= AVUI && res.some(r => r.test((a.org || '') + ' · ' + (LL[a.lloc]?.nom || '')))).sort((a, b) => a.d.localeCompare(b.d) || String(a.h).localeCompare(String(b.h))); };
  D.forEach(e => { e.id = slug(e.nom); e.nots = noticies(e); e.actes = actes(e); });
  const ETIQ = [...new Set(D.flatMap(e => e.et))].sort((a, b) => a.localeCompare(b, 'ca'));
  // L'estat viu a la URL: ?q=&t=&et=&e=. Obrir una fitxa crea una entrada d'historial, i Enrere torna a la llista
  const llegeix = () => { const P = new URLSearchParams(location.search); return { t: P.get('t') || '', et: P.get('et') || '', q: P.get('q') || '', sel: P.get('e') || '' }; };
  const E = llegeix();
  const url = () => { const u = new URL(location); [['q', E.q], ['t', E.t], ['et', E.et], ['e', E.sel]].forEach(([k, v]) => v ? u.searchParams.set(k, v) : u.searchParams.delete(k)); return u; };
  const sincronitzaControls = () => {
    $('[data-dir-q]').value = E.q;
    document.querySelectorAll('[data-t]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.t === E.t)));
    document.querySelectorAll('[data-et]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.et === E.et)));
  };

  $('[data-dir-et]').innerHTML = ['', ...ETIQ].map(t => `<button type="button" data-et="${esc(t)}" aria-pressed="${!t}">${t ? esc(t) : 'Tots els temes'}</button>`).join('');

  const fitxa = e => e ? `
    <button type="button" class="dir-torna" data-tanca>← Resultats</button>
    <p class="avantitol">${e.t === 'q' ? 'Equipament' : 'Entitat'}</p>
    <h2>${esc(e.nom)}</h2>
    <p class="dir-et">${e.et.map(t => `<span>${esc(t)}</span>`).join('')}</p>
    ${e.fan.length ? `<h3>${e.t === 'q' ? 'Què hi trobaràs' : 'Què fan'}</h3><ul class="dir-fan">${e.fan.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
    <p class="dir-dades">${e.ad ? `<span><svg aria-hidden="true"><use href="#i-lloc"/></svg>${esc(e.ad)}</span>` : ''}${e.web ? `<a href="${esc(e.web)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-enllac"/></svg>Web</a>` : ''}</p>
    ${e.actes.length ? `<h3>Pròximes activitats</h3><ul class="dir-actes">${e.actes.slice(0, 4).map(a => `<li><a href="acte.html?id=${encodeURIComponent(a.id)}"><span class="dir-acte-data">${a.df ? 'Fins al ' + data(a.df) : data(a.d) + (a.totDia ? '' : ' · ' + esc(a.h))}</span><b>${esc(a.t)}</b></a></li>`).join('')}</ul>` : ''}
    <h3>Ho hem explicat a La Sagrerina</h3>
    ${e.nots.length ? `<ul class="dir-nots">${e.nots.slice(0, 6).map(a => `<li><a href="noticia.html?id=${a.id}">${a.img ? `<img loading="lazy" src="${esc(a.img)}" alt="">` : '<span class="dir-sense"></span>'}<span><b>${esc(a.t)}</b><small>${data(a.d)}</small></span></a></li>`).join('')}</ul>
      ${e.nots.length > 6 ? `<p><a class="enllac-fletxa" href="cerca.html?q=${encodeURIComponent(e.k.split('|')[0])}">Totes (${e.nots.length})</a></p>` : ''}`
      : `<p class="petit">Encara no n'hem publicat res. Teniu alguna cosa per explicar? <a href="mailto:lasagrerina@gmail.com?subject=${encodeURIComponent('Notícia: ' + e.nom)}">Escriu-nos</a>.</p>`}
    <button type="button" class="boto boto-contorn dir-tanca" data-tanca>Tanca</button>`
    : `<div class="dir-buida"><svg aria-hidden="true"><use href="#lupa-barri"/></svg><p>Toca una entitat o un equipament per veure què fa i les seves notícies.</p></div>`;

  const pinta = () => {
    const llista = D.filter(e => (!E.t || e.t === E.t) && (!E.et || e.et.includes(E.et)) && (!E.q || norm(e.nom + ' ' + e.et.join(' ') + ' ' + e.fan.join(' ') + ' ' + e.ad).includes(norm(E.q))));
    $('[data-dir-llista]').innerHTML = llista.length ? llista.map(e => `<li><button type="button" data-e="${e.id}" aria-pressed="${e.id === E.sel}" class="dir-item${e.t === 'q' ? ' dir-equip' : ''}">
        <b>${esc(e.nom)}</b><small>${esc(e.et.join(' · '))}</small>${e.nots.length ? `<span class="dir-n" title="Notícies a La Sagrerina">${e.nots.length}</span>` : ''}</button></li>`).join('')
      : `<li class="petit">Cap entitat coincideix amb «${esc(E.q)}».</li>`;
    const sel = D.find(e => e.id === E.sel);
    const f = $('[data-dir-fitxa]'); f.innerHTML = fitxa(sel); f.classList.toggle('oberta', !!sel);
    document.body.classList.toggle('dir-fitxa-oberta', !!sel);
  };
  const obre = id => {
    const ja = !!E.sel; E.sel = id;
    // Primera fitxa des de la llista: entrada nova d'historial; canviar d'una fitxa a una altra: la substitueix
    ja ? history.replaceState({ dirFitxa: true }, '', url()) : history.pushState({ dirFitxa: true }, '', url());
    pinta();
    if (matchMedia('(max-width: 900px)').matches) $('[data-dir-fitxa]').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('[data-dir-fitxa] h2')?.setAttribute('tabindex', '-1'); $('[data-dir-fitxa] h2')?.focus({ preventScroll: true });
  };
  const tanca = () => {
    if (history.state?.dirFitxa) { history.back(); return; } // popstate repinta i torna el focus
    const id = E.sel; E.sel = ''; history.replaceState(null, '', url()); pinta(); document.querySelector(`[data-e="${id}"]`)?.focus();
  };
  addEventListener('popstate', () => {
    const abans = E.sel; Object.assign(E, llegeix()); sincronitzaControls(); pinta();
    if (abans && !E.sel) { const b = document.querySelector(`[data-e="${abans}"]`); b?.focus({ preventScroll: true }); b?.scrollIntoView({ block: 'center' }); }
  });
  document.querySelector('.directori').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if ('t' in b.dataset) E.t = b.dataset.t;
    else if ('et' in b.dataset) E.et = b.dataset.et;
    else if (b.dataset.e) { E.sel === b.dataset.e ? tanca() : obre(b.dataset.e); return; }
    else if ('tanca' in b.dataset) { tanca(); return; }
    else return;
    sincronitzaControls(); history.replaceState(history.state, '', url()); pinta();
  });
  let t; $('[data-dir-q]').addEventListener('input', ev => { clearTimeout(t); t = setTimeout(() => { E.q = ev.target.value.trim(); history.replaceState(history.state, '', url()); pinta(); }, 150); });
  sincronitzaControls();
  pinta();
})();
