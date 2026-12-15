/* La Sagrerina · pàgina de notícia
   Mostra l'article real que toca (noticia.html?id=…) amb el text, les fotos i la firma de lasagrerina.com.
   Sense id, o amb el de la Carme Terré, es queda la versió editada a mà d'aquella notícia. */
(() => {
  const id = new URLSearchParams(location.search).get('id');
  const a = window.ARTICLES && ARTICLES[id];
  if (id && !a) {
    // Identificador erroni: no ensenyem una altra notícia sense avisar
    document.title = 'Notícia no trobada · LaSagrerina.com';
    document.getElementById('contingut').innerHTML = `<div class="caixa no-trobat"><p class="avantitol">Notícia</p><h1>No hem trobat aquesta notícia</h1>
      <p>Pot ser que l'enllaç estigui mal copiat o que la notícia ja no estigui disponible.</p>
      <p class="xips"><a class="xip" href="cerca.html">Cerca al diari</a><a class="xip" href="seccio.html">Últimes notícies</a><a class="xip" href="index.html">Torna a la portada</a></p></div>`;
    return;
  }
  if (!a || id === '18501') return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  const SEC = { 'Memòria': 'memoria', 'Història': 'historia', 'La Trabucada': 'opinio', 'Opinió': 'opinio', 'Lletres': 'opinio', 'Llibres': 'opinio', 'XDINS': 'sagrerencs', 'Sagrerencs': 'sagrerencs' };
  const sec = SEC[a.et] || 'actualitat';
  document.body.className = 'sec-' + sec + (a.mem ? ' memoria' : '');
  document.title = `${a.t} · LaSagrerina.com`;
  // El menú marca la secció de l'article
  const MENU = { historia: 'historia.html', memoria: 'sagrerencs.html', sagrerencs: 'sagrerencs.html', opinio: 'seccio.html?s=opinio', actualitat: 'seccio.html' };
  document.querySelectorAll('.menu ul > li > a').forEach(l => l.toggleAttribute('aria-current', l.getAttribute('href') === MENU[sec]));
  const d = new Date(a.d + 'T12:00:00'), any = d.getFullYear();
  const inicials = (a.autor || 'Redacció').split(/[\s-]+/).filter(w => /^[A-ZÀ-Ú]/.test(w)).slice(0, 2).map(w => w[0]).join('') || 'R';

  $('.noticia-cap').innerHTML = `
    <p class="molla"><a href="index.html">Inici</a> / <a href="${sec === 'historia' ? 'historia.html' : sec === 'sagrerencs' || sec === 'memoria' ? 'sagrerencs.html' : 'seccio.html'}">${esc(a.et)}</a></p>
    <p class="avantitol"><span class="etiqueta">${esc(a.et)}</span></p>
    <h1>${esc(a.t)}</h1>
    <div class="signatura">
      <div class="firma"><span class="avatar">${esc(inicials)}</span><p><b>${esc(a.autor)}</b><span>${a.foto && a.foto !== a.autor ? 'Fotos: ' + esc(a.foto) : 'La Sagrerina'}</span></p></div>
      <time class="data-gran" datetime="${a.d}"><b>${d.getDate()}</b><span>${MESOS[d.getMonth()]} ${any}</span></time>
      <div class="compartir">
        <a class="wa" href="https://wa.me/?text=${encodeURIComponent(a.t + ' ' + a.url)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg> WhatsApp</a>
        <button type="button" data-copia="url" aria-label="Copia l'enllaç"><svg aria-hidden="true"><use href="#i-enllac"/></svg></button>
        <button type="button" data-imprimeix aria-label="Imprimeix"><svg aria-hidden="true"><use href="#i-imprimir"/></svg></button>
      </div>
    </div>`;

  const fig = $('.noticia-foto');
  if (a.img) fig.innerHTML = `<img class="foto" src="${a.img}" alt="">${a.foto ? `<figcaption><span class="credit">Foto: ${esc(a.foto)}</span></figcaption>` : ''}`;
  else fig.remove();

  // Text de l'article (sense repetir la foto destacada si també és al cos)
  const cos = $('.text-noticia');
  cos.innerHTML = a.html + `<p class="original">Article publicat a <a href="${esc(a.url)}" target="_blank" rel="noopener">LaSagrerina.com</a>.</p>`;
  const base = u => (u || '').split('/').pop().replace(/-\d+x\d+(?=\.\w+$)/, '').replace(/\.\w+$/, '');
  cos.querySelectorAll('img').forEach(im => { if (base(im.src) === base(a.img)) (im.closest('figure') || im).remove(); });
  cos.querySelectorAll('p').forEach(p => { if (!p.textContent.trim() && !p.querySelector('img')) p.remove(); });
  document.querySelectorAll('.etiquetes-noticia, .final-noticia').forEach(el => el.remove());

  // També et pot interessar: articles de la mateixa mena, els més recents
  const altres = Object.values(ARTICLES).filter(x => x.id !== a.id && x.img && (x.et === a.et || (a.mem && x.mem)))
    .sort((x, y) => y.d.localeCompare(x.d)).slice(0, 4);
  const graella = document.querySelector('#t-mes')?.closest('section')?.querySelector('.graella');
  if (graella && altres.length >= 2) graella.innerHTML = altres.map(x => `<article class="targeta">
      <a href="noticia.html?id=${x.id}"><img class="foto" loading="lazy" src="${x.img}" alt="">
      <span class="etiqueta">${esc(x.et)}</span><h3>${esc(x.t)}</h3><p class="meta">${new Date(x.d + 'T12:00:00').getDate()} ${MESOS[+x.d.slice(5, 7) - 1]} ${x.d.slice(0, 4)}</p></a></article>`).join('');
})();
