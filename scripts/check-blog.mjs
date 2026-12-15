import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Check the actual static output produced by Astro, including cross-language links.
const origin = 'https://baksuls.com';
const read = (file) => readFileSync(file, 'utf8');
function resolveOutput(path) {
  const target = join('dist', decodeURIComponent(path));
  const index = join(target, 'index.html');
  return existsSync(index) ? index : target;
}
const legacy = readdirSync('src/content/posts').filter(
  (file) => file.endsWith('.md') && !/^draft:\s*true/m.test(read(join('src/content/posts', file))),
);
for (const name of legacy) {
  const path = '/blog/' + name.slice(0, -3) + '/';
  assert.ok(existsSync(resolveOutput(path)), 'Missing archived post ' + path);
}
const games = readdirSync('src/content/games')
  .filter((file) => file.endsWith('.json'))
  .map((name) => name.slice(0, -5));
assert.ok(games.length);
let pages = 0;
for (const lang of ['ko', 'en']) {
  const root = lang === 'ko' ? '/' : '/en/';
  const home = read(resolveOutput(root));
  assert.ok(home.includes('lang="' + lang + '"'));
  const installs = read(resolveOutput(root + 'install/'));
  for (const id of games) {
    assert.match(id, /^[a-z][a-z0-9-]{0,39}$/, 'Use a stable analytics game ID');
    const game = JSON.parse(read('src/content/games/' + id + '.json'));
    const details = read(resolveOutput(root + 'games/' + id + '/'));
    assert.ok(details.includes('data-game="' + id + '"') && details.includes('data-leo="open"'), id);
    assert.ok(details.includes('href="' + game.play + '"'), id + ' play URL');
    assert.ok(installs.includes('id="' + id + '"'), id + ' install section');
    for (const step of game.install.steps) {
      for (const link of [step.address, ...(step.links || []).map((l) => l.href)].filter(Boolean)) {
        assert.ok(installs.replaceAll('&amp;', '&').includes('href="' + link + '"'), link);
      }
    }
  }
  assert.ok(read(resolveOutput(root + 'rss.xml')).includes('<rss'));
}
for (const file of readdirSync('dist', { recursive: true })) {
  if (!file.endsWith('.html')) continue;
  const page = read(join('dist', file));
  assert.ok(!page.includes('GTM-5D4D6ZFH'), file + ' has duplicate tracking');
  if (file !== '404.html') {
    assert.equal(page.match(/src="\/leo\/blog-analytics\.js"/g)?.length, 1, file);
    assert.ok(page.includes('data-leo-settings'), file + ' analytics preferences');
  }
  if (!page.includes('class="mast"')) continue;
  pages++;
  const path = '/' + file.replace(/index\.html$/, '');
  assert.equal(page.match(/<h1[ >]/g)?.length, 1, file);
  for (const [, link] of page.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = new URL(link, origin + path);
    if (url.origin !== origin) continue;
    const output = resolveOutput(url.pathname);
    assert.ok(existsSync(output), file + ' points to missing ' + link);
    if (url.hash)
      assert.ok(
        read(output).includes('id="' + url.hash.slice(1) + '"'),
        file + ' missing anchor ' + link,
      );
  }
}
assert.ok(pages > 0);
console.log(
  'Verified ' +
    pages +
    ' LEO GAMES pages, ' +
    games.length +
    ' game(s) and ' +
    legacy.length +
    ' archived posts.',
);
