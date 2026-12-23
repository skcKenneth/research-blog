"""Publish a pair of trusted HTML article fragments into this local repository."""
from datetime import date, datetime, timezone
from email.utils import format_datetime
from html import escape, unescape
from pathlib import Path
import argparse
import json
import re
import xml.etree.ElementTree as ET

from topic_counts import counts
from merge_feeds import LOCALES, SITES, SLUG, make_feed, prefix, relative, read_feed, require, save_files


def read(file):
    return file.read_text(encoding='utf8')


def attr(value):
    return escape(json.dumps(value,ensure_ascii=False,separators=(',',':')))


def date_value(value):
    d = date.fromisoformat(value)
    return format_datetime(datetime(d.year,d.month,d.day,tzinfo=timezone.utc),usegmt=True)


def extract(pattern, page):
    value = re.search(pattern,page,re.S)
    require(value, 'Missing template field: ' + pattern)
    return value[0]


def render(template, site, lang, slug, meta, body):
    sample = 'a-ripple-that-fooled-the-average' if site == SITES[0] else 'after-a-good-fit-what-to-measure'
    locale = LOCALES[lang]
    doc = read(template/lang/'writing'/sample/'index.html').replace('/writing/'+sample+'/', '/writing/'+slug+'/')
    title, desc = escape(meta['title']), escape(meta['summary'])
    url = prefix(site,lang)+'writing/'+slug+'/'
    other = '/' + relative(site, '' if lang else 'zh/')+'writing/'+slug+'/'
    positions = extract('<section class="reading-position".*?</section>',doc)
    save = extract('<div class="save-article".*?</div>',doc)
    headings = [{'depth':2,'slug':k,'text':unescape(re.sub('<[^>]+>','',v)).strip()}
                for k,v in re.findall(r'<h2 id="([a-z0-9-]+)">(.*?)</h2>',body,re.S)]
    keys = [item['slug'] for item in headings]
    require(keys and len(keys)==len(set(keys)) and all(SLUG.fullmatch(k) for k in keys)
            and len(keys)==len(re.findall(r'<h2\b',body)), 'Add unique bilingual section IDs.')
    fingerprint = 2166136261
    for c in '\n'.join(keys):
        fingerprint = ((fingerprint ^ ord(c))*16777619)&0xffffffff
    sections = [{'id':k,'en':k,'zh-Hant':k} for k in keys]
    for key,value in {'article-id':slug,'headings':attr(headings),'sections':attr(sections),
                      'outline':f'{fingerprint:08x}'}.items():
        positions = re.sub(f'data-{key}="[^"]*"', lambda m:f'data-{key}="{value}"',positions)
    save = save.replace('data-article-id="'+sample+'"','data-article-id="'+slug+'"')
    save = re.sub('data-title="[^"]*"',lambda m:'data-title="'+title+'"',save)
    scripts = ''.join(extract('<script [^>]*?/'+name+r'\.astro_[^>]*></script>',doc)
                      for name in ('SaveArticle','ReadingPosition'))
    before, _, remainder = doc.partition('<main')
    after = remainder.partition('</main>')[2]
    require(before and after, 'Article shell missing.')
    before = re.sub(r'<title>.*?</title>|<script type="application/ld\+json">.*?</script>|'
                    r'<meta (?:name="(?:description|twitter:[^"]*)"|property="[^"]*"|data-pagefind-filter)[^>]*>|'
                    r'<link (?:rel="canonical"|rel="alternate" hreflang=)[^>]*>', '', before, flags=re.S)
    links = ''.join(f'<link rel="alternate" hreflang="{code}" href="{prefix(site,l)}writing/{slug}/">'
                    for l,code in LOCALES.items())
    head = (f'<title>{title} — Kenneth Cheng</title><meta name="description" content="{desc}">'
            f'<meta data-pagefind-filter="search-kind[content]" content="writing">'
            f'<link rel="canonical" href="{url}">{links}'
            f'<meta property="og:title" content="{title}"><meta property="og:type" content="article">'
            f'<meta property="og:url" content="{url}"><meta property="og:description" content="{desc}">')
    before = before.replace('</head>', head+'</head>')
    switch = 'English' if lang else '繁體中文'
    index = '全部文章' if lang else 'All articles'
    minutes = str(meta['minutes']) + (' 分鐘' if lang else ' min read')
    page = (before + '<main id="main" data-pagefind-body data-editorial-entry>'
            '<header class="page-head reader-article-head"><div class="container measure">'
            f'<a href="/{relative(site,lang)}writing/">{index}</a> · <a data-reader-language href="{other}">{switch}</a>'
            f'<h1 data-pagefind-meta="title">{title}</h1><p class="lead">{desc}</p>'
            f'<p class="reader-print-url" data-pagefind-ignore><a href="{url}">{url}</a></p>'
            f'<p><time datetime="{meta["date"]}">{meta["date"]}</time> · {minutes}</p>'
            f'{save}{positions}</div></header><div class="container measure" data-article-reader data-locale="{locale}">'
            f'<article class="prose reader-prose" lang="{locale}">{body}</article></div>{scripts}</main>'+after)
    return page, keys


def listing(raw,site,lang,slug,meta):
    topic = meta['topic']
    require(f'<option value="{topic}">' in raw, 'Topic must occur in the writing filters.')
    kind = 'Research Notes' if site == SITES[0] else 'Teaching Notes'
    label = ('研究筆記' if site == SITES[0] else '教學筆記') if lang else kind
    title,desc = escape(meta['title']),escape(meta['summary'])
    href = '/'+site+'/'+lang+'writing/'+slug+'/'
    minutes = str(meta['minutes'])+(' 分鐘' if lang else ' min read')
    date = meta['date']
    year = date[:4]
    card = (f'<article class="reader-card" data-article-card="true" data-topic-ids="{topic}" '
            f'data-type="{kind}" data-year="{year}" data-archived="false" data-search="{title} {desc} {topic}">'
            f'<div class="reader-card-content"><p class="reader-card-meta">{label}</p>'
            f'<h2 class="editorial-card-title"><a href="{href}">{title}</a></h2>'
            f'<p class="reader-card-summary">{desc}</p><p class="reader-card-meta">'
            f'<time datetime="{date}">{date}</time><span>{minutes}</span></p></div></article>')
    if f'<option value="{year}">' not in raw:
        raw = re.sub(r'(<select name="year"><option value="">[^<]*</option>)',
                     lambda m:m[1]+f'<option value="{year}">{year}</option>',raw,count=1)
    cards = re.findall(r'<article class="reader-card"[^>]*>.*?</article>',raw,re.S)
    require(cards and ''.join(cards) in raw, 'Unexpected listing template.')
    changed = [card]+[c for c in cards if '/writing/'+slug+'/' not in c]
    changed.sort(key=lambda c:re.search(r'<time datetime="([^"]+)"',c)[1],reverse=True)
    changed.sort(key=lambda c:'data-archived="true"' in c)
    count = sum('data-archived="false"' in c for c in changed)
    for i,c in enumerate(changed):
        c = c.replace(' hidden data-article-card',' data-article-card',1)
        changed[i] = c if i<min(count,12) else c.replace(' data-article-card',' hidden data-article-card',1)
    raw = raw.replace(''.join(cards),''.join(changed),1)
    return re.sub(r'(reader-result-count"[^>]*>)\d+',lambda m:m[1]+str(count),raw)


def publish(root, slug):
    require(SLUG.fullmatch(slug) and len(slug)<=180 and slug not in {'archive','legacy-archive','index'}, 'Invalid work id.')
    public = root/'public'
    site = json.loads(read(root/'editorial/site.json'))['site']
    require(site in SITES, 'Unrecognized blog.')
    src = root/'editorial/new'/slug
    data = json.loads(read(src/'article.json'))
    original = data['date']
    updated = data.get('updated',original)
    require(date.fromisoformat(updated)>=date.fromisoformat(original), 'Invalid revision date.')
    require(SLUG.fullmatch(data['topic']), 'Invalid topic.')
    files, outlines, ownership = {}, {}, {}
    for lang in LOCALES:
        local = public/lang
        lang_key = lang.strip('/') or 'en'
        body = read(src/(lang_key+'.html'))
        meta = dict(data[lang_key],date=original,topic=data['topic'])
        require(meta['title'].strip() and meta['summary'].strip() and isinstance(meta['minutes'],int)
                and meta['minutes']>0, 'Provide title, summary and minutes.')
        article = local/'writing'/slug/'index.html'
        require(not article.exists() or 'data-editorial-entry' in read(article), 'Migrated article protected.')
        page, outlines[lang] = render(public,site,lang,slug,meta,body)
        files[article] = page.encode()
        index = local/'writing/index.html'
        files[index] = listing(read(index),site,lang,slug,meta).encode()
        shelf = local/'reading-list/index.html'
        raw = read(shelf)
        match = re.search('data-articles="([^"]*)"',raw)
        entries = {i['id']:i for i in json.loads(unescape(match[1]))}
        base = '/'+site+'/'
        other = '' if lang else 'zh/'
        path = 'writing/'+slug+'/'
        entries[slug] = dict(id=slug,title=meta['title'],url=base+lang+path,alternateUrl=base+other+path)
        files[shelf] = (raw[:match.start(1)]+attr(list(entries.values()))+raw[match.end(1):]).encode()
        feed = local/'rss.xml'
        posts, last = read_feed(feed.read_bytes(),site,lang)
        if slug in posts:
            require(posts[slug].findtext('pubDate') == date_value(original), 'Keep the original publication date.')
        url = prefix(site,lang)+path
        item = ET.Element('item')
        ET.SubElement(item,'title').text = meta['title']
        ET.SubElement(item,'link').text = url
        ET.SubElement(item,'guid',isPermaLink='true').text = url
        ET.SubElement(item,'description').text = meta['summary']
        ET.SubElement(item,'pubDate').text = date_value(original)
        ET.SubElement(item,'category').text = meta['topic']
        posts[slug] = item
        ownership[lang] = set(posts)
        files[feed] = make_feed(site,lang,list(posts.values()),[last,date_value(updated)])
        read_feed(files[feed],site,lang)
    require(outlines['']==outlines['zh/'] and ownership['']==ownership['zh/'], 'Compare the bilingual pair.')
    files[public / 'directory/topics.json'] = counts(site, (
        files[public / lang / 'writing/index.html'].decode('utf8') for lang in LOCALES))
    return save_files(files)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('slug')
    for path in publish(Path(__file__).resolve().parents[1],parser.parse_args().slug):
        print(path)
