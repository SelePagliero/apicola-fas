/* =========================================================
   Establecimiento Apícola FAS — script
   Acá están los datos que más vas a cambiar.
   ========================================================= */

/* ---------- 1. DATOS PARA EDITAR ---------- */

/* Número de WhatsApp
   Escribilo con este formato, solo números y sin espacios:
     549 + característica sin el 0 + número sin el 15
   Ejemplo: si tu número es (03492) 15-123456, escribí "5493492123456" */
const WHATSAPP_NUMERO = "5493492215016";

/* Mensaje que aparece ya escrito al abrir WhatsApp */
const WHATSAPP_MENSAJE = "¡Hola! Vi la página de Establecimiento Apícola FAS y quería consultar por la miel.";

/* Usuario de Instagram — PENDIENTE
   Escribilo sin el @, por ejemplo "apicolafas".
   Mientras esté vacío, el botón de Instagram y el ícono del pie no se muestran. */
const INSTAGRAM_USUARIO = "";


/* ---------- 2. BOTONES DE WHATSAPP ---------- */
/* Todos los enlaces con la clase "js-whatsapp" abren WhatsApp.
   Si el enlace tiene data-mensaje, usa ese mensaje; si no, el general. */
document.querySelectorAll(".js-whatsapp").forEach(function (enlace) {
  if (WHATSAPP_NUMERO === "") {
    // Falta el número: avisamos en vez de abrir un link roto
    enlace.addEventListener("click", function (evento) {
      evento.preventDefault();
      alert("Falta cargar el número de WhatsApp en el archivo script.js");
    });
    return;
  }

  const mensaje = enlace.dataset.mensaje || WHATSAPP_MENSAJE;
  enlace.href = "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(mensaje);
  enlace.target = "_blank";
  enlace.rel = "noopener";
});


/* ---------- 3. BOTÓN DE INSTAGRAM ---------- */
/* Vale para el botón de Contacto y para el ícono del pie (clase "js-instagram").
   Con el usuario cargado: se muestran, con link a Instagram en una pestaña nueva
   y el texto "Seguinos en Instagram".
   Sin usuario: quedan ocultos (atributo hidden en index.html). */
if (INSTAGRAM_USUARIO !== "") {
  document.querySelectorAll(".js-instagram").forEach(function (enlace) {
    enlace.hidden = false;
    enlace.href = "https://www.instagram.com/" + INSTAGRAM_USUARIO + "/";
    enlace.target = "_blank";
    enlace.rel = "noopener";
    enlace.removeAttribute("aria-disabled");

    const texto = enlace.querySelector(".js-instagram-texto");
    if (texto) {
      texto.textContent = "Seguinos en Instagram"; // botón de Contacto
    } else {
      enlace.setAttribute("aria-label", "Seguinos en Instagram"); // ícono del pie
      enlace.title = "Seguinos en Instagram";
    }
  });
}


/* ---------- 4. FOTOS ---------- */
/* Si una foto de la carpeta "fotos" no existe, se muestra el espacio de reserva. */
document.querySelectorAll(".diapo img").forEach(function (imagen) {
  function marcarSinFoto() {
    imagen.closest(".diapo").classList.add("sin-foto");
  }

  imagen.addEventListener("error", marcarSinFoto);

  // Por si la imagen ya falló antes de que cargue este script
  if (imagen.complete && imagen.naturalWidth === 0) {
    marcarSinFoto();
  }
});


/* ---------- 5. VIDEO ---------- */
/* El video no se descarga hasta que lo tocan. El botón grande lo reproduce
   y se esconde junto con la pregunta; vuelven a aparecer cuando el video termina. */
const video = document.getElementById("video-reina");
const botonPlay = document.getElementById("video-play");
const preguntaVideo = document.getElementById("video-pregunta");

botonPlay.addEventListener("click", function () {
  video.play();
});

video.addEventListener("play", function () {
  botonPlay.hidden = true;
  preguntaVideo.hidden = true;
});

video.addEventListener("ended", function () {
  botonPlay.hidden = false;
  preguntaVideo.hidden = false;
});


/* ---------- 6. CARRUSEL DE FOTOS ---------- */
/* No avanza solo: se pasa con el dedo, con las flechas, con los puntitos
   o con las flechas del teclado (cuando el carrusel está seleccionado). */
const galeria = document.getElementById("galeria");
const diapos = Array.from(galeria.querySelectorAll(".diapo"));
const flechaIzq = document.querySelector(".galeria__flecha--izq");
const flechaDer = document.querySelector(".galeria__flecha--der");
const contenedorPuntos = document.getElementById("galeria-puntos");
const indiceVideo = diapos.indexOf(video.closest(".diapo"));
let indiceActivo = 0;

// Posición de desplazamiento en la que la diapositiva queda al principio
function posicionDe(indice) {
  return diapos[indice].offsetLeft - diapos[0].offsetLeft;
}

// Mueve el carrusel hasta la diapositiva indicada
function irA(indice) {
  const limitado = Math.max(0, Math.min(indice, diapos.length - 1));
  galeria.scrollTo({ left: posicionDe(limitado), behavior: "smooth" });
}

// Averigua qué diapositiva está al principio según cuánto se desplazó
function calcularIndiceActivo() {
  const maximo = galeria.scrollWidth - galeria.clientWidth;
  if (galeria.scrollLeft >= maximo - 2) {
    return diapos.length - 1; // llegamos al final
  }
  let mejor = 0;
  diapos.forEach(function (diapo, i) {
    if (Math.abs(posicionDe(i) - galeria.scrollLeft) < Math.abs(posicionDe(mejor) - galeria.scrollLeft)) {
      mejor = i;
    }
  });
  return mejor;
}

// Crea un puntito por cada diapositiva
const puntos = diapos.map(function (diapo, i) {
  const punto = document.createElement("button");
  punto.type = "button";
  punto.className = "galeria__punto";
  punto.setAttribute("aria-label", i === indiceVideo ? "Ir al video" : "Ir a la foto " + (i + 1));
  punto.addEventListener("click", function () {
    irA(i);
  });
  contenedorPuntos.appendChild(punto);
  return punto;
});

// Si la flecha que se esconde tenía el foco, el foco pasa al carrusel (así el teclado sigue funcionando)
function esconderFlecha(flecha, esconder) {
  if (esconder && document.activeElement === flecha) {
    galeria.focus();
  }
  flecha.hidden = esconder;
}

// Actualiza puntitos y flechas, y pausa el video si se pasó a otra foto
function actualizarCarrusel() {
  const nuevoIndice = calcularIndiceActivo();

  if (nuevoIndice !== indiceActivo && indiceActivo === indiceVideo) {
    video.pause(); // estabas en el video y pasaste a otra foto
  }
  indiceActivo = nuevoIndice;

  puntos.forEach(function (punto, i) {
    punto.setAttribute("aria-current", i === indiceActivo ? "true" : "false");
  });

  const maximo = galeria.scrollWidth - galeria.clientWidth;
  esconderFlecha(flechaIzq, galeria.scrollLeft <= 2);           // primera: sin flecha izquierda
  esconderFlecha(flechaDer, galeria.scrollLeft >= maximo - 2);  // última: sin flecha derecha
}

// Actualizar mientras se desliza y cuando cambia el tamaño de la pantalla
galeria.addEventListener("scroll", actualizarCarrusel);
window.addEventListener("resize", actualizarCarrusel);

// Pasar a la anterior (-1) o a la siguiente (+1), según dónde está ahora el carrusel.
// Se busca la diapositiva más cercana que empieza antes (o después) de la posición actual,
// así funciona bien también al final, cuando se ven varias juntas.
function moverUna(direccion) {
  const actual = galeria.scrollLeft;
  let destino = -1;
  diapos.forEach(function (diapo, i) {
    const posicion = posicionDe(i);
    if (direccion < 0 && posicion < actual - 2) {
      destino = i;                       // la última que empieza antes
    }
    if (direccion > 0 && destino === -1 && posicion > actual + 2) {
      destino = i;                       // la primera que empieza después
    }
  });
  if (destino !== -1) {
    irA(destino);
  }
}

// Flechas de la pantalla
flechaIzq.addEventListener("click", function () {
  moverUna(-1);
});
flechaDer.addEventListener("click", function () {
  moverUna(1);
});

// Flechas del teclado (menos cuando se usan los controles del video)
galeria.addEventListener("keydown", function (evento) {
  if (evento.target === video) return;
  if (evento.key === "ArrowRight") {
    evento.preventDefault();
    moverUna(1);
  } else if (evento.key === "ArrowLeft") {
    evento.preventDefault();
    moverUna(-1);
  }
});

// Si el video queda casi fuera de la vista, también se pausa
if ("IntersectionObserver" in window) {
  new IntersectionObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      if (entrada.intersectionRatio < 0.5) {
        video.pause();
      }
    });
  }, { root: galeria, threshold: [0.5] }).observe(diapos[indiceVideo]);
}

actualizarCarrusel();


/* ---------- 7. ENCABEZADO Y MENÚ ---------- */
/* Mide la altura del encabezado para que, al tocar una opción del menú,
   el título de la sección quede justo debajo y no tapado. */
function medirEncabezado() {
  const alto = document.querySelector(".encabezado").offsetHeight;
  document.documentElement.style.setProperty("--alto-encabezado", alto + "px");
}
medirEncabezado();
window.addEventListener("resize", medirEncabezado);
window.addEventListener("load", medirEncabezado); // por si la letra cambia el tamaño al cargar

/* Menú hamburguesa del celular.
   Se abre y se cierra con el botón; también se cierra al elegir una opción,
   al tocar afuera del menú o con la tecla Escape. */
const menuBoton = document.getElementById("menu-boton");
const menu = document.getElementById("menu-principal");

function abrirMenu() {
  menu.classList.add("menu--abierto");
  document.body.classList.add("menu-abierto"); // esconde el botón flotante de WhatsApp
  menuBoton.setAttribute("aria-expanded", "true");
  menuBoton.setAttribute("aria-label", "Cerrar menú");
}

function cerrarMenu() {
  menu.classList.remove("menu--abierto");
  document.body.classList.remove("menu-abierto");
  menuBoton.setAttribute("aria-expanded", "false");
  menuBoton.setAttribute("aria-label", "Abrir menú");
}

function menuEstaAbierto() {
  return menuBoton.getAttribute("aria-expanded") === "true";
}

// Botón hamburguesa (con el teclado funciona con Enter o Espacio, por ser un botón)
menuBoton.addEventListener("click", function () {
  if (menuEstaAbierto()) {
    cerrarMenu();
  } else {
    abrirMenu();
  }
});

// Al elegir una opción se cierra el menú y la página baja a esa sección
menu.querySelectorAll("a").forEach(function (opcion) {
  opcion.addEventListener("click", cerrarMenu);
});

// Tocar afuera del menú y del botón lo cierra
document.addEventListener("click", function (evento) {
  if (menuEstaAbierto() && !menu.contains(evento.target) && !menuBoton.contains(evento.target)) {
    cerrarMenu();
  }
});

// La tecla Escape lo cierra y devuelve el foco al botón
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape" && menuEstaAbierto()) {
    cerrarMenu();
    menuBoton.focus();
  }
});

// Si la pantalla se agranda a tamaño computadora (más de 900 px), el menú vuelve a la normalidad.
// Este número tiene que coincidir con el de styles.css (sección 4b).
window.matchMedia("(min-width: 901px)").addEventListener("change", function (cambio) {
  if (cambio.matches) {
    cerrarMenu();
  }
});


/* ---------- 8. AÑO DEL PIE ---------- */
document.getElementById("anio").textContent = new Date().getFullYear();
