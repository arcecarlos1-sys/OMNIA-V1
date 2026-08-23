# Ficha de Costo AEME / OMNIA — V1

Aplicacion web para crear y gestionar fichas de costo de **AEME / OMNIA**.

## Stack

- **Frontend:** HTML, CSS, JavaScript nativo con ES Modules (sin frameworks).
- **Hosting:** Vercel (frontend estatico, sin Node/Express, sin Functions).
- **Autenticacion:** Firebase Authentication (REST Identity Toolkit; identidad) + `AEME_CONTROL` (rol, cliente, permisos).
- **Backend / API:** Google Apps Script (punto unico `js/servicios/api.js`).
- **Datos y calculos:** Google Sheets (las formulas viven UNICAMENTE alli).
- **Offline:** PWA + Service Worker + IndexedDB + sincronizacion manual.

## Estado actual

Implementado: login (Firebase REST + contexto autorizado), navegacion por rol,
Nueva Operacion con borrador local y CALCULAR/GUARDAR separados, Resultados con
MODIFICAR/RECALCULAR/ACEPTAR, Facturas ADMIN (revision humana, guardado local
pendiente de sincronizar), Catalogos ADMIN, Administracion ADMIN minima,
indicador de conectividad, sincronizacion manual y PWA con actualizacion
controlada.

Pendiente: completar valores reales en `js/config/valores.js` (apiKey/proyectoId
Firebase y URL Apps Script, hoy vacíos ⇒ errores normalizados), matriz de
columnas de Sheets, fuente del catálogo de clientes en backend, iconos PNG
finales. PDF.js descartado en V1: revisión manual de facturas.

## Estructura

```text
index.html · manifest.webmanifest · service-worker.js
css/       variables.css · base.css · componentes.css · app.css
js/        app.js (entrada ES Module)
js/config/ configuracion.js · valores.js (valores reales POR RAMA:
           desarrollo=PRUEBAS, main=PRODUCCION)
js/servicios/ api.js · firebase.js · autenticacion.js · base-datos-local.js
              catalogo.js · operaciones.js · sincronizacion.js · conectividad.js
js/modulos/   nueva-operacion.js · resultados.js · facturas.js
              catalogos.js · administracion.js
js/ui/        navegacion.js · espera.js · mensajes.js
js/utilidades/ validacion.js · formato.js
assets/       icono.svg
vendor/pdfjs/ (reservado)
docs/         arquitectura.md · decisiones.md · matriz-campos.md · contratos-api.md
```

`package.json` existe SOLO para verificacion local con Node (`"type": "module"`);
la aplicacion no tiene dependencias npm.

## Documentacion

- [Arquitectura](docs/arquitectura.md)
- [Decisiones](docs/decisiones.md)
- [Matriz de campos](docs/matriz-campos.md)
- [Contratos de API](docs/contratos-api.md)