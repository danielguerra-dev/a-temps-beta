# A temps — cierre portable v12
**APK 0.8.0 (versionCode 8).** Destino: https://github.com/danielguerra-dev/a-temps-beta. Node/OTP se ejecutan en el PC del usuario y Android en la misma red; no hay servidor público.

## Privacidad: revisada
El repositorio anterior permanece PRIVADO. Se comprobaron ramas/tags, Releases (0), workflows (0) y artefactos (0). GitHub aún retiene un commit antiguo fuera de las referencias actuales; por eso NO se vuelve público. El documento autoriza otro repositorio ante bloqueo: se crea una distribución independiente con únicamente historial saneado, sin forzar ni borrar nada más del anterior.

Revisión de los dos commits saneados anteriores, archivos actuales e interior descomprimido del APK: sin coincidencias de la dirección/rutas personales conocidas ni patrones de credenciales. `.env`, claves de firma, feeds, grafos, runtime, logs y cachés excluidos. El nombre público de cuenta GitHub se mantiene en URLs deliberadamente. No se garantiza purgar copias antiguas descargadas o cachés del proveedor; el nuevo repositorio no publica ese historial.

## Cambio mínimo
«Servidor local» permite validar, comprobar y guardar URL del PC en el dispositivo. HTTP limitado en la app a LAN/localhost/nombres `.local`; HTTPS admitido sin credenciales/rutas/query. Sin dirección preconfigurada; no hace falta recompilar para otro ordenador. Persistencia local, errores de conexión visibles. No cambian planificación, mapa, operadores ni alertas. Grafo existente reutilizado, sin reconstrucción/descargas.

## Realmente verificado
- **58/58 tests**: 13 demo + 45 backend/configuración; fixtures no equivalen a incidentes reales.
- Typecheck cliente/servidor, Vite y Gradle `assembleDebug` correctos. Conflicto inicial de nombre Windows corregido antes de compilar el APK final.
- Firma APK v2 válida mediante apksigner; paquete Android válido, minSdk 24, targetSdk 36, permiso INTERNET y tráfico HTTP LAN habilitado en build debug. Configuración Capacitor sin URL de servidor embebida y mixed content habilitado para LAN.
- Chrome 390 px: rechazo de URL inválida, comprobación de salud OTP, persistencia tras recargar, cliente API contra Node/OTP real, R2S + L5 y mapa renderizados, sin errores JS ni overflow. Evidencia: `docs/evidence/portable-client.json`.
- Contenido/checksum APK: `docs/evidence/apk-portable.json` (sin valores personales). El APK anterior se conserva solo localmente, nunca como asset nuevo.

## Límites / entrega
**Otros usuarios: parcialmente probado.** No hay Android físico conectado: no se afirma instalación/ejecución física ni prueba desde otro ordenador/red. La firma/formato son correctos, pero no sustituyen esa prueba. Preparar feeds y grafo por primera vez requiere descargar datos oficiales separados y herramientas; el APK por sí solo no aloja OTP.

Guía para principiantes: `docs/GUIA_BETA_LOCAL.md`; preparación ampliada: `docs/INSTALACION_LOCAL.md`. Firma debug para pruebas, no Play Store. Los calendarios son finitos; renovar fuentes cuando caduquen.

**Publicado y comprobado sin autenticación:** repositorio https://github.com/danielguerra-dev/a-temps-beta y Release https://github.com/danielguerra-dev/a-temps-beta/releases/tag/v12-local. APK descargado realmente, tamaño y SHA256 idénticos al binario local verificado. Evidencia: `docs/evidence/public-delivery-v12.json`. El nuevo repositorio contiene solo la rama saneada y tag v12-local; su API no encuentra el commit antiguo y tiene 0 artefactos Actions. El anterior sigue privado. La reescritura/borrado permanente del almacenamiento antiguo no se ha intentado ni se declara realizada.

No se implementan tareas adicionales. Pendiente manual: instalar en Android físico y probar en el segundo ordenador con sus propios feeds/servidor. No hace falta recompilar el APK para cambiar de IP.
