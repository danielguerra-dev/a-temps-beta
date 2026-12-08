param([switch]$NoBrowser)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$projectRoot = (Get-Location).Path
$nodeCommand = Get-Command node -ErrorAction SilentlyContinue
$nodeExe = if ($nodeCommand) { $nodeCommand.Source } else { Join-Path $env:USERPROFILE '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe' }
if (!(Test-Path $nodeExe)) { throw 'Instala Node.js 24.22.3 o superior para iniciar el servidor.' }
New-Item -ItemType Directory -Force '.qa/otp' | Out-Null
$javaExe = Get-ChildItem '.qa/runtime/java25' -Filter java.exe -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
if (!$javaExe -and $env:JAVA_HOME -and (Test-Path "$env:JAVA_HOME/bin/java.exe")) { $javaExe = "$env:JAVA_HOME/bin/java.exe" }
if (!$javaExe) { $javaExe = (Get-Command java -ErrorAction SilentlyContinue).Source }
if (!$javaExe -or !(Test-Path 'infra/otp/data/graph.obj')) { throw 'Falta el motor o el graf OTP. Consulta INSTALL_ANDROID.md.' }
function Listening($port) { [bool](Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue) }
if (!(Listening 3001)) { Start-Process $nodeExe -ArgumentList '--env-file=.env','--import','tsx','server/index.ts' -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput '.qa/api.log' -RedirectStandardError '.qa/api-error.log' }
if (!(Listening 8080)) { Start-Process $javaExe -ArgumentList '-Xmx6G','-jar','.qa/runtime/otp.jar','--load','--serve','infra/otp/data' -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput '.qa/otp/run.log' -RedirectStandardError '.qa/otp/error.log' }
if (!(Listening 5173)) { Start-Process $nodeExe -ArgumentList 'node_modules/vite/bin/vite.js','--host','127.0.0.1' -WorkingDirectory $projectRoot -WindowStyle Hidden -RedirectStandardOutput '.qa/web.log' -RedirectStandardError '.qa/web-error.log' }
Write-Output 'Servicios iniciados. OTP puede tardar un minuto en cargar. No cierres/apagues el ordenador durante la prueba movil.'
if (!$NoBrowser) { Start-Process 'http://127.0.0.1:5173/' }
