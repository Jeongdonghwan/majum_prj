/** @type {import('next').NextConfig} */
module.exports = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  // 블로그 화면(app/blog/**/page.blog.tsx)은 WEBBLOG=1(blog.maumsmp.co.kr, scripts/deploy_blog.sh) 빌드에서만 쪽이 된다 — 본 사이트에는 /blog/ 가 없다
  pageExtensions: process.env.WEBBLOG ? ['blog.tsx', 'tsx', 'ts', 'jsx', 'js'] : ['tsx', 'ts', 'jsx', 'js'],
};
