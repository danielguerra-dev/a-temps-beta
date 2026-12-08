# Ejecutar A temps en otro ordenador (Windows)

GitHub contiene el código y distribuye el APK. El ordenador que ejecuta Node y OpenTripPlanner debe permanecer encendido para calcular rutas. No hace falta VM, cuenta cloud ni pago.



## 1. Preparar herramientas

Instala [Node.js](https://nodejs.org/en/download) 24.22.3 o superior y [Java 25](https://adoptium.net/temurin/releases/?version=25). Instala [Python 3](https://www.python.org/downloads/windows/) para preparar el subconjunto de Rodalies (solo biblioteca estándar). Abre una terminal nueva tras instalar; comprueba `node --version`, `npm --version`, `java --version`, `python --version`.



Recomendación basada en pruebas locales: ordenador de 64 bits, 16 GB de RAM o más y al menos 10 GB libres (más espacio para Android Studio si compilas APK). Construcción OTP con heap 8 GB; servicio con heap 6 GB. El rendimiento de cada equipo debe comprobarse; no se ha probado una instalación limpia en un segundo ordenador.



Descarga el código desde GitHub → Code → Download ZIP y extráelo. Abre esa carpeta en el Explorador, escribe `powershell` en la barra de dirección y pulsa Enter. Todos los comandos siguientes se ejecutan allí. Si aún no hay repositorio público, usa el ZIP de fuentes entregado.



```powershell

npm ci

New-Item -ItemType Directory -Force .qa/runtime, infra/otp/data | Out-Null

Copy-Item .env.example .env

```



## 2. Obtener motor y datos oficiales

Descarga el **JAR ejecutable sombreado/shaded de OTP 2.10.0** desde su [Release oficial](https://github.com/opentripplanner/OpenTripPlanner/releases/tag/v2.10.0), no el ZIP del código. Guárdalo con nombre `otp.jar` dentro de `.qa/runtime`. Requiere Java 25. No uses otra versión con un grafo existente.



Descarga y guarda en tu carpeta Descargas:



| Archivo elegido por ti | Origen oficial |

|---|---|

| `tmb.gtfs.zip` | [TMB](https://developer.tmb.cat/data/gtfs), sesión/condiciones del proveedor |

| `trambaix.zip` | [NAP 1128](https://nap.transportes.gob.es/ConjuntoDato/Detail/1128), sesión |

| `trambesos.zip` | [NAP 1129](https://nap.transportes.gob.es/ConjuntoDato/Detail/1129), sesión |

| `amb.zip` | [NAP 1295](https://nap.transportes.gob.es/ConjuntoDato/Detail/1295), GTFS estático, no GTFS RT |

| `renfe.zip` | [Renfe Cercanías/Rodalies](https://data.renfe.com/dataset/horarios-cercanias/resource/6f1523c6-a9e3-48e3-9ace-bb107a762be6), botón «Ir al recurso» |



No se incluyen estos feeds ni el grafo en Git. Respeta las condiciones y conserva las atribuciones de [SOURCES.md](SOURCES.md). Si un portal bloquea la descarga, no lo sustituyas por datos ficticios.



```powershell

python scripts/prepare-rodalies.py "$HOME/Downloads/renfe.zip"

powershell -ExecutionPolicy Bypass -File infra/otp/prepare.ps1 -TmbGtfsPath "$HOME/Downloads/tmb.gtfs.zip" -TrambaixGtfsPath "$HOME/Downloads/trambaix.zip" -TrambesosGtfsPath "$HOME/Downloads/trambesos.zip" -AmbGtfsPath "$HOME/Downloads/amb.zip"

```



Usa los nombres reales de tus ZIP si son distintos. El primer comando conserva solo R1/R2/R2N/R2S/R3/R4/R7/R8 y sus buses sustitutorios; limpia espacios de formato de manera consistente. No incorpora regionales ni otras redes Cercanías. El segundo descarga FGC y calles OSM de Cataluña solo si faltan; reutiliza las entradas existentes. Comprueba los calendarios de cada nueva descarga antes de probar una fecha; las fuentes de diciembre de 2026 no son perpetuas. La metadata Rodalies se guarda junto al ZIP derivado.



Construye una sola vez cuando tengas todos los datos:



```powershell

java -Xmx8g -jar .qa/runtime/otp.jar --build --save infra/otp/data

Copy-Item infra/otp/router-config.local.json infra/otp/data/router-config.json

```



El comando debe terminar sin errores y generar `infra/otp/data/graph.obj`. Puede tardar varios minutos. Conserva una copia privada del grafo anterior antes de renovar feeds; reinicia OTP tras sustituir el grafo. Revisa informe de importación/logs, no solo la existencia del archivo. Al renovar TRAM/AMB/Renfe, actualiza sus fechas de atribución en `server/planner/otp.ts`.



## 3. Configurar y abrir

Abre `.env` con Bloc de notas. Para la web en tu PC, establece:



```dotenv

API_HOST=127.0.0.1

API_PORT=3001

OTP_URL=http://127.0.0.1:8080/otp/gtfs/v1

OTP_FGC_FEED_ID=fgc

OTP_AMB_FEED_ID=amb

OTP_REALTIME=1

```



Conserva las demás líneas de `.env.example`. `OTP_AMB_FEED_ID=amb` no activa correspondencia de avisos para `ambbus`; no se ha verificado ese matching. Abre **Iniciar A temps.cmd**, espera a que cargue OTP y entra en http://127.0.0.1:5173. Si no abre, revisa `.qa/api-error.log` y `.qa/otp/error.log`. Verificación rápida: http://127.0.0.1:3001/api/health debe indicar `planner.state=fresh`.



Alternativa manual, tres terminales dentro del proyecto:



```powershell

java -Xmx6g -jar .qa/runtime/otp.jar --load --serve infra/otp/data

```

```powershell

npm run api

```

```powershell

npm run dev

```



Si aparece «conexión rechazada», falta arrancar el servicio o la dirección/puerto es incorrecto. Abrir únicamente el frontend no arranca OTP.



## 4. Android y red local

El APK anterior se ha retirado de la distribución pública. Compila el tuyo indicando la dirección del ordenador donde ejecutarás Node y OTP. Para otro PC, averigua su IPv4 con `ipconfig`; cambia `API_HOST=0.0.0.0` en `.env` y reinicia Node. Usa la misma Wi-Fi en móvil y PC. Permite TCP 3001/Node en el firewall únicamente para red privada; no abras puertos del router. Una red de invitados puede aislar dispositivos.



Para compilar un APK con tu IP necesitas [Android Studio](https://developer.android.com/studio), SDK Android API 36 y JDK 21. Acepta personalmente las licencias del SDK. El JDK 25 de OTP y JDK 21 de Gradle tienen funciones distintas; no intercambiarlos. En una terminal dedicada, adapta la ruta real de JDK 21 y la IP:



```powershell

$env:JAVA_HOME='C:/RUTA/AL/JDK21'

$env:ANDROID_HOME="$env:LOCALAPPDATA/Android/Sdk"

powershell -ExecutionPolicy Bypass -File scripts/build-android.ps1 -ApiUrl http://IP_DE_TU_PC:3001

```



Produce `delivery/A-temps-debug.apk`. En el ordenador original el script reutiliza las herramientas portátiles ya instaladas. No se distribuye la clave debug original: al compilar en otro equipo Android podría requerir desinstalar la beta anterior por firma distinta (se perderían rutas guardadas). La APK no incluye el backend ni mapas offline.



Instalación y permiso temporal de APK externo: [GITHUB.md](GITHUB.md). Probar con el PC apagado debe mostrar indisponibilidad: no se promete acceso autónomo ni desde cualquier red.



## 5. Comprobaciones

```powershell

npm test

npm run build

node scripts/verify-rodalies.mjs

```

El último consulta OTP real y usa una fecha fija documentada. Para otra fecha cubierta, configura `$env:TEST_DEPARTURE='AAAA-MM-DDTHH:MM:SS+01:00'` (usar el huso correcto según la estación del año). Los tests unitarios usan fixtures; no prueban incidencias reales. Estado exacto de lo probado: [../STATUS.md](../STATUS.md).

