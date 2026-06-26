import { cpSync, mkdirSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const tizen = '/Users/flyfishxu/tizen-studio/tools/ide/bin/tizen';
const packageDir = resolve(root, 'package');
const buildDir = resolve(root, '.buildResult');
const stageDir = resolve(root, '.tizen-stage');

if (!existsSync(tizen)) {
  throw new Error(`Tizen CLI not found at ${tizen}`);
}

rmSync(buildDir, { recursive: true, force: true });
rmSync(packageDir, { recursive: true, force: true });
rmSync(stageDir, { recursive: true, force: true });
mkdirSync(packageDir, { recursive: true });
mkdirSync(stageDir, { recursive: true });
cpSync(resolve(root, 'config.xml'), resolve(stageDir, 'config.xml'));
cpSync(resolve(root, 'icon.png'), resolve(stageDir, 'icon.png'));
cpSync(resolve(root, 'app'), resolve(stageDir, 'app'), { recursive: true });

run(tizen, ['build-web', '-out', buildDir, '--', stageDir], root);
run(tizen, ['package', '-t', 'wgt', '--', buildDir], root);

const generated = resolve(buildDir, 'FishPlayer.wgt');
if (existsSync(generated)) {
  copyFileSync(generated, resolve(packageDir, 'FishPlayer.wgt'));
}
rmSync(stageDir, { recursive: true, force: true });

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit' });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(' ')} failed with exit code ${result.status}`);
  }
}
