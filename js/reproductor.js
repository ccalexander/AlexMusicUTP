"use strict";

// Reproductor de muestras con audio nativo y DOM (IIFE)
(function () {
    // Pistas [id, titulo, categoria, equipo, audio, imagen, likes]: arreglo bidimensional
    const PISTAS = [
        ["p1", "Prueba de Consola 12 Canales", "Audio profesional", "Consola de Audio 12 Canales", "multimedia/demo-consola.mp3", "imagenes/consola-producto.jpeg", 24],
        ["p2", "Ritmo Base Batería Acústica", "Baterías", "Batería Acústica Pro", "multimedia/demo-bateria.mp3", "imagenes/bateria-producto.jpg", 31],
        ["p3", "Grabación Analógica en Casete", "Casetes y CDs", "Casete Rock Clásico", "multimedia/demo-cassete.mp3", "imagenes/casete.jpg", 19]
    ];

    const TOTAL_BARRAS = 32;

    // Ícono SVG local (máscara CSS): hereda el color del botón
    function crearIcono(nombre) {
        const icono = document.createElement("span");
        icono.className = "icono icono-" + nombre;
        icono.setAttribute("aria-hidden", "true");
        return icono;
    }

    function cambiarIcono(boton, nombre) {
        boton.replaceChildren(crearIcono(nombre));
    }

    // Estado interno
    let indiceActual = 0;
    let categoriaFiltro = "Todas";
    const likes = PISTAS.map(p => p[6]);
    const gustadas = PISTAS.map(() => false);
    const duraciones = PISTAS.map(() => "--:--");

    // Referencias DOM
    let audio = null;
    let barraProgreso = null;
    let controlVolumen = null;
    let arrastrandoProgreso = false;

    // Segundos -> m:ss
    function formatearTiempo(segundos) {
        if (!isFinite(segundos) || segundos < 0) return "--:--";
        const total = Math.floor(segundos);
        const min = Math.floor(total / 60);
        const seg = total % 60;
        return min + ":" + (seg < 10 ? "0" + seg : seg);
    }

    function vaciar(nodo) {
        while (nodo.firstChild) {
            nodo.removeChild(nodo.firstChild);
        }
    }

    // Genera las barras visuales de la onda sin estilos en línea
    function crearOndaVisual() {
        const contenedor = document.getElementById("onda-visual");
        if (!contenedor) return;
        vaciar(contenedor);

        for (let i = 0; i < TOTAL_BARRAS; i++) {
            const barra = document.createElement("span");
            barra.className = "onda-barra onda-h-" + ((i % 5) + 1);
            contenedor.appendChild(barra);
        }
    }

    function actualizarOnda(porcentaje) {
        const barras = document.querySelectorAll("#onda-visual .onda-barra");
        const encendidas = Math.round((porcentaje / 100) * barras.length);

        for (let i = 0; i < barras.length; i++) {
            barras[i].classList.toggle("activa", i < encendidas);
        }
    }

    function indicesVisibles() {
        const lista = [];
        for (let i = 0; i < PISTAS.length; i++) {
            if (categoriaFiltro === "Todas" || PISTAS[i][2] === categoriaFiltro) {
                lista.push(i);
            }
        }
        return lista;
    }

    // Carga los datos de una pista en el reproductor
    function cargarPista(indice, autoPlay) {
        const pista = PISTAS[indice];
        if (!pista || !audio) return;

        indiceActual = indice;
        document.getElementById("error-reproductor").hidden = true;
        document.getElementById("pista-imagen").src = pista[5];
        document.getElementById("pista-imagen").alt = pista[1];
        document.getElementById("pista-categoria").textContent = pista[2];
        document.getElementById("pista-titulo").textContent = pista[1];
        document.getElementById("pista-equipo").textContent = "Equipo: " + pista[3];
        document.getElementById("pista-tiempo").textContent = "0:00 / " + duraciones[indice];

        barraProgreso.value = 0;
        actualizarOnda(0);

        audio.src = pista[4];
        audio.load();

        if (autoPlay) {
            audio.play().catch(() => {
                actualizarBotonesPlay();
            });
        }
        renderizarPlaylist();
    }

    function alternarPlay() {
        if (!audio.src) {
            cargarPista(indiceActual, true);
            return;
        }
        if (audio.paused) {
            audio.play().catch(() => {});
        } else {
            audio.pause();
        }
    }

    // Avanza o retrocede dentro de la lista filtrada
    function cambiarPista(direccion) {
        const visibles = indicesVisibles();
        if (visibles.length === 0) return;

        const pos = visibles.indexOf(indiceActual);
        let siguientePos = 0;

        if (pos === -1) {
            siguientePos = 0;
        } else if (direccion > 0) {
            siguientePos = (pos + 1) % visibles.length;
        } else {
            siguientePos = (pos - 1 + visibles.length) % visibles.length;
        }

        cargarPista(visibles[siguientePos], true);
    }

    function actualizarBotonesPlay() {
        const enReproduccion = audio && !audio.paused;
        const btnPrincipal = document.getElementById("btn-play");
        if (btnPrincipal) {
            cambiarIcono(btnPrincipal, enReproduccion ? "pausa" : "play");
            btnPrincipal.setAttribute("aria-label", enReproduccion ? "Pausar" : "Reproducir");
        }

        document.querySelectorAll(".btn-pista-play").forEach(btn => {
            const idx = Number(btn.dataset.indice);
            const activa = idx === indiceActual && enReproduccion;
            cambiarIcono(btn, activa ? "pausa" : "play");
            btn.setAttribute("aria-label", (activa ? "Pausar " : "Reproducir ") + PISTAS[idx][1]);
        });
    }

    function alternarLike(indice) {
        if (gustadas[indice]) {
            gustadas[indice] = false;
            likes[indice]--;
        } else {
            gustadas[indice] = true;
            likes[indice]++;
        }
        renderizarPlaylist();
        actualizarResumen();
    }

    // Actualiza métricas de la barra lateral
    function actualizarResumen() {
        const lista = document.getElementById("resumen-audio");
        if (!lista) return;
        vaciar(lista);

        let totalLikes = 0;
        let idxFavorita = 0;

        for (let i = 0; i < PISTAS.length; i++) {
            totalLikes += likes[i];
            if (likes[i] > likes[idxFavorita]) idxFavorita = i;
        }

        const datos = [
            ["Muestras disponibles", PISTAS.length + " pistas"],
            ["Total de «Me gusta»", totalLikes + " votos"],
            ["Más valorada", PISTAS[idxFavorita][1] + " (" + likes[idxFavorita] + ")"]
        ];

        datos.forEach(([etiqueta, valor]) => {
            const li = document.createElement("li");
            const fuerte = document.createElement("strong");
            fuerte.textContent = etiqueta + ": ";
            li.append(fuerte, valor);
            lista.appendChild(li);
        });
    }

    // Construye las tarjetas de la playlist
    function renderizarPlaylist() {
        const contenedor = document.getElementById("lista-pistas");
        const estado = document.getElementById("estado-playlist");
        if (!contenedor || !estado) return;

        const visibles = indicesVisibles();
        vaciar(contenedor);

        visibles.forEach(idx => {
            const pista = PISTAS[idx];
            const esActual = idx === indiceActual;

            const fila = document.createElement("article");
            fila.className = "item-pista" + (esActual ? " activa" : "");

            const btnPlay = document.createElement("button");
            btnPlay.type = "button";
            btnPlay.className = "btn-control btn-pista-play";
            btnPlay.dataset.indice = String(idx);
            const sonando = esActual && audio && !audio.paused;
            cambiarIcono(btnPlay, sonando ? "pausa" : "play");
            btnPlay.setAttribute("aria-label", (sonando ? "Pausar " : "Reproducir ") + pista[1]);
            btnPlay.addEventListener("click", () => {
                if (idx === indiceActual) {
                    alternarPlay();
                } else {
                    cargarPista(idx, true);
                }
            });

            const img = document.createElement("img");
            img.src = pista[5];
            img.alt = pista[1];
            img.className = "pista-miniatura";
            img.loading = "lazy";

            const info = document.createElement("div");
            info.className = "pista-datos";

            const titulo = document.createElement("h4");
            titulo.textContent = pista[1];

            const detalle = document.createElement("p");
            detalle.textContent = pista[2] + " · " + pista[3] + " (" + duraciones[idx] + ")";

            info.append(titulo, detalle);

            const acciones = document.createElement("div");
            acciones.className = "pista-acciones";

            const btnLike = document.createElement("button");
            btnLike.type = "button";
            btnLike.className = "btn-like" + (gustadas[idx] ? " marcado" : "");
            btnLike.append(crearIcono(gustadas[idx] ? "corazon-lleno" : "corazon"), String(likes[idx]));
            btnLike.setAttribute("aria-pressed", String(gustadas[idx]));
            btnLike.setAttribute("aria-label", "Me gusta " + pista[1]);
            btnLike.addEventListener("click", () => alternarLike(idx));

            const enlace = document.createElement("a");
            enlace.href = "cotizador.html?producto=" + encodeURIComponent(pista[3]);
            enlace.className = "boton boton-secundario btn-pista-cotizar";
            enlace.textContent = "Cotizar";

            acciones.append(btnLike, enlace);
            fila.append(btnPlay, img, info, acciones);
            contenedor.appendChild(fila);
        });

        estado.textContent = "Mostrando " + visibles.length + " de " + PISTAS.length + " pistas (" + categoriaFiltro + ").";
    }

    // Filtros laterales por categoría
    function crearFiltros() {
        const contenedor = document.getElementById("filtros-audio");
        if (!contenedor) return;

        const categorias = ["Todas"];
        PISTAS.forEach(p => {
            if (!categorias.includes(p[2])) categorias.push(p[2]);
        });

        categorias.forEach(cat => {
            const label = document.createElement("label");
            const radio = document.createElement("input");
            radio.type = "radio";
            radio.name = "filtro-categoria-audio";
            radio.value = cat;
            radio.checked = cat === categoriaFiltro;

            radio.addEventListener("change", () => {
                categoriaFiltro = cat;
                renderizarPlaylist();
            });

            label.append(radio, " " + cat);
            contenedor.appendChild(label);
        });
    }

    // Precarga duraciones reales de cada archivo MP3
    function precargarDuraciones() {
        PISTAS.forEach((pista, idx) => {
            const temp = new Audio();
            temp.preload = "metadata";
            temp.src = pista[4];
            temp.addEventListener("loadedmetadata", () => {
                duraciones[idx] = formatearTiempo(temp.duration);
                if (idx === indiceActual && isFinite(audio.duration)) {
                    document.getElementById("pista-tiempo").textContent =
                        formatearTiempo(audio.currentTime) + " / " + duraciones[idx];
                }
                renderizarPlaylist();
            });
        });
    }

    // Aplica ícono y etiqueta accesible a un botón de control
    function prepararBoton(id, icono, etiqueta) {
        const boton = document.getElementById(id);
        if (!boton) return;
        cambiarIcono(boton, icono);
        if (!boton.hasAttribute("aria-label")) boton.setAttribute("aria-label", etiqueta);
    }

    function iniciar() {
        audio = document.getElementById("audio-principal");
        barraProgreso = document.getElementById("barra-progreso");
        controlVolumen = document.getElementById("control-volumen");
        if (!audio || !barraProgreso || !controlVolumen) return;

        crearOndaVisual();
        prepararBoton("btn-play", "play", "Reproducir");
        prepararBoton("btn-anterior", "anterior", "Pista anterior");
        prepararBoton("btn-siguiente", "siguiente", "Pista siguiente");
        prepararBoton("btn-silencio", "volumen", "Silenciar");
        crearFiltros();
        actualizarResumen();
        precargarDuraciones();
        cargarPista(0, false);

        audio.volume = Number(controlVolumen.value);

        // Eventos del elemento audio
        audio.addEventListener("loadedmetadata", () => {
            duraciones[indiceActual] = formatearTiempo(audio.duration);
            document.getElementById("pista-tiempo").textContent =
                formatearTiempo(audio.currentTime) + " / " + duraciones[indiceActual];
            renderizarPlaylist();
        });

        audio.addEventListener("timeupdate", () => {
            if (!isFinite(audio.duration) || audio.duration <= 0) return;
            const porcentaje = (audio.currentTime / audio.duration) * 100;
            if (!arrastrandoProgreso) barraProgreso.value = porcentaje;
            actualizarOnda(porcentaje);
            document.getElementById("pista-tiempo").textContent =
                formatearTiempo(audio.currentTime) + " / " + formatearTiempo(audio.duration);
        });

        audio.addEventListener("play", actualizarBotonesPlay);
        audio.addEventListener("pause", actualizarBotonesPlay);
        audio.addEventListener("ended", () => cambiarPista(1));
        audio.addEventListener("error", () => {
            document.getElementById("error-reproductor").hidden = false;
            actualizarBotonesPlay();
        });

        // Controles de usuario
        document.getElementById("btn-play").addEventListener("click", alternarPlay);
        document.getElementById("btn-anterior").addEventListener("click", () => cambiarPista(-1));
        document.getElementById("btn-siguiente").addEventListener("click", () => cambiarPista(1));

        barraProgreso.addEventListener("pointerdown", () => {
            arrastrandoProgreso = true;
        });
        barraProgreso.addEventListener("input", () => {
            const pct = Number(barraProgreso.value);
            actualizarOnda(pct);
            if (isFinite(audio.duration) && audio.duration > 0) {
                document.getElementById("pista-tiempo").textContent =
                    formatearTiempo((pct / 100) * audio.duration) + " / " + formatearTiempo(audio.duration);
            }
        });
        barraProgreso.addEventListener("change", () => {
            if (isFinite(audio.duration) && audio.duration > 0) {
                audio.currentTime = (Number(barraProgreso.value) / 100) * audio.duration;
            }
            arrastrandoProgreso = false;
        });

        const btnSilencio = document.getElementById("btn-silencio");
        const valorVolumen = document.getElementById("valor-volumen");

        controlVolumen.addEventListener("input", () => {
            audio.volume = Number(controlVolumen.value);
            audio.muted = audio.volume === 0;
            cambiarIcono(btnSilencio, audio.muted ? "silencio" : "volumen");
            valorVolumen.textContent = Math.round(audio.volume * 100) + "%";
        });

        btnSilencio.addEventListener("click", () => {
            audio.muted = !audio.muted;
            cambiarIcono(btnSilencio, audio.muted ? "silencio" : "volumen");
            valorVolumen.textContent = audio.muted ? "0%" : Math.round(audio.volume * 100) + "%";
        });
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();