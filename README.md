# La Sagrerina · rediseño

Rediseño desde cero de [lasagrerina.com](https://lasagrerina.com/), el diario digital de proximidad de la Sagrera (Sant Andreu, Barcelona), hecho por la comisión de la AVV de la Sagrera.

Este repositorio contiene, por ahora, el **prototipo visual** en HTML, CSS y JavaScript sin dependencias. Servirá de base para el tema de WordPress que irá alojado en un VPS.

## Ver el prototipo

Abre `prototip/index.html` en el navegador (no hace falta servidor) o la versión publicada en GitHub Pages.

| Página | Archivo |
|---|---|
| Portada | `index.html` |
| Noticia (con versión para imprimir) | `noticia.html` |
| Agenda (lista y calendario) | `agenda.html` · `agenda.html#calendari` |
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
