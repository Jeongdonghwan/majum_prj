// 블로그 글 — WEBBLOG=1 빌드에서만 쪽이 된다(next.config.js pageExtensions). 글은 content/webblog/*.md (형식: _example.md)
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BRAND, BUSINESS, CONTACT, DISCLAIMER, tel } from '../../../lib/site';
import { getPosts, getPost, postPath, postEncodedPath, postImage, blogMeta, type Block } from '../../../lib/blog';
import { articleJsonLd, breadcrumbJsonLd } from '../../../lib/jsonld';
import { Cta, JsonLd } from '../../../components/Common';

export const dynamicParams = false;
// 글이 0편이면 정적 export 가 빈 목록을 거부하므로 자리표시 1개(/blog/404/ = 404 화면)
export function generateStaticParams() {
  const posts = getPosts();
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: '404' }];
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getPost(params.slug);
  if (!p) return { robots: { index: false, follow: true } };
  const title = `${p.title} | ${BRAND}`.length <= 40 ? `${p.title} | ${BRAND}` : p.title; // title 전체 40자(웹블로그 규칙)
  const url = postEncodedPath(p);
  const m = blogMeta(`blog-${p.slug}`, p.title);
  return {
    title, description: p.description, alternates: { canonical: url, types: m.rss },
    openGraph: { type: 'article', publishedTime: p.date, siteName: BRAND, locale: 'ko_KR', title, description: p.description, url, images: m.images },
    twitter: m.twitter,
  };
}

// 본문 한 줄: [글자](/경로/) 만 링크로. 아직 공개 전인 글(/blog/…)로 가는 링크는 글자만 남긴다.
// 본 사이트 경로(/광주-두피문신/ 등)는 scripts/webblog_out.py 가 https://maumsmp.co.kr 로 바꾼다
const Inline = ({ text }: { text: string }) => (
  <>
    {text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
      const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (!m) return part;
      const blog = m[2].match(/^\/blog\/([^/]+)\/?$/);
      if (blog && !getPost(blog[1])) return m[1];
      return /^https?:/.test(m[2]) ? <a key={i} href={m[2]}>{m[1]}</a> : <Link key={i} href={m[2]}>{m[1]}</Link>;
    })}
  </>
);

const Body = ({ b, hero }: { b: Block; hero: string }) => {
  if ('p' in b) return <p><Inline text={b.p} /></p>;
  if ('list' in b) return <ul>{b.list.map((li, k) => <li key={k}><Inline text={li} /></li>)}</ul>;
  if ('img' in b) return b.img === hero ? null : <figure className="post-fig"><img src={b.img} alt={b.alt} loading="lazy" />{b.alt && <figcaption>{b.alt}</figcaption>}</figure>;
  return (
    <div className="post-table"><table>
      <thead><tr>{b.head.map((c, k) => <th key={k}><Inline text={c} /></th>)}</tr></thead>
      <tbody>{b.rows.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}><Inline text={c} /></td>)}</tr>)}</tbody>
    </table></div>
  );
};

export default function BlogPost({ params }: { params: { slug: string } }) {
  const p = getPost(params.slug);
  if (!p) notFound();
  const path = postEncodedPath(p);
  const hero = postImage(p);
  const heroAlt = p.sections.flatMap((s) => s.blocks).find((b): b is { img: string; alt: string } => 'img' in b && b.img === hero)?.alt || p.title;
  const others = getPosts().filter((x) => x.slug !== p.slug).slice(0, 6);
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '전체 글', path: '/blog/' }, { name: p.title, path }]),
        articleJsonLd({ title: p.title, description: p.description, path, image: `/og/${encodeURIComponent(`blog-${p.slug}`)}.jpg`, date: p.date }),
      ]} />
      <section className="hero kw">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <nav className="crumbs" aria-label="경로"><Link href="/">홈</Link><span>/</span><Link href="/blog/">전체 글</Link></nav>
            <h1 className="hero-title post-title"><span><i>{p.title}</i></span></h1>
            <p className="hero-lead">{p.description}</p>
            <p className="post-by">{BRAND} · <time dateTime={p.date}>{p.date.replace(/-/g, '.')}</time></p>
            <Cta />
          </div>
          <figure className="hero-figure">
            <img src={hero} alt={heroAlt} />
            <figcaption>{BRAND} 사진</figcaption>
          </figure>
        </div>
      </section>

      <section className="sec">
        <div className="wrap x-grid">
          <article className="x-article post">
            {p.sections.map((s, i) => (
              <section key={i}>
                <h2>{s.h}</h2>
                {s.blocks.map((b, j) => <Body key={j} b={b} hero={hero} />)}
              </section>
            ))}
          </article>
          <aside className="x-side">
            <h3>바로 확인</h3>
            <dl>
              <div><dt>본점</dt><dd>{BUSINESS.address}</dd></div>
              <div><dt>찾아오는 길</dt><dd>{BUSINESS.directions}</dd></div>
            </dl>
            <a className="btn-kakao" href={CONTACT.kakao} target="_blank" rel="noopener noreferrer">카카오톡으로 사진 보내기</a>
            <a className="link" href={tel}>전화 {CONTACT.phone}</a>
            <Link className="link" href="/">{BRAND} 홈페이지</Link>
          </aside>
        </div>
      </section>

      <section className="sec tint">
        <div className="wrap x-related">
          {others.length > 0 && <div><h3>다른 글</h3><ul>{others.map((x) => <li key={x.slug}><Link href={postPath(x)}>{x.title}</Link></li>)}</ul></div>}
          <div><h3>{BRAND} 홈페이지</h3><ul>
            <li><Link href="/">두피문신·SMP 시술 부위와 과정</Link></li>
            <li><Link href="/area/">광주·전남·전북 지역별 두피문신</Link></li>
            <li><Link href="/about/">{BRAND} 소개</Link></li>
            <li><Link href="/blog/">전체 글 목록</Link></li>
          </ul></div>
        </div>
      </section>

      <section className="closing">
        <div className="wrap"><div className="closing-box" data-reveal>
          <h2>지금 상태부터 보여 주세요</h2>
          <p>사진을 보내주시면 시술이 맞는지부터 말씀드립니다. 전화 {CONTACT.phone}</p>
          <Cta dark />
          <p className="disc">{DISCLAIMER}</p>
        </div></div>
      </section>
    </main>
  );
}
