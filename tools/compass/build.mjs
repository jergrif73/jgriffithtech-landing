// Build the Detailer's Compass into /assets/compass.
// No CDN, no in-browser Babel, no Tailwind play script: everything is static.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const babel = require('@babel/core');
const out = join(here, '..', '..', 'assets', 'compass');
mkdirSync(join(out, 'vendor'), { recursive: true });

// 1. JSX -> plain JS, wrapped so nothing leaks to window.
const src = readFileSync(join(here, 'src', 'app.jsx'), 'utf8');
const { code } = babel.transformSync(src, {
  babelrc: false, configFile: false,
  presets: [[require.resolve('@babel/preset-react'), { runtime: 'classic' }]],
  comments: false, compact: false,
});
writeFileSync(join(out, 'app.js'), `/* The Detailer's Compass, JGriffith Tech. Built from tools/compass/src/app.jsx */\n(function(){\n"use strict";\n${code}\n})();\n`);

// 2. Static Tailwind CSS from the classes used in app.jsx.
execFileSync(process.execPath, [
  require.resolve('tailwindcss/lib/cli.js'),
  '-c', join(here, 'tailwind.config.cjs'),
  '-i', join(here, 'src', 'input.css'),
  '-o', join(out, 'app.css'), '--minify',
], { stdio: 'inherit' });

// 3. Vendor React 18 UMD builds.
for (const [pkg, file] of [['react', 'react.production.min.js'], ['react-dom', 'react-dom.production.min.js']]) {
  copyFileSync(join(dirname(require.resolve(`${pkg}/package.json`)), 'umd', file), join(out, 'vendor', file));
}
console.log('Built to', out);
