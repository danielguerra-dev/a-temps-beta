# A temps: ordenador + móvil (Windows)
**El ordenador calcula rutas; el móvil es el cliente. Ambos deben estar encendidos y en la misma Wi-Fi. No se abren puertos del router.** Preparar los datos es la parte técnica y solo se realiza al instalar o renovar horarios.

## 1. Preparar el ordenador
Instala Node.js 24.22.3+ (nodejs.org), Java 25 (adoptium.net) y Python 3 (python.org). Recomendados 16 GB RAM y 10 GB libres; OTP usa heap de 6 GB al servir y 8 GB al construir. En GitHub → Code → Download ZIP, extrae el código. En el Explorador, entra en esa carpeta, escribe `powershell` en la barra de dirección y pulsa Enter.

```powershell
npm ci
New-Item -ItemType Directory -Force .qa/runtime, infra/otp/data | Out-Null
Copy-Item .env.example .env
```

## 2. Preparar datos y grafo
Descarga el JAR ejecutable **OTP 2.10.0** desde https://github.com/opentripplanner/OpenTripPlanner/releases/tag/v2.10.0 y guárdalo como `.qa/runtime/otp.jar`.

Obtén los ZIP GTFS estáticos oficiales (no GTFS RT): TMB en https://developer.tmb.cat/data/gtfs; Trambaix/Trambesòs en NAP 1128/1129 y AMB en NAP 1295, desde https://nap.transportes.gob.es/ (requieren sesión). Renfe: https://data.renfe.com/dataset/horarios-cercanias, «Ir al recurso». Guárdalos en Descargas y adapta sus nombres en estos comandos:

```powershell
python scripts/prepare-rodalies.py "$HOME/Downloads/renfe.zip"
powershell -ExecutionPolicy Bypass -File infra/otp/prepare.ps1 -TmbGtfsPath "$HOME/Downloads/tmb.gtfs.zip" -TrambaixGtfsPath "$HOME/Downloads/trambaix.zip" -TrambesosGtfsPath "$HOME/Downloads/trambesos.zip" -AmbGtfsPath "$HOME/Downloads/amb.zip"
java -Xmx8g -jar .qa/runtime/otp.jar --build --save infra/otp/data
Copy-Item infra/otp/router-config.local.json infra/otp/data/router-config.json
```

FGC y calles OSM se descargan si faltan. Debe generarse `infra/otp/data/graph.obj` sin errores. No está en Git por tamaño/licencias. [Detalles y enlaces](INSTALACION_LOCAL.md). Renovar feeds y reconstruir cuando caduquen; no sirven indefinidamente. No reconstruir si ya tienes un grafo compatible y vigente preparado.

## 3. Arrancar y comprobar
Abre `.env` con Bloc de notas. Cambia estas líneas y conserva el resto:

```dotenv
API_HOST=0.0.0.0
API_PORT=3001
OTP_URL=http://127.0.0.1:8080/otp/gtfs/v1
OTP_REALTIME=1
```

Doble clic en **Iniciar A temps.cmd**. Espera aproximadamente un minuto. En el PC abre http://127.0.0.1:3001/api/health: debe mostrar `planner.state` con valor `fresh`. La web está en http://127.0.0.1:5173. Deja los servicios abiertos y el PC encendido.

## 4. Conectar Android sin recompilar
Descarga **A-temps-0.8.0-portable.apk** de la Release, cópialo a Descargas del móvil y ábrelo. Autoriza «Instalar aplicaciones desconocidas» solo a la aplicación utilizada; después revócalo en Ajustes → Aplicaciones → Acceso especial (puede variar por fabricante). Es una beta debug, no Play Store.

En PowerShell del PC ejecuta `ipconfig`. Busca la **Dirección IPv4 del adaptador Wi-Fi activo**. En el móvil, A temps → **Servidor local**, escribe `http://TU_IP_LOCAL:3001`, sustituyendo `TU_IP_LOCAL` por esa dirección. No uses `localhost`, `127.0.0.1` ni `0.0.0.0` en el teléfono: no identifican el PC. Pulsa **Comprovar connexió** y **Desar servidor**; queda guardado solo en ese móvil. Si la IP cambia, edita este ajuste.

Prueba Castelldefels → Barcelona-Sants con una fecha cubierta por tus feeds. No se garantiza la misma alternativa para cualquier hora. En Windows permite Node/TCP 3001 solo en redes privadas, nunca abras el router ni publiques OTP/8080. No uses Wi-Fi de invitados, que puede aislar los dispositivos.

## Fallos frecuentes
- **Conexión rechazada:** Node no está arrancado o IP/puerto incorrectos.
- **No conecta desde móvil:** misma Wi-Fi, firewall privado, `API_HOST=0.0.0.0`; revisa IP y reinicia Node tras editar `.env`.
- **Servidor conectado, OTP no disponible:** espera al arranque; revisa `.qa/otp/error.log`, Java 25 y `graph.obj`.
- **Sin rutas:** fecha fuera de calendario/cobertura; renovar GTFS si caducó. Sin inventar itinerarios.
- **APK no actualiza:** posible firma distinta; desinstalar la beta anterior borra sus datos locales.

Verificado: firma/configuración APK y cliente Chrome contra Node/OTP real con servidor guardado. No se probó instalación física ni un segundo ordenador; [STATUS](../STATUS.md).
