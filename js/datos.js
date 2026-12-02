"use strict";

// Categorías [id, nombre]: arreglo bidimensional
const CATEGORIAS = [
    ["baterias", "Baterías"],
    ["casetes-cds", "Casetes y CDs"],
    ["vinilos", "Discos de vinilo"],
    ["audio-profesional", "Audio profesional"]
];

// Rangos de precio [id, mínimo, máximo]: arreglo bidimensional
const RANGOS_PRECIO = [
    ["todos", 0, Infinity],
    ["hasta-100", 0, 100],
    ["100-500", 100, 500],
    ["500-1500", 500, 1500],
    ["mas-1500", 1500, Infinity]
];

// Clase Producto: modelo de cada artículo del catálogo
class Producto {
    constructor(nombre, categoria, marca, tipo, precio, imagen, stock, etiqueta, descripcion, specs) {
        this.nombre = nombre;
        this.categoria = categoria;
        this.marca = marca;
        this.tipo = tipo;
        this.precio = precio;
        this.imagen = imagen;
        this.stock = stock;
        this.etiqueta = etiqueta;
        this.descripcion = descripcion;
        this.specs = specs;
    }

    // Precio final sumando IGV (18 % por defecto), redondeado a 2 decimales
    calcularPrecioConIGV(tasa = 0.18) {
        return Math.round(this.precio * (1 + tasa) * 100) / 100;
    }

    // Indica si hay unidades suficientes para la cantidad pedida
    tieneStock(cantidad = 1) {
        return Number.isInteger(cantidad) && cantidad > 0 && this.stock >= cantidad;
    }
}

// Productos: arreglo unidimensional de objetos (índices 0..15)
// stock: unidades | etiqueta: insignia comercial | descripcion: reseña breve | specs: [especificación, valor]
const PRODUCTOS = [
    new Producto("Batería Acústica Pro", "baterias", "pearl", "instrumentos", 2499, "imagenes/bateria-producto.jpg",
        6, "Top ventas",
        "Una batería de cinco piezas con sonido cálido y pegada profunda, lista para el escenario y el estudio.",
        [["Cascos", "Abedul 6 capas"], ["Configuración", "5 piezas + herrajes"], ["Garantía", "24 meses"]]),
    new Producto("Batería Electrónica Compacta", "baterias", "roland", "instrumentos", 3150, "imagenes/bateria-producto.jpg",
        4, "Envío gratis",
        "Practica a cualquier hora con parches de malla silenciosos y una respuesta que se siente como la acústica.",
        [["Parches", "Malla de doble capa"], ["Conexiones", "USB MIDI + salida de audio"], ["Garantía", "24 meses"]]),
    new Producto("Set de Platos 3 piezas", "baterias", "pearl", "accesorios", 890, "imagenes/bateria-producto.jpg",
        12, "",
        "Hi-hat, crash y ride con brillo definido para completar tu set sin perder carácter.",
        [["Aleación", "Bronce B20"], ["Medidas", "14\" hi-hat, 16\" crash, 20\" ride"], ["Garantía", "12 meses"]]),
    new Producto("Baquetas 5A de Madera", "baterias", "yamaha", "accesorios", 45, "imagenes/bateria-producto.jpg",
        25, "",
        "El par esencial de todo baterista: balance ligero, rebote controlado y gran resistencia.",
        [["Material", "Madera de arce"], ["Modelo", "5A con punta de madera"], ["Presentación", "1 par"]]),

    new Producto("Casete Rock Clásico", "casetes-cds", "", "formatos", 35, "imagenes/casete.jpg",
        18, "",
        "Revive el rock de siempre en cinta, con ese calor analógico que ningún streaming iguala.",
        [["Formato", "Casete estéreo"], ["Duración", "90 minutos"], ["Estado", "Nuevo sellado"]]),
    new Producto("CD Original Pop", "casetes-cds", "", "formatos", 45, "imagenes/casete.jpg",
        20, "",
        "Edición física original con libreto, ideal para quienes disfrutan tener su música en la mano.",
        [["Formato", "CD de audio"], ["Incluye", "Libreto a color"], ["Estado", "Nuevo sellado"]]),
    new Producto("Reproductor de Casetes Portátil", "casetes-cds", "audio-technica", "equipos", 180, "imagenes/casete.jpg",
        9, "",
        "Lleva tus casetes a todas partes con un reproductor compacto de sonido limpio y manejo simple.",
        [["Salida", "Jack de audífonos 3.5 mm"], ["Alimentación", "Baterías AA o USB"], ["Garantía", "12 meses"]]),
    new Producto("Estuche para 24 CDs", "casetes-cds", "", "accesorios", 55, "imagenes/casete.jpg",
        15, "",
        "Protege y organiza tu colección con fundas acolchadas y un cierre resistente.",
        [["Capacidad", "24 discos"], ["Material", "Nylon acolchado"], ["Cierre", "Cremallera doble"]]),

    new Producto("Vinilo de Colección Clasico", "vinilos", "", "formatos", 120, "imagenes/vinil-producto.jpg",
        8, "Edición 180g",
        "Prensado pesado para coleccionistas que buscan un sonido profundo y una pieza para exhibir.",
        [["Peso", "180 g"], ["Formato", "LP 12\" a 33 RPM"], ["Funda", "Interior antiestática"]]),
    new Producto("Tornamesa Bluetooth", "vinilos", "audio-technica", "equipos", 650, "imagenes/vinil-producto.jpg",
        7, "Top ventas",
        "Disfruta tus vinilos con parlantes por cable o inalámbricos en una tornamesa de arranque sencillo.",
        [["Velocidades", "33 y 45 RPM"], ["Conectividad", "Bluetooth + salida RCA"], ["Garantía", "12 meses"]]),
    new Producto("Vinilo Edición Limitada", "vinilos", "", "formatos", 180, "imagenes/vinil-producto.jpg",
        5, "Edición 180g",
        "Tirada numerada en vinilo de color: una joya para coleccionistas que no vuelve a prensarse.",
        [["Peso", "180 g"], ["Edición", "Numerada, tirada limitada"], ["Formato", "LP 12\" a 33 RPM"]]),
    new Producto("Kit de Limpieza para Discos", "vinilos", "audio-technica", "accesorios", 75, "imagenes/vinil-producto.jpg",
        22, "",
        "Elimina polvo y estática para que cada surco suene como el primer día y cuides tu inversión.",
        [["Incluye", "Cepillo, líquido y paño"], ["Líquido", "Fórmula antiestática"], ["Uso", "Discos de vinilo"]]),

    new Producto("Consola de Audio 12 Canales", "audio-profesional", "behringer", "equipos", 1200, "imagenes/consola-producto.jpeg",
        10, "Estudio Pro",
        "Mezcla bandas, podcasts y eventos con preamplificadores limpios y control total de cada canal.",
        [["Canales", "12 entradas"], ["Ecualizador", "3 bandas por canal"], ["Garantía", "24 meses"]]),
    new Producto("Micrófono de Estudio", "audio-profesional", "audio-technica", "equipos", 480, "imagenes/consola-producto.jpeg",
        14, "Estudio Pro",
        "Captura voces e instrumentos con claridad de estudio, ideal para grabar en casa o en cabina.",
        [["Tipo", "Condensador cardioide"], ["Alimentación", "Phantom 48 V"], ["Conexión", "XLR"]]),
    new Producto("Amplificador de Potencia", "audio-profesional", "behringer", "equipos", 1350, "imagenes/consola-producto.jpeg",
        5, "Envío gratis",
        "Potencia estable para sonorizar salones y presentaciones en vivo sin distorsión ni sobrecalentamiento.",
        [["Canales", "2 (estéreo)"], ["Entradas", "XLR y 6.3 mm"], ["Garantía", "24 meses"]]),
    new Producto("Monitores de Estudio (par)", "audio-profesional", "yamaha", "equipos", 1900, "imagenes/consola-producto.jpeg",
        4, "Estudio Pro",
        "Un par de monitores de respuesta plana para mezclar con precisión y confiar en lo que escuchas.",
        [["Tipo", "Activos de campo cercano"], ["Respuesta", "Plana, uso en estudio"], ["Presentación", "Par (2 unidades)"]])
];

// Precio con formato: S/ 1,234.50 (compartida por catálogo y modal)
function formatearPrecio(numero) {
    return "S/ " + numero.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}