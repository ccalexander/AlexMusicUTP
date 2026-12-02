"use strict";

// Ranking Top Ventas con arreglo bidimensional y ordenamiento burbuja (IIFE)
(function () {
    // Ventas [indiceProducto, unidadesVendidas, tendencia]: arreglo bidimensional
    const VENTAS_PRODUCTOS = [
        [0, 42, "sube"],
        [1, 28, "sube"],
        [2, 51, "mantiene"],
        [3, 185, "sube"],
        [4, 140, "sube"],
        [5, 112, "mantiene"],
        [6, 64, "sube"],
        [7, 49, "baja"],
        [8, 168, "sube"],
        [9, 76, "sube"],
        [10, 95, "mantiene"],
        [11, 130, "sube"],
        [12, 58, "sube"],
        [13, 89, "mantiene"],
        [14, 34, "baja"],
        [15, 47, "sube"]
    ];

    let categoriaActiva = "todos";
    let criterioOrden = "ventas";

    // Busca nombre de categoría en CATEGORIAS (datos.js)
    function nombreCategoria(id) {
        if (id === "todos") return "Todas las categorías";
        for (let i = 0; i < CATEGORIAS.length; i++) {
            if (CATEGORIAS[i][0] === id) return CATEGORIAS[i][1];
        }
        return "";
    }

    // Columna de la matriz según criterio elegido
    function columnaOrden(criterio) {
        switch (criterio) {
            case "ingresos":
                return 2;
            case "precio":
                return 3;
            default:
                return 1;
        }
    }

    // Tendencia: ícono SVG local + texto accesible
    function crearTendencia(tendencia) {
        let nombreIcono = "tendencia-igual";
        let texto = "Estable";

        switch (tendencia) {
            case "sube":
                nombreIcono = "tendencia-sube";
                texto = "En alza";
                break;
            case "baja":
                nombreIcono = "tendencia-baja";
                texto = "Baja";
                break;
            default:
                break;
        }

        const contenedor = document.createElement("span");
        contenedor.className = "ranking-tendencia tendencia-" + tendencia;

        const icono = document.createElement("span");
        icono.className = "icono icono-" + nombreIcono;
        icono.setAttribute("aria-hidden", "true");

        contenedor.append(icono, texto);
        return contenedor;
    }

    // Construye matriz filtrada: [indiceProducto, unidades, ingresos, precio, tendencia]
    function construirMatriz(categoria) {
        const matriz = [];
        for (let i = 0; i < VENTAS_PRODUCTOS.length; i++) {
            const indice = VENTAS_PRODUCTOS[i][0];
            const unidades = VENTAS_PRODUCTOS[i][1];
            const tendencia = VENTAS_PRODUCTOS[i][2];
            const prod = PRODUCTOS[indice];

            if (prod && (categoria === "todos" || prod.categoria === categoria)) {
                const ingresos = prod.precio * unidades;
                matriz.push([indice, unidades, ingresos, prod.precio, tendencia]);
            }
        }
        return matriz;
    }

    // Ordenamiento burbuja descendente por columna
    function ordenarBurbuja(matriz, columna) {
        const n = matriz.length;
        for (let i = 0; i < n - 1; i++) {
            for (let j = 0; j < n - 1 - i; j++) {
                if (matriz[j][columna] < matriz[j + 1][columna]) {
                    const aux = matriz[j];
                    matriz[j] = matriz[j + 1];
                    matriz[j + 1] = aux;
                }
            }
        }
        return matriz;
    }

    function vaciar(nodo) {
        while (nodo.firstChild) {
            nodo.removeChild(nodo.firstChild);
        }
    }

    // Contenido del modal reutilizando Modal.abrir
    function crearDetalleModal(fila, puesto) {
        const prod = PRODUCTOS[fila[0]];
        const contenedor = document.createElement("div");
        contenedor.className = "detalle-modal";

        const imagen = document.createElement("img");
        imagen.src = prod.imagen;
        imagen.alt = prod.nombre;

        const info = document.createElement("div");

        // Reseña comercial (si existe en datos.js)
        if (prod.descripcion) {
            const descripcion = document.createElement("p");
            descripcion.textContent = prod.descripcion;
            info.appendChild(descripcion);
        }

        const datos = [
            ["Puesto actual", "#" + puesto + " en " + nombreCategoria(categoriaActiva)],
            ["Categoría", nombreCategoria(prod.categoria)],
            ["Precio unitario", formatearPrecio(prod.precio)]
        ];

        // Stock real disponible
        if (typeof prod.stock === "number") {
            datos.push(["Stock disponible", prod.stock + " unidades"]);
        }

        datos.push(
            ["Unidades vendidas", fila[1] + " uds."],
            ["Ingresos del mes", formatearPrecio(fila[2])],
            ["Tendencia", crearTendencia(fila[4])]
        );

        // Ficha técnica: arreglo 2D [especificación, valor]
        if (Array.isArray(prod.specs)) {
            for (let i = 0; i < prod.specs.length; i++) {
                datos.push([prod.specs[i][0], prod.specs[i][1]]);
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

        const acciones = document.createElement("div");
        acciones.className = "botones-form";

        const irCatalogo = document.createElement("a");
        irCatalogo.href = "catalogos.html#" + prod.categoria;
        irCatalogo.className = "boton";
        irCatalogo.textContent = "Ver categoría";

        const irCotizar = document.createElement("a");
        irCotizar.href = "cotizador.html?producto=" + fila[0];
        irCotizar.className = "boton boton-secundario";
        irCotizar.textContent = "Cotizar ahora";

        acciones.append(irCatalogo, irCotizar);
        info.append(lista, acciones);
        contenedor.append(imagen, info);
        return contenedor;
    }

    // Crea cada fila visual del ranking
    function crearItemRanking(fila, puesto, valorMaximo, col) {
        const prod = PRODUCTOS[fila[0]];
        const item = document.createElement("li");
        item.className = "item-ranking";

        const medalla = document.createElement("span");
        medalla.className = "puesto-ranking";
        if (puesto === 1) medalla.classList.add("puesto-oro");
        else if (puesto === 2) medalla.classList.add("puesto-plata");
        else if (puesto === 3) medalla.classList.add("puesto-bronce");
        medalla.textContent = "#" + puesto;

        const imagen = document.createElement("img");
        imagen.src = prod.imagen;
        imagen.alt = prod.nombre;
        imagen.className = "ranking-img";
        imagen.loading = "lazy";

        const info = document.createElement("div");
        info.className = "ranking-info";

        const titulo = document.createElement("h3");
        titulo.textContent = prod.nombre;

        const meta = document.createElement("p");
        meta.className = "ranking-meta";
        meta.textContent = nombreCategoria(prod.categoria) + " · " + fila[1] + " vendidos · Ingresos: " + formatearPrecio(fila[2]);

        const barra = document.createElement("progress");
        barra.className = "ranking-barra";
        barra.max = valorMaximo > 0 ? valorMaximo : 1;
        barra.value = fila[col];
        barra.setAttribute("aria-label", "Rendimiento de " + prod.nombre);

        info.append(titulo, meta, barra);

        const lateral = document.createElement("div");
        lateral.className = "ranking-acciones";

        const precio = document.createElement("p");
        precio.className = "precio";
        precio.textContent = formatearPrecio(prod.precio);

        const tendencia = crearTendencia(fila[4]);

        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "btn-detalle";
        boton.textContent = "Ver ficha";
        boton.addEventListener("click", () => {
            if (typeof Modal !== "undefined") {
                Modal.abrir(prod.nombre, crearDetalleModal(fila, puesto));
            }
        });

        lateral.append(precio, tendencia, boton);
        item.append(medalla, imagen, info, lateral);
        return item;
    }

    // Actualiza indicadores del <aside>
    function actualizarIndicadores() {
        const lista = document.getElementById("resumen-ventas");
        if (!lista) return;
        vaciar(lista);

        const globalOrdenado = ordenarBurbuja(construirMatriz("todos"), 1);
        let totalUnidades = 0;
        let totalIngresos = 0;

        for (let i = 0; i < globalOrdenado.length; i++) {
            totalUnidades += globalOrdenado[i][1];
            totalIngresos += globalOrdenado[i][2];
        }

        const lider = PRODUCTOS[globalOrdenado[0][0]];
        const metricas = [
            ["Líder en unidades", lider.nombre + " (" + globalOrdenado[0][1] + " uds.)"],
            ["Total unidades del mes", totalUnidades + " productos"],
            ["Facturación acumulada", formatearPrecio(totalIngresos)]
        ];

        metricas.forEach(([etiqueta, valor]) => {
            const li = document.createElement("li");
            const fuerte = document.createElement("strong");
            fuerte.textContent = etiqueta + ": ";
            li.append(fuerte, valor);
            lista.appendChild(li);
        });
    }

    function renderizar() {
        const listaDom = document.getElementById("lista-ranking");
        const estado = document.getElementById("estado-ranking");
        if (!listaDom || !estado) return;

        const col = columnaOrden(criterioOrden);
        const matriz = ordenarBurbuja(construirMatriz(categoriaActiva), col);
        const maximo = matriz.length > 0 ? matriz[0][col] : 1;

        vaciar(listaDom);
        matriz.forEach((fila, idx) => {
            listaDom.appendChild(crearItemRanking(fila, idx + 1, maximo, col));
        });

        estado.textContent = "Mostrando " + matriz.length + " productos en " + nombreCategoria(categoriaActiva) + ".";
    }

    function crearPestanas() {
        const contenedor = document.getElementById("tabs-ranking");
        if (!contenedor) return;

        const opciones = [["todos", "Todos"]].concat(CATEGORIAS);
        opciones.forEach(([id, nombre]) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "tab-btn" + (id === categoriaActiva ? " activa" : "");
            btn.textContent = nombre;
            btn.setAttribute("role", "tab");
            btn.setAttribute("aria-selected", String(id === categoriaActiva));

            btn.addEventListener("click", () => {
                categoriaActiva = id;
                contenedor.querySelectorAll(".tab-btn").forEach(b => {
                    const activo = b === btn;
                    b.classList.toggle("activa", activo);
                    b.setAttribute("aria-selected", String(activo));
                });
                renderizar();
            });

            contenedor.appendChild(btn);
        });
    }

    function iniciar() {
        if (!document.getElementById("lista-ranking") || typeof PRODUCTOS === "undefined") return;

        crearPestanas();
        actualizarIndicadores();
        renderizar();

        const selector = document.getElementById("criterio-orden");
        if (selector) {
            selector.addEventListener("change", () => {
                criterioOrden = selector.value;
                renderizar();
            });
        }
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();
