/* La Sagrerina · «Quant saps de la Sagrera?» · Repte de la setmana
   Cada dilluns, un repte nou: 8 preguntes triades del banco P amb una llavor (any + setmana ISO), de manera que
   tot el barri té el mateix repte la mateixa setmana. Les opcions també es barregen de forma determinista.
   Preguntes amb dades comprovades als articles del diari; cada resposta enllaça l'article (id de WordPress).
   Per provar una altra setmana: concurs.html?setmana=2027-W01 */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // ok = índex de la resposta correcta dins de r (l'ordre que veu el veïnat es barreja cada setmana)
  const P = [
    { q: "En quin any es va inaugurar el parc de la Pegaso?", r: ['1976', '1986', '1992', '2001'], ok: 1, e: "El 8 de novembre de 1986, amb una gran festa: 3,65 hectàrees de l'antiga fàbrica guanyades pel veïnat.", id: 18022 },
    { q: "Quin inventor va morir a la Sagrera el 1885?", r: ['Narcís Monturiol', 'Ildefons Cerdà', 'Josep Anselm Clavé', 'Isaac Peral'], ok: 0, e: "L'inventor de l'Ictíneo va passar les darreres setmanes de vida al barri i hi va morir el 6 de setembre de 1885.", id: 17099 },
    { q: "En quin any Sant Martí de Provençals, i amb ell la Sagrera, va passar a ser Barcelona?", r: ['1859', '1897', '1904', '1929'], ok: 1, e: "Un reial decret del 20 d'abril de 1897 hi va agregar Sant Martí, Gràcia, Sants, Sant Andreu, Sant Gervasi i les Corts.", id: 9117 },
    { q: "Quan va ser el bombardeig de la Sagrera?", r: ['Març de 1937', 'Març de 1938', 'Gener de 1939', 'Juliol de 1936'], ok: 1, e: "El 18 de març de 1938. Avui encara es pot visitar el refugi antiaeri sota la Torre de la Sagrera.", id: 15454 },
    { q: "En quin any va obrir el Mercat de Felip II?", r: ['1956', '1966', '1976', '1986'], ok: 1, e: "Es va inaugurar el 26 de gener de 1966 i va obrir les portes al públic el 17 de març.", id: 15461 },
    { q: "Qui va ser el primer president de l'AVV de la Sagrera, el 1972?", r: ['Germà Vidal', 'Josep Carbonell i Sabaté', 'Joan Pallarès', 'Xavier Basiana'], ok: 1, e: "Josep Carbonell i Sabaté en va ser un dels fundadors i el primer president.", id: 17047 },
    { q: "Quantes hectàrees ocupa el parc de la Pegaso?", r: ['1,2', '3,65', '8', '12,5'], ok: 1, e: "3,65 hectàrees: és l'espai verd més gran del barri.", id: 17491 },
    { q: "Quina fàbrica d'automòbils va engegar el 1911 la seva factoria a la Sagrera, a tocar de la riera d'Horta?", r: ['Hispano-Suiza', 'SEAT', 'Elizalde', 'Pegaso'], ok: 0, e: "La Hispano-Suiza, fundada el 1904, hi va traslladar la producció el juliol de 1911. Anys després, l'ENASA hi fabricaria els camions Pegaso.", id: 17520 }, // abans deia 1908 (art. 6884); 17520, 17082 i la Viquipèdia (Cabana, 1992) diuen 1911
    { q: "Com es deia el barri de barraques que hi havia a tocar del pont del Treball?", r: ['El Somorrostro', 'La Perona', 'Can Tunis', 'El Carmel'], ok: 1, e: "La Perona, aixecada el 1947 coincidint amb la visita d'Eva Duarte de Perón.", id: 9366 },
    { q: "Quan va néixer el diari La Sagrerina?", r: ['El 2016', 'El 2018', 'El 2020', 'El 2022'], ok: 2, e: "El 20 de febrer de 2020, en uns baixos del carrer Josep Estivill.", id: 15211 },
    { q: "Qui va dissenyar el pont de Bac de Roda?", r: ['Santiago Calatrava', 'Oriol Bohigas', 'Enric Miralles', 'Ricard Bofill'], ok: 0, e: "Santiago Calatrava. Fa 128 metres de llarg i creua les vies del «Tren de França».", id: 16820 },
    // ---- Preguntes noves (desembre 2026). Font: article de lasagrerina.com amb aquest id de WordPress ----
    // 16814 · Els dijous d'estiu (I): la Torre del Fang
    { q: "Quina masia del barri té elements del segle XIII i es va salvar per poc de l'enderroc el 2009?", r: ['La Torre del Fang', 'Can Nyau', 'Ca n\'Armera', 'Can Mestres'], ok: 0, e: "La Torre del Fang, al carrer del Clot. Es va salvar in extremis de l'enderroc per les obres del túnel de gran velocitat.", id: 16814 },
    // 16820 · Els dijous d'estiu (II): el pont de Calatrava
    { q: "En quin any es va inaugurar el pont de Calatrava?", r: ['1982', '1987', '1992', '1999'], ok: 1, e: "El 26 de setembre de 1987, i aquell mateix any va rebre el Premi FAD d'arquitectura.", id: 16820 },
    // 16826 · Els dijous d'estiu (III): el Mercat de Felip II
    { q: "Quin premi van guanyar els arquitectes del Mercat de Felip II l'any que es va inaugurar?", r: ['El Premi FAD', 'La Medalla d\'Or de Barcelona', 'El Premi Nacional d\'Arquitectura', 'El Premi Ciutat de Barcelona'], ok: 0, e: "Josep Anglada, Daniel Gelabert i Josep Ribas van rebre el Premi FAD el 1966. La coberta, amb cels oberts en forma de barret, encara hi dona llum.", id: 16826 },
    // 16831 · Els dijous d'estiu (IV): l'església parroquial del Crist Rei
    { q: "Quin arquitecte va projectar l'església del Crist Rei, beneïda el 1931?", r: ['Antoni Gaudí', 'Enric Sagnier', 'Lluís Domènech i Montaner', 'Josep Puig i Cadafalch'], ok: 1, e: "Enric Sagnier, que hi va imposar l'estil neoromànic. Després de l'incendi del 1936, la va reconstruir el seu fill, Josep Maria.", id: 16831 },
    { q: "Abans de dedicar-se al Crist Rei, quin nom havia de portar la nova parròquia de la Sagrera?", r: ['Sant Martí', 'Sant Domènec', 'Sant Andreu', 'Santa Eulàlia'], ok: 1, e: "Sant Domènec, pel mecenes Domènec Sert. El 1926 l'Església va instituir la festa de Crist Rei i la parròquia en va agafar el nom.", id: 16831 },
    // 16837 · Els dijous d'estiu (V): la nau Ivanow
    { q: "Què fabricava la nau Ivanow, al carrer d'Hondures, quan es va inaugurar el 1968?", r: ['Catifes', 'Teixits de cotó', 'Acrílics, laques i vernissos', 'Motors d\'avió'], ok: 2, e: "Era una fàbrica de pintures del químic Víctor Ivanow. Des del 1999 és un espai de creació i difusió cultural.", id: 16837 },
    // 16841 · Els dijous d'estiu (VI): Ca la Filomena
    { q: "Per què els edificis modernistes del carrer Gran, 158-162, es coneixen com a Ca la Filomena?", r: ['Per una botiga de vetes i fils', 'Per la seva promotora, Filomena Arpí', 'Per la patrona del carrer', 'Per una cantant del Liceu'], ok: 1, e: "Filomena Arpí i Urpí els va fer construir entre el 1913 i el 1915 per llogar-los. Era filla de Joan Arpí, alcalde de Sant Martí de Provençals.", id: 16841 },
    // 16846 · Els dijous d'estiu (VII): Cal Doctor Gispert
    { q: "Quina professió van compartir tres generacions de la família Gispert, de cal Doctor Gispert?", r: ['Metges', 'Farmacèutics', 'Arquitectes', 'Mestres'], ok: 0, e: "Metges. A la casa modernista del carrer Gran, acabada el 1907, hi havia la residència i el consultori de Bonaventura Gispert.", id: 16846 },
    // 16850 · Els dijous d'estiu (VIII): l'edifici antic de l'escola Mare de Déu dels Àngels
    { q: "Qui va projectar l'edifici antic de l'escola Mare de Déu dels Àngels, del 1903?", r: ['Joan Rubió i Bellver', 'Santiago Calatrava', 'Enric Sagnier', 'Josep Lluís Sert'], ok: 0, e: "Joan Rubió i Bellver, deixeble de Gaudí: maó vermell i un modernisme d'inspiració neomudèjar, al carrer Berenguer de Palou.", id: 16850 },
    // 16856 · Els dijous d'estiu (IX): Can Mestres, la Algodonera Canals
    { q: "Què es fabricava a Can Mestres, la gran nau modernista del carrer Monlau?", r: ['Sabó', 'Teixits de cotó', 'Maons', 'Farina'], ok: 1, e: "Era l'Algodonera Canals, una fàbrica tèxtil on treballaven sobretot dones. L'edifici, del 1907, també és de Rubió i Bellver.", id: 16856 },
    // 17082 · Els dijous d'estiu (X): la porta del parc de la Pegaso
    { q: "Quin és l'únic edifici de la fàbrica de Pegaso que es va salvar quan es va fer el parc?", r: ['La xemeneia', 'La porta principal', 'La farinera', 'El menjador obrer'], ok: 1, e: "La portalada que l'ENASA va aixecar el 1949 al carrer Gran de la Sagrera. Avui és la porta del parc.", id: 17082 },
    // 17491 · 40 anys del parc de la Pegaso (I)
    { q: "Quina indústria es va instal·lar el 1858 als terrenys de l'actual parc de la Pegaso?", r: ['Una fàbrica de catifes', 'Una bòvila', 'Una farinera', 'Una fàbrica de sabó'], ok: 2, e: "La Industrial Harinera Barcelonesa: la primera farinera industrial moderna del país, aprofitant el rec Comtal.", id: 17491 },
    // 17699 · 40 anys del parc de la Pegaso (V)
    { q: "On es va traslladar la fàbrica de Pegaso a partir del 1971?", r: ['A Martorell', 'A la Zona Franca', 'A Sant Andreu', 'Al Prat de Llobregat'], ok: 1, e: "A la Zona Franca. Amb el trasllat, el veïnat va guanyar la zona verda que avui és el parc.", id: 17699 },
    // 18022 · 40 anys del parc de la Pegaso (i VII)
    { q: "Quina sèrie de TV3 va gravar diversos episodis al parc de la Pegaso?", r: ['Ventdelplà', 'El cor de la ciutat', 'Plats bruts', 'Merlí'], ok: 1, e: "«El cor de la ciutat». Al llarg de quaranta anys, el parc també ha acollit revetlles, concerts i la Mostra d'Entitats.", id: 18022 },
    // 15655 · Mort el Comte de Sert
    { q: "Què fabricava la família Sert a la Sagrera, a l'actual plaça del General Moragues?", r: ['Catifes', 'Sabó', 'Pintures', 'Galetes'], ok: 0, e: "Catifes. Després d'una visita reial a la fàbrica, Alfons XIII va concedir el 1904 el títol de Comte de Sert.", id: 15655 },
    // 17099 · Monturiol va morir a la Sagrera (i 14140 · La Sagrera ja té submarí)
    { q: "A quina fàbrica de la Sagrera va passar Narcís Monturiol les seves darreres setmanes?", r: ['La Hispano-Suiza', 'La Española', 'L\'Algodonera Canals', 'La Maquinista'], ok: 1, e: "La Española, que dirigia el seu gendre Josep Pascual Deop, company d'immersions a l'Ictíneo. Hi va arribar el 28 de juny de 1885.", id: 17099 },
    // 15454 · 18 de març de 1938, 88 anys del Bombardeig de la Sagrera
    { q: "D'on sortien els avions que van bombardejar Barcelona el març de 1938?", r: ['De Saragossa', 'De Mallorca', 'De Burgos', 'De Sevilla'], ok: 1, e: "De Mallorca: l'aviació legionària italiana va bombardejar la ciutat durant tres dies, cada tres o quatre hores.", id: 15454 },
    // 17423 · Els arqueòlegs tornen a la Sagrera
    { q: "De quina època és la vil·la excavada el 2011 i el 2012 a tocar de la futura estació?", r: ['Ibèrica', 'Romana', 'Medieval', 'Neolítica'], ok: 1, e: "Romana, del segle I aC: una troballa que va capgirar el que se sabia del poblament del territori de Barcino.", id: 17423 },
    // 16663 · 54 anys dignificant el barri: balanç i reptes de l'AVV de la Sagrera
    { q: "Com es diu la revista en paper de l'Associació de Veïns i Veïnes de la Sagrera?", r: ['Tota la Sagrera', 'Sagrera Viva', 'El Pont', 'La Veu de Sant Martí'], ok: 0, e: "Tota la Sagrera, amb una mirada més reposada sobre l'actualitat veïnal. La Sagrerina hi posa el format digital i immediat.", id: 16663 },
  ];
  const PER_SETMANA = 8;
  const MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  const deMes = m => (/^[aeiou]/.test(MESOS[m]) ? "d'" : 'de ') + MESOS[m];

  // ---------- Setmana ISO i tria determinista ----------
  function isoSetmana(d) {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
    const any = t.getUTCFullYear();
    return { any, w: Math.ceil(((t - Date.UTC(any, 0, 1)) / 864e5 + 1) / 7) };
  }
  const dilluns = d => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
  const dillunsDe = (any, w) => { const g4 = new Date(any, 0, 4); const x = dilluns(g4); x.setDate(x.getDate() + (w - 1) * 7); return x; };
  function llavor(txt) { let h = 2166136261; for (const c of txt) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function atzar(seed) { return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function barreja(a, rnd) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function repte(data = new Date()) {
    const { any, w } = isoSetmana(data), clau = `${any}-W${String(w).padStart(2, '0')}`;
    const rnd = atzar(llavor('sagrerina·' + clau));
    const preg = barreja(P.map((_, i) => i), rnd).slice(0, PER_SETMANA).map(i => {
      const p = P[i]; return { ...p, idx: i, o: barreja(p.r.map((t, k) => ({ t, ok: k === p.ok })), rnd) };
    });
    const ini = dillunsDe(any, w), fi = new Date(ini); fi.setDate(fi.getDate() + 6);
    const seg = new Date(ini); seg.setDate(seg.getDate() + 7);
    return { any, w, clau, preg, ini, fi, seg };
  }
  window.SagrerinaRepte = { P, isoSetmana, repte, PER_SETMANA };

  const arrel = document.getElementById('concurs');
  if (!arrel) return;

  // ?setmana=2027-W01 permet veure (i provar) un altre repte
  const forca = (new URLSearchParams(location.search).get('setmana') || '').match(/^(\d{4})-W(\d{1,2})$/);
  const R = repte(forca ? dillunsDe(+forca[1], +forca[2]) : new Date());
  const N = R.preg.length;
  const CLAU = 'sagrerina-repte';
  const desat = () => { try { return JSON.parse(localStorage.getItem(CLAU) || '{}'); } catch { return {}; } };
  const jugat = () => desat()[R.clau] || null;
  function desa(res) {
    const tot = desat(); tot[R.clau] = res;
    const claus = Object.keys(tot).sort().slice(-12), net = {}; claus.forEach(k => net[k] = tot[k]); // només les darreres 12 setmanes
    localStorage.setItem(CLAU, JSON.stringify(net));
  }

  const rang = () => {
    const a = R.ini, b = R.fi;
    return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()} ${deMes(b.getMonth())}` : `${a.getDate()} ${deMes(a.getMonth())} – ${b.getDate()} ${deMes(b.getMonth())}`;
  };
  function falta() {
    const ms = R.seg - new Date();
    if (ms <= 0) return 'ja és aquí: recarrega la pàgina';
    const h = Math.floor(ms / 36e5), d = Math.floor(h / 24), hh = h % 24, m = Math.floor(ms / 6e4) % 60;
    if (d >= 1) return `d'aquí a ${d} ${d === 1 ? 'dia' : 'dies'}${hh ? ` i ${hh} h` : ''}`;
    return h ? `d'aquí a ${h} h i ${m} min` : `d'aquí a ${m} min`;
  }
  const avisSetmanal = () => `<p class="cq-dilluns"><b>Nou repte cada dilluns</b> · el següent arriba <span data-falta>${falta()}</span></p>`;
  setInterval(() => arrel.querySelectorAll('[data-falta]').forEach(s => s.textContent = falta()), 30000);

  // Tram de resultat segons la proporció d'encerts (sempre en positiu: convidem a llegir, no a sentir-se fora)
  const NIVELLS = [
    [0, 'Comencem a descobrir la Sagrera', "Aquesta setmana el repte ens ha posat les coses difícils, però això té una part bona: tenim un munt d'històries del barri per llegir. Comencem pels articles d'aquestes preguntes i dilluns ho tornem a provar."],
    [0.35, 'Anem fent barri', "Ja coneixem uns quants racons de la Sagrera i encara ens en queden molts per trepitjar. Les preguntes que se'ns han escapat ens porten a articles que val la pena llegir amb calma."],
    [0.6, 'Sagrerencs de cor', "Ho sabem gairebé tot: som dels que expliquen les històries a la cua del forn. Si alguna se'ns ha escapat, aquí tenim l'article per posar-nos al dia."],
    [1, 'Sagrerencs de soca-rel', "Ple absolut! Coneixem el barri com el palmell de la mà. I si ens animem a escriure a La Sagrerina? Ens encantarà llegir-nos."],
  ];
  const nivell = e => [...NIVELLS].reverse().find(x => e / N >= x[0] - 1e-9);
  const quadres = g => `<span class="cq-graella" role="img" aria-label="${[...g].filter(x => x === '1').length} encerts de ${g.length}">${[...g].map(x => `<i class="${x === '1' ? 'si' : 'no'}"></i>`).join('')}</span>`;
  const textComparteix = res => `La Sagrerina · Repte de la setmana ${R.w}: ${res.encerts}/${N}\n${[...res.graella].map(x => x === '1' ? '🟩' : '🟥').join('')}`;
  const URL_CONCURS = 'https://lasagrerina.com/concurs';

  let preg = [], n = 0, encerts = 0, graella = '', practica = false;

  function inici() {
    const res = jugat();
    if (res) return resum(res);
    arrel.innerHTML = `<div class="cq-inici">
      <p class="avantitol">Repte de la setmana ${R.w} · ${rang()}</p><h2>Quant saps de la Sagrera?</h2>
      <p>${N} preguntes sobre el barri, totes tretes dels articles de La Sagrerina. Aquesta setmana, tot el veïnat té el mateix repte.</p>
      <button type="button" class="boto" data-comenca>Comença</button>
      ${avisSetmanal()}</div>`;
  }
  function resum(res) {
    arrel.innerHTML = `<div class="cq-inici cq-jugat">
      <p class="avantitol">Repte de la setmana ${R.w} · ${rang()}</p><h2>Aquesta setmana ja hi has jugat</h2>
      <div class="cq-nota"><b>${res.encerts}</b><span>/${N}</span></div>
      <p>${quadres(res.graella)}</p>
      <p>${esc(nivell(res.encerts)[1])}</p>
      ${blocComparteix()}
      <p class="cq-accions"><button type="button" class="boto boto-contorn" data-practica>Torna-hi sense puntuar</button> <a class="boto boto-contorn" href="historia.html">La història del barri</a></p>
      ${avisSetmanal()}</div>`;
  }
  function comenca(pr) {
    practica = pr; preg = R.preg; n = 0; encerts = 0; graella = ''; pregunta();
  }
  function pregunta() {
    const p = preg[n];
    arrel.innerHTML = `<div class="cq-preg">
      <div class="cq-progres" role="progressbar" aria-valuemin="0" aria-valuemax="${N}" aria-valuenow="${n}"><i style="width:${n / N * 100}%"></i></div>
      <p class="cq-num">${practica ? 'Pràctica, no puntua' : `Repte ${R.w}`} · Pregunta ${n + 1} de ${N} · <span>${encerts} ${encerts === 1 ? 'encert' : 'encerts'}</span></p>
      <h2>${esc(p.q)}</h2>
      <div class="cq-opcions">${p.o.map((o, i) => `<button type="button" class="cq-op" data-i="${i}"><span>${'ABCD'[i]}</span>${esc(o.t)}</button>`).join('')}</div>
      <div class="cq-resposta" aria-live="polite"></div></div>`;
    arrel.querySelector('.cq-op').focus({ preventScroll: true });
  }
  function respon(i) {
    const p = preg[n], btns = [...arrel.querySelectorAll('.cq-op')];
    if (btns[0].disabled) return;
    const be = p.o[i].ok; if (be) encerts++;
    graella += be ? '1' : '0';
    btns.forEach((b, j) => { b.disabled = true; if (p.o[j].ok) { b.classList.add('correcta'); b.insertAdjacentHTML('beforeend', '<span class="cq-marca">Resposta correcta</span>'); } else if (j === i) { b.classList.add('errada'); b.insertAdjacentHTML('beforeend', '<span class="cq-marca">La teva resposta</span>'); } });
    if (navigator.vibrate) navigator.vibrate(be ? 15 : [20, 60, 20]);
    arrel.querySelector('.cq-resposta').innerHTML = `<p class="${be ? 'cq-be' : 'cq-mal'}"><b>${be ? 'Molt bé!' : 'Aquesta se\'ns ha escapat.'}</b> ${esc(p.e)}</p>
      <p class="cq-accions"><a href="noticia.html?id=${p.id}" target="_blank" rel="noopener">Llegeix l'article →</a>
      <button type="button" class="boto" data-seguent>${n === N - 1 ? 'Veure el resultat' : 'Següent pregunta'}</button></p>`;
    // L'explicació i el botó han de quedar a la vista, per sobre de la barra inferior fixa (scroll-padding a estil.css)
    const seg = arrel.querySelector('[data-seguent]');
    seg.focus({ preventScroll: true });
    seg.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function blocComparteix() {
    const pot = !!navigator.share;
    return `<div class="cq-comparteix">
      <button type="button" class="boto" data-comparteix>${pot ? 'Comparteix el teu resultat' : 'Copia el teu resultat'}</button>
      <p class="cq-altres">${pot ? '<button type="button" data-copia>Copia\'l</button> · ' : ''}o envia'l per
        <button type="button" data-xarxa="wa"><svg aria-hidden="true"><use href="#i-wa"/></svg>WhatsApp</button> ·
        <button type="button" data-xarxa="tg"><svg aria-hidden="true"><use href="#i-tg"/></svg>Telegram</button></p></div>`;
  }
  function resultat() {
    const nv = nivell(encerts), res = { encerts, graella, data: new Date().toISOString().slice(0, 10) };
    if (!practica) desa(res);
    const ofic = practica ? jugat() : res;
    // Per llegir-ne més: primer les que s'han escapat, sense repetir article
    const vist = new Set(), llegir = preg.map((p, i) => ({ p, be: graella[i] === '1' })).sort((a, b) => a.be - b.be)
      .filter(x => !vist.has(x.p.id) && vist.add(x.p.id)).slice(0, encerts === N ? 3 : 4);
    const titol = id => (window.ARTICLES && ARTICLES[id] && ARTICLES[id].t) || null;
    arrel.innerHTML = `<div class="cq-final">
      <p class="avantitol">${practica ? 'Ronda de pràctica · no puntua' : `Repte de la setmana ${R.w} · Resultat`}</p>
      <div class="cq-nota"><b>${encerts}</b><span>/${N}</span></div>
      <p>${quadres(graella)}</p>
      <h2>${esc(nv[1])}</h2><p>${esc(nv[2])}</p>
      ${ofic ? blocComparteix() : ''}
      ${practica && ofic ? `<p class="cq-nota-petita">Es comparteix el resultat oficial de la setmana: ${ofic.encerts}/${N}.</p>` : ''}
      <div class="cq-llegeix"><h3>Per llegir-ne més</h3><ul>${llegir.map(x => `<li class="${x.be ? 'si' : 'no'}"><a href="noticia.html?id=${x.p.id}">${esc(titol(x.p.id) || x.p.q)}</a></li>`).join('')}</ul></div>
      <p class="cq-accions"><button type="button" class="boto boto-contorn" data-practica>Torna-hi sense puntuar</button> <a class="boto boto-contorn" href="historia.html">La història del barri</a></p>
      ${avisSetmanal()}</div>`;
    if (!practica && encerts / N >= 0.6 && window.avisa) window.avisa(nv[1] + '!');
  }
  async function copia(txt, boto) {
    let ok = false;
    try { await navigator.clipboard.writeText(txt); ok = true; } catch {
      const t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(t); t.select(); try { ok = document.execCommand('copy'); } catch { } t.remove();
    }
    if (ok) {
      const abans = boto.textContent; boto.textContent = 'Copiat!'; boto.classList.add('copiat');
      setTimeout(() => { boto.textContent = abans; boto.classList.remove('copiat'); }, 2000);
      window.avisa?.('Copiat! Ja el pots enganxar on vulguis');
    } else window.avisa?.('No s\'ha pogut copiar');
  }
  async function comparteix(boto, via) {
    const res = jugat(); if (!res) return;
    const txt = textComparteix(res), tot = `${txt}\n${URL_CONCURS}`;
    if (via === 'wa') return window.open(`https://wa.me/?text=${encodeURIComponent(tot)}`, '_blank', 'noopener');
    if (via === 'tg') return window.open(`https://t.me/share/url?url=${encodeURIComponent(URL_CONCURS)}&text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
    if (via === 'share' && navigator.share) {
      try { await navigator.share({ title: 'Quant saps de la Sagrera?', text: tot }); } catch (e) { if (e.name !== 'AbortError') copia(tot, boto); }
      return;
    }
    copia(tot, boto);
  }
  arrel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('comenca' in b.dataset) comenca(false);
    else if ('practica' in b.dataset) comenca(true);
    else if (b.classList.contains('cq-op')) respon(+b.dataset.i);
    else if ('seguent' in b.dataset) { n++; n < N ? pregunta() : resultat(); }
    else if ('comparteix' in b.dataset) comparteix(b, 'share');
    else if ('copia' in b.dataset) comparteix(b, 'copia');
    else if (b.dataset.xarxa) comparteix(b, b.dataset.xarxa);
  });
  document.addEventListener('keydown', e => {
    if (!arrel.querySelector('.cq-op') || /input|textarea/i.test(e.target.tagName)) return;
    const i = 'abcd'.indexOf(e.key.toLowerCase()); if (i >= 0) respon(i);
  });
  inici();
})();
