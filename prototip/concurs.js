/* La Sagrerina · «Quant saps de la Sagrera?»
   Preguntes amb dades comprovades als articles del diari; cada resposta enllaça l'article. */
(() => {
  const arrel = document.getElementById('concurs');
  if (!arrel) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = [
    { q: "En quin any es va inaugurar el parc de la Pegaso?", r: ['1976', '1986', '1992', '2001'], ok: 1, e: "El 8 de novembre de 1986, amb una gran festa: 3,65 hectàrees de l'antiga fàbrica guanyades pel veïnat.", id: 18022 },
    { q: "Quin inventor va morir a la Sagrera el 1885?", r: ['Narcís Monturiol', 'Ildefons Cerdà', 'Josep Anselm Clavé', 'Isaac Peral'], ok: 0, e: "L'inventor de l'Ictíneo va passar les darreres setmanes de vida al barri i hi va morir el 6 de setembre de 1885.", id: 17099 },
    { q: "En quin any Sant Martí de Provençals, i amb ell la Sagrera, va passar a ser Barcelona?", r: ['1859', '1897', '1904', '1929'], ok: 1, e: "Un reial decret del 20 d'abril de 1897 hi va agregar Sant Martí, Gràcia, Sants, Sant Andreu, Sant Gervasi i les Corts.", id: 9117 },
    { q: "Quan va ser el bombardeig de la Sagrera?", r: ['Març de 1937', 'Març de 1938', 'Gener de 1939', 'Juliol de 1936'], ok: 1, e: "El 18 de març de 1938. Avui encara es pot visitar el refugi antiaeri sota la Torre de la Sagrera.", id: 15454 },
    { q: "En quin any va obrir el Mercat de Felip II?", r: ['1956', '1966', '1976', '1986'], ok: 1, e: "Es va inaugurar el 26 de gener de 1966 i va obrir les portes al públic el 17 de març.", id: 15461 },
    { q: "Qui va ser el primer president de l'AVV de la Sagrera, el 1972?", r: ['Germà Vidal', 'Josep Carbonell i Sabaté', 'Joan Pallarès', 'Xavier Basiana'], ok: 1, e: "Josep Carbonell i Sabaté en va ser un dels fundadors i el primer president.", id: 17047 },
    { q: "Quantes hectàrees ocupa el parc de la Pegaso?", r: ['1,2', '3,65', '8', '12,5'], ok: 1, e: "3,65 hectàrees: és l'espai verd més gran del barri.", id: 17491 },
    { q: "Quina fàbrica d'automòbils es va instal·lar el 1908 entre la Sagrera i Sant Andreu?", r: ['Hispano-Suiza', 'SEAT', 'Elizalde', 'Pegaso'], ok: 0, e: "La Hispano-Suiza, fundada el 1904. Anys després, l'ENASA hi fabricaria els camions Pegaso.", id: 6884 },
    { q: "Com es deia el barri de barraques que hi havia a tocar del pont del Treball?", r: ['El Somorrostro', 'La Perona', 'Can Tunis', 'El Carmel'], ok: 1, e: "La Perona, aixecada el 1947 coincidint amb la visita d'Eva Duarte de Perón.", id: 9366 },
    { q: "Quan va néixer el diari La Sagrerina?", r: ['El 2016', 'El 2018', 'El 2020', 'El 2022'], ok: 2, e: "El 20 de febrer de 2020, en uns baixos del carrer Josep Estivill.", id: 15211 },
    { q: "Qui va dissenyar el pont de Bac de Roda?", r: ['Santiago Calatrava', 'Oriol Bohigas', 'Enric Miralles', 'Ricard Bofill'], ok: 0, e: "Santiago Calatrava. Fa 128 metres de llarg i creua les vies del «Tren de França».", id: 16820 },
  ];
  const NIVELLS = [[0, 'Nou al barri', 'Benvingut! Tens molt per descobrir: comença per la història del barri.'],
    [4, 'Veí del barri', 'Coneixes la Sagrera, però encara et queden racons per descobrir.'],
    [7, 'Sagrerenc de cor', 'Ho saps gairebé tot. Ets dels que expliquen les històries a la cua del forn.'],
    [9, 'Sagrerenc de soca-rel', 'Impressionant! Hauries d\'escriure a La Sagrerina.']];
  let preg = [], n = 0, encerts = 0;
  const barreja = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

  function inici() {
    arrel.innerHTML = `<div class="cq-inici">
      <p class="avantitol">Concurs del barri</p><h2>Quant saps de la Sagrera?</h2>
      <p>Deu preguntes sobre la història del barri, totes tretes dels articles de La Sagrerina.</p>
      ${localStorage.getItem('sagrerina-concurs') ? `<p class="cq-record">El teu rècord: <b>${localStorage.getItem('sagrerina-concurs')}/10</b></p>` : ''}
      <button type="button" class="boto" data-comenca>Comença</button></div>`;
  }
  function comenca() { preg = barreja(P).slice(0, 10).map(p => { const o = barreja(p.r.map((t, i) => ({ t, ok: i === p.ok }))); return { ...p, o }; }); n = 0; encerts = 0; pregunta(); }
  function pregunta() {
    const p = preg[n];
    arrel.innerHTML = `<div class="cq-preg">
      <div class="cq-progres" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${n}"><i style="width:${n * 10}%"></i></div>
      <p class="cq-num">Pregunta ${n + 1} de 10 · <span>${encerts} encerts</span></p>
      <h2>${esc(p.q)}</h2>
      <div class="cq-opcions">${p.o.map((o, i) => `<button type="button" class="cq-op" data-i="${i}"><span>${'ABCD'[i]}</span>${esc(o.t)}</button>`).join('')}</div>
      <div class="cq-resposta" aria-live="polite"></div></div>`;
    arrel.querySelector('.cq-op').focus({ preventScroll: true });
  }
  function respon(i) {
    const p = preg[n], btns = [...arrel.querySelectorAll('.cq-op')];
    if (btns[0].disabled) return;
    const be = p.o[i].ok; if (be) encerts++;
    btns.forEach((b, j) => { b.disabled = true; if (p.o[j].ok) b.classList.add('correcta'); else if (j === i) b.classList.add('errada'); });
    if (navigator.vibrate) navigator.vibrate(be ? 15 : [20, 60, 20]);
    arrel.querySelector('.cq-resposta').innerHTML = `<p class="${be ? 'cq-be' : 'cq-mal'}"><b>${be ? 'Molt bé!' : 'No ben bé…'}</b> ${esc(p.e)}</p>
      <p class="cq-accions"><a href="noticia.html?id=${p.id}" target="_blank" rel="noopener">Llegeix l'article →</a>
      <button type="button" class="boto" data-seguent>${n === 9 ? 'Veure el resultat' : 'Següent pregunta'}</button></p>`;
    arrel.querySelector('[data-seguent]').focus({ preventScroll: true });
  }
  function resultat() {
    const nv = [...NIVELLS].reverse().find(x => encerts >= x[0]);
    const rec = +(localStorage.getItem('sagrerina-concurs') || 0); if (encerts > rec) localStorage.setItem('sagrerina-concurs', encerts);
    const txt = `He fet ${encerts}/10 al concurs «Quant saps de la Sagrera?» de La Sagrerina: ${nv[1]}! I tu?`;
    arrel.innerHTML = `<div class="cq-final">
      <p class="avantitol">Resultat</p>
      <div class="cq-nota"><b>${encerts}</b><span>/10</span></div>
      <h2>${nv[1]}</h2><p>${nv[2]}</p>
      ${encerts > rec && rec ? '<p class="cq-record">Nou rècord!</p>' : ''}
      <p class="cq-accions"><a class="boto boto-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(txt + ' https://lasagrerina.com/concurs')}"><svg aria-hidden="true"><use href="#i-wa"/></svg> Repta els amics</a>
      <button type="button" class="boto boto-contorn" data-comenca>Torna-hi</button> <a class="boto boto-contorn" href="historia.html">La història del barri</a></p></div>`;
    if (encerts >= 7 && window.avisa) window.avisa(nv[1] + '!');
  }
  arrel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('comenca' in b.dataset) comenca();
    else if (b.classList.contains('cq-op')) respon(+b.dataset.i);
    else if ('seguent' in b.dataset) { n++; n < 10 ? pregunta() : resultat(); }
  });
  document.addEventListener('keydown', e => {
    if (!arrel.querySelector('.cq-op') || /input|textarea/i.test(e.target.tagName)) return;
    const i = 'abcd'.indexOf(e.key.toLowerCase()); if (i >= 0) respon(i);
  });
  inici();
})();
