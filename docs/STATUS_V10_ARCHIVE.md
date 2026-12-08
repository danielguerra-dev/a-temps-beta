# A temps — cierre v10: alojamiento preparado, no desplegado
07/12/2026. **PREPARADO PENDIENTE DE CUENTA.** El usuario no tiene VM y solicita instrucciones. No existe URL pública ni APK remoto funcional. La app y el cálculo de rutas v9 se conservan; Android local sigue en v7.

## Entrega v10
- `HOSTING_RESULT.md`: viabilidad Oracle acotada, pasos de cuenta/VM/DNS/SSH, instalación, activación y verificación; alternativa GitHub de distribución.
- `infra/hosting`: Compose y Dockerfiles fijados por digest, HTTPS Caddy, frontend existente, Node y OTP 2.10.0/Java 25. Grafo reutilizado sin reconstrucción. Solo puertos 80/443 publicados; updater loopback mediante red compartida API/OTP; CORS, límites existentes, logs rotados y reinicio.
- `scripts/verify-hosting.mjs`: comprobación de planificador real, ruta y (en remoto) bloqueos/CORS/web.
- `scripts/build-android.ps1`: opción `-Public` exige HTTPS y health del planificador antes de compilar; archivo separado. Sintaxis validada, rama de compilación pública NO ejecutada.
- README actual y exclusiones Git/Docker; `scripts/package-v10.py` genera ZIP fuente sin secretos/dependencias/builds y ZIP runtime PRIVADO independiente. Este último incluye grafo, JAR, router y hashes; no publicar en GitHub. `delivery/v10-delivery.json` contiene inventario y SHA256 finales.
- APK existente `delivery/A-temps-v7.apk` conservado; apunta a IP_DEL_PC:3001, necesita PC encendido y misma red. No se recompiló ni se cambió la interfaz.

## Realmente verificado en v10
- **54/54 tests pasan**: 13 demo + 41 backend/real; typecheck cliente y servidor, Vite production build correctos. Se ejecutaron directamente con Node: el wrapper `npm` no está en PATH de esta sesión. Logs `.qa/v10-*`; no se repitió la batería tras cambios documentales.
- YAML parseado con PyYAML 6.0.3 instalado únicamente en `.qa/hosting-tools`; comprobaciones de aislamiento de puertos, red compartida, grafo readonly, reinicio, límites/logs y presencia de healthchecks correctas. Sintaxis PowerShell/Python/JS validada. No equivale a `docker compose config` ni a validación Caddy ejecutada.
- Metadatos oficiales Docker Hub: las tres imágenes fijadas ofrecen linux/arm64; evidencia `docs/evidence/hosting-images-v10.json`. No se descargaron imágenes ni se midió memoria ARM.
- Regresión REAL local `/api/health`: `planner.state=fresh`. Consulta Sant Feliu → Francesc Macià para 08/12/2026 10:00 +01:00: **4 opciones T3**, usando el mismo grafo. Conexión localhost requirió permiso fuera del sandbox; prueba final correcta.
- Empaquetado: integridad CRC de ambos ZIP, presencia de archivos necesarios y SHA256 en manifiesto de entrega (generado al cierre). No se incluyen `.env`, claves privadas, node_modules, compilaciones, APK ni feeds en ZIP fuente.

## Pendiente, sin presentar como probado
No hay Docker en este PC ni VM autorizada: arranque Linux/ARM del grafo, builds de contenedor, Caddy/TLS, firewall remoto, reinicio VM, carga concurrente, ruta desde otra red y PC apagado NO probados. Los healthchecks Docker solo son señales básicas (API HTTP y puerto OTP); el script verifica GraphQL y una ruta. APK público y Android físico pendientes. Docker reinicia procesos terminados, no un servicio solo unhealthy.

Oracle 2 OCPU / 12 GB parece suficiente para beta pequeña según consumo local v9, pero capacidad gratis, cuotas y rendimiento están pendientes. No se abrió cuenta ni se generó gasto. **Siguiente acción: crear personalmente una VM gratuita según HOSTING_RESULT; si no hay capacidad o exige pago, parar.** Push/foreground service se posponen por dependencias y falta de pruebas físicas, sin añadir simulaciones.

---
## Historial v9 (evidencia conservada; no confundir con nuevas pruebas v10)

# A temps â€” cierre v9 del servidor y cobertura
07/12/2026. **Red ampliada operativa; Android sigue en v7 (0.7.0 / code 7).**

## Recuperado y reutilizado
- Repositorio actual sin commits (git status muestra archivos no versionados): se conservaron fuentes y modificaciones, sin reset ni nueva app.
- Antes de la interrupciÃ³n: ZIP TRAM inspeccionados por contenido, IDs trambaix/trambesos, grafo reconstruido (3.131 paradas), atribuciÃ³n y test aÃ±adidos. Se recuperaron ese grafo, logs y pruebas. STATUS anterior aÃºn decÃ­a Â«bloqueadoÂ»: queda sustituido por este informe.
- En esta continuaciÃ³n se completÃ³ la prueba TrambesÃ²s, se localizÃ³ NAP 1295, el usuario descargÃ³ AMB y se validÃ³. Se hizo UNA reconstrucciÃ³n conjunta con todos los feeds, en 2 min 37 s. No se repitiÃ³ la descarga/reinstalaciÃ³n TMB ni la construcciÃ³n inicial TRAM.
- Grafo final: 8.103 paradas, 955 patrones, 432.285.294 bytes. Activo en el OTP local. Rollback: .qa/tram-stable (FGC/TMB/TRAM), .qa/v5-backup (FGC/TMB).

## Modificado
ConfiguraciÃ³n OTP con cinco feeds; prepare.ps1 admite los ZIP autorizados TMB/TRAM/AMB y registra SHA. Backend transmite atribuciÃ³n y fecha para TRAM/AMB. Nuevos tests evitan confundir planificaciÃ³n estÃ¡tica con matching de avisos. Scripts verify-tram.mjs y verify-amb.mjs guardan pruebas reproducibles. Sin cambios de interfaz, mapa, selector, ranking ni cobertura de 36 municipios.

## Operadores: planificaciÃ³n y avisos separados
| Operador | PlanificaciÃ³n GTFS | Alertas/estimaciones |
|---|---|---|
| FGC | SÃ­; regresiÃ³n OTP real correcta | IntegraciÃ³n de avisos y TripUpdates existente, con antigÃ¼edad comprobada. No se ha provocado una incidencia real en esta ejecuciÃ³n |
| TMB metro/bus | SÃ­; L1/L5/L2 y H6 comprobados | Solo horarios programados; sin alertas/TripUpdates TMB |
| Trambaix | SÃ­; T3 y T3+L5 comprobados | Sin alertas/TripUpdates TRAM |
| TrambesÃ²s | SÃ­; T4/T5/T6 aparecen segÃºn salida/recorrido | Sin alertas/TripUpdates TRAM |
| AMB bus no TMB | SÃ­; L95, L96 y L94+L77 comprobados | Avisos AMB existentes, pero correspondencia con el GTFS nuevo NO verificada; namespace ambbus deliberadamente separado de amb. Sin TripUpdates AMB incorporados |

## Feeds autorizados y calendarios
- FGC/TMB: se conservaron entradas validadas anteriormente; fuentes y hashes en infra/otp/data/sources.json y documentaciÃ³n previa.
- Trambaix: 20261203_010015_Trambaix_Barcelona.zip, NAP1128; servicio 03/12/2026â€“31/12/2026. TrambesÃ²s: 20261203_010040_Trambesos_Barcelona.zip, NAP1129; servicio 03/12/2026â€“02/01/2027. Metadatos/SHA: docs/evidence/tram-feeds.json.
- AMB: 20261202_030040_AMB_Mobilitat.zip, NAP1295, publicaciÃ³n 02/12/2026; 140 lÃ­neas BUS, 11 operadores, 4.972 paradas, 32.401 viajes; sin operador TMB duplicado. Calendar abarca 14/07/2021â€“31/12/2028 y excepciones hasta 12/09/2027. Se aplicaron conjuntamente para verificar 6.344 viajes activos el 08/12/2026. La fecha mÃ¡xima NO garantiza servicio de todas las lÃ­neas cada dÃ­a. Metadatos/SHA: docs/evidence/amb-feed.json.
- Se preservaron ZIP originales, sin inventar zone_id ni eliminar extensiones que NAP advierte. OTP importÃ³ correctamente; la app no calcula tarifas. Licencias, atribuciÃ³n y URLs: docs/SOURCES.md. Renovar los feeds antes de caducar y actualizar fechas de atribuciÃ³n.

## Verificado OTP REAL
Consultas sin imponer operadores ni rutas, **08/12/2026 10:00 +01:00**. Solicitudes con coordenadas exactas, respuestas, horarios, paradas y geometrÃ­a en docs/evidence/tram-live-plans.json, amb-live-plans.json y tmb-bus-tram-regression.json.

| Recorrido / coordenadas de extremos | Resultado observado |
|---|---|
| Sant Feliu C.C. (41.379371,2.0533518) â†’ Francesc MaciÃ  (41.3922223,2.143135) | T3, 33 min de recorrido; primer servicio 10:11â€“10:44, 0 transbordos. Espera inicial adicional 11 min |
| Can Jaumandreu â†’ EstaciÃ³ Sant AdriÃ  | Opciones T4/T5/T6; T6 ~15 min 43 s y caminata ~13 s; no se fuerza como primera si llega mÃ¡s tarde |
| Sant Feliu â†’ Sagrada FamÃ­lia | T3 + L5; primera opciÃ³n ~44 min 26 s, 1 transbordo, ~4 min 14 s a pie |
| Castelldefels (41.26802611,1.95230972) â†’ Sant Boi (41.34702255,2.04691556) | L94+L77 ~36 min 49 s / 1 transbordo, o L96 directa 61 min |
| Barcelona (41.38717523,2.16767347) â†’ Castelldefels (41.28158075,1.97199179) | L95 directa 71 min; tambiÃ©n combinaciÃ³n metro/bus |
| Regresiones | Sant Andreuâ†’Sagrada FamÃ­lia mantiene metro; SarriÃ â†’Sagrada FamÃ­lia mantiene FGC+metro; corredor H6 mantiene bus TMB |

Se comprobaron cronologÃ­a, caminata, espera, cambios, IDs y geometrÃ­as. No son garantÃ­as para otros puntos/horarios. La primera consulta Can Jaumandreuâ†’GlÃ²ries devolviÃ³ Ãºnicamente caminata: evidencia conservada en tram-initial-check.json. El GTFS incluye recorridos parciales distintos de los nombres largos histÃ³ricos de ciertas lÃ­neas; no se modificaron datos para forzar resultados.

## Compilado / tests / Android
- **54/54 tests**: 13 demo + 41 backend/real. Fixtures sintÃ©ticas identificadas; no acreditan incidencias reales.
- Typecheck cliente/servidor y build Vite correctos. Una baterÃ­a completa al cierre de los cambios; pruebas focalizadas previas.
- Chrome 390 px: itinerarios REALES T3 y L96 cargados como rutas guardadas; texto, geometrÃ­a, cartografÃ­a y atribuciÃ³n visibles; sin pageerrors ni desbordamiento. Capturas en delivery/screenshots. No son capturas Android.
- **Android real NO probado**: adb no detectÃ³ dispositivos. UI/selector existentes no se reescribieron.
- **No APK nuevo:** cambia servidor/grafo, no cliente/configuraciÃ³n Android. delivery/A-temps-v7.apk sigue compatible; SHA256 2a9f39088389614eca663eb7174b29ca1075768e395dab8bd9d3b6c4a66936cc, igual al entregado. IP LAN comprobada: IP_DEL_PC.

## Hosting y notificaciones: pendiente condicionado
Se reutilizÃ³ el estudio oficial de Oracle, sin cuentas/VM facilitadas, sin desplegar ni activar costes. DecisiÃ³n CONDICIONAL: docs/HOSTING_DECISION.md. Nueva instantÃ¡nea local docs/evidence/hosting-v9.json: OTP ~3.66 GiB residente, ~3.90 GiB privado, heap mÃ¡ximo 6 GiB; no es prueba de picos ni ARM.
Push con app cerrada NO implementado: falta backend pÃºblico, credenciales y prueba fÃ­sica. No se simulan notificaciones. No se ha acreditado uso con el PC apagado ni se ha expuesto OTP.

## Entrega y uso
CÃ³digo: delivery/A-temps-v9-fuentes.zip. APK compatible: delivery/A-temps-v7.apk.
Abrir `Iniciar A temps.cmd`, esperar al motor y mantener ordenador encendido; mÃ³vil en la misma Wi-Fi. El backend ya devuelve la red ampliada al APK v7. Instrucciones: INSTALL_ANDROID.md y docs/PLANNER.md.
Para repetir pruebas reales: `node scripts/verify-tram.mjs` y `node scripts/verify-amb.mjs`; TEST_DEPARTURE permite otra fecha ISO, que puede producir otros resultados.
Los ZIP originales estÃ¡n preservados en infra/otp/data; fuente entregada incluye metadatos/URLs/SHA, no feeds, grafo, SDK, node_modules ni secretos. Preparar esas entradas en otro equipo como indica PLANNER.md.

**Cierre:** P0/P1 verificados. Se detiene el desarrollo sin abrir otra ronda de cloud, push, estÃ©tica ni ampliaciÃ³n geogrÃ¡fica.
