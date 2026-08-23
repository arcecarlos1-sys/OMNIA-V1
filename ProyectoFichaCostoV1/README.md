# Ficha de Costo AEME / OMNIA — V1

Aplicacion web para crear y gestionar fichas de costo de **AEME / OMNIA**.

## Stack

- **Frontend:** HTML, CSS, JavaScript nativo con ES Modules.
- **Hosting:** Vercel (frontend estatico, sin Node/Express, sin Functions).
- **Autenticacion:** Firebase Authentication (pendiente de integrar).
- **Backend / API:** Google Apps Script (pendiente de integrar).
- **Datos y calculos:** Google Sheets (las formulas viven solo alli).
- **Offline:** PWA, Service Worker, IndexedDB, sincronizacion manual (pendiente).

## Estado actual

Estructura inicial del proyecto. Navegacion basica entre vistas vacias.

## Estructura

```text
index.html
manifest.webmanifest
service-worker.js
css/     variables.css · base.css · componentes.css · app.css
js/      app.js · config · servicios · modulos · ui · utilidades
vendor/  pdfjs/ (reservado)
assets/
docs/    arquitectura.md · decisiones.md · matriz-campos.md · contratos-api.md
```

## Documentacion

- [Arquitectura](docs/arquitectura.md)
- [Decisiones](docs/decisiones.md)
- [Matriz de campos](docs/matriz-campos.md)
- [Contratos de API](docs/contratos-api.md)