# Fuentes oficiales: comprobación del 6 de diciembre de 2026

Este registro separa disponibilidad publicada, respuesta observada e integración implementada. Una petición HTTP 200 no acredita la actualidad del transporte. Las fechas siguientes proceden de las respuestas; no son horarios inventados. La última captura se realizó el **2026-12-06T20:12:41.266Z (21:12 Europe/Madrid)**, después de una primera consulta alrededor de las 21:00. No constituye vigilancia continuada ni garantía de disponibilidad.

## Resultado resumido

| Fuente | Acceso observado | Integración en esta entrega | Límite principal |
| --- | --- | --- | --- |
| FGC ServiceAlerts | Público, HTTP 200; protobuf decodificado | Operativa, adaptador `fetchFgcAlerts` | Muchos registros son observaciones informativas, no interrupciones |
| AMB ServiceAlerts | Público, HTTP 200; protobuf decodificado | Operativa, adaptador `fetchAmbAlerts` | Primero antiguo, luego actualizado; estado recalculado en cada consulta |
| FGC TripUpdates y VehiclePositions | Público; protobuf decodificado: 37 y 35 entidades | Pendiente de incorporación al planificador | No se han validado viajes concretos ni retrasos |
| AMB TripUpdates | Público; protobuf decodificado: 507 entidades | Pendiente de incorporación al planificador | Descarga verificada; predicciones no incorporadas a itinerarios |
| TMB | Documentación HTTP 200; API sin credenciales HTTP 401 | Bloqueada por credenciales | Registro de aplicación y condiciones del portal pendientes |
| CGIM | Catálogo y tabla de cobertura accesibles | Pendiente | Descarga concreta no verificada |
| Rodalies RSS | HTTP 200, fecha de generación actual y avisos reales | Verificado, no integrado automáticamente | Texto sin identificadores estructurados suficientes |

## FGC

Documentación: [ServiceAlerts](https://dadesobertes.fgc.cat/explore/assets/alerts-gtfs_realtime/api/), [catálogo oficial](https://dadesobertes.fgc.cat/).

Endpoints comprobados sin autenticación:

- Metadatos: `https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/alerts-gtfs_realtime`
- Descubrimiento del fichero de alertas: `https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/alerts-gtfs_realtime/records?limit=1`
- TripUpdates: `https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/trip-updates-gtfs_realtime/records?limit=1`
- VehiclePositions: `https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/vehicle-positions-gtfs_realtime/records?limit=1`
- GTFS estático: `https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/gtfs_zip/records?limit=20`

El JSON contiene `results[].file.url`. Esa URL se vuelve a resolver en cada actualización, porque el identificador de fichero puede cambiar. El dataset `gtfs_zip` devolvió **ocho ficheros GTFS individuales**, no un ZIP. No debe interpretarse su nombre como formato descargable.

Se descargó y decodificó `alerts.pb`: 45 entidades, versión GTFS-Realtime 1.0. Primera observación: timestamp `1796587261` = **2026-12-06T20:01:01Z**; última captura: **20:11:01Z**, estado `fresh`. Se observaron selectores `trip.tripId`, `trip.startDate` y `stopId`, periodos de vigencia y textos en catalán. Las 45 entidades de la última captura tenían `UNKNOWN_EFFECT`, incluidas observaciones de conexión con autobús: no se presentan como cortes ni se deducen retrasos. No se observó una interrupción FGC estructurada en esta captura. El feed cubre servicios FGC más amplios que el AMB; corresponde al planificador y a la correspondencia con la ruta limitar la relevancia geográfica.

Metadatos de la última captura: `modified=2026-12-06T20:12:02.275000+00:00`, `update_frequency=null`, licencia **CC BY 4.0**, atribución Ferrocarrils de la Generalitat de Catalunya. Se decodificaron además TripUpdates (37 entidades, timestamp `1796587862`) y VehiclePositions (35 entidades, `1796587803`). No se ha medido una frecuencia estable; el backend consulta como máximo una vez por minuto y clasifica la actualidad por el timestamp interno. Hay que mantener atribución, licencia y fecha de actualización. [Licencia indicada por el catálogo](https://creativecommons.org/licenses/by/4.0/legalcode).

## AMB

Documentación oficial: [alertas](https://www.amb.cat/es/web/area-metropolitana/dades-obertes/cataleg/detall/-/dataset/servicio-gtfs-alertas/10869345/11692), [TripUpdates](https://www.amb.cat/es/web/area-metropolitana/dades-obertes/cataleg/detall/-/dataset/servicio-gtfs-real-time-autobuses/6332347/11692).

Endpoints enlazados por el catálogo y comprobados sin clave:

- `https://www.ambmobilitat.cat/transit/alerts/alerts.bin` — ServiceAlerts, HTTP 200, 124.528 bytes.
- `https://www.ambmobilitat.cat/transit/trips-updates/trips.bin` — TripUpdates, HTTP 200, 189.521 bytes.

Cobertura documentada: autobuses metropolitanos **excepto TMB**. La frecuencia publicada para ambos servicios es 30 segundos. No se verificó un endpoint de VehiclePositions: no se inventa ni se activa.

El fichero de alertas se decodificó en 102 entidades, `FULL_DATASET`, versión 1.0. En la primera consulta, timestamp `1796583900` = **2026-12-06T19:05:00Z**, aproximadamente una hora anterior a la consulta: correctamente clasificado **desactualizado**. En la última captura, el proveedor había actualizado el timestamp a **20:08:00Z** y se clasificó `fresh`. Esto confirma que el estado debe recalcularse y no fijarse por proveedor. La última captura contiene 70 `DETOUR`, 6 `MODIFIED_SERVICE` y 26 `OTHER_EFFECT`.

Se observaron desvíos programados, paradas afectadas y textos ca/es. Ejemplo: entidad `28667`, efecto `DETOUR`, ruta GTFS `417`, varias paradas y ventana 9–10 de diciembre. Ese aviso futuro no es una incidencia activa para todos los usuarios el día 6. TripUpdates se decodificó con 507 entidades y timestamp `1796587903`; no se ha probado su incorporación a un itinerario real.

Limitación de calidad observada: el texto de `28667` indica inicio a las 22:00, mientras `activePeriod.start` decodifica `2026-12-09T22:00:00Z` (23:00 Europe/Madrid). Se conservan ambos valores oficiales, sin corregir una zona horaria por conjetura. Esta discrepancia impide presentar el feed como una garantía absoluta de precisión.

Licencia del catálogo: autorización según Ley 37/2007; [condiciones de uso de AMB](https://www.amb.cat/es/web/area-metropolitana/dades-obertes/condicions-d-us). Se identifica AMB Informació y la fecha. No se ha acreditado un SLA ni una cuota contractual. Los selectores de ruta y parada pueden venir en entidades separadas; no se debe convertir una coincidencia de nombre de línea en afectación confirmada de toda la línea.

## TMB

Documentación: [herramientas para desarrolladores](https://www.tmb.cat/es/tmb-app-y-otras-aplicaciones/herramientas-para-desarrolladores), [portal](https://developer.tmb.cat/), [API de red](https://developer.tmb.cat/api-docs/v1/transit).

El catálogo oficial describe GTFS semanal para metro y bus y servicios de información en línea con registro de usuario. Se descargó con **HTTP 200** el esquema oficial `https://developer.tmb.cat/assets/api-docs/v1/transit/swagger.json`: host `api.tmb.cat`, base `/v1/transit`, con recursos de líneas, estaciones, accesos, paradas, recorridos y horarios. Se guarda la lista de recursos en la evidencia; acceder a la documentación no equivale a disponer de credenciales para la API.

Se comprobaron sin credenciales:

- `https://api.tmb.cat/v1/transit/linies/metro` → **401 Unauthorized**.
- `https://api.tmb.cat/v1/itransit/bus/parades/1` → **401 Unauthorized**.

No se han creado cuentas ni obtenido claves. La integración necesita credenciales de una aplicación del portal (`app_id` / `app_key`), almacenadas exclusivamente en servidor. La disponibilidad exacta y los permisos para alteraciones de servicio, cuotas y licencia de cada API deben revisarse dentro del portal antes de activarlas. No se ha verificado un endpoint concreto de alteraciones y no se incluye uno supuesto en el código. Estado: **pendiente por credenciales**; no hay cobertura TMB dinámica activa.

## T-mobilitat / CGIM

Documentación: [catálogo integrado](https://t-mobilitat.cat/es/web/t-mobilitat/datos-abiertos/catalogo-de-datos), [condiciones de uso](https://t-mobilitat.cat/web/t-mobilitat/condicions-dades-obertes).

La tabla oficial de prefijos distingue las fuentes para evitar colisiones de IDs. En la consulta indicaba RT=Sí para **AMB, TMB, TBS y TBX**, y RT=No para **FGC y ROD**. Esta tabla corresponde al agregado CGIM: no contradice que FGC publique un feed directo independiente. RT=Sí no demuestra que todos los viajes o todos los tipos de datos estén presentes.

La página describía GTFS y datos de tiempos de paso/alteraciones, pero el componente de descarga aparecía temporalmente indisponible. El enlace publicado `https://t-mobilitat.cat/dades-obertes` respondió 404. No se verificó endpoint directo, autenticación ni archivo GTFS-Realtime del agregado; por eso **no se activa una integración CGIM**.

Las condiciones generales permiten reutilización con atribución y fecha, sin desnaturalizar información, sujeta a la licencia específica del conjunto. La licencia concreta del fichero pendiente aún debe verificarse. No se mezclan IDs prefijados de CGIM con IDs brutos FGC/AMB sin una tabla de correspondencia acreditada.

## Rodalies de Catalunya

Ficha: [ups9-rjhy](https://analisi.transparenciacatalunya.cat/Transport/Estat-del-servei-de-Rodalies-de-Catalunya/ups9-rjhy). Metadatos comprobados: `https://analisi.transparenciacatalunya.cat/api/views/ups9-rjhy.json`.

**Es una ficha de tipo `href`, no una tabla de incidencias Socrata.** `rowsUpdatedAt=2017-03-09T12:50:16Z` y `viewLastModified=2025-09-22T09:54:56Z` describen la ficha, no demuestran que los avisos estén abandonados.

El recurso enlazado, consultado con HTTPS, sí respondió:

`https://www.gencat.cat/rodalies/incidencies_rodalies_rss_ca_ES.xml`

HTTP 200; en la última captura, `pubDate` y `lastBuildDate` **Sun, 6 Dec 2026 21:12:18 +0100**, con ocho ítems. Se observaron avisos auténticos de RL4 y R7, incluido un aviso de obras con ausencia de servicio ferroviario R7. Los ítems tienen título, descripción y fecha de publicación; un aviso de larga duración puede tener una fecha de publicación antigua en un canal actualizado.

La ficha documenta actualización diaria y enlaza las [licencias de reutilización de datos abiertos de la Generalitat](https://administraciodigital.gencat.cat/ca/dades/dades-obertes/informacio-practica/llicencies/); identifica la Generalitat como fuente. No se ha acreditado una cadencia exacta del RSS ni una licencia distinta por cada aviso. Estado: **operativo observado, integración automática pendiente**. El texto carece de selectores GTFS fiables y de estructura suficiente para confirmar tramo/sentido/ventana sin un adaptador adicional. No se usa un LLM para inventarlos.

## Normalización y vigencia aplicadas

`server/providers/gtfs-alerts.ts` decodifica protobuf, conserva selectores y periodos, elige ca/es, transforma el contenido en texto y elimina duplicados con igual contenido y ámbito dentro de un proveedor. Mantiene namespaces `fgc` y `amb`; no confunde IDs idénticos de operadores distintos. No ingiere CGIM en paralelo, por lo que no introduce duplicados de ese agregado.

El umbral local de frescura es **15 minutos**; no es una promesa del proveedor. Timestamp ausente o más de cinco minutos en el futuro → `unknown`. Antiguo → `stale`. Fallo HTTP, red, formato o feed diferencial no soportado → `unavailable`. Solo una fuente `fresh` vacía puede justificar «sin incidencias comunicadas por esa fuente», nunca «todo el transporte funciona correctamente». Se limitan respuestas a 5 MiB, tiempo de petición y host del fichero FGC; se rechazan redirecciones arbitrarias.

La gravedad solo se asigna a partir del efecto/severidad oficial; `UNKNOWN_EFFECT` se mantiene desconocido. Una observación oficial no equivale por sí misma a una incidencia disruptiva. Los selectores exactos y la ventana temporal deben corroborarse con la ruta antes de notificar.

## Evidencia y reproducibilidad

Las respuestas y conteos anteriores fueron observados mediante peticiones reales en esta sesión; no son fixtures. Pasaron **5 pruebas unitarias** en `tests/providers.test.ts` (normalización, deduplicación, fechas antiguas/ausentes/futuras, feed vacío/diferencial, fallos y control del host). Los datos sintéticos de esas pruebas nunca se usan en la aplicación.

Comando para repetir la captura de evidencia auténtica:

```sh
node --experimental-strip-types server/providers/verify-live.ts
```

Ejecutado correctamente: generó [official-feeds-2026-12-06.json](./evidence/official-feeds-2026-12-06.json) con timestamps, conteos, muestras y el resultado del esquema TMB, sin secretos. Un bloqueo temporal de herramientas durante la primera tentativa quedó resuelto antes de esta captura. Las respuestas futuras pueden diferir: esta documentación y la evidencia guardada no deben usarse como sustituto del feed actual ni como datos de respaldo en producción.

OpenTripPlanner y preparación de sus fuentes se documentan en los archivos del motor de planificación; no se declara un viaje real calculado si el motor no se ha desplegado y consultado.

## Geocodificación y mapa v3 — contrastado 2026-12-07
- ICGC geocodificador: https://www.icgc.cat/ca/Eines-i-visors/Eines/Geocodificador-ICGC y https://eines.icgc.cat/geocodificador/api-docs/ (esquema 2.20). Autocompletar público, capas topo1/topo2/address, texto y size=15; sin claves. Caché limitada 5 minutos, debounce y cancelación cliente; errores explícitos. No se usa Nominatim.
- Cartografía: https://www.icgc.cat/es/Geoinformacion-y-mapas/Servicio-de-Mapa-Base y capacidades https://geoserveis.icgc.cat/servei/catalunya/mapa-base/wmts/1.0.0/WMTSCapabilities.xml. WMTS topografic/MON3857NW (EPSG:3857), TileMatrix/TileCol/TileRow. Atribución ICGC CC BY y OpenStreetMap visible; sin descarga offline. Fuera de Cataluña el servicio combina cartografía OSM/OpenMapTiles.
- Geometría: puntos encoded polyline del OTP existente; no se interpola geometría ausente. Decodificación comprobada con fixture conocida.
- Resultado real de municipios y búsquedas especiales: docs/evidence/geocoder-v3.json. Buscar Girona puede devolver calles llamadas Girona dentro del AMB; el filtro es por coordenadas, no por el texto de consulta.

## TMB estático — 2026-12-07
Descarga oficial aportada por el usuario tras iniciar sesión en https://developer.tmb.cat/data/gtfs. Condiciones: https://developer.tmb.cat/docs/terms-conditions. Feed 165404122026002, SHA256 y fechas en docs/evidence/tmb-feed.json. Archivo GTFS y grafo excluidos del ZIP de fuentes; no se redistribuyen credenciales. Feed ID tmb independiente de fgc. Sin TripUpdates/alertas TMB. Ver STATUS.md y docs/evidence/tmb-live-plans.json para pruebas reales.

## TRAM NAP aportado por el usuario
Archivos 20261203_010015_Trambaix_Barcelona.zip y 20261203_010040_Trambesos_Barcelona.zip: NAP 1128/1129, publicación 03/12/2026. Evidencia: docs/evidence/tram-feeds.json. Licencia https://nap.transportes.gob.es/licencia-datos permite reutilización y mantiene condiciones de la fuente original; condiciones TRAM https://opendata.tram.cat/assets/pdf/condicions_en.pdf. Atribución «Powered by TRAM Barcelona» y fecha se muestran mediante el campo source de respuestas con TRAM. Datos originales sin modificar, sin aprobación/patrocinio insinuados y sin alertas TRAM nuevas.

Alternativa oficial AMB localizada: https://nap.transportes.gob.es/ConjuntoDato/Detail/1295. Requiere sesión y descarga manual; no se reintentó el enlace directo AMB que devolvía 401. NAP declara 140 rutas, 4.972 paradas y actualización 02/12/2026, con avisos de validación (zone_id y extensiones); esos metadatos aún no sustituyen validar el ZIP recibido.

## AMB NAP 1295 recibido y validado
Archivo autorizado `20261202_030040_AMB_Mobilitat.zip`, publicado 02/12/2026, descargado por el usuario desde https://nap.transportes.gob.es/ConjuntoDato/Detail/1295. SHA256 y metadatos: docs/evidence/amb-feed.json. Contiene 140 rutas BUS, 11 operadores, 4.972 paradas y 32.401 viajes; ningún operador TMB duplicado. Se verificaron 6.344 viajes con servicio activo el 08/12/2026, aplicando calendario y excepciones conjuntamente.

Licencia NAP https://nap.transportes.gob.es/licencia-datos y condiciones AMB https://www.amb.cat/s/web/area-metropolitana/dades-obertes/condicions-d-us.html. Fuente/fecha incluidas en respuestas que utilizan AMB. Archivo original preservado; no se rellenan zone_id ni se eliminan campos propios. NAP advierte ausencias de zone_id y extensiones: la app no calcula tarifas; la validez para planificación se comprueba mediante importación OTP y consultas reales, no ignorando un fallo de construcción.


## Rodalies Renfe — 08/12/2026
Origen oficial: [Horarios Cercanías/Rodalies](https://data.renfe.com/dataset/horarios-cercanias/resource/6f1523c6-a9e3-48e3-9ace-bb107a762be6), enlace https://ssl.renfe.com/ftransit/Fichero_CER_FOMENTO/fomento_transit.zip. Licencia declarada por el catálogo: CC BY 4.0. Descarga real correcta, sin desactivar TLS, aunque el catálogo conserva un error de su propio archivador SSL. La página T-mobilitat consultada indicaba que el portlet no estaba disponible; no se insistió con ese agregado.

Se examinó el ZIP, no solo el catálogo: agencia Renfe Cercanias; calendario Rodalies 08/12/2026–06/01/2027. Subconjunto explícito R1/R2/R2N/R2S/R3/R4/R7/R8, IDs de núcleo 51. Excluye R11/R13/R14/R15/R16/R17, RG1/RL3/RL4/RT1/RT2 y redes Cercanías ajenas. Incluye buses sustitutorios definidos como BUS por la propia fuente, sin presentarlos como trenes. Los nombres/horarios/geometrías se conservan; solo se recortan espacios de relleno en encabezados y campos de forma consistente. El original privado permanece intacto. Transformación reproducible: `scripts/prepare-rodalies.py`.

Metadata y hashes: `docs/evidence/rodalies-feed.json`. Resultado derivado: 57 registros de ruta (33 ferroviarios, 24 BUS), 143 paradas, 34.263 viajes, 418.449 stop_times; 1.003 viajes con calendario activo el 08/12/2026. Estos conteos no equivalen a 57 líneas comerciales. OTP importó 34.125 entradas de horario; sus avisos se conservan localmente, resumen `rodalies-import.json`. No se afirma calidad perfecta en todas las líneas.

Feed ID `rodalies` separado de FGC/TMB/TRAM/AMB. Se contrastaron agencias existentes para evitar duplicar Renfe. La atribución Renfe/CC BY/fecha y modificación a subconjunto se muestran en respuestas que usan Rodalies. Sin TripUpdates ni incidencias Renfe incorporadas; namespace de alertas permanece sin asignar. El límite de 36 municipios no cambia aunque algunas líneas continúen fuera del AMB. Pruebas reales, sin forzar líneas: `rodalies-live-plans.json`.
