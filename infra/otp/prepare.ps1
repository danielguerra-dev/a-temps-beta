param([string]$TmbGtfsPath, [string]$TrambaixGtfsPath, [string]$TrambesosGtfsPath, [string]$AmbGtfsPath)
$ErrorActionPreference = 'Stop'
$otpData = Join-Path $PSScriptRoot 'data'
New-Item -ItemType Directory -Force -Path $otpData | Out-Null
# TMB requires a licensed portal download; never embed account credentials.
$tmbTarget = Join-Path $otpData 'tmb.gtfs.zip'
if ($TmbGtfsPath) { Copy-Item -LiteralPath $TmbGtfsPath -Destination $tmbTarget -Force }
if (!(Test-Path -LiteralPath $tmbTarget)) { throw 'Descarga el GTFS oficial desde https://developer.tmb.cat/data/gtfs y ejecuta prepare.ps1 -TmbGtfsPath RUTA_DEL_ZIP.' }
foreach ($feed in @(@{Id='trambaix'; Path=$TrambaixGtfsPath; Nap='1128'}, @{Id='trambesos'; Path=$TrambesosGtfsPath; Nap='1129'}, @{Id='ambbus'; Path=$AmbGtfsPath; Nap='1295'})) {
  $target = Join-Path $otpData ($feed.Id + '.gtfs.zip')
  if ($feed.Path) { Copy-Item -LiteralPath $feed.Path -Destination $target -Force }
  if (!(Test-Path -LiteralPath $target)) { throw ('Falta GTFS autorizado ' + $feed.Id + ': https://nap.transportes.gob.es/ConjuntoDato/Detail/' + $feed.Nap) }
}
if (!(Test-Path (Join-Path $otpData 'rodalies.gtfs.zip'))) { throw 'Prepara Rodalies primero: python scripts/prepare-rodalies.py RUTA_RENFE_ZIP' }
# Official URLs verified 2026-12-06. OSM is approximately 263 MB; GTFS approximately 1.2 MB.
if (!(Test-Path (Join-Path $otpData 'fgc.gtfs.zip'))) { Invoke-WebRequest -Uri 'https://www.fgc.cat/google/google_transit.zip' -OutFile (Join-Path $otpData 'fgc.gtfs.zip') }
if (!(Test-Path (Join-Path $otpData 'cataluna.osm.pbf'))) {
  node (Join-Path $PSScriptRoot '../../scripts/download-osm.mjs')
  if ($LASTEXITCODE) { throw 'OSM download failed; do not build a graph without streets.' }
}
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'build-config.json') -Destination $otpData
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'router-config.local.json') -Destination (Join-Path $otpData 'router-config.json')
@{
  checkedAt = (Get-Date).ToUniversalTime().ToString('o')
  gtfs = 'https://www.fgc.cat/google/google_transit.zip'
  gtfsSha256 = (Get-FileHash -LiteralPath (Join-Path $otpData 'fgc.gtfs.zip') -Algorithm SHA256).Hash
  tmb = 'https://developer.tmb.cat/data/gtfs'
  tmbSha256 = (Get-FileHash -LiteralPath $tmbTarget -Algorithm SHA256).Hash
  trambaix = 'https://nap.transportes.gob.es/ConjuntoDato/Detail/1128'
  trambaixSha256 = (Get-FileHash -LiteralPath (Join-Path $otpData 'trambaix.gtfs.zip') -Algorithm SHA256).Hash
  trambesos = 'https://nap.transportes.gob.es/ConjuntoDato/Detail/1129'
  trambesosSha256 = (Get-FileHash -LiteralPath (Join-Path $otpData 'trambesos.gtfs.zip') -Algorithm SHA256).Hash
  ambbus = 'https://nap.transportes.gob.es/ConjuntoDato/Detail/1295'
  ambbusSha256 = (Get-FileHash -LiteralPath (Join-Path $otpData 'ambbus.gtfs.zip') -Algorithm SHA256).Hash
  rodalies = 'https://data.renfe.com/dataset/horarios-cercanias'
  rodaliesSha256 = (Get-FileHash -LiteralPath (Join-Path $otpData 'rodalies.gtfs.zip') -Algorithm SHA256).Hash
  osm = 'https://download.geofabrik.de/europe/spain/cataluna-latest.osm.pbf'
  osmSha256 = (Get-FileHash -LiteralPath (Join-Path $otpData 'cataluna.osm.pbf') -Algorithm SHA256).Hash
} | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $otpData 'sources.json') -Encoding utf8
Write-Output 'Inputs downloaded. Review the import report and feed validity after building the graph.'
Write-Output 'Al renovar TRAM/AMB, actualiza las fechas de TRAM_SOURCE/AMB_SOURCE en server/planner/otp.ts y registra metadatos/fechas/SHA antes de reconstruir.'
