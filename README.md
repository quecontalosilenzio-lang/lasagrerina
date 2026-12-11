# La Sagrerina · rediseño

Rediseño desde cero de [lasagrerina.com](https://lasagrerina.com/), el diario digital de proximidad de la Sagrera (Sant Andreu, Barcelona), hecho por la comisión de la AVV de la Sagrera.

Este repositorio contiene, por ahora, el **prototipo visual** en HTML, CSS y JavaScript sin dependencias. Servirá de base para el tema de WordPress que irá alojado en un VPS.

## Ver el prototipo

Abre `prototip/index.html` en el navegador. No hace falta servidor.

| Página | Archivo |
|---|---|
| Portada | `prototip/index.html` |
| Noticia | `prototip/noticia.html` |
| Agenda (lista y calendario) | `prototip/agenda.html` · `agenda.html#calendari` |
| Error 404 | `prototip/404.html` |

Añadir `?sense-carrega` a la URL salta la pantalla de carga (útil para capturas).

## Línea visual

- **Identidad de barrio barcelonés**: logotipo con la silueta de la Torre de la Sagrera, nombre en Fraunces con los ejes *SOFT* y *WONK* (aire de rótulo de comercio antiguo).
- **Panot de flor** (la baldosa de las aceras de Barcelona) como separador, esquina de la foto principal, fondo del bloque de apoyo y pantalla de carga.
- **Un color por sección**: Actualitat azul · Agenda amarillo taxi · Història sepia · L'article teja · Comerç verde · Sagrerencs morado.
- **Composición de periódico**: cabecera con número y fecha, filetes entre columnas, noticia a dos columnas, breves, capitulares.
- **Fotos con tratamiento común** (tono cálido y mismo recorte). Historia en sepia que recupera el color al pasar por encima.
- **Ilustraciones de línea** del barrio (Torre, pont de Bac de Roda, Mercat de Felip II, camión Pegaso) para secciones sin foto, la agenda vacía y la 404.
- **Detalles**: etiquetas como recortes de papel, columnas con sello, hojas de calendario que se «arrancan», teletipo «Avui al barri», textura de papel.
- **Modo oscuro** automático o manual («tinta y taxi»).
- Responsive (móvil primero en agenda y tarjetas), accesible (contraste, `alt`, foco visible, `prefers-reduced-motion`).

## Pautas para quien publica

- **Fotos limpias**: subir la foto sin texto encima. El titular y la sección los pone la web.
- Foto destacada horizontal, mínimo 1600 px de ancho.
- Rellenar siempre: titular, entradilla, sección, foto destacada con pie y texto alternativo.

## Pendiente / provisional

- Las fotos se cargan desde la web actual. Las fuentes vienen de Google Fonts: en producción irán autoalojadas (RGPD).
- Las horas de la agenda que la web actual muestra de madrugada (4:00, 5:30, 7:00) se han pasado a la tarde, suponiendo un desfase de 12 horas. Hay que confirmarlo.
- Textos de relleno: las descripciones de El Safareig y de La Sagrera es mou per les lletres, y el código Bizum («0000»).
- Buscador, formularios y enlaces internos sin funcionalidad real.

## Próximos pasos

1. Validar el diseño con la AVV.
2. VPS (Docker: Caddy, PHP-FPM, MariaDB, Redis) con copias de seguridad fuera del servidor.
3. Tema de bloques de WordPress a partir de este prototipo.
4. Migración de las 1.121 entradas con redirecciones 301.
5. Textos legales propios de la AVV.
