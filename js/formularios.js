"use strict";

// Validación de formularios por página (IIFE: sin globales)
(function () {
    // Reglas por página: [campo, tipo de regla, mensaje de error]
    const REGLAS = {
        "contacto.html": [
            ["nombre", "texto:3", "Ingresa tu nombre completo (mínimo 3 letras)."],
            ["email", "email", "Ingresa un correo válido."],
            ["mensaje", "texto:10", "El mensaje debe tener al menos 10 caracteres."]
        ],
        "registro.html": [
            ["nombres", "texto:2", "Ingresa tus nombres."],
            ["apellidos", "texto:2", "Ingresa tus apellidos."],
            ["dni", "dni", "El DNI debe tener 8 dígitos."],
            ["nacimiento", "mayor18", "Debes ser mayor de 18 años."],
            ["celular", "celular", "Ingresa 9 dígitos que empiecen con 9."],
            ["departamento", "seleccion", "Selecciona un departamento."],
            ["email", "email", "Ingresa un correo válido."],
            ["clave", "clave", "Mínimo 8 caracteres, con letras y números."],
            ["tipo-cliente", "opcion", "Elige un tipo de cliente."],
            ["terminos", "acepto", "Debes aceptar los términos y condiciones."]
        ],
        "reclamos.html": [
            ["nombre", "texto:3", "Ingresa tu nombre completo."],
            ["tipo-documento", "seleccion", "Selecciona el tipo de documento."],
            ["documento", "documento", "Número no válido para el tipo de documento."],
            ["domicilio", "texto:5", "Ingresa tu domicilio."],
            ["telefono", "telefono", "El teléfono debe tener entre 7 y 9 dígitos."],
            ["email", "email", "Ingresa un correo válido."],
            ["tipo-bien", "opcion", "Indica si el reclamo es sobre un producto o servicio."],
            ["bien", "texto:3", "Indica el producto o servicio."],
            ["monto", "monto", "El monto no puede ser negativo."],
            ["tipo", "opcion", "Elige reclamo o queja."],
            ["fecha", "fecha", "Ingresa una fecha que no sea futura."],
            ["detalle", "texto:20", "Describe el detalle (mínimo 20 caracteres)."],
            ["pedido", "texto:10", "Indica qué solución esperas (mínimo 10 caracteres)."],
            ["veracidad", "acepto", "Debes declarar que la información es verdadera."]
        ]
    };

    const CAMPOS_NUMERICOS = ["dni", "celular", "telefono"];

    // Fecha de hoy (AAAA-MM-DD)
    function fechaHoy() {
        const h = new Date();
        return h.getFullYear() + "-" + String(h.getMonth() + 1).padStart(2, "0") + "-" + String(h.getDate()).padStart(2, "0");
    }

    function calcularEdad(iso) {
        const [anio, mes, dia] = iso.split("-").map(Number);
        const hoy = new Date();
        let edad = hoy.getFullYear() - anio;
        const aunNoCumple = (hoy.getMonth() + 1) < mes || ((hoy.getMonth() + 1) === mes && hoy.getDate() < dia);
        if (aunNoCumple) edad--;
        return edad;
    }

    function documentoValido(tipoDoc, valor) {
        switch (tipoDoc) {
            case "dni": return /^[0-9]{8}$/.test(valor);
            case "ce": return /^[A-Za-z0-9]{9,12}$/.test(valor);
            case "pasaporte": return /^[A-Za-z0-9]{6,12}$/.test(valor);
            default: return valor.length > 0;
        }
    }

    function esValido(form, nombre, regla) {
        const campo = form.elements[nombre];
        const valor = (campo.value || "").trim();
        const [tipo, parametro] = regla.split(":");

        switch (tipo) {
            case "texto":
                return valor.length >= Number(parametro);
            case "email":
                return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor);
            case "dni":
                return /^[0-9]{8}$/.test(valor);
            case "celular":
                return /^9[0-9]{8}$/.test(valor);
            case "telefono":
                return valor === "" || /^[0-9]{7,9}$/.test(valor);
            case "clave":
                return valor.length >= 8 && /[A-Za-z]/.test(valor) && /[0-9]/.test(valor);
            case "seleccion":
                return valor !== "";
            case "opcion":
                return valor !== "";
            case "acepto":
                return campo.checked;
            case "mayor18":
                return valor === "" || calcularEdad(valor) >= 18;
            case "documento":
                return documentoValido(form.elements["tipo-documento"].value, valor);
            case "monto":
                return valor === "" || Number(valor) >= 0;
            case "fecha":
                return valor !== "" && valor <= fechaHoy();
            default:
                return true;
        }
    }

    function elementoDe(campo) {
        return campo instanceof RadioNodeList ? campo[0] : campo;
    }

    function contenedorDe(campo) {
        const el = elementoDe(campo);
        return el.closest(".campo") || el.closest(".opciones");
    }

    function mostrarError(form, nombre, mensaje) {
        const campo = form.elements[nombre];
        const contenedor = contenedorDe(campo);
        let aviso = contenedor.querySelector(".error-campo");

        if (mensaje === "") {
            if (aviso) aviso.remove();
        } else {
            if (!aviso) {
                aviso = document.createElement("small");
                aviso.className = "error-campo";
                aviso.setAttribute("role", "alert");
                contenedor.appendChild(aviso);
            }
            aviso.textContent = mensaje;
        }

        if (!(campo instanceof RadioNodeList)) {
            campo.classList.toggle("invalido", mensaje !== "");
            campo.setAttribute("aria-invalid", String(mensaje !== ""));
        }
    }

    function validarFormulario(form, reglas) {
        let errores = 0;
        let primero = null;

        reglas.forEach(([nombre, regla, mensaje]) => {
            const correcto = esValido(form, nombre, regla);
            mostrarError(form, nombre, correcto ? "" : mensaje);
            if (!correcto) {
                errores++;
                if (primero === null) primero = elementoDe(form.elements[nombre]);
            }
        });
        return { errores: errores, primero: primero };
    }

    function limpiarErrores(form) {
        form.querySelectorAll(".error-campo").forEach(a => a.remove());
        form.querySelectorAll(".invalido").forEach(c => c.classList.remove("invalido"));
    }

    function mostrarExito(form, texto) {
        const anterior = document.querySelector(".mensaje-exito");
        if (anterior) anterior.remove();

        const caja = document.createElement("div");
        caja.className = "mensaje-exito";
        caja.setAttribute("role", "status");
        caja.textContent = texto;
        form.parentElement.insertBefore(caja, form);
        caja.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function finalizar(archivo, form) {
        const nombre = form.elements["nombre"] ? form.elements["nombre"].value.trim() : "";
        const email = form.elements["email"].value.trim();

        switch (archivo) {
            case "contacto.html":
                mostrarExito(form, "Gracias, " + nombre + ". Recibimos tu mensaje y te responderemos a " + email + ".");
                break;

            case "registro.html": {
                const nombres = form.elements["nombres"].value.trim();
                const apodo = prompt("¿Cómo quieres que te saludemos?", nombres);
                const saludo = (apodo === null || apodo.trim() === "") ? nombres : apodo.trim();
                mostrarExito(form, "¡Bienvenido a AlexMusic, " + saludo + "! Tu cuenta fue creada con " + email + ".");
                break;
            }

            case "reclamos.html": {
                const codigo = "REC-" + new Date().getFullYear() + "-" + (Math.floor(Math.random() * 9000) + 1000);
                mostrarExito(form, "Reclamo registrado con el código " + codigo + ". Responderemos a " + email + " en un máximo de 30 días calendario.");
                break;
            }

            default:
                mostrarExito(form, "Formulario enviado.");
        }

        form.dataset.sinConfirmar = "1";
        form.reset();
    }

    function iniciar() {
        const archivo = location.pathname.split("/").pop();
        const reglas = REGLAS[archivo];
        const form = document.querySelector("main form");
        if (!reglas || !form) return;

        form.noValidate = true;

        const fecha = form.elements["fecha"];
        if (fecha) {
            fecha.max = fechaHoy();
            if (fecha.value === "") fecha.value = fechaHoy();
        }
        const nacimiento = form.elements["nacimiento"];
        if (nacimiento) nacimiento.max = fechaHoy();

        form.addEventListener("input", evento => {
            const campo = evento.target;
            if (!campo.name) return;

            if (CAMPOS_NUMERICOS.includes(campo.name)) {
                campo.value = campo.value.replace(/\D/g, "");
            }

            const nombres = campo.name === "tipo-documento" ? ["tipo-documento", "documento"] : [campo.name];
            nombres.forEach(nombre => {
                const regla = reglas.find(r => r[0] === nombre);
                if (regla && contenedorDe(form.elements[nombre]).querySelector(".error-campo")) {
                    mostrarError(form, nombre, esValido(form, nombre, regla[1]) ? "" : regla[2]);
                }
            });
        });

        form.addEventListener("submit", evento => {
            evento.preventDefault();
            const resultado = validarFormulario(form, reglas);

            if (resultado.errores > 0) {
                alert("Revisa el formulario: hay " + resultado.errores + (resultado.errores === 1 ? " campo" : " campos") + " con errores.");
                resultado.primero.focus();
            } else if (confirm("¿Deseas enviar el formulario?")) {
                finalizar(archivo, form);
            }
        });

        form.addEventListener("reset", evento => {
            if (form.dataset.sinConfirmar === "1") {
                delete form.dataset.sinConfirmar;
            } else if (!confirm("¿Limpiar el formulario?")) {
                evento.preventDefault();
                return;
            }
            limpiarErrores(form);
            setTimeout(() => {
                if (form.elements["fecha"]) form.elements["fecha"].value = fechaHoy();
            }, 0);
        });
    }

    document.addEventListener("DOMContentLoaded", iniciar);
})();