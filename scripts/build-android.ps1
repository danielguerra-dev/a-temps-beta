param([string]$ApiUrl='', [switch]$Public, [switch]$Portable)
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
if ($Portable) { $ApiUrl = ''; $Public = $false }
if (!$Portable -and $ApiUrl -notmatch '^https?://[a-zA-Z0-9.:-]+$') { throw 'Indica la URL del backend sin rutas ni parametros.' }
if ($Public) {
  if (!$ApiUrl.StartsWith('https://')) { throw 'El APK publico requiere HTTPS.' }
  $health = Invoke-RestMethod -Uri "$ApiUrl/api/health" -TimeoutSec 15
  if ($health.planner.state -ne 'fresh') { throw 'El planificador publico no esta disponible; no se genera APK publico.' }
}
$env:VITE_RELEASE_CHANNEL = if ($Public) { 'public' } else { 'beta-local' }
$env:VITE_API_BASE_URL = $ApiUrl
$env:MOBILE_LAN = if ($Portable -or $ApiUrl.StartsWith('http:')) { '1' } else { '0' }
$portableJava = Get-ChildItem '.qa/runtime/java21' -Directory -ErrorAction SilentlyContinue | Select-Object -First 1
if ($portableJava) { $env:JAVA_HOME = $portableJava.FullName }
if (!$env:JAVA_HOME -or !(Test-Path "$env:JAVA_HOME/bin/java.exe")) { throw 'Configura JAVA_HOME con un JDK 21 para compilar Android.' }
if (Test-Path '.qa/runtime/android-sdk') { $env:ANDROID_HOME = "$PWD/.qa/runtime/android-sdk" }
elseif (!$env:ANDROID_HOME) { $env:ANDROID_HOME = "$env:LOCALAPPDATA/Android/Sdk" }
if (!(Test-Path $env:ANDROID_HOME)) { throw 'Instala el SDK con Android Studio y configura ANDROID_HOME.' }
$env:GRADLE_USER_HOME = "$PWD/.qa/runtime/gradle"
node node_modules/typescript/bin/tsc -b
if ($LASTEXITCODE) { throw 'TypeScript failed' }
node node_modules/vite/bin/vite.js build --mode mobile
if ($LASTEXITCODE) { throw 'Vite failed' }
node node_modules/@capacitor/cli/bin/capacitor sync android
if ($LASTEXITCODE) { throw 'Capacitor failed' }
& ./android/gradlew.bat -p android assembleDebug --no-daemon
if ($LASTEXITCODE) { throw 'Android build failed' }
New-Item -ItemType Directory -Force delivery | Out-Null
$output = if ($Portable) { 'delivery/A-temps-0.8.0-portable.apk' } elseif ($Public) { 'delivery/A-temps-public-debug.apk' } else { 'delivery/A-temps-debug.apk' }
Copy-Item android/app/build/outputs/apk/debug/app-debug.apk $output -Force
Write-Output "APK: $output"
