/* La Sagrerina · «Què faig?» — plans de l'agenda per lliscar
   Dreta: m'interessa · Esquerra: passo · Amunt: comparteix · També amb botons i amb les fletxes del teclat.
   Aprèn: si passes dos plans d'una mena, els altres d'aquella mena van al final.
   Els plans desats es guarden al mòbil (localStorage), sense registre. */
(() => {
  const arrel = document.getElementById('plans');
  if (!arrel || !window.ACTES) return;
  const $ = (s, el = arrel) => el.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const AVUI = window.AVUI;
  const DIES = ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'];
  const MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  const ICONA = { Concerts: 'concerts', 'Criança': 'crianca', Mercat: 'mercat', Teatre: 'teatre', Xerrades: 'xerrades', Exposicions: 'exposicions',
    Patrimoni: 'patrimoni', Solidaritat: 'solidaritat', Jocs: 'jocs', Tradicions: 'tradicions', Infantil: 'infantil', Salut: 'salut' };
  const ico = c => `<svg aria-hidden="true"><use href="#c-${ICONA[c] || 'acte'}"/></svg>`;
  const dt = s => new Date(s + 'T12:00:00');
  const suma = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const dl = s => (dt(s).getDay() + 6) % 7;
  const dia = s => { const d = dt(s); return `${DIES[d.getDay()]} ${d.getDate()} ${/^[ao]/.test(MESOS[d.getMonth()]) ? "d'" : 'de '}${MESOS[d.getMonth()]}`; };
  const min = t => /^\d/.test(t || '') ? +t.slice(0, 2) * 60 + +t.slice(3, 5) : null;
  const lloc = a => (window.LLOCS[a.lloc] || {}).nom || a.l;
  const DESAT = 'sagrerina-plans';
  const desats = () => JSON.parse(localStorage.getItem(DESAT) || '[]');
  const desa = ids => { localStorage.setItem(DESAT, JSON.stringify([...new Set(ids)])); pintaComptador(); };

  const PERIODES = {
    avui: ['Avui', AVUI, AVUI],
    cap: ['Aquest cap de setmana', suma(AVUI, 4 - dl(AVUI)) < AVUI ? AVUI : suma(AVUI, 4 - dl(AVUI)), suma(AVUI, 6 - dl(AVUI))],
    setmana: ['Aquesta setmana', AVUI, suma(AVUI, 6 - dl(AVUI))],
    tot: ['Tot el que ve', AVUI, '9999-12-31'],
  };
  const delPeriode = k => { const [, des, fins] = PERIODES[k]; return ACTES.filter(a => !a.df && a.d >= des && a.d <= fins); };

  let cua = [], historial = [], passats = {}, periode = null;

  // ---------- Pantalla d'inici ----------
  function inici() {
    arrel.dataset.estat = 'inici';
    $('.plans-escena').innerHTML = `
      <div class="plans-inici">
        <p class="avantitol">Què faig?</p>
        <h2>Et proposem plans del barri.<br><span>Tu tries.</span></h2>
        <ul class="plans-com" aria-label="Com funciona">
          <li><b class="pc-no">←</b> Passo</li><li><b class="pc-sh">↑</b> Comparteix</li><li><b class="pc-si">→</b> M'interessa</li>
        </ul>
        <div class="plans-periodes">${Object.entries(PERIODES).map(([k, [nom]]) => { const n = delPeriode(k).length;
          return `<button type="button" class="boto${k === 'cap' ? '' : ' boto-contorn'}" data-periode="${k}"${n ? '' : ' disabled'}>${nom} <span>${n} plans</span></button>`; }).join('')}</div>
      </div>`;
  }

  // ---------- Pila de cartes ----------
  function comenca(k) {
    periode = k; passats = {}; historial = [];
    cua = delPeriode(k).sort((a, b) => (a.d + (a.h || '')).localeCompare(b.d + (b.h || '')));
    arrel.dataset.estat = 'pila';
    $('.plans-escena').innerHTML = `
      <div class="plans-barra"><button type="button" class="enllac-boto" data-torna>← Canvia el moment</button><span class="plans-progres" aria-live="polite"></span></div>
      <div class="plans-pila" aria-live="polite"></div>
      <div class="plans-botons">
        <button type="button" class="pb pb-desfes" data-desfes data-et="Desfés" aria-label="Desfés l'últim">↶</button>
        <button type="button" class="pb pb-no" data-accio="no" data-et="Passo" aria-label="Passo">✕</button>
        <button type="button" class="pb pb-sh" data-accio="comparteix" data-et="Comparteix" aria-label="Comparteix">↑</button>
        <button type="button" class="pb pb-si" data-accio="si" data-et="Desa" aria-label="M'interessa: desa-ho als meus plans"><svg aria-hidden="true"><use href="#i-cor"/></svg></button>
      </div>`;
    pintaPila();
  }

  const carta = (a, i) => `
    <article class="pcarta" style="--i:${i}" data-i="${i}" data-id="${esc(a.id)}" ${i ? 'aria-hidden="true"' : 'tabindex="0" aria-label="' + esc(a.t) + '"'}>
      <div class="pc-img">${a.img ? `<img src="${a.img}" alt="" draggable="false">` : `<div class="pc-sense"><svg><use href="#torre-linia"/></svg></div>`}
        <span class="pc-segell pc-segell-si">M'interessa</span><span class="pc-segell pc-segell-no">Passo</span><span class="pc-segell pc-segell-sh">Comparteix</span>
      </div>
      <div class="pc-cos">
        <p class="pc-cat">${ico(a.c)}${esc(a.c)}</p>
        <h3>${esc(a.t)}</h3>
        <p class="pc-quan"><b>${dia(a.d).replace(/^./, c => c.toUpperCase())}</b> · ${a.totDia ? 'Tot el dia' : a.h + (a.f ? '–' + a.f : '')}</p>
        <p class="pc-on">${esc(lloc(a))}</p>
        <p class="pc-ins">${/^gratu/i.test(a.preu) ? '<span class="ins ins-gratis">Gratuït</span>' : a.preu && a.preu !== 'Consulta-ho' ? `<span class="ins">${esc(a.preu)}</span>` : ''}${a.public === 'Famílies' ? '<span class="ins">Famílies</span>' : ''}${a.insc ? '<span class="ins ins-insc">Cal inscripció</span>' : ''}</p>
      </div>
    </article>`;

  function pintaPila() {
    const pila = $('.plans-pila');
    const total = historial.length + cua.length;
    $('.plans-progres').textContent = cua.length ? `${historial.length + 1} de ${total}` : '';
    if (!cua.length) return final();
    pila.innerHTML = cua.slice(0, 3).map(carta).reverse().join('');
    activa();
  }
  // La carta de dalt es pot arrossegar; les de sota són només paper (no s'avança el pla següent)
  function activa() {
    const top = $('.pcarta[data-i="0"]');
    if (!top || top.dataset.activa) return;
    top.dataset.activa = '1'; top.removeAttribute('aria-hidden'); top.tabIndex = 0; top.setAttribute('aria-label', top.querySelector('h3').textContent);
    arrossega(top); top.focus({ preventScroll: true });
  }
  // Puja les cartes un lloc (amb transició) i afegeix-ne una de nova al fons
  function promou() {
    const pila = $('.plans-pila');
    pila.querySelectorAll('.pcarta').forEach(c => { const i = +c.dataset.i - 1; c.dataset.i = i; c.style.setProperty('--i', i); });
    if (cua[2]) pila.insertAdjacentHTML('afterbegin', carta(cua[2], 2));
    $('.plans-progres').textContent = `${historial.length + 1} de ${historial.length + cua.length}`;
    activa();
  }

  function decideix(accio, el) {
    const a = cua[0]; if (!a) return;
    const carta = el || $('.pcarta[data-i="0"]');
    if (!carta || carta.dataset.surt) return;
    carta.dataset.surt = '1';
    // Surt volant des d'on és ara, en la direcció del gest
    const m = (carta.style.transform.match(/translate\(([-\d.]+)px,\s*([-\d.]+)px\)/) || [0, 0, 0]).slice(1).map(Number);
    const fi = accio === 'comparteix' ? `translate(${m[0]}px, ${-innerHeight}px) rotate(${m[0] / 18}deg)`
      : `translate(${(accio === 'si' ? 1 : -1) * innerWidth * 1.1}px, ${m[1] + 40}px) rotate(${accio === 'si' ? 28 : -28}deg)`;
    carta.style.transition = 'transform .38s cubic-bezier(.3,.6,.4,1), opacity .38s ease';
    carta.dataset.cap = accio === 'si' ? 'si' : accio === 'no' ? 'no' : 'sh';
    requestAnimationFrame(() => { carta.style.transform = fi; carta.style.opacity = '0'; });
    historial.push({ a, accio });
    if (accio === 'si' || accio === 'comparteix') desa([...desats(), a.id]);
    if (accio === 'comparteix') {
      const txt = `Vens? ${a.t} · ${dia(a.d)}, ${a.totDia ? 'tot el dia' : a.h} · ${lloc(a)}\nhttps://lasagrerina.com/agenda`;
      window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
    }
    let reordena = false;
    if (accio === 'no') {
      passats[a.c] = (passats[a.c] || 0) + 1;
      if (passats[a.c] === 2) { // n'aprèn: aquesta mena, al final
        const mateixa = cua.slice(1).filter(x => x.c === a.c);
        if (mateixa.length) { cua = [cua[0], ...cua.slice(1).filter(x => x.c !== a.c), ...mateixa]; reordena = true; window.avisa && window.avisa(`D'acord, menys plans de ${a.c.toLowerCase()}`); }
      }
    }
    if (navigator.vibrate) navigator.vibrate(accio === 'si' ? 14 : 8);
    setTimeout(() => {
      carta.remove(); cua.shift();
      if (!cua.length) return final();
      reordena ? pintaPila() : promou();
    }, 380);
  }

  function desfes() {
    const ultim = historial.pop(); if (!ultim) return;
    if (ultim.accio !== 'no') desa(desats().filter(id => id !== ultim.a.id));
    else passats[ultim.a.c]--;
    cua = [ultim.a, ...cua.filter(x => x.id !== ultim.a.id)];
    pintaPila();
  }

  // ---------- Arrossegar amb el dit o el ratolí ----------
  function arrossega(el) {
    let x0, y0, dx = 0, dy = 0, actiu = null;
    const torna = () => { el.style.transition = 'transform .3s cubic-bezier(.3,1.4,.5,1)'; el.style.transform = ''; el.dataset.cap = ''; };
    el.addEventListener('pointerdown', e => {
      if (actiu !== null || el.dataset.surt) return;
      actiu = e.pointerId; x0 = e.clientX; y0 = e.clientY; dx = dy = 0;
      el.setPointerCapture(e.pointerId); el.style.transition = 'none'; el.classList.add('arrossegant');
    });
    el.addEventListener('pointermove', e => {
      if (e.pointerId !== actiu) return;
      dx = e.clientX - x0; dy = e.clientY - y0;
      el.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 18}deg)`;
      el.dataset.cap = dy < -70 && Math.abs(dy) > Math.abs(dx) ? 'sh' : dx > 50 ? 'si' : dx < -50 ? 'no' : '';
    });
    el.addEventListener('pointerup', e => {
      if (e.pointerId !== actiu) return;
      actiu = null; el.classList.remove('arrossegant');
      const limit = Math.min(110, innerWidth * .28);
      if (dy < -limit && Math.abs(dy) > Math.abs(dx)) decideix('comparteix', el);
      else if (dx > limit) decideix('si', el);
      else if (dx < -limit) decideix('no', el);
      else torna();
    });
    el.addEventListener('pointercancel', e => { if (e.pointerId !== actiu) return; actiu = null; el.classList.remove('arrossegant'); torna(); });
  }

  // ---------- Final: el teu pla ----------
  function final() {
    arrel.dataset.estat = 'final';
    const ids = new Set(desats());
    const pla = ACTES.filter(a => ids.has(a.id) && a.d >= AVUI).sort((a, b) => (a.d + (a.h || '')).localeCompare(b.d + (b.h || '')));
    const dies = [...new Set(pla.map(a => a.d))];
    const xoca = a => pla.some(b => b !== a && b.d === a.d && !a.totDia && !b.totDia && min(a.h) < (min(b.f) ?? min(b.h) + 60) && min(b.h) < (min(a.f) ?? min(a.h) + 60));
    $('.plans-escena').innerHTML = pla.length ? `
      <div class="plans-final">
        <p class="avantitol">El teu pla</p>
        <h2>${PERIODES[periode || 'tot'][0]}, a la Sagrera</h2>
        <ol class="itinerari">${dies.map(d => `<li><h3>${dia(d).replace(/^./, c => c.toUpperCase())}</h3><ul>${pla.filter(a => a.d === d).map(a => `
          <li${xoca(a) ? ' class="xoca"' : ''}><span class="it-hora">${a.totDia ? 'Tot el dia' : a.h}</span><span class="it-ico">${ico(a.c)}</span>
            <a href="acte.html?id=${encodeURIComponent(a.id)}"><b>${esc(a.t)}</b><small>${esc(lloc(a))}${xoca(a) ? ' · <em>Coincideix amb un altre pla</em>' : ''}</small></a>
            <button type="button" class="it-treu" data-treu="${esc(a.id)}" aria-label="Treu-lo del pla">×</button></li>`).join('')}</ul></li>`).join('')}</ol>
        <div class="plans-accions">
          <button type="button" class="boto" data-calendari><svg aria-hidden="true"><use href="#i-cal"/></svg> Afegeix-ho al calendari</button>
          <a class="boto boto-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('El meu pla a la Sagrera:\n' + pla.map(a => `· ${dia(a.d)}, ${a.totDia ? 'tot el dia' : a.h}: ${a.t} (${lloc(a)})`).join('\n') + '\nhttps://lasagrerina.com/agenda')}"><svg aria-hidden="true"><use href="#i-wa"/></svg> Envia-ho al grup</a>
          <button type="button" class="boto boto-contorn" data-torna>Torna a començar</button>
        </div>
      </div>` : `
      <div class="plans-final buit">
        <div class="illus" aria-hidden="true"><svg><use href="#pont"/></svg></div>
        <h2>Cap pla desat, de moment</h2><p>Potser un altre moment t'agrada més. O mira tota l'agenda.</p>
        <p><button type="button" class="boto" data-torna>Torna a començar</button> <a class="boto boto-contorn" href="agenda.html">Tota l'agenda</a></p>
      </div>`;
  }

  // ---------- .ics del pla ----------
  function ics(llista) {
    const d = (s, t) => s.replace(/-/g, '') + (t && /^\d/.test(t) ? 'T' + t.replace(':', '') + '00' : '');
    const e = s => String(s || '').replace(/[\\;,]/g, m => '\\' + m);
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LaSagrerina.com//Plans//CA', 'X-WR-CALNAME:El meu pla a la Sagrera'];
    llista.forEach(a => {
      L.push('BEGIN:VEVENT', `UID:${a.id}@lasagrerina.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`);
      if (a.totDia) L.push(`DTSTART;VALUE=DATE:${d(a.d)}`); else L.push(`DTSTART;TZID=Europe/Madrid:${d(a.d, a.h)}`, `DTEND;TZID=Europe/Madrid:${d(a.d, a.f || a.h)}`);
      L.push(`SUMMARY:${e(a.t)}`, `LOCATION:${e(lloc(a))}`, 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    const url = URL.createObjectURL(new Blob([L.join('\r\n')], { type: 'text/calendar' }));
    Object.assign(document.createElement('a'), { href: url, download: 'el-meu-pla-sagrera.ics' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- Comptador dels plans desats ----------
  function pintaComptador() {
    const n = desats().filter(id => ACTES.some(a => a.id === id && a.d >= AVUI)).length;
    const b = document.querySelector('[data-els-meus-plans]');
    if (b) { b.querySelector('span').textContent = n; b.hidden = !n; }
  }

  // ---------- Esdeveniments ----------
  arrel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.periode) comenca(b.dataset.periode);
    else if (b.dataset.accio) decideix(b.dataset.accio);
    else if ('desfes' in b.dataset) desfes();
    else if ('torna' in b.dataset) inici();
    else if ('calendari' in b.dataset) { const ids = new Set(desats()); ics(ACTES.filter(a => ids.has(a.id) && a.d >= AVUI)); }
    else if (b.dataset.treu) { desa(desats().filter(id => id !== b.dataset.treu)); final(); }
  });
  document.querySelector('[data-els-meus-plans]')?.addEventListener('click', () => { periode = periode || 'tot'; final(); arrel.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  document.addEventListener('keydown', e => {
    if (arrel.dataset.estat !== 'pila' || /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') decideix('si'); else if (e.key === 'ArrowLeft') decideix('no');
    else if (e.key === 'ArrowUp') { e.preventDefault(); decideix('comparteix'); } else if (e.key === 'Backspace') desfes();
  });

  const p = new URLSearchParams(location.search).get('moment');
  p && PERIODES[p] ? comenca(p) : inici();
  pintaComptador();
})();
