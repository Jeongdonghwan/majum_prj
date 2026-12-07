#!/usr/bin/env bash
# 사용법: bash scripts/deploy_blog.sh https://maumsmp.co.kr https://blog.maumsmp.co.kr   (NO_PUSH=1 이면 빌드·점검만, BUILD_DATE=YYYY-MM-DD 로 공개일 기준 바꿈)
# 서브도메인 블로그(blog.maumsmp.co.kr) 빌드 → deploy-blog 브랜치. 글은 content/webblog/*.md (date 가 오늘 이하인 것만 나간다).
# 서버 갱신: cd /var/www/majum_prj_blog && git fetch -q --depth 1 origin deploy-blog && git reset -q --hard origin/deploy-blog
set -euo pipefail
MAIN=${1:?본 도메인 주소}; BLOG=${2:?블로그 주소}
cd "$(dirname "$0")/.."
WEBBLOG=1 python -I scripts/make_og.py > /dev/null
rm -rf ./out
WEBBLOG=1 OPEN_WAVE=${OPEN_WAVE:-4} SITE_URL=$BLOG npx next build
python -I scripts/webblog_out.py out "$MAIN" "$BLOG"
python -I scripts/rss_posts.py out
grep -q "$BLOG/blog/" out/sitemap.xml || { echo "sitemap에 블로그 주소가 없음"; exit 1; }
[ "${NO_PUSH:-}" = 1 ] && { echo "NO_PUSH=1 — 올리지 않음"; exit 0; }
REMOTE=$(git remote get-url origin)
cd out
git init -q -b deploy-blog && git add -A
git -c user.name="$(git -C .. config user.name)" -c user.email="$(git -C .. config user.email)" commit -q -m "deploy-blog: $(date +%F)"
git push -q -f "$REMOTE" deploy-blog
rm -rf ./.git
echo "deploy-blog 브랜치 갱신 완료: 글 $(ls blog | wc -l)편"
