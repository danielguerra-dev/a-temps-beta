# A temps — beta Android local
**[Descargar APK Android 0.8.0](https://github.com/danielguerra-dev/a-temps-beta/releases/download/v12-local/A-temps-0.8.0-portable.apk) · [Release y checksum](https://github.com/danielguerra-dev/a-temps-beta/releases/tag/v12-local)**

PMV universitario Lean Startup, Empresa EETAC/UPC. Interfaz en catalán; ámbito: 36 municipios del AMB. GitHub distribuye código y APK; **no ejecuta el backend ni OTP**. El móvil necesita un ordenador encendido en la misma Wi-Fi.

1. Preparar el ordenador siguiendo la [guía breve](docs/GUIA_BETA_LOCAL.md).
2. Descargar el APK de la Release, abrirlo en Android y permitir temporalmente la instalación desde esa aplicación. Después revocar ese permiso.
3. En A temps → **Servidor local**, introducir la dirección del propio PC, comprobar conexión y guardar. No hay IP preconfigurada ni hace falta recompilar.

Android 7 o posterior; APK de prueba firmado con clave debug. Si Android rechaza actualizar una instalación con otra firma, desinstalarla antes (se perderían rutas guardadas). Firma/paquete verificados; instalación en móvil físico pendiente.

## Qué incluye
Rutas habituales, búsqueda y mapa, alternativas con horarios/tramos/fuentes. Planificación GTFS de FGC, TMB, TRAM, buses AMB y Rodalies R1/R2/R2N/R2S/R3/R4/R7/R8, incluyendo buses sustitutorios definidos por Renfe. No se garantiza servicio de todas las líneas/fechas. Sin nuevas alertas, cuentas, pagos ni servidor público.

GTFS es horario programado, no tiempo real. FGC mantiene TripUpdates/avisos existentes; la correspondencia de avisos AMB tiene limitaciones. No se acredita cobertura de alertas TMB/TRAM/Rodalies. No hay avisos con app cerrada.

## Preparación y comprobaciones
Node 24.22.3+, Java 25 para OTP 2.10.0, Python 3 para preparar Rodalies. Recomendados 16 GB RAM y 10 GB libres. El APK ya está compilado: Android Studio no es necesario para instalarlo.

```sh
npm ci
npm test
npm run build
```

Para calcular rutas también se necesitan los feeds autorizados y el grafo: [guía breve](docs/GUIA_BETA_LOCAL.md), [preparación detallada](docs/INSTALACION_LOCAL.md), [fuentes/licencias](docs/SOURCES.md). No se redistribuyen GTFS, grafo ni credenciales.

React/Vite/TypeScript en `src/`, Node en `server/`, contratos en `shared/`, OTP en `infra/otp/`, Android en `android/`. [STATUS.md](STATUS.md) distingue pruebas reales y pendientes. El antiguo repositorio permanece privado por retención de objetos históricos; esta distribución usa únicamente historial saneado. Las notas históricas que dicen que no existe APK se refieren a la retirada del anterior, no a esta versión.

El código no tiene licencia de software libre asignada; las licencias de datos/dependencias son independientes. No se promete puntualidad, servicio universal ni operación comercial.
