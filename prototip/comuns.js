/* La Sagrerina · peces comunes a totes les pàgines del prototip
   (logo, dibuixos i icones SVG, capçalera, menú desplegable, peu, tema clar/fosc,
   decoració de temporada i pantalla de càrrega).
   A WordPress això seran header.php, footer.php i un sprite SVG. */

(() => {
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);

  // ---------- Favicons i manifest (a producció aniran al <head> de la plantilla) ----------
  document.head.insertAdjacentHTML('beforeend', `
    <link rel="icon" type="image/png" sizes="32x32" href="img/icona-32.png">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="default">
    <meta name="apple-mobile-web-app-title" content="La Sagrerina">
    <meta name="theme-color" content="#1a1611" media="(prefers-color-scheme: dark)">
    <link rel="apple-touch-startup-image" href="img/arrencada-1290x2796.png" media="(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
    <link rel="apple-touch-startup-image" href="img/arrencada-1179x2556.png" media="(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
    <link rel="apple-touch-startup-image" href="img/arrencada-1284x2778.png" media="(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
    <link rel="apple-touch-startup-image" href="img/arrencada-1170x2532.png" media="(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
    <link rel="apple-touch-startup-image" href="img/arrencada-1125x2436.png" media="(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
    <link rel="apple-touch-startup-image" href="img/arrencada-1242x2688.png" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)">
    <link rel="apple-touch-startup-image" href="img/arrencada-828x1792.png" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
    <link rel="apple-touch-startup-image" href="img/arrencada-750x1334.png" media="(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
    <link rel="apple-touch-startup-image" href="img/arrencada-1640x2360.png" media="(device-width: 820px) and (device-height: 1180px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
    <link rel="apple-touch-startup-image" href="img/arrencada-1668x2388.png" media="(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">
    <link rel="apple-touch-startup-image" href="img/arrencada-2048x2732.png" media="(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)">`);

  // ---------- PWA: service worker (només per https o localhost) ----------
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  const esApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (esApp) root.classList.add('mode-app');

  // ---------- Tema: clar, fosc o automàtic ----------
  const tema = localStorage.getItem('sagrerina-tema');
  if (tema) root.dataset.tema = tema;

  // ---------- Temporada: Nadal, Sant Jordi, Festa Major ----------
  // Dates editables per qui publica. Es pot forçar amb ?temporada=nadal|santjordi|festamajor|cap
  const TEMPORADES = [
    { id: 'nadal', des: [12, 1], fins: [1, 6] },
    { id: 'santjordi', des: [4, 16], fins: [4, 23] },
    { id: 'festamajor', des: [11, 7], fins: [11, 17] }, // Festa Major de la Sagrera (a confirmar cada any)
  ];
  const quina = (d) => {
    const v = (d.getMonth() + 1) * 100 + d.getDate();
    for (const t of TEMPORADES) {
      const a = t.des[0] * 100 + t.des[1], b = t.fins[0] * 100 + t.fins[1];
      if (a <= b ? v >= a && v <= b : v >= a || v <= b) return t.id;
    }
    return 'cap';
  };
  root.dataset.temporada = params.get('temporada') || quina(new Date());

  // ---------- Pantalla de càrrega: només la primera visita de la sessió ----------
  if (!sessionStorage.getItem('sagrerina-vist') && !params.has('sense-carrega')) {
    root.classList.add('carregant');
    sessionStorage.setItem('sagrerina-vist', '1');
    // L'intro dura uns 2,2 s i després s'esvaeix
    setTimeout(() => {
      root.classList.remove('carregant');
      setTimeout(() => document.querySelector('.intro')?.remove(), 700);
    }, 2200);
  }

  const pagina = document.body.dataset.pagina || 'inici';

  // Icona de línia: mateix gruix (1.8) i acabaments arrodonits a tot arreu
  const L = (id, d, vb = '0 0 24 24') =>
    `<symbol id="${id}" viewBox="${vb}"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</g></symbol>`;

  const sprite = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
  <defs>
    <!-- Il·lustracions del barri, a ploma: traç irregular (filtre) i ratllat d'ombra -->
    <filter id="ploma" x="-4%" y="-4%" width="108%" height="108%">
      <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="11" result="t"/>
      <feDisplacementMap in="SourceGraphic" in2="t" scale="2.6"/>
    </filter>
    <symbol id="torre-linia" viewBox="0 0 200 140">
      <g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" filter="url(#ploma)">
        <g stroke-width="2.8"><path d="M70 130V40h-6V16h10v8h9v-8h10v8h9v-8h10v24h-6v90"/><path d="M30 130V92l20-16 20 16M126 130V100h56v30M120 100l34-16 34 16"/><path d="M6 130.5c40-1.5 150-1.5 188 0"/></g>
        <g stroke-width="1.6"><path d="M89 56v-6a6 6 0 0 1 12 0v6zM87 130v-16a8 8 0 0 1 16 0v16M91 80h8v10h-8zM42 104h10v10H42zM138 110h10v10h-10zM160 110h10v10h-10z"/></g>
        <g stroke-width="1" opacity=".75"><path d="M104 48l9 -7.2M104 55l9 -7.2M104 62l9 -7.2M104 69l9 -7.2M104 76l9 -7.2M104 83l9 -7.2M104 90l9 -7.2M104 97l9 -7.2M104 104l9 -7.2M104 111l9 -7.2M104 118l9 -7.2"/><path d="M56 96l10 -8.0M56 103l10 -8.0M56 110l10 -8.0M56 117l10 -8.0M56 124l10 -8.0"/></g>
        <path d="M12 134h14M150 134h22M60 136h8" stroke-width="1.2" opacity=".6"/>
      </g>
    </symbol>
    <symbol id="pont" viewBox="0 0 200 140">
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" filter="url(#ploma)">
        <g stroke-width="2.8"><path d="M14 100Q100 -6 186 100"/><path d="M5 100h190M5 108h190"/></g>
        <g stroke-width="1.8"><path d="M26 100Q100 14 174 100"/></g>
        <g stroke-width="1.3"><path d="M46 100V70M66 100V52M86 100V44M100 100V42M114 100V44M134 100V52M154 100V70"/></g>
        <g stroke-width="2.4"><path d="M40 108v24M160 108v24M100 108v24"/></g>
        <g stroke-width="1" opacity=".7"><path d="M8 101l4 -3.2M8 105l4 -3.2"/></g>
        <path d="M2 132c60-1 140-1 196 0M20 126h40M130 126h50" stroke-width="1.2" opacity=".6"/>
      </g>
    </symbol>
    <symbol id="mercat" viewBox="0 0 200 140">
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" filter="url(#ploma)">
        <g stroke-width="2.8"><path d="M24 130V62h152v68M16 64l84-38 84 38"/><path d="M70 130V96a30 30 0 0 1 60 0v34"/><path d="M6 130.5c60-1.5 130-1.5 188 0"/></g>
        <g stroke-width="1.6"><path d="M84 130V100a16 16 0 0 1 32 0v30M36 80h22v16H36zM142 80h22v16h-22zM36 106h22v24M142 106h22v24M62 54h76M100 26v28"/><path d="M84 46h32" stroke-width="4"/></g>
        <g stroke-width="1" opacity=".7"><path d="M30 58l6 -4.8M30 62l6 -4.8"/><path d="M26 70l7 -5.6M26 77l7 -5.6M26 84l7 -5.6M26 91l7 -5.6M26 98l7 -5.6M26 105l7 -5.6M26 112l7 -5.6M26 119l7 -5.6M26 126l7 -5.6"/><path d="M166 70l7 -5.6M166 77l7 -5.6M166 84l7 -5.6M166 91l7 -5.6M166 98l7 -5.6M166 105l7 -5.6M166 112l7 -5.6M166 119l7 -5.6M166 126l7 -5.6"/></g>
      </g>
    </symbol>
    <symbol id="pegaso" viewBox="0 0 200 140">
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" filter="url(#ploma)">
        <g stroke-width="2.8"><path d="M30 108V58h40l12 22v28M82 46h96v62H82zM30 108h150"/><circle cx="58" cy="112" r="12"/><circle cx="130" cy="112" r="12"/><circle cx="158" cy="112" r="12"/></g>
        <g stroke-width="1.6"><path d="M36 64h22v16H36zM62 64h5l8 16H62zM24 100h6"/><circle cx="58" cy="112" r="4"/><circle cx="130" cy="112" r="4"/><circle cx="158" cy="112" r="4"/><path d="M98 66h64M98 78h64M98 90h40"/></g>
        <g stroke-width="1" opacity=".7"><path d="M32 84l8 -6.4M32 90l8 -6.4M32 96l8 -6.4M32 102l8 -6.4"/></g>
        <path d="M8 124c60-1 120-1 186 0" stroke-width="1.4" opacity=".6"/>
      </g>
    </symbol>
    <symbol id="lupa-barri" viewBox="0 0 200 140">
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" filter="url(#ploma)">
        <g stroke-width="2.8"><circle cx="86" cy="62" r="40"/><path d="M115 91l40 34"/></g>
        <g stroke-width="1.6" opacity=".8"><path d="M62 84V58h10v-8h6v8h10v26M92 84V66l10-8 10 8v18M56 84h60"/></g>
      </g>
    </symbol>

    <!-- Retrats il·lustrats provisionals (línia) -->
    <symbol id="retrat-a" viewBox="0 0 120 120"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="48" r="20"/><path d="M40 44c2-16 38-20 40 0M24 112c4-24 20-34 36-34s32 10 36 34"/><path d="M52 50h.1M68 50h.1M54 58c4 3 8 3 12 0"/></g></symbol>
    <symbol id="retrat-b" viewBox="0 0 120 120"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="48" r="20"/><path d="M38 52c-6-30 50-34 44 0M38 52c-2 14 0 24-6 30M82 52c2 14 0 24 6 30M24 112c4-24 20-34 36-34s32 10 36 34"/><path d="M52 50h.1M68 50h.1M54 58c4 3 8 3 12 0"/></g></symbol>
    <symbol id="retrat-c" viewBox="0 0 120 120"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="48" r="20"/><path d="M40 40c6-12 34-12 40 0"/><circle cx="52" cy="50" r="5"/><circle cx="68" cy="50" r="5"/><path d="M57 50h6M54 60c4 3 8 3 12 0M24 112c4-24 20-34 36-34s32 10 36 34"/></g></symbol>
    <symbol id="retrat-d" viewBox="0 0 120 120"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="60" cy="48" r="20"/><path d="M40 46c0-22 40-22 40 0M80 46c4 10 10 18 8 34M24 112c4-24 20-34 36-34s32 10 36 34"/><path d="M52 50h.1M68 50h.1M54 58c4 3 8 3 12 0"/></g></symbol>

    <!-- Decoració de temporada -->
    <symbol id="rosa" viewBox="0 0 40 90">
      <g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M20 34v52M20 62c-6-6-13-6-16-2 4 4 10 5 16 2M20 52c6-5 12-5 15-1-4 3-10 4-15 1"/>
      </g>
      <path d="M10 18c0-9 5-15 10-15s10 6 10 15-5 15-10 15-10-6-10-15z" fill="#bc3c10"/>
      <path d="M15 15c2-5 8-5 10 0M14 22c3 4 9 4 12 0" fill="none" stroke="#f7f2e8" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>
    </symbol>
    <symbol id="banderoles" viewBox="0 0 600 40" preserveAspectRatio="none">
      <path d="M0 4Q300 30 600 4" fill="none" stroke="#403418" stroke-width="1.5"/>
      <g>${Array.from({ length: 20 }, (_, i) => {
        const x = 15 + i * 30, y = 4 + 26 * (1 - Math.pow((x - 300) / 300, 2)) * 0.98;
        const c = ['#1f4e8c', '#f5c400', '#bc3c10', '#2f6b4f'][i % 4];
        return `<path d="M${x - 10} ${y - 1}L${x + 10} ${y - 1}L${x} ${y + 16}z" fill="${c}"/>`;
      }).join('')}</g>
    </symbol>

    <!-- Icones d'interfície -->
    ${L('i-insta', '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.1"/>')}
    ${L('i-fb', '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>')}
    ${L('i-x', '<path d="M4 4l16 16M20 4L4 20"/>')}
    ${L('i-wa', '<path d="M4 20l1.3-4A8 8 0 1 1 8.4 19z"/><path d="M9.5 9c.5 2 2.5 4.5 5 5.5l1-1.2-1.8-.9-.8.8c-1-.5-1.8-1.3-2.3-2.3l.8-.8-.9-1.8z"/>')}
    ${L('i-tg', '<path d="M21 4L3 11l6 2 2 6 3-4 5 4zM9 13l8-6"/>')}
    ${L('i-enllac', '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>')}
    ${L('i-cerca', '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>')}
    ${L('i-lluna', '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>')}
    ${L('i-sol', '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>')}
    ${L('i-cal', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>')}
    ${L('i-lloc', '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>')}
    ${L('i-pdf', '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>')}
    ${L('i-fletxa', '<path d="M5 12h14M13 6l6 6-6 6"/>')}
    ${L('i-cor', '<path d="M12 20s-8-4.6-8-10.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.4 12 20 12 20z"/>')}
    ${L('i-imprimir', '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/>')}

    <!-- Icones de categoria de l'agenda -->
    ${L('c-concerts', '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>')}
    ${L('c-crianca', '<circle cx="9" cy="9" r="5.5"/><path d="M13 13l6.5 6.5"/><circle cx="20" cy="20" r="1.5"/><path d="M6.5 7.5h.1M11.5 7.5h.1M7 11c1.2 1 2.8 1 4 0"/>')}
    ${L('c-mercat', '<path d="M3 10h18l-2.2 10H5.2z"/><path d="M7.5 10a4.5 4.5 0 0 1 9 0M9 14v3M12 14v3M15 14v3"/>')}
    ${L('c-teatre', '<path d="M3 4.5h10v5.5a5 5 0 0 1-10 0z"/><path d="M5.5 8h.1M10.5 8h.1M6 11.5c1.2 1.2 2.8 1.2 4 0"/><path d="M13 9.5h8v5a4 4 0 0 1-8 0"/><path d="M15.2 12.2h.1M18.8 12.2h.1M15.5 16.2c1-.9 2.2-.9 3.2 0"/>')}
    ${L('c-xerrades', '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>')}
    ${L('c-exposicions', '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M6 17l4.5-5 3 3 2-2L19 17"/><circle cx="15.5" cy="8.5" r="1.4"/>')}
    ${L('c-patrimoni', '<path d="M7 21V9H5.5V4h2.5v2h2.5V4H13v2h2.5V4H18v5h-1.5v12"/><path d="M10 21v-4a2 2 0 0 1 4 0v4M11 11h2v2.5h-2z"/>')}
    ${L('c-solidaritat', '<path d="M12 19s-7-4-7-9a3.8 3.8 0 0 1 7-2 3.8 3.8 0 0 1 7 2c0 5-7 9-7 9z"/><path d="M3 21c3-2 5-2 9-2s6 0 9 2"/>')}
    ${L('c-jocs', '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M8.5 8.5h.1M15.5 8.5h.1M12 12h.1M8.5 15.5h.1M15.5 15.5h.1" stroke-width="3"/>')}
    ${L('c-tradicions', '<circle cx="12" cy="3.6" r="1.6"/><path d="M12 5.5v3M9 7.5h6"/><circle cx="8.5" cy="10.5" r="1.5"/><circle cx="15.5" cy="10.5" r="1.5"/><path d="M8.5 12v3M15.5 12v3M5.5 14.5h13"/><circle cx="5" cy="17.2" r="1.4"/><circle cx="12" cy="17.2" r="1.4"/><circle cx="19" cy="17.2" r="1.4"/><path d="M5 18.7v2.8M12 18.7v2.8M19 18.7v2.8"/>')}
    ${L('c-infantil', '<path d="M12 3a5.5 6.5 0 0 1 5.5 6.5C17.5 13 15 16 12 16s-5.5-3-5.5-6.5A5.5 6.5 0 0 1 12 3z"/><path d="M12 16l-1 2h2l-1-2c0 2 1 3 0 5"/>')}
    ${L('c-salut', '<path d="M12 20s-8-4.6-8-10.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.4 12 20 12 20z"/><path d="M5 12h3.5l1.5-3 2.5 6 1.5-3H19"/>')}
    ${L('c-acte', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3"/>')}
  </defs>
</svg>`;

  // Menú amb el desplegable de cada secció (a WordPress: les 3 darreres entrades de la categoria)
  const SECCIONS = [
    ['inici', 'index.html', 'Inici', 'actualitat'],
    ['actualitat', 'seccio.html', 'Actualitat', 'actualitat', [
      ['La Meridiana estrena nova imatge, però la Sagrera continua reclamant solucions', 'noticia.html?id=18432', '6 des.'],
      ['La solidaritat de la Sagrera continua ben viva', 'noticia.html?id=18449', '10 des.'],
      ['I la Sagrera, com ha votat?', 'index.html#dades', '30 nov.']]],
    ['agenda', 'agenda.html', 'Agenda', 'agenda', [
      ['Arribada dels tions i bingo musical', 'agenda.html', 'Avui 17:30'],
      ["L'artesania arriba al Mercat de Felip II", 'agenda.html', 'Ds 10:30'],
      ['La Mostra Mabuse fa 25 anys', 'agenda.html', 'Dg 12:00']]],
    ['historia', 'historia.html', 'Història', 'historia', [
      ['40 anys del parc de la Pegaso (i VII)', 'noticia.html?id=18022', '14 nov.'],
      ['Passeig per la història: ruta a peu per 10 racons', 'ruta.html', 'Ruta'],
      ['Quant saps de la Sagrera? Posa\'t a prova', 'concurs.html', 'Concurs']]],
    ['opinio', 'seccio.html?s=opinio', "L'article", 'opinio', [
      ['Descobrim els espais i les entitats del barri', 'seccio.html?s=xdins', 'XDINS'],
      ['Cada dissabte, de Joan Pallarès-Personat', 'seccio.html?s=trabucada', 'La Trabucada'],
      ['Relats, reflexions i mirades sobre el barri', 'seccio.html?s=safareig', 'El Safareig'],
      ['La Sagrera es mou per les lletres', 'seccio.html?s=lletres', 'Lletres']]],
    ['sagrerencs', 'sagrerencs.html', 'Sagrerencs', 'sagrerencs', [
      ['Carme Terré: quaranta anys fent comunitat', 'noticia.html?id=18501', '11 des.'],
      ['Ens ha deixat Consol Rovira, l\'àvia de la Sagrera', 'noticia.html?id=17339', '23 set.'],
      ["Medalla d'Honor per a Antònia Luengo", 'noticia.html?id=14068', '11 nov. 2025']]],
    ['comerc', 'seccio.html?s=comerc', 'Comerç', 'comerc', [
      ['Bauhaus obre a la Meridiana', 'noticia.html?id=18489', '10 des.'],
      ["L'artesania arriba al Mercat de Felip II", 'agenda.html', 'Ds 12'],
      ['El Mercat de Felip II fa 60 anys', 'noticia.html?id=15461', '21 març']]],
    ['revista', 'revista.html', 'Revista', 'revista'],
  ];
  const menu = SECCIONS.map(([id, href, txt, sec, ultimes]) => `
    <li${ultimes ? ' class="te-desplegable"' : ''} style="--sec:var(--c-${sec})">
      <a href="${href}"${id === pagina ? ' aria-current="page"' : ''}>${txt}</a>
      ${ultimes ? `<div class="desplegable"><div class="caixa desplegable-dins">
        <p class="desplegable-titol">${txt}<a href="${href}">Tot ${txt.toLowerCase()} →</a></p>
        ${ultimes.map(([t, h, d]) => `<a class="desplegable-item" href="${h}"><span>${d}</span>${t}</a>`).join('')}
      </div></div>` : ''}
    </li>`).join('');

  const avui = new Date().toLocaleDateString('ca-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const avuiTxt = avui.charAt(0).toUpperCase() + avui.slice(1);

  // Logo original: la Sagrerina (isotip) + LaSagrerina.com + Mitjà digital de La Sagrera
  const logo = (etiqueta, mida = '') => `
    <a href="index.html" class="logo ${mida}" aria-label="LaSagrerina.com, Mitjà digital de La Sagrera. Inici">
      <span class="logo-isotip" aria-hidden="true"></span>
      <${etiqueta} class="logo-text"><span class="logo-nom">LaSagrerina<i>.com</i></span><span class="logo-lema">Mitjà digital de La Sagrera</span></${etiqueta}>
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
  <svg class="deco deco-banderoles" aria-hidden="true" preserveAspectRatio="none"><use href="#banderoles"/></svg>
  <div class="caixa">
    <div class="capcal-fila">
      <p class="capcal-lateral">Núm. 1.121<br><span>Edició digital</span></p>
      <div class="capcal-logo">
        ${logo(pagina === 'inici' ? 'h1' : 'p', 'logo-gran')}
        <svg class="deco deco-rosa" aria-hidden="true"><use href="#rosa"/></svg>
      </div>
      <p class="capcal-lateral dreta">La Sagrera<br><span>Sant Andreu · Barcelona</span></p>
    </div>
    <p class="capcal-lema"><span class="lema-normal">Fem cultura! Fem ciutat! A la Sagrera</span><span class="lema-nadal">Bon Nadal i bones festes, Sagrera</span><span class="lema-santjordi">Feliç Sant Jordi, Sagrera</span><span class="lema-festamajor">Visca la Festa Major de la Sagrera!</span></p>
  </div>
</header>
<div class="barra" id="barra">
  <div class="caixa barra-dins">
    <a href="index.html" class="barra-marca" aria-label="LaSagrerina.com, inici" tabindex="-1">
      <span class="logo-isotip" aria-hidden="true"></span><span>LaSagrerina</span>
    </a>
    <nav class="menu" id="menu" aria-label="Seccions">
      <ul>${menu}</ul>
      <button type="button" class="menu-instal" data-instal><img src="img/icona-180.png" alt="" width="28" height="28"> Instal·la l'app al mòbil</button>
      <form class="cerca" role="search" action="cerca.html">
        <label for="q" class="visualment-amagat">Cerca</label>
        <input id="q" name="q" type="search" placeholder="Cerca al diari…">
        <svg aria-hidden="true"><use href="#i-cerca"/></svg>
      </form>
    </nav>
    <button class="boto-tema" type="button" aria-label="Canvia entre mode clar i fosc">
      <svg class="t-lluna" aria-hidden="true"><use href="#i-lluna"/></svg>
      <svg class="t-sol" aria-hidden="true"><use href="#i-sol"/></svg>
    </button>
    <a class="boto boto-suport" href="suport.html">Dona suport</a>
    <button class="boto-menu" type="button" aria-expanded="false" aria-controls="menu" aria-label="Obre el menú">
      <span></span><span></span><span></span>
    </button>
  </div>
</div>`;

  const peu = `
<footer class="peu">
  <div class="peu-panot" aria-hidden="true"></div>
  <p class="peu-salutacio caixa">Fet per veïns i veïnes de la Sagrera, per al barri. <span>Gràcies per llegir-nos!</span></p>
  <div class="caixa instal-peu">
    <img src="img/icona-180.png" alt="" width="48" height="48">
    <p><b>Porta't La Sagrerina al mòbil</b><span>Com una app: a la pantalla d'inici, més ràpida i també sense connexió.</span></p>
    <button type="button" class="boto" data-instal>Instal·la-la</button>
  </div>
  <div class="caixa peu-dins">
    <div class="peu-marca">
      ${logo('p')}
      <p>Mitjà digital de proximitat de la Sagrera, fet per veïns i veïnes. <span class="peu-nota">La revista en paper <i>Tota la Sagrera</i> l'edita l'Associació de Veïns i Veïnes de la Sagrera.</span></p>
      <p>Torre de la Sagrera · Berenguer de Palou, 64-66 · 08027 Barcelona</p>
    </div>
    <nav aria-label="Seccions del peu">
      <h2>Seccions</h2>
      <ul><li><a href="seccio.html">Actualitat</a></li><li><a href="agenda.html">Agenda</a></li><li><a href="historia.html">Història</a></li><li><a href="sagrerencs.html">Sagrerencs</a></li><li><a href="entitats.html">Entitats</a></li><li><a href="seccio.html?s=comerc">Comerç</a></li><li><a href="revista.html">Revista</a></li></ul>
    </nav>
    <nav aria-label="La Sagrerina">
      <h2>La Sagrerina</h2>
      <ul><li><a href="qui-som.html">Qui som</a></li><li><a href="qui-som.html#bases">Bases d'estil</a></li><li><a href="index.html#fes-la-teva">Contacte</a></li><li><a href="suport.html">Dona suport</a></li><li><a href="guia.html">Guia d'estil</a></li></ul>
    </nav>
    <nav aria-label="Descobreix">
      <h2>Descobreix</h2>
      <ul><li><a href="ruta.html">Passeig per la història</a></li><li><a href="concurs.html">Quant saps de la Sagrera?</a></li><li><a href="plans.html">Què faig? Plans</a></li><li><a href="revista.html#fulleja-215">Fulleja la revista</a></li></ul>
    </nav>
        <nav aria-label="Legal">
      <h2>Legal</h2>
      <ul><li>Avís legal <small>(pendent)</small></li><li>Privacitat <small>(pendent)</small></li><li>Cookies <small>(pendent)</small></li></ul>
      <p class="petit">Aquesta web no fa servir galetes de seguiment.</p>
    </nav>
  </div>
  <div class="caixa peu-final">
    <p>Les opinions dels articles són responsabilitat dels seus autors.</p>
    <p>© ${new Date().getFullYear()} LaSagrerina.com</p>
  </div>
</footer>`;

  const barraInferior = `
<nav class="barra-inferior" aria-label="Accessos ràpids">
  <a href="index.html"${pagina === 'inici' ? ' aria-current="page"' : ''}><span class="bi-icona"><span class="logo-isotip" aria-hidden="true"></span></span>Inici</a>
  <a href="agenda.html"${pagina === 'agenda' ? ' aria-current="page"' : ''}><span class="bi-icona"><svg aria-hidden="true"><use href="#i-cal"/></svg></span>Agenda</a>
  <a href="cerca.html"${pagina === 'cerca' ? ' aria-current="page"' : ''}><span class="bi-icona"><svg aria-hidden="true"><use href="#i-cerca"/></svg></span>Cerca</a>
  <a href="suport.html" class="bi-suport"${pagina === 'suport' ? ' aria-current="page"' : ''}><span class="bi-icona"><svg aria-hidden="true"><use href="#i-cor"/></svg></span>Suport</a>
</nav>`;

  // Intro: el logo sobre el panot, la primera visita de la sessió
  const intro = root.classList.contains('carregant') ? `
<div class="intro" aria-hidden="true">
  <div class="intro-panot"></div>
  <div class="intro-logo"><span class="logo-isotip"></span><p><b>LaSagrerina<i>.com</i></b><span>Mitjà digital de La Sagrera</span></p></div>
</div>` : '';

  // Avís de demostració: a totes les pàgines, es pot tancar durant la sessió
  const avisDemo = sessionStorage.getItem('sagrerina-demo-vist') ? '' : `<div class="avis-demo" role="note"><p><span class="demo-llarg">Estàs veient una <b>demostració</b> de la nova web. Algunes dades són d'exemple i els formularis encara no envien res directament.</span><span class="demo-curt"><b>Demostració</b>: dades d'exemple, els formularis no envien res.</span></p><button type="button" aria-label="Amaga l'avís de demostració">×</button></div>`;
  document.body.insertAdjacentHTML('afterbegin', sprite + intro + avisDemo + capcalera);
  document.querySelector('.avis-demo button')?.addEventListener('click', e => { sessionStorage.setItem('sagrerina-demo-vist', '1'); e.target.closest('.avis-demo').remove(); });

  // Les tres potes de La Sagrerina (portada i Qui som): és molt més que notícies
  const TRES_POTES = [
    ['actualitat', 'pont', 'Periodisme de proximitat', 'Expliquem què passa al barri: els carrers, el comerç, els equipaments i la vida de cada dia. Informació propera, contrastada i signada, feta des d’aquí.',
      [['Actualitat', 'seccio.html'], ['Agenda', 'agenda.html'], ['Dades del barri', 'index.html#dades']]],
    ['sagrerencs', 'lupa-barri', 'Participació i vida associativa', 'Les entitats, els equipaments i els veïns hi tenen veu. Obrim les portes dels espais amb XDINS, pengem els avisos al tauler i fem La Sagrerina entre tots.',
      [['XDINS', 'seccio.html?s=xdins'], ['El tauler', 'index.html#tauler'], ['Entitats', 'index.html#entitats'], ['Fes-la teva', 'index.html#fes-la-teva']]],
    ['historia', 'pegaso', 'Memòria, cultura i identitat', 'Recuperem la història de la Sagrera: les fàbriques, la Pegaso, les festes i les persones que han fet barri. Perquè saber d’on venim també és fer comunitat.',
      [['Història', 'historia.html'], ['Sagrerencs', 'sagrerencs.html'], ['La ruta a peu', 'ruta.html']]],
  ];
  const tresPotes = () => TRES_POTES.map(([sec, dib, tit, txt, enll]) => `
    <article class="pota" style="--sec:var(--c-${sec})">
      <span class="pota-dib" aria-hidden="true"><svg><use href="#${dib}"/></svg></span>
      <h3>${tit}</h3><p>${txt}</p>
      <p class="pota-enll">${enll.map(([t, h]) => `<a href="${h}">${t}</a>`).join('')}</p>
    </article>`).join('');

  document.addEventListener('DOMContentLoaded', () => {
    document.body.insertAdjacentHTML('beforeend', peu + barraInferior);
    document.querySelectorAll('[data-tres-potes]').forEach(el => { el.innerHTML = tresPotes(); });

    // ================= MICROINTERACCIONS =================
    const poc = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Avís breu (toast) per confirmar accions: window.avisa('Copiat!')
    document.body.insertAdjacentHTML('beforeend', '<div class="avis" role="status" aria-live="polite"></div>');
    const avis = document.querySelector('.avis'); let tAvis;
    window.avisa = (txt) => { avis.innerHTML = `<span class="avis-ok" aria-hidden="true">✓</span>${txt}`; avis.classList.add('mostra'); clearTimeout(tAvis); tAvis = setTimeout(() => avis.classList.remove('mostra'), 2200); };

    // Botó per tornar a dalt, amb la Sagrerina
    document.body.insertAdjacentHTML('beforeend', '<button type="button" class="amunt" aria-label="Torna a dalt"><span class="logo-isotip" aria-hidden="true"></span><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 14l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>');
    const amunt = document.querySelector('.amunt');
    addEventListener('scroll', () => amunt.classList.toggle('visible', scrollY > innerHeight * 1.2), { passive: true });
    amunt.addEventListener('click', () => scrollTo({ top: 0, behavior: poc ? 'auto' : 'smooth' }));

    // Fotos: apareixen suaument quan acaben de carregar
    document.querySelectorAll('main img').forEach(img => {
      if (img.complete && img.naturalWidth) return;
      img.classList.add('carrega');
      const fet = () => img.classList.add('carregada');
      img.addEventListener('load', fet, { once: true }); img.addEventListener('error', fet, { once: true });
    });

    // Xifres que compten fins al seu valor quan es veuen
    const compta = el => {
      const txt = el.textContent.trim(), n = parseFloat(txt.replace(/\./g, '').replace(',', '.'));
      if (!isFinite(n) || poc) return;
      const t0 = performance.now(), dur = 1100, fmt = v => Math.round(v).toLocaleString('ca-ES');
      const pas = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(n * e); if (k < 1) requestAnimationFrame(pas); else el.textContent = txt; };
      requestAnimationFrame(pas);
    };

    // Elements que s'animen en entrar a la pantalla
    const obsViu = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; el.classList.add('dibuixat');
      if (el.matches('.xifra b, [data-compta]')) compta(el);
      obsViu.unobserve(el);
    }), { threshold: .35 });
    document.querySelectorAll('.capcal-seccio, .xifra b, [data-compta], .infografia, .tauler-v3, .escriuen-llista').forEach(el => obsViu.observe(el));

    // Xarxa de seguretat: res no es pot quedar invisible. Si un bloc ja és a la pantalla
    // (enllaç directe, scroll molt ràpid o un navegador que no avisa bé) es mostra igualment.
    const revisa = () => {
      document.querySelectorAll('.revela:not(.vist), .capcal-seccio:not(.dibuixat), .infografia:not(.dibuixat), .tauler-v3:not(.dibuixat), .escriuen-llista:not(.dibuixat)').forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight && r.bottom > 0) el.classList.add(el.classList.contains('revela') ? 'vist' : 'dibuixat');
      });
    };
    let tRevisa; addEventListener('scroll', () => { clearTimeout(tRevisa); tRevisa = setTimeout(revisa, 150); }, { passive: true });
    addEventListener('hashchange', () => setTimeout(revisa, 60)); addEventListener('resize', revisa); addEventListener('load', () => setTimeout(revisa, 300));
    setTimeout(revisa, 1200);

    // Toc a la barra inferior: petit rebot
    document.querySelectorAll('.barra-inferior a').forEach(a => a.addEventListener('pointerdown', () => { a.classList.remove('toc'); void a.offsetWidth; a.classList.add('toc'); }));

    // Aparicions suaus en fer scroll
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !location.hash) {
      const obs = new IntersectionObserver(es => es.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('vist'); obs.unobserve(e.target); }
      }), { rootMargin: '0px 0px -8% 0px' });
      document.querySelectorAll('main > section, main > .caixa > section, .fita, .prestatge, .persona, .resultat').forEach(el => {
        if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('revela'); obs.observe(el); }
      });
    }
    if (!document.querySelector('main > .suport:last-child')) document.querySelector('.peu').classList.add('sense-suport');

    // ---------- PWA: instal·lar ----------
    let peticio = null;
    const ua = navigator.userAgent;
    const iOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const android = /android/i.test(ua), samsung = /SamsungBrowser/i.test(ua), firefox = /firefox|fxios/i.test(ua);
    if (esApp) document.querySelectorAll('.instal-peu, .menu-instal').forEach(el => el.remove());

    const criOS = /CriOS|FxiOS|EdgiOS/i.test(ua);
    const passos = () => iOS && criOS ? ['Toca el botó <b>Compartir</b> <span class="ico-txt">⎋</span> a la barra d\'adreces, a dalt.', 'Tria <b>Afegeix a la pantalla d\'inici</b>.', 'Toca <b>Afegeix</b>. Ja la tens!']
      : iOS ? ['A Safari, toca el botó <b>Compartir</b> <span class="ico-txt">⎋</span> de la barra de baix.', 'Baixa i tria <b>Afegeix a la pantalla d\'inici</b>.', 'Toca <b>Afegeix</b>. Ja la tens!']
      : false ? ['Toca el botó <b>Compartir</b> <span class="ico-txt">⎋</span> a la barra del navegador.', 'Baixa i tria <b>Afegeix a la pantalla d\'inici</b>.', 'Toca <b>Afegeix</b>. Ja la tens!']
      : samsung ? ['Toca el menú <b>☰</b> a baix a la dreta.', 'Tria <b>Afegeix pàgina a</b> → <b>Pantalla d\'inici</b>.', 'Confirma amb <b>Afegeix</b>.']
      : firefox ? ['Toca el menú <b>⋮</b>.', 'Tria <b>Instal·la</b> (o <b>Afegeix a la pantalla d\'inici</b>).', 'Confirma-ho.']
      : android ? ['Toca el menú <b>⋮</b> a dalt a la dreta.', 'Tria <b>Instal·la l\'aplicació</b> (o <b>Afegeix a la pantalla d\'inici</b>).', 'Toca <b>Instal·la</b>. Ja la tens!']
      : ['A la barra d\'adreces, toca la icona <b>Instal·la</b> <span class="ico-txt">⊕</span> (Chrome o Edge).', 'O obre el menú <b>⋮</b> → <b>Instal·la LaSagrerina.com</b>.', 'Ja la tindràs com una app a l\'ordinador.'];

    const obreInstruccions = () => {
      document.querySelector('.instal-dialeg')?.remove();
      document.body.insertAdjacentHTML('beforeend', `<dialog class="instal-dialeg" aria-labelledby="instal-t">
        <button type="button" class="instal-tanca" aria-label="Tanca">×</button>
        <img src="img/icona-180.png" alt="" width="64" height="64">
        <h2 id="instal-t">Porta't La Sagrerina al mòbil</h2>
        <p>Tindràs el diari del barri a la pantalla d'inici, com una app: s'obre més ràpid i el pots llegir sense connexió.</p>
        <ol>${passos().map(p => `<li><span>${p}</span></li>`).join('')}</ol>
        <button type="button" class="boto" data-tanca-dialeg>Entesos</button></dialog>`);
      const d = document.querySelector('.instal-dialeg'); d.showModal();
      d.addEventListener('click', e => { if (e.target === d || e.target.closest('.instal-tanca, [data-tanca-dialeg]')) d.close(); });
      d.addEventListener('close', () => d.remove());
    };

    const mostraTargeta = () => {
      // No a les pàgines interactives (taparia els seus botons) ni si ja hi ha un diàleg obert
      if (esApp || localStorage.getItem('sagrerina-instal-tancat') || sessionStorage.getItem('sagrerina-instal-vista') || innerWidth >= 900 || document.querySelector('.instal-targeta, .plans-pagina, .concurs-pagina, .ruta-pagina, dialog[open]')) return;
      sessionStorage.setItem('sagrerina-instal-vista', '1');
      document.body.insertAdjacentHTML('beforeend', `<aside class="instal-targeta" aria-label="Instal·la l'app">
        <img src="img/icona-180.png" alt="" width="44" height="44">
        <p><b>La Sagrerina, a la teva pantalla</b><span>${iOS ? 'Afegeix-la a la pantalla d\'inici: s\'obre com una app.' : 'Instal·la-la com una app. Ocupa molt poc.'}</span></p>
        <button type="button" class="boto" data-instal>Instal·la</button>
        <button type="button" class="instal-tanca" aria-label="Tanca">×</button></aside>`);
    };
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); peticio = e; mostraTargeta(); });
    // Si el navegador no avisa (iOS, Samsung, Firefox o Chrome que encara no ho ha decidit), la targeta surt igualment a la segona pàgina
    // Targeta d'instal·lar: discreta. Només a la portada, quan ja s'ha baixat una mica, i se'n va sola als 12 s.
    if (!esApp && pagina === 'inici') {
      const prova = () => { if (scrollY > innerHeight * .8) { removeEventListener('scroll', prova); setTimeout(() => { mostraTargeta(); setTimeout(() => document.querySelector('.instal-targeta')?.classList.add('marxa'), 12000); }, 1500); } };
      addEventListener('scroll', prova, { passive: true });
    }
    sessionStorage.setItem('sagrerina-pagines', (+sessionStorage.getItem('sagrerina-pagines') || 0) + 1);

    document.addEventListener('click', async e => {
      if (e.target.closest('[data-instal]')) {
        if (peticio) {
          peticio.prompt(); const r = await peticio.userChoice; peticio = null;
          if (r.outcome === 'accepted') document.querySelectorAll('.instal-peu, .instal-targeta, .menu-instal').forEach(el => el.remove());
        } else obreInstruccions();
      }
      const t = e.target.closest('.instal-targeta .instal-tanca');
      if (t) { localStorage.setItem('sagrerina-instal-tancat', '1'); t.closest('.instal-targeta').remove(); }
    });
    addEventListener('appinstalled', () => { document.querySelectorAll('.instal-peu, .instal-targeta, .menu-instal').forEach(el => el.remove()); window.avisa && window.avisa('Instal·lada! La trobaràs a la pantalla d\'inici'); });

    // Festa Major: la cinta groga es converteix en programa de festes
    if (root.dataset.temporada === 'festamajor') {
      const et = document.querySelector('.cinta-etiqueta');
      if (et) et.textContent = 'Programa de festes';
    }

    // Menú mòbil: el focus entra al menú, no en surt mentre és obert i Escape el tanca
    const botoMenu = document.querySelector('.boto-menu');
    const nav = document.getElementById('menu');
    const focusables = () => [botoMenu, ...[...nav.querySelectorAll('a, button, input')].filter(el => el.offsetParent !== null)];
    const tancaMenu = (tornaFocus) => {
      botoMenu.setAttribute('aria-expanded', 'false');
      botoMenu.setAttribute('aria-label', 'Obre el menú');
      nav.classList.remove('obert');
      document.body.classList.remove('menu-obert');
      if (tornaFocus) botoMenu.focus();
    };
    botoMenu.addEventListener('click', () => {
      if (botoMenu.getAttribute('aria-expanded') === 'true') return tancaMenu(false);
      botoMenu.setAttribute('aria-expanded', 'true');
      botoMenu.setAttribute('aria-label', 'Tanca el menú');
      // El menú s'obre just sota la barra, ocupi on ocupi en aquell moment
      nav.style.setProperty('--menu-top', document.getElementById('barra').getBoundingClientRect().bottom + 'px');
      nav.classList.add('obert');
      document.body.classList.add('menu-obert');
      focusables()[1]?.focus();
    });
    document.addEventListener('keydown', e => {
      if (!nav.classList.contains('obert')) return;
      if (e.key === 'Escape') { e.preventDefault(); return tancaMenu(true); }
      if (e.key !== 'Tab') return;
      const llista = focusables(), i = llista.indexOf(document.activeElement);
      e.preventDefault();
      llista[(i + (e.shiftKey ? -1 : 1) + llista.length) % llista.length].focus();
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => tancaMenu(false)));

    // Desplegable: es tanca amb Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.activeElement.closest('.desplegable')) {
        document.activeElement.closest('.te-desplegable').querySelector(':scope > a').focus();
      }
    });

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
    new IntersectionObserver(([e]) => barra.classList.toggle('amb-marca', !e.isIntersecting))
      .observe(document.querySelector('.capcal-diari'));
  });
})();
