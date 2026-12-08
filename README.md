# A temps

PMV universitario Lean Startup de Empresa (EETAC, UPC) para ayudar a usuarios del transporte público a reaccionar ante incidencias y comparar alternativas. Interfaz en catalán; ámbito: **36 municipios del AMB**.



**Distribución elegida: código y APK mediante GitHub, ejecución local.** Se ha descartado definitivamente cualquier VM o servidor público. GitHub no ejecuta Node ni OpenTripPlanner. El ordenador que sirve las rutas debe estar encendido y accesible.



**Repositorio actualmente privado:** https://github.com/danielguerra-dev/a-temps. El APK anterior se ha retirado por contener una dirección específica del equipo. Cada usuario debe compilar con la dirección de su propio servidor local.



## Empezar

- [Instalación paso a paso en otro ordenador](docs/INSTALACION_LOCAL.md).

- [Publicación GitHub y descarga/instalación APK](docs/GITHUB.md).

- [Estado real y verificaciones](STATUS.md).

- [Fuentes, condiciones y atribuciones](docs/SOURCES.md).



En el PC original: doble clic en **Iniciar A temps.cmd** y abrir http://127.0.0.1:5173. El APK anterior solo se conserva en privado para uso local; no está disponible para descarga pública. Para otra dirección hay que recompilar con `scripts/build-android.ps1 -ApiUrl http://IP_DEL_PC:3001`.



## Alcance y datos

Rutas habituales, búsqueda y selección de coordenadas, alternativas con tramos, accesos, geometría y fuentes. Planificación GTFS de FGC, TMB, TRAM, buses AMB y subconjunto Rodalies Renfe. Rodalies conserva R1/R2/R2N/R2S/R3/R4/R7/R8 y servicios sustitutorios presentes en la fuente; excluye regionales. Un operador integrado no garantiza todas sus rutas o fechas; ver STATUS.



Los horarios GTFS son programados, **no tiempo real**. FGC dispone de integración de TripUpdates/avisos; AMB tiene fuente de avisos con limitaciones de correspondencia. TMB/TRAM/Rodalies no tienen avisos o estimaciones en tiempo real acreditados en esta app. No hay push ni seguimiento con app cerrada. La demostración `#demo` usa MOCK separado y nunca sustituye errores del modo real.



El PMV valida comprensión y utilidad del flujo. No valida puntualidad garantizada, cobertura universal de incidencias, demanda comercial ni operación de producción. Sin cuentas, pagos ni IA.



## Arquitectura y requisitos

React + Vite + TypeScript (`src/`); backend Node (`server/`), contratos (`shared/`), OTP 2.10.0 local (`infra/otp/`); Capacitor Android (`android/`). Tests en `tests/`, scripts y evidencias en `scripts/` y `docs/evidence/`.



Node 24.22.3+, Java 25 para OTP; Python 3 para preparar Rodalies. Recomendados 16 GB RAM y 10 GB libres; Android Studio/JDK 21 solo para compilar APK. Detalles y configuración `.env` en la guía de instalación.



```sh

npm ci

npm test

npm run build

```



Estas órdenes comprueban/compilan el código; para rutas reales también hacen falta los GTFS, calles OSM y el motor arrancado según la guía. No se incluyen feeds, grafo, secretos ni dependencias en Git. Los archivos `infra/hosting` y documentos anteriores son históricos, no una tarea de despliegue pendiente. El código no tiene aún una licencia de software libre asignada; las licencias de datos/dependencias son independientes.

