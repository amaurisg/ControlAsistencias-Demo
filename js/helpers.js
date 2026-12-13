// Función para cargar los nombres del personal en el formulario
function cargarNombresPersonal() {
    const nombres = ['Persona Demo 01', 'Persona Demo 02', 'Persona Demo 03'];

    const selectNombre = document.getElementById('nombre');
    // Limpiar opciones anteriores
    selectNombre.innerHTML = '<option value="">Seleccione un nombre</option>';

    nombres.forEach(nombre => {
        const option = document.createElement('option');
        option.value = nombre;
        option.text = nombre;
        selectNombre.add(option);
    });
}
