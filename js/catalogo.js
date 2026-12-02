"use strict";

// Catálogo dinámico (IIFE: no ensucia el ámbito global)
(function () {
    // Elementos del DOM (se asignan en iniciar)
    let formulario = null;
    let grilla = null;
    let contador = null;

    // Categoría activa
    let categoriaActual = "";

    // Quita tildes y pasa a minúsculas
    function normalizar(texto) {
        return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    }

    // Busca en el arreglo bidimensional
    function nombreCategoria(id) {
        for (let i = 0; i < CATEGORIAS.length; i++) {
            if (CATEGORIAS[i][0] === id) return CATEGORIAS[i][1];
        }
        return "";
    }

    function nombreTipo(tipo) {
        switch (tipo) {
            case "instrumentos": return "Instrumento";
            case "accesorios": return "Accesorio";
            case "equipos": return "Equipo de audio";
            case "formatos": return "Formato físico";
            default: return "Producto";
        }
    }

    function nombreMarca(marca) {
        return marca.split("-").map(p => p.charAt(0).toUpperCase() + p.slice(1)).join("-");
    }

    function textoCantidad(n) {
        if (n === 0) {
            return "ningún producto";
        } else if (n === 1) {
            return "1 producto";
        } else {
            return n + " productos";
        }
    }

    function enRangoPrecio(precio, id) {
        for (let i = 0; i < RANGOS_PRECIO.length; i++) {
            if (RANGOS_PRECIO[i][0] === id) {
                return precio >= RANGOS_PRECIO[i][1] && precio <= RANGOS_PRECIO[i][2];
            }
        }
        return true;
    }

    // Lee los valores del formulario
    function leerFiltros() {
        const marcas = Array.from(formulario.querySelectorAll('input[name="marca"]:checked')).map(i => i.value);
        const tipos = Array.from(formulario.querySelectorAll('input[name="tipo"]:checked')).map(i => i.value);
        return {
            texto: normalizar(formulario.elements["buscar"].value),
            marcas: marcas,
            tipos: tipos,
            precio: formulario.elements["precio"].value,
            categoria: categoriaActual
        };
    }

    function cumpleFiltros(p, f) {
        const porTexto = f.texto === "" || normalizar(p.nombre).includes(f.texto);
        const porMarca = f.marcas.length === 0 || f.marcas.includes(p.marca);
        const porTipo = f.tipos.length === 0 || f.tipos.includes(p.tipo);
        const porCategoria = f.categoria === "" || p.categoria === f.categoria;
        return porTexto && porMarca && porTipo && porCategoria && enRangoPrecio(p.precio, f.precio);
    }

    function calcularEstadisticas(lista) {
        let suma = 0;
        let minimo = Infinity;
        let maximo = 0;
        for (const p of lista) {
            suma += p.precio;
            if (p.precio < minimo) minimo = p.precio;
            if (p.precio > maximo) maximo = p.precio;
        }
        const promedio = lista.length > 0 ? suma / lista.length : 0;
        return { promedio: promedio, minimo: minimo, maximo: maximo };
    }

    function crearTarjeta(p) {
        const tarjeta = document.createElement("article");
        tarjeta.className = "caja-producto";

        const imagen = document.createElement("img");
        imagen.src = p.imagen;
        imagen.alt = p.nombre;
        imagen.loading = "lazy";

        const titulo = document.createElement("h3");
        titulo.textContent = p.nombre;

        const detalle = document.createElement("small");
        detalle.className = "detalle-producto";
        detalle.textContent = nombreTipo(p.tipo) + (p.marca !== "" ? " · " + nombreMarca(p.marca) : "");

        const precio = document.createElement("p");
        precio.className = "precio";
        precio.textContent = formatearPrecio(p.precio);

        // Botón que abre el modal (guarda la posición en PRODUCTOS)
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-detalle";
        boton.dataset.indice = String(PRODUCTOS.indexOf(p));
        boton.textContent = "Ver detalle";
        boton.setAttribute("aria-label", "Ver detalle de " + p.nombre);

        tarjeta.appendChild(imagen);

        // Insignia comercial (si el producto tiene etiqueta)
        if (p.etiqueta) {
            const insignia = document.createElement("span");
            insignia.className = "etiqueta-novedad";
            insignia.textContent = p.etiqueta;
            tarjeta.appendChild(insignia);
        }

        tarjeta.append(titulo, detalle, precio, boton);
        return tarjeta;
    }

    // Contenido del modal: ficha técnica y comparación con el promedio de su categoría
    function crearDetalle(p) {
        const contenedor = document.createElement("div");
        contenedor.className = "detalle-modal";

        const imagen = document.createElement("img");
        imagen.src = p.imagen;
        imagen.alt = p.nombre;

        const info = document.createElement("div");

        // Reseña comercial antes de las especificaciones
        if (p.descripcion) {
            const descripcion = document.createElement("p");
            descripcion.textContent = p.descripcion;
            info.appendChild(descripcion);
        }

        // Arreglo bidimensional [etiqueta, valor]
        const datos = [
            ["Categoría", nombreCategoria(p.categoria)],
            ["Tipo", nombreTipo(p.tipo)],
            ["Marca", p.marca !== "" ? nombreMarca(p.marca) : "Sin marca"],
            ["Precio", formatearPrecio(p.precio)]
        ];

        // Stock real disponible
        if (typeof p.stock === "number") {
            datos.push(["Stock disponible", p.stock + " unidades"]);
        }

        // Especificaciones técnicas: arreglo 2D [especificación, valor]
        if (Array.isArray(p.specs)) {
            for (let i = 0; i < p.specs.length; i++) {
                datos.push([p.specs[i][0], p.specs[i][1]]);
            }
        }

        const lista = document.createElement("ul");
        lista.className = "detalle-lista";
        for (let i = 0; i < datos.length; i++) {
            const item = document.createElement("li");
            const etiqueta = document.createElement("strong");
            etiqueta.textContent = datos[i][0] + ": ";
            item.append(etiqueta, datos[i][1]);
            lista.appendChild(item);
        }

        const comparacion = document.createElement("p");
        comparacion.className = "detalle-comparacion";
        comparacion.textContent = textoComparacion(p);

        const acciones = document.createElement("div");
        acciones.className = "botones-form";

        const verCategoria = document.createElement("button");
        verCategoria.type = "button";
        verCategoria.className = "boton-accion";
        verCategoria.textContent = "Ver la categoría";
        verCategoria.addEventListener("click", () => {
            Modal.cerrar();
            location.hash = p.categoria; // dispara hashchange
        });

        // El cotizador preselecciona el producto por su índice
        const cotizar = document.createElement("a");
        cotizar.href = "cotizador.html?producto=" + PRODUCTOS.indexOf(p);
        cotizar.className = "boton boton-secundario";
        cotizar.textContent = "Ir al cotizador";

        acciones.append(verCategoria, cotizar);
        info.append(lista, comparacion, acciones);
        contenedor.append(imagen, info);
        return contenedor;
    }

    // Compara el precio con el promedio de su categoría
    function textoComparacion(p) {
        const misma = PRODUCTOS.filter(x => x.categoria === p.categoria);
        const promedio = calcularEstadisticas(misma).promedio;
        const diferencia = (p.precio - promedio) / promedio * 100;

        if (Math.abs(diferencia) < 1) {
            return "Precio similar al promedio de su categoría.";
        } else if (diferencia < 0) {
            return Math.round(Math.abs(diferencia)) + "% por debajo del promedio de su categoría.";
        } else {
            return Math.round(diferencia) + "% por encima del promedio de su categoría.";
        }
    }

    function abrirDetalle(indice) {
        const p = PRODUCTOS[indice];
        if (!p || typeof Modal === "undefined") return;
        Modal.abrir(p.nombre, crearDetalle(p));
    }

    function vaciarGrilla() {
        while (grilla.firstChild) {
            grilla.removeChild(grilla.firstChild);
        }
    }

    function mostrarResumen(lista) {
        let texto = "Mostrando " + textoCantidad(lista.length) + " de " + PRODUCTOS.length + ".";
        if (categoriaActual !== "") {
            texto += " Categoría: " + nombreCategoria(categoriaActual) + ".";
        }
        if (lista.length > 0) {
            const e = calcularEstadisticas(lista);
            texto += " Precio promedio: " + formatearPrecio(e.promedio) +
                     " | Mínimo: " + formatearPrecio(e.minimo) +
                     " | Máximo: " + formatearPrecio(e.maximo);
        }
        contador.textContent = texto;
    }

    // Marca la categoría activa
    function marcarCategoria() {
        document.querySelectorAll(".categorias-circulos a").forEach(enlace => {
            enlace.classList.toggle("activa", enlace.getAttribute("href") === "#" + categoriaActual);
        });
    }

    function actualizar() {
        const filtros = leerFiltros();
        const lista = PRODUCTOS.filter(p => cumpleFiltros(p, filtros));

        vaciarGrilla();
        if (lista.length === 0) {
            const vacio = document.createElement("p");
            vacio.className = "sin-resultados";
            vacio.textContent = "No se encontraron productos con esos filtros.";
            grilla.appendChild(vacio);
        } else {
            lista.forEach(p => grilla.appendChild(crearTarjeta(p)));
        }
        mostrarResumen(lista);
        marcarCategoria();
    }

    // Categoría desde el hash (#baterias)
    function leerCategoriaDeHash() {
        const id = location.hash.slice(1);
        return nombreCategoria(id) !== "" ? id : "";
    }

    function irAResultados() {
        grilla.closest("section").scrollIntoView({ behavior: "smooth" });
    }

    function iniciar() {
        formulario = document.querySelector('form[role="search"]');
        grilla = document.querySelector(".grilla-catalogo");
        contador = document.querySelector(".contenido-lateral p");
        if (!formulario || !grilla || !contador) return;

        // Un solo oyente para todos los botones "Ver detalle"
        grilla.addEventListener("click", evento => {
            const boton = evento.target.closest(".btn-detalle");
            if (boton) abrirDetalle(Number(boton.dataset.indice));
        });

        categoriaActual = leerCategoriaDeHash();
        actualizar();
        if (categoriaActual !== "") irAResultados();

        formulario.addEventListener("input", actualizar);

        formulario.addEventListener("submit", evento => {
            evento.preventDefault();
            actualizar();
        });

        formulario.addEventListener("reset", () => {
            categoriaActual = "";
            try {
                history.replaceState(null, "", location.pathname + location.search);
            } catch (error) {
                // Sin soporte en file://
            }
            setTimeout(actualizar, 0);
        });

        window.addEventListener("hashchange", () => {
            categoriaActual = leerCategoriaDeHash();
            actualizar();
            irAResultados();
        });
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();