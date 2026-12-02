"use strict";

// Multimedia con JS: fuente local, audios e imágenes (IIFE: sin globales)
(function () {
    // Fuentes locales [peso, ruta]: arreglo bidimensional
    const FUENTES = [
        ["400", "fonts/poppins-400.woff2"],
        ["700", "fonts/poppins-700.woff2"]
    ];

    // Audios de muestra [título, archivo]: arreglo bidimensional
    const AUDIOS = [
        ["Consola de audio", "multimedia/demo-consola.mp3"],
        ["Batería acústica", "multimedia/demo-bateria.mp3"],
        ["Casete", "multimedia/demo-cassete.mp3"]
    ];

    // Carga Poppins desde fonts/ y la registra en el documento
    async function cargarFuentes() {
        if (typeof FontFace === "undefined" || !document.fonts) return;

        const cargas = FUENTES.map(([peso, ruta]) =>
            new FontFace("Poppins", "url(" + ruta + ")", { weight: peso, style: "normal", display: "swap" }).load()
        );
        const resultados = await Promise.allSettled(cargas);

        resultados.forEach(resultado => {
            if (resultado.status === "fulfilled") {
                document.fonts.add(resultado.value);
            } else {
                console.warn("No se pudo cargar la fuente:", resultado.reason);
            }
        });
    }

    // Segundos → m:ss
    function formatearTiempo(segundos) {
        if (!isFinite(segundos)) return "--:--";
        const total = Math.round(segundos);
        const minutos = Math.floor(total / 60);
        const resto = total % 60;
        return minutos + ":" + (resto < 10 ? "0" + resto : resto);
    }

    // Pausa todo menos el elemento que empezó a sonar
    function pausarOtros(actual) {
        document.querySelectorAll("audio, video").forEach(medio => {
            if (medio !== actual && !medio.paused) medio.pause();
        });
    }

    function crearAudio(titulo, archivo) {
        const item = document.createElement("div");
        item.className = "audio-item";

        const encabezado = document.createElement("h3");
        const duracion = document.createElement("span");
        duracion.className = "audio-duracion";
        duracion.textContent = "--:--";
        encabezado.append(titulo + " ", duracion);

        const audio = document.createElement("audio");
        audio.controls = true;
        audio.preload = "metadata";
        audio.src = archivo;
        audio.setAttribute("aria-label", "Reproducir " + titulo);

        const aviso = document.createElement("p");
        aviso.className = "audio-error";
        aviso.hidden = true;
        aviso.textContent = "No se pudo cargar este audio.";

        audio.addEventListener("loadedmetadata", () => {
            duracion.textContent = "(" + formatearTiempo(audio.duration) + ")";
        });
        audio.addEventListener("play", () => item.classList.add("reproduciendo"));
        audio.addEventListener("pause", () => item.classList.remove("reproduciendo"));
        audio.addEventListener("ended", () => item.classList.remove("reproduciendo"));
        audio.addEventListener("error", () => {
            aviso.hidden = false;
        });

        item.append(encabezado, audio, aviso);
        return item;
    }

    // Arma la lista de audios dentro de #lista-audios
    function crearListaAudios() {
        const lista = document.getElementById("lista-audios");
        if (!lista) return;

        AUDIOS.forEach(([titulo, archivo]) => lista.appendChild(crearAudio(titulo, archivo)));
    }

    // Solo suena un medio a la vez (audios y video)
    function activarExclusividad() {
        document.querySelectorAll("audio, video").forEach(medio => {
            medio.addEventListener("play", () => pausarOtros(medio));
        });
    }

    // Marca las imágenes que no cargan (también las creadas después)
    function vigilarImagenes() {
        function marcar(imagen) {
            imagen.classList.add("img-rota");
        }

        document.querySelectorAll("img").forEach(imagen => {
            if (imagen.complete && imagen.naturalWidth === 0 && imagen.getAttribute("src")) marcar(imagen);
        });

        // El evento error no sube: se escucha en la fase de captura
        document.addEventListener("error", evento => {
            if (evento.target.tagName === "IMG") marcar(evento.target);
        }, true);
    }

    function iniciar() {
        cargarFuentes();
        vigilarImagenes();
        crearListaAudios();
        activarExclusividad();
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();
