import rss from '@astrojs/rss';
import { library, locales } from '../../utils/leo';
import type { APIContext } from 'astro';

export function getStaticPaths() {
  return locales();
}
export async function GET({ props: { lang }, site }: APIContext) {
  const { entries } = await library();
  return rss({
    title: 'LEO GAMES',
    description: lang === 'ko' ? '게임 공략과 제작 노트' : 'Game guides and studio notes',
    site: site!,
    items: entries
      .filter((e) => e.lang === lang)
      .map(({ post: { data }, href }) => ({
        title: data.title,
        description: data.description,
        link: href,
        pubDate: data.date,
        categories: [data.category],
      })),
  });
}
