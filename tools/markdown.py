# turns the markdown of a blog post into HTML
import html
import re
import struct

from content import ROOT, esc, warn
from highlight import highlight


def image_size(path):
    try:
        b = path.read_bytes()[:65536]
    except OSError:
        return None
    try:
        if b[:8] == b"\x89PNG\r\n\x1a\n":
            return struct.unpack(">II", b[16:24])
        if b[:6] in (b"GIF87a", b"GIF89a"):
            return struct.unpack("<HH", b[6:10])
        if b[:4] == b"RIFF" and b[8:12] == b"WEBP":
            kind = b[12:16]
            if kind == b"VP8X":
                return 1 + int.from_bytes(b[24:27], "little"), 1 + int.from_bytes(b[27:30], "little")
            if kind == b"VP8 ":
                w, h = struct.unpack("<HH", b[26:30])
                return w & 0x3FFF, h & 0x3FFF
            if kind == b"VP8L":
                v = int.from_bytes(b[21:25], "little")
                return (v & 0x3FFF) + 1, ((v >> 14) & 0x3FFF) + 1
        if b[:2] == b"\xff\xd8":
            data = path.read_bytes()
            i = 2
            while i < len(data) - 9:
                if data[i] != 0xFF:
                    i += 1
                    continue
                marker = data[i + 1]
                if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                    h, w = struct.unpack(">HH", data[i + 5:i + 9])
                    return w, h
                if marker in (0xD8, 0x01) or 0xD0 <= marker <= 0xD7:
                    i += 2
                    continue
                i += 2 + struct.unpack(">H", data[i + 2:i + 4])[0]
    except (struct.error, IndexError):
        return None
    return None



FENCE = re.compile(r"^(\s*)(`{3,}|~{3,})\s*([\w+#.-]*)\s*$")
HEADING = re.compile(r"^\s{0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$")
HR = re.compile(r"^\s{0,3}([-*_])(?:\s*\1){2,}\s*$")
UL = re.compile(r"^(\s*)([-*+])\s+(.*)$")
OL = re.compile(r"^(\s*)(\d{1,9})[.)]\s+(.*)$")
QUOTE = re.compile(r"^\s{0,3}>\s?(.*)$")
IMAGE = re.compile(r'!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"([^"]*)")?\s*\)')
LINK = re.compile(r'\[((?:[^\[\]]|\[[^\]]*\])+)\]\(\s*<?([^)\s>]+)>?(?:\s+"([^"]*)")?\s*\)')
LONE_IMAGE = re.compile(r'^\s*!\[[^\]]*\]\([^)]*\)\s*$')



def indent(line):
    return len(line) - len(line.lstrip(" "))


def plain(s):
    # tags and entities out
    return html.unescape(re.sub(r"<[^>]+>", "", s))


class Markdown:
    def __init__(self, folder, domain):
        self.folder = folder
        self.domain = domain
        self.copies = set()
        self.ids = set()
        self.images = []
        self.store = []

    # links and image paths
    def url(self, href, image=False):
        h = href.strip()
        low = h.lower()
        if re.match(r"^(https?:|mailto:|tel:)", low):
            return h, None
        if re.match(r"^[a-z][a-z0-9+.-]*:", low):
            return "#", None
        if h.startswith(("#", "/", "../", "?")):
            return h, None
        if h.startswith("./"):
            h = h[2:]
        if "/" not in h:
            name = re.split(r"[?#]", h)[0]
            src = self.folder / name
            if name and src.is_file():
                self.copies.add(name)
                return h, src
            if image:
                warn(self.folder / "post.md", f"image {name} is not in the post folder")
            return h, None
        return "/" + h, ROOT / re.split(r"[?#]", h)[0]

    def external(self, href):
        m = re.match(r"^https?://(?:www\.)?([^/:?#]+)", href, re.I)
        return bool(m) and m.group(1).lower() != self.domain

    def keep(self, s):
        self.store.append(s)
        return f"\x00{len(self.store) - 1}\x00"

    def img(self, alt, src, title=None):
        href, file = self.url(src, image=True)
        size = image_size(file) if file and file.is_file() else None
        dims = f' width="{size[0]}" height="{size[1]}"' if size else ""
        self.images.append(href)
        t = f' title="{esc(title)}"' if title else ""
        return f'<img src="{esc(href)}" alt="{esc(alt)}"{dims}{t} loading="lazy" decoding="async" />'

    def inline(self, text):
        self.store = []
        s = self._inl(text)
        while "\x00" in s:
            s = re.sub(r"\x00(\d+)\x00", lambda m: self.store[int(m.group(1))], s)
        return s

    def _inl(self, text):
        keep = self.keep
        text = text.replace("\x00", "")
        text = re.sub(r"\\([\\`*_{}\[\]()#+\-.!>|~])", lambda m: keep(esc(m.group(1))), text)

        def code(m):
            c = m.group(2)
            if len(c) > 1 and c[0] == " " and c[-1] == " " and c.strip():
                c = c[1:-1]
            return keep("<code>" + html.escape(c, quote=False) + "</code>")

        text = re.sub(r"(?<!`)(`+)(?!`)(.+?)(?<!`)\1(?!`)", code, text)
        text = IMAGE.sub(lambda m: keep(self.img(m.group(1), m.group(2), m.group(3))), text)

        def link(m):
            href, _ = self.url(m.group(2))
            attrs = f' title="{esc(m.group(3))}"' if m.group(3) else ""
            if self.external(href):
                attrs += ' target="_blank" rel="noopener"'
            return keep(f'<a href="{esc(href)}"{attrs}>') + self._inl(m.group(1)) + keep("</a>")

        text = LINK.sub(link, text)
        text = re.sub(r"<(https?://[^\s>]+)>", lambda m: keep(
            f'<a href="{esc(m.group(1))}" target="_blank" rel="noopener">{esc(m.group(1))}</a>'), text)
        text = html.escape(text, quote=False)
        text = re.sub(r"\*\*(?=\S)(.+?)(?<=\S)\*\*", r"<strong>\1</strong>", text)
        text = re.sub(r"(?<!\w)__(?=\S)(.+?)(?<=\S)__(?!\w)", r"<strong>\1</strong>", text)
        text = re.sub(r"\*(?=\S)(.+?)(?<=\S)\*", r"<em>\1</em>", text)
        text = re.sub(r"(?<!\w)_(?=\S)(.+?)(?<=\S)_(?!\w)", r"<em>\1</em>", text)
        text = re.sub(r" {2,}\n", "<br />\n", text)
        return text

    def heading_id(self, text):
        base = re.sub(r"[^a-z0-9]+", "-", plain(text).lower()).strip("-") or "section"
        hid, n = base, 2
        while hid in self.ids:
            hid, n = f"{base}-{n}", n + 1
        self.ids.add(hid)
        return hid

    def code_block(self, lines, lang):
        while lines and not lines[-1].strip():
            lines.pop()
        body = highlight("\n".join(lines), lang)
        cls = f' class="language-{esc(lang.lower())}"' if lang else ""
        label = f'<span class="code-lang mono">{esc(lang)}</span>' if lang else '<span class="code-lang mono"></span>'
        return f'<div class="code">\n<div class="code-bar">{label}</div>\n<pre><code{cls}>{body}</code></pre>\n</div>'

    def interrupts(self, line):
        # lines that end a paragraph
        if FENCE.match(line) or HEADING.match(line) or HR.match(line) or QUOTE.match(line) or UL.match(line):
            return True
        m = OL.match(line)
        return bool(m) and m.group(2) == "1"

    def list_block(self, lines, i):
        first = lines[i]
        ordered = bool(OL.match(first)) and not UL.match(first)
        pat = OL if ordered else UL
        base = indent(first)
        start = int(OL.match(first).group(2)) if ordered else 1
        items, cur, blank, loose = [], None, False, False
        width = 2
        while i < len(lines):
            line = lines[i].expandtabs(4)
            if not line.strip():
                blank = True
                i += 1
                continue
            ind = indent(line)
            m = pat.match(line)
            if m and base <= ind < base + 2 and not HR.match(line):
                if blank and cur is not None:
                    loose = True
                width = m.start(3) - ind
                cur = [m.group(3)]
                items.append(cur)
                blank = False
                i += 1
                continue
            if cur is not None and ind > base:
                if blank:
                    cur.append("")
                    if not (UL.match(line) or OL.match(line)):
                        loose = True
                cur.append(line[min(ind, base + width):])
                blank = False
                i += 1
                continue
            if cur is not None and not blank and not self.interrupts(line):
                cur.append(line.strip())
                i += 1
                continue
            break
        tag = "ol" if ordered else "ul"
        attr = f' start="{start}"' if ordered and start != 1 else ""
        lis = "\n".join(f"<li>{self.blocks(it, tight=not loose)}</li>" for it in items)
        return f"<{tag}{attr}>\n{lis}\n</{tag}>", i

    def blocks(self, lines, tight=False):
        out = []
        i, n = 0, len(lines)
        while i < n:
            raw = lines[i]
            if not raw.strip():
                i += 1
                continue
            m = FENCE.match(raw)
            if m:
                pad, fence, lang = m.groups()
                close = re.compile(r"^\s*" + re.escape(fence[0]) + "{" + str(len(fence)) + r",}\s*$")
                code = []
                i += 1
                while i < n and not close.match(lines[i]):
                    ln = lines[i]
                    code.append(ln[min(len(pad), indent(ln)):])
                    i += 1
                i += 1
                out.append(self.code_block(code, lang))
                continue
            line = raw.expandtabs(4)
            m = HEADING.match(line)
            if m:
                level = min(max(len(m.group(1)), 2), 4)
                text = self.inline(m.group(2))
                out.append(f'<h{level} id="{self.heading_id(text)}">{text}</h{level}>')
                i += 1
                continue
            if HR.match(line):
                out.append("<hr />")
                i += 1
                continue
            if QUOTE.match(line):
                q = []
                while i < n and lines[i].strip():
                    mq = QUOTE.match(lines[i])
                    if mq:
                        q.append(mq.group(1))
                    elif self.interrupts(lines[i]):
                        break
                    else:
                        q.append(lines[i].strip())
                    i += 1
                    if i < n and not lines[i].strip() and i + 1 < n and QUOTE.match(lines[i + 1]):
                        q.append("")
                        i += 1
                out.append("<blockquote>\n" + self.blocks(q) + "\n</blockquote>")
                continue
            if UL.match(line) or OL.match(line):
                block, i = self.list_block(lines, i)
                out.append(block)
                continue
            para = [line.strip() if not line.endswith("  ") else line.lstrip()]
            i += 1
            while i < n and lines[i].strip() and not self.interrupts(lines[i].expandtabs(4)):
                ln = lines[i].expandtabs(4)
                para.append(ln.lstrip() if ln.endswith("  ") else ln.strip())
                i += 1
            text = "\n".join(para)
            if LONE_IMAGE.match(text):
                m = IMAGE.match(text.strip())
                fig = self.inline(text.strip())
                cap = m.group(3) if m else None
                cap = f"\n<figcaption>{self.inline(cap)}</figcaption>" if cap else ""
                out.append(f"<figure>\n{fig}{cap}\n</figure>")
            elif tight:
                out.append(self.inline(text))
            else:
                out.append(f"<p>{self.inline(text)}</p>")
        return "\n".join(out)
