import { getCollection, type CollectionEntry } from 'astro:content';
export type Game = CollectionEntry<'games'>;
export type Article = CollectionEntry<'journal'>;
export const languages = ['ko', 'en'] as const;
export type Lang = (typeof languages)[number];
export const base = (lang: Lang) => (lang === 'ko' ? '/' : '/en/');
export const locales = () =>
  languages.map((lang) => ({
    params: { locale: lang === 'ko' ? undefined : lang },
    props: { lang },
  }));
export const dateLabel = (d: Date, lang: Lang) =>
  d.toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'en-US', {
    year: 'numeric',
    month: lang === 'ko' ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'Asia/Seoul',
  });

export async function library() {
  const games = (await getCollection('games')).sort((a, b) => a.data.order - b.data.order);
  const articles = (await getCollection('journal', (p) => !p.data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
  const entries = articles.map((post) => {
    const [gameId, lang, slug, ...extra] = post.id.split('/');
    const game = games.find((g) => g.id === gameId);
    if (!game || (lang !== 'en' && lang !== 'ko') || !slug || extra.length) {
      throw new Error('Expected journal/<game>/<ko or en>/<slug>.md, got ' + post.id);
    }
    return { post, game, lang, slug, href: base(lang) + 'blog/' + gameId + '/' + slug + '/' } as const;
  });
  return { games, entries };
}
export type Story = Awaited<ReturnType<typeof library>>['entries'][number];
