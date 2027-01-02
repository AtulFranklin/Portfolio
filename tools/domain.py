# copies the domain from domain-linker.txt into the files that hold full links
import re

from content import CONTENT, ROOT, fail, read_lines

LINKER = CONTENT / "domain-linker.txt"
CNAME = ROOT / "CNAME"  # the domain in use right now


def clean(domain):
    """ "https://www.Name.dev/page" becomes "name.dev". """
    return re.sub(r"^(https?://)?(www\.)?", "", domain.strip().lower()).split("/")[0]


def load_domain():
    lines = read_lines(LINKER)
    domain = clean(lines[0][1]) if lines else ""
    if not re.fullmatch(r"[a-z0-9-]+(\.[a-z0-9-]+)+", domain):
        fail(LINKER, f'"{domain}" does not look like a domain')
    return domain


def replace_domain(text, domain):
    """Point every full link at the new domain."""
    current = clean(CNAME.read_text(encoding="utf-8"))
    return re.sub(rf"https?://(www\.)?{re.escape(current)}", f"https://{domain}", text)
