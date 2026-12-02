"use strict";

// Ventana flotante reutilizable: Modal.abrir(titulo, nodo) y Modal.cerrar()
const Modal = (function () {
    const FOCOS = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

    let fondo = null;
    let ventana = null;
    let titulo = null;
    let cuerpo = null;
    let botonCerrar = null;
    let anterior = null; // elemento que tenía el foco

    // Índice siguiente con vuelta circular (para el foco con Tab)
    function siguienteIndice(actual, total, atras) {
        if (total === 0) return -1;
        if (atras) return actual <= 0 ? total - 1 : actual - 1;
        return actual >= total - 1 ? 0 : actual + 1;
    }

    function estaAbierto() {
        return fondo !== null && fondo.classList.contains("abierto");
    }

    // Controla Esc y Tab mientras está abierto
    function alPulsarTecla(evento) {
        if (!estaAbierto()) return;

        if (evento.key === "Escape") {
            cerrar();
            return;
        }

        if (evento.key === "Tab") {
            const lista = Array.from(ventana.querySelectorAll(FOCOS));
            evento.preventDefault();
            if (lista.length === 0) return;
            const i = siguienteIndice(lista.indexOf(document.activeElement), lista.length, evento.shiftKey);
            lista[i].focus();
        }
    }

    // Crea el HTML del modal una sola vez
    function crear() {
        if (fondo) return;

        fondo = document.createElement("div");
        fondo.className = "modal-fondo";

        ventana = document.createElement("div");
        ventana.className = "modal";
        ventana.setAttribute("role", "dialog");
        ventana.setAttribute("aria-modal", "true");
        ventana.setAttribute("aria-labelledby", "modal-titulo");

        titulo = document.createElement("h2");
        titulo.id = "modal-titulo";

        botonCerrar = document.createElement("button");
        botonCerrar.type = "button";
        botonCerrar.className = "modal-cerrar";
        botonCerrar.setAttribute("aria-label", "Cerrar ventana");

        // Ícono SVG local (máscara CSS) en lugar de carácter Unicode
        const iconoCerrar = document.createElement("span");
        iconoCerrar.className = "icono icono-cerrar";
        iconoCerrar.setAttribute("aria-hidden", "true");
        botonCerrar.appendChild(iconoCerrar);

        cuerpo = document.createElement("div");
        cuerpo.className = "modal-cuerpo";

        ventana.append(botonCerrar, titulo, cuerpo);
        fondo.appendChild(ventana);
        document.body.appendChild(fondo);

        botonCerrar.addEventListener("click", cerrar);
        // Clic en la capa oscura (fuera del cuadro)
        fondo.addEventListener("click", evento => {
            if (evento.target === fondo) cerrar();
        });
        document.addEventListener("keydown", alPulsarTecla);
    }

    function abrir(texto, nodo) {
        crear();
        titulo.textContent = texto;
        while (cuerpo.firstChild) {
            cuerpo.removeChild(cuerpo.firstChild);
        }
        cuerpo.appendChild(nodo);

        anterior = document.activeElement;
        fondo.classList.add("abierto");
        document.body.classList.add("modal-abierto");
        botonCerrar.focus();
    }

    function cerrar() {
        if (!estaAbierto()) return;
        fondo.classList.remove("abierto");
        document.body.classList.remove("modal-abierto");
        // Devuelve el foco a quien abrió el modal
        if (anterior && typeof anterior.focus === "function") anterior.focus();
        anterior = null;
    }

    return { abrir: abrir, cerrar: cerrar, estaAbierto: estaAbierto, siguienteIndice: siguienteIndice };
})();
