"use strict";

// Navegación, página activa, cabecera y botón subir (IIFE: sin globales)
(function () {
    const PUNTO_QUIEBRE = 768;
    const SCROLL_MINIMO = 300;
    const SCROLL_CABECERA = 8;

    // Habilita estilos que dependen de JS
    document.documentElement.classList.add("js");

    // Ícono SVG local (máscara CSS): hereda currentColor y se ve igual en todo sistema
    function crearIcono(nombre) {
        const icono = document.createElement("span");
        icono.className = "icono icono-" + nombre;
        icono.setAttribute("aria-hidden", "true");
        return icono;
    }

    function cambiarIcono(boton, nombre) {
        boton.replaceChildren(crearIcono(nombre));
    }

    function crearMenuResponsivo() {
        const nav = document.querySelector("header nav");
        if (!nav) return;

        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-menu";
        cambiarIcono(boton, "menu");
        boton.setAttribute("aria-label", "Abrir menú");
        boton.setAttribute("aria-expanded", "false");
        nav.parentElement.insertBefore(boton, nav);

        function cambiarMenu(abrir) {
            nav.classList.toggle("abierto", abrir);
            cambiarIcono(boton, abrir ? "cerrar" : "menu");
            boton.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
            boton.setAttribute("aria-expanded", String(abrir));
        }

        boton.addEventListener("click", () => cambiarMenu(!nav.classList.contains("abierto")));

        nav.querySelectorAll("a").forEach(enlace => {
            enlace.addEventListener("click", () => cambiarMenu(false));
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > PUNTO_QUIEBRE) cambiarMenu(false);
        });
    }

    // Páginas secundarias que resaltan su sección padre
    function paginaPadre(archivo) {
                return archivo;
    }

    function marcarPaginaActiva() {
        const archivo = location.pathname.split("/").pop() || "index.html";
        const destino = paginaPadre(archivo);

        document.querySelectorAll("header nav a").forEach(enlace => {
            if (enlace.getAttribute("href") === destino) {
                enlace.classList.add("activo");
                enlace.setAttribute("aria-current", "page");
            }
        });
    }

    // Sombra sutil en la cabecera fija al hacer scroll
    function iniciarSombraCabecera() {
        const cabecera = document.querySelector("header");
        if (!cabecera) return;

        function actualizar() {
            cabecera.classList.toggle("con-sombra", window.scrollY > SCROLL_CABECERA);
        }

        window.addEventListener("scroll", actualizar, { passive: true });
        actualizar();
    }

    function crearBotonSubir() {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-subir";
        cambiarIcono(boton, "flecha-arriba");
        boton.setAttribute("aria-label", "Volver arriba");
        document.body.appendChild(boton);

        boton.addEventListener("click", () => {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        window.addEventListener("scroll", () => {
            boton.classList.toggle("visible", window.scrollY > SCROLL_MINIMO);
        }, { passive: true });
    }

    document.addEventListener("DOMContentLoaded", () => {
        crearMenuResponsivo();
        marcarPaginaActiva();
        iniciarSombraCabecera();
        crearBotonSubir();
    });
})();
