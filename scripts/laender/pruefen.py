"""Checks every sentence against German Wikipedia: the named article must contain the keyword."""
import hashlib,json,re,sys,time,urllib.error,urllib.parse,urllib.request
from pathlib import Path
HERE=Path(__file__).parent
FILES=[('laender.txt',5),('bundeslaender.txt',4),('us-staaten.txt',4),('inseln.txt',4),('oesterreich.txt',4),('schweiz.txt',4),('italien.txt',4)]
rows=[(l.split('|')[0],l.split('|')[at],l.split('|')[at+1]) for f,at in FILES for l in (HERE/f).read_text().splitlines() if l and l[0]!='#']
CACHE=Path('/tmp/wikipedia-cache');CACHE.mkdir(exist_ok=True)
def fetched(url):
    kept=CACHE/(hashlib.sha1(url.encode()).hexdigest()+'.json')
    if not kept.exists(): kept.write_text(json.dumps(load(url)))
    return json.loads(kept.read_text())
def load(url):
    for wait in (10,20,40,60,90):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'fact-check/1.0'})))
        except urllib.error.HTTPError as refused:
            if refused.code!=429: raise
            time.sleep(int(refused.headers.get('Retry-After') or wait))
    raise SystemExit('Wikipedia antwortet nicht')
titles=sorted({r[1] for r in rows});text={}
for i in range(0,len(titles),40):
    q=urllib.parse.urlencode(dict(action='query',prop='revisions',rvprop='content',rvslots='main',redirects=1,format='json',formatversion=2,titles='|'.join(titles[i:i+40])))
    d=None
    more={}
    while True:
        url='https://de.wikipedia.org/w/api.php?'+q+''.join(f'&{k}={urllib.parse.quote(str(v))}' for k,v in more.items())
        d=fetched(url)
        back={}
        for k in ('normalized','redirects'):
            for r in d['query'].get(k,[]): back.setdefault(r['to'],[]).append(r['from'])
        for p in d['query']['pages']:
            if 'revisions' not in p: continue
            names=[p['title']]
            for n in names: names+=back.get(n,[])
            for n in names: text[n]=p['revisions'][0]['slots']['main']['content']
        if 'continue' not in d: break
        more=d['continue']
    time.sleep(2)
bad=0
for code,title,word in rows:
    if title not in text: print(code,'kein Artikel:',title);bad+=1
    elif word.lower() not in text[title].lower(): print(code,'nicht gefunden:',word,'in',title);bad+=1
    elif '-v' in sys.argv:
        t=text[title];i=t.lower().index(word.lower());print(code,title,'::',re.sub(r'\s+',' ',t[max(0,i-150):i+150]))
print(len(rows),'geprüft,',bad,'offen');sys.exit(bad>0)
