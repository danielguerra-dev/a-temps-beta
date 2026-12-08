> DECISIÓN FINAL 08/12/2026: alojamiento descartado definitivamente. Este documento es histórico. Usar README y docs/INSTALACION_LOCAL.md; no activar ninguna VM.

> Cierre v10: configuración y runtimes ARM preparados; no desplegado. Ver [HOSTING_RESULT.md](../HOSTING_RESULT.md) y [STATUS.md](../STATUS.md). El estudio histórico siguiente se conserva.

# DecisiÃ³n de alojamiento â€” A temps, cierre v8
Fecha: 07/12/2026. **Dictamen: CONDICIONAL; NO desplegar en esta sesiÃ³n sin instancia gratuita disponible.**

La capacidad parece plausible para uso pequeÃ±o, pero no se ha proporcionado una instancia gratuita disponible. Conseguirla exige alta/verificaciÃ³n, comprobar capacidad regional y validar Linux ARM. No se crearon cuentas, recursos ni servicios de pago.

## Evidencia local, sin benchmark
MediciÃ³n del entorno existente: docs/evidence/hosting-v8.json. Windows x64, Ryzen AI 9 365, Java 25, Node 24.22.3.

| Elemento | Observado |
|---|---|
| OTP residente / memoria privada | 1.949 GiB / 3.155 GiB; lÃ­mite de heap configurado 6 GiB |
| Backend Node residente / privada | 133.7 / 133.6 MiB |
| CPU media por un nÃºcleo desde arranque | OTP ~0.51%; API ~0.04%. Incluye horas de reposo; NO mide picos, capacidad concurrente ni rendimiento ARM |
| Grafo | 345.83 MB (329.81 MiB) |
| Entradas + grafo, archivos principales | 630.37 MB; JAR OTP adicional 191.38 MB |
| Arranque OTP | 11.512 s entre STARTING UP y ready for routing en el log existente |
| ReconstrucciÃ³n anterior | 4 min 9 s con heap mÃ¡ximo 8 GiB; no repetida ahora |

EstimaciÃ³n de espacio para una futura VM: reservar al menos 10 GB para aplicaciÃ³n, entradas, dos grafos, runtime y logs ademÃ¡s del sistema operativo. Es margen de ingenierÃ­a, no mediciÃ³n de una instalaciÃ³n cloud. SDK Android y herramientas de compilaciÃ³n mÃ³vil no deben trasladarse al servidor. AÃ±adir feeds aumentarÃ¡ requisitos; no se conoce aÃºn ese incremento.

## Oracle Always Free: lÃ­mites contrastados
La documentaciÃ³n vigente indica **1.500 OCPU-h y 9.000 GB-h/mes: equivalente a 2 OCPU y 12 GB ARM A1**, no asumir las antiguas cifras de 4/24. Incluye 200 GB de volÃºmenes combinados en la regiÃ³n principal. La capacidad puede agotarse y las instancias inactivas pueden recuperarse segÃºn mÃ©tricas durante siete dÃ­as. Una micro AMD de 1 GB no basta para el consumo observado. [DocumentaciÃ³n oficial](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm).

El alta requiere cuenta e identificaciÃ³n mediante tarjeta admitida; puede existir una retenciÃ³n temporal. Free Tier carece de SLA. No se trata el crÃ©dito promocional de 30 dÃ­as como alojamiento gratuito permanente. [FAQ oficial](https://www.oracle.com/cloud/free/faq/).

**Inferencia tÃ©cnica:** una A1 de 12 GB podrÃ­a alojar el grafo actual y Node para una demo pequeÃ±a; no garantiza disponibilidad ni estabilidad. El nivel de uso universitario bajo tambiÃ©n exige considerar la polÃ­tica de inactividad. No se intentÃ³ reservar capacidad ni activar un plan de pago.

## Arquitectura: comprobaciones pendientes
Los binarios portÃ¡tiles actuales son Windows x64 y NO sirven directamente en Linux ARM. Antes de desplegar habrÃ­a que comprobar Java 25 y Node >=24.22.3 para Linux aarch64, y arrancar el mismo JAR OTP 2.10. No se ha validado una imagen Docker ARM, sus dependencias nativas ni la carga del grafo en esa arquitectura. No se presupone que el compose actual sea compatible: validar primero, o ejecutar el JAR con un runtime adecuado.

Una web estÃ¡tica en Cloudflare Pages solo resolverÃ­a el frontend. OTP/backend deben estar en un servidor remoto para apagar el PC. Un Quick Tunnel tampoco cumple ese objetivo. No se desplegÃ³ ninguna de esas opciones.

## Pasos concretos para otra sesiÃ³n (solo con instancia ya disponible)
1. Aportar una VM A1 gratuita confirmada y acceso autorizado; verificar cuotas, almacenamiento y que todos los recursos sean elegibles gratis. Si no hay capacidad, detenerse sin contratar.
2. Validar runtimes ARM y arrancar OTP en loopback con el grafo; comprobar memoria, arranque y rutas conocidas. Conservar copia de seguridad; renovar feeds autorizados.
3. Ejecutar Node como servicio; proxy HTTPS con autenticaciÃ³n para la demo y lÃ­mites de peticiones. Exponer solo web/API pÃºblica necesaria: bloquear OTP, `/internal/*`, archivos locales y endpoints de desarrollo.
4. Configurar origen/CORS y `VITE_API_BASE_URL` HTTPS. Recompilar APK desde fuente Ãºnicamente cuando exista URL estable y comprobada. No subir secretos al cliente.
5. Probar desde datos mÃ³viles y con este PC apagado, documentar mantenimiento/actualizaciones y rollback. Solo entonces declarar acceso pÃºblico independiente del PC.

Hasta disponer de esos recursos: usar `Iniciar A temps.cmd`, misma Wi-Fi y el APK v7. Esto mantiene una beta local funcional sin abrir infraestructura pÃºblica.

## ContinuaciÃ³n con TRAM
Se reutiliza el estudio, sin abrir cuentas ni repetir bÃºsquedas. El grafo TRAM mide 350.631.184 bytes frente a 345.830.362 del medido inicialmente. El runtime continÃºa en el PC; no se ha validado ARM ni acceso externo. Push con app cerrada queda pendiente de backend pÃºblico, credenciales y prueba fÃ­sica; no se simula.

## Cierre v9 con AMB
Grafo final 432.285.294 bytes, 8.103 paradas. MediciÃ³n puntual tras consultas: OTP 3.748,6 MiB residentes / 3.990,2 MiB privados, heap mÃ¡ximo 6 GiB; CPU acumulada 72,69 s, no porcentaje instantÃ¡neo. Evidencia: docs/evidence/hosting-v9.json. Esto no es un benchmark ni garantiza el comportamiento ARM. La decisiÃ³n sigue CONDICIONAL y no se desplegÃ³ infraestructura. El consumo anterior correspondÃ­a a un grafo mÃ¡s pequeÃ±o.
