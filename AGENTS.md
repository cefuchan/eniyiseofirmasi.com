# AGENTS.md — eniyiseofirmasi.com

## Workspace (most important rule)
- This repository root IS the project and the published site (GitHub Pages serves the `main` branch root as-is, no build step; `CNAME` and `.nojekyll` must stay in the repo root).
- Edit files in place. NEVER create a new project, a new top-level folder or a copy of the site.
- Scratch scripts go outside the repo (or in a git-ignored folder), never committed into the site.
- Work on a branch and open a PR; do not push directly to main.
- At the end of every task, list every file you created or changed (paths relative to the repo root).

## What this is
Static Turkish website for "eniyiseofirması" (domain eniyiseofirmasi.com), an SEO and GEO studio under the caferihsan.co brand. Plain HTML/CSS/JS, no framework, no build step.

## Structure
- Every page is `<folder>/index.html` (e.g. `hizmetler/teknik-seo/index.html`). 404 page: `404.html`.
- Shared files: `assets/site.css`, `assets/site.js`. Home page (`index.html`) also has its own inline CSS and a three.js 3D symbol.
- `sitemap.xml`, `robots.txt` at the root.
- Reference template for any new subpage: `hizmetler/teknik-seo/index.html` (copy its `<head>` pattern, `<header>` nav, mobile `#menu`, `.cta-band` and `<footer class="site-footer">` exactly).

## Rules for every page
- `<html lang="tr">`, inline script adding class `js` to `<html>`, unique `<title>` (≤60 chars), unique meta description (120–160 chars), canonical `https://eniyiseofirmasi.com/<path>/`, Open Graph + Twitter tags, theme-color `#0F1115`, favicon links.
- Asset paths are RELATIVE to the page (`assets/…` on the home page, `../assets/…` one level deep, `../../assets/…` two levels deep). Internal page links are ROOT-relative with a trailing slash (`/hizmetler/teknik-seo/`).
- `<body class="sub">` on subpages. Exactly one `<h1>`. Breadcrumb (`nav.breadcrumb`) + BreadcrumbList JSON-LD on subpages.
- JSON-LD must be valid JSON. Organization is always referenced as `{"@id":"https://eniyiseofirmasi.com/#org"}` (defined once per page in the shared site JSON-LD graph). Website: `{"@id":"https://eniyiseofirmasi.com/#website"}`.
- Nav current page: `aria-current="location"` on the matching top-level nav link (Hizmetler for service and sector pages, Blog for blog posts).
- Use only classes that exist in `assets/site.css`: `.container .page-hero .breadcrumb .eyebrow .lead .actions .section .section--mist .section--dark .section-head .btn .btn--primary .btn--ghost .card .grid-cards .svc-card .checks .steps .faq .callout .cta-band .prose .chip`. Section headings go in `<header class="section-head"><h2>…</h2></header>`.

## When adding a page
1. Create `<path>/index.html` from the reference template.
2. Add it to `sitemap.xml` (absolute URL, trailing slash, `<lastmod>` = today).
3. Link to it from at least 2 relevant existing pages (not only the footer).
4. Blog posts: add a `.post-card` to `blog/index.html` and to the Blog JSON-LD `blogPost` list.

## Home page 3D symbol
- `index.html` has a scroll-driven 3D flight with ONE keyframe per `<section>` inside `<main>` (desktop and mobile arrays). If you add or remove a section in `<main>`, update both keyframe arrays so counts match, and place the symbol where it does not cover text. Do not change the 3D otherwise unless asked.

## Brand and copy
- Colors: Ink #0F1115, Paper #F5F4EF, Lime #C8F05A (never as text on light backgrounds), Blue #2F4BFF, Slate #5B606B, Mist #E4E2DA. Fonts: Space Grotesk (headings), Inter (body), JetBrains Mono (labels).
- Slogan: "Birinci sayfa yetmez. Birinci sıra." Approach: "Ölç, düzelt, kanıtla."
- Turkish copy: clear, calm, confident, educational, "siz" form, short sentences, correct Turkish characters.
- NEVER invent statistics, percentages, studies, prices, client names, testimonials, reviews or guarantees. If a fact is missing, write a `[BRACKETED PLACEHOLDER]` and report it.
- Intentional example placeholders that must stay: `[DEĞER]`, `[ANAHTAR KELİME]`, `[KLİNİK ADI]`, `[İLÇE]`.

## Before you finish any task
- Check: no broken internal links, every JSON-LD block parses, title/description lengths, one H1, sitemap matches pages.
- Do not delete files. If something should be removed, tell me.

## Subpage 3D symbol
- assets/mark3d.js exports mountHeroMark(canvas) and auto-mounts canvas.hero-mark as the first child of .page-hero.
- Include the home page three@0.160.0 jsDelivr import map before the module script. Use the page-relative assets/mark3d.js path, or /assets/mark3d.js on 404.html.
- The module manages local sizing, card-corner placement, idle startup, visibility pauses and reduced motion. Shared CSS hides it below 960px.
- Exclude the home page, /kvkk-aydinlatma-metni/, /gizlilik-politikasi/ and individual /blog/<slug>/ posts. Keep the home page symbol independent.

## Blog post template
- New posts must copy the structure, order and blog-only classes from /blog/seo-hatalari/index.html. Keep a centered 760px text column.
- Include header and dated author metadata, dedicated 1200×630 cover, expert review, short answer, intro, numbered TOC, illustrated body and table, notes, FAQ, conclusion and CTA, references accordion, update strip, three related cards and author box.
- Match visible FAQ answers to FAQPage. Keep BreadcrumbList and BlogPosting with original publication date, current modification date, Person author, cover image and verified reference URLs in citation.
- Use assets/blog/<slug>.png for featured, social and listing images. Preserve existing text when migrating posts and update sitemap lastmod. Mark unverified or out-of-scope reference URLs as [URL KONTROL ET].


## KALICI KURALLAR — Ankara SEO çalışması
- Mevcut tasarım sistemini, sınıfları ve bileşenleri kullan. Yeni renk, font veya kütüphane ekleme.
- Tüm metinler doğal ve doğru Türkçe olacak (ç, ğ, ı, İ, ö, ş, ü eksiksiz). URL slug'larında Türkçe karakter kullanma.
- Uydurma yorum, puan, müşteri sayısı, istatistik, ödül veya adres yazma. Schema'ya AggregateRating ya da Review ekleme.
- Fiziksel adres ekleme. Konum bilgisi "Ankara merkezli, Türkiye geneli çevrimiçi hizmet" şeklinde verilecek.
- İlçe bazlı ince "doorway" sayfaları açma (ör. /cankaya-seo/). Yalnızca bu görevde istenen şehir sayfaları açılacak.
- Her sayfada tek H1 olacak. Benzersiz <title> (≤60 karakter) ve meta description (140–160 karakter) olacak. Self-referencing canonical, og:title, og:description ve og:url bulunacak.
- Yeni veya değişen her sayfa sitemap.xml'de olacak ve <lastmod> güncellenecek.
- Bir bilgiyi bilmiyorsan uydurma. "TODO(İhsan): ..." notu bırak ve PR açıklamasında listele.

Bu görevde yukarıdaki 140–160 karakter açıklama sınırı ve TODO(İhsan) biçimi önceliklidir. Mevcut İngilizce sayfaların dili korunur. 404 hata sayfaları noindex olarak kalır ve sitemap dışında tutulur. Organization ve WebSite tanımları her sayfada tek ortak JSON-LD bloğunda yer alır.
