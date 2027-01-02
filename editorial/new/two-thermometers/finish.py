"""Restore this article's custom full-width exhibits after scripts/article.py two-thermometers."""
from pathlib import Path
import hashlib,re,json,sys
here=Path(__file__).resolve().parent
root=here.parents[2]/'public'
slug=here.name
base='/research-blog/films/ivory-kc-v3/80/'
read=lambda p:p.read_text(encoding='utf8')
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
write=lambda p,s:p.write_text(s,encoding='utf8',newline='\n')
for lang,prefix in [('zh','zh/'),('en','')]:
    article=root/prefix/'writing'/slug/'index.html'
    generated=read(article)
    top=generated[:generated.index('<main')]
    tail=generated[generated.index('</main>'):]
    top=re.sub(r'<link rel="stylesheet" href="[^"]*(?:WindowBiasFilm\.[^"]*|films/ivory-kc-v3/player).css">|<script type="module" src="[^"]*films/ivory-kc-v3/player.mjs"></script>','',top)
    extra=f'<link rel="stylesheet" href="{base}katex/katex.min.css"><link rel="stylesheet" href="{base}reader.css"><meta property="og:image" content="https://skckenneth.github.io{base}poster.jpg"><script defer src="{base}reader.js"></script><script defer src="{base}lab.js"></script>'
    top=top.replace('</head>',extra+'</head>')
    save=re.search(r'<div class="save-article".*?</div>',generated,re.S)[0]
    position=re.search(r'<section class="reading-position".*?</section>',generated,re.S)[0]
    scripts=''.join(re.search('<script [^>]*?/'+name+r'\.astro_[^>]*></script>',generated)[0] for name in ('SaveArticle','ReadingPosition'))
    printurl=re.search('<p class="reader-print-url".*?</p>',generated)[0]
    date=re.search('<time datetime="[^"]+">.*?</time> · [^<]+',generated)[0]
    body=read(here/(lang+'.html'))
    tools=f'<div class="wrap tools" data-pagefind-ignore><span>{date}</span>{save}{position}</div>{printurl}'
    body=body.replace('<section class="movie wrap"',tools+'<section class="movie wrap"')
    body=body.replace('<div class="hero wrap">','<div class="hero wrap reader-article-head">')
    main='<main id="main" data-pagefind-body data-editorial-entry>'+body+scripts
    assert 'a-ripple-that-fooled-the-average' not in top+main+tail
    write(article,top+main+tail)
checks=root.parent/'checksums.json'
mapping=json.loads(read(checks))
sys.path.insert(0,str(root.parent/'scripts'))
from site_icons import apply_icons
for p in (root/'films/ivory-kc-v3/80').rglob('*'):
    if p.suffix=='.html':write(p,apply_icons(read(p),'/research-blog'))
    if p.is_file():mapping[p.relative_to(root).as_posix()]=sha(p)
for prefix in ('','zh/'):
    for rel in ('writing/'+slug+'/index.html','writing/index.html','reading-list/index.html','rss.xml'):
        if prefix+rel in mapping:mapping[prefix+rel]=sha(root/prefix/rel)
checks.write_text(json.dumps(mapping,ensure_ascii=False,indent=1,sort_keys=True),encoding='utf8',newline='\r\n')
