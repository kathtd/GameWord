// Galería: filtros por género y visor para ampliar las portadas.

document.addEventListener('DOMContentLoaded', () => {
    const botonesFiltro = document.querySelectorAll('.filtro');
    const items = Array.from(document.querySelectorAll('.galeria__item'));

    const visor = document.getElementById('visor');
    const visorImg = visor.querySelector('.visor__img');
    const visorNombre = visor.querySelector('.visor__nombre');
    const visorPrecio = visor.querySelector('.visor__precio');
    const visorContador = visor.querySelector('.visor__contador');
    const btnCerrar = visor.querySelector('.visor__cerrar');
    const btnAnterior = visor.querySelector('.visor__anterior');
    const btnSiguiente = visor.querySelector('.visor__siguiente');

    let indiceActual = 0;
    let ultimoFoco = null;

    // El visor solo recorre los juegos que deja ver el filtro activo
    const itemsVisibles = () => items.filter((item) => !item.classList.contains('galeria__item--oculto'));

    botonesFiltro.forEach((boton) => {
        boton.addEventListener('click', () => {
            const filtro = boton.dataset.filtro;

            botonesFiltro.forEach((b) => {
                b.classList.remove('filtro--activo');
                b.setAttribute('aria-pressed', 'false');
            });
            boton.classList.add('filtro--activo');
            boton.setAttribute('aria-pressed', 'true');

            items.forEach((item) => {
                const coincide = filtro === 'todos' || item.dataset.categoria === filtro;
                item.classList.toggle('galeria__item--oculto', !coincide);
            });
        });
    });

    function mostrarImagen(indice) {
        const visibles = itemsVisibles();
        // Al pasar de la última imagen se vuelve a la primera (y al revés)
        indiceActual = (indice + visibles.length) % visibles.length;

        const item = visibles[indiceActual];
        const img = item.querySelector('.galeria__img');

        visorImg.src = img.src;
        visorImg.alt = img.alt;
        visorNombre.textContent = item.querySelector('.galeria__nombre').textContent;
        visorPrecio.textContent = item.querySelector('.galeria__precio').textContent;
        visorContador.textContent = (indiceActual + 1) + ' / ' + visibles.length;
    }

    function abrirVisor(item) {
        ultimoFoco = document.activeElement;
        mostrarImagen(itemsVisibles().indexOf(item));
        visor.classList.add('visor--abierto');
        visor.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
        btnCerrar.focus();
    }

    function cerrarVisor() {
        visor.classList.remove('visor--abierto');
        visor.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        // Devolvemos el foco a la portada que se abrió
        if (ultimoFoco) ultimoFoco.focus();
    }

    items.forEach((item) => {
        item.querySelector('.galeria__boton').addEventListener('click', () => abrirVisor(item));
    });

    btnCerrar.addEventListener('click', cerrarVisor);
    btnAnterior.addEventListener('click', () => mostrarImagen(indiceActual - 1));
    btnSiguiente.addEventListener('click', () => mostrarImagen(indiceActual + 1));

    // Clic en el fondo oscuro (fuera de la imagen) para cerrar
    visor.addEventListener('click', (evento) => {
        if (evento.target === visor) cerrarVisor();
    });

    document.addEventListener('keydown', (evento) => {
        if (!visor.classList.contains('visor--abierto')) return;

        if (evento.key === 'Escape') cerrarVisor();
        if (evento.key === 'ArrowLeft') mostrarImagen(indiceActual - 1);
        if (evento.key === 'ArrowRight') mostrarImagen(indiceActual + 1);
    });
});
