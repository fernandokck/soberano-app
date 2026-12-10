import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(root, 'dist');
fs.mkdirSync(distDir, { recursive: true });

// Copy static PWA/app-icon assets from public/ into dist/.
const publicDir = path.join(root, 'public');
if (fs.existsSync(publicDir)) {
  for (const entry of fs.readdirSync(publicDir)) {
    fs.copyFileSync(path.join(publicDir, entry), path.join(distDir, entry));
  }
}

// Compile Tailwind CSS from src/input.css into dist/app.css.
const twBin = path.join(root, 'node_modules', '.bin', 'tailwindcss');
const appCssPath = path.join(distDir, 'app.css');
execFileSync(
  twBin,
  ['-c', 'tailwind.config.js', '-i', 'src/input.css', '-o', appCssPath, '--minify'],
  { cwd: root, stdio: 'inherit' }
);

const tailwindCss = fs.readFileSync(appCssPath, 'utf8');
const fontB64 = fs.readFileSync(path.join(root, 'assets', 'msym.woff2')).toString('base64');
const fontCss =
  `@font-face{font-family:'Material Symbols Outlined';font-style:normal;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${fontB64}) format('woff2')}` +
  `.material-symbols-outlined{font-family:'Material Symbols Outlined';font-weight:normal;font-style:normal;letter-spacing:normal;text-transform:none;word-wrap:normal;font-feature-settings:'liga';-webkit-font-smoothing:antialiased}`;
const css = fontCss + tailwindCss;

const imgsJson = fs.readFileSync(path.join(root, 'assets', 'imgs.json'), 'utf8').trim();
const jsRaw = ['core.js', 'ui.js', 'events.js']
  .map((file) => fs.readFileSync(path.join(root, 'src', file), 'utf8'))
  .join('');
// Use a replacer function to avoid special '$' pattern interpretation in replacement strings.
const js = jsRaw.replace('__IMGS__', () => imgsJson);

const template = fs.readFileSync(path.join(root, 'src', 'index.html'), 'utf8');
const html = template
  .replace('__CSS__', () => css)
  .replace('__JS__', () => js);

fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');
console.log(`Built dist/index.html (${css.length} bytes CSS, ${html.length} bytes HTML)`);

// Empacota a carteira (smart account + passkey) em dist/wallet.js.
// O app só baixa esse arquivo quando o usuário abre a tela da carteira.
const esbuild = await import('esbuild');
const walletOut = path.join(distDir, 'wallet.js');
await esbuild.build({
  entryPoints: [path.join(root, 'src', 'wallet', 'index.js')],
  outfile: walletOut,
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020', 'safari15'],
  minify: true,
  legalComments: 'none',
  define: { global: 'globalThis', 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning'
});
console.log(`Built dist/wallet.js (${fs.statSync(walletOut).size} bytes)`);
