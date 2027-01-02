#!/usr/bin/env python3
# writes the text files in assets/maintenance into the site
# run by preview.command, link-domain.command and the commit hook
import content
from content import ROOT
from domain import CNAME, load_domain, replace_domain
from home import INDEX, build_home

from blog import SITEMAP, build_blog

ROBOTS = ROOT / "robots.txt"


def load_site():
    return {
        "domain": load_domain(),
        "hero": content.load_hero(),
        "about": content.load_about(),
        "location": content.load_location(),
        "contact": content.load_contact(),
        "why": content.load_why(),
        "books": content.load_books(),
        "experience": content.load_experience(),
        "education": content.load_education(),
        "skills": content.load_skills(),
        "certifications": content.load_certifications(),
    }


def build():
    """Build everything first, then write, so a mistake in a text file leaves the site as it was."""
    content.warnings.clear()
    site = load_site()
    domain = site["domain"]

    files = {**build_home(site), **build_blog(site)}
    for path in (INDEX, SITEMAP):
        files[path] = replace_domain(files[path], domain)
    files[ROBOTS] = replace_domain(ROBOTS.read_text(encoding="utf-8"), domain)
    files[CNAME] = domain

    changed = [path for path, text in files.items() if write(path, text)]
    report(changed)


def write(path, text):
    """True if the file is new or different."""
    data = text if isinstance(text, bytes) else text.encode("utf-8")
    if path.exists() and path.read_bytes() == data:
        return False
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return True


def report(changed):
    for warning in content.warnings:
        print(f"check {warning}")
    names = ", ".join(path.relative_to(ROOT).as_posix() for path in changed)
    print(f"build: updated {names}" if names else "build: no change")


if __name__ == "__main__":
    build()
