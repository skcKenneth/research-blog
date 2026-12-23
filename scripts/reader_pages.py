"""Apply reviewed bilingual heading maps and verify print links after editorial changes."""
from pathlib import Path
from html import unescape, escape
import re
import json

ROOT = Path(__file__).resolve().parents[1]


def attr(src, name):
    match = re.search('data-' + name + '="([^"]+)"', src)
    return json.loads(unescape(match[1])) if match else []


def refresh():
    site = json.loads((ROOT / 'editorial/site.json').read_text('utf8'))['site']
    pairs = json.loads((ROOT / 'editorial/paired-sections.json').read_text('utf8'))
    updated = 0
    for lang, locale in [('', 'en'), ('zh/', 'zh-Hant')]:
        folder = ROOT / 'public' / lang / 'writing'
        for slug in pairs:
            if not (folder / slug / 'index.html').is_file():
                raise ValueError('Retire obsolete heading map for ' + slug)
        for page in sorted(folder.glob('*/index.html')):
            slug = page.parent.name
            original = page.read_text('utf8')
            text = original
            headings = attr(text, 'headings')
            if slug in pairs:
                entries = pairs[slug]
                keys = {row['slug'] for row in headings}
                for field in ('en', 'zh-Hant', 'id'):
                    if len({row[field] for row in entries}) != len(entries):
                        raise ValueError('Duplicate section in ' + slug)
                for row in entries:
                    if row[locale] not in keys or 'id="' + row[locale] + '"' not in text:
                        raise ValueError('Unresolved section in ' + slug + ': ' + row[locale])
                encoded = escape(json.dumps(entries, ensure_ascii=False, separators=(',', ':')))
                text, count = re.subn('data-sections="[^"]*"', lambda m: 'data-sections="' + encoded + '"', text)
                if count != 1:
                    raise ValueError('Missing section data in ' + slug)
            if headings:
                entries = len(headings)
                h2 = sum(h['depth'] == 2 for h in headings)
                if entries != h2:
                    label = (f'{h2} 個章節 · {entries} 個目錄項' if lang else
                             f'{h2} main section{"s" if h2 != 1 else ""} · {entries} entries')
                    text = re.sub(r'(<details class="reader-mobile-toc"[^>]*><summary>[^<]*<span>)[^<]*(</span>)',
                                  lambda m: m[1] + label + m[2], text)
            canonical = re.search('<link rel="canonical" href="([^"]+)"', text)
            if canonical:
                text = re.sub(r'(<p class="reader-print-url"[^>]*>[^<]*<a href=")[^"]+(">)[^<]+(</a>)',
                              lambda m: m[1] + canonical[1] + m[2] + canonical[1] + m[3], text)
            source = '/' + site + '/directory/section-switch.js'
            if source not in text:
                text = text.replace('</head>', '<script type="module" src="' + source + '"></script></head>')
            if original != text:
                page.write_text(text, encoding='utf8', newline='\n')
                updated += 1
    print(f'{site} · {len(pairs)} paired articles checked, {updated} reader pages refreshed')


if __name__ == '__main__':
    refresh()
