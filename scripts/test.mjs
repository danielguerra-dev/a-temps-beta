import { mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

// Uses the project's existing TypeScript compiler and Node's built-in runner.
const output = '.qa/test-build';
mkdirSync(output, { recursive: true });
const compile = spawnSync(process.execPath, [
  'node_modules/typescript/bin/tsc', 'src/data/mock.ts', 'src/data/access.ts',
  'src/lib/journeys.ts', 'src/lib/storage.ts', 'src/lib/simulation.ts',
  'src/lib/navigation.ts', 'src/lib/androidBack.ts', '--outDir', output,
  '--module', 'commonjs', '--target', 'es2022', '--skipLibCheck', '--strict',
], { stdio: 'inherit' });
if (compile.status !== 0) process.exit(compile.status ?? 1);
writeFileSync(`${output}/package.json`, '{"type":"commonjs"}');
const result = spawnSync(process.execPath, ['--test', 'tests/catalogue.test.cjs', 'tests/simulation.test.cjs', 'tests/mobile.test.cjs'], { stdio: 'inherit' });
process.exit(result.status ?? 1);
