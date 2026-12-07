// Carga las noticias de data/noticias.json con fetch (Ajax).
// Ojo: fetch no funciona abriendo el HTML con doble clic (file://).
// Hay que usar un servidor, por ejemplo Live Server de VS Code o Netlify.

const RUTA_NOTICIAS = 'data/noticias.json';

// "2025-03-15" -> "15 de marzo de 2025"
function formatearFecha(fechaISO) {
    const fecha = new Date(fechaISO + 'T00:00:00');
    return fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Se usa textContent en lugar de innerHTML para no insertar HTML desde los datos
function crearNoticia(noticia) {
    const articulo = document.createElement('article');
    articulo.className = 'noticia';

    const imagen = document.createElement('img');
    imagen.className = 'noticia__img';
    imagen.src = noticia.imagen;
    imagen.alt = noticia.titulo;
    imagen.loading = 'lazy';

    const cuerpo = document.createElement('div');
    cuerpo.className = 'noticia__cuerpo';

    const meta = document.createElement('p');
    meta.className = 'noticia__meta';

    const categoria = document.createElement('span');
    categoria.className = 'noticia__categoria';
    categoria.textContent = noticia.categoria;

    const fecha = document.createElement('time');
    fecha.className = 'noticia__fecha';
    fecha.dateTime = noticia.fecha;
    fecha.textContent = formatearFecha(noticia.fecha);

    meta.append(categoria, fecha);

    const titulo = document.createElement('h3');
    titulo.className = 'noticia__titulo';
    titulo.textContent = noticia.titulo;

    const texto = document.createElement('p');
    texto.className = 'noticia__texto';
    texto.textContent = noticia.resumen;

    cuerpo.append(meta, titulo, texto);
    articulo.append(imagen, cuerpo);
    return articulo;
}

async function cargarNoticias() {
    const contenedor = document.getElementById('lista-noticias');
    if (!contenedor) return;

    try {
        const respuesta = await fetch(RUTA_NOTICIAS);
        if (!respuesta.ok) {
            throw new Error('Error HTTP ' + respuesta.status);
        }
        const datos = await respuesta.json();

        // De la más reciente a la más antigua
        const noticias = datos.noticias.sort((a, b) => b.fecha.localeCompare(a.fecha));

        contenedor.innerHTML = '';
        noticias.forEach((noticia) => contenedor.appendChild(crearNoticia(noticia)));
    } catch (error) {
        console.error('No se pudieron cargar las noticias:', error);
        contenedor.innerHTML = '<p class="noticias__estado">No se han podido cargar las noticias. Inténtalo más tarde.</p>';
    }
}

document.addEventListener('DOMContentLoaded', cargarNoticias);
