/* LaSagrerina.com · service worker
   - Pàgines: primer la xarxa (sempre el més nou) i, si no n'hi ha, la còpia desada o la pàgina «sense connexió».
   - Estils, scripts i icones: desats en instal·lar, s'actualitzen en segon pla.
   - Fotos i tipografies: es desen a mesura que es veuen (fins a un límit), per poder llegir sense connexió. */
const VERSIO = 'sagrerina-v13';
const NUCLI = `${VERSIO}-nucli`;
const FOTOS = `${VERSIO}-fotos`;
const MAX_FOTOS = 150;

const PRECARREGA = [
  './', 'index.html', 'noticia.html', 'agenda.html', 'acte.html', 'seccio.html', 'historia.html', 'sagrerencs.html',
  'revista.html', 'qui-som.html', 'cerca.html', 'suport.html', 'proposa-acte.html', 'sense-connexio.html', '404.html',
  'estil.css', 'comuns.js', 'app.js', 'agenda.js', 'agenda-dades.js', 'revistes-dades.js', 'articles-dades.js', 'noticia.js', 'arxiu.js', 'plans.js', 'concurs.js', 'ruta.js', 'revista-visor.js', 'plans.html', 'concurs.html', 'ruta.html', 'manifest.webmanifest', 'entitats.html', 'entitats.js', 'directori-dades.js', 'cerca.js', 'img/sagrerina-logo-color.svg',
  'img/favicon.ico', 'img/icona-32.png', 'img/icona-180.png', 'img/icona-192.png', 'img/icona-512.png', 'img/tota-sagrera.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(NUCLI).then(c => c.addAll(PRECARREGA)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(claus => Promise.all(claus.filter(k => !k.startsWith(VERSIO)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function retalla(nom, max) {
  const c = await caches.open(nom);
  const claus = await c.keys();
  for (let i = 0; i < claus.length - max; i++) await c.delete(claus[i]);
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Pàgines HTML: xarxa primer
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(r => { const copia = r.clone(); caches.open(NUCLI).then(c => c.put(req, copia)); return r; })
        .catch(async () => (await caches.match(req, { ignoreSearch: true })) || caches.match('sense-connexio.html'))
    );
    return;
  }

  // Fotos (de la web actual) i tipografies: memòria primer, xarxa si no hi són
  if (req.destination === 'image' || req.destination === 'font' || url.hostname.endsWith('gstatic.com')) {
    e.respondWith(
      caches.match(req).then(desat => desat || fetch(req).then(r => {
        if (r.ok || r.type === 'opaque') {
          const copia = r.clone();
          caches.open(FOTOS).then(c => c.put(req, copia)).then(() => retalla(FOTOS, MAX_FOTOS));
        }
        return r;
      }).catch(() => desat))
    );
    return;
  }

  // Estils, scripts, fulls de tipografies i Leaflet (mapes): es dona el desat i s'actualitza en segon pla.
  // Sense connexió, si Leaflet no és a la memòria, les pàgines mostren un avís amb l'adreça en lloc del mapa.
  if (url.origin === location.origin || url.hostname === 'fonts.googleapis.com' || url.hostname === 'unpkg.com') {
    e.respondWith(
      caches.match(req).then(desat => {
        const xarxa = fetch(req).then(r => {
          if (r.ok || r.type === 'opaque') { const copia = r.clone(); caches.open(NUCLI).then(c => c.put(req, copia)); }
          return r;
        }).catch(() => desat);
        return desat || xarxa;
      })
    );
  }
});
