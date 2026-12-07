import { SITE_URL, BRAND } from '../../lib/site';
import { PAGES, compose, pageEncodedPath } from '../../lib/compose';
import { getPosts, postEncodedPath } from '../../lib/blog';

export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function GET() {
  const now = new Date().toUTCString();
  // WEBBLOG=1(블로그 서브도메인) 빌드면 글 최신 50편(발행일 pubDate), 아니면 키워드 페이지 앞 50개 — 본문 전체는 scripts/rss_posts.py 가 넣는다
  const posts = process.env.WEBBLOG ? getPosts().slice(0, 50).map((p) => {
    const url = `${SITE_URL}${postEncodedPath(p)}`;
    return `<item><title>${esc(p.title)}</title><link>${url}</link><description>${esc(p.description)}</description><pubDate>${new Date(`${p.date}T06:00:00+09:00`).toUTCString()}</pubDate><guid isPermaLink="true">${url}</guid></item>`;
  }) : null;
  const items = posts ? posts.join('') : PAGES.slice(0, 50).map((p) => {
    const c = compose(p);
    const url = `${SITE_URL}${pageEncodedPath(p)}`;
    return `<item><title>${esc(c.title)}</title><link>${url}</link><description>${esc(c.description)}</description><pubDate>${now}</pubDate><guid isPermaLink="true">${url}</guid></item>`;
  }).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(BRAND)}</title><link>${SITE_URL}/</link><description>${esc(BRAND)} 두피문신 SMP 안내</description><language>ko</language><lastBuildDate>${now}</lastBuildDate>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
