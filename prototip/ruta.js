/* La Sagrerina · «Passeig per la història»
   Ruta a peu per les 10 parades de la sèrie «Els dijous d'estiu» (adreces i textos dels articles).
   Mapa d'OpenStreetMap (Leaflet) amb el to de la casa, pas a pas i avís quan ets a prop (si dones permís). */
(() => {
  const arrel = document.getElementById('ruta');
  if (!arrel || !window.ARTICLES) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Ordre del recorregut (de sud a nord) i coordenades obtingudes de l'adreça de cada article
  const PARADES = [
    { id: 16814, nom: 'La Torre del Fang', adreca: 'Carrer del Clot, 228-264', ll: [41.41618, 2.19127] },
    { id: 16820, nom: 'El pont de Calatrava', adreca: 'Carrer de Bac de Roda - Felip II', ll: [41.41600, 2.19274] },
    { id: 16837, nom: 'La nau Ivanow', adreca: "Carrer d'Hondures, 28-30", ll: [41.41993, 2.18994] },
    { id: 16826, nom: 'El Mercat de Felip II', adreca: 'Carrer de Felip II, 118', ll: [41.42201, 2.18506] },
    { id: 16831, nom: "L'església del Crist Rei", adreca: 'Carrer de Martí Molins, 45', ll: [41.42393, 2.18819] },
    { id: 16850, nom: "L'escola Mare de Déu dels Àngels", adreca: 'Carrer de Berenguer de Palou, 9-13', ll: [41.42285, 2.19168] },
    { id: 16841, nom: 'Ca la Filomena', adreca: 'Carrer Gran de la Sagrera, 158-162', ll: [41.42528, 2.19112] },
    { id: 16856, nom: 'Can Mestres', adreca: 'Carrer de Monlau, 41', ll: [41.42515, 2.19034] },
    { id: 16846, nom: 'Cal Doctor Gispert', adreca: 'Carrer Gran de la Sagrera, 169', ll: [41.42632, 2.19086] },
    { id: 17082, nom: 'La porta del parc de la Pegaso', adreca: 'Carrer Gran de la Sagrera, 179', ll: [41.42727, 2.19069] },
  ].map((p, i) => {
    const a = ARTICLES[p.id] || {};
    const text = (a.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/^\s*Carrer[^.]*\.\s*/, '').replace(/\b\d{2}(?=L[’'])/, '').trim();
    const frase = text.split(/(?<=\.)\s/).slice(0, 2).join(' ');
    return { ...p, n: i + 1, img: a.img, frase: frase.length > 320 ? frase.slice(0, 320).replace(/\s\S*$/, '') + '…' : frase };
  });
  const VIST = 'sagrerina-ruta';
  const vistes = () => new Set(JSON.parse(localStorage.getItem(VIST) || '[]'));
  const marca = id => { const v = vistes(); v.add(id); localStorage.setItem(VIST, JSON.stringify([...v])); pintaLlista(); pintaMarques(); };

  // ---------- Mapa ----------
  const mapa = L.map('ruta-mapa', { scrollWheelZoom: false, zoomControl: true }).setView([41.4217, 2.1895], 15);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(mapa);
  L.polyline(PARADES.map(p => p.ll), { color: '#bc3c10', weight: 4, opacity: .85, dashArray: '2 9', lineCap: 'round' }).addTo(mapa);
  const marques = PARADES.map(p => L.marker(p.ll, { icon: L.divIcon({ className: 'ruta-pin', html: `<span>${p.n}</span>`, iconSize: [34, 34], iconAnchor: [17, 17] }) })
    .addTo(mapa).on('click', () => obre(p.n - 1)));
  mapa.fitBounds(L.latLngBounds(PARADES.map(p => p.ll)).pad(.12));
  function pintaMarques() { const v = vistes(); marques.forEach((m, i) => m.getElement()?.classList.toggle('vista', v.has(PARADES[i].id))); }

  // ---------- Llista i pas a pas ----------
  const llista = arrel.querySelector('.ruta-llista');
  function pintaLlista() {
    const v = vistes();
    llista.innerHTML = PARADES.map((p, i) => `<li${v.has(p.id) ? ' class="vista"' : ''}><button type="button" data-obre="${i}">
      <span class="rl-n">${p.n}</span><span><b>${esc(p.nom)}</b><small>${esc(p.adreca)}</small></span>${v.has(p.id) ? '<span class="rl-ok" aria-label="Visitada">✓</span>' : ''}</button></li>`).join('');
    arrel.querySelector('.ruta-progres').textContent = `${v.size} de ${PARADES.length} parades visitades`;
  }
  const fitxa = arrel.querySelector('.ruta-fitxa');
  let actual = 0;
  function obre(i) {
    actual = i; const p = PARADES[i];
    fitxa.hidden = false;
    fitxa.innerHTML = `
      <div class="rf-img">${p.img ? `<img src="${p.img}" alt="${esc(p.nom)}">` : ''}<span class="rf-n">${p.n}<small>/10</small></span></div>
      <div class="rf-cos">
        <p class="avantitol">Parada ${p.n} · Els dijous d'estiu</p>
        <h3>${esc(p.nom)}</h3>
        <p class="rf-adreca"><svg aria-hidden="true"><use href="#i-lloc"/></svg>${esc(p.adreca)}</p>
        <p class="rf-text">${esc(p.frase)}</p>
        <p class="rf-accions">
          <a href="noticia.html?id=${p.id}" class="boto boto-contorn">Llegeix-ne la història</a>
          <a href="https://www.openstreetmap.org/directions?to=${p.ll.join('%2C')}" target="_blank" rel="noopener" class="boto boto-contorn">Com arribar-hi</a>
          <button type="button" class="boto" data-vist="${p.id}">${vistes().has(p.id) ? '✓ Visitada' : 'Ja hi soc!'}</button>
        </p>
        <p class="rf-nav"><button type="button" data-ant ${i ? '' : 'disabled'}>← Anterior</button><button type="button" data-seg ${i < 9 ? '' : 'disabled'}>Següent parada →</button></p>
      </div>`;
    mapa.flyTo(p.ll, 17, { duration: .6 });
    marques.forEach((m, j) => m.getElement()?.classList.toggle('activa', j === i));
  }

  // ---------- Avís quan ets a prop ----------
  let vigila = null, avisades = new Set();
  const dist = (a, b) => { const R = 6371000, r = x => x * Math.PI / 180, dLa = r(b[0] - a[0]), dLo = r(b[1] - a[1]);
    return 2 * R * Math.asin(Math.sqrt(Math.sin(dLa / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLo / 2) ** 2)); };
  let jo = null;
  arrel.querySelector('[data-geo]').addEventListener('click', e => {
    const b = e.currentTarget;
    if (vigila !== null) { navigator.geolocation.clearWatch(vigila); vigila = null; b.textContent = 'Avisa\'m quan sigui a prop'; jo?.remove(); jo = null; return; }
    if (!('geolocation' in navigator)) { window.avisa?.('Aquest navegador no permet la ubicació'); return; }
    b.textContent = 'Buscant on ets…';
    vigila = navigator.geolocation.watchPosition(pos => {
      const ll = [pos.coords.latitude, pos.coords.longitude];
      b.textContent = 'Deixa d\'avisar-me';
      jo ? jo.setLatLng(ll) : (jo = L.circleMarker(ll, { radius: 8, color: '#fff', weight: 3, fillColor: '#1f4e8c', fillOpacity: 1 }).addTo(mapa));
      PARADES.forEach((p, i) => {
        if (dist(ll, p.ll) < 60 && !avisades.has(p.id)) { avisades.add(p.id); window.avisa?.(`Ets a prop de: ${p.nom}`); navigator.vibrate?.([30, 80, 30]); obre(i); }
      });
    }, () => { b.textContent = 'Avisa\'m quan sigui a prop'; vigila = null; window.avisa?.('No s\'ha pogut saber on ets'); }, { enableHighAccuracy: true, maximumAge: 10000 });
  });

  arrel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.obre) obre(+b.dataset.obre);
    else if ('ant' in b.dataset || 'seg' in b.dataset) {
      obre(actual + ('seg' in b.dataset ? 1 : -1));
      // El focus va al nom de la parada nova perquè el lector de pantalla l'anunciï
      const h = fitxa.querySelector('h3'); h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'nearest' });
    }
    else if (b.dataset.vist) { marca(+b.dataset.vist); b.textContent = '✓ Visitada'; window.avisa?.(vistes().size === 10 ? 'Has fet tota la ruta! Ets un sagrerenc de soca-rel' : 'Parada visitada'); }
    else if ('comenca' in b.dataset) obre(0);
  });
  document.querySelector('.ruta-botons [data-comenca]')?.addEventListener('click', () => { obre(0); arrel.scrollIntoView({ behavior: 'smooth' }); });
  pintaLlista(); pintaMarques();
})();
