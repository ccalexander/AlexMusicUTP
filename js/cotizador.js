"use strict";

// Cotizador interactivo
(function () {
    // Formas de pago [id, nombre, ajuste]: arreglo bidimensional
    const FORMAS_PAGO = [
        ["contado", "Contado (5 % de descuento)", -0.05],
        ["tarjeta", "Tarjeta, 1 pago", 0],
        ["cuotas3", "3 cuotas (3 % de recargo)", 0.03],
        ["cuotas6", "6 cuotas (6 % de recargo)", 0.06]
    ];

    const TASA_IGV = 0.18;
    const TASA_GARANTIA = 0.08;
    const COSTO_ENVIO = 25;
    const ENVIO_GRATIS_DESDE = 1000;
    const VIGENCIA_DIAS = 7;
    const MAX_UNIDADES = 20;
    const CLAVE_COTIZACION = "alexmusic_cotizacion";

    // Líneas [producto, precio, cantidad, subtotal]: arreglo bidimensional
    let cotizacion = [];

    // Ícono SVG local (máscara CSS): hereda el color del botón
    function crearIcono(nombre) {
        const icono = document.createElement("span");
        icono.className = "icono icono-" + nombre;
        icono.setAttribute("aria-hidden", "true");
        return icono;
    }

    function redondear(numero) {
        return Math.round(numero * 100) / 100;
    }

    // Guarda solo [nombre, cantidad]; el precio se toma de PRODUCTOS al restaurar
    function guardarCotizacion() {
        try {
            if (cotizacion.length === 0) {
                localStorage.removeItem(CLAVE_COTIZACION);
                return;
            }
            const resumen = cotizacion.map(linea => [linea[0], linea[2]]);
            localStorage.setItem(CLAVE_COTIZACION, JSON.stringify(resumen));
        } catch (e) {
        }
    }

    function cargarCotizacion() {
        const lineas = [];
        try {
            const texto = localStorage.getItem(CLAVE_COTIZACION);
            if (texto === null) return lineas;

            const guardado = JSON.parse(texto);
            if (!Array.isArray(guardado)) return lineas;

            for (let i = 0; i < guardado.length; i++) {
                const item = guardado[i];
                if (!Array.isArray(item) || item.length < 2) continue;

                const nombre = item[0];
                const cantidad = item[1];
                if (typeof nombre !== "string") continue;
                if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > MAX_UNIDADES) continue;

                const p = PRODUCTOS.find(x => x.nombre === nombre);
                if (!p) continue;

                // Evita líneas duplicadas del mismo producto
                const yaExiste = lineas.some(linea => linea[0] === p.nombre);
                if (yaExiste) continue;

                lineas.push([p.nombre, p.precio, cantidad, p.precio * cantidad]);
            }
        } catch (e) {
            // Datos corruptos o sin soporte: se parte de una cotización vacía
            return [];
        }
        return lineas;
    }

    function tasaPago(id) {
        for (let i = 0; i < FORMAS_PAGO.length; i++) {
            if (FORMAS_PAGO[i][0] === id) return FORMAS_PAGO[i][2];
        }
        return 0;
    }

    function numeroCuotas(id) {
        switch (id) {
            case "cuotas3": return 3;
            case "cuotas6": return 6;
            default: return 1;
        }
    }

    function calcularTotales(lineas, pagoId, conEnvio, conGarantia) {
        let subtotal = 0;
        let unidades = 0;
        let mayor = null;

        for (const linea of lineas) {
            subtotal += linea[3];
            unidades += linea[2];
            if (mayor === null || linea[3] > mayor[3]) mayor = linea;
        }

        let tasaDescuento = 0;
        if (subtotal >= 5000) {
            tasaDescuento = 0.10;
        } else if (subtotal >= 2000) {
            tasaDescuento = 0.05;
        }

        const descuento = subtotal * tasaDescuento;
        const base = subtotal - descuento;
        const ajustePago = base * tasaPago(pagoId);
        const garantia = conGarantia ? base * TASA_GARANTIA : 0;
        const envio = (conEnvio && unidades > 0 && base < ENVIO_GRATIS_DESDE) ? COSTO_ENVIO : 0;

        const total = redondear(base + ajustePago + garantia + envio);
        const cuotas = numeroCuotas(pagoId);

        return {
            subtotal: redondear(subtotal),
            unidades: unidades,
            mayor: mayor,
            tasaDescuento: tasaDescuento,
            descuento: redondear(descuento),
            ajustePago: redondear(ajustePago),
            garantia: redondear(garantia),
            envio: envio,
            total: total,
            igv: redondear(total - total / (1 + TASA_IGV)),
            cuotas: cuotas,
            valorCuota: redondear(total / cuotas),
            puntos: Math.floor(total / 10),
            faltante: redondear(10 - (total % 10))
        };
    }

    function armarFilas(t, conEnvio, conGarantia) {
        const filas = [["Subtotal", formatearPrecio(t.subtotal)]];

        if (t.tasaDescuento > 0) {
            filas.push(["Descuento por volumen (" + Math.round(t.tasaDescuento * 100) + " %)", "- " + formatearPrecio(t.descuento)]);
        }
        if (t.ajustePago < 0) {
            filas.push(["Descuento por pago al contado", "- " + formatearPrecio(-t.ajustePago)]);
        } else if (t.ajustePago > 0) {
            filas.push(["Recargo por cuotas", "+ " + formatearPrecio(t.ajustePago)]);
        }
        if (conGarantia) {
            filas.push(["Garantía extendida (" + Math.round(TASA_GARANTIA * 100) + " %)", "+ " + formatearPrecio(t.garantia)]);
        }
        if (conEnvio) {
            filas.push(["Envío a domicilio", t.envio === 0 ? "Gratis" : "+ " + formatearPrecio(t.envio)]);
        }
        filas.push(["Incluye IGV (" + Math.round(TASA_IGV * 100) + " %)", formatearPrecio(t.igv)]);
        if (t.cuotas > 1) {
            filas.push(["Cuota mensual (" + t.cuotas + " cuotas)", formatearPrecio(t.valorCuota)]);
        }
        filas.push(["TOTAL", formatearPrecio(t.total), true]);
        return filas;
    }

    // Minúsculas y sin tildes para comparar nombres
    function normalizar(texto) {
        return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    }

    function buscarIndiceProducto(valor) {
        const limpio = valor.trim();
        if (limpio === "") return -1;

        if (/^\d+$/.test(limpio)) {
            const indice = Number(limpio);
            return indice < PRODUCTOS.length ? indice : -1;
        }

        const buscado = normalizar(limpio);
        for (let i = 0; i < PRODUCTOS.length; i++) {
            if (normalizar(PRODUCTOS[i].nombre) === buscado) return i;
        }
        return -1;
    }

    function agregarProducto(indice, cantidad) {
        const p = PRODUCTOS[indice];
        if (!p) return false;

        for (let i = 0; i < cotizacion.length; i++) {
            if (cotizacion[i][0] === p.nombre) {
                if (cotizacion[i][2] + cantidad > MAX_UNIDADES) {
                    alert("Máximo " + MAX_UNIDADES + " unidades por producto.");
                    return false;
                }
                cotizacion[i][2] += cantidad;
                cotizacion[i][3] = cotizacion[i][1] * cotizacion[i][2];
                return true;
            }
        }
        cotizacion.push([p.nombre, p.precio, cantidad, p.precio * cantidad]);
        return true;
    }

    function vaciarElemento(elemento) {
        while (elemento.firstChild) {
            elemento.removeChild(elemento.firstChild);
        }
    }

    function crearCelda(texto) {
        const celda = document.createElement("td");
        celda.textContent = texto;
        return celda;
    }

    // Edita la cantidad de una línea (CRUD: actualizar); false si se cancela o es inválida
    function editarCantidad(indice) {
        const linea = cotizacion[indice];
        if (!linea) return false;

        const respuesta = prompt("Nueva cantidad para " + linea[0] + " (1 a " + MAX_UNIDADES + "):", linea[2]);
        if (respuesta === null) return false;

        const texto = respuesta.trim();
        const cantidad = Number(texto);
        if (texto === "" || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > MAX_UNIDADES) {
            alert("La cantidad debe ser un número entero entre 1 y " + MAX_UNIDADES + ".");
            return false;
        }

        linea[2] = cantidad;
        linea[3] = linea[1] * cantidad;
        return true;
    }

    function dibujarLineas() {
        const cuerpo = document.querySelector("#tabla-cotizacion tbody");
        vaciarElemento(cuerpo);

        if (cotizacion.length === 0) {
            const fila = document.createElement("tr");
            const celda = crearCelda("Aún no agregaste productos.");
            celda.colSpan = 5;
            fila.appendChild(celda);
            cuerpo.appendChild(fila);
            return;
        }

        cotizacion.forEach((linea, i) => {
            const fila = document.createElement("tr");
            fila.append(crearCelda(linea[0]), crearCelda(formatearPrecio(linea[1])), crearCelda(linea[2]), crearCelda(formatearPrecio(linea[3])));

            const boton = document.createElement("button");
            boton.type = "button";
            boton.className = "btn-quitar";
            boton.appendChild(crearIcono("cerrar"));
            boton.dataset.accion = "quitar";
            boton.dataset.indice = i;
            boton.setAttribute("aria-label", "Quitar " + linea[0]);
            const botonEditar = document.createElement("button");
            botonEditar.type = "button";
            botonEditar.className = "btn-editar";
            botonEditar.textContent = "Editar";
            botonEditar.dataset.accion = "editar";
            botonEditar.dataset.indice = i;
            botonEditar.setAttribute("aria-label", "Editar cantidad de " + linea[0]);

            const contenedorAcciones = document.createElement("div");
            contenedorAcciones.className = "acciones-tabla";
            contenedorAcciones.append(botonEditar, boton);

            const celdaBoton = document.createElement("td");
            celdaBoton.appendChild(contenedorAcciones);
            fila.appendChild(celdaBoton);

            cuerpo.appendChild(fila);
        });
    }

    function opcionesActuales() {
        return {
            pago: document.getElementById("pago").value,
            envio: document.getElementById("envio").checked,
            garantia: document.getElementById("garantia").checked
        };
    }

    function dibujarResumen() {
        const o = opcionesActuales();
        const t = calcularTotales(cotizacion, o.pago, o.envio, o.garantia);
        const cuerpo = document.querySelector("#tabla-resumen tbody");
        vaciarElemento(cuerpo);

        armarFilas(t, o.envio, o.garantia).forEach(([concepto, valor, esTotal]) => {
            const fila = document.createElement("tr");
            if (esTotal) fila.className = "total";
            fila.append(crearCelda(concepto), crearCelda(valor));
            cuerpo.appendChild(fila);
        });

        const extras = document.getElementById("extras");
        if (t.unidades > 0) {
            extras.textContent = "Unidades: " + t.unidades +
                " | Mayor valor: " + t.mayor[0] +
                " | Puntos de fidelidad: " + t.puntos +
                " (te faltan " + formatearPrecio(t.faltante) + " para el siguiente)";
        } else {
            extras.textContent = "";
        }
    }

    function actualizar() {
        dibujarLineas();
        dibujarResumen();
    }

    function mostrarAviso(texto) {
        const contenedor = document.getElementById("aviso-cotizacion");
        vaciarElemento(contenedor);
        if (texto === "") return;

        const caja = document.createElement("div");
        caja.className = "mensaje-exito";
        caja.setAttribute("role", "status");
        caja.textContent = texto;
        contenedor.appendChild(caja);
    }

    function finalizarCotizacion() {
        if (cotizacion.length === 0) {
            alert("Agrega al menos un producto.");
            return;
        }

        const nombre = prompt("Nombre para la cotización:");
        if (nombre === null || nombre.trim() === "") {
            alert("Cotización cancelada: falta el nombre.");
            return;
        }

        const o = opcionesActuales();
        const t = calcularTotales(cotizacion, o.pago, o.envio, o.garantia);
        const vence = new Date();
        vence.setDate(vence.getDate() + VIGENCIA_DIAS);

        mostrarAviso("Cotización para " + nombre.trim() + ": " + t.unidades + " unidades, total " +
            formatearPrecio(t.total) + ". Válida hasta el " + vence.toLocaleDateString("es-PE") + ".");
    }

    function iniciar() {
        const formulario = document.getElementById("form-cotizador");
        if (!formulario) return;

        const selProducto = document.getElementById("producto");
        const selPago = document.getElementById("pago");
        const inputCantidad = document.getElementById("cantidad");

        PRODUCTOS.forEach((p, i) => selProducto.add(new Option(p.nombre + " - " + formatearPrecio(p.precio), i)));
        FORMAS_PAGO.forEach(f => selPago.add(new Option(f[1], f[0])));

        // Restaura la cotización guardada (si existe y es válida)
        cotizacion = cargarCotizacion();

        // Preselección desde otras vistas (?producto=...)
        const parametro = new URLSearchParams(window.location.search).get("producto");
        if (parametro !== null) {
            const indice = buscarIndiceProducto(parametro);
            if (indice !== -1) {
                selProducto.value = String(indice);
                mostrarAviso("Producto preseleccionado: " + PRODUCTOS[indice].nombre + ". Indica la cantidad y agrégalo a tu cotización.");
            }
        }

        formulario.noValidate = true;
        formulario.addEventListener("submit", evento => {
            evento.preventDefault();
            const cantidad = Number(inputCantidad.value);

            if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > MAX_UNIDADES) {
                alert("La cantidad debe ser un número entero entre 1 y " + MAX_UNIDADES + ".");
                inputCantidad.focus();
                return;
            }
            if (agregarProducto(Number(selProducto.value), cantidad)) {
                inputCantidad.value = 1;
                mostrarAviso("");
                guardarCotizacion();
                actualizar();
            }
        });

        ["pago", "envio", "garantia"].forEach(id => {
            document.getElementById(id).addEventListener("change", dibujarResumen);
        });

        document.querySelector("#tabla-cotizacion tbody").addEventListener("click", evento => {
            const boton = evento.target.closest("button[data-accion]");
            if (!boton) return;

            const indice = Number(boton.dataset.indice);
            mostrarAviso("");

            if (boton.dataset.accion === "editar") {
                if (!editarCantidad(indice)) return;
            } else if (boton.dataset.accion === "quitar") {
                cotizacion.splice(indice, 1);
            } else {
                return;
            }

            guardarCotizacion();
            actualizar();
        });

        document.getElementById("vaciar").addEventListener("click", () => {
            if (cotizacion.length > 0 && confirm("¿Vaciar la cotización?")) {
                cotizacion = [];
                mostrarAviso("");
                guardarCotizacion();
                actualizar();
            }
        });

        document.getElementById("finalizar").addEventListener("click", finalizarCotizacion);

        actualizar();
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();