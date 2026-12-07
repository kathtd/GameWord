// Mapa de OpenStreetMap (Leaflet) con cálculo de ruta desde el cliente hasta la tienda.
// El punto de salida se puede indicar escribiendo una dirección, con la geolocalización
// del navegador o haciendo clic en el mapa.

document.addEventListener('DOMContentLoaded', () => {
    // C/ Miguel Hernández, Seseña (coordenadas obtenidas de OpenStreetMap)
    const TIENDA = L.latLng(40.1082, -3.6843);

    const estado = document.getElementById('estado-ruta');
    const formRuta = document.getElementById('form-ruta');
    const inputOrigen = document.getElementById('origen');
    const botonUbicacion = document.getElementById('mi-ubicacion');

    const mapa = L.map('mapa').setView(TIENDA, 15);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(mapa);

    L.marker(TIENDA)
        .addTo(mapa)
        .bindPopup('<strong>GameWord</strong><br>C/ Miguel Hernández 13<br>Seseña (Toledo)')
        .openPopup();

    let controlRuta = null;

    function calcularRuta(origen) {
        // Solo mostramos una ruta a la vez
        if (controlRuta) {
            mapa.removeControl(controlRuta);
        }

        estado.textContent = 'Calculando la ruta...';

        controlRuta = L.Routing.control({
            waypoints: [origen, TIENDA],
            language: 'es',
            routeWhileDragging: false,
            addWaypoints: false,
            fitSelectedRoutes: true,
            show: true,
            collapsible: true,
            lineOptions: {
                styles: [{ color: '#d63af9', weight: 6, opacity: 0.85 }]
            }
        }).addTo(mapa);

        controlRuta.on('routesfound', (evento) => {
            const resumen = evento.routes[0].summary;
            const km = (resumen.totalDistance / 1000).toFixed(1).replace('.', ',');
            const minutos = Math.round(resumen.totalTime / 60);
            const horas = Math.floor(minutos / 60);
            const tiempo = horas > 0 ? horas + ' h ' + (minutos % 60) + ' min' : minutos + ' min';
            estado.textContent = 'Ruta encontrada: ' + km + ' km, unos ' + tiempo + ' en coche.';
        });

        controlRuta.on('routingerror', () => {
            estado.textContent = 'No se ha podido calcular la ruta. Prueba con otro punto de salida.';
        });
    }

    // Dirección escrita: Nominatim la convierte en coordenadas (petición Ajax)
    formRuta.addEventListener('submit', async (evento) => {
        evento.preventDefault();
        const direccion = inputOrigen.value.trim();

        if (direccion === '') {
            estado.textContent = 'Escribe una dirección para calcular la ruta.';
            inputOrigen.focus();
            return;
        }

        estado.textContent = 'Buscando la dirección...';
        try {
            const url = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=es&q=' +
                encodeURIComponent(direccion);
            const respuesta = await fetch(url, { headers: { 'Accept-Language': 'es' } });
            const resultados = await respuesta.json();

            if (resultados.length === 0) {
                estado.textContent = 'No hemos encontrado esa dirección. Prueba a añadir la ciudad.';
                return;
            }
            calcularRuta(L.latLng(resultados[0].lat, resultados[0].lon));
        } catch (error) {
            console.error(error);
            estado.textContent = 'Error al buscar la dirección. Inténtalo de nuevo.';
        }
    });

    // La geolocalización solo funciona con https o en localhost
    botonUbicacion.addEventListener('click', () => {
        if (!('geolocation' in navigator)) {
            estado.textContent = 'Tu navegador no permite la geolocalización. Escribe tu dirección.';
            return;
        }
        estado.textContent = 'Obteniendo tu ubicación...';
        navigator.geolocation.getCurrentPosition(
            (posicion) => calcularRuta(L.latLng(posicion.coords.latitude, posicion.coords.longitude)),
            () => {
                estado.textContent = 'No se ha podido obtener tu ubicación. Escribe tu dirección o haz clic en el mapa.';
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    });

    mapa.on('click', (evento) => calcularRuta(evento.latlng));
});
