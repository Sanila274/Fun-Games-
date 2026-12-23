// Cache busting for GitHub Pages (which lets browsers keep files for 10 minutes).
// Gives every JS module, the stylesheet and the MQTT script a ?v=<content hash> URL in index.html,
// using an import map so that every module still loads exactly once.
// Run after any change: npm run build (runs this too).
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const hash = (f) => createHash('sha1').update(readFileSync(join(root, f))).digest('hex').slice(0, 8);

function walk(dir) {
  return readdirSync(join(root, dir)).flatMap((n) => {
    const p = join(dir, n);
    return statSync(join(root, p)).isDirectory() ? walk(p) : /\.m?js$/.test(n) ? [p] : [];
  });
}

const modules = walk('js').filter((f) => !f.endsWith('mqtt.min.js')).sort();
const imports = Object.fromEntries(modules.filter((f) => f !== 'js/app.js').map((f) => [`./${f}`, `./${f}?v=${hash(f)}`]));
const map = `<script type="importmap">\n${JSON.stringify({ imports }, null, 2).replace(/^/gm, '  ')}\n  </script>`;

const indexPath = join(root, 'index.html');
let html = readFileSync(indexPath, 'utf8');
html = html.replace(/\s*<script type="importmap">[\s\S]*?<\/script>/, '');
html = html.replace(/href="assets\/style\.css(\?v=\w+)?"/, `href="assets/style.css?v=${hash('assets/style.css')}"`);
html = html.replace(/href="guandan\/style\.css(\?v=\w+)?"/, `href="guandan/style.css?v=${hash('guandan/style.css')}"`);
html = html.replace(/src="js\/vendor\/mqtt\.min\.js(\?v=\w+)?"/, `src="js/vendor/mqtt.min.js?v=${hash('js/vendor/mqtt.min.js')}"`);
html = html.replace(/(\s*)<script type="module" src="js\/app\.js(\?v=\w+)?"><\/script>/, `$1${map}$1<script type="module" src="js/app.js?v=${hash('js/app.js')}"></script>`);
writeFileSync(indexPath, html);
console.log('stamped index.html:', modules.length, 'modules', relative(root, indexPath));
