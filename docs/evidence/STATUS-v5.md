# A temps — STATUS v5 (0.4.0, Android versionCode 5)
Fecha: 2026-12-07. Beta local FGC + metro/bus TMB.

## Resultado
P0 completado: grafo OTP 2.10 reconstruido y arrancado con feeds separados `fgc` y `tmb`, OSM existente y 3.018 paradas. No se ha sustituido el planificador ni alterado su ranking. P1: simulación retirada de la interfaz y del acceso #demo; fixtures conservadas. Mapa, logos, rutas guardadas y alertas existentes preservados. P2 opcional AMB estático no abordado para limitar coste/alcance.

## Fuentes y vigencia
- FGC oficial: https://www.fgc.cat/google/google_transit.zip. Versión 2026-12-03T16:00:17+01:00_latest. feed_info hasta 2027-12-31; calendar_dates presentes 2026-12-01 a 2027-12-31.
- TMB: ZIP descargado por el usuario desde https://developer.tmb.cat/data/gtfs tras autenticarse; no se usan claves ajenas. Versión 165404122026002. feed_info 2026-12-04 a 2027-07-31; calendarios base hasta 2027-03-27 y excepciones hasta 2027-07-31. Cada línea/día depende de su calendario, no de la fecha máxima del feed.
- TMB contiene 116 rutas: 10 metro, 105 bus, 1 funicular. Se importa el feed completo; el funicular no se ha probado por separado. Metadatos/SHA256: docs/evidence/tmb-feed.json.
- TMB aporta horarios PROGRAMADOS, no estimaciones ni alertas en tiempo real. IDs `tmb:` preservados sin asignar namespace de incidencias FGC/AMB. El badge general de fuentes no significa ausencia de incidencias TMB.
- TripUpdates FGC y avisos FGC/AMB conservados. Tras arrancar OTP se aplicaron 12/13 actualizaciones FGC; una fue rechazada por referencia de parada inválida. No se falseó ni forzó su correspondencia.

## Consultas REALES verificadas
Fecha solicitada en todas: **2026-12-07 09:00 Europe/Madrid (+01:00)**, sin imponer operadores ni rutas. Coordenadas exactas, peticiones y respuestas en docs/evidence/tmb-live-plans.json.

| Consulta | Resultado observado |
|---|---|
| Sant Andreu (41.4366, 2.191187) → Sagrada Família (41.403985, 2.175106) | Primera opción L1 + L5, 16 min 45 s, 1 transbordo, 5 min 30 s a pie; también L1 + L2 |
| Zona Universitària → Metro Onze de Setembre | Opciones con metro + bus H6/H8; primera opción 41 min 6 s, 3 transbordos |
| Av de l’Exèrcit → Sant Adrià - Biosca | Opciones de metro; no se afirma que utilicen H4 |
| Sarrià FGC → Sagrada Família | S1/S2 FGC + L5 TMB; primera opción 23 min 41 s, 1 transbordo |

Se comprobó cronología de tramos, tiempos totales, esperas y número de transbordos de todas las opciones. Los recorridos a pie proceden de OTP/OSM. Esto no sustituye una inspección física de accesos o transbordos. Son resultados de esa consulta, no horarios garantizados para otra fecha.

## Pruebas y compilación
| Área | Estado |
|---|---|
| TypeScript cliente/servidor | Correcto |
| Tests | 48/48: 13 demo + 35 backend/real; fixtures identificadas. Regresión nueva TMB metro/bus conserva operador, modo e IDs sin afirmar realtime/cobertura de alertas |
| OTP | Grafo construido en 4 min 9 s; activado. Copia del grafo anterior conservada en .qa |
| Vite/Capacitor/Gradle | Compilación y sincronización Android correctas |
| APK | delivery/A-temps-v5.apk, 0.4.0/5; firma debug verificada e INTERNET presente |
| Navegador | Chrome: búsqueda real Sant Andreu (lugar geocodificado) → Sagrada Família → L1/L5 → mapa ICGC → guardar → recargar. Sin pageerrors; sin desbordamiento en 320/390/844 px |
| Android físico/emulador | NO probado: adb no detectó dispositivos. Firma/compilación no acreditan conectividad desde el teléfono |
| Incidencias reales TMB | NO integradas; no se afirma verificación ni ausencia de incidencias |

La prueba UI usa lugares ICGC, no exactamente las coordenadas de estación de la prueba API; por eso incluye más tramo a pie. Capturas actuales en delivery/screenshots/v5-*.png, de navegador y NO de Android.

## Entrega y uso
- APK: delivery/A-temps-v5.apk. Fuente: delivery/A-temps-v5-fuentes.zip.
- En este PC: abrir `Iniciar A temps.cmd`; móvil en la misma Wi-Fi. APK apunta a http://IP_DEL_PC:3001. PC/Node/OTP deben permanecer activos. No es un servicio público.
- Para regenerar entradas: infra/otp/prepare.ps1 -TmbGtfsPath RUTA_DEL_ZIP. Requiere descarga autorizada TMB; ver docs/PLANNER.md.
- Prueba reproducible de rutas: `node scripts/verify-tmb.mjs`; TEST_DEPARTURE permite otra fecha ISO, cuyos resultados pueden diferir.
- ZIP fuente excluye dependencias, herramientas portátiles, compilaciones, feeds/grafo, claves y credenciales. En otro PC hay que preparar OTP y dependencias.

## Pendientes
Prueba manual Android de instalación, conexión LAN, teclado, scroll, Atrás y zoom. AMB estático opcional aplazado. No se añaden Rodalies/TRAM, nube ni nuevos operadores de avisos. Auditoría npm anterior: 5 avisos (4 moderados/1 alto) pendientes de revisión antes de publicación comercial; no se introdujeron dependencias nuevas en esta iteración.
