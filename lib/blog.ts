// 서브도메인 블로그(blog.maumsmp.co.kr) 글 로더 — content/webblog/*.md (프런트매터 + '## 소제목' 본문). 형식은 content/webblog/_example.md.
// 블로그 화면(app/blog/*.blog.tsx)은 WEBBLOG=1 빌드에서만 만들어진다(next.config.js pageExtensions). 본 사이트 빌드에는 /blog/ 가 없다.
// 예약 공개: date(없으면 publishedAt, YYYY-MM-DD KST)가 빌드일보다 뒤면 목록·글·사이트맵·RSS·og 모두에서 빠진다.
// 빌드일 = env BUILD_DATE(YYYY-MM-DD) 또는 KST 오늘. '_' 로 시작하는 파일은 읽지 않는다.
import fs from 'node:fs';
import path from 'node:path';

export const BUILD_DATE = process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
const DIR = path.join(process.cwd(), 'content', 'webblog');

export type Block = { p: string } | { list: string[] } | { img: string; alt: string } | { head: string[]; rows: string[][] };
export interface Section { h: string; blocks: Block[] }
export interface Post { slug: string; title: string; description: string; keyword: string; date: string; sections: Section[] }

const cells = (line: string) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

export function parse(raw: string): Post | null {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const k = line.indexOf(':');
    if (k > 0) meta[line.slice(0, k).trim()] = line.slice(k + 1).trim().replace(/^(["'])(.*)\1$/, '$2');
  }
  const sections: Section[] = [];
  let cur: Section | null = null;
  for (const line of m[2].split(/\r?\n/)) {
    const t = line.trim();
    const h = t.match(/^##\s+(.*)$/);
    if (h) { cur = { h: h[1].trim(), blocks: [] }; sections.push(cur); continue; }
    if (!cur || !t) continue;
    const last = cur.blocks[cur.blocks.length - 1];
    const img = t.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    const li = t.match(/^[-*]\s+(.*)$/);
    if (img) cur.blocks.push({ img: img[2], alt: img[1] });
    else if (t.startsWith('|')) {
      if (/^\|[\s:|-]+\|$/.test(t)) continue;                       // |---|---| 구분 줄
      if (last && 'rows' in last) last.rows.push(cells(t)); else cur.blocks.push({ head: cells(t), rows: [] });
    } else if (li) {
      if (last && 'list' in last) last.list.push(li[1].trim()); else cur.blocks.push({ list: [li[1].trim()] });
    } else cur.blocks.push({ p: t });
  }
  const date = meta.date || meta.publishedAt || '';
  if (!meta.slug || !meta.title || !date) return null;
  return { slug: meta.slug, title: meta.title, description: meta.description || '', keyword: meta.keyword || '', date, sections };
}

let cache: Post[] | null = null;
export function getPosts(): Post[] {
  if (cache) return cache;
  let files: string[] = [];
  try { files = fs.readdirSync(DIR).filter((f) => f.endsWith('.md') && !f.startsWith('_')); } catch {}
  cache = files.map((f) => parse(fs.readFileSync(path.join(DIR, f), 'utf-8')))
    .filter((p): p is Post => !!p && p.date <= BUILD_DATE)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  return cache;
}
export function getPost(slug: string) {
  let k = slug;
  try { k = decodeURIComponent(slug); } catch {}
  return getPosts().find((p) => p.slug === k);
}
export const postPath = (p: Post) => `/blog/${p.slug}/`;
export const postEncodedPath = (p: Post) => `/blog/${encodeURIComponent(p.slug)}/`;

// 대표 사진 = 본문 첫 사진, 없으면 업체 사진 6장 중 slug 해시로 고정. scripts/make_og.py 가 같은 규칙으로 og 배경을 고른다
const FALLBACK = ['hero', 'premium', 'crown-1', 'hairline-1', 'part-1', 'shaved-1'];
export const slugHash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export function postImage(p: Post) {
  for (const s of p.sections) for (const b of s.blocks) if ('img' in b) return b.img;
  return `/images/${FALLBACK[slugHash(p.slug) % FALLBACK.length]}.webp`;
}
// og 1200×630(public/og/<key>.jpg, scripts/make_og.py) + 트위터 카드 + RSS 연결
export const blogMeta = (key: string, alt: string) => {
  const images = [{ url: `/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return { images, twitter: { card: 'summary_large_image' as const, title: alt, images }, rss: { 'application/rss+xml': [{ url: '/rss.xml', title: '마음에점을찍다 블로그' }] } };
};
