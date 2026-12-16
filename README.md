# 🎬 PICKaMOVIE

> Práctica de **Lenguajes de Marcas** · HTML generado en el navegador a partir de XML

![HTML](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![XML](https://img.shields.io/badge/XML-FF6600?style=flat)

---

## 📋 Descripción

**PICKaMOVIE** es una web de recomendaciones cinematográficas desarrollada como práctica de la asignatura de **Lenguajes de Marcas**. El proyecto tiene como eje central un **documento XML como fuente de datos**, a partir del cual se genera una interfaz vistosa y funcional. La primera versión hacía esa transformación con **XSLT 1.0**; la actual la hace con **JavaScript** (ver [Cambios](#-cambios-de-xslt-a-javascript)).

El prototipo del diseño fue reañizado en **Figma** antes de su implementación.

---

## 🔄 Cambios: de XSLT a JavaScript

### Motivo

Los navegadores están retirando el soporte nativo de XSLT, tanto la instrucción `<?xml-stylesheet type="text/xsl" ?>` como `XSLTProcessor`. Chrome lo desactivó en su versión estable con [Chrome 158 (17 de noviembre de 2026)](https://developer.chrome.com/docs/web-platform/deprecating-xslt), por motivos de seguridad de la librería que lo implementaba, y Firefox y WebKit han indicado que también piensan retirarlo. Sin ese soporte, la página original dejaba de mostrarse.

### Qué ha cambiado

| Antes | Ahora |
|---|---|
| `index.html` redirigía al XML | `index.html` contiene la página completa |
| `pickamovie.xslt` generaba el HTML | `main.js` lee el XML con `fetch` y `DOMParser` |
| La tarjeta de película se repetía cuatro veces | Una sola plantilla `<template>` |
| `xsl:for-each`, `xsl:sort` y predicados XPath | `map`, `filter`, `toSorted` y `slice` |
| Cifras calculadas con XPath | Cifras calculadas en JavaScript |
| Entidades de género declaradas en el DTD | Declaradas en el propio XML, porque `DOMParser` no carga DTD externos |

El diseño, los estilos y los datos de las películas no cambian. La versión con XSLT sigue disponible en el historial de Git (commit `04e9e3a`).

---

## 🎯 Objetivo de la práctica

El foco principal es demostrar el dominio de:

- **Estructuración de datos en XML** y su validación mediante **DTD**
- **Transformación del XML en HTML** (originalmente con XSLT y XPath, ahora con JavaScript y el DOM)
- Navegación, filtrado, ordenación y cálculos sobre los datos
- Presentación visual del resultado con **CSS moderno** y **JavaScript**

---

## 🗂️ Estructura del proyecto

```
src/
├── assets/
│   ├── fonts/          # Tipografía Be Vietnam Pro + iconos propios (pickamovie)
│   └── img/            # Favicon, apple-touch-icon, fondo, sprite SVG de iconos
├── css/
│   ├── global.css      # Estilos globales con variables CSS
│   └── josh-reset.css  # Reset CSS de Josh Comeau
├── data/
│   ├── pickamovie.dtd  # Definición de tipo de documento (validación)
│   └── pickamovie.xml  # Base de datos de películas
├── index.html          # Página y plantilla de la tarjeta
└── main.js             # Lectura del XML, pintado, Swiper, YouTube API y filtros
```

---

## ⚙️ Tecnologías utilizadas

| Tecnología             | Uso                                                 |
| ---------------------- | --------------------------------------------------- |
| **XML**                | Almacén de datos estructurado de películas          |
| **DTD** | Validación de la estructura del XML |
| **HTML5** | Estructura de la página y `<template>` de la tarjeta |
| **CSS3**               | Diseño visual con custom properties, grid, flexbox  |
| **JavaScript** | Lectura del XML, generación del HTML e interactividad |
| **Swiper.js**          | Carruseles responsivos de películas                 |
| **Motion.js**          | Animaciones de entrada                              |
| **YouTube IFrame API** | Reproducción de trailers embebidos                  |
| **Figma**              | Diseño visual previo                                |

---

## ✨ Funcionalidades

- **Sección "El crítico recomienda"** → listado completo de películas del XML generado desde JavaScript
- **Sección "Novedades"** → las 15 películas más recientes, ordenadas por año
- **Sección "Géneros"** → filtrado interactivo por categoría mediante botones + JS
- **Reproductor de trailers** en pseudo-pantalla completa con controles personalizados (play, mute, avance/retroceso, barra de progreso)
- **Carteles TMDB**: se muestran los carteles originales directamente desde The Movie Database
- **Estadísticas calculadas a partir del XML**: puntuación media, total de películas analizadas, porcentaje de películas con nota > 8
- Diseño **responsive** adaptado a móvil y tablet
- Fuente tipográfica de Google Fonts **Be Vietnam Pro** e iconos propios mediante `@font-face`

---

## 🔑 Fragmentos destacados

### Lectura del XML

```js
const respuesta = await fetch("data/pickamovie.xml");
const xml = new DOMParser().parseFromString(await respuesta.text(), "application/xml");
```

### Ordenación por año (Novedades)

```js
peliculas.toSorted((a, b) => b.anio - a.anio).slice(0, 15);
```

### Filtrado de películas con nota >= 8 + ordenación descendente

```js
peliculas.filter((p) => Number(p.nota) >= 8).toSorted((a, b) => b.nota - a.nota);
```

---

## 🚀 Ejecución en local

```bash
pnpm install
pnpm dev
```

La página queda en `http://localhost:1234`. Hace falta un servidor: abriendo `index.html` con doble clic, el navegador no permite leer el XML.

---

## 📐 Diseño

El diseño fue creado en **Figma** antes de la implementación, siguiendo una estética oscura con acento en verde menta (`#cfffe2`). Se emplean variables CSS para mantener consistencia cromática y tipográfica en todo el proyecto.

---

## 👤 Autor

Desarrollado por **[Viturico](https://github.com/Viturico)** como práctica de Lenguajes de Marcas.

---

<p align="center">
  🎬 &nbsp;<strong>PICKaMOVIE</strong> · una marca <em>Literal WD</em>&nbsp; 😁
</p>
