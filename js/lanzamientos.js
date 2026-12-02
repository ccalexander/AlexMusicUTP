"use strict";

// Novedades, carrusel horizontal y bloques editoriales (IIFE)
(function () {
    // Novedades [indiceProducto, etiqueta, bloque, ingreso, resena, stock]: arreglo bidimensional
    const NOVEDADES = [
        [1, "Nuevo ingreso", "semana", "Ingreso reciente", "Pads de malla silenciosos y módulo con 25 kits listos para ensayo o grabación directa.", 6],
        [10, "Edición limitada", "limitada", "Tiraje numerado", "Prensaje de 180 gramos con funda desplegable y masterización analógica original.", 4],
        [15, "Alta fidelidad", "semana", "Recomendado estudio", "Respuesta plana en frecuencias medias y agudas para mezcla y monitoreo cercano.", 8],
        [9, "Nuevo ingreso", "semana", "Ingreso reciente", "Tracción por correa con cápsula magnética y salida inalámbrica o por línea.", 5],
        [4, "Edición limitada", "limitada", "Reedición retro", "Cinta de cromo de alta polarización con arte gráfico restaurado de época.", 7],
        [13, "Estudio Pro", "limitada", "Stock reducido", "Cápsula cardioide de gran diafragma ideal para voces e instrumentos acústicos.", 5]
    ];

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

    function nombreCategoria(id) {
        for (let i = 0; i < CATEGORIAS.length; i++) {
            if (CATEGORIAS[i][0] === id) return CATEGORIAS[i][1];
        }
        return "";
    }

    function vaciar(nodo) {
        while (nodo.firstChild) {
            nodo.removeChild(nodo.firstChild);
        }
    }

    // Modal con ficha editorial del lanzamiento
    function abrirFichaNovedad(fila) {
        const prod = PRODUCTOS[fila[0]];
        if (!prod || typeof Modal === "undefined") return;

        const contenedor = document.createElement("div");
        contenedor.className = "detalle-modal";

        const imagen = document.createElement("img");
        imagen.src = prod.imagen;
        imagen.alt = prod.nombre;

        const info = document.createElement("div");
        const datos = [
            ["Destacado", fila[1]],
            ["Categoría", nombreCategoria(prod.categoria)],
            ["Disponibilidad", fila[5] + " unidades en tienda (" + fila[3] + ")"],
            ["Precio", formatearPrecio(prod.precio)]
        ];

        const lista = document.createElement("ul");
        lista.className = "detalle-lista";
        for (let i = 0; i < datos.length; i++) {
            const item = document.createElement("li");
            const etiqueta = document.createElement("strong");
            etiqueta.textContent = datos[i][0] + ": ";
            item.append(etiqueta, datos[i][1]);
            lista.appendChild(item);
        }

        const nota = document.createElement("p");
        nota.className = "detalle-comparacion";
        nota.textContent = fila[4];

        const acciones = document.createElement("div");
        acciones.className = "botones-form";

        const cotizar = document.createElement("a");
        cotizar.href = "cotizador.html?producto=" + fila[0];
        cotizar.className = "boton";
        cotizar.textContent = "Cotizar lanzamiento";

        const verCatalogo = document.createElement("a");
        verCatalogo.href = "catalogos.html#" + prod.categoria;
        verCatalogo.className = "boton boton-secundario";
        verCatalogo.textContent = "Ver categoría";

        acciones.append(cotizar, verCatalogo);
        info.append(lista, nota, acciones);
        contenedor.append(imagen, info);

        Modal.abrir(prod.nombre, contenedor);
    }

    // Tarjeta del carrusel horizontal
    function crearTarjetaCarrusel(fila) {
        const prod = PRODUCTOS[fila[0]];
        const tarjeta = document.createElement("article");
        tarjeta.className = "tarjeta-carrusel";

        const badge = document.createElement("span");
        badge.className = "etiqueta-novedad" + (fila[2] === "limitada" ? " etiqueta-limitada" : "");
        badge.textContent = fila[1];

        const img = document.createElement("img");
        img.src = prod.imagen;
        img.alt = prod.nombre;
        img.loading = "lazy";

        const cat = document.createElement("small");
        cat.className = "detalle-producto";
        cat.textContent = nombreCategoria(prod.categoria);

        const titulo = document.createElement("h3");
        titulo.textContent = prod.nombre;

        const precio = document.createElement("p");
        precio.className = "precio";
        precio.textContent = formatearPrecio(prod.precio);

        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-detalle";
        boton.textContent = "Ver ficha";
        boton.setAttribute("aria-label", "Ver ficha de " + prod.nombre);
        boton.addEventListener("click", () => abrirFichaNovedad(fila));

        tarjeta.append(badge, img, cat, titulo, precio, boton);
        return tarjeta;
    }

    // Tarjeta horizontal para las secciones editoriales
    function crearTarjetaEditorial(fila) {
        const prod = PRODUCTOS[fila[0]];
        const item = document.createElement("article");
        item.className = "tarjeta-editorial";

        const img = document.createElement("img");
        img.src = prod.imagen;
        img.alt = prod.nombre;
        img.loading = "lazy";

        const cuerpo = document.createElement("div");
        cuerpo.className = "editorial-cuerpo";

        const encabezado = document.createElement("div");
        encabezado.className = "editorial-top";

        const badge = document.createElement("span");
        badge.className = "etiqueta-novedad" + (fila[2] === "limitada" ? " etiqueta-limitada" : "");
        badge.textContent = fila[1];

        const stock = document.createElement("small");
        stock.className = "detalle-producto";
        stock.textContent = "Stock: " + fila[5] + " uds.";

        encabezado.append(badge, stock);

        const titulo = document.createElement("h3");
        titulo.textContent = prod.nombre;

        const resena = document.createElement("p");
        resena.textContent = fila[4];

        const pie = document.createElement("div");
        pie.className = "editorial-pie";

        const precio = document.createElement("span");
        precio.className = "precio";
        precio.textContent = formatearPrecio(prod.precio);

        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-detalle";
        boton.textContent = "Detalles";
        boton.addEventListener("click", () => abrirFichaNovedad(fila));

        pie.append(precio, boton);
        cuerpo.append(encabezado, titulo, resena, pie);
        item.append(img, cuerpo);
        return item;
    }

    // Actualiza estado de botones según posición de scroll
    function actualizarBotonesCarrusel(pista, btnAnt, btnSig) {
        const maxScroll = pista.scrollWidth - pista.clientWidth;
        btnAnt.disabled = pista.scrollLeft <= 2;
        btnSig.disabled = pista.scrollLeft >= maxScroll - 2;
    }

    function iniciar() {
        const pista = document.getElementById("carrusel-lanzamientos");
        const contSemana = document.getElementById("editorial-semana");
        const contLimitada = document.getElementById("editorial-limitada");
        if (!pista || !contSemana || !contLimitada || typeof PRODUCTOS === "undefined") return;

        vaciar(pista);
        vaciar(contSemana);
        vaciar(contLimitada);

        NOVEDADES.forEach(fila => {
            if (!PRODUCTOS[fila[0]]) return;
            pista.appendChild(crearTarjetaCarrusel(fila));

            switch (fila[2]) {
                case "semana":
                    contSemana.appendChild(crearTarjetaEditorial(fila));
                    break;
                case "limitada":
                    contLimitada.appendChild(crearTarjetaEditorial(fila));
                    break;
                default:
                    break;
            }
        });

        const btnAnt = document.getElementById("btn-carrusel-ant");
        const btnSig = document.getElementById("btn-carrusel-sig");

        if (btnAnt && btnSig) {
            cambiarIcono(btnAnt, "chevron-izq");
            cambiarIcono(btnSig, "chevron-der");
            if (!btnAnt.hasAttribute("aria-label")) btnAnt.setAttribute("aria-label", "Anterior");
            if (!btnSig.hasAttribute("aria-label")) btnSig.setAttribute("aria-label", "Siguiente");

            btnAnt.addEventListener("click", () => {
                pista.scrollBy({ left: -280, behavior: "smooth" });
            });

            btnSig.addEventListener("click", () => {
                pista.scrollBy({ left: 280, behavior: "smooth" });
            });

            pista.addEventListener("scroll", () => actualizarBotonesCarrusel(pista, btnAnt, btnSig));
            window.addEventListener("resize", () => actualizarBotonesCarrusel(pista, btnAnt, btnSig));
            actualizarBotonesCarrusel(pista, btnAnt, btnSig);
        }
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();