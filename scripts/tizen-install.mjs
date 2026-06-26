import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

const tizen = '/Users/flyfishxu/tizen-studio/tools/ide/bin/tizen';
const root = resolve(new URL('..', import.meta.url).pathname);
const packageDir = resolve(root, 'package');
const packageName = 'FishPlayer.wgt';
const packagePath = resolve(packageDir, packageName);
const args = process.argv.slice(2);
const targetIndex = args.indexOf('--target');
const target = targetIndex >= 0 ? args[targetIndex + 1] : undefined;

if (!existsSync(packagePath)) {
  throw new Error(`Package not found: ${packagePath}. Run npm run package:tizen first.`);
}
if (!target) {
  throw new Error('Missing --target <device>. Example: npm run install:tizen -- --target emulator-26101');
}

run(tizen, ['install', '-n', packageName, '-t', target, '--', packageDir], root);

function run(command, commandArgs, cwd) {
  const result = spawnSync(command, commandArgs, { cwd, stdio: 'inherit' });
  if (result.status !== 0) {
    throw new Error(`${command} ${commandArgs.join(' ')} failed with exit code ${result.status}`);
  }
}
