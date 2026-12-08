# Planificació i cobertura geogràfica

**Actualització final:** graf construït i OTP2.10 executat amb Java25 portable. Consulta real verificada a `docs/evidence/live-itinerary.json`. TripUpdates connectat via `server/realtime.ts` i `infra/otp/router-config.local.json`. Les mencions a infraestructura pendent següents descriuen la fase inicial; consulta `TECHNICAL_STATUS.md` per al resultat vigent.

Verificació: **6 de desembre de 2026**. L'adaptador implementa consultes reals a un servidor OpenTripPlanner configurat. En aquest equip no hi ha Java ni Docker i no s'ha obtingut cap itinerari d'un motor OTP en funcionament. Les respostes de les proves unitàries són fixtures identificats; no són viatges verificats.

## Motor i API vigents

La versió estable verificada és **OpenTripPlanner 2.10.0**, publicada el 09-09-2026. S'ha comprovat amb resposta HTTP 200 a `https://api.github.com/repos/opentripplanner/OpenTripPlanner/releases/latest`. Requereix Java 25; la imatge oficial inclou l'entorn necessari.

L'API utilitzada és **GTFS GraphQL**, endpoint `/otp/gtfs/v1`, consulta **`planConnection`**. És vigent i habilitada per defecte. No s'utilitzen l'API REST de planificació eliminada ni la consulta `plan` obsoleta. Transmodel és una altra API vigent d'OTP, però no cal utilitzar-la per importar i consultar GTFS.

La consulta de `server/planner/otp.ts` s'ha contrastat amb l'esquema de la versió fixada:

- [Versió 2.10.0](https://github.com/opentripplanner/OpenTripPlanner/releases/tag/v2.10.0).
- [Esquema GraphQL oficial a v2.10.0](https://github.com/opentripplanner/OpenTripPlanner/blob/v2.10.0/application/src/main/resources/org/opentripplanner/apis/gtfs/schema.graphqls).
- [Exemple oficial planConnection](https://github.com/opentripplanner/OpenTripPlanner/blob/v2.10.0/application/src/test/resources/org/opentripplanner/apis/gtfs/queries/planConnection-extended.graphql).
- [Documentació GTFS GraphQL](https://docs.opentripplanner.org/en/v2.10.0/apis/GTFS-GraphQL-API/).

Es demanen els horaris programats i les estimacions per separat, operador, línia, viatge, sentit, data de servei, parada d'embarcament/desembarcament, `stopCalls` del tram i geometria. Les instruccions a peu provenen dels passos retornats per OTP; no s'inventen adreces ni accessos que el motor no proporcioni. Les cancel·lacions explícites queden excloses. Els resultats es desdupliquen i ordenen per arribada.

Els identificadors només es relacionen amb incidències si coincideixen amb un prefix configurat del graf: `OTP_FGC_FEED_ID=fgc` → namespace `fgc`. `OTP_AMB_FEED_ID` és opcional i només s'ha de configurar quan s'hagi importat i contrastat el mateix GTFS dels avisos AMB. Cap coincidència es basa en noms comercials de línia. Els operadors no mapejats conserven els IDs d'OTP però no s'etiqueten com a cobertura d'incidències verificada.

Per a alternatives, `planVariables` pot excloure línies senceres FGC quan l'alerta està definida a escala de línia. El servidor només li passa selectors d'aquest namespace. Una alerta d'una parada, un sentit o un viatge concret **no** es converteix en una prohibició arbitrària de tota la línia: es recalcula i el servidor filtra després els itineraris segons la correspondència precisa disponible. No s'omple artificialment el resultat fins a tres opcions.

## Iniciar un OTP propi (pendent d'execució aquí)

Requisits: Docker amb contenidors Linux i memòria suficient; la configuració de construcció reserva fins a 8 GB de heap. La descàrrega OSM de Catalunya pesa aproximadament 263 MB a la data de verificació. El graf inicial només importa **FGC + desplaçaments a peu**; no promet multimodalitat completa de l'AMB.

Des de la carpeta arrel del projecte, en PowerShell:

```powershell
.\infra\otp\prepare.ps1
docker compose -f infra/otp/compose.yaml --profile build run --rm otp-build
docker compose -f infra/otp/compose.yaml up -d otp
```

El script descarrega dades oficials, registra data i SHA-256 i copia la configuració a `infra/otp/data`. La configuració fixa `feedId: fgc`. Revisa l'informe d'importació d'OTP, els calendaris i les dates de vigència GTFS: descarregar avui un arxiu no garanteix que contingui servei per a qualsevol data.

Configura al `.env` del backend:

```dotenv
OTP_URL=http://127.0.0.1:8080/otp/gtfs/v1
OTP_FGC_FEED_ID=fgc
```

Reinicia el backend i busca **Barcelona - Plaça Catalunya → Provença** amb una data que estigui coberta pel GTFS. Només una resposta del motor en execució i la revisió dels trams permeten donar per verificada una ruta real. Sense `OTP_URL`, la consulta torna `PLANNER_UNCONFIGURED`; si falla la xarxa, `PLANNER_UNAVAILABLE`. No hi ha itineraris ficticis de reserva.

La imatge `opentripplanner/opentripplanner:2.10.0` es va verificar HTTP 200 a Docker Hub. Els comandaments de construcció/arrencada no s'han executat aquí. [Instruccions oficials de contenidors](https://docs.opentripplanner.org/en/v2.10.0/Container-Image/) i [configuració de graf](https://docs.opentripplanner.org/en/v2.10.0/BuildConfiguration/).

## Entrades de dades i llicències

| Font | Endpoint verificat | Observació / ús |
| --- | --- | --- |
| FGC GTFS complet | `https://www.fgc.cat/google/google_transit.zip` | HEAD 200, `application/zip`, 1.213.253 bytes. Font documentada al catàleg FGC. Per al graf d'horaris programats. CC BY 4.0 segons metadades FGC. |
| FGC parades | `https://dadesobertes.fgc.cat/api/explore/v2.1/catalog/datasets/gtfs_stops/records?limit=100&offset=0&order_by=stop_id` | GET 200; es pagina en lots de 100. 305 registres totals observats, 155 dins l'AMB abans d'agrupar andanes duplicades. Sense clau. |
| ICGC límits | `https://geoserveis.icgc.cat/vector01/rest/services/divisions_administratives_wfs/MapServer/3/query` | GET GeoJSON 200 amb filtre `CODIMUNI`, `outSR=4326`, `outFields=CODIMUNI,NOMMUNI`. 36 polígons oficials seleccionats. |
| OpenStreetMap / Geofabrik | `https://download.geofabrik.de/europe/spain/cataluna-latest.osm.pbf` | Enllaç publicat a [Geofabrik Catalunya](https://download.geofabrik.de/europe/spain/cataluna.html), actualització diària indicada. © OpenStreetMap contributors, ODbL 1.0; atribució obligatòria. No s'ha descarregat el PBF ni construït el graf en aquesta sessió. |

FGC: [catàleg parades](https://dadesobertes.fgc.cat/explore/assets/gtfs_stops/view/), [catàleg GTFS complet](https://dadesobertes.fgc.cat/explore/assets/gtfs_zip/). ICGC: [documentació del servei](https://www.icgc.cat/en/Geoinformation-and-Maps/Online-services-Geoservices/WMS-and-WFS-Administrative-Boundaries/WMS-and-WFS-Administrative-divisions), [reutilització CC BY 4.0](https://www.icgc.cat/ca/LICGC/Informacio-publica/Transparencia/Reutilitzacio-de-la-informacio). OSM: [atribució i llicència](https://www.openstreetmap.org/copyright).

La configuració inicial d'OTP **no activa actualitzadors de temps real**. Els fitxers protobuf de FGC publicats al catàleg poden canviar d'URL; fixar una URL de fitxer concreta equivaldria a fixar una instantània. Cal un adaptador estable amb control de freshness per incorporar TripUpdates a OTP. La consulta d'avis oficials del backend és independent del graf i no converteix per si sola els horaris programats en prediccions reals.

## Límit dels 36 municipis

`server/geo/data/amb-boundaries.geojson` és geoinformació autèntica descarregada d'ICGC, a escala 1:50.000 i WGS84. `provenance.json` conté l'URL exacta amb filtre, data de descàrrega, data publicada 20-01-2026, municipis i atribució. La llista territorial es contrasta amb [els 36 municipis oficials de l'AMB](https://www.amb.cat/s/web/area-metropolitana/municipis-metropolitans.html).

Es comprova el punt dins dels polígons (incloent forats i multipolígons), no una caixa ni un radi de Barcelona. Sabadell i Terrassa queden fora de cobertura. S'aplica tant a resultats del cercador com als dos extrems de cada petició de planificació i a la ubicació actual. La precisió és la de la font 1:50.000; no és cartografia cadastral. La restricció es refereix a origen/destinació, no prohibeix que un itinerari del motor travessi un municipi exterior.

Per actualitzar el dataset territorial: `node server/geo/refresh.mjs`. La validació falla si no hi ha exactament 36 municipis. No s'actualitza silenciosament el territori des del navegador.

## Búsqueda actual

El cercador predictiu consulta **parades FGC reals dins l'AMB**, no totes les adreces ni totes les parades de tots els operadors. Descàrrega paginada, timeout de 12 s per petició, memòria cau d'una hora i deduplicació de consultes simultànies. Si la font falla en renovar el catàleg, es comunica error en lloc de servir dades indefinidament antigues. El text es normalitza per accents per facilitar la cerca i s'agrupen plataformes amb mateix nom i coordenades.

No s'utilitza l'autocompletat del servidor públic Nominatim ni un geocodificador no autoritzat. Per ampliar a adreces/lugares cal incorporar un servei amb condicions adequades. La ubicació del dispositiu no revela una adreça inventada; només és un punt que s'ha de validar geogràficament.

## Proves efectuades

- HTTP real FGC `searchPlaces('Catalunya')`: resultat `Barcelona - Plaça Catalunya`, coordenades 41.38563194, 2.168720219, municipi Barcelona.
- Catàleg complet observat el 06-12-2026 a les 20:12:24 UTC: 155 registres FGC dins de 11 municipis AMB (abans d'agrupar andanes); els municipis sense FGC no reben resultats ficticis.
- 9 proves unitàries (`node --import tsx --test tests/planner.test.ts`): geometria real dins/fora d'AMB, forats, normalització programat/estimat, dates i IDs, cancel·lacions, namespaces desconeguts, absència d'itineraris, exclusions precises, planificador no configurat, error de xarxa i filtre del catàleg.
- **Pendent:** graf OTP construït, consulta GraphQL viva amb itinerari real, vigència del GTFS utilitzat al graf, alternatives vives, mapes de fons i actualitzadors TripUpdates. No s'ha provat cap itinerari real amb la resposta d'un OTP en execució.

## Incorporación TMB (2026-12-07)
GTFS descargado por el usuario desde https://developer.tmb.cat/data/gtfs tras iniciar sesión. Fuente y condiciones: https://developer.tmb.cat/docs/terms-conditions. Se importa completo como `feedId=tmb`, separado de `fgc`. Incluye metro, bus y funicular; no se añaden otros operadores. Metadatos y SHA256 en docs/evidence/tmb-feed.json.

Para preparar entradas en otro equipo:
```powershell
.\infra\otp\prepare.ps1 -TmbGtfsPath C:\ruta\tmb.gtfs.zip
```
Después construir y servir OTP como en los comandos anteriores. En el equipo actual se conserva Java25/OTP portable bajo .qa/runtime; el grafo operativo está en infra/otp/data. La reconstrucción debe usar el nuevo build-config.json con ambos feeds, conservar router-config.local.json para TripUpdates FGC y reiniciar OTP. La copia de fuentes no distribuye el GTFS TMB ni el grafo: descargar el feed con una cuenta autorizada.

TMB es planificación estática: no hay TripUpdates ni alertas TMB integradas. Se conservan IDs con prefijo `tmb:` y namespace de incidencias sin asignar para evitar coincidencias falsas con FGC/AMB. El badge general de fuentes no certifica que un viaje TMB esté libre de incidencias. Consulta STATUS.md para evidencia de rutas de esta entrega.

## V7 — selección de puntos y cobertura pendiente
Se mantiene el grafo FGC+TMB de v5: descargas TRAM devolvieron 500 y AMB 401; los ZIP autorizados no estaban disponibles al cierre. No hay feeds nuevos. NAP 1128/1129 requiere sesión. No reconstruir con entradas incompletas ni asignar namespaces de alertas a feeds nuevos sin validar la integración.
`POST /api/coverage` valida puntos manuales contra los mismos polígonos que /api/plan. No se amplía geografía a Calella. Comparación OTP first:6 vs first:12: docs/evidence/ranking-v7-before.json; mismos resultados, límite conservado. Evidencia y pendientes vigentes en STATUS.md.

## TRAM incorporado — continuación 07/12/2026
Se recuperó el grafo ya construido durante la sesión anterior: FGC + TMB + `trambaix` + `trambesos`, 3.131 paradas. No se repitió la descarga ni la reconstrucción TRAM. ZIP autorizados del NAP 1128/1129 aportados por el usuario; metadatos completos y SHA256 en docs/evidence/tram-feeds.json.

Calendarios efectivos: Trambaix 03/12/2026–31/12/2026; Trambesòs 03/12/2026–02/01/2027. Renovar los ZIP antes de su caducidad; la fecha máxima no garantiza que cada línea circule todos los días. `server/planner/otp.ts` transmite atribución y fecha del feed cuando una ruta utiliza TRAM. No se asigna namespace de incidencias TRAM ni se afirma tiempo real.

Preparación en otra máquina:
```powershell
.\infra\otp\prepare.ps1 -TmbGtfsPath C:\ruta\tmb.zip -TrambaixGtfsPath C:\ruta\Trambaix.zip -TrambesosGtfsPath C:\ruta\Trambesos.zip
```
Construir/cargar OTP con los archivos originales, sin duplicar proveedores. Guardar grafo/config anterior. Al sustituir feeds actualizar los metadatos y la fecha TRAM_SOURCE.

Prueba reproducible: `node scripts/verify-tram.mjs` (TEST_DEPARTURE permite cambiar la hora). Respuestas: docs/evidence/tram-live-plans.json. Incluye T3, T4/T5/T6 y T3+L5, sin filtros que impongan TRAM. La consulta inicial Can Jaumandreu→Glòries devolvió únicamente caminata; se conservó como evidencia, no se modificaron horarios ni ranking para forzarla. El feed contiene recorridos parciales distintos de los nombres largos históricos de algunas rutas; la planificación usa stop_times, trips y calendarios.

## Continuación AMB — grafo conjunto
Feed ID `ambbus` independiente de `amb`: no se activa por accidente el matching con avisos AMB existente, cuya correspondencia de IDs no ha sido acreditada. No añadir `OTP_AMB_FEED_ID=ambbus` sin verificar esa integración. Horarios programados, sin TripUpdates AMB incorporados.

Preparación completa:
```powershell
.\infra\otp\prepare.ps1 -TmbGtfsPath C:\ruta\tmb.zip -TrambaixGtfsPath C:\ruta\Trambaix.zip -TrambesosGtfsPath C:\ruta\Trambesos.zip -AmbGtfsPath C:\ruta\AMB.zip
```
Una construcción OTP con cinco feeds: fgc, tmb, trambaix, trambesos, ambbus. El script valida presencia de todos antes de descargar otras entradas; no descarga fuentes que exigen sesión. Actualizar fechas de atribución con cada sustitución. Pruebas: `node scripts/verify-tram.mjs` y `node scripts/verify-amb.mjs`; revisar STATUS.md para resultados realmente ejecutados.

Copias locales de rollback: `.qa/v5-backup` (FGC/TMB) y `.qa/tram-stable` (FGC/TMB/TRAM). Restaurar graph.obj y build-config.json juntos, con OTP detenido; no modificar feeds individuales mientras el grafo se construye. La app instalada no incluye el grafo: recibe itinerarios del backend, por eso el APK v7 es compatible con los nuevos operadores y modos existentes.
