// Prototip La Sagrerina: interaccions de pàgina, sense dependències

const DIES_CURTS = ['dg', 'dl', 'dt', 'dc', 'dj', 'dv', 'ds'];
const MESOS_CURTS = ['gen', 'feb', 'març', 'abr', 'maig', 'juny', 'jul', 'ag', 'set', 'oct', 'nov', 'des'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const data = iso => new Date(iso + 'T12:00:00');

// Icona de cada categoria de l'agenda
const ICONA = { Concerts: 'concerts', 'Criança': 'crianca', Mercat: 'mercat', Teatre: 'teatre', Xerrades: 'xerrades',
  Exposicions: 'exposicions', Patrimoni: 'patrimoni', Solidaritat: 'solidaritat', Jocs: 'jocs', Tradicions: 'tradicions',
  Infantil: 'infantil', Salut: 'salut' };
const icona = c => `<svg aria-hidden="true"><use href="#c-${ICONA[c] || 'acte'}"/></svg>`;

// Està passant ara mateix? (data d'avui i hora entre l'inici i el final)
function araMateix(a, ara = new Date()) {
  const iso = `${ara.getFullYear()}-${String(ara.getMonth() + 1).padStart(2, '0')}-${String(ara.getDate()).padStart(2, '0')}`;
  if (a.d !== iso || !/^\d/.test(a.h) || !a.f) return false;
  const min = t => +t.slice(0, 2) * 60 + +t.slice(3, 5);
  const m = ara.getHours() * 60 + ara.getMinutes();
  return m >= min(a.h) && m <= min(a.f);
}
// ?ara=17:45 simula l'hora per veure l'avís al prototip
const ARA = (() => {
  const p = new URLSearchParams(location.search).get('ara');
  const d = new Date();
  if (p && /^\d\d:\d\d$/.test(p)) d.setHours(+p.slice(0, 2), +p.slice(3, 5));
  return d;
})();

function targetaActe(a) {
  const dt = data(a.d);
  return `<li data-dia="${dt.getDate()}"><a class="acte" href="acte.html?id=${encodeURIComponent(a.id)}">
    <span class="full-calendari"><span>${MESOS_CURTS[dt.getMonth()]}</span><b>${dt.getDate()}</b><span>${DIES_CURTS[dt.getDay()]}</span></span>
    <span class="acte-text"><span class="acte-cat">${icona(a.c)}${esc(a.c)}</span>${araMateix(a, ARA) ? '<span class="ara">Ara mateix</span>' : ''}<strong>${esc(a.t)}</strong>
    <span class="acte-lloc"><svg aria-hidden="true"><use href="#i-lloc"/></svg>${esc(a.h)} · ${esc(a.l)}</span></span>
  </a></li>`;
}

// ---------- Portada: agenda (avui · cap de setmana · més endavant · en curs) ----------
if (document.getElementById('ap-avui') && window.ACTES) {
  const DIES_LL = ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'];
  const MESOS_LL = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  const isoD = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const mes = (s, n) => { const d = data(s); d.setDate(d.getDate() + n); return isoD(d); };
  const url = a => `acte.html?id=${encodeURIComponent(a.id)}`;
  const simples = ACTES.filter(a => !a.df);
  const dw = (data(AVUI).getDay() + 6) % 7, divendres = mes(AVUI, 4 - dw), diumenge = mes(AVUI, 6 - dw);
  let primer = AVUI, delDia = simples.filter(a => a.d === AVUI);
  if (!delDia.length) { primer = simples.find(a => a.d > AVUI)?.d; delDia = simples.filter(a => a.d === primer); }
  const dd = data(primer);
  document.getElementById('ap-avui-titol').innerHTML = `${primer === AVUI ? 'Avui' : 'Proper dia'} · <span>${DIES_LL[dd.getDay()]} ${dd.getDate()} de ${MESOS_LL[dd.getMonth()]}</span>`;
  document.getElementById('ap-avui').innerHTML = delDia.map(a => `<a class="ap-fila" href="${url(a)}">
      <span class="ap-hora">${a.totDia ? 'Tot el dia' : a.h}${a.f ? `<small>fins a les ${a.f}</small>` : ''}</span>
      <span class="ap-icona">${icona(a.c)}</span>
      <span class="ap-text">${araMateix(a, ARA) ? '<span class="ara">Ara mateix</span>' : ''}<b>${esc(a.t)}</b><small>${esc(a.l)}${/^gratu/i.test(a.preu) ? ' · Gratuït' : ''}${a.insc ? ' · Cal inscripció' : ''}</small></span>
    </a>`).join('');
  const cap = simples.filter(a => a.d > primer && a.d >= divendres && a.d <= diumenge);
  const dies = [...new Set(cap.map(a => a.d))];
  document.getElementById('ap-cap').innerHTML = dies.map(d => `<div class="ap-dia"><p>${DIES_LL[data(d).getDay()]} ${data(d).getDate()}</p>${cap.filter(a => a.d === d).map(a =>
    `<a class="ap-mini" href="${url(a)}"><span>${a.h}</span>${icona(a.c)}<b>${esc(a.t)}</b></a>`).join('')}</div>`).join('') || '<p class="ap-buit">Res previst aquest cap de setmana.</p>';
  const despres = simples.filter(a => a.d > diumenge).filter((a, i, arr) => arr.findIndex(x => x.t === a.t) === i).slice(0, 4);
  document.getElementById('ap-despres').innerHTML = despres.map(a => `<a class="ap-mini" href="${url(a)}"><span>${data(a.d).getDate()} ${MESOS_CURTS[data(a.d).getMonth()]}</span>${icona(a.c)}<b>${esc(a.t)}</b></a>`).join('');
  const enCurs = ACTES.filter(a => a.df && a.d <= AVUI && AVUI <= a.df);
  document.getElementById('ap-encurs').innerHTML = enCurs.length ? `<span class="ap-etiqueta">En curs</span>` + enCurs.map(a =>
    `<a href="${url(a)}">${icona(a.c)}<b>${esc(a.t.split(':')[0])}</b><small>fins al ${data(a.df).getDate()} ${MESOS_CURTS[data(a.df).getMonth()]}</small></a>`).join('') : '';
}

// ---------- Teletip: es fa amb els actes d'avui (o els pròxims) i es duplica perquè el bucle sigui continu ----------
const pista = document.querySelector('.cinta-pista');
if (pista && window.ACTES) {
  const escC = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DIES_CINTA = ['Dg', 'Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds'];
  const ordre = (a, b) => (a.d + (a.totDia ? '99' : a.h)).localeCompare(b.d + (b.totDia ? '99' : b.h));
  const avui = ACTES.filter(a => !a.df && a.d === AVUI).sort(ordre);
  const propers = avui.length ? avui : ACTES.filter(a => !a.df && a.d > AVUI).sort(ordre).slice(0, 5);
  const et = document.querySelector('.cinta-etiqueta');
  if (et && !avui.length) et.textContent = 'Pròximament';
  pista.innerHTML = propers.map(a => {
    const quan = avui.length ? a.h : `${DIES_CINTA[new Date(a.d + 'T12:00:00').getDay()]} ${+a.d.slice(8, 10)}`;
    return `<a href="acte.html?id=${encodeURIComponent(a.id)}" data-acte="${escC(a.id)}"><b>${escC(quan)}</b> ${escC(a.t)}${a.l ? ' · ' + escC(a.l) : ''}</a>`;
  }).join('') || '<a href="agenda.html">Consulta l\'agenda del barri</a>';
}
if (pista) {
  const copia = pista.innerHTML;
  pista.insertAdjacentHTML('beforeend', copia);
  [...pista.children].slice(pista.children.length / 2).forEach(a => { a.setAttribute('aria-hidden', 'true'); a.tabIndex = -1; });
}

// ---------- Imports de suport ----------
const imports = document.querySelectorAll('.imports button');
imports.forEach(b => b.addEventListener('click', () => {
  imports.forEach(x => x.setAttribute('aria-checked', String(x === b)));
}));

// ---------- Copia l'IBAN / l'enllaç ----------
document.querySelectorAll('[data-copia]').forEach(b => b.addEventListener('click', async () => {
  const font = b.dataset.copia === 'url' ? location.href : document.getElementById(b.dataset.copia).textContent.replace(/\s/g, '');
  const original = b.innerHTML;
  try { await navigator.clipboard.writeText(font); b.textContent = 'Copiat!'; window.avisa && window.avisa(b.dataset.copia === 'url' ? 'Enllaç copiat' : 'IBAN copiat. Gràcies per fer-nos costat!'); }
  catch { b.textContent = 'No s\'ha pogut copiar'; }
  setTimeout(() => (b.innerHTML = original), 1800);
}));

// ---------- Notícia: barra de progrés de lectura ----------
const progres = document.querySelector('.progres');
const article = document.querySelector('.text-noticia');
if (progres && article) {
  const actualitza = () => {
    const r = article.getBoundingClientRect();
    const total = r.height - innerHeight * 0.6;
    const fet = Math.min(1, Math.max(0, -r.top / total));
    progres.style.transform = `scaleX(${fet})`;
  };
  addEventListener('scroll', actualitza, { passive: true });
  actualitza();
}

// ---------- Pàgina d'agenda ----------
const llista = document.getElementById('agenda-llista');
const calendari = document.getElementById('agenda-calendari');
if (llista && calendari && window.ACTES) {
  const NOMS_DIES = ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'];
  let categoria = 'Totes';
  let vista = location.hash === '#calendari' ? 'calendari' : 'llista';
  document.querySelectorAll('.vistes button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.vista === vista)));

  // Xips de categoria
  const cats = ['Totes', ...new Set(ACTES.map(a => a.c))].sort((a, b) => a === 'Totes' ? -1 : b === 'Totes' ? 1 : a.localeCompare(b, 'ca'));
  const xips = document.getElementById('agenda-xips');
  xips.innerHTML = cats.map(c => `<button type="button" aria-pressed="${c === 'Totes'}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  xips.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    categoria = b.dataset.cat;
    xips.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    pinta();
  });

  // Llista / calendari
  document.querySelectorAll('.vistes button').forEach(b => b.addEventListener('click', () => {
    vista = b.dataset.vista;
    document.querySelectorAll('.vistes button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    pinta();
  }));

  const buit = `<div class="buit"><div class="illus" aria-hidden="true"><svg><use href="#pont"/></svg></div>
    <h2>Res per aquí, de moment</h2><p>Aquesta setmana el barri descansa en aquesta categoria. Prova'n una altra o envia'ns una activitat.</p></div>`;

  function pinta() {
    const actes = ACTES.filter(a => categoria === 'Totes' || a.c === categoria);
    llista.hidden = vista !== 'llista';
    calendari.hidden = vista !== 'calendari';

    if (vista === 'llista') {
      const futurs = actes.filter(a => a.d >= AVUI);
      if (!futurs.length) { llista.innerHTML = buit; return; }
      const perDia = Object.groupBy ? Object.groupBy(futurs, a => a.d) : futurs.reduce((m, a) => ((m[a.d] ||= []).push(a), m), {});
      llista.innerHTML = Object.entries(perDia).map(([d, as]) => {
        const dt = data(d);
        return `<section class="dia-grup${d === AVUI ? ' avui' : ''}">
          <div class="dia-etiqueta"><b>${dt.getDate()}</b><span>${d === AVUI ? 'Avui · ' : ''}${NOMS_DIES[dt.getDay()]}</span></div>
          <div class="dia-actes">${as.map(a => `
            <a class="fila-acte" href="#">
              <time>${esc(a.h)}${a.f ? `<small>fins a les ${esc(a.f)}</small>` : ''}</time>
              <span class="fila-icona">${icona(a.c)}</span>
              <div>${araMateix(a, ARA) ? '<span class="ara">Ara mateix</span> ' : ''}<h3>${esc(a.t)}</h3><p class="acte-lloc"><svg aria-hidden="true"><use href="#i-lloc"/></svg>${esc(a.l)}</p></div>
              <span class="etiqueta">${esc(a.c)}</span>
            </a>`).join('')}
          </div></section>`;
      }).join('');
    } else {
      const inici = new Date(2026, 11, 1);
      const desfase = (inici.getDay() + 6) % 7; // setmana comença en dilluns
      const caps = ['dl', 'dt', 'dc', 'dj', 'dv', 'ds', 'dg'].map(n => `<div class="nom-dia">${n}</div>`).join('');
      let celes = '';
      for (let i = 0; i < 42; i++) {
        const dt = new Date(2026, 11, 1 - desfase + i);
        const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
        const evs = actes.filter(a => a.d === iso);
        const fora = dt.getMonth() !== 11;
        if (i >= 35 && fora) break;
        celes += `<div class="${fora ? 'fora' : ''}${iso === AVUI ? ' avui' : ''}"><span class="num">${dt.getDate()}</span>${evs.map(a => `<a class="ev" href="#" title="${esc(a.h)} · ${esc(a.t)}">${esc(a.h)} ${esc(a.t)}</a>`).join('')}</div>`;
      }
      calendari.innerHTML = `<div class="calendari">${caps}${celes}</div>`;
    }
  }
  pinta();
}


// ---------- Cinta: avís «Ara mateix» als actes que estan passant ----------
document.querySelectorAll('.cinta-pista a[data-acte]').forEach(a => {
  const acte = window.ACTES && ACTES.find(x => x.id === a.dataset.acte);
  if (acte && araMateix(acte, ARA)) a.insertAdjacentHTML('afterbegin', '<span class="ara">Ara mateix</span>');
});

// ---------- Infografia: vot a la Sagrera 2023 i 2026 ----------
const info = document.getElementById('infografia-vots');
if (info) {
  const DADES = [ // % sobre vots vàlids (font: La Sagrerina, a partir de 3Cat i resultats 2023)
    ['PSC', 37.8, 32.2], ['ERC', 12.3, 19.1], ['PP', 15.5, 18.4],
    ['Sumar / Comuns', 16.7, 12.9], ['Vox', 5.6, 7.4], ['Junts', 7.3, 5.6],
  ];
  const W = 560, fila = 44, top = 24, esq = 132, dre = 46, H = top + DADES.length * fila + 8;
  const x = v => esq + (v / 40) * (W - esq - dre);
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Percentatge de vot per candidatura a la Sagrera el 2023 i el 2026">`;
  [0, 10, 20, 30, 40].forEach(t => {
    svg += `<line class="eix" x1="${x(t)}" x2="${x(t)}" y1="${top - 8}" y2="${H - 6}"/><text class="eix-text" x="${x(t)}" y="${top - 12}" text-anchor="middle">${t}%</text>`;
  });
  DADES.forEach(([nom, a, b], i) => {
    const y = top + i * fila + fila / 2;
    const dif = (b - a).toFixed(1).replace('.', ',');
    svg += `<g class="fila-dada" style="--i:${i}" tabindex="0" data-tip="<b>${nom}</b><br>2023: ${String(a).replace('.', ',')}% · 2026: ${String(b).replace('.', ',')}%<br>${b > a ? '+' : ''}${dif} punts">
      <rect class="fons-fila" x="0" y="${y - fila / 2}" width="${W}" height="${fila}" rx="6" fill="transparent"/>
      <text class="nom-partit" x="0" y="${y + 4.5}">${nom}</text>
      <line class="tram" x1="${x(a)}" x2="${x(b)}" y1="${y}" y2="${y}"/>
      <circle class="p23" cx="${x(a)}" cy="${y}" r="6"/>
      <circle class="p26" cx="${x(b)}" cy="${y}" r="7.5"/>
      <text class="valor" x="${x(b) + (b > a ? 13 : -13)}" y="${y + 4.5}" text-anchor="${b > a ? 'start' : 'end'}">${String(b).replace('.', ',')}%</text>
    </g>`;
  });
  info.querySelector('.grafic').innerHTML = svg + '</svg>';
  info.querySelector('tbody').innerHTML = DADES.map(([n, a, b]) =>
    `<tr><td>${n}</td><td>${String(a).replace('.', ',')}%</td><td>${String(b).replace('.', ',')}%</td><td>${b > a ? '+' : ''}${(b - a).toFixed(1).replace('.', ',')}</td></tr>`).join('');

  const tip = info.querySelector('.tip');
  const mostra = (g) => {
    tip.innerHTML = g.dataset.tip;
    const r = g.querySelector('.p26').getBoundingClientRect(), base = info.getBoundingClientRect();
    tip.style.left = Math.min(r.left - base.left + 16, base.width - tip.offsetWidth - 8) + 'px';
    tip.style.top = (r.top - base.top - tip.offsetHeight - 6) + 'px';
    tip.style.opacity = 1;
  };
  info.querySelectorAll('.fila-dada').forEach(g => {
    g.addEventListener('mouseenter', () => mostra(g));
    g.addEventListener('focus', () => mostra(g));
    g.addEventListener('mouseleave', () => (tip.style.opacity = 0));
    g.addEventListener('blur', () => (tip.style.opacity = 0));
  });
}

// ---------- Hemeroteca de la revista ----------
const hemeroteca = document.getElementById('hemeroteca');
if (hemeroteca && window.REVISTES) {
  const perAny = {};
  REVISTES.forEach(r => (perAny[r.any] ||= []).push(r));
  hemeroteca.innerHTML = Object.keys(perAny).sort((a, b) => b - a).map(any => `
    <section class="prestatge"><h2>${any}</h2><div class="lleixa">
      ${perAny[any].map(r => { const visor = window.VISOR_NUMEROS && VISOR_NUMEROS[r.num], tag = r.pdf || visor ? 'a' : 'div';
        // Sense PDF ni visor no hi ha enllaç: es mostra «Pendent de digitalització»
        return `<${tag} class="coberta${r.pdf ? '' : ' pendent-pdf'}${visor ? ' amb-portada' : ''}"${tag === 'a' ? ` href="${r.pdf || 'revista.html#fulleja-' + r.num}"` : ' role="img"'}${visor ? ` data-fulleja="${r.num}"` : ''}${r.pdf ? ' target="_blank" rel="noopener"' : ''} aria-label="Tota la Sagrera número ${r.num}, ${r.mes} ${r.any}${r.pdf ? ' (PDF)' : ', pendent de digitalització'}">
        ${visor ? `<img class="c-portada" src="img/revista-${r.num}/p01.webp" alt="">` : ''}<span class="c-cap">Tota la Sagrera</span><span class="c-num">${r.num}</span><span class="c-mes">${r.mes}</span>
        <img src="img/tota-sagrera.png" alt=""><svg class="c-pdf" aria-hidden="true"><use href="#i-pdf"/></svg></${tag}>`; }).join('')}
    </div></section>`).join('');
}


// ---------- Botó d'imprimir ----------
document.querySelectorAll('[data-imprimeix]').forEach(b => b.addEventListener('click', () => print()));

// ---------- Portades tipogràfiques ----------
// Les fotos que porten el text incrustat (cartells, muntatges) es substitueixen per una portada
// amb l'estil de la casa: color de la secció, títol, panot i l'isotip de fons.
// A WordPress: una casella «La foto porta text» o, si no hi ha foto destacada, automàticament.
const AMB_TEXT = [/Trabucada/i, /viula-sagrera/i, /hispano-suisa/i, /la-sagrera-donat-tot/i, /IMG-20200208/i];
document.querySelectorAll('main img').forEach(img => {
  if (!AMB_TEXT.some(r => r.test(img.getAttribute('src') || ''))) return;
  const art = img.closest('article, .mosaic > a, .resultat');
  const titol = art?.querySelector('h3, .peu-retrat b')?.textContent.trim() || 'LaSagrerina.com';
  const sec = art?.querySelector('.etiqueta, .segell')?.textContent.trim() || 'LaSagrerina.com';
  const d = document.createElement('div');
  d.className = 'portada-tipo';
  d.setAttribute('role', 'img');
  d.setAttribute('aria-label', titol);
  d.innerHTML = `<span class="pt-sec">${esc(sec)}</span><span class="pt-titol">${esc(titol)}</span>`;
  img.replaceWith(d);
});


// ---------- Tauler: arrencar una tira abans d'obrir l'avís ----------
document.querySelectorAll('a.cartell').forEach(c => c.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const tires = [...c.querySelectorAll('.ct-tires span:not(.arrencada)')];
  if (!tires.length) return;
  e.preventDefault();
  const tocada = e.target.closest('.ct-tires span:not(.arrencada)');
  const tira = tocada || tires[tires.length - 1];
  const r = tira.getBoundingClientRect(), base = tira.parentElement.getBoundingClientRect();
  tira.parentElement.insertAdjacentHTML('beforeend', `<i class="ct-monyo" style="left:${r.left - base.left}px;width:${r.width}px"></i>`);
  tira.classList.add('arrencant'); c.classList.add('estrebada');
  if (navigator.vibrate) navigator.vibrate([12, 40, 22]);
  const href = c.getAttribute('href');
  setTimeout(() => { if (/^mailto:/.test(href)) { location.href = href; tira.classList.remove('arrencant'); tira.classList.add('arrencada'); } else location.href = href; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 50 : 950);
}));

// ---------- Fes-la teva: sense servidor encara, prepara un correu a la redacció ----------
const formFes = document.getElementById('form-fes');
if (formFes) {
  const avisAct = formFes.querySelector('.form-activitat');
  formFes.tipus.addEventListener('change', () => (avisAct.hidden = formFes.tipus.value !== 'activitat'));
  formFes.addEventListener('submit', e => {
    e.preventDefault();
    const r = [...formFes.querySelectorAll('[required]')].find(x => !x.checkValidity());
    if (r) { r.reportValidity(); return; }
    const tipus = formFes.tipus.selectedOptions[0].textContent;
    const mailto = `mailto:lasagrerina@gmail.com?subject=${encodeURIComponent('Fes-la teva: ' + tipus.toLowerCase())}&body=${encodeURIComponent(formFes.text.value + '\n\nContacte: ' + formFes.mail.value)}`;
    formFes.querySelector('.gracies').hidden = false;
    location.href = mailto;
  });
}

