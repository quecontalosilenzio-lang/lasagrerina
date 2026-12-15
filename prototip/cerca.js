// Cerca real del prototip: notícies, agenda, entitats i revista amb la mateixa consulta.
// ?q=terme  ·  ?f=noticies|agenda|entitats|revista  ·  ?p=2
(() => {
  const P = new URLSearchParams(location.search);
  const q = (P.get('q') || '').trim();
  const filtre = P.get('f') || 'totes';
  const pagina = Math.max(1, +P.get('p') || 1);
  const PER_PAGINA = 10;
  const AVUI = window.AVUI || new Date().toISOString().slice(0, 10);

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const text = html => String(html ?? '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ');
  const MESOS = ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'];
  const dataLlarga = iso => { if (!iso) return ''; const [a, m, d] = iso.split('-').map(Number); const mes = MESOS[m - 1]; return `${d} ${/^[ao]/.test(mes) ? "d'" : 'de '}${mes} ${a}`; };
  const slug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const SECCIONS = ['actualitat', 'agenda', 'historia', 'opinio', 'comerc', 'sagrerencs', 'revista'];
  const classeSec = et => { const n = norm(et); return 'sec-' + (SECCIONS.find(s => n.includes(s)) || 'actualitat'); };

  const termes = norm(q).split(/\s+/).filter(t => t.length > 1);
  // Puntua: cal que hi siguin tots els termes; el títol pesa més que el resum i el resum més que el cos
  const puntua = (camps) => {
    let total = 0;
    for (const t of termes) {
      let millor = 0;
      for (const [valor, pes] of camps) if (valor.includes(t)) millor = Math.max(millor, pes);
      if (!millor) return 0;
      total += millor;
    }
    return total;
  };

  const resultats = [];
  if (termes.length) {
    Object.values(window.ARTICLES || {}).forEach(a => {
      const s = puntua([[norm(a.t), 6], [norm(a.ex), 3], [norm([a.et, ...(a.cats || []), a.autor].join(' ')), 3], [norm(text(a.html)), 1]]);
      if (s) resultats.push({ tipus: 'noticies', s, ordre: a.d, href: `noticia.html?id=${a.id}`, img: a.img, et: a.et || 'Notícia', cls: classeSec(a.et),
        t: text(a.t), ex: text(a.ex).slice(0, 170), meta: [dataLlarga(a.d), a.autor].filter(Boolean).join(' · ') });
    });
    (window.ACTES || []).forEach(a => {
      const s = puntua([[norm(a.t), 6], [norm([a.c, a.l, a.org].join(' ')), 3], [norm(a.desc), 1]]);
      if (!s) return;
      const fi = a.df || a.d, futur = fi >= AVUI;
      resultats.push({ tipus: 'agenda', s: s + (futur ? 4 : 0), ordre: futur ? 'z' + (99999999 - Number(a.d.replace(/-/g, ''))) : a.d, href: `acte.html?id=${encodeURIComponent(a.id)}`, img: a.img, et: futur ? 'Agenda' : 'Agenda · ja ha passat', cls: 'sec-agenda',
        t: a.t, ex: String(a.desc || '').slice(0, 170), meta: [dataLlarga(a.d) + (a.totDia ? '' : ` · ${a.h}`), a.l].filter(Boolean).join(' · ') });
    });
    (window.DIRECTORI || []).forEach(e => {
      const s = puntua([[norm(e.nom), 6], [norm((e.et || []).join(' ') + ' ' + e.ad), 3], [norm((e.fan || []).join(' ')), 2]]);
      if (s) resultats.push({ tipus: 'entitats', s, ordre: '', href: `entitats.html?e=${slug(e.nom)}`, et: e.t === 'q' ? 'Equipament' : 'Entitat', cls: 'sec-sagrerencs',
        t: e.nom, ex: (e.fan || []).join('. ').slice(0, 170), meta: e.ad || '' });
    });
    (window.REVISTES || []).forEach(r => {
      const s = puntua([[norm(`tota la sagrera revista ${r.num} ${r.mes} ${r.any}`), 4]]);
      if (s) resultats.push({ tipus: 'revista', s, ordre: String(r.num).padStart(4, '0'), href: r.pdf || 'revista.html', extern: !!r.pdf, et: 'Revista', cls: 'sec-revista',
        t: `Tota la Sagrera, número ${r.num}`, ex: r.pdf ? 'Revista en paper de l’Associació de Veïns i Veïnes de la Sagrera (PDF).' : 'Pendent de digitalització.', meta: `${r.mes} ${r.any}` });
    });
  }
  resultats.sort((a, b) => b.s - a.s || String(b.ordre).localeCompare(String(a.ordre)));

  const NOMS = { totes: 'Totes', noticies: 'Notícies', agenda: 'Agenda', entitats: 'Entitats', revista: 'Revista' };
  const compte = k => k === 'totes' ? resultats.length : resultats.filter(r => r.tipus === k).length;
  const vistos = filtre === 'totes' ? resultats : resultats.filter(r => r.tipus === filtre);
  const pagines = Math.max(1, Math.ceil(vistos.length / PER_PAGINA));
  const pag = Math.min(pagina, pagines);
  const enllac = (canvis) => { const n = new URLSearchParams({ q, f: filtre, p: pag, ...canvis }); if (n.get('f') === 'totes') n.delete('f'); if (n.get('p') === '1') n.delete('p'); return 'cerca.html?' + n; };

  // Ressaltat: tolerant amb accents (comerc troba «comerç»)
  const ressalta = s => {
    let h = esc(s);
    if (!termes.length) return h;
    const classe = c => ({ a: '[aàá]', e: '[eèé]', i: '[iíï]', o: '[oòó]', u: '[uúü]', c: '[cç]', n: '[nñ]' }[c] || c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp('(' + termes.map(t => [...t].map(classe).join('')).join('|') + ')', 'gi');
    return h.replace(re, '<mark>$1</mark>');
  };

  const input = document.getElementById('q-gran');
  input.value = q;
  const meta = document.getElementById('cerca-recompte');
  const filtres = document.getElementById('cerca-filtres');
  const llista = document.getElementById('resultats');

  if (!termes.length) {
    meta.innerHTML = 'Escriu què busques: notícies, activitats, entitats o números de la revista.';
    filtres.hidden = true;
    llista.innerHTML = `<div class="cerca-buida"><p>Per exemple:</p><p class="xips">${['Pegaso', 'refugi', 'Meridiana', 'comerç', 'teatre', 'Tota la Sagrera 210'].map(e => `<a class="xip" href="cerca.html?q=${encodeURIComponent(e)}">${e}</a>`).join('')}</p></div>`;
    input.focus();
    return;
  }

  document.title = `«${q}» · Cerca · La Sagrerina`;
  meta.innerHTML = `<b>${resultats.length} ${resultats.length === 1 ? 'resultat' : 'resultats'}</b> per a «${esc(q)}»`;
  filtres.innerHTML = '<h2>Tipus</h2>' + Object.keys(NOMS).map(k => {
    const n = compte(k);
    return `<a class="filtre-cerca" href="${enllac({ f: k, p: 1 })}"${k === filtre ? ' aria-current="true"' : ''}><span>${NOMS[k]}</span><span>${n}</span></a>`;
  }).join('');

  if (!vistos.length) {
    llista.innerHTML = `<div class="cerca-buida" role="status"><p><b>No hem trobat cap resultat per a «${esc(q)}»${filtre !== 'totes' ? ` a ${NOMS[filtre]}` : ''}.</b></p>
      <p class="xips">${filtre !== 'totes' ? `<a class="xip" href="${enllac({ f: 'totes', p: 1 })}">Treu els filtres</a>` : ''}<a class="xip" href="agenda.html">Consulta l'agenda</a><a class="xip" href="index.html">Torna a la portada</a></p></div>`;
    return;
  }

  const tros = vistos.slice((pag - 1) * PER_PAGINA, pag * PER_PAGINA);
  llista.innerHTML = tros.map(r => `<article class="resultat ${r.cls}"><a href="${esc(r.href)}"${r.extern ? ' target="_blank" rel="noopener"' : ''} style="display:contents">
      ${r.img ? `<img class="foto" loading="lazy" src="${esc(r.img)}" alt="">` : '<span class="foto resultat-sense-foto" aria-hidden="true"></span>'}
      <div><span class="etiqueta">${esc(r.et)}</span><h3>${ressalta(r.t)}</h3>${r.ex ? `<p>${ressalta(r.ex)}${r.ex.length >= 170 ? '…' : ''}</p>` : ''}<p class="meta">${esc(r.meta)}</p></div></a></article>`).join('')
    + (pagines > 1 ? `<nav class="paginacio" aria-label="Pàgines">${pag > 1 ? `<a href="${enllac({ p: pag - 1 })}">← Anterior</a>` : ''}${Array.from({ length: pagines }, (_, i) => i + 1).map(n => n === pag ? `<span aria-current="page">${n}</span>` : `<a href="${enllac({ p: n })}">${n}</a>`).join('')}${pag < pagines ? `<a href="${enllac({ p: pag + 1 })}">Següent →</a>` : ''}</nav>` : '');
})();
