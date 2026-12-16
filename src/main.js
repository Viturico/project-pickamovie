// Cargo la función animate() de Motion
// const { animate } = Motion;
// Elimino porque añadí la animacion de carga, animate() se carga en dentro de script en index.html

// Cargar la API de YouTube
var tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
var firstScriptTag = document.getElementsByTagName("script")[0];
firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

var player;
const contenedorVideo = document.getElementById("container-video");

function onYouTubeIframeAPIReady() {
  player = new YT.Player("video", {
    height: "1000",
    // Este primer ID es para la correcta construcción del reproductor
    videoId: "5xH0HfJHsaY",
    playerVars: {
      autoplay: 0,
      loop: 1,
      showinfo: 0,
      controls: 0,
      rel: 0,
      modestbranding: 1,
      enablejsapi: 1,
      fs: 1,
    },
    // Evento con la API para llamar a la función final(event) y cerrar el video cuando finalice
    events: {
      onStateChange: final,
    },
  });
}

function volver() {
  contenedorVideo.classList.remove("video-expandido");
  player.pauseVideo();
  document.getElementById("mi-progreso").style.width = 0;
  document.body.style.overflow = "scroll";
}

function final(event) {
  if (event.data == YT.PlayerState.ENDED) {
    volver();
  }
}

function iniciarBarraProgreso() {
  // Se comprueba la barra cada 100mls
  actualizadorBarra = setInterval(function () {
    // Se comprueba que el reproductor existe y está reproduciendo (Estado 1)
    if (player && player.getPlayerState() === 1) {
      // Se obtiene el tiempo actual y la duración total
      const tiempoActual = player.getCurrentTime();
      const duracionTotal = player.getDuration();

      // Se calcula el porcentaje
      const porcentaje = (tiempoActual / duracionTotal) * 100;

      // Se actualiza el ancho de la barra de progreso
      document.getElementById("mi-progreso").style.width = porcentaje + "%";
    }
  }, 100);
}

// Llamar a la funcion iniciarBarraProgreso() cuando se repoduzca el video

// Selecciono el botón
const retroceder = document.getElementById("retroceder");

// Añado acción al hacer clic
retroceder.addEventListener("click", function () {
  // El repoductor de YT está cargando?
  if (player) {
    // 1. Segundo exacto del video
    const segundoActual = player.getCurrentTime();

    // 2. Se ordena al reproductor que avance 5 segundos
    // El 'true' final le dice a YT que puede cargar más video por adelantado si lo necesita
    player.seekTo(segundoActual - 5, true);
  }
});

const avanzar = document.getElementById("avanzar");

avanzar.addEventListener("click", function () {
  if (player) {
    const segundoActual = player.getCurrentTime();
    player.seekTo(segundoActual + 5, true);
  }
});

const mute = document.getElementById("mute");

function toggleMute() {
  if (player.isMuted()) {
    player.unMute();
    mute.style.color = "color-mix(in srgb, var(--color-destacado) 50%, transparent)";
  } else {
    player.mute();
    mute.style.color = "var(--color-destacado)";
  }
}

mute.addEventListener("click", function () {
  if (player) {
    toggleMute();
  }
});

const pause = document.getElementById("pausa");

function togglePause() {
  if (player.getPlayerState() === 1) {
    player.pauseVideo();
    pause.style.color = "var(--color-destacado)";
  } else {
    player.playVideo();
    pause.style.color = "color-mix(in srgb, var(--color-destacado) 50%, transparent)";
  }
}

pause.addEventListener("click", function () {
  if (player) {
    togglePause();
  }
});

// ---------- Datos: se leen del XML y se pintan las tarjetas ----------

async function cargarPeliculas() {
  const respuesta = await fetch("data/pickamovie.xml");
  if (!respuesta.ok) {
    throw new Error(`No se pudo cargar el XML (${respuesta.status})`);
  }

  const xml = new DOMParser().parseFromString(await respuesta.text(), "application/xml");
  if (xml.querySelector("parsererror")) {
    throw new Error("El XML está mal formado");
  }

  return Array.from(xml.querySelectorAll("movies > movie"), (movie) => {
    const texto = (etiqueta) => movie.querySelector(etiqueta)?.textContent ?? "";
    const lista = (etiqueta) =>
      Array.from(movie.querySelectorAll(etiqueta), (nodo) => nodo.textContent);

    return {
      poster: movie.getAttribute("poster"),
      titulo: texto("title"),
      anio: texto("year"),
      director: texto("director"),
      resumen: texto("summary"),
      actores: lista("actor"),
      guion: lista("script"),
      foto: lista("photo"),
      musica: lista("music"),
      generos: lista("genre"),
      ytId: texto("ytId"),
      nota: texto("rating"),
    };
  });
}

function crearTarjeta(pelicula) {
  const plantilla = document.getElementById("plantilla-tarjeta");
  const tarjeta = plantilla.content.firstElementChild.cloneNode(true);
  const poner = (selector, valor) => {
    tarjeta.querySelector(selector).textContent = valor;
  };
  const enumerar = (nombres) => (nombres.length ? `${nombres.join(", ")}.` : "");

  poner(".puntuacion", pelicula.nota);
  poner(".movie-title", `${pelicula.titulo} (${pelicula.anio})`);
  poner(".truncar", pelicula.resumen);
  poner(".director", `${pelicula.director}.`);
  poner(".casting", enumerar(pelicula.actores));
  poner(".guion", enumerar(pelicula.guion));
  poner(".foto-musica", `${pelicula.foto.join(", ")} / ${pelicula.musica.join(", ")}`);

  const img = tarjeta.querySelector("img");
  img.src = pelicula.poster;
  img.alt = pelicula.titulo;
  tarjeta.querySelector(".play-trailer").dataset.videoId = pelicula.ytId;

  return tarjeta;
}

function pintarLista(nombre, peliculas) {
  const contenedor = document.querySelector(`[data-lista="${nombre}"]`);
  contenedor.append(...peliculas.map(crearTarjeta));
}

function pintarPeliculas(peliculas) {
  const maestras = peliculas.filter((p) => Number(p.nota) >= 8);

  pintarLista("todas", peliculas);
  // Puntuación >= 8, de mayor a menor
  pintarLista(
    "maestras",
    maestras.toSorted((a, b) => b.nota - a.nota),
  );
  // Las 15 más recientes
  pintarLista("novedades", peliculas.toSorted((a, b) => b.anio - a.anio).slice(0, 15));
  pintarLista("generos", peliculas);

  // En la sección de géneros cada tarjeta necesita saber los suyos para filtrar
  document.querySelectorAll('[data-lista="generos"] .card').forEach((tarjeta, i) => {
    tarjeta.dataset.genre = peliculas[i].generos.join(", ");
  });
}

function pintarCifras(peliculas) {
  const total = peliculas.length;
  const media = peliculas.reduce((suma, p) => suma + Number(p.nota), 0) / total;
  const maestras = peliculas.filter((p) => Number(p.nota) >= 8).length;

  document.getElementById("media-criticos").textContent = Math.round(media * 100) / 100;
  document.getElementById("barra-criticos").style.width = `${Math.round(media * 100) / 10}%`;
  document.getElementById("total-peliculas").textContent = total;
  document.getElementById("porcentaje-maestras").textContent =
    `${Math.round((maestras / total) * 1000) / 10}%`;
}

// ---------- Trailers y carruseles ----------

function iniciarTrailers() {
  const botonesPlay = document.querySelectorAll(".play-trailer");

  botonesPlay.forEach(function (btn) {
    btn.addEventListener("click", async function () {
      const idDelVideo = btn.getAttribute("data-video-id");

      if (idDelVideo) {
        // Se carga el video en silencio
        player.loadVideoById(idDelVideo);
        player.pauseVideo(); // Se evita que se reproduzca antes de verse a pantalla completa

        // Se le añade la clase que lo pone en "falsa pantalla completa"
        contenedorVideo.classList.add("video-expandido");

        // MOTION
        // Se usa await para que JavaScript espere a que Motion termine de animar
        await animate(
          contenedorVideo,
          { opacity: [0, 1], scale: [0.8, 1] },
          { duration: 0.5, easing: "ease-out" },
        ).finished;

        // Cuando ha acabado la animacion de MOTION empieza el video
        player.playVideo();
        iniciarBarraProgreso();
        document.body.style.overflow = "hidden";
      }
    });
  });
}

function iniciarCarruseles() {
  const exploraTitle = document.getElementById("explora-title");
  let offsetCalculado = exploraTitle ? exploraTitle.getBoundingClientRect().left - 16 : 0;

  const swipers = document.querySelectorAll(".swiper:not(.mySwiperCategorias)");

  // Se inician los Swipers genéricos
  swipers.forEach((swiperEl) => {
    new Swiper(swiperEl, {
      slidesPerView: "auto",
      spaceBetween: 30,
      slidesOffsetBefore: offsetCalculado,
      navigation: {
        nextEl: swiperEl.querySelector(".swiper-button-next"),
        prevEl: swiperEl.querySelector(".swiper-button-prev"),
        addIcons: false,
      },
      freeMode: {
        enabled: true,
        sticky: true,
      },
    });
  });

  // Se inicia el Swiper de categorías
  const swiperCategorias = new Swiper(".mySwiperCategorias", {
    slidesPerView: "auto",
    spaceBetween: 30,
    slidesOffsetBefore: offsetCalculado,
    navigation: {
      nextEl: ".mySwiperCategorias .swiper-button-next",
      prevEl: ".mySwiperCategorias .swiper-button-prev",
      addIcons: false,
    },
    freeMode: {
      enabled: true,
      sticky: true,
    },
    // Importante estas dos opciones para que Swiper no se rompa al ocultar elementos con JS
    observer: true,
    observeParents: true,
  });

  // Botones de categorias
  const botones = document.querySelectorAll(".btn-filtro");
  const slides = document.querySelectorAll(".mySwiperCategorias .swiper-slide");

  botones.forEach((boton) => {
    boton.addEventListener("click", () => {
      // Se le quita la clase "activo" a todos los botones y se le pone al que se le hace click
      botones.forEach((b) => b.classList.remove("activo"));
      boton.classList.add("activo");

      // Qué categoría quiere ver el usuario?
      const categoriaSeleccionada = boton.getAttribute("data-cat");

      // Se recorren todas las tarjetas de esta sección
      // Si el atributo data-genre de las películas coincide con el atributo data-cat del botón se muestran, si no, no
      slides.forEach((slide) => {
        const generos = slide.getAttribute("data-genre") || "";
        slide.style.display = generos.includes(categoriaSeleccionada) ? "" : "none";
      });

      // Que Swiper que recalcule sus espacios se quitaron/pusieron elementos
      swiperCategorias.update();
      swiperCategorias.slideTo(0); // Volver al inicio del carrusel
    });
  });
}

// ---------- Arranque ----------

// Se desvanece la pantalla de carga y se elimina
async function quitarCarga() {
  if (document.readyState !== "complete") {
    await new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
  }

  const loaderContainer = document.getElementById("loader-container");
  await animate(loaderContainer, { opacity: 0 }, { duration: 0.5, ease: "easeIn" }).finished;

  animacionClaqueta.stop();
  loaderContainer.remove();
}

async function iniciar() {
  try {
    const peliculas = await cargarPeliculas();
    pintarPeliculas(peliculas);
    pintarCifras(peliculas);

    // Todo esto necesita que las tarjetas ya existan
    iniciarCarruseles();
    iniciarTrailers();
  } catch (error) {
    console.error(error);
    document.querySelector("#explora .subtitle").textContent =
      "No se han podido cargar las películas. Prueba a recargar la página.";
  }

  // Incio AOS (fadeIn al hacer scroll)
  AOS.init();
  quitarCarga();
}

iniciar();
