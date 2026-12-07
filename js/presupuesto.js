// Validación del formulario de presupuesto y cálculo del precio en tiempo real.

document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.getElementById('form-presupuesto');
    const mensaje = document.getElementById('mensaje');

    // ----- Datos de contacto -----

    // Letras con tildes, ñ y ü. Se admite un espacio entre palabras para
    // nombres y apellidos compuestos, pero no números ni símbolos.
    const LETRAS = 'A-Za-zÁÉÍÓÚáéíóúÑñÜü';
    const SOLO_LETRAS = new RegExp('^[' + LETRAS + ']+( [' + LETRAS + ']+)*$');

    const reglas = {
        nombre: {
            regex: SOLO_LETRAS,
            max: 15,
            mensaje: 'El nombre solo puede contener letras (máximo 15).'
        },
        apellidos: {
            regex: SOLO_LETRAS,
            max: 40,
            mensaje: 'Los apellidos solo pueden contener letras (máximo 40).'
        },
        telefono: {
            regex: /^[0-9]{1,9}$/,
            max: 9,
            mensaje: 'El teléfono solo puede contener números (máximo 9 dígitos).'
        },
        email: {
            regex: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
            max: 254,
            mensaje: 'Introduce un correo válido, por ejemplo: nombre_apellido@correo.com'
        }
    };

    // Pinta el campo en verde o rojo y escribe el error debajo. Devuelve true si es válido.
    function marcarCampo(campo, error) {
        const textoError = document.getElementById('error-' + campo.id);
        campo.classList.toggle('campo__entrada--error', error !== '');
        campo.classList.toggle('campo__entrada--ok', error === '');
        campo.setAttribute('aria-invalid', String(error !== ''));
        if (textoError) textoError.textContent = error;
        return error === '';
    }

    function validarContacto(campo) {
        const regla = reglas[campo.id];
        const valor = campo.value.trim();

        if (valor === '') {
            return marcarCampo(campo, 'Este campo es obligatorio.');
        }
        if (valor.length > regla.max || !regla.regex.test(valor)) {
            return marcarCampo(campo, regla.mensaje);
        }
        return marcarCampo(campo, '');
    }

    const camposContacto = Object.keys(reglas).map((id) => document.getElementById(id));

    camposContacto.forEach((campo) => {
        campo.addEventListener('blur', () => validarContacto(campo));
        // Mientras escribe, solo revalidamos si el campo ya tenía un error
        campo.addEventListener('input', () => {
            if (campo.classList.contains('campo__entrada--error')) validarContacto(campo);
        });
    });

    // Borra al momento cualquier carácter que no sea un número
    document.getElementById('telefono').addEventListener('input', (evento) => {
        evento.target.value = evento.target.value.replace(/\D/g, '').slice(0, 9);
    });

    // ----- Presupuesto -----
    const selectProducto = document.getElementById('producto');
    const inputPlazo = document.getElementById('plazo');
    const checkExtras = document.querySelectorAll('input[name="extras"]');
    const salidaTotal = document.getElementById('total');

    const resumenProducto = document.getElementById('resumen-producto');
    const resumenExtras = document.getElementById('resumen-extras');
    const resumenDescuento = document.getElementById('resumen-descuento');
    const resumenDescuentoTexto = document.getElementById('resumen-descuento-texto');

    const euros = (valor) => valor.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });

    // Cuantos más días pueda esperar el cliente, mayor descuento
    function descuentoPorPlazo(dias) {
        if (dias >= 15) return 15;
        if (dias >= 8) return 10;
        if (dias >= 4) return 5;
        return 0;
    }

    function validarPlazo() {
        const dias = Number(inputPlazo.value);
        if (inputPlazo.value === '' || !Number.isInteger(dias) || dias < 1 || dias > 60) {
            return marcarCampo(inputPlazo, 'Indica un número de días entre 1 y 60.');
        }
        return marcarCampo(inputPlazo, '');
    }

    function calcularPresupuesto() {
        // El precio de cada juego está en el atributo data-precio de su <option>
        const opcion = selectProducto.selectedOptions[0];
        const precioProducto = opcion && opcion.dataset.precio ? parseFloat(opcion.dataset.precio) : 0;

        let precioExtras = 0;
        checkExtras.forEach((check) => {
            if (check.checked) precioExtras += parseFloat(check.value);
        });

        // Con un plazo fuera de rango no se aplica descuento
        const dias = Number(inputPlazo.value);
        const porcentaje = dias >= 1 && dias <= 60 ? descuentoPorPlazo(dias) : 0;

        const subtotal = precioProducto + precioExtras;
        const importeDescuento = subtotal * porcentaje / 100;
        const total = subtotal - importeDescuento;

        resumenProducto.textContent = euros(precioProducto);
        resumenExtras.textContent = euros(precioExtras);
        resumenDescuentoTexto.textContent = 'Descuento por plazo (' + porcentaje + ' %)';
        resumenDescuento.textContent = '-' + euros(importeDescuento);
        salidaTotal.value = euros(total);

        return total;
    }

    // El total se recalcula con cualquier cambio, sin botones
    selectProducto.addEventListener('change', () => {
        marcarCampo(selectProducto, selectProducto.value ? '' : 'Elige un videojuego.');
        calcularPresupuesto();
    });
    inputPlazo.addEventListener('input', () => {
        validarPlazo();
        calcularPresupuesto();
    });
    checkExtras.forEach((check) => check.addEventListener('change', calcularPresupuesto));

    // ----- Envío y reseteo -----
    const checkCondiciones = document.getElementById('condiciones');

    function validarCondiciones() {
        const error = document.getElementById('error-condiciones');
        error.textContent = checkCondiciones.checked ? '' : 'Debes aceptar la política de privacidad.';
        return checkCondiciones.checked;
    }
    checkCondiciones.addEventListener('change', validarCondiciones);

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();

        // map + every (en vez de solo every) para que se muestren todos los errores a la vez
        const contactoOk = camposContacto.map(validarContacto).every(Boolean);
        const productoOk = marcarCampo(selectProducto, selectProducto.value ? '' : 'Elige un videojuego.');
        const plazoOk = validarPlazo();
        const condicionesOk = validarCondiciones();

        if (contactoOk && productoOk && plazoOk && condicionesOk) {
            const total = calcularPresupuesto();
            const nombre = document.getElementById('nombre').value.trim();
            const email = document.getElementById('email').value.trim();
            mensaje.className = 'mensaje mensaje--ok';
            mensaje.textContent = '¡Gracias, ' + nombre + '! Hemos recibido tu solicitud. Te enviaremos el presupuesto de ' +
                euros(total) + ' a ' + email + '.';
        } else {
            mensaje.className = 'mensaje mensaje--error';
            mensaje.textContent = 'Revisa los campos marcados antes de enviar el formulario.';
            const primerError = formulario.querySelector('.campo__entrada--error, #condiciones:not(:checked)');
            if (primerError) primerError.focus();
        }
    });

    formulario.addEventListener('reset', () => {
        // Esperamos a que el navegador vacíe los campos antes de limpiar los estados
        setTimeout(() => {
            formulario.querySelectorAll('.campo__entrada').forEach((campo) => {
                campo.classList.remove('campo__entrada--error', 'campo__entrada--ok');
                campo.removeAttribute('aria-invalid');
            });
            formulario.querySelectorAll('.campo__error').forEach((p) => { p.textContent = ''; });
            mensaje.className = 'mensaje';
            mensaje.textContent = '';
            calcularPresupuesto();
        }, 0);
    });

    calcularPresupuesto();
});
