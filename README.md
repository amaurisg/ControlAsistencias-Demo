# Control de Asistencias · Demo educativa

Aplicación web en español para practicar el registro de asistencia en centros educativos. Permite registrar una fecha, un estado y horas opcionales, y consultar los registros desde el mismo navegador. Es una copia de demostración sin historial del repositorio original.

## Prueba rápida

1. Extrae el ZIP y abre una terminal en la carpeta `ControlAsistencias-Demo`.
2. Ejecuta `python -m http.server 8000 --bind 127.0.0.1` (en Windows también puedes usar `py`).
3. Abre `http://localhost:8000/` en Chrome o Edge.
4. Selecciona **Registrar asistencia**, elige **Persona Demo 01**, una fecha y **Presente**. Guarda y consulta **Ver asistencias**.
5. Una vez que el navegador guarde la aplicación en caché, el registro y la consulta pueden probarse sin red. Puedes descargar un CSV compatible con Excel o imprimir el listado y elegir «Guardar como PDF» en tu navegador.

## Privacidad y alcance

Solo incluye identificadores ficticios y un icono genérico. No contiene registros reales, logos institucionales, historial Git ni archivos de configuración del IDE. Los registros ingresados se conservan localmente en IndexedDB; no hay servidor de datos ni sincronización. La aplicación no depende de CDN ni envía los registros a un servicio externo. Esta demo no es un sistema institucional aprobado; no ingreses información real.

## Contribuciones

Si encuentras un fallo, abre un issue con los pasos para reproducirlo, el navegador y el resultado esperado. Usa solo datos ficticios. Para proponer cambios, envía un pull request con una prueba breve de lo que cambió.

## Licencia

El código de esta versión se distribuye bajo la [licencia MIT](LICENSE). No se incluyen marcas ni activos institucionales.
