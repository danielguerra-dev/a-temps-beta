param([string]$RepositoryName='a-temps', [switch]$MakePublic)
$ErrorActionPreference='Stop'
throw 'Publicacion anterior retirada por privacidad. No reutilices este script ni publiques APK antiguos; consulta docs/GITHUB.md.'
Set-Location (Split-Path $PSScriptRoot -Parent)
if ($RepositoryName -notmatch '^[A-Za-z0-9_.-]+$') { throw 'Nombre de repositorio no valido' }
$gh = if (Test-Path '.qa/github/cli/bin/gh.exe') { "$PWD/.qa/github/cli/bin/gh.exe" } else { (Get-Command gh -ErrorAction Stop).Source }
function Run-Gh { & $gh @args; if ($LASTEXITCODE) { throw 'GitHub fallo; no continuar ni mostrar tokens.' } }
Run-Gh auth status
$owner = & $gh api user --jq .login
if ($LASTEXITCODE -or !$owner) { throw 'Inicia sesion con gh auth login --web --git-protocol https' }
if (git status --porcelain) { throw 'Hay cambios sin commit. Revisalos antes de publicar.' }
node scripts/check-publication.mjs
if ($LASTEXITCODE) { throw 'Revision de publicacion fallida.' }
$repo = "$owner/$RepositoryName"
$origin = $null
if ('origin' -in @(git remote)) { $origin = git remote get-url origin }
if ($origin -and $origin -notin @("https://github.com/$repo.git","https://github.com/$repo","git@github.com:$repo.git")) { throw 'El remote origin no coincide: no se modifica.' }
Run-Gh auth setup-git
if (!$origin) { Run-Gh repo create $repo --private --description 'PMV universitario de movilidad AMB. Backend y OTP locales; APK de prueba.' --source . --remote origin --push }
else { git push origin HEAD; if ($LASTEXITCODE) { throw 'Push fallido' } }
git rev-parse --verify refs/tags/v11-local | Out-Null
if ($LASTEXITCODE) { throw 'Falta tag local v11-local' }
git push origin refs/tags/v11-local
if ($LASTEXITCODE) { throw 'Push de tag fallido' }
# Only pass this switch AFTER explicitly authorizing public publication.
if ($MakePublic) { Run-Gh repo edit $repo --visibility public --accept-visibility-change-consequences }
$releaseArgs=@('release','create','v11-local','delivery/A-temps-v7.apk','--repo',$repo,'--verify-tag','--title','A temps v11 local (APK Android v7)','--notes-file','docs/RELEASE_NOTES.md')
if (!$MakePublic) { $releaseArgs+='--draft' }
Run-Gh @releaseArgs
Run-Gh repo view $repo --json url,visibility
