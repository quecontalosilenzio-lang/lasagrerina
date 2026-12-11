// Prototip La Sagrerina: interaccions de pàgina, sense dependències

const DIES_CURTS = ['dg', 'dl', 'dt', 'dc', 'dj', 'dv', 'ds'];
const MESOS_CURTS = ['gen', 'feb', 'març', 'abr', 'maig', 'juny', 'jul', 'ag', 'set', 'oct', 'nov', 'des'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const data = iso => new Date(iso + 'T12:00:00');

function targetaActe(a) {
  const dt = data(a.d);
  return `<li data-dia="${dt.getDate()}"><a class="acte" href="agenda.html">
    <span class="full-calendari"><span>${MESOS_CURTS[dt.getMonth()]}</span><b>${dt.getDate()}</b><span>${DIES_CURTS[dt.getDay()]}</span></span>
    <span class="acte-text"><span class="acte-cat">${esc(a.c)}</span><strong>${esc(a.t)}</strong>
    <span class="acte-lloc"><svg aria-hidden="true"><use href="#i-lloc"/></svg>${esc(a.h)} · ${esc(a.l)}</span></span>
  </a></li>`;
}

// ---------- Portada: actes propers + filtre per dia ----------
const actesPortada = document.getElementById('actes-portada');
if (actesPortada && window.ACTES) {
  actesPortada.innerHTML = ACTES.filter(a => a.d >= AVUI).map(targetaActe).join('');
  const dies = document.querySelectorAll('.dies button');
  dies.forEach(b => b.addEventListener('click', () => {
    dies.forEach(x => x.setAttribute('aria-selected', String(x === b)));
    actesPortada.querySelectorAll('li').forEach(li => {
      li.hidden = b.dataset.dia !== 'tots' && li.dataset.dia !== b.dataset.dia;
    });
  }));
}

// ---------- Teletip: es duplica el contingut perquè el bucle sigui continu ----------
const pista = document.querySelector('.cinta-pista');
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
  try { await navigator.clipboard.writeText(font); b.textContent = 'Copiat!'; }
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
              <div><h3>${esc(a.t)}</h3><p class="acte-lloc"><svg aria-hidden="true"><use href="#i-lloc"/></svg>${esc(a.l)}</p></div>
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
