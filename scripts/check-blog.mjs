import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Check the actual static output produced by Astro, including cross-language links.
const origin = 'https://baksuls.com';
const read = (file) => readFileSync(file, 'utf8');
const sitemap = read('dist/sitemap-0.xml');
assert.ok(read('dist/robots.txt').includes('Sitemap: ' + origin + '/sitemap-index.xml'));
assert.ok(read('dist/sitemap-index.xml').includes(origin + '/sitemap-0.xml'));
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
    for (const shot of game.screenshots ?? []) {
      const image = typeof shot.src === 'string' ? shot.src : shot.src[lang];
      assert.ok(details.includes('src="' + image + '"') && existsSync(resolveOutput(image)), image);
    }
    if (game.clip) {
      for (const source of ['src', 'poster', 'captions']) {
        const media = game.clip[source][lang];
        assert.ok(details.includes(media) && existsSync(resolveOutput(media)), media);
      }
    }
    if (id === 'lantern-grove') {
      const address = 'https://lanterngrove9178.pinet.com/';
      assert.equal(game.play, address);
      assert.ok(game.install.steps.some((step) => step.address === address && step.qr));
      const story = read(resolveOutput(root + 'blog/' + id + '/forest-relics/'));
      assert.ok(story.includes(game.clip.src[lang]) && story.includes(game.clip.captions[lang]));
      assert.ok(story.includes('srclang="' + lang + '"') && story.includes(address));
      const feed = read(resolveOutput(root + 'rss.xml'));
      for (const slug of ['pi-browser-mainnet', 'restore-pass', 'update-1-13']) {
        assert.ok(feed.includes('<link>' + origin + root + 'blog/' + id + '/' + slug + '/</link>'), slug);
      }
      assert.ok(details.includes('class="platform">' + game.platform[lang]));
      if (games.length === 1) {
        for (const page of [home, read(resolveOutput(root + 'blog/'))]) {
          assert.ok(page.includes('class="platform">' + game.platform[lang]));
        }
        assert.match(home, /<title>[^<]*(파이게임|Pi Network)[^<]*<\/title>/);
      }
    }
    for (const step of game.install.steps) {
      if (step.qr) assert.ok(existsSync(resolveOutput(step.qr)), step.qr);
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
  assert.doesNotMatch(page, /lanterngrove1937\.pinet\.com|test-lantern\.baksuls\.com/, file);
  pages++;
  const path = '/' + file.replace(/index\.html$/, '');
  assert.equal(page.match(/<h1[ >]/g)?.length, 1, file);
  if (file !== '404.html') {
    const url = origin + path;
    assert.ok(page.includes('rel="canonical" href="' + url + '"'), file);
    assert.doesNotMatch(page, /name="robots" content="[^"]*noindex/, file);
    assert.ok(sitemap.includes('<loc>' + url + '</loc>'), file);
    const graph = JSON.parse(page.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1])['@graph'];
    assert.equal(graph.find(node => node['@type'] === 'WebPage')?.url, url);
    if (path.includes('/lantern-grove/')) {
      const local = path.replace(/^\/en\//, '/');
      const translated = existsSync(resolveOutput(local)) && existsSync(resolveOutput('/en' + local));
      for (const language of ['ko', 'en', 'x-default']) {
        const href = origin + (language === 'en' ? '/en' : '') + local;
        assert.equal(page.includes('hreflang="' + language + '" href="' + href + '"'), translated, file);
      }
      const entity = graph.find(node => node['@id'] === url + '#main');
      if (local.startsWith('/games/')) {
        assert.equal(entity['@type'], 'VideoGame');
        assert.equal(entity.gamePlatform, 'Pi Browser');
      } else {
        assert.equal(entity['@type'], 'BlogPosting');
        assert.ok(Date.parse(entity.dateModified) >= Date.parse(entity.datePublished), file);
        assert.ok(sitemap.includes('<loc>' + url + '</loc><lastmod>' + entity.dateModified + '</lastmod>'), file);
      }
    }
  }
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

// Exercise the module shipped by Astro independently of the game bundle.
const analyticsSource = read('dist/leo/analytics.js');
const stats = await import('data:text/javascript;base64,' + Buffer.from(analyticsSource).toString('base64'));
assert.deepEqual([...new Set(analyticsSource.match(/G-[A-Z0-9]{10}\b/g))], ['G-163ZBPWB2N']);
for (const name of ['game_open', 'login', 'level_start', 'payment_success']) {
  assert.equal(stats.eventFields(name), undefined);
}
for (const name of ['game_click', 'install_guide', 'install_click']) {
  assert.deepEqual(stats.eventFields(name, {game_id: 'lantern-grove', action_target: 'game', score: 5, product_code: 'item'}),
    {game_id: 'lantern-grove', action_target: 'game'});
}
for (const host of ['baksuls.com', 'lantern.baksuls.com', 'test-lantern.baksuls.com']) {
  globalThis.location = new URL('https://' + host);
  assert.equal(stats.startAnalytics({host, surface: 'game', gameId: 'lantern-grove'}).active, false);
  if (host !== 'baksuls.com') assert.equal(stats.startAnalytics({host, surface: 'blog'}).active, false);
}
delete globalThis.location;
