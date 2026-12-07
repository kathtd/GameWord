// Código común a todas las páginas: menú móvil, sombra de la barra y año del footer.

document.addEventListener('DOMContentLoaded', () => {
    const botonMenu = document.querySelector('.nav__toggle');
    const listaMenu = document.querySelector('.nav__lista');

    if (botonMenu && listaMenu) {
        botonMenu.addEventListener('click', () => {
            const abierto = listaMenu.classList.toggle('nav__lista--abierta');
            botonMenu.setAttribute('aria-expanded', String(abierto));
            botonMenu.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
        });
    }

    // La barra fija gana sombra en cuanto el usuario baja un poco
    const nav = document.querySelector('.nav');
    const actualizarNav = () => {
        if (nav) {
            nav.classList.toggle('nav--scroll', window.scrollY > 10);
        }
    };
    window.addEventListener('scroll', actualizarNav, { passive: true });
    actualizarNav();

    document.querySelectorAll('.anio-actual').forEach((elemento) => {
        elemento.textContent = new Date().getFullYear();
    });
});
