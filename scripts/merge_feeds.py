"""Rebuild two complete RSS channels, validating both languages before replacing either."""
from datetime import timezone
from email.utils import format_datetime, parsedate_to_datetime
from pathlib import Path
import os
import re
import tempfile
import urllib.request
import xml.etree.ElementTree as ET

ORIGIN = 'https://skckenneth.github.io'
SITES = ('research-blog', 'educational-blog')
LOCALES = {'': 'en', 'zh/': 'zh-Hant'}
NS = 'http://www.w3.org/2005/Atom'
ET.register_namespace('atom', NS)
LIMIT = 8_000_000
SLUG = re.compile('[a-z0-9]+(?:-[a-z0-9]+)*')


def require(ok, message):
    if not ok:
        raise ValueError(message)


def relative(site, lang):
    return (site + '/' if site else '') + lang


def prefix(site, lang):
    return ORIGIN + '/' + relative(site, lang)


def parse_time(value):
    result = parsedate_to_datetime(value)
    require(result.tzinfo, 'Dates require an explicit time zone.')
    return result.astimezone(timezone.utc)


def make_feed(site, lang, entries, dates):
    zh = bool(lang)
    title, desc = {
        'research-blog': ('研究網誌', '數學模型、數據分析與可重現的實驗。') if zh else
                         ('Research Blog', 'Mathematical models, data analysis and reproducible experiments.'),
        'educational-blog': ('教育網誌', '數學導讀、教學設計與課堂案例。') if zh else
                            ('Educational Blog', 'Mathematics, lesson ideas and worked examples.'),
        '': ('文章', '研究網誌和教育網誌的新文章。') if zh else
            ('Writing', 'New writing from the Research Blog and Educational Blog.')
    }[site]
    base = prefix(site, lang)
    rss = ET.Element('rss', version='2.0')
    ch = ET.SubElement(rss, 'channel')
    ET.SubElement(ch, 'title').text = 'Kenneth Cheng — ' + title
    ET.SubElement(ch, 'link').text = base + ('writing/' if site else '')
    ET.SubElement(ch, 'description').text = desc
    ET.SubElement(ch, 'language').text = LOCALES[lang]
    ET.SubElement(ch, f'{{{NS}}}link', href=base+'rss.xml', rel='self', type='application/rss+xml')
    latest = max(parse_time(v) for v in [*dates, *(i.findtext('pubDate') for i in entries)])
    ET.SubElement(ch, 'lastBuildDate').text = format_datetime(latest, usegmt=True)
    # Stable input order breaks ties, newest date first.
    for item in sorted(entries, key=lambda i: parse_time(i.findtext('pubDate')), reverse=True):
        ch.append(item)
    ET.indent(rss)
    return ET.tostring(rss, encoding='utf-8', xml_declaration=True) + b'\n'


def download(site, lang):
    url = prefix(site, lang) + 'rss.xml'
    request = urllib.request.Request(url, headers={'User-Agent': 'Kenneth-Cheng-RSS/1'})
    with urllib.request.urlopen(request, timeout=25) as response:
        require(response.url == url and response.status == 200, 'Unexpected RSS origin or response.')
        return response.read(LIMIT+1)


def read_feed(raw, site, lang):
    require(0 < len(raw) <= LIMIT and b'<!' not in raw and b'\0' not in raw, 'Invalid XML input.')
    root = ET.fromstring(raw.decode('utf-8-sig'))
    require(root.tag == 'rss' and len(root.findall('channel')) == 1, 'Missing RSS channel.')
    ch = root.find('channel')
    require(ch.findtext('language') == LOCALES[lang], 'Unexpected feed language.')
    atom = ch.find(f'{{{NS}}}link')
    require(atom is not None and atom.get('href') == prefix(site, lang)+'rss.xml', 'Wrong feed address.')
    result = {}
    for item in ch.findall('item'):
        require(all(len(item.findall(k)) == 1 and (item.findtext(k) or '').strip()
                    for k in ('title', 'link', 'guid', 'description', 'pubDate')), 'Incomplete article.')
        require(all(child.tag in {'title','link','guid','description','pubDate','category'}
                    and not len(child) for child in item), 'Unexpected article fields.')
        parse_time(item.findtext('pubDate'))
        link = item.findtext('link')
        guid = item.findtext('guid')
        slug = link.rstrip('/').rsplit('/', 1)[-1]
        require(SLUG.fullmatch(slug), 'Unsupported work id.')
        allowed = (site,) if site else SITES
        require(link in [prefix(s, lang)+'writing/'+slug+'/' for s in allowed], 'Wrong article address.')
        require(guid in (link, prefix('',lang)+'writing/'+slug+'/'), 'Unexpected article GUID.')
        if slug in result:
            require((result[slug].findtext('guid'),result[slug].findtext('link')) == (guid,link),
                    'Two conflicting identities for one work.')
        result[slug] = item
    require(result, 'Empty feed.')
    date = ch.findtext('lastBuildDate')
    parse_time(date)
    return result, date


def combine(fetch, previous=None):
    feeds, identities = {}, {}
    for lang in LOCALES:
        entries, dates, owners = {}, [], {}
        for site in SITES:
            current, date = read_feed(fetch(site, lang), site, lang)
            require(not (entries.keys() & current.keys()), 'A work is assigned to two blogs.')
            entries.update(current)
            owners.update({slug:site for slug in current})
            dates.append(date)
        if previous:
            old, _ = read_feed(previous(lang), '', lang)
            for slug, before in old.items():
                require(slug in entries and all(entries[slug].findtext(k)==before.findtext(k)
                                              for k in ('link','guid')), 'Article missing or moved: '+slug)
        identities[lang] = owners
        feeds[lang+'rss.xml'] = make_feed('', lang, list(entries.values()), dates)
    require(identities[''] == identities['zh/'], 'Both languages must contain the same works.')
    return feeds


def save_files(files):
    # Stage all writes first and restore prior bytes on any failed replacement.
    prepared, saved, changed = {}, {}, []
    try:
        for path, content in files.items():
            existing = path.read_bytes() if path.exists() else None
            if existing == content:
                continue
            saved[path] = existing
            path.parent.mkdir(exist_ok=True, parents=True)
            with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
                prepared[path] = Path(f.name)
                f.write(content)
            prepared[path].chmod(0o644)
        for path, temp in prepared.items():
            os.replace(temp, path)
            changed.append(path)
    except BaseException:
        for path in changed:
            if saved[path] is None:
                path.unlink(missing_ok=True)
            else:
                path.write_bytes(saved[path])
        raise
    finally:
        for temp in prepared.values():
            temp.unlink(missing_ok=True)
    return changed


def update(public, fetch=download):
    items = combine(fetch, lambda lang: (public/lang/'rss.xml').read_bytes())
    return save_files({public/file: data for file, data in items.items()})


if __name__ == '__main__':
    count = len(update(Path(__file__).resolve().parents[1]/'public'))
    print(f'Both languages validated. {count} combined feeds changed.')
