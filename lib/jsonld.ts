import { SITE_URL, UPDATED, BRAND, CONTACT, BUSINESS, REVIEWS } from './site';

export const businessJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'BeautySalon',
  '@id': `${SITE_URL}/#business`,
  name: BRAND,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/images/designer.webp`,
  telephone: CONTACT.phone,
  founder: BUSINESS.ceo,
  address: { '@type': 'PostalAddress', addressCountry: 'KR', addressRegion: '광주광역시', addressLocality: '서구', streetAddress: '송풍로7번길 16-6 지하 1층' },
  sameAs: [CONTACT.instagram, CONTACT.blog, CONTACT.place],
  aggregateRating: { '@type': 'AggregateRating', ratingValue: REVIEWS.rating, reviewCount: REVIEWS.count },
});

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
});

export const faqJsonLd = (faqs: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const serviceJsonLd = (o: { name: string; description: string; path: string; area: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  serviceType: o.name,
  description: o.description,
  url: `${SITE_URL}${o.path}`,
  areaServed: { '@type': 'Place', name: o.area },
  provider: { '@id': `${SITE_URL}/#business` }, dateModified: UPDATED,
});

// 블로그 글(BlogPosting) — 작성자·발행처는 업체(레이아웃의 BeautySalon @id)
export const articleJsonLd = (o: { title: string; description: string; path: string; image: string; date: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: o.title, description: o.description, image: `${SITE_URL}${o.image}`, datePublished: o.date, dateModified: o.date, inLanguage: 'ko',
  mainEntityOfPage: `${SITE_URL}${o.path}`, author: { '@type': 'Organization', '@id': `${SITE_URL}/#business`, name: BRAND }, publisher: { '@id': `${SITE_URL}/#business` },
});

// 캐러셀용 ItemList — path는 인코딩된 경로(pageEncodedPath). image(그 페이지 og 사진)는 필수 — 네이버 검색 결과 썸네일 카드 줄 조건
export const itemListJsonLd = (items: { name: string; path: string; image?: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${it.path}`, name: it.name, ...(it.image ? { image: `${SITE_URL}${it.image}` } : {}) })),
});
