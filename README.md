# Sistema contable simple · Demo

Demo web con datos 100% ficticios para mostrar un flujo contable simple para un contador que maneja varias empresas en Chile.

## Qué incluye

- Panel con varias empresas ficticias y estado de cierre mensual.
- Documentos de compras y ventas tipo RCV.
- Carga de ejemplo y subida de CSV simple.
- Reglas que proponen cuentas editables y generan asientos en borrador.
- Aprobación de asientos por el contador.
- Propuesta de F29 calculada desde los documentos.
- Libro diario resumido y balance de ocho columnas simplificado.
- Tareas y documentos faltantes por empresa.

## Fuera de alcance

Emisión DTE, conexión automática al SII, remuneraciones y presentación automática del F29.

## Estructura

- `index.html`: estructura de la página.
- `css/styles.css`: estilos.
- `js/data.js`: empresas y documentos ficticios.
- `js/logic.js`: cálculos F29, asientos, balance y lectura CSV.
- `js/app.js`: render e interacciones.
- `tests/logic.test.js`: pruebas de lógica.

## Pruebas

```bash
node tests/logic.test.js
```
