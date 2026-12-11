/* La Sagrerina · peces comunes a totes les pàgines del prototip
   (dibuixos SVG, capçalera, peu, tema clar/fosc i pantalla de càrrega).
   A WordPress això seran header.php, footer.php i un sprite SVG. */

(() => {
  const root = document.documentElement;

  // Tema: clar, fosc o automàtic (segons el sistema)
  const tema = localStorage.getItem('sagrerina-tema');
  if (tema) root.dataset.tema = tema;

  // Pantalla de càrrega amb el panot: només la primera visita de la sessió
  if (!sessionStorage.getItem('sagrerina-vist') && !location.search.includes('sense-carrega')) {
    root.classList.add('carregant');
    sessionStorage.setItem('sagrerina-vist', '1');
    // Es retira quan el document és llest (sense esperar totes les fotos), màxim 900 ms
    document.addEventListener('DOMContentLoaded', () => setTimeout(() => root.classList.remove('carregant'), 300));
    setTimeout(() => root.classList.remove('carregant'), 900);
  }

  const pagina = document.body.dataset.pagina || 'inici';

  const sprite = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <!-- Torre de la Sagrera: torre emmerletada amb la masia adossada -->
    <symbol id="torre" viewBox="0 0 72 80">
      <path fill-rule="evenodd" d="M24 80V24h-3V10h6v5h5v-5h6v5h5v-5h6v14h-3v56zM31 31v9h8v-9a4 4 0 0 0-8 0zM30 80V69a5 5 0 0 1 10 0v11zM33 50h4v6h-4z"/>
      <path fill-rule="evenodd" d="M2 80V55l11-9 11 9v25zM9 62h5v6H9z"/>
      <path d="M49 80V62h21v18z"/>
      <path d="M47 62l12-7 13 7z"/>
    </symbol>
    <symbol id="torre-linia" viewBox="0 0 200 140">
      <g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
        <path d="M70 130V40h-6V16h10v8h9v-8h10v8h9v-8h10v24h-6v90"/>
        <path d="M89 56v-6a6 6 0 0 1 12 0v6zM87 130v-16a8 8 0 0 1 16 0v16M91 80h8v10h-8z"/>
        <path d="M30 130V92l20-16 20 16M42 104h10v10H42z"/>
        <path d="M126 130V100h56v30M120 100l34-16 34 16M138 110h10v10h-10zM160 110h10v10h-10z"/>
        <path d="M10 130h180"/>
        <path d="M150 70c6-8 16-8 22 0M160 60c4-5 10-5 14 0" opacity=".6"/>
      </g>
    </symbol>
    <symbol id="pont" viewBox="0 0 200 140">
      <g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 100Q100 -6 186 100M26 100Q100 14 174 100"/>
        <path d="M6 100h188M6 108h188"/>
        <path d="M46 100V70M66 100V52M86 100V44M100 100V42M114 100V44M134 100V52M154 100V70"/>
        <path d="M40 108v24M160 108v24M100 108v24"/>
        <path d="M2 132h196M20 126h40M130 126h50" opacity=".6"/>
      </g>
    </symbol>
    <symbol id="mercat" viewBox="0 0 200 140">
      <g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M24 130V62h152v68M16 64l84-38 84 38"/>
        <path d="M70 130V96a30 30 0 0 1 60 0v34M84 130V100a16 16 0 0 1 32 0v30"/>
        <path d="M36 80h22v16H36zM142 80h22v16h-22zM36 106h22v24M142 106h22v24"/>
        <path d="M62 54h76M100 26v28"/>
        <path d="M84 46h32" stroke-width="4"/>
        <path d="M6 130h188"/>
      </g>
    </symbol>
    <symbol id="pegaso" viewBox="0 0 200 140">
      <g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M30 108V58h40l12 22h0v28"/>
        <path d="M36 64h22v16H36zM62 64h5l8 16H62z"/>
        <path d="M82 46h96v62H82z"/>
        <path d="M30 108h150M24 100h6"/>
        <circle cx="58" cy="112" r="12"/><circle cx="58" cy="112" r="4"/>
        <circle cx="130" cy="112" r="12"/><circle cx="130" cy="112" r="4"/>
        <circle cx="158" cy="112" r="12"/><circle cx="158" cy="112" r="4"/>
        <path d="M98 66h64M98 78h64M98 90h40" opacity=".55"/>
        <path d="M8 124h186"/>
      </g>
    </symbol>
    <symbol id="i-insta" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.5" cy="6.5" r="1.1" fill="currentColor"/></symbol>
    <symbol id="i-fb" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></symbol>
    <symbol id="i-x" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="M4 4l16 16M20 4L4 20"/></symbol>
    <symbol id="i-wa" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M4 20l1.3-4A8 8 0 1 1 8.4 19z"/><path fill="currentColor" d="M9 8.5c.3-.6.7-.6 1-.5l.8 1.8c.1.3 0 .5-.2.7l-.5.6c.6 1.2 1.5 2.1 2.7 2.7l.6-.5c.2-.2.4-.3.7-.2l1.8.8c.1.3.1.7-.5 1-.8.5-1.8.4-3.2-.3a8 8 0 0 1-3.4-3.4c-.7-1.4-.8-2.2-.3-3z"/></symbol>
    <symbol id="i-tg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M21 4L3 11l6 2 2 6 3-4 5 4z M9 13l8-6"/></symbol>
    <symbol id="i-enllac" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></g></symbol>
    <symbol id="i-cerca" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></g></symbol>
    <symbol id="i-lluna" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></symbol>
    <symbol id="i-sol" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></symbol>
    <symbol id="i-cal" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></g></symbol>
    <symbol id="i-lloc" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></g></symbol>
  </defs>
</svg>`;

  const menu = [
    ['inici', 'index.html', 'Inici', 'actualitat'],
    ['actualitat', 'index.html#actualitat', 'Actualitat', 'actualitat'],
    ['agenda', 'agenda.html', 'Agenda', 'agenda'],
    ['historia', 'index.html#historia', 'Història', 'historia'],
    ['opinio', 'index.html#opinio', "L'article", 'opinio'],
    ['sagrerencs', 'noticia.html', 'Sagrerencs', 'sagrerencs'],
    ['comerc', 'index.html#comerc', 'Comerç', 'comerc'],
    ['revista', 'index.html#revista', 'Revista', 'revista'],
  ].map(([id, href, txt, sec]) =>
    `<li><a href="${href}" style="--sec:var(--c-${sec})"${id === pagina ? ' aria-current="page"' : ''}>${txt}</a></li>`
  ).join('');

  const avui = new Date().toLocaleDateString('ca-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const avuiTxt = avui.charAt(0).toUpperCase() + avui.slice(1);

  const marca = (h) => `
    <a href="index.html" class="marca" aria-label="La Sagrerina, inici">
      <svg class="marca-torre" aria-hidden="true"><use href="#torre"/></svg>
      <${h} class="marca-nom"><span class="marca-la">La</span>Sagrerina</${h}>
    </a>`;

  const capcalera = `
<a class="salta" href="#contingut">Salta al contingut</a>
<div class="franja-superior">
  <div class="caixa">
    <span>${avuiTxt}</span>
    <nav class="xarxes" aria-label="Xarxes socials">
      <a href="https://www.instagram.com/sagrerina" aria-label="Instagram"><svg><use href="#i-insta"/></svg></a>
      <a href="https://www.facebook.com/LaSagrerina" aria-label="Facebook"><svg><use href="#i-fb"/></svg></a>
      <a href="https://x.com/lasagrerina" aria-label="X"><svg><use href="#i-x"/></svg></a>
    </nav>
  </div>
</div>
<header class="capcal-diari">
  <div class="caixa">
    <div class="capcal-fila">
      <p class="capcal-lateral">Núm. 1.121<br><span>Edició digital</span></p>
      ${marca(pagina === 'inici' ? 'h1' : 'p')}
      <p class="capcal-lateral dreta">La Sagrera<br><span>Sant Andreu · Barcelona</span></p>
    </div>
    <p class="capcal-lema"><span>El diari del barri, fet pel barri</span></p>
  </div>
</header>
<div class="barra" id="barra">
  <div class="caixa barra-dins">
    <a href="index.html" class="barra-marca" aria-label="La Sagrerina, inici" tabindex="-1">
      <svg aria-hidden="true"><use href="#torre"/></svg><span>La Sagrerina</span>
    </a>
    <nav class="menu" id="menu" aria-label="Seccions">
      <ul>${menu}</ul>
      <form class="cerca" role="search" onsubmit="return false">
        <label for="q" class="visualment-amagat">Cerca</label>
        <input id="q" type="search" placeholder="Cerca al diari…">
        <svg aria-hidden="true"><use href="#i-cerca"/></svg>
      </form>
    </nav>
    <button class="boto-tema" type="button" aria-label="Canvia entre mode clar i fosc">
      <svg class="t-lluna" aria-hidden="true"><use href="#i-lluna"/></svg>
      <svg class="t-sol" aria-hidden="true"><use href="#i-sol"/></svg>
    </button>
    <a class="boto boto-suport" href="index.html#suport">Dona suport</a>
    <button class="boto-menu" type="button" aria-expanded="false" aria-controls="menu" aria-label="Obre el menú">
      <span></span><span></span><span></span>
    </button>
  </div>
</div>`;

  const peu = `
<footer class="peu">
  <div class="horitzo" aria-hidden="true">
    <svg viewBox="0 0 1200 90" preserveAspectRatio="none">
      <path d="M0 90V62h60v-14h40v14h50V40h30v22h70V50h50v-8h20v8h30v12h60V30h12V18h10v-8h12v8h10v12h12v32h70V44h40v18h90V52h40v10h60V36h50v26h80V48h30v14h70V40h60v22h90V54h40v8h60v28z"/>
    </svg>
  </div>
  <div class="caixa peu-dins">
    <div class="peu-marca">
      ${marca('p')}
      <p>Mitjà de comunicació de proximitat de la Comissió de l'Associació de Veïns i Veïnes de la Sagrera.</p>
      <p>Torre de la Sagrera · Berenguer de Palou, 64-66 · 08027 Barcelona</p>
    </div>
    <nav aria-label="Seccions del peu">
      <h2>Seccions</h2>
      <ul><li><a href="index.html#actualitat">Actualitat</a></li><li><a href="agenda.html">Agenda</a></li><li><a href="index.html#historia">Història</a></li><li><a href="noticia.html">Sagrerencs</a></li><li><a href="index.html#comerc">Comerç</a></li><li><a href="index.html#revista">Revista</a></li></ul>
    </nav>
    <nav aria-label="La Sagrerina">
      <h2>La Sagrerina</h2>
      <ul><li><a href="#">Qui som</a></li><li><a href="#">Bases d'estil</a></li><li><a href="index.html#fes-la-teva">Contacte</a></li><li><a href="index.html#suport">Dona suport</a></li><li><a href="https://lasagrera.cat/">lasagrera.cat</a></li></ul>
    </nav>
    <nav aria-label="Legal">
      <h2>Legal</h2>
      <ul><li><a href="#">Avís legal</a></li><li><a href="#">Privacitat</a></li><li><a href="#">Cookies</a></li></ul>
      <p class="petit">Aquesta web no fa servir galetes de seguiment.</p>
    </nav>
  </div>
  <div class="caixa peu-final">
    <p>Les opinions dels articles són responsabilitat dels seus autors.</p>
    <p>© ${new Date().getFullYear()} La Sagrerina</p>
  </div>
</footer>`;

  document.body.insertAdjacentHTML('afterbegin', sprite + capcalera);

  document.addEventListener('DOMContentLoaded', () => {
    document.body.insertAdjacentHTML('beforeend', peu);
    // Si la pàgina no acaba amb el bloc teula de suport, l'horitzó del peu surt sobre el fons
    if (!document.querySelector('main > .suport:last-child')) document.querySelector('.peu').classList.add('sense-suport');

    // Menú mòbil
    const botoMenu = document.querySelector('.boto-menu');
    const nav = document.getElementById('menu');
    botoMenu.addEventListener('click', () => {
      const obert = botoMenu.getAttribute('aria-expanded') === 'true';
      botoMenu.setAttribute('aria-expanded', String(!obert));
      nav.classList.toggle('obert', !obert);
      document.body.classList.toggle('menu-obert', !obert);
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      botoMenu.setAttribute('aria-expanded', 'false');
      nav.classList.remove('obert');
      document.body.classList.remove('menu-obert');
    }));

    // Tema clar / fosc
    document.querySelector('.boto-tema').addEventListener('click', () => {
      const fosc = root.dataset.tema
        ? root.dataset.tema === 'fosc'
        : matchMedia('(prefers-color-scheme: dark)').matches;
      root.dataset.tema = fosc ? 'clar' : 'fosc';
      localStorage.setItem('sagrerina-tema', root.dataset.tema);
    });

    // La barra mostra el logo petit quan la capçalera gran ja no es veu
    const barra = document.getElementById('barra');
    const capcal = document.querySelector('.capcal-diari');
    new IntersectionObserver(([e]) => barra.classList.toggle('amb-marca', !e.isIntersecting))
      .observe(capcal);
  });
})();
