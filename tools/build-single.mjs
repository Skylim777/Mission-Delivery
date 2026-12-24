// すべてを1つのHTMLにまとめる： node tools/build-single.mjs → dist/delivery-daisakusen.html
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const html = rd('index.html').replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${rd(f)}</style>`).replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${rd(f)}</script>`);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true }); fs.writeFileSync(path.join(root, 'dist/delivery-daisakusen.html'), html); console.log('dist/delivery-daisakusen.html', Math.round(html.length / 1024) + 'KB');
