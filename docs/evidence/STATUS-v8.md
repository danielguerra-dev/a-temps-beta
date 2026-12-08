# A temps — cierre v8 de cobertura y viabilidad
Fecha: 07/12/2026. **Aplicación conservada: v7 / Android 0.7.0 / versionCode 7.**

No se recibieron feeds nuevos autorizados. No se modificaron aplicación, configuración OTP ni grafo; no se generó un APK nuevo ni se renombró el existente como v8. Se entrega documentación/evidencia actualizada y fuente completa. Historial técnico: docs/evidence/STATUS-v7.md.

## Estado por operador
| Operador | Planificación GTFS | Incidencias / tiempo real |
|---|---|---|
| FGC | Integrada y consulta OTP real comprobada nuevamente | Avisos y TripUpdates integrados con controles de antigüedad. No se ha probado una nueva afectación real en esta ejecución |
| TMB metro/bus | Integrada; metro comprobado nuevamente. Bus probado en v5, evidencia conservada | Horarios programados; sin alertas ni estimaciones TMB integradas |
| TRAM Baix/Besòs | BLOQUEADO: faltan ZIP autorizados | No integrados |
| AMB bus no TMB | BLOQUEADO: falta ZIP GTFS estático autorizado | Servicio de avisos AMB existente independiente; NO prueba cobertura de rutas GTFS |

## Bloqueos y acción necesaria
- Inspección limitada de Descargas y ubicaciones de feeds del proyecto: solo FGC y TMB disponibles. No se repitieron descargas fallidas.
- TRAM: en v7, portal/ZIP directo devolvieron HTTP500 por error de certificado del servicio. NAP exige sesión: descargar ambos ZIP oficiales desde https://nap.transportes.gob.es/ConjuntoDato/Detail/1128 (Trambaix) y https://nap.transportes.gob.es/ConjuntoDato/Detail/1129 (Trambesòs), guardarlos en Descargas y comunicar sus nombres.
- AMB: en v7, https://www.ambmobilitat.cat/OpenData/google_transit.zip devolvió 401 en HTTP y HTTPS. Facilitar el ZIP GTFS estático obtenido con autorización de AMB; no sirve un protobuf de avisos o tiempos de paso. No enviar claves/contraseñas por chat.
- Licencias y referencias ya documentadas en docs/SOURCES.md y STATUS-v7.md. La vigencia de nuevos feeds debe verificarse sobre sus archivos cuando lleguen; no se infiere de un nombre de descarga.
- Sin ZIP no se implementan integraciones especulativas ni se reconstruye el grafo. Copia de rollback v5 preservada en .qa/v5-backup. Se conserva límite de 36 municipios; Calella fuera.

## Verificación de este cierre
| Nivel | Resultado |
|---|---|
| Implementado nuevo | Documentación de hosting y evidencia de consumo/regresión; ninguna funcionalidad nueva |
| Typecheck | Cliente y servidor correctos |
| Tests | 52/52: 13 demo + 39 backend/real. Una batería completa; incluye fixtures sintéticas claramente separadas |
| Build web | Vite producción correcto |
| OTP real | 08/12/2026 09:00 +01:00: Sant Andreu → Sagrada Família, 6 opciones, primera L1+L5; Sarrià → Sagrada Família, 6 opciones, primera S2+L5. Peticiones, coordenadas, tramos y geometría en docs/evidence/v8-live-regression.json |
| Mapa/selector | Código sin cambios. Flujo y geometría en Chrome verificados en v7; no se presenta esa prueba como nueva prueba visual v8 |
| APK | Se reutiliza delivery/A-temps-v7.apk: firma/compilación verificadas en v7; no se recompila por cambios documentales |
| Android físico | No verificado; ninguna nueva prueba física acreditada |
| Cloud | Estudio acotado: DUDOSO para estabilidad gratuita. Sin cuenta/VM facilitada; no desplegado, ningún coste activado |

No se reajustó el ranking: falta de feeds no se arregla alterando penalizaciones. No hay evidencia de rutas TRAM/AMB ni de que el PC pueda apagarse manteniendo el servicio.

## Entrega
- Fuente actual + documentación: delivery/A-temps-v8-fuentes.zip.
- APK compatible existente: delivery/A-temps-v7.apk. La aplicación sigue siendo v7.
- Decisión de alojamiento: docs/HOSTING_DECISION.md; mediciones: docs/evidence/hosting-v8.json.
- Uso: abrir `Iniciar A temps.cmd`, esperar al motor si estaba detenido, móvil en misma Wi-Fi. PC encendido e internet necesarios. API del APK: http://IP_DEL_PC:3001. Ver INSTALL_ANDROID.md.
- El ZIP excluye secretos, dependencias, SDK/JDK, compilados, APKs y feeds/grafo. Otro equipo requiere preparar las dependencias/OTP descritos en docs/PLANNER.md.

**Parada:** TRAM/AMB dependen de archivos autorizados no disponibles; no hay infraestructura remota aportada. Se mantiene la beta verificada y no se abren trabajos opcionales.
