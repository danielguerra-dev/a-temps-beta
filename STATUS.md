# Limpieza de privacidad completada
GitHub confirma que el repositorio está actualmente PRIVADO; no se ha vuelto a publicar. Las consultas anónimas al repositorio/Release/historial no permiten acceder. La Release anterior (APK y ZIP) se ha retirado. Se han sustituido direcciones específicas del equipo por `IP_DEL_PC` y eliminado rutas con el nombre de usuario de Windows de los archivos publicados. Se publica un historial nuevo saneado, sin conservar ramas/tags que apunten al historial anterior. El código funcional de rutas no cambia.

El APK anterior **no se distribuye**: contiene una configuración específica del equipo. Cada usuario debe preparar su propio backend y compilar con su dirección, según `docs/INSTALACION_LOCAL.md`. No se ha generado ni probado un APK nuevo en esta limpieza.

Se conservan abajo las verificaciones técnicas históricas. Las afirmaciones antiguas sobre una Release publicada quedan anuladas por esta nota. Los patrones de secretos originales no detectaban datos de red/rutas personales: la revisión se ha ampliado. No se puede garantizar borrar copias ya descargadas o cachés externas.

---
# A temps — cierre local v11

08/12/2026. **VM/Oracle/servidor público descartados definitivamente.** Distribución elegida: GitHub + APK, backend/OTP locales. GitHub NO calcula rutas. Android se conserva en v7 (0.7.0 / code 7).



## Integrado y conservado

- Rodalies Renfe real junto a FGC/TMB/TRAM/AMB. Sin rediseño, sin ampliar los 36 municipios y sin cambiar contratos del cliente.

- ZIP oficial Renfe descargado el 08/12; licencia de catálogo CC BY 4.0. Subconjunto R1/R2/R2N/R2S/R3/R4/R7/R8, sin regionales ni otras redes Cercanías. Incluye buses sustitutorios según GTFS, sin convertirlos en trenes. 57 registros de ruta, 143 paradas, 34.263 viajes; calendario 08/12/2026–06/01/2027. Metadata/hashes: `docs/evidence/rodalies-feed.json`.

- Una reconstrucción OTP 2.10.0/Java 25: 4 min 1,907 s, exit 0. Grafo 441.138.754 bytes, 8.246 paradas, 1.109 patrones. Fuente original y rollback v10 en `.qa/renfe-official.zip` / `.qa/v10-stable`; no se publican. Se conserva el APK original y ZIP v10.

- Advertencias de importación: geometrías alejadas, paradas aisladas/no enlazadas, viajes degenerados. OTP generó 34.125 entradas de horario Renfe frente a 34.263 viajes de entrada; no se garantiza cobertura perfecta. Resumen `rodalies-import.json`; informe completo privado `.qa/rodalies-build/report`.

- Fuente/fecha/CC BY visibles para Rodalies. Sin avisos Renfe ni tiempos reales: no se asigna namespace de alertas. FGC mantiene su integración previa; alertas AMB con matching limitado.



## Probado con OTP REAL

Fecha de salida usada: **09/12/2026 10:00 +01:00**, sin forzar líneas ni modos. Evidencia: `docs/evidence/rodalies-live-plans.json`.

| Consulta | Resultado observado |

|---|---|

| Sant Feliu → Barcelona-Sants | R4, 16 min de recorrido, sin transbordo |

| Castelldefels → Barcelona-Sants | R2S, 21–23 min, sin transbordo |

| Badalona → Barcelona-Sants | R1, 24 min, sin transbordo |

| Castelldefels → Sagrada Família | R2S + L5, aprox. 40–44 min, un transbordo |



Se verificaron cronología, número de transbordos, IDs, geometría y ausencia de falsas estimaciones/alertas. Estos tiempos no incluyen necesariamente espera inicial y no son garantías para otras fechas. Primera consulta mientras arrancaba OTP devolvió 503 correctamente: `rodalies-startup-not-ready.json`; el script ahora espera disponibilidad antes de consultar.



Regresiones reales existentes TRAM + FGC/TMB y AMB pasan con el nuevo grafo. UI Chrome móvil 390 px: ruta REAL guardada R2S + L5, mapa/capas, geometría y atribución visibles, sin errores JS ni overflow. Evidencia visual privada `.qa/rodalies-route-mobile.png`; no es Android físico ni prueba de ubicación real.



## Compilado / mocks / Android

**55/55 tests pasan** (13 demo + 42 backend). Typecheck cliente/servidor, build Vite, sintaxis de scripts y enlaces locales de guías correctos. Comprobación final registrada en `docs/evidence/final-local-v11.json`. Los tests unitarios usan fixtures explícitas y no acreditan incidencias reales. Typecheck cliente/servidor y build Vite se ejecutan sin reconstruir el APK, puesto que no cambió el frontend. El APK v7 conserva SHA256 `2a9f39088389614eca663eb7174b29ca1075768e395dab8bd9d3b6c4a66936cc` y apunta a `http://IP_DEL_PC:3001`.



**Android físico no probado en esta ejecución.** No se ha comprobado una instalación limpia en un segundo ordenador. Sí se adaptaron arranque y build Android para aceptar Java/SDK instalados normalmente, y se validó sintaxis. Guía reproducible: `docs/INSTALACION_LOCAL.md`.



## GitHub y entrega

README, guía local, fuentes/licencias, exclusiones y notas de Release preparados. Revisión previa de 239 archivos (3.191.596 bytes): sin credenciales detectadas ni archivos excluidos; sin historial anterior que sanear. Tres avisos de espacios preexistentes no funcionales se conservan para evitar cambios cosméticos. **Publicado y verificado públicamente**: [repositorio](https://github.com/danielguerra-dev/a-temps) y [Release v11-local](https://github.com/danielguerra-dev/a-temps/releases/tag/v11-local). Cuenta danielguerra-dev, autorización explícita del usuario. La API consultada sin autenticación confirma repositorio público, Release no borrador y APK de 5.157.932 bytes con SHA256 idéntico al original. Primer intento de crear Release tras cambiar visibilidad devolvió 404; se comprobó su ausencia y el segundo terminó correctamente. Evidencia: `docs/evidence/github-publication.json`.



La entrega fuente se genera desde el commit revisado con `git archive`. No incluye feeds, grafo, APK, SDK, cachés ni `.env`. APK se distribuye aparte como artefacto de Release; usuario de otro PC deberá configurar su backend/IP y recompilar. Registro de commit/tag, integridad ZIP y hashes en `delivery/v11-delivery.json`.



## P2 y parada

No se implementan avisos con app cerrada: sin backend disponible no se pueden conocer nuevas incidencias; avisos locales programados no equivalen a push real. Background/foreground requiere permisos y pruebas Android adicionales. Se conserva versión estable y no se abre otra línea de desarrollo.



Historial anterior: `docs/STATUS_V10_ARCHIVE.md`; sus instrucciones de hosting quedan anuladas por esta decisión.

