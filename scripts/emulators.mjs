import { existsSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const dataDirectory = '.firebase-data';
const args = [
  require.resolve('firebase-tools/lib/bin/firebase.js'),
  'emulators:start', '--only', 'auth,firestore', '--project', 'demo-meal-planner',
  '--export-on-exit', dataDirectory
];
if (existsSync(join(dataDirectory, 'firebase-export-metadata.json'))) {
  args.push('--import', dataDirectory);
}

// Prefer the configured JDK on computers that also have an older Java on PATH.
if (process.env.JAVA_HOME) {
  process.env.PATH = join(process.env.JAVA_HOME, 'bin') + delimiter + process.env.PATH;
}
const child = spawn(process.execPath, args, { stdio: 'inherit' });
// Both processes receive Ctrl+C from the terminal. Let Firebase finish exporting.
process.on('SIGINT', () => {});
child.on('exit', code => { process.exitCode = code ?? 1; });
