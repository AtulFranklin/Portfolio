# builds the content blocks of index.html from the text files
import colorsys
import json
import re
from calendar import month_name
from string import Template
from urllib.parse import quote

from content import ROOT, esc, fail

NAME = "Atul Abraham"
FULL_NAME = "Atul Franklin Abraham"

INDEX = ROOT / "index.html"
PROJECTS_DATA = ROOT / "js/projects-data.js"
RETRO_TEMPLATE = ROOT / "tools/templates/retro.html"

NEW_TAB = 'target="_blank" rel="noopener"'


def icon(name):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#{name}" /></svg>'


def lines(items):
    return "\n".join(items)


def count_projects(number):
    return f"{number} project" + ("" if number == 1 else "s")


# ---- top bar + hero ----

def location_html(location):
    place, lat, lon = esc(location["place"]), esc(location["lat"]), esc(location["lon"])
    return f"""
<span class="brand-meta mono">{place}</span>
<span class="brand-wx mono" data-weather data-place="{place}" data-lat="{lat}" data-lon="{lon}" data-nosnippet></span>"""


def resume_button(contact):
    return f"""
<a class="btn btn-secondary btn-sm" data-resume href="{esc(contact["resume"])}" {NEW_TAB}>Résumé</a>"""


def hero_html(hero):
    kicker = hero.get("kicker")
    return f"""
<h1 class="hero-title">{esc(hero["title"])}</h1>
<p class="hero-tagline">{esc(hero["tagline"])}</p>
{f'<p class="mono hero-kicker">{esc(kicker)}</p>' if kicker else ""}"""


# ---- projects ----

def cloth_colors(color):
    """Hue and saturation of the book cloth, a muted version of the accent color."""
    digits = color.lstrip("#")
    if len(digits) == 3:
        digits = "".join(digit * 2 for digit in digits)
    red, green, blue = (int(digits[i : i + 2], 16) / 255 for i in (0, 2, 4))
    hue, _, saturation = colorsys.rgb_to_hls(red, green, blue)
    muted = min(0.46, max(0.2, saturation * 0.5))
    return f"--bk-hue: {hue * 360:.1f}; --bk-sat: {muted * 100:.1f}%"


def year_span(projects):
    years = sorted(project["year"] for project in projects if re.fullmatch(r"\d{4}", project["year"]))
    if not years:
        return ""
    return years[0] if years[0] == years[-1] else f"{years[0]}-{years[-1]}"


def add_book_details(books):
    """Values shown on a book that come from its projects and color."""
    spines = (0, 1, 2, 1, 0)  # spine styles, .bk-v0 to .bk-v2
    for index, book in enumerate(books):
        book["cloth"] = cloth_colors(book["color"])
        book["spine"] = spines[index % len(spines)]
        book["count"] = count_projects(len(book["projects"]))
        book["years"] = year_span(book["projects"])


def spine_html(book):
    years = f"<span>{esc(book['years'])}</span>" if book["years"] else ""
    return f"""<span class="bk-cap"><i></i><i></i></span>
<svg class="bk-emb" viewBox="0 0 24 24"><use href="#book-{book["icon"]}" /></svg>
<span class="bk-label"><span class="bk-title">{esc(book["title"])}</span></span>
<span class="bk-meta"><span>{book["count"]}</span>{years}</span>
<span class="bk-cap"><i></i><i></i></span>"""


def book_pile_html(books):
    return lines(
        f"""
<div class="bk-item bk-cloth" role="listitem" style="{book["cloth"]}; --bk-n: {min(len(book["projects"]), 7)}; z-index: {len(books) - index}">
<button type="button" class="bk-book" data-book="{esc(book["id"])}" aria-label="Open {esc(book["title"])} - {book["count"]}">
<span class="bk-top" aria-hidden="true"></span>
<span class="bk-end" aria-hidden="true"></span>
<span class="bk-spine bk-v{book["spine"]}" aria-hidden="true">
{spine_html(book)}
</span>
</button>
</div>"""
        for index, book in enumerate(books)
    )


def projects_data_js(books):
    keep = ("id", "title", "icon", "cloth", "spine", "count", "years", "projects")
    data = [{key: book[key] for key in keep} for book in books]
    return (
        "// written by tools/build.py from assets/maintenance/projects, edit the text files instead\n"
        f"export const books = {json.dumps(data, ensure_ascii=False, indent=2)};\n"
    )


# ---- why hire me, the retro computer ----

def document_name(title):
    return (re.sub(r"[^a-z0-9]+", "_", title.lower()).strip("_") or "why_hire_atul") + ".doc"


def why_heading(title):
    return title if title[-1] in "?!." else title + "."


def retro_html(why, about, contact, location):
    name = document_name(why["title"])
    reasons = lines(
        f'<h4 class="rt-doc-h">{esc(reason.get("heading") or reason.get("label", ""))}</h4>\n'
        f'<p class="rt-doc-p">{esc(reason["text"])}</p>'
        for reason in why["reasons"]
    )
    all_text = " ".join([about["lead"]] + [f'{reason.get("heading", "")} {reason["text"]}' for reason in why["reasons"]])
    return Template(RETRO_TEMPLATE.read_text(encoding="utf-8")).substitute(
        doc_name=name,
        doc_label=name.replace("_", "_<wbr>"),
        title=esc(why["title"]),
        lead=esc(about["lead"]),
        reasons=reasons,
        note=f'<p class="rt-doc-p rt-doc-note">{esc(why["note"])}</p>' if why["note"] else "",
        words=len(all_text.split()) + len(why["reasons"]) + 40,
        email=esc(contact["email"]),
        resume=esc(contact["resume"]),
        place=esc(location["place"]),
        name=NAME,
    )


# ---- about + experience ----

def about_body_html(about):
    return f"""
<p class="about-lead">{esc(about["lead"])}</p>
{paragraphs_html(about)}
{roles_html(about)}"""


def paragraphs_html(about):
    return lines(f"<p>{esc(text)}</p>" for text in about["paragraphs"])


def roles_html(about):
    roles = "".join(f'<span class="role">{esc(role)}</span>' for role in about["roles"])
    return f'<div class="roles">{roles}</div>'


def portrait_html(about):
    return f"""
<img src="{esc(about["photo"])}" alt="Portrait of {NAME}" width="1000" height="1218" loading="lazy" />"""


def long_dates(dates):
    """ "Mar 2025 - Sep 2025" becomes ("March 2025", "September 2025"), the end is empty for "present". """
    months = {name[:3].lower(): name for name in month_name if name}
    month_year = r"([A-Za-z]{3,9})\.?\s+(\d{4})"
    match = re.fullmatch(rf"{month_year}\s*(?:-|to)\s*(?:{month_year}|present|now|current|today)", dates.strip(), re.I)
    if not match:
        return "", ""
    start_month, start_year, end_month, end_year = match.groups()
    start = f"{months.get(start_month[:3].lower(), start_month)} {start_year}"
    end = f"{months.get(end_month[:3].lower(), end_month)} {end_year}" if end_month else ""
    return start, end


def employment_sentence(job):
    """ "has been employed by X from March 2025 to September 2025 in the position of Y." """
    start, end = long_dates(job.get("dates", ""))
    sentence = f'{esc(job.get("intro") or "has been employed by")} <strong>{esc(job["org"])}</strong>'
    if start and end:
        sentence += f" from <strong>{start}</strong> to <strong>{end}</strong>"
    elif start:
        sentence += f" since <strong>{start}</strong>"
    elif job.get("dates"):
        sentence += f' ({esc(job["dates"])})'
    if job.get("role"):
        sentence += f' in the position of <strong>{esc(job["role"])}</strong>'
    return sentence + "."


def experience_html(jobs):
    """Framed certificates. Phones show the xcert-phone lines instead of the sentence, name and seal."""
    return lines(
        f"""
<li class="xcert reveal">
<article class="xcert-frame" aria-labelledby="job-{number}">
<div class="xcert-mat">
<div class="xcert-paper">
<div class="xcert-in">
<div class="xcert-phone">
<span class="dates mono">{esc(job.get("dates", ""))}</span>
<span class="place mono">{esc(job.get("place", ""))}</span>
</div>
<h4 class="xcert-org" id="job-{number}">{esc(job["org"])}</h4>
<p class="xcert-phone role-name">{esc(job.get("role", ""))}</p>
<p class="xcert-name">{FULL_NAME}</p>
<p class="xcert-text">{employment_sentence(job)}</p>
<ul class="xcert-points" aria-label="Responsibilities">
{lines(f"<li>{esc(point)}</li>" for point in job.get("points", []))}
</ul>
<footer class="xcert-foot">
<p class="xcert-place"><span class="k">Location</span><span class="bar" aria-hidden="true">|</span>{esc(job.get("place", ""))}</p>
<img class="xcert-seal" src="assets/certificates/seal.webp" alt="" width="100" height="100" />
</footer>
</div>
</div>
</div>
</article>
</li>"""
        for number, job in enumerate(jobs, start=1)
    )


# ---- education, skills, certifications ----

def education_html(schools):
    corners = lines(
        f'<img class="ecert-corner {corner}" src="assets/certificates/corner.webp" alt="" width="120" height="120" />'
        for corner in ("tl", "tr", "bl", "br")
    )
    separator = '<span class="ecert-sep" aria-hidden="true"></span>'
    return lines(
        f"""
<article class="ecert reveal" aria-labelledby="school-{number}">
<div class="ecert-paper">
<span class="ecert-rule" aria-hidden="true"></span>
{corners}
<div class="ecert-body">
<h3 class="ecert-school" id="school-{number}">{esc(school["school"])}</h3>
<p class="ecert-name">{FULL_NAME}</p>
<p class="ecert-degree">{esc(school.get("degree", ""))}</p>
<p class="ecert-meta">{separator.join(f"<span>{esc(school[key])}</span>" for key in ("dates", "place") if school.get(key))}</p>
<img class="ecert-laurel" src="assets/certificates/laurel.webp" alt="" width="100" height="96" />
</div>
</div>
</article>"""
        for number, school in enumerate(schools, start=1)
    )


def skills_html(rows):
    return lines(f"\n<div>\n<dt>{esc(category)}</dt>\n<dd>{esc(items)}</dd>\n</div>" for category, items in rows)


def certifications_html(certifications):
    def row(certification):
        issuer = certification.get("issuer")
        by = f'<span class="by">{esc(issuer)}</span>' if issuer else ""
        return f"""
<li>
<span>{esc(certification["name"])}{by}</span>
<span class="when mono">{esc(certification.get("date", ""))}</span>
</li>"""

    return lines(row(certification) for certification in certifications)


# ---- contact ----

def terminal_heading(contact):
    """Headline as terminal lines, js/contact.js types it word by word."""
    def line(text, accent=""):
        words = " ".join(f'<span class="tw">{esc(word)}</span>' for word in text.split())
        return f'<span class="term-line{accent}"><span class="term-p" aria-hidden="true">&gt;</span> {words}</span>'

    html = line(contact["headline"])
    if contact.get("headline accent"):
        html += "\n" + line(contact["headline accent"], " term-accent")
    return "\n" + html


def contact_links(contact, first_class, other_class):
    mail = f'mailto:{contact["email"]}?subject={quote("Hello Atul")}'
    return f"""<a class="{first_class}" href="{esc(mail)}">{icon("mail")}Email me</a>
<a class="{other_class}" href="{esc(contact["linkedin"])}" {NEW_TAB}>{icon("linkedin")}LinkedIn</a>
<a class="{other_class}" href="{esc(contact["github"])}" {NEW_TAB}>{icon("github")}GitHub</a>
<a class="{other_class}" href="{esc(contact["resume"])}" {NEW_TAB}>{icon("file")}Résumé (PDF)</a>"""


def contact_html(contact):
    email = esc(contact["email"])
    return f"""
<div class="contact-actions contact-links">
{contact_links(contact, "contact-link primary", "contact-link")}
</div>
<p class="email-line">{email}<button type="button" class="mono" data-copy="{email}">Copy</button></p>"""


def letter_html(contact):
    """The message form, used in the contact section and in the popup."""
    email = esc(contact["email"])
    return f"""
<div class="letter">
<div class="letter-paper">
<div class="letter-stamp" aria-hidden="true"><span>AA</span><small>Airmail</small></div>
<h3 class="letter-title" id="letter-h">Leave me a message</h3>
<form class="letter-form" novalidate aria-labelledby="letter-h" data-email="{email}" data-key="{esc(contact.get("form key", ""))}">
<textarea name="message" rows="6" maxlength="4000" placeholder="Dear Atul," aria-label="Your message" required></textarea>
<div class="letter-from">
<input name="name" type="text" maxlength="120" autocomplete="name" placeholder="Your name" aria-label="Your name (optional)" />
<input name="from" type="email" maxlength="200" autocomplete="email" placeholder="Your email, if you would like a reply" aria-label="Your email (optional)" />
</div>
<input class="letter-trap" name="botcheck" type="checkbox" tabindex="-1" autocomplete="off" aria-hidden="true" />
<div class="letter-send">
<button type="submit" class="btn btn-primary btn-sm">Send{icon("send")}</button>
<p class="letter-status" aria-live="polite"></p>
<a class="letter-mail" href="mailto:{email}">{email}</a>
</div>
</form>
</div>
</div>"""


# ---- popups, opened by js/panels.js ----

def panels_html(books):
    return f"""
<template id="panel-list" data-title="All projects">
<div class="panel">
<h3>Everything, as a list.</h3>
{lines(project_list_html(book) for book in books)}
</div>
</template>"""


def project_list_html(book):
    rows = lines(
        f"""<button type="button" class="list-row" data-book="{esc(book["id"])}" data-project="{esc(project["title"])}">
<span class="t">{esc(project["title"])}<span class="s">{esc(" · ".join(project["tags"]))}</span></span>
<span class="y">{esc(project["year"])}</span>
</button>"""
        for project in book["projects"]
    )
    return f'<div class="list-group">\n<h4>{esc(book["title"])}</h4>\n{rows}\n</div>'


# ---- index.html ----

VOID_TAGS = {"img", "input", "br", "hr", "use", "path", "wbr", "link", "meta"}


def indent_html(html, indent):
    """One line per source line, indented by how many tags are still open."""
    result = []
    depth = 0
    for line in filter(None, (line.strip() for line in html.splitlines())):
        opened = sum(tag not in VOID_TAGS for tag in re.findall(r"<([a-z][a-z0-9]*)", line))
        closed = line.count("</")
        starts_with_close = re.match(r"(</[a-z0-9]+>)+", line)
        before = starts_with_close.group().count("</") if starts_with_close else 0
        result.append(indent + "  " * (depth - before) + line)
        depth += opened - closed
    return "\n".join(result)


def fill_block(page, name, content):
    """Replace what sits between <!-- build:name --> and <!-- /build:name -->."""
    block = re.compile(rf"([ \t]*)(<!-- build:{name} -->).*?(<!-- /build:{name} -->)", re.S)
    if not block.search(page):
        fail(INDEX, f"the <!-- build:{name} --> comments are missing")

    def replace(match):
        indent, start, end = match.groups()
        return "\n".join([indent + start, indent_html(content, indent), indent + end])

    return block.sub(replace, page, count=1)


def fill_address(page, place):
    """Place in the structured data for search engines."""
    countries = {"USA": "US", "United States": "US", "UK": "GB", "United Kingdom": "GB", "India": "IN"}
    city, *rest = [part.strip() for part in place.split(",")]
    address = {"@type": "PostalAddress", "addressLocality": city}
    if len(rest) > 1:
        address["addressRegion"] = ", ".join(rest[:-1])
    if rest:
        address["addressCountry"] = countries.get(rest[-1], rest[-1])
    text = json.dumps(address, ensure_ascii=False).replace("{", "{ ").replace("}", " }")
    return re.sub(r'"address": \{[^}]*\}', lambda _: f'"address": {text}', page, count=1)


def build_home(site):
    about, contact, location, why, books = (site[key] for key in ("about", "contact", "location", "why", "books"))
    add_book_details(books)
    title = esc(why["title"])
    blocks = {
        "location": location_html(location),
        "resume": resume_button(contact),
        "why-dot": f'<a href="#why" data-dot="why" tabindex="-1" aria-label="{title}"></a>',
        "hero": hero_html(site["hero"]),
        "books": book_pile_html(books),
        "why-heading": f'<h2 id="why-h">{esc(why_heading(why["title"]))}</h2>',
        "retro": retro_html(why, about, contact, location),
        "portrait": portrait_html(about),
        "about": about_body_html(about),
        "experience": experience_html(site["experience"]),
        "education": education_html(site["education"]),
        "skills": skills_html(site["skills"]),
        "certifications": certifications_html(site["certifications"]),
        "contact-heading": terminal_heading(contact),
        "contact": contact_html(contact),
        "letter": letter_html(contact),
        "footer": f"<span>{FULL_NAME} · {esc(location['place'])}</span>",
        "panels": panels_html(books),
    }
    page = INDEX.read_text(encoding="utf-8")
    for name, content in blocks.items():
        page = fill_block(page, name, content)
    return {INDEX: fill_address(page, location["place"]), PROJECTS_DATA: projects_data_js(books)}
