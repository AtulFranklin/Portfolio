# reads the text files in assets/maintenance
# format: "key: value", --- between entries, # = comment
import html
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "assets/maintenance"

warnings = []


def warn(path, message):
    warnings.append(f"{path.relative_to(ROOT)}: {message}")


def fail(path, message):
    sys.exit(f"build stopped - {path.relative_to(ROOT)}: {message}")


def esc(text):
    return html.escape(str(text), quote=True)


def read_lines(path):
    """Lines of a text file with their numbers, without comments and blanks."""
    if not path.exists():
        fail(path, "file is missing")
    lines = path.read_text(encoding="utf-8-sig").splitlines()
    numbered = ((number, line.strip()) for number, line in enumerate(lines, start=1))
    return [(number, line) for number, line in numbered if line and not line.startswith("#")]


def read_entries(path, keys, list_key=None, repeat=()):
    """
    Parse a file into a list of dicts, one per --- block.
    Only the given keys count, so a colon inside a sentence stays text.
    list_key: holds "- item" lines.  repeat: keys that can appear many times.
    """
    entries = []
    entry = {}
    last_key = None  # a line without a key continues this field

    for number, line in read_lines(path):
        if re.fullmatch(r"-{3,}", line):
            if entry:
                entries.append(entry)
            entry, last_key = {}, None
            continue

        bullet = re.match(r"[-*•]\s+(.*)", line)
        if bullet and list_key:
            entry.setdefault(list_key, []).append(bullet.group(1))
            last_key = list_key
            continue

        field = re.match(r"([A-Za-z][A-Za-z _-]*?)\s*:\s*(.*)", line)
        key = re.sub(r"[\s_-]+", " ", field.group(1).lower()) if field else None
        if key in keys:
            value = field.group(2)
            if key == list_key:
                entry.setdefault(key, [])
                last_key = None
            elif key in repeat:
                entry.setdefault(key, []).append(value)
                last_key = key
            else:
                if key in entry:
                    warn(path, f'line {number}: second "{key}:" in one entry, is a --- missing above it?')
                entry[key] = value
                last_key = key
        elif last_key is None:
            warn(path, f'line {number}: ignored, it belongs to no field: "{line[:57]}"')
        elif isinstance(entry[last_key], list):
            entry[last_key][-1] = f"{entry[last_key][-1]} {line}".strip()
        else:
            entry[last_key] = f"{entry[last_key]} {line}".strip()

    if entry:
        entries.append(entry)
    return entries


def read_one(path, keys, required=(), **options):
    """A file with a single entry. Stops the build if a required field is empty."""
    entries = read_entries(path, keys, **options)
    if len(entries) > 1:
        warn(path, f"has {len(entries)} entries, only the first is used")
    entry = entries[0] if entries else {}
    for key in required:
        if not entry.get(key):
            fail(path, f'"{key}:" is empty')
    return entry


def with_field(path, entries, key):
    """Drop entries that miss their main field, with a warning."""
    kept = [entry for entry in entries if entry.get(key)]
    if len(kept) < len(entries):
        warn(path, f'{len(entries) - len(kept)} entry without "{key}:" was skipped')
    return kept


def split_commas(text):
    return [part.strip() for part in (text or "").split(",") if part.strip()]


def image_path(folder, name):
    """A bare file name sits next to its text file, anything with a / starts at the site root."""
    if not name or "/" in name:
        return name or ""
    if not (folder / name).exists():
        warn(folder / name, "image not found")
    return (folder / name).relative_to(ROOT).as_posix()


# ---- one function per content file ----

def load_hero():
    return read_one(CONTENT / "hero/hero.txt", ("kicker", "title", "tagline"), required=("title", "tagline"))


def load_about():
    folder = CONTENT / "about-me"
    about = read_one(
        folder / "about-me.txt",
        ("photo", "lead", "paragraph", "roles"),
        required=("photo", "lead"),
        repeat=("paragraph",),
    )
    about["photo"] = image_path(folder, about["photo"])
    about["paragraphs"] = [text for text in about.get("paragraph", []) if text]
    about["roles"] = split_commas(about.get("roles"))
    return about


def load_location():
    path = CONTENT / "location.txt"
    location = read_one(path, ("place", "lat", "lon"), required=("place",))
    location["place"] = re.sub(r"\s+", " ", location["place"])
    for key, limit in (("lat", 90), ("lon", 180)):
        if not location.get(key):
            continue
        try:
            valid = abs(float(location[key])) <= limit
        except ValueError:
            valid = False
        if not valid:
            warn(path, f'"{key}:" is not a number between -{limit} and {limit}, ignored')
            location[key] = ""
    if not (location.get("lat") and location.get("lon")):
        location["lat"] = location["lon"] = ""
    return location


def load_contact():
    keys = ("email", "linkedin", "github", "studio", "resume", "headline", "headline accent", "message", "form key")
    return read_one(CONTENT / "contact/contact.txt", keys, required=("email", "linkedin", "github", "resume", "headline"))


def load_why():
    """Section title, reason cards and closing note."""
    path = CONTENT / "why-hire-me/why-hire-me.txt"
    entries = read_entries(path, ("title", "heading", "stat", "label", "text"))
    title = next((entry.pop("title") for entry in entries if entry.get("title")), "")
    if not title:
        title = "Why hire Atul?"
        warn(path, f'no "title:" at the top, using "{title}"')
    closing = read_one(CONTENT / "why-hire-me/closing.txt", ("note",))
    return {
        "title": title,
        "reasons": with_field(path, [entry for entry in entries if entry], "text"),
        "note": closing.get("note", ""),
    }


def load_experience():
    path = CONTENT / "experience/experience.txt"
    jobs = read_entries(path, ("org", "role", "place", "dates", "intro", "points"), list_key="points")
    return with_field(path, jobs, "org")


def load_education():
    path = CONTENT / "education-and-skills/education.txt"
    return with_field(path, read_entries(path, ("school", "degree", "place", "dates")), "school")


def load_certifications():
    path = CONTENT / "education-and-skills/certifications.txt"
    return with_field(path, read_entries(path, ("name", "issuer", "date")), "name")


def load_skills():
    """Rows of (category, items)."""
    path = CONTENT / "education-and-skills/skills.txt"
    rows = []
    for number, line in read_lines(path):
        category, colon, items = line.partition(":")
        if colon:
            rows.append([category.strip(), items.strip()])
        elif rows:
            rows[-1][1] += " " + line
        else:
            warn(path, f'line {number}: no "Category:" before this text')
    return rows


def load_books():
    """Project books in the order of books.txt, each with its projects."""
    return [load_book(CONTENT / "projects" / line.strip("/")) for _, line in read_lines(CONTENT / "projects/books.txt")]


def load_book(folder):
    book = read_one(folder / "book.txt", ("title", "blurb", "color", "icon"), required=("title",))
    path = folder / "projects.txt"
    projects = read_entries(
        path,
        ("title", "year", "image", "blurb", "points", "tags", "link"),
        list_key="points",
        repeat=("link",),
    )
    return {
        "id": folder.name,
        "title": book["title"],
        "color": book_color(folder / "book.txt", book.get("color")),
        "icon": book_icon(folder / "book.txt", book.get("icon")),
        "projects": [load_project(folder, project) for project in with_field(path, projects, "title")],
    }


def load_project(folder, project):
    return {
        "title": project["title"],
        "year": project.get("year", ""),
        "image": image_path(folder, project.get("image")),
        "blurb": project.get("blurb", ""),
        "points": project.get("points", []),
        "tags": split_commas(project.get("tags")),
        "links": [parse_link(link) for link in project.get("link", []) if link],
    }


def parse_link(text):
    """ "Label | https://address", or just an address. """
    label, bar, href = text.partition("|")
    return {"label": label.strip() or "Link", "href": href.strip()} if bar else {"label": "Link", "href": text}


def book_color(path, color):
    color = "#" + (color or "F5B041").lstrip("#").upper()
    if re.fullmatch(r"#([0-9A-F]{3}|[0-9A-F]{6})", color):
        return color
    warn(path, "color is not a hex code like #F5B041, using amber")
    return "#F5B041"


def book_icon(path, icon):
    icon = (icon or "star").lower()
    if icon in ("fintech", "apps", "tools", "engineering", "star"):
        return icon
    warn(path, f'unknown icon "{icon}", using the star')
    return "star"
