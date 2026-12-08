# Estado técnico · 6 de diciembre de 2026

## ENTREGA FINAL ACTUALIZADA — sustituye los bloqueos iniciales descritos más abajo

- **APK Android generado:** `delivery/A-temps-debug.apk`, paquete cat.atemps.pmv, mínimoAPI24/objetivo36. Gradle BUILD SUCCESSFUL,154tareas. Instalación en teléfono físico pendiente.
- **OTP ejecutándose:** Java25 portable, grafo con calles OSM Catalunya y GTFS FGC oficial, calendario2026-12-01 a2027-12-31. Fuentes/hashes: `infra/otp/data/sources.json`.
- **Ruta real verificada:** Plaça Catalunya→Sarrià, HTTP200, seis opciones L6/S1/S2. Evidencia: `docs/evidence/live-itinerary.json`.
- **TripUpdates conectado:** proxy de URL dinámica con validación de antigüedad3min. OTP aplicó38/39 y posteriormente40/42 actualizaciones; rechazó referencias inválidas. Primera consulta: una opción con estimación realtime y otras programadas. No se promete realtime para todos los trenes.
- **Flujo real probado en navegador390px:** búsqueda, cálculo, detalle, guardar y recuperar tras recarga; sin errores JS ni desbordamiento. 34 pruebas automatizadas y compilación correctas.
- **Modo de instalación:** APK debug para Wi-Fi local con backendIP_DEL_PC:3001; PC encendido. No es alojamiento público. Ver `INSTALL_ANDROID.md`.
- **Pendiente:** publicación HTTPS, firma release, prueba física Android, compilación iOS, push con app cerrada, rutas del resto de operadores y mapas. Alternativas implementadas/probadas con fixtures, no se ha observado un viaje real afectado con alternativa comprobada.

La documentación que sigue registra la entrega intermedia; donde dice OTP/APK pendiente, queda sustituida por el estado anterior. Los demás límites de cobertura y seguridad siguen vigentes.

## Implementado y probado

- Cliente React/TypeScript existente conservado con Capacitor para Android/iOS. Modo real por defecto; demostración anterior aislada en `#demo`, con almacenamiento y carga de código separados.
- Servidor Node/TypeScript: búsqueda predictiva oficial FGC, filtro geográfico mediante polígonos oficiales ICGC de los 36 municipios del AMB, caché y errores explícitos.
- Búsqueda auténtica observada: 305 registros FGC, 155 paradas dentro del AMB. No es cobertura de todas las paradas de todos los operadores ni un geocodificador de direcciones.
- Adaptadores ServiceAlerts oficiales FGC y AMB, normalización, fuente, timestamp, vigencia y detección de datos antiguos. Consulta de servidor cada minuto; ninguna ausencia de datos equivale a normalidad.
- Captura real a las 20:12:41 UTC: FGC 45 avisos y AMB 102, ambos actualizados en esa consulta. Los 45 FGC eran UNKNOWN_EFFECT; no se ha observado una interrupción FGC estructurada. AMB había devuelto antes información antigua, que el sistema distingue.
- TypeScript cliente/servidor y compilación Vite correctos. 21 pruebas nuevas superadas: cobertura, planificación con fixtures, persistencia, normalización, correspondencia, alternativas, errores y deduplicación. Los fixtures sólo están en pruebas.

## Implementado pero no verificado de extremo a extremo con datos reales

- Adaptador OpenTripPlanner 2.10, GraphQL vigente `planConnection`. Normaliza itinerarios, horarios, transbordos, tramos a pie, operadores y estimaciones; nunca completa resultados con rutas ficticias.
- Guardado, edición y eliminación de itinerarios reales: lógica y persistencia probadas con fixtures; falta obtener el primer itinerario de una instancia OTP operativa.
- Correspondencia conservadora de incidencias por namespace/identificadores/paradas/viaje/sentido/fecha. Una coincidencia de línea sin precisión suficiente queda indeterminada.
- Recalcular y filtrar alternativas. No se ha observado una ruta real afectada y su alternativa durante esta entrega.
- Permisos de ubicación Capacitor/navegador y avisos opt-in dentro de la app abierta, deduplicados. No verificados en teléfono físico.

## Bloqueado por infraestructura o credenciales

- OTP todavía no está arrancado: faltan Java 25 o Docker y construir el grafo GTFS/OSM. Preparación en `infra/otp/`, instrucciones en `docs/PLANNER.md`. Sin `OTP_URL`, la UI informa que no puede calcular rutas.
- Instalar en Android: falta entorno Java/Android SDK y generar/verificar APK. iOS requiere Mac/Xcode y firma. No se ha producido APK ni IPA en esta entrega.
- Acceso desde móvil instalado: necesita backend HTTPS accesible y `VITE_API_BASE_URL` antes de compilar; localhost del PC no sirve como backend del teléfono.
- TMB: claves de desarrollador no disponibles. CGIM: descarga concreta no verificada.

## No implementado

- Push con app cerrada, registro de dispositivos, suscripciones de servidor y credenciales FCM/APNs. El proceso de servidor actual sólo actualiza feeds, no envía notificaciones.
- Mapas cartográficos, búsqueda de direcciones, planificación dinámica de todos los operadores, seguimiento en segundo plano, actualización automática diaria del horario guardado.
- Integración de TripUpdates/VehiclePositions en OTP y adaptador automático del RSS Rodalies. Se comprobaron fuentes, no se activa una cobertura que no existe.

## Seguridad, límites y siguiente paso

No se almacenan posiciones ni rutas en servidor; se procesan sólo para cada consulta. No hay cuentas ni secretos móviles. API local con límites, timeout y CORS; antes de exposición pública requiere despliegue HTTPS y revisión operativa. Se aplicaron actualizaciones compatibles de dependencias; quedan avisos de auditoría en dependencias de herramientas (`glob`/`minimatch`/`protobufjs-cli` y `tar`), que no se deben ignorar antes de producción.

Primera prioridad: arrancar OTP, validar un trayecto FGC real y sus IDs frente a alertas. Después generar/probar APK; posteriormente ampliar operadores y push. **Los criterios de aceptación completos aún no están alcanzados.**

Fuentes y evidencia: `docs/SOURCES.md`, `docs/evidence/official-feeds-2026-12-06.json`. Arquitectura y motor: `docs/PLANNER.md`. Configuración: `.env.example`.
