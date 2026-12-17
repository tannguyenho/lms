// Ghép shared/ + apps/<tên>/ thành dist/<tên>/ để Vercel phục vụ tĩnh. Dùng: node demos/build.mjs <tên-app>
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const apps = process.argv[2] ? [process.argv[2]] : ['pa1-hocvien', 'pa1-clevel', 'pa2'];
for (const app of apps) {
  const out = join(here, 'dist', app);
  rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true });
  cpSync(join(here, 'apps', app), out, { recursive: true });
  cpSync(join(here, 'shared'), join(out, 'shared'), { recursive: true });
  console.log('built', out);
}
