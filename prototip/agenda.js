/* La Sagrerina · Agenda del barri (prototip v2)
   Vistes: llista, setmana, mes i mapa · Accessos ràpids (avui, demà, cap de setmana…)
   Filtres combinables a l'URL · Destacats · En curs · Fitxa d'acte · Afegeix al calendari (.ics / Google)
   A WordPress: plantilles pròpies sobre l'API de The Events Calendar (versió gratuïta). */
(() => {
  if (!window.ACTES) return;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const AVUI = window.AVUI;
  const MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  const MESOS_C = ['gen', 'febr', 'març', 'abr', 'maig', 'juny', 'jul', 'ag', 'set', 'oct', 'nov', 'des'];
  const DIES = ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'];
  const DIES_C = ['dg', 'dl', 'dt', 'dc', 'dj', 'dv', 'ds'];
  const ICONA = { Concerts: 'concerts', 'Criança': 'crianca', Mercat: 'mercat', Teatre: 'teatre', Xerrades: 'xerrades', Exposicions: 'exposicions',
    Patrimoni: 'patrimoni', Solidaritat: 'solidaritat', Jocs: 'jocs', Tradicions: 'tradicions', Infantil: 'infantil', Salut: 'salut' };
  const ico = (c, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#c-${ICONA[c] || 'acte'}"/></svg>`;

  // ---------- Dates (cadenes AAAA-MM-DD, sense zones horàries) ----------
  const dt = iso => new Date(iso + 'T12:00:00');
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const suma = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
  const dlNum = s => (dt(s).getDay() + 6) % 7; // dilluns = 0
  const dilluns = s => suma(s, -dlNum(s));
  const fiMes = m => iso(new Date(+m.slice(0, 4), +m.slice(5, 7), 0));
  const llarga = s => { const d = dt(s); return `${DIES[d.getDay()]} ${d.getDate()} de ${MESOS[d.getMonth()]}`.replace('de a', "d'a").replace('de o', "d'o"); };
  const curta = s => { const d = dt(s); return `${d.getDate()} ${MESOS_C[d.getMonth()]}`; };
  const deMes = (m) => { const n = MESOS[m]; return (/^[ao]/.test(n) ? "d'" : 'de ') + n; };
  const fins = s => { const d = dt(s); return `Fins al ${d.getDate()} ${deMes(d.getMonth())}`; };
  const min = t => (t && /^\d/.test(t)) ? +t.slice(0, 2) * 60 + +t.slice(3, 5) : null;
  const passa = (a, dia) => a.d <= dia && dia <= (a.df || a.d);
  const ara = (() => { const p = new URLSearchParams(location.search).get('ara'); const d = new Date(); if (p && /^\d\d:\d\d$/.test(p)) d.setHours(+p.slice(0, 2), +p.slice(3, 5)); return d; })();
  const araMateix = a => { if (a.totDia || iso(ara) !== a.d || !a.f) return false; const m = ara.getHours() * 60 + ara.getMinutes(); return m >= min(a.h) && m <= min(a.f); };
  const hora = a => a.totDia ? 'Tot el dia' : a.h + (a.f ? `–${a.f}` : '');
  const franja = a => { const m = min(a.h); return m == null ? null : m < 14 * 60 ? 'mati' : m < 20 * 60 ? 'tarda' : 'vespre'; };
  const lloc = a => window.LLOCS[a.lloc] || window.LLOCS.altres;
  const url = a => `acte.html?id=${encodeURIComponent(a.id)}`;
  const gratuit = a => /^gratu/i.test(a.preu);

  const insignies = a => [
    araMateix(a) ? '<span class="ara">Ara mateix</span>' : '',
    gratuit(a) ? '<span class="ins ins-gratis">Gratuït</span>' : a.preu && a.preu !== 'Consulta-ho' ? `<span class="ins">${esc(a.preu)}</span>` : '',
    a.public === 'Famílies' ? '<span class="ins">Famílies</span>' : '',
    a.insc ? '<span class="ins ins-insc">Cal inscripció</span>' : '',
    a.rec ? `<span class="ins ins-rec">${esc(a.rec)}</span>` : '',
  ].join('');

  // ---------- Calendari: .ics i Google ----------
  const icsData = (s, t) => s.replace(/-/g, '') + (t ? 'T' + t.replace(':', '') + '00' : '');
  const icsEsc = s => String(s || '').replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
  function ics(actes, nom = 'Agenda de La Sagrerina') {
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LaSagrerina.com//Agenda//CA', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${icsEsc(nom)}`, 'X-WR-TIMEZONE:Europe/Madrid',
      'BEGIN:VTIMEZONE', 'TZID:Europe/Madrid', 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
      'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD', 'END:VTIMEZONE'];
    actes.forEach(a => {
      const l = lloc(a);
      L.push('BEGIN:VEVENT', `UID:${a.id}@lasagrerina.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`);
      if (a.totDia) L.push(`DTSTART;VALUE=DATE:${icsData(a.d)}`, `DTEND;VALUE=DATE:${icsData(suma(a.df || a.d, 1))}`);
      else L.push(`DTSTART;TZID=Europe/Madrid:${icsData(a.d, a.h)}`, `DTEND;TZID=Europe/Madrid:${icsData(a.df || a.d, a.f || a.h)}`);
      L.push(`SUMMARY:${icsEsc(a.t)}`, `LOCATION:${icsEsc(l.nom + (l.adreca ? ', ' + l.adreca + ', Barcelona' : ''))}`,
        `DESCRIPTION:${icsEsc((a.desc || '').slice(0, 400) + '\n\nMés informació: https://lasagrerina.com/' + url(a))}`, 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n');
  }
  function baixa(actes, fitxer, nom) {
    const b = new Blob([ics(actes, nom)], { type: 'text/calendar;charset=utf-8' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(b), download: fitxer });
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  const google = a => {
    const l = lloc(a);
    const dates = a.totDia ? `${icsData(a.d)}/${icsData(suma(a.df || a.d, 1))}` : `${icsData(a.d, a.h)}/${icsData(a.df || a.d, a.f || a.h)}`;
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&ctz=Europe/Madrid&text=' + encodeURIComponent(a.t) + '&dates=' + dates +
      '&location=' + encodeURIComponent(l.nom + ', ' + l.adreca + ', Barcelona') + '&details=' + encodeURIComponent((a.desc || '').slice(0, 300));
  };
  const comArribar = a => {
    const l = lloc(a);
    return l.ll ? 'https://www.openstreetmap.org/directions?to=' + l.ll.join('%2C') : 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(`${l.adreca}, Barcelona`);
  };
  const whatsapp = a => 'https://wa.me/?text=' + encodeURIComponent(`${a.t} · ${llarga(a.d)}, ${hora(a)} · ${lloc(a).nom}\nhttps://lasagrerina.com/${url(a)}`);

  // ---------- Mapa real (OpenStreetMap + Leaflet) ----------
  // Els llocs tenen coordenades reals (ll) a agenda-dades.js; «altres» no en té i no es pinta.
  const nomCurt = n => n.replace(/^Biblioteca La Sagrera-.*$/, 'Biblioteca').replace(' – Ateneu Sagrerenc', '').replace('Centre Cívic ', 'CC ');
  const senseMapa = (el, l) => {
    el.classList.add('sense-xarxa');
    el.innerHTML = `<p><svg aria-hidden="true"><use href="#i-lloc"/></svg><span><b>No es pot carregar el mapa sense connexió.</b>${l ? `<br>${esc(l.nom)} · ${esc(l.adreca)}, Barcelona` : ''}</span></p>`;
  };
  // Crea el mapa a «el». Si no hi ha Leaflet o xarxa, deixa un avís amb l'adreça. Retorna el mapa o null.
  // «enquadra» col·loca la vista; es torna a cridar si la caixa canvia de mida mentre la persona no l'hagi mogut.
  function nouMapa(el, opcions, lAvis, enquadra) {
    if (!window.L || navigator.onLine === false) { senseMapa(el, lAvis); return null; }
    const m = L.map(el, { scrollWheelZoom: false, ...opcions });
    let tocat = false;
    el.addEventListener('pointerdown', () => { tocat = true; }, { once: true });
    el.addEventListener('keydown', () => { tocat = true; }, { once: true });
    enquadra(m);
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => { m.invalidateSize({ animate: false }); if (!tocat) enquadra(m); });
      ro.observe(el);
      m.on('unload', () => ro.disconnect());
    }
    let carregades = 0;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' })
      .on('tileload', () => carregades++)
      .on('tileerror', () => { if (!carregades && !navigator.onLine) { m.remove(); senseMapa(el, lAvis); } })
      .addTo(m);
    return m;
  }
  const iconaLloc = (txt, actiu) => L.divIcon({ className: 'ag-pin' + (actiu ? ' actiu' : ''), html: `<span>${txt}</span>`, iconSize: [36, 36], iconAnchor: [18, 18] });

  // =========================================================
  //   FITXA D'ACTE
  // =========================================================
  const fitxa = $('#acte');
  if (fitxa) {
    const id = new URLSearchParams(location.search).get('id');
    const a = id ? ACTES.find(x => x.id === id) : ACTES.find(x => x.d >= AVUI);
    if (!a) {
      // Identificador erroni: no ensenyem una altra activitat sense avisar
      document.title = 'Activitat no trobada · Agenda · LaSagrerina.com';
      fitxa.innerHTML = `<div class="no-trobat"><p class="avantitol">Agenda</p><h1>No hem trobat aquesta activitat</h1>
        <p>Pot ser que l'enllaç estigui mal copiat o que l'activitat s'hagi retirat de l'agenda.</p>
        <p class="xips"><a class="xip" href="agenda.html">Consulta l'agenda</a><a class="xip" href="cerca.html">Cerca al diari</a><a class="xip" href="index.html">Torna a la portada</a></p></div>`;
      return;
    }
    const l = lloc(a), d = dt(a.d);
    document.title = `${a.t} · Agenda · LaSagrerina.com`;
    const mateixDia = ACTES.filter(x => x !== a && !x.df && x.d === a.d);
    const mateixaOrg = ACTES.filter(x => x !== a && x.org === a.org && x.d >= AVUI).slice(0, 4);
    const mini = (llista, titol) => llista.length ? `<section class="fitxa-mes"><h2>${titol}</h2><ul class="mini-actes">${llista.map(x => `<li><a href="${url(x)}"><span class="mini-data">${curta(x.d)}</span>${ico(x.c)}<span><b>${esc(x.t)}</b><small>${hora(x)} · ${esc(lloc(x).nom)}</small></span></a></li>`).join('')}</ul></section>` : '';
    fitxa.innerHTML = `
      <p class="molla"><a href="index.html">Inici</a> / <a href="agenda.html">Agenda</a> / ${esc(a.c)}</p>
      ${(a.df || a.d) < AVUI ? (() => { const seg = ACTES.find(x => x !== a && x.t === a.t && x.d >= AVUI);
        return `<p class="avis-passat" role="status"><b>Aquesta sessió ja ha acabat.</b> ${seg ? `Pròxima sessió: <a href="${url(seg)}">${curta(seg.d)}</a>.` : '<a href="agenda.html">Consulta les pròximes dates</a>.'}</p>`; })() : ''}
      <div class="acte-fitxa">
        <div class="fitxa-cartell">${a.img ? `<div class="cartell-fons" style="background-image:url('${a.img}')"></div><img src="${a.img}" alt="Cartell: ${esc(a.t)}">` : `<div class="illus"><svg><use href="#torre-linia"/></svg></div>`}</div>
        <div class="fitxa-info">
          <div class="fitxa-cap">
            <span class="full-calendari gran"><span>${MESOS_C[d.getMonth()]}</span><b>${d.getDate()}</b><span>${DIES_C[d.getDay()]}</span></span>
            <div>
              <p class="avantitol">${ico(a.c, 'av-ico')} ${esc(a.c)}</p>
              <h1>${esc(a.t)}</h1>
              <p class="fitxa-ins">${insignies(a)}</p>
            </div>
          </div>
          <dl class="fitxa-dades">
            <div><dt>Quan</dt><dd>${a.df ? `Del ${curta(a.d)} al ${curta(a.df)}` : llarga(a.d).replace(/^./, c => c.toUpperCase())}<br><b>${hora(a)}</b>${a.rec ? `<br><small>${esc(a.rec)}</small>` : ''}</dd></div>
            <div><dt>On</dt><dd>${a.sala ? esc(a.sala.replace(' · ', '')) + ', ' : ''}<b>${esc(l.nom)}</b><br>${esc(l.adreca)}</dd></div>
            <div><dt>Preu</dt><dd><b>${esc(a.preu)}</b></dd></div>
            <div><dt>Per a qui</dt><dd>${a.public === 'Famílies' ? 'Famílies i infants' : 'Tothom'}</dd></div>
            <div><dt>Organitza</dt><dd>${esc(a.org)}</dd></div>
            <div><dt>Inscripció</dt><dd>${a.insc ? '<b>Cal inscripció</b> (places limitades)' : 'No cal'}</dd></div>
          </dl>
          <div class="fitxa-accions">
            <div class="menu-cal">
              <button class="boto" type="button" aria-expanded="false" aria-haspopup="true"><svg aria-hidden="true"><use href="#i-cal"/></svg> Afegeix al calendari</button>
              <div class="menu-cal-opcions" hidden>
                <a href="${google(a)}" target="_blank" rel="noopener">Google Calendar</a>
                <button type="button" data-ics>Apple, Outlook i altres (.ics)</button>
              </div>
            </div>
            <a class="boto boto-wa" href="${whatsapp(a)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-wa"/></svg> Comparteix</a>
            <a class="boto boto-contorn" href="${comArribar(a)}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-lloc"/></svg> Com arribar</a>
          </div>
          ${a.web ? `<p class="petit"><a href="${esc(a.web)}" target="_blank" rel="noopener">Web de l'organització →</a></p>` : ''}
        </div>
      </div>
      <div class="fitxa-cos">
        <div class="fitxa-desc"><h2>Què hi trobaràs</h2><p>${esc(a.desc)}</p>
          ${a.nota ? `<p class="nota-hora">L'hora d'aquest acte s'ha corregit: la web actual la mostrava amb 12 hores de diferència.</p>` : ''}</div>
        <aside class="fitxa-mapa"><h2>On és</h2>${l.ll ? `<div class="ag-mapa petit" role="region" aria-label="Mapa: ${esc(l.nom)}, ${esc(l.adreca)}"></div>` : ''}
          <p><b>${esc(l.nom)}</b>${l.adreca ? `<br>${esc(l.adreca)} · Barcelona` : ''}<br><small>Metro: La Sagrera (L1, L5, L9 Nord, L10 Nord)</small>${l.ll ? `<br><a href="${comArribar(a)}" target="_blank" rel="noopener">Com arribar-hi</a>` : ''}</p></aside>
      </div>
      ${mini(mateixDia, 'El mateix dia')}
      ${mini(mateixaOrg, `Altres actes de ${esc(a.org)}`)}`;

    // Dades estructurades per a Google (schema.org/Event)
    const ld = { '@context': 'https://schema.org', '@type': a.df ? 'ExhibitionEvent' : 'Event', name: a.t,
      startDate: a.totDia ? a.d : `${a.d}T${a.h}:00+01:00`, endDate: a.totDia ? (a.df || a.d) : `${a.df || a.d}T${a.f || a.h}:00+01:00`,
      eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: { '@type': 'Place', name: l.nom, address: { '@type': 'PostalAddress', streetAddress: l.adreca, addressLocality: 'Barcelona', postalCode: '08027', addressCountry: 'ES' } },
      image: a.img ? [a.img] : undefined, description: a.desc, organizer: { '@type': 'Organization', name: a.org },
      offers: gratuit(a) ? { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } : undefined };
    if (l.ll) ld.location.geo = { '@type': 'GeoCoordinates', latitude: l.ll[0], longitude: l.ll[1] };
    const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld); document.head.append(s);

    // Mapa petit: un sol punt, sense zoom amb la roda (i sense arrossegar amb un dit al mòbil)
    const caixaMapa = $('.fitxa-mapa .ag-mapa');
    if (caixaMapa) {
      const m = nouMapa(caixaMapa, { dragging: !(window.L && L.Browser.mobile), tap: false }, l, mp => mp.setView(l.ll, 16, { animate: false }));
      if (m) {
        L.marker(l.ll, { icon: iconaLloc('', false), title: `${l.nom} · ${l.adreca}`, alt: l.nom, keyboard: false, interactive: false }).addTo(m);
      }
    }

    const bc = $('.menu-cal button'), op = $('.menu-cal-opcions');
    bc.addEventListener('click', () => { const o = op.hidden; op.hidden = !o; bc.setAttribute('aria-expanded', String(o)); });
    $('[data-ics]').addEventListener('click', () => baixa([a], a.id + '.ics', a.t));
    document.addEventListener('click', e => { if (!e.target.closest('.menu-cal')) { op.hidden = true; bc.setAttribute('aria-expanded', 'false'); } });
    return;
  }

  // =========================================================
  //   PÀGINA D'AGENDA
  // =========================================================
  const arrel = $('#agenda-v2');
  if (!arrel) return;

  const P = new URLSearchParams(location.search);
  // Enllaç directe a una vista, dates o cerca (p. ex. ?v=mapa&r=setmana): el que s'ha demanat va primer;
  // els destacats i «En curs» passen a sota del resultat
  if (['v', 'r', 'q', 'c', 'd', 'l', 'g', 'fam'].some(k => P.has(k))) {
    const cont = document.getElementById('ag-contingut'), dest = document.getElementById('ag-destacats'), encurs = document.getElementById('ag-encurs');
    if (cont && dest && encurs) {
      cont.after(encurs); encurs.after(dest); dest.classList.add('ag-despres');
    }
  }
  const E = {
    rang: P.get('r') || 'mes', vista: P.get('v') || 'llista', q: P.get('q') || '',
    cats: new Set((P.get('c') || '').split(',').filter(Boolean)), fam: P.get('fam') === '1', gratis: P.get('g') === '1',
    lloc: P.get('l') || '', franges: new Set((P.get('fr') || '').split(',').filter(Boolean)), senseInsc: P.get('si') === '1',
    mes: P.get('m') || AVUI.slice(0, 7), setmana: P.get('s') || dilluns(AVUI), dia: P.get('d') || AVUI, llocSel: P.get('ls') || '',
  };
  const desaURL = () => {
    const q = new URLSearchParams();
    if (E.rang !== 'mes') q.set('r', E.rang); if (E.vista !== 'llista') q.set('v', E.vista); if (E.q) q.set('q', E.q);
    if (E.cats.size) q.set('c', [...E.cats].join(',')); if (E.fam) q.set('fam', '1'); if (E.gratis) q.set('g', '1'); if (E.lloc) q.set('l', E.lloc);
    if (E.franges.size) q.set('fr', [...E.franges].join(',')); if (E.senseInsc) q.set('si', '1');
    if (E.vista === 'mes' && E.mes !== AVUI.slice(0, 7)) q.set('m', E.mes); if (E.vista === 'setmana' && E.setmana !== dilluns(AVUI)) q.set('s', E.setmana);
    ['sense-carrega', 'ara'].forEach(k => P.has(k) && q.set(k, P.get(k)));
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
  };

  const RANGS = { avui: ['Avui', AVUI, AVUI], dema: ['Demà', suma(AVUI, 1), suma(AVUI, 1)],
    cap: ['Aquest cap de setmana', suma(dilluns(AVUI), 4), suma(dilluns(AVUI), 6)], setmana: ['Aquesta setmana', AVUI, suma(dilluns(AVUI), 6)],
    mes: ['Tot el mes', AVUI, fiMes(AVUI.slice(0, 7))] };

  const filtra = a => {
    if (E.cats.size && !E.cats.has(a.c)) return false;
    if (E.fam && a.public !== 'Famílies') return false;
    if (E.gratis && !gratuit(a)) return false;
    if (E.lloc && a.lloc !== E.lloc) return false;
    if (E.senseInsc && a.insc) return false;
    if (E.franges.size && !a.totDia && !E.franges.has(franja(a))) return false;
    if (E.q) { const t = (a.t + ' ' + a.desc + ' ' + a.org + ' ' + lloc(a).nom).toLowerCase(); if (!E.q.toLowerCase().split(/\s+/).every(w => t.includes(w))) return false; }
    return true;
  };
  const filtrats = () => ACTES.filter(filtra);

  // ---------- Controls fixos ----------
  const CATS = [...new Set(ACTES.map(a => a.c))].sort((a, b) => a.localeCompare(b, 'ca'));
  $('#ag-cats').innerHTML = CATS.map(c => `<button type="button" class="xip-cat" data-cat="${esc(c)}" aria-pressed="false">${ico(c)}${esc(c)}</button>`).join('');
  $('#ag-lloc').innerHTML = '<option value="">Tots els llocs</option>' + Object.entries(LLOCS).filter(([k]) => ACTES.some(a => a.lloc === k)).map(([k, l]) => `<option value="${k}">${esc(l.nom)}</option>`).join('');
  $('#ag-sub-cat').innerHTML = CATS.map(c => `<option>${esc(c)}</option>`).join('');

  const sincronitzaControls = () => {
    document.querySelectorAll('#ag-rangs button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.r === E.rang)));
    document.querySelectorAll('#ag-vistes button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === E.vista)));
    document.querySelectorAll('.xip-cat').forEach(b => b.setAttribute('aria-pressed', String(E.cats.has(b.dataset.cat))));
    document.querySelectorAll('[data-franja]').forEach(b => b.setAttribute('aria-pressed', String(E.franges.has(b.dataset.franja))));
    $('#ag-fam').checked = E.fam; $('#ag-gratis').checked = E.gratis; $('#ag-insc').checked = E.senseInsc; $('#ag-lloc').value = E.lloc; $('#ag-q').value = E.q;
    const n = E.cats.size + E.franges.size + (+E.fam) + (+E.gratis) + (+E.senseInsc) + (E.lloc ? 1 : 0);
    $('#ag-nfiltres').textContent = n ? n : ''; $('#ag-nfiltres').hidden = !n;
    $('#ag-rangs').hidden = E.vista === 'mes' || E.vista === 'setmana';
  };

  // ---------- Destacats i En curs (no depenen del rang) ----------
  const pintaDestacats = () => {
    const d = ACTES.filter(a => !a.df && a.d >= AVUI && a.img && filtra(a))
      .sort((a, b) => (b.dest - a.dest) || a.d.localeCompare(b.d)).filter((a, i, arr) => arr.findIndex(x => x.t === a.t) === i).slice(0, 8);
    $('#ag-destacats').hidden = !d.length;
    $('#ag-destacats .carrusel').innerHTML = d.map(a => `<a class="destacat" href="${url(a)}">
      <span class="destacat-img"><img loading="lazy" src="${a.img}" alt=""></span>
      <span class="destacat-data">${curta(a.d)} · ${hora(a)}</span><b>${esc(a.t)}</b><small>${esc(lloc(a).nom)}</small></a>`).join('');
  };
  const pintaEnCurs = () => {
    const c = ACTES.filter(a => a.df && a.d <= AVUI && AVUI <= a.df && filtra(a));
    $('#ag-encurs').hidden = !c.length;
    $('#ag-encurs .encurs-llista').innerHTML = c.map(a => `<a class="encurs" href="${url(a)}">${a.img ? `<img loading="lazy" src="${a.img}" alt="">` : ''}
      <span><span class="acte-cat">${ico(a.c)}${esc(a.c)}</span><b>${esc(a.t)}</b><small>${fins(a.df)} · ${esc(lloc(a).nom)}</small></span></a>`).join('');
  };

  // ---------- Vista llista ----------
  const ambFiltres = () => !!(E.cats.size || E.fam || E.gratis || E.lloc || E.senseInsc || E.franges.size || E.q);
  const BUIT = (txt = 'No hi ha activitats amb aquests filtres.') => {
    // Sense filtres: no té sentit dir «treu els filtres»; proposem el pròxim dia amb activitats
    const seg = !ambFiltres() && ACTES.filter(a => !a.df && a.d > AVUI).sort((a, b) => a.d.localeCompare(b.d))[0];
    if (!ambFiltres()) txt = E.rang === 'avui' ? 'Avui no queden activitats programades.' : 'No hi ha activitats programades en aquestes dates.';
    return `<div class="buit"><div class="illus" aria-hidden="true"><svg><use href="#pont"/></svg></div>
    <h2>Res per aquí, de moment</h2><p>${txt}</p><p>${ambFiltres() ? '<button class="boto boto-contorn" type="button" data-neteja>Treu els filtres</button>'
      : seg ? `<a class="boto boto-contorn" href="agenda.html?v=mes&amp;m=${seg.d.slice(0, 7)}&amp;d=${seg.d}">Mira el ${llarga(seg.d)}</a>` : ''}</p></div>`;
  };
  const barraHora = a => {
    if (a.totDia || !a.f) return '';
    const i = Math.max(0, (min(a.h) - 8 * 60) / (15 * 60)), f = Math.min(1, (min(a.f) - 8 * 60) / (15 * 60));
    return `<span class="barra-hora" aria-hidden="true"><i style="left:${(i * 100).toFixed(1)}%;width:${((f - i) * 100).toFixed(1)}%"></i></span>`;
  };
  const filaActe = a => `<a class="fila2" href="${url(a)}">
      <span class="fila2-hora"><b>${a.totDia ? 'Tot el dia' : a.h}</b>${a.f ? `<small>fins a les ${a.f}</small>` : ''}${barraHora(a)}</span>
      <span class="fila-icona">${ico(a.c)}</span>
      <span class="fila2-text"><span class="fila2-cat">${esc(a.c)}</span><b>${esc(a.t)}</b>
        <small><svg aria-hidden="true"><use href="#i-lloc"/></svg>${esc(a.l)}</small><span class="fila2-ins">${insignies(a)}</span></span>
      <svg class="fila2-fletxa" aria-hidden="true"><use href="#i-fletxa"/></svg></a>`;
  function vistaLlista() {
    const [nom, des, fins_] = RANGS[E.rang];
    const actes = filtrats().filter(a => !a.df && a.d >= des && a.d <= fins_);
    $('#ag-titol').textContent = nom;
    $('#ag-recompte').textContent = `${actes.length} ${actes.length === 1 ? 'activitat' : 'activitats'}`;
    if (!actes.length) return BUIT(E.rang === 'avui' ? 'Avui no hi ha res amb aquests filtres. Mira què hi ha demà o aquest cap de setmana.' : undefined);
    const dies = [...new Set(actes.map(a => a.d))];
    return dies.map(dia => {
      const d = dt(dia), et = dia === AVUI ? 'Avui' : dia === suma(AVUI, 1) ? 'Demà' : '';
      return `<section class="dia2${dia === AVUI ? ' avui' : ''}">
        <header class="dia2-cap"><b>${d.getDate()}</b><span>${et ? `<em>${et}</em> · ` : ''}${DIES[d.getDay()]} <br>${MESOS[d.getMonth()]}</span></header>
        <div class="dia2-actes">${actes.filter(a => a.d === dia).map(filaActe).join('')}</div></section>`;
    }).join('');
  }

  // ---------- Vista setmana ----------
  function vistaSetmana() {
    const ini = E.setmana, dies = Array.from({ length: 7 }, (_, i) => suma(ini, i)), fi = dies[6];
    const actes = filtrats();
    $('#ag-titol').textContent = `Setmana del ${dt(ini).getDate()} al ${dt(fi).getDate()} ${deMes(dt(fi).getMonth())}`;
    $('#ag-recompte').textContent = `${actes.filter(a => !a.df && a.d >= ini && a.d <= fi).length} activitats`;
    const llargs = actes.filter(a => a.df && a.d <= fi && a.df >= ini);
    const BANDES = [['mati', 'Matí'], ['tarda', 'Tarda'], ['vespre', 'Vespre']];
    return `<div class="nav-periode"><button type="button" data-setmana="-7">← Anterior</button><button type="button" data-setmana="0">Aquesta setmana</button><button type="button" data-setmana="7">Següent →</button></div>
    <div class="setmana" style="--n:7">
      <div class="set-cap buit-cap"></div>
      ${dies.map(d => `<div class="set-cap${d === AVUI ? ' avui' : ''}${dlNum(d) > 4 ? ' finde' : ''}"><span>${DIES_C[dt(d).getDay()]}</span><b>${dt(d).getDate()}</b></div>`).join('')}
      ${llargs.length ? `<div class="set-banda-nom">En curs</div><div class="set-llargs" style="grid-column: 2 / span 7">${llargs.map(a => {
        const c = Math.max(0, dies.indexOf(a.d < ini ? ini : a.d)), f = dies.indexOf(a.df > fi ? fi : a.df);
        return `<a class="set-llarg" href="${url(a)}" style="grid-column:${c + 1} / ${f + 2}">${ico(a.c)}${esc(a.t)}</a>`; }).join('')}</div>` : ''}
      ${BANDES.map(([k, nom]) => `<div class="set-banda-nom">${nom}</div>${dies.map(d => `<div class="set-cel${d === AVUI ? ' avui' : ''}${dlNum(d) > 4 ? ' finde' : ''}">${
        actes.filter(a => !a.df && a.d === d && (franja(a) === k || (a.totDia && k === 'mati'))).map(a => `<a class="set-acte" href="${url(a)}">${ico(a.c)}<span><b>${a.totDia ? 'Tot el dia' : a.h}</b>${esc(a.t)}</span></a>`).join('')}</div>`).join('')}`).join('')}
    </div>`;
  }

  // ---------- Vista mes ----------
  function vistaMes() {
    const m = E.mes, ini = m + '-01', fi = fiMes(m), primer = dilluns(ini);
    const actes = filtrats();
    $('#ag-titol').textContent = MESOS[+m.slice(5) - 1] + ' ' + m.slice(0, 4);
    $('#ag-recompte').textContent = `${actes.filter(a => !a.df && a.d >= ini && a.d <= fi).length} activitats`;
    const cel = [];
    for (let i = 0; i < 42; i++) {
      const d = suma(primer, i); if (i >= 35 && d > fi) break;
      const delDia = actes.filter(a => !a.df && a.d === d), llargs = actes.filter(a => a.df && passa(a, d));
      const cats = [...new Set(delDia.map(a => a.c))];
      cel.push(`<button type="button" class="mes-cel${d < ini || d > fi ? ' fora' : ''}${d === AVUI ? ' avui' : ''}${dlNum(d) > 4 ? ' finde' : ''}${d === E.dia ? ' sel' : ''}${delDia.length ? ' amb' : ''}" data-dia="${d}" aria-label="${llarga(d)}: ${delDia.length} activitats">
        <span class="mes-num">${dt(d).getDate()}</span>
        <span class="mes-llargs">${llargs.map(a => `<i title="${esc(a.t)}"${a.d === d || dlNum(d) === 0 ? ` class="inici"><em>${esc(a.t)}</em>` : '>'}</i>`).join('')}</span>
        ${delDia.length ? `<span class="mes-icones">${cats.slice(0, 3).map(c => ico(c)).join('')}</span><span class="mes-n">${delDia.length}</span>` : ''}
      </button>`);
    }
    const sel = actes.filter(a => passa(a, E.dia)).sort((a, b) => (!!a.df - !!b.df) || (a.h || '').localeCompare(b.h || ''));
    return `<div class="nav-periode"><button type="button" data-mes="-1">← Anterior</button><button type="button" data-mes="0">Avui</button><button type="button" data-mes="1">Següent →</button></div>
    <div class="mes-layout">
      <div class="mes-graella">${['dl', 'dt', 'dc', 'dj', 'dv', 'ds', 'dg'].map(n => `<span class="mes-nom">${n}</span>`).join('')}${cel.join('')}</div>
      <aside class="mes-panell" aria-live="polite">
        <h3>${llarga(E.dia).replace(/^./, c => c.toUpperCase())}${E.dia === AVUI ? ' <span class="nou">Avui</span>' : ''}</h3>
        ${sel.length ? sel.map(a => a.df ? `<a class="panell-llarg" href="${url(a)}">${ico(a.c)}<span><b>${esc(a.t)}</b><small>${fins(a.df)}</small></span></a>` : filaActe(a)).join('') : '<p class="petit">No hi ha activitats aquest dia.</p>'}
      </aside>
    </div>`;
  }

  // ---------- Vista mapa ----------
  function vistaMapa() {
    const [nom, des, fins_] = RANGS[E.rang];
    const actes = filtrats().filter(a => a.df ? (a.d <= fins_ && a.df >= des) : (a.d >= des && a.d <= fins_));
    $('#ag-titol').textContent = `${nom}, al mapa`;
    $('#ag-recompte').textContent = `${actes.length} activitats`;
    const pins = Object.entries(LLOCS).filter(([, l]) => l.ll).map(([id, l]) => ({ id, ...l, n: actes.filter(a => a.lloc === id).length })).filter(p => p.n);
    const sel = E.llocSel && pins.find(p => p.id === E.llocSel) ? E.llocSel : ([...pins].sort((a, b) => b.n - a.n)[0] || {}).id;
    MAPA.pins = pins; MAPA.actes = actes; MAPA.sel = sel;
    return `<div class="mapa-layout">
      <figure class="mapa"><div class="ag-mapa" role="region" aria-label="Mapa de la Sagrera amb els llocs on hi ha activitats"></div><figcaption>Toca un lloc per veure què hi passa · © OpenStreetMap</figcaption></figure>
      <aside class="mes-panell" aria-live="polite">${panellLloc(sel, actes)}</aside>
    </div>`;
  }
  function panellLloc(sel, actes) {
    const l = LLOCS[sel];
    if (!l) return BUIT();
    return `<h3>${esc(l.nom)}</h3><p class="petit">${esc(l.adreca)} · <a href="https://www.openstreetmap.org/directions?to=${l.ll.join('%2C')}" target="_blank" rel="noopener">Com arribar</a></p>
      ${actes.filter(a => a.lloc === sel).map(a => a.df ? `<a class="panell-llarg" href="${url(a)}">${ico(a.c)}<span><b>${esc(a.t)}</b><small>${fins(a.df)}</small></span></a>` : filaActe(a)).join('')}`;
  }

  // Una sola instància de Leaflet: es desmunta abans de cada repintat i es torna a muntar si la vista és el mapa.
  // Si els llocs no han canviat, es conserva l'enquadrament que havia triat la persona.
  const MAPA = { m: null, marques: {}, pins: [], actes: [], sel: '', clau: '', vista: null };
  function desmuntaMapa() {
    if (!MAPA.m) return;
    MAPA.vista = { centre: MAPA.m.getCenter(), zoom: MAPA.m.getZoom() };
    MAPA.m.remove(); MAPA.m = null; MAPA.marques = {};
  }
  function triaLloc(id) {
    E.llocSel = MAPA.sel = id;
    Object.entries(MAPA.marques).forEach(([k, mk]) => mk.getElement()?.classList.toggle('actiu', k === id));
    const p = $('#ag-contingut .mes-panell'); if (p) p.innerHTML = panellLloc(id, MAPA.actes);
    desaURL();
  }
  function muntaMapa() {
    const el = $('#ag-contingut .ag-mapa');
    if (!el) return;
    const clau = MAPA.pins.map(p => p.id).join(',');
    const conserva = MAPA.vista && clau === MAPA.clau ? MAPA.vista : null;
    MAPA.clau = clau;
    const m = nouMapa(el, { zoomControl: true, zoomSnap: 0.5 }, LLOCS[MAPA.sel], mp => {
      if (conserva) mp.setView(conserva.centre, conserva.zoom, { animate: false });
      else if (MAPA.pins.length) mp.fitBounds(L.latLngBounds(MAPA.pins.map(p => p.ll)), { padding: [36, 36], maxZoom: 17, animate: false });
      else mp.setView([41.4225, 2.1895], 15, { animate: false });
    });
    if (!m) return;
    MAPA.m = m;
    MAPA.pins.forEach(p => {
      const etiqueta = `${p.nom}: ${p.n} ${p.n === 1 ? 'activitat' : 'activitats'}`;
      const mk = L.marker(p.ll, { icon: iconaLloc(p.n, p.id === MAPA.sel), title: etiqueta, riseOnHover: true }).addTo(m)
        .bindTooltip(esc(nomCurt(p.nom)), { direction: 'top', offset: [0, -16], className: 'ag-etiqueta' })
        .on('click', () => triaLloc(p.id));
      const ic = mk.getElement();
      if (ic) { ic.setAttribute('role', 'button'); ic.setAttribute('aria-label', etiqueta); }
      MAPA.marques[p.id] = mk;
    });
  }

  // ---------- Pintat general ----------
  function pinta() {
    sincronitzaControls();
    pintaDestacats(); pintaEnCurs();
    const vistes = { llista: vistaLlista, setmana: vistaSetmana, mes: vistaMes, mapa: vistaMapa };
    desmuntaMapa();
    $('#ag-contingut').innerHTML = vistes[E.vista]();
    if (E.vista === 'mapa') muntaMapa();
    const passats = filtrats().filter(a => (a.df || a.d) < AVUI).reverse();
    $('#ag-passats-n').textContent = passats.length;
    $('#ag-passats-llista').innerHTML = passats.map(a => `<li><a href="${url(a)}"><span class="mini-data">${curta(a.d)}</span>${ico(a.c)}<span><b>${esc(a.t)}</b><small>${esc(lloc(a).nom)}</small></span></a></li>`).join('');
    desaURL();
  }

  // ---------- Esdeveniments ----------
  arrel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.r) { E.rang = b.dataset.r; if (E.vista === 'mes' || E.vista === 'setmana') E.vista = 'llista'; }
    else if (b.dataset.v) { E.vista = b.dataset.v; }
    else if (b.dataset.cat) { E.cats.has(b.dataset.cat) ? E.cats.delete(b.dataset.cat) : E.cats.add(b.dataset.cat); }
    else if (b.dataset.franja) { E.franges.has(b.dataset.franja) ? E.franges.delete(b.dataset.franja) : E.franges.add(b.dataset.franja); }
    else if ('neteja' in b.dataset) { E.cats.clear(); E.franges.clear(); E.fam = E.gratis = E.senseInsc = false; E.lloc = ''; E.q = ''; }
    else if (b.dataset.mes) { const n = +b.dataset.mes; if (!n) { E.mes = AVUI.slice(0, 7); E.dia = AVUI; } else { const d = dt(E.mes + '-15'); d.setMonth(d.getMonth() + n); E.mes = iso(d).slice(0, 7); E.dia = E.mes === AVUI.slice(0, 7) ? AVUI : E.mes + '-01'; } }
    else if (b.dataset.setmana) { const n = +b.dataset.setmana; E.setmana = n ? suma(E.setmana, n) : dilluns(AVUI); }
    else if (b.dataset.dia) { E.dia = b.dataset.dia; if (b.classList.contains('fora')) E.mes = b.dataset.dia.slice(0, 7); }
    else if (b.id === 'ag-obre-filtres') { const p = $('#ag-filtres'); const o = p.classList.toggle('obert'); b.setAttribute('aria-expanded', String(o)); return; }
    else if (b.dataset.carrusel) { $('#ag-destacats .carrusel').scrollBy({ left: +b.dataset.carrusel * 300, behavior: 'smooth' }); return; }
    else if ('baixaTot' in b.dataset) { baixa(ACTES.filter(a => (a.df || a.d) >= AVUI), 'agenda-la-sagrerina.ics', 'Agenda de La Sagrerina'); return; }
    else if ('baixaFiltre' in b.dataset) { baixa(filtrats().filter(a => (a.df || a.d) >= AVUI), 'agenda-la-sagrerina-seleccio.ics', 'La Sagrerina · la meva selecció'); return; }
    else if ('baixaCat' in b.dataset) { const c = $('#ag-sub-cat').value; baixa(ACTES.filter(a => a.c === c && (a.df || a.d) >= AVUI), `agenda-${c.toLowerCase()}.ics`, `La Sagrerina · ${c}`); return; }
    else return;
    pinta();
  });
  $('#ag-fam').addEventListener('change', e => { E.fam = e.target.checked; pinta(); });
  $('#ag-gratis').addEventListener('change', e => { E.gratis = e.target.checked; pinta(); });
  $('#ag-insc').addEventListener('change', e => { E.senseInsc = e.target.checked; pinta(); });
  $('#ag-lloc').addEventListener('change', e => { E.lloc = e.target.value; pinta(); });
  let t; $('#ag-q').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { E.q = e.target.value.trim(); pinta(); }, 220); });
  $('#ag-cerca').addEventListener('submit', e => e.preventDefault());

  pinta();
})();
