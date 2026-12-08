#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
command -v docker >/dev/null
command -v python3 >/dev/null
docker compose version
python3 - <<'PY'
from pathlib import Path
import hashlib,json
p=Path('infra/hosting')
env=dict(line.split('=',1) for line in (p/'.env').read_text().splitlines() if line and not line.startswith('#'))
assert env.get('DOMAIN') and '://' not in env['DOMAIN'] and '/' not in env['DOMAIN'], 'Use hostname only'
assert '.invalid' not in env['DOMAIN'] and '.invalid' not in env.get('ACME_EMAIL',''), 'Replace example values'
assert '@' in env.get('ACME_EMAIL',''), 'Set ACME_EMAIL'
mem=int(next(l.split()[1] for l in Path('/proc/meminfo').read_text().splitlines() if l.startswith('MemTotal:')))
assert mem >= 10*1024*1024, 'Need at least 10 GiB usable RAM (12 GB VM)'
manifest=json.loads((p/'runtime-manifest.json').read_text())
for item in manifest['files']:
 f=Path(item['path']); h=hashlib.sha256()
 with f.open('rb') as stream:
  for block in iter(lambda:stream.read(1024*1024),b''): h.update(block)
 assert h.hexdigest()==item['sha256'], f'Checksum mismatch: {f}'
print('RAM, configuration and runtime checksums OK')
PY
docker compose --env-file infra/hosting/.env -f infra/hosting/compose.yaml config --quiet
printf '%s\n' 'Ready to attempt deployment; this is not a cloud functional test.'
