# A temps v7 — cierre verificado
Fecha: 2026-12-07. Android 0.7.0 / versionCode 7. Beta LOCAL.

**Entrega parcial respecto a la cobertura solicitada:** selector preciso y comparación de rutas terminados. El grafo sigue siendo FGC + TMB; TRAM y buses AMB NO se han incorporado. No se declara cumplido P0 multimodal.

## Implementado
- Selector de origen/destino integrado en la búsqueda existente, reutilizando Leaflet/ICGC. Permite tocar, desplazar y ampliar el mapa; marcador central coherente, confirmar y cancelar/Atrás. Centrado aproximado desde el resultado seleccionado o el primer resultado del texto escrito.
- Place manual con ID estable y coordenadas a seis decimales; nombre «Punt seleccionat al mapa», sin inventar dirección. No hay geocodificación inversa ni nuevo GPS. La ubicación existente sigue disponible en búsqueda.
- POST /api/coverage valida con los mismos polígonos oficiales AMB que /api/plan. Rechaza puntos fuera; un error de red no confirma ni guarda. No se calcula una ruta al mover el mapa. Las coordenadas exactas se conservan al planificar/guardar/reabrir.
- Comparación: etiquetas calculadas «Arribada més aviat», «Menys caminada» y «Menys transbordaments» solo cuando hay diferencias. Muestra tiempo desde la hora consultada y espera inicial además de duración del recorrido.
- Se mantiene orden por llegada y first:6 de OTP. Comparación real con first:12 produjo las mismas cinco opciones en Sant Feliu → Francesc Macià: aumentar el límite no suplía los feeds ausentes. No se han inventado rankings ni eliminado opciones que salen más tarde.
- Corregidos dos fallos detectados en prueba: evento tardío Leaflet tras cerrar selector y sugerencias que tapaban el botón del mapa. Simulación sigue retirada de la interfaz normal; fixtures preservadas.

## P0: acceso a feeds, bloqueos y conservación
| Fuente | Situación real |
|---|---|
| FGC | Grafo v5 conservado; feed y calendarios documentados en docs/evidence/STATUS-v5.md |
| TMB metro/bus | Grafo v5 conservado, horarios programados. Sin nuevas alertas/estimaciones TMB |
| TRAM Baix/Besòs | Portal y descargas directas devuelven HTTP500 por error de certificado de su servicio. NAP 1128/1129 ofrece feeds y exige sesión. Usuario indicó que descargaría los ZIP; aún no estaban en Descargas al cierre |
| AMB estático | Enlace del catálogo oficial, tanto HTTPS como HTTP, devuelve 401. Sin ZIP autorizado disponible; NO confundir con avisos AMB ya existentes |
| Rodalies/Calella/exterior | Opcionales aplazados; se mantiene frontera de 36 municipios y beta LAN |

No se añadieron integraciones de fuentes inaccesibles, namespaces de incidencias nuevos ni calendarios inventados. No se reconstruyó el grafo sin nuevos feeds válidos. Copia de configuración y grafo v5: `.qa/v5-backup`; APK/fuentes v5 se conservan en delivery.

Referencias contrastadas:
- https://nap.transportes.gob.es/ConjuntoDato/Detail/1128 (metadatos TRAMBAIX: 03/12/2026–31/12/2026).
- https://nap.transportes.gob.es/ConjuntoDato/Detail/1129 (metadatos TRAMBESÒS: 03/12/2026–02/01/2027).
- https://opendata.tram.cat/assets/pdf/condicions_en.pdf: condiciones, atribución «Powered by TRAM Barcelona» para una futura integración; no se presenta TRAM como incorporado ahora.
- https://www.amb.cat/web/area-metropolitana/dades-obertes/cataleg/detall/-/dataset/informacio-de-companyies--linies-i-recorreguts/1033377/11692 y sus condiciones de reutilización. URL publicada: https://www.ambmobilitat.cat/OpenData/google_transit.zip.
Las fechas NAP son metadatos consultados, NO validación de ZIP descargados.

## Pruebas: qué se ha verificado
| Nivel | Resultado |
|---|---|
| TypeScript | Cliente y servidor correctos |
| Tests | 52/52: 13 demo + 39 backend/real. Nuevos tests: coordenadas/ID, fuera de AMB/Calella/mar, persistencia, comparación con salida posterior y límite temporal/cancelación de peticiones |
| Compilación | Vite producción, Capacitor Android sync y Gradle assembleDebug correctos. Build final incluye corrección del desplegable |
| APK | delivery/A-temps-v7.apk, 0.7.0/7; firma debug verificada e INTERNET |
| OTP REAL | Sant Andreu → Sagrada Família: 6 opciones, primera L1+L5. Sarrià → Sagrada Família: 6 opciones, primera S1+L5. Fecha 07/12/2026 09:00 +01:00; peticiones/coordenadas/respuestas en docs/evidence/v7-live-regression.json |
| Selector + OTP REAL | Chrome móvil: selección de puntos → comprobación AMB → ruta TMB con geometría → mapa → guardar → recargar; coordenadas de petición y almacenamiento coinciden |
| Errores UI | Punto fuera de AMB rechazado con respuesta real; fallo API y tiles provocado en navegador; cancelación y Atrás funcionan. Mapa centrado desde «Sant Feliu» escrito sin seleccionar sugerencia. Ningún GPS solicitado |
| Vista móvil | Sin errores JS en pasada final; sin desbordamiento en 320/390/844 px. Capturas de navegador, NO de Android |
| Mocks | Timeout de red, normalización, ausencia de rutas y comparaciones se prueban con fixtures sintéticas identificadas. No acreditan una incidencia real |
| Android físico/emulador | NO probado: adb no detectó dispositivos. Teclado nativo, gestos y acceso LAN desde el teléfono pendientes |

Se hizo una batería completa al estabilizar lógica; tras detectar la superposición de sugerencias se repitió la prueba focalizada y se regeneró APK. No se afirma una sola compilación: hubo una reconstrucción necesaria para incluir esa corrección.

## Uso y límites
1. En ESTE ordenador abre `Iniciar A temps.cmd` y espera a OTP si estaba parado.
2. Mantén PC encendido e internet disponible; móvil y PC en la misma Wi-Fi.
3. Instala `delivery/A-temps-v7.apk`. API incrustada: http://IP_DEL_PC:3001.
4. Planifica: escribe un lugar, elige «Triar origen/destinació al mapa», ajusta y confirma ambos puntos. Después «Cercar itineraris».
5. Sin servidor/conexión, las peticiones terminan con error (límite cliente 20 s); no se inventan rutas. Si cambia la IP, hay que recompilar como indica INSTALL_ANDROID.md.

El ZIP de fuentes excluye secretos, node_modules, SDK/JDK, APK, grafo y feeds. Configuración de grafo y script reproducible permanecen FGC+TMB. Capturas: delivery/screenshots/v7-*.png.

## Pendiente, por orden
1. Recibir ZIP oficiales vigentes TRAM/AMB, validar licencias/SHA/calendarios y reconstruir una vez; comprobar Sant Feliu con TRAM y ruta bus AMB. Es el bloqueo principal, no una función terminada.
2. Prueba Android real e incidencias reales; incorporar un feed estático no las valida.
3. Rodalies, extensión explícita Calella y túnel externo solo en otra iteración. No se ha expuesto ningún servicio público.
Auditoría npm previa: 4 avisos moderados y 1 alto, sin nuevas dependencias en este cierre; pendientes antes de publicación comercial.
