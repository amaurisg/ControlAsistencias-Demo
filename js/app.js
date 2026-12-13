// Registrar el Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
        navigator.serviceWorker.register('service-worker.js')
            .then(function (registration) {
                console.log('Service Worker registrado con éxito:', registration.scope);
            }, function (err) {
                console.log('Error al registrar el Service Worker:', err);
            });
    });
}

// Función para mostrar y ocultar vistas
function mostrarVista(idVista) {
    // Ocultar todas las vistas
    const vistas = document.querySelectorAll('.view');
    vistas.forEach(vista => {
        vista.classList.remove('active');
        vista.style.display = 'none';
    });

    // Mostrar la vista seleccionada
    const vistaSeleccionada = document.getElementById(idVista);
    vistaSeleccionada.classList.add('active');
    vistaSeleccionada.style.display = 'block';

    // Si es necesario, cargar contenido específico
    if (idVista === 'vista-registrar-asistencia') {
        mostrarFormularioAsistencia();
    } else if (idVista === 'vista-total-asistencias') {
        mostrarTotalAsistencias();
    }
}

// Función para mostrar el formulario de asistencia
function mostrarFormularioAsistencia() {
    // Limpiar el formulario
    document.getElementById('formAsistencia').reset();
    // Cargar los nombres del personal
    cargarNombresPersonal();
}

// Función para guardar una asistencia en la base de datos
function guardarAsistencia() {
    const nombre = document.getElementById('nombre').value;
    const fecha = document.getElementById('fecha').value;
    const horaLlegada = document.getElementById('horaLlegada').value;
    const horaSalida = document.getElementById('horaSalida').value;
    const estado = document.getElementById('estado').value;

    // Validar los campos obligatorios
    if (!nombre || !fecha || !estado) {
        alert('Por favor, complete todos los campos obligatorios (Nombre, Fecha y Estado).');
        return;
    }

    // Convertir las horas a formato de 24 horas para almacenarlas
    const horaLlegada24 = horaLlegada;
    const horaSalida24 = horaSalida;

    const nuevaAsistencia = {
        nombre,
        fecha,
        horaLlegada: horaLlegada24 || null,
        horaSalida: horaSalida24 || null,
        estado
    };

    if (!db) { alert('El almacenamiento local aún no está disponible.'); return; }
    const transaction = db.transaction(['asistencias'], 'readwrite');
    const objectStore = transaction.objectStore('asistencias');
    const request = objectStore.add(nuevaAsistencia);

    request.onsuccess = function () {
        alert('Asistencia guardada exitosamente.');
        document.getElementById('formAsistencia').reset();
    };

    request.onerror = function (event) {
        alert('Error al guardar la asistencia: ' + event.target.error);
    };
}

// Función para convertir hora en formato de 24 horas a 12 horas con AM/PM
function convertirHoraA12(hora24) {
    if (!hora24) return '-';
    let [hours, minutes] = hora24.split(':');
    const hoursInt = parseInt(hours, 10);
    const modifier = hoursInt >= 12 ? 'PM' : 'AM';

    hours = hoursInt % 12 || 12;

    return `${hours}:${minutes} ${modifier}`;
}

// Función para mostrar el total de asistencias registradas
function mostrarTotalAsistencias() {
    const tbody = document.getElementById('contenido-total-asistencias');
    tbody.innerHTML = ''; // Limpiar contenido anterior

    const transaction = db.transaction(['asistencias'], 'readonly');
    const objectStore = transaction.objectStore('asistencias');
    const request = objectStore.getAll();

    request.onsuccess = function (event) {
        const datos = event.target.result;
        if (datos.length > 0) {
            datos.forEach(item => {
                const tr = document.createElement('tr');

                // Nombre
                const tdNombre = document.createElement('td');
                tdNombre.textContent = item.nombre;
                tr.appendChild(tdNombre);

                // Fecha (formateada)
                const tdFecha = document.createElement('td');
                tdFecha.textContent = formatearFecha(item.fecha);
                tr.appendChild(tdFecha);

                // Hora de Llegada (convertida a 12 horas)
                const tdHoraLlegada = document.createElement('td');
                tdHoraLlegada.textContent = convertirHoraA12(item.horaLlegada);
                tr.appendChild(tdHoraLlegada);

                // Hora de Salida (convertida a 12 horas)
                const tdHoraSalida = document.createElement('td');
                tdHoraSalida.textContent = convertirHoraA12(item.horaSalida);
                tr.appendChild(tdHoraSalida);

                // Estado
                const tdEstado = document.createElement('td');
                tdEstado.textContent = item.estado;
                // Asignar clase según el estado
                if (item.estado === 'Presente') {
                    tdEstado.classList.add('estado-presente');
                } else if (item.estado === 'Ausente') {
                    tdEstado.classList.add('estado-ausente');
                } else if (item.estado === 'Excusa') {
                    tdEstado.classList.add('estado-excusa');
                }
                tr.appendChild(tdEstado);

                tbody.appendChild(tr);
            });
        } else {
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 5;
            td.textContent = 'No hay asistencias registradas.';
            td.style.textAlign = 'center';
            tr.appendChild(td);
            tbody.appendChild(tr);
        }
    };
}

// Función para formatear la fecha
function formatearFecha(fecha) {
    const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
    const fechaObj = new Date(fecha + 'T12:00:00');
    return fechaObj.toLocaleDateString('es-ES', opciones);
}

// Función para generar reportes en PDF o Excel
function generarReporte(formato) {
    if (!db) { alert('El almacenamiento local aún no está disponible.'); return; }
    const request = db.transaction('asistencias', 'readonly').objectStore('asistencias').getAll();
    request.onerror = () => alert('No se pudieron consultar los registros.');
    request.onsuccess = () => {
        const datos = request.result;
        if (!datos.length) { alert('No hay asistencias para exportar.'); return; }
        if (formato === 'PDF') {
            mostrarVista('vista-total-asistencias');
            const tabla = document.getElementById('contenido-total-asistencias');
            const observador = new MutationObserver(() => {
                if (!tabla.rows.length) return;
                observador.disconnect();
                window.print();
            });
            observador.observe(tabla, { childList: true });
            return;
        }
        if (formato !== 'CSV') return;
        const escapar = valor => {
            const texto = String(valor ?? '');
            const seguro = /^[=+@-]/.test(texto) ? "'" + texto : texto;
            return '"' + seguro.replaceAll('"', '""') + '"';
        };
        const filas = [['Nombre','Fecha','Hora de llegada','Hora de salida','Estado'],
            ...datos.map(d => [d.nombre,d.fecha,d.horaLlegada,d.horaSalida,d.estado])];
        const csv = '\ufeff' + filas.map(f => f.map(escapar).join(',')).join('\r\n');
        const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = 'reporte-asistencias-demo.csv';
        document.body.append(enlace);
        enlace.click();
        enlace.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
}

// Mostrar la vista del menú principal al cargar la página
window.onload = function () {
    mostrarVista('vista-menu-principal');
};
