# Dactilar · Contexto e historial del proyecto

Rediseño con movimiento de [dactilar.agency](https://dactilar.agency/), segundo proyecto de portafolio (el primero fue *Sin rastro*). Hecho con películas y clips generados en **Higgsfield**, en Vite + React.

- **En vivo:** https://ivanurquiola.github.io/dactilar-motion/
- **Repositorio:** https://github.com/ivanurquiola/dactilar-motion (rama `main`; la web publicada está en `gh-pages`)
- **Carpeta local:** `Documents/jonathan/2 proyectos 3D/dactilar-motion`

---

## Decisiones del cliente (respetarlas)

| Tema | Decisión |
|---|---|
| Idioma | Todo en **inglés** |
| Fundador | Se quitó a Javier por completo (foto, nombre, tarjeta de CEO); solo queda el texto del equipo |
| Marca | Se conservan los colores (#660099, #5d0888, #20124d, degradado naranja→rosa, amarillo #ffcc33) y las fuentes (Poppins y Bebas Neue) |
| Contacto | **Datos falsos de ejemplo**, nunca los de la agencia real. Se editan en `src/components/contact-data.ts` |
| Menú | Siempre visible, sin tener que hacer clic: links en el encabezado más una barra flotante que aparece al subir |
| Teléfono | Todo optimizado para teléfono; cada cambio se revisa a 390 px |
| Huella | Al cliente le encanta el acercamiento a la huella del inicio: **no tocarlo** |
| Calles | Los puntos de luz (carros) solo en la vista aérea de la ciudad; a nivel de calle, nada de puntitos |
| Calidad | En PC todo debe verse nítido: videos e imágenes en 1080p real (escalados con IA) |
| 3D | Movimiento sutil, sin efectos de brillo o cursor exagerados |

---

## Estructura de la web

1. **Pantalla de carga:** huella que se dibuja con el progreso real de la carga (máximo 4.5 s) y sale con un círculo.
2. **Película principal** (`src/scenes.ts`), en 3 capítulos que avanzan con el scroll:
   - `hero-01-hd`: *Strategies that make an impact*. Dardos contra la huella de neón.
   - `hero-02-hd`: *Every brand leaves a print*. La cámara entra en las crestas.
   - `city-hd`: *We unlock the digital world*. Las crestas se vuelven una ciudad, con carros de luz en las calles; luego la cámara baja y corre por la autopista (scroll 3.6).
3. **Franja animada** con los servicios.
4. **Servicios** (*A full marketing department at your service*): riel horizontal fijo en PC y carrusel deslizable en teléfono, con 4 videos en loop (`assets/loops/*-hd`).
5. **Portafolio** (*The footprints we've helped shape*): carrete fijo; cada caso se abre con un círculo en PC y deslizándose en teléfono, con contadores. Imágenes WebP en 800, 1400 y 2200 px.
6. **Impacto:** globo de puntos en canvas, con arcos desde Ciudad de México.
7. **About:** manifiesto cuyas palabras se iluminan con el scroll.
8. **Cierre:** película del dardo en el centro de la huella (`mark-hd`) y formulario que abre el correo (mailto).

---

## Comandos

```bash
npm install
npm run dev            # local
npm run deploy         # compila y publica en GitHub Pages (rama gh-pages)
npm run build:cpanel   # versión para hosting cPanel en dist-cpanel/ (rutas relativas + .htaccess)
```

### Entrega para cPanel

- Se genera con `npm run build:cpanel`; el ZIP se arma a partir de `dist-cpanel/`.
- En `entrega/` (carpeta fuera de git) quedan `dactilar-web-cpanel.zip` (unos 38 MB) e `INSTRUCCIONES-CPANEL.txt`, el paso a paso para el compañero que lo sube al hosting.
- El `.htaccess` está en `deploy/htaccess-cpanel`.
- Si cambian los datos de contacto u otra cosa, hay que regenerar el ZIP.

---

## Cómo se hicieron los videos (Higgsfield)

- **Película principal:** Seedance 2.5, 15 s, 361 cuadros (job `9482058d…`), escalada a 1080p.
- **Vuelo por la autopista:** extensión de Seedance de 8 s a partir de la película principal (job `35780579…`), escalada a 1080p.
- **Cierre del dardo** (job `17d692c4…`) y loops de servicios: seal `f357ddf4…`, dart `081571e3…`, lens `3f467472…`, social `24604016…`. Todos escalados a 1080p.
- **Imágenes del portafolio:** GPT Image, escaladas a 4K.
- **Escalado:** videos con `upscale_video` (bytedance, preset aigc, 1080p, unos 3 créditos cada 15 s); imágenes con `upscale_image` (4K, 2 créditos).
- **Archivos originales:** en `raw/` (no está en git). Ahí también están las versiones 1080p (`v-*-1080.mp4`).

### Carros de luz en la ciudad

Los carros de los videos de IA quedan "pintados" sobre la carretera: aunque la cámara se mueva, se ven quietos. Se probaron dos extensiones de tráfico (unos 126 créditos) y en ambas los carros casi no se movían.

La solución fue `tools/bake-car-lights.py`, que pinta los carros directamente en el video:

- Detecta las calles en cada cuadro (brillo, saturación y dirección de la calle con un tensor de estructura).
- Sigue la cámara con flujo óptico (Farneback).
- Mueve unos 650 carros de luz por las calles, en ambos sentidos, con faros blancos y luces traseras rojas y naranjas.
- Al llegar al nivel de la calle, los carros se desvanecen.

```bash
python tools/bake-car-lights.py raw/v-hero-1080.mp4 raw/v-fly-1080.mp4 raw/city-cars-1080.mp4
```

Después se codifica `city-hd` en dos versiones:

- **PC:** 1920×1080, crf 30, unos 8.7 MB.
- **Teléfono:** recorte vertical de 486×648, todos los cuadros clave, unos 2.9 MB.

### Recetas de codificación (ffmpeg)

- **Videos que avanzan con el scroll, en PC:** 1920×1080, `-crf 23` (la ciudad usa 30), `-g 6` a `-g 16`, `-movflags +faststart`.
- **Videos que avanzan con el scroll, en teléfono:** recorte vertical, `crop=810:1080:555:0` (el dardo usa x=536), escalado a 540×720, `-g 1` (cada cuadro es clave, para que el scroll no se trabe), `-crf 28` a 32.
- **Loops:** 960 px en PC (crf 24) y 540 px en teléfono (crf 28). El póster es WebP.
- **Caché:** cuando cambia un video, se cambia el nombre del archivo para que el navegador no muestre el viejo.

---

## Rendimiento en teléfono

- Cada video tiene su versión para teléfono, más chica, con todos los cuadros clave.
- Los videos se cargan solo cerca de la pantalla y se reproducen solo mientras se ven.
- Sin blur, grano ni modos de mezcla. Las animaciones usan solo transform y opacity. Las alturas usan `svh`.
- El globo dibuja menos puntos y va a 30 fps en teléfono, y se pausa fuera de la pantalla.
- Se respeta `prefers-reduced-motion`.

---

## Historial de rondas

1. **Primera versión:** loader, película en 3 capítulos, servicios, portafolio, globo, manifiesto, cierre y formulario. Sin Javier, en inglés.
2. **Segunda ronda:** movimiento en las calles (primera extensión), un portafolio nuevo tipo carrete, letras más chicas y menos texto, datos de contacto falsos, menú animado.
3. **Publicación:** el repositorio se hizo público, GitHub Pages quedó activo y el menú quedó siempre desplegado.
4. **Cuarta ronda:** segunda extensión de tráfico. Seguía viéndose quieta.
5. **Quinta ronda:** extensión con la cámara volando por la autopista. Primera mejora de nitidez: películas a 1600 px y portafolio escalado a 4K.
6. **Sexta ronda:**
   - Carros de luz pintados con código, solo en la vista aérea.
   - Bajada más lenta en la ciudad.
   - **Todo escalado a 1080p real**, con el portafolio en WebP adaptable.
   - Paquete para cPanel con instrucciones.

**Créditos de Higgsfield usados:** unos 360 en total, de los 4,219 iniciales.

---

## Pendientes y opcionales

- [ ] **Carros reales a nivel de calle:** una nueva extensión de Seedance del vuelo, unos 56 créditos, para que la calle dure 2 o 3 scrolls más con carros visibles. El cliente dijo "no por ahora".
- [ ] **Datos de contacto reales:** cuando el cliente los mande, cambiarlos en `src/components/contact-data.ts`, ejecutar `npm run deploy` y regenerar el ZIP de cPanel.
- [ ] **Etiquetas de los casos del portafolio:** las de Encabritados, The Melrose Garden y Chem Dry ("Brand & social", "Brand & digital", "Growth & performance") son de ejemplo y falta confirmarlas.
