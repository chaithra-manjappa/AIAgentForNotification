import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const requiredPaths = ['package.json', 'app.config.ts', 'app/_layout.tsx', 'src'];
const missing = requiredPaths.filter((path) => !existsSync(resolve(process.cwd(), path)));

if (missing.length > 0) {
  console.error('This command must be run from the Expo project root.');
  console.error(`Current directory: ${process.cwd()}`);
  console.error(`Missing: ${missing.join(', ')}`);
  console.error('Fix: cd into the directory that contains package.json, then run npm install and npm run start:clear.');
  process.exit(1);
}

const packageJson = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8'));
console.log(`Project root OK: ${packageJson.name}`);
console.log(`Current directory: ${process.cwd()}`);
