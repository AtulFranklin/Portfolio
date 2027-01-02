# builds the blog pages: assets/maintenance/blog/<post>/post.md -> blog/<post>/index.html
import json
import math
import re
from datetime import date

from content import CONTENT, ROOT, esc, fail, warn
from markdown import Markdown, plain

POSTS = CONTENT / "blog"
OUT = ROOT / "blog"
SITEMAP = ROOT / "sitemap.xml"

NAME = "Atul Abraham"
FULL_NAME = "Atul Franklin Abraham"
BLOG_LEAD = "Notes on things I build as well as my other hobbies."
FIELDS = ("title", "date", "summary", "tags", "draft")
MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
SLUG = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")


# ---- posts ----

def parse_post(folder):
    """Header fields and markdown lines of a post, None for a draft."""
    path = folder / "post.md"
    lines = path.read_text(encoding="utf-8-sig").splitlines()
    if "---" not in [line.strip() for line in lines]:
        fail(path, "needs a --- line between the header and the post")
    divider = next(i for i, line in enumerate(lines) if line.strip() == "---")

    meta, key = {}, None
    for line in (line.strip() for line in lines[:divider]):
        if not line or line.startswith("#"):
            continue
        field = re.match(r"([a-z]+)\s*:\s*(.*)$", line, re.I)
        if field and field.group(1).lower() in FIELDS:
            key = field.group(1).lower()
            meta[key] = field.group(2).strip()
        elif key:
            meta[key] = f"{meta[key]} {line}".strip()

    if meta.get("draft", "").lower() in ("yes", "y", "true", "1"):
        return None
    if not SLUG.fullmatch(folder.name):
        fail(path, "the folder name must be lowercase letters, numbers and hyphens")
    if not meta.get("title"):
        fail(path, '"title:" is empty')
    try:
        day = date.fromisoformat(meta.get("date", ""))
    except ValueError:
        fail(path, '"date:" must look like 2026-11-01')
    return {
        "slug": folder.name,
        "folder": folder,
        "title": meta["title"],
        "date": day,
        "summary": meta.get("summary", ""),
        "tags": [tag.strip() for tag in meta.get("tags", "").split(",") if tag.strip()],
        "body": lines[divider + 1 :],
    }


def load_posts():
    """Published posts, newest first."""
    folders = [path.parent for path in sorted(POSTS.glob("*/post.md")) if not path.parent.name.startswith(("_", "."))]
    posts = [post for post in map(parse_post, folders) if post]
    return sorted(posts, key=lambda post: (-post["date"].toordinal(), post["slug"]))


def nice_date(d):
    return f"{MONTHS[d.month - 1]} {d.day}, {d.year}"


def read_minutes(lines):
    words = len(re.findall(r"[\w'-]+", "\n".join(lines)))
    return max(1, math.ceil(words / 200))


def tags_html(tags, box="ul", item="li"):
    if not tags:
        return ""
    pills = "".join(f'<{item} class="pill mono">{esc(t)}</{item}>' for t in tags)
    label = ' aria-label="Tags"' if box == "ul" else ""
    return f'<{box} class="post-tags"{label}>{pills}</{box}>'


def ld_json(data):
    s = json.dumps(data, ensure_ascii=False, indent=2)
    return s.replace("</", "<\\/").replace("\n", "\n  ")


# ---- page shell ----

def page(c, title, desc, url, og_type, image, ld, main, current, scripts="", extra_meta=""):
    nav_cur = ' aria-current="page"' if current == "page" else ' aria-current="true"'
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>{esc(title)}</title>
  <meta name="description" content="{esc(desc)}" />
  <meta name="author" content="{FULL_NAME}" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="{esc(url)}" />
  <meta name="theme-color" content="#0A0C10" />
  <meta name="color-scheme" content="dark" />
  <!-- stop dark reader recolouring -->
  <meta name="darkreader-lock" />
  <meta property="og:type" content="{og_type}" />
  <meta property="og:site_name" content="{NAME}" />
  <meta property="og:url" content="{esc(url)}" />
  <meta property="og:title" content="{esc(title)}" />
  <meta property="og:description" content="{esc(desc)}" />
  <meta property="og:image" content="{esc(image)}" />
{extra_meta}  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="{esc(title)}" />
  <meta name="twitter:description" content="{esc(desc)}" />
  <meta name="twitter:image" content="{esc(image)}" />
  <!-- icons -->
  <link rel="icon" href="/favicon-96.png?v=2" type="image/png" sizes="96x96" />
  <link rel="icon" href="/favicon-48.png?v=2" type="image/png" sizes="48x48" />
  <link rel="icon" href="/favicon.ico?v=2" sizes="16x16 32x32 48x48" />
  <link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2" sizes="180x180" />
  <link rel="manifest" href="/site.webmanifest?v=2" />
  <!-- structured data -->
  <script type="application/ld+json">
  {ld_json(ld)}
  </script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/css/base.css" />
  <link rel="stylesheet" href="/css/blog.css" />
{scripts}</head>
<body class="blog-page">
  <a class="skip" href="#main">Skip to content</a>

  <!-- top bar -->
  <header class="topbar topbar-blog" id="top">
    <a class="brand" href="/" aria-label="{NAME}, home">
      <span class="brand-name">{NAME}</span>
      <span class="brand-meta mono">{esc(c["place"])}</span>
    </a>
    <nav class="topnav" aria-label="Main">
      <a class="nav-home" href="/"><span aria-hidden="true">← </span>Home</a>
      <a href="/#projects">Projects</a>
      <a href="/#about">About</a>
      <a class="nav-on" href="/blog/"{nav_cur}>Blog</a>
      <a class="btn btn-secondary btn-sm" href="{esc(c["resume"])}" target="_blank" rel="noopener">Résumé</a>
    </nav>
  </header>

  <main id="main" tabindex="-1">
{main}
  </main>

  <footer class="footer">
    <div class="wrap footer-row">
      <span>{FULL_NAME} · {esc(c["place"])}</span>
      <a href="#top">Back to top ↑</a>
    </div>
  </footer>
</body>
</html>
"""


def person(c):
    return {"@type": "Person", "@id": f"{c['base']}/#person", "name": NAME, "url": f"{c['base']}/"}


def row_html(p, level="h2"):
    return f"""      <li>
        <a class="post-row" href="/blog/{p['slug']}/">
          <span class="post-row-date mono" data-nosnippet>{nice_date(p['date'])}</span>
          <div class="post-row-main">
            <{level} class="post-row-title">{esc(p['title'])}</{level}>
            <p class="post-row-summary">{esc(p['summary'])}</p>
            {tags_html(p['tags'], "div", "span")}
          </div>
          <span class="post-row-go" aria-hidden="true">→</span>
        </a>
      </li>"""


def build_index(c, posts):
    url = f"{c['base']}/blog/"
    if posts:
        rows = "\n".join(row_html(p) for p in posts)
        listing = f'    <ol class="post-list" aria-label="Posts">\n{rows}\n    </ol>'
    else:
        listing = '    <p class="post-empty">No posts yet.</p>'
    main = f"""    <div class="blog-wrap">
      <header class="blog-head">
        <p class="num mono">Blog</p>
        <h1 class="blog-title">Blog.</h1>
        <p class="blog-lead">{esc(BLOG_LEAD)}</p>
      </header>
{listing}
    </div>"""
    ld = {
        "@context": "https://schema.org",
        "@type": "Blog",
        "@id": f"{url}#blog",
        "url": url,
        "name": f"{NAME} - Blog",
        "description": BLOG_LEAD,
        "inLanguage": "en",
        "isPartOf": {"@id": f"{c['base']}/#website"},
        "author": person(c),
        "publisher": person(c),
        "blogPost": [{"@type": "BlogPosting", "@id": f"{url}{p['slug']}/#post", "headline": p["title"],
                      "url": f"{url}{p['slug']}/"} for p in posts],
    }
    return page(c, f"Blog - {NAME}", f"{NAME}'s blog. {BLOG_LEAD}", url, "website", c["photo"], ld, main, "page")


def build_post(c, p, posts):
    url = f"{c['base']}/blog/{p['slug']}/"
    md = Markdown(p["folder"], c["domain"])
    body = md.blocks(p["body"])
    summary = p["summary"] or plain(re.sub(r"</p>.*", "", body, flags=re.S))[:160].strip()
    image = c["photo"]
    if md.images:
        first = md.images[0]
        image = first if re.match(r"^https?:", first) else (
            f"{c['base']}{first}" if first.startswith("/") else f"{url}{first}")
    others = [o for o in posts if o["slug"] != p["slug"]][:3]
    if others:
        more = "\n".join(row_html(o, "h3") for o in others)
        more = f"""      <section class="more" aria-labelledby="more-h">
        <h2 class="more-h mono" id="more-h">More posts</h2>
        <ol class="post-list post-list-sm">
{more}
        </ol>
        <a class="btn btn-secondary" href="/blog/">All posts <span aria-hidden="true">→</span></a>
      </section>"""
    else:
        more = """      <section class="more">
        <a class="btn btn-secondary" href="/blog/">More posts <span aria-hidden="true">→</span></a>
      </section>"""
    main = f"""    <article class="post">
      <header class="post-head">
        <a class="back mono" href="/blog/"><span aria-hidden="true">← </span>All posts</a>
        <h1 class="post-title">{esc(p['title'])}</h1>
        <p class="post-meta mono"><span data-nosnippet>{nice_date(p['date'])}</span><span class="sep" aria-hidden="true">·</span><span>{read_minutes(p['body'])} min read</span></p>
        {tags_html(p['tags'])}
      </header>
      <div class="prose">
{body}
      </div>
    </article>
    <div class="post-end">
{more}
    </div>"""
    ld = {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        "@id": f"{url}#post",
        "headline": p["title"],
        "description": summary,
        "url": url,
        "mainEntityOfPage": url,
        "image": image,
        "inLanguage": "en",
        "isPartOf": {"@id": f"{c['base']}/blog/#blog"},
        "author": person(c),
        "publisher": person(c),
        "keywords": ", ".join(p["tags"]),
    }
    if not p["tags"]:
        del ld["keywords"]
    extra = "".join(f'  <meta property="article:tag" content="{esc(t)}" />\n' for t in p["tags"])
    scripts = '  <script type="module" src="/js/blog.js"></script>\n'
    html_ = page(c, f"{p['title']} - {NAME}", summary, url, "article", image, ld, main, "true", scripts, extra)
    return html_, md.copies


# ---- sitemap ----

def sitemap_xml(c, posts):
    """Replace the blog entries of the sitemap, keep the rest."""
    def entry(path, day):
        return f"  <url>\n    <loc>{c['base']}/blog/{path}</loc>\n    <lastmod>{day.isoformat()}</lastmod>\n  </url>\n"

    entries = [entry("", posts[0]["date"])] if posts else []
    entries += [entry(f"{post['slug']}/", post["date"]) for post in posts]
    blog_entry = re.compile(r"[ \t]*<url>\s*<loc>[^<]+/blog/[^<]*</loc>.*?</url>\n", re.S)
    other = blog_entry.sub("", SITEMAP.read_text(encoding="utf-8"))
    return other.replace("</urlset>", "".join(entries) + "</urlset>")


# ---- build ----

def build_blog(site):
    """Every file of the blog as {path: text or bytes}."""
    base = f"https://{site['domain']}"
    resume = site["contact"]["resume"]
    c = {
        "domain": site["domain"],
        "base": base,
        "place": site["location"]["place"],
        "resume": resume if "://" in resume else "/" + resume.lstrip("/"),
        "photo": f"{base}/assets/photo.jpg",
    }
    posts = load_posts()
    files = {OUT / "index.html": build_index(c, posts), SITEMAP: sitemap_xml(c, posts)}
    for post in posts:
        folder = OUT / post["slug"]
        files[folder / "index.html"], images = build_post(c, post, posts)
        for name in images:
            files[folder / name] = (post["folder"] / name).read_bytes()

    live = {post["slug"] for post in posts}
    for folder in OUT.iterdir():
        if folder.is_dir() and folder.name not in live:
            warn(folder, "is not a post any more, delete that folder by hand")
    return files
