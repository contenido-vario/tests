## Iniciar un servidor local sencillo: Python.

* Ejecutar python -m http.server 8000 (o python3 -m http.server 8000 si tu sistema usa python3).
* **Verificación**: La terminal muestra un mensaje indicando que sirve en http://localhost:8000 o 0.0.0.0:8000.

## Abre la app desde http://localhost: Navegador web.

* Entrar en http://localhost:8000 en tu navegador en lugar de abrir el archivo con doble clic.
* **Verificación**: El carrusel carga las preguntas desde `preguntas.json` sin errores de consola.

GitHub Pages sirve archivos estáticos (`index.html`, `app.js` y `preguntas.json`) a través de https://, 
por lo que fetch(`"./preguntas.json"`) carga sin el bloqueo de `file://` y se puede abrir el enlace del carrusel 
desde cualquier navegador o móvil.
