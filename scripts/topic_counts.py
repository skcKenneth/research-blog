"""Derive small, versioned public topic counts from the two local listings."""
from html.parser import HTMLParser
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]


class Listing(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_topics = False
        self.topics = {}
        self.archived = {}

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == 'select':
            self.in_topics = attr.get('name') == 'topic'
        if tag == 'option' and self.in_topics and attr.get('value'):
            self.topics[attr['value']] = [0, 0]
        if tag == 'article' and 'data-article-card' in attr:
            if attr['data-archived'] not in ('true', 'false'):
                raise ValueError('Missing archive state')
            group = attr['data-archived'] == 'true'
            self.archived[group] = self.archived.get(group, 0) + 1
            for topic in set(attr['data-topic-ids'].split()):
                self.topics[topic][int(group)] += 1

    def handle_endtag(self, tag):
        if tag == 'select':
            self.in_topics = False


def counts(site, pages):
    locales = []
    for raw in pages:
        listing = Listing()
        listing.feed(raw)
        listing.close()
        if not listing.topics or not listing.archived.get(False):
            raise ValueError('Incomplete topic index')
        locales.append((listing.topics, listing.archived))
    if len(locales) != 2 or locales[0] != locales[1]:
        raise ValueError('Bilingual article count or topic membership differs')
    return (json.dumps(dict(version=1, site=site, topics=locales[0][0]),
                       indent=2, sort_keys=True) + '\n').encode()


if __name__ == '__main__':
    public = ROOT / 'public'
    site = json.loads((ROOT / 'editorial/site.json').read_text('utf8'))['site']
    content = counts(site, ((public / lang / 'writing/index.html').read_text('utf8')
                            for lang in ('', 'zh')))
    target = public / 'directory/topics.json'
    if not target.exists() or target.read_bytes() != content:
        target.write_bytes(content)
