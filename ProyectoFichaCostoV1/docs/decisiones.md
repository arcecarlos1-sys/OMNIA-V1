# Decisiones — Ficha de Costo AEME / OMNIA V1

## Propósito

Registro de decisiones de diseño y arquitectura tomadas durante la implementación.

## Simplicidad y mantenibilidad

- **Red centralizada:** todo `fetch` vive en `api.js` (`llamarApi` para Apps Script, `peticionJson` para Firebase REST). Ningún módulo distribuye llamadas de red.
- **Datos locales centralizados:** todo acceso a IndexedDB pasa por `base-datos-local.js`; los módulos consumen su API (`abrirBase/guardar/obtener/listar/eliminar/limpiarDatosSensibles`).
- **Respuesta normalizada única:** `{ ok, codigo?, mensaje?, ... }` en todos los servicios; la UI solo distingue `ok` y muestra `mensaje`.
- **Sesión en memoria con observadores:** `autenticacion.js` publica cambios vía `observarSesion`; ID Token con expiración lógica (55 min) renovable, no permanente.
- **Identidad sin SDK:** `firebase.js` usa el REST Identity Toolkit a través de `peticionJson`, evitando añadir la librería del SDK como dependencia.
- **Sincronización manual:** botón del usuario, bandera anti-solapamiento, sin background sync, sin colas, sin reintentos automáticos.
- **Borradores:** Nueva Operación autoguarda en IndexedDB (`borradoresOperacion`) y recupera el último al volver.
- **PWA controlada:** service worker cache-first solo del shell; ante una versión nueva se muestra aviso y el usuario decide actualizar (`SKIP_WAITING` + recarga). Sin recargas silenciosas.
- **Configuración por entorno:** los valores viven en `js/config/valores.js`, **una copia por rama** (`desarrollo` ⇒ PRUEBAS, `main` ⇒ PRODUCCION), sin paso de build ni variables de entorno. Solo identificadores públicos del frontend (`apiKey` web de Firebase, URL `/exec` de Apps Script); la seguridad real se valida en Apps Script contra el `idToken` y AEME_CONTROL. `configuracion.js` consume esos valores y expone la API pública (`obtenerConfiguracion`, `obtenerEntornoActivo`).

## Desestimado / No implementado en V1

- Background sync, colas de sincronización, múltiples sincronizadores.
- Proveedor recomendado y comparaciones complejas.
- Administración avanzada (solo secciones mínimas: clientes, configuración, usuarios, auditoría).
- Entidad `OFERTA` y cualquier cuarta operación tipo "consolidación".
- Frameworks frontend, npm/dependencias en tiempo de ejecución.
- Fórmulas financieras en JavaScript (prohibidas; viven solo en Google Sheets).

- **Facturas sin extracción automática:** se descarta PDF.js en V1. La factura se revisa **manualmente**: el ADMIN lee el PDF y transcribe cabecera/líneas a mano. No se añaden estáticos a `vendor/pdfjs` para no complicar.

## Decisiones pendientes de definir

> Ante una duda funcional o financiera no definida, detenerse y reportarla. No inventar.

- **Matriz exacta de columnas de Google Sheets:** requerida antes de conectar el cálculo real (el usuario la localizará y compartirá).
- **Fuente autorizada del catálogo de clientes:** el frontend ya consume `administracion.clientes.listar`; falta definir dónde vive la lista maestra en el backend (¿hoja dedicada dentro del backend central?, ¿AEME_CONTROL?) y cómo la alimenta ADMIN.