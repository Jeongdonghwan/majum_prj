// 블로그 전체 글 목록 — WEBBLOG=1 빌드에서만 쪽이 된다(next.config.js pageExtensions). 본 사이트 빌드에는 /blog/ 가 없다.
import type { Metadata } from 'next';
import Link from 'next/link';
import { BRAND } from '../../lib/site';
import { getPosts, postEncodedPath, postImage, blogMeta } from '../../lib/blog';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { Cta, JsonLd, PostList } from '../../components/Common';

const title = '광주·전주·순천·목포 두피문신·SMP·헤어라인문신 | 마음에점을찍다';
const description = '광주·전주·순천·목포·여수·군산·익산·나주 두피문신·SMP·헤어라인문신·두피문신가격·정수리문신 전체 글. 광주 풍암동 마음에점을찍다';
const m = blogMeta('blog', `${BRAND} 두피문신·SMP 전체 글`);
export const metadata: Metadata = {
  title, description, alternates: { canonical: '/blog/', types: m.rss },
  openGraph: { type: 'website', siteName: BRAND, locale: 'ko_KR', title, description, url: '/blog/', images: m.images },
  twitter: m.twitter,
};

export default function BlogIndex() {
  const posts = getPosts();
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '전체 글', path: '/blog/' }]),
        itemListJsonLd(posts.map((p) => ({ name: p.title, path: postEncodedPath(p), image: postImage(p) }))),
      ]} />
      <section className="sec">
        <div className="wrap">
          <nav className="crumbs" aria-label="경로"><Link href="/">홈</Link><span>/</span>전체 글</nav>
          <h1 className="page-h1">두피문신·SMP 전체 글</h1>
          <p className="head-sub">광주 서구 풍암동 {BRAND}가 상담 때 자주 듣는 질문에 글로 답합니다. 새 글이 위에 옵니다.</p>
          <h2 style={{ fontSize: '1.15rem', margin: '28px 0 12px' }}>광주 두피문신·SMP 글 {posts.length}편</h2>
          <PostList posts={posts} />
          <Cta />
        </div>
      </section>
    </main>
  );
}

