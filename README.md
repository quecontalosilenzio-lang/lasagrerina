# La Sagrerina · rediseño

Rediseño desde cero de [lasagrerina.com](https://lasagrerina.com/), el diario digital de proximidad de la Sagrera (Sant Andreu, Barcelona), hecho por la comisión de la AVV de la Sagrera.

Este repositorio contiene, por ahora, el **prototipo visual** en HTML, CSS y JavaScript sin dependencias. Servirá de base para el tema de WordPress que irá alojado en un VPS.

## Ver el prototipo

Abre `prototip/index.html` en el navegador (no hace falta servidor) o la versión publicada en GitHub Pages.

| Página | Archivo |
|---|---|
| Portada | `index.html` |
| Noticia (con versión para imprimir) | `noticia.html` |
| Agenda: lista, semana, mes y mapa | `agenda.html` · `?v=setmana` · `?v=mes` · `?v=mapa` |
| Ficha de un acto | `acte.html?id=concert-flamenc-12-12` |
| Formulario para entidades | `proposa-acte.html` |
| «Què faig?»: plans para deslizar | `plans.html` · `?moment=cap` |
| Concurso «Quant saps de la Sagrera?» | `concurs.html` |
| Ruta «Passeig per la història» | `ruta.html` |
| Hojear *Tota la Sagrera* | `revista.html#fulleja-215` |
| Sección (Actualitat, L'article, Comerç) | `seccio.html` · `?s=opinio` · `?s=comerc` |
| Sagrerencs (mosaico de retratos) | `sagrerencs.html` |
| Historia (línea del tiempo) | `historia.html` |
| Hemeroteca de *Tota la Sagrera* | `revista.html` |
| Qui som y bases de estilo | `qui-som.html` |
| Buscador | `cerca.html?q=Pegaso` |
| Donativos | `suport.html` |
| Guía de estilo | `guia.html` |
| Plantilla de imagen para compartir | `og.html` |
| Error 404 | `404.html` |

Parámetros útiles: `?sense-carrega` (sin pantalla de carga), `?temporada=nadal|santjordi|festamajor|cap` (cabecera de temporada), `?ara=17:45` (simula la hora para ver los avisos «Ara mateix»).

## Línea visual

- **Logo original** de La Sagrerina (isotipo de la Sagrerina + «LaSagrerina.com · Diari independent de La Sagrera»), en sus colores: marrón `#403418` y teja `#bc3c10`. Texto en Fira Sans, como el original. En modo oscuro el isotipo pasa a crema.
- **Panot de flor** como separador, esquina de la foto principal, huecos de carga de las fotos y fondo del bloque de apoyo.
- **Un color por sección**: Actualitat azul · Agenda amarillo taxi · Història sepia · L'article teja · Comerç verde · Sagrerencs morado · Revista naranja de *Tota la Sagrera*.
- **Composición de periódico**: cabecera con número, filetes, breves, capitulares, firmas con avatar.
- **Iconos propios** de línea para cada categoría de la agenda (castellers para Tradicions, máscaras para Teatre…) e ilustraciones del barrio (Torre, pont de Bac de Roda, Mercat de Felip II, Pegaso).
- **Cabecera de temporada**: Sant Jordi (rosa), Festa Major (banderines y cinta de programa de fiestas), Navidad (solo cambia el lema).
- **Menú desplegable** con las últimas de cada sección, avisos **«Nou»** y **«Ara mateix»**, infografía electoral con la paleta validada (daltonismo y contraste) y tabla de datos.
- **Favicon, icono de app y manifiesto**, e **imagen para compartir** generada desde `og.html`.
- **Modo oscuro** cálido (fotos atenuadas), responsive, accesible y **versión para imprimir** la noticia como página de periódico.
- **Ilustraciones a plumilla** (trazo irregular y rayado) y **silueta real del barrio** en el pie: Torre, Pegaso, Mercat de Felip II, pont de Bac de Roda y estación.
- **Portadas tipográficas** automáticas para las fotos con texto incrustado, **créditos de foto**, fechas destacadas.
- **Intro** de unos 2 segundos con el logotipo sobre el panot (solo la primera visita), **transiciones suaves** entre páginas y apariciones al hacer scroll.
- **Barra inferior en el móvil** (Inici, Agenda, Cerca, Suport) y menú hamburguesa a pantalla completa.
- **Espacios de anuncio** «El teu anunci aquí»: discretos, con la etiqueta «Publicitat», sin ventanas emergentes ni animaciones y nunca dentro del texto de un artículo.

## Agenda

- **Atajos**: Avui · Demà · Aquest cap de setmana · Aquesta setmana · Tot el mes. **Destacats** con los carteles y **En curs** para exposiciones de varios días.
- **Cuatro vistas**: lista por días (hora con barra de duración, icono, etiquetas Gratuït / Famílies / Cal inscripció / repetición), **semana** (mañana, tarde, noche), **mes** (iconos por día, barras de actos largos y panel lateral del día) y **mapa** ilustrado con los locales.
- **Filtros combinables** (categoría, franja, gratuito, familias, sin inscripción, lugar) y **buscador**; todo queda en la URL y se puede compartir.
- **Ficha de cada acto** con cartel, datos prácticos, añadir al calendario (Google o .ics), compartir por WhatsApp, cómo llegar, mapa, «El mateix dia», «Altres actes de l'entitat» y marcado schema.org/Event para Google.
- **Calendarios descargables** (.ics con zona Europe/Madrid): toda la agenda, una categoría o la selección filtrada.
- **Formulario para entidades** por pasos con vista previa en directo.
- **Portada**: bloque «Avui / Aquest cap de setmana / I més endavant / En curs».
- Datos reales de lasagrerina.com (finales de noviembre 2026 – enero 2027). Las horas con desfase de 12 h de la web actual se corrigen con la hora que dice la propia descripción del acto.

## Interactivos

- **Què faig?** (`plans.js`): tarjetas de la agenda para deslizar (derecha «M'interessa», izquierda «Passo», arriba «Comparteix»), con botones, teclado y deshacer. Aprende: si pasas dos planes de un tipo, los demás de ese tipo van al final. Al acabar, itinerario con choques de horario, .ics y envío por WhatsApp. Se guarda en el móvil, sin registro.
- **Concurso** (`concurs.js`): 10 preguntas al azar de 11, con datos comprobados en los artículos; cada respuesta enlaza al artículo. Resultado para compartir y récord.
- **Ruta** (`ruta.js`): las 10 paradas de «Els dijous d'estiu» (direcciones de los artículos, geolocalizadas con OpenStreetMap), mapa Leaflet con el tono de la casa, paso a paso, «Com arribar-hi», paradas visitadas y aviso al acercarse (si se da permiso de ubicación).
- **Visor de la revista** (`revista-visor.js`): el núm. 215 en 32 páginas (las dobles del PDF se separan); en escritorio, doble página con giro 3D; en móvil, página a página deslizando. En la web definitiva las imágenes se generarán al subir cada PDF.
- **Tablón**: al pulsar un cartel se arranca una tira (animación) antes de abrir el aviso.

## App (PWA) para iOS y Android

- **Instalable**: manifiesto con iconos (también *maskable* para Android), accesos directos (Avui, Cap de setmana, Cerca) y pantallas de arranque para iPhone y iPad.
- **Android/Chrome**: botón «Instal·la-la» en el pie y una tarjeta discreta en el móvil (se puede cerrar y no vuelve a salir).
- **iOS/iPadOS**: Safari no permite el botón; la tarjeta explica «Compartir → Afegeix a la pantalla d'inici».
- **Sin conexión**: el *service worker* (`sw.js`) guarda las páginas y las fotos ya vistas; si no hay red y la página no se ha visitado, sale `sense-connexio.html`.
- Abierta como app, se oculta la franja superior y se respetan la muesca y la barra inferior del móvil.
- Solo funciona por **https** (GitHub Pages o el VPS); abriendo los archivos en local no se activa.

## Pautas para quien publica

- **Fotos limpias**: subir la foto sin texto encima. El titular y la sección los pone la web.
- Foto destacada horizontal, mínimo 1600 px de ancho.
- Rellenar siempre: titular, entradilla, sección, foto destacada con pie y texto alternativo.

## Pendiente / provisional

- **Logo en vectorial**: solo existe en PNG (el isotipo más grande es de 512 px, ampliado). Hay que pedir el original en SVG o AI.
- Fotos cargadas desde la web actual; fuentes de Google Fonts (en producción, autoalojadas por el RGPD).
- Horas de la agenda corregidas suponiendo un desfase de 12 horas en la web actual: confirmar.
- Fechas de la Festa Major (ahora del 7 al 17 de noviembre) a confirmar cada año en `comuns.js`.
- Retratos del equipo en «Qui som»: dibujos genéricos provisionales.
- Datos pendientes: código Bizum, número de personas que apoyan, PDF de los números 184 y 186 de la revista (los enlaces actuales están rotos).
- Textos de relleno en las columnas El Safareig y La Sagrera es mou per les lletres.
- Buscador, formularios y paginación sin funcionalidad real.

## Próximos pasos

1. Validar el diseño con la AVV.
2. VPS (Docker: Caddy, PHP-FPM, MariaDB, Redis) con copias de seguridad fuera del servidor.
3. Tema de bloques de WordPress a partir de este prototipo.
4. Migración de las 1.121 entradas con redirecciones 301.
5. Textos legales propios de la AVV.
