import * as esbuild from 'esbuild';
import fs from 'fs';
// Dos versiones del mismo juego:
//  · completa: dist/ohm_sweet_ohm.html (doble clic o Moodle) y dist/index.html (GitHub Pages)
//  · de clase: dist/ohm_sweet_ohm_clase.html, solo prólogo + capítulos 1 a 3 (el resto bloqueado)
const CLASS_CHAPTERS = 4; // prólogo + 3 capítulos
// fuente del cuaderno incrustada (Comic Neue, OFL): igual en Mac, Windows y Linux
const font = w => `@font-face{font-family:"Comic Neue";font-weight:${w};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(`assets/fonts/ComicNeue-${w}.woff2`).toString('base64')}) format("woff2")}`;
const template = fs.readFileSync('index.template.html', 'utf8').replace('/*__FONTS__*/', () => font(400) + font(700));
async function bundle(classChapters) {
  const r = await esbuild.build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, target: ['es2020'], legalComments: 'none', define: { __OSO_CLASS__: String(classChapters) } });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  let html = template.replace('/*__BUNDLE__*/', () => js);
  if (classChapters) html = html.replace(/<title>([^<]*)<\/title>/, (_, t) => `<title>${t} · versión de clase</title>`);
  return html;
}
fs.mkdirSync('dist', { recursive: true });
const full = await bundle(0), clase = await bundle(CLASS_CHAPTERS);
fs.writeFileSync('dist/ohm_sweet_ohm.html', full);        // completa: para Moodle o doble clic
fs.writeFileSync('dist/index.html', full);                // completa: para GitHub Pages
fs.writeFileSync('dist/ohm_sweet_ohm_clase.html', clase); // de clase: solo hasta el capítulo 3
console.log('ok', (full.length / 1024).toFixed(0) + ' KB · clase ' + (clase.length / 1024).toFixed(0) + ' KB');
