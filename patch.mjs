// Подключает русский язык к установленному Pixel Agents (npm install -g pixel-agents).
// Запускать можно сколько угодно раз: после обновления программы строка вернётся.
// node patch.mjs          — подключить
// node patch.mjs --remove — вернуть английский
import { copyFileSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const prefix = process.env.PIXEL_AGENTS_DIR ?? join(process.env.APPDATA, 'npm', 'node_modules', 'pixel-agents');
const web = join(prefix, 'dist', 'webview');
const page = join(web, 'index.html');
if (!existsSync(page)) {
  console.error(`Pixel Agents не найден: ${page}`);
  process.exit(1);
}

const files = ['words.js', 'ru.js'];
const html = readFileSync(page, 'utf8').replace(/^ *<!-- ru -->.*\r?\n/gm, '');
if (process.argv.includes('--remove')) {
  writeFileSync(page, html);
  for (const f of files) rmSync(join(web, `pixel-${f}`), { force: true });
  console.log('Русский убран.');
} else {
  if (!html.includes('</head>')) {
    console.error('Страница программы изменилась: не нашёл </head>. Ничего не менял.');
    process.exit(1);
  }
  for (const f of files) copyFileSync(join(here, f), join(web, `pixel-${f}`));
  // Номер в адресе — чтобы браузер не держал старый перевод.
  const tags = files.map(f => `<script src="./pixel-${f}?v=${Date.now()}"></script>`).join('');
  writeFileSync(page, html.replace('</head>', `    <!-- ru -->${tags}\n  </head>`));
  console.log('Русский подключён. Обновите страницу офиса.');
}
