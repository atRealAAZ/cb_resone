import { build } from 'esbuild';
import { readFileSync as read, writeFileSync } from 'node:fs';
const js = (
  await build({
    entryPoints: ['src/game.js'],
    target: 'es2020',
    bundle: true,
    format: 'iife',
    minify: true,
    write: false,
  })
).outputFiles[0].text;
let page = read('src/layout.html', 'utf8');
for (const [font, weight] of [
  ['lilita-one', 400],
  ['nunito', 900],
]) {
  page = page.replace(
    '@' + font + '@',
    read('node_modules/@fontsource/' + font + '/files/' + font + '-latin-' + weight + '-normal.woff2', 'base64'),
  );
}
const notices = ['three', '@fontsource/nunito', '@fontsource/lilita-one']
  .map((pkg) => read('node_modules/' + pkg + '/LICENSE', 'utf8'))
  .join('\n');
writeFileSync(
  'index.html',
  page
    .replace('/* game */', () => js.replace(/<\/script/gi, '<\\/script'))
    .replace('<!-- credits -->', () => '<!--\n' + notices + '\n-->'),
);
