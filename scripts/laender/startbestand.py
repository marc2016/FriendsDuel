"""Builds the start migration of "Ländersache" and the review list from the text files here.

    python3 scripts/laender/startbestand.py <number of the migration>
"""
import json, re, sys, unicodedata
from pathlib import Path

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
PACKS = [('laender-leicht', 'Länder: leicht'), ('laender-mittel', 'Länder: mittel'), ('laender-schwer', 'Länder: schwer'),
         ('bundeslaender', 'Bundesländer'), ('us-staaten', 'US-Bundesstaaten'), ('inseln', 'Inseln')]
# Not in the game, but a guess at one of them must not count as a typo of a neighbour in the alphabet.
ELSEWHERE = ('Russland Ukraine Israel Palästina Marokko Westsahara China Taiwan Indien Pakistan Serbien Kosovo Zypern Georgien '
             'Armenien Aserbaidschan Moldau Moldawien Ägypten Sudan Südsudan Somalia Syrien Nordkorea Guyana Suriname Bhutan Afghanistan '
             'Seychellen Malediven Tonga Palau Nauru Tuvalu Kiribati Monaco Barbados Grenada Dominica').split()

def rows(name): return [l.split('|') for l in (HERE / name).read_text().splitlines() if l and l[0] != '#']

def normalized(text):
    """The same form as de.friendsduel.picture.PictureAnswerText."""
    text = text.lower()
    for a, b in (('ä', 'ae'), ('ö', 'oe'), ('ü', 'ue'), ('ß', 'ss')): text = text.replace(a, b)
    text = ''.join(c for c in unicodedata.normalize('NFD', text) if not unicodedata.category(c).startswith('M'))
    text = re.sub('[^a-z0-9]+', ' ', text).strip()
    return re.sub('^(der|die|das|ein|eine|einen|the|a|an) ', '', text).replace(' ', '')

def distance(a, b):
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        now = [i]
        for j, y in enumerate(b, 1): now.append(min(row[j - 1] + (x != y), row[j] + 1, now[-1] + 1))
        row = now
    return row[-1]

entries = []
def add(code, pack, kind, names, place, fact):
    name, *others = names.split('/')
    entries.append(dict(id=code, pack=pack, kind=kind, name=name, accepted=[name, *others], place=place, fact=fact))
for code, level, names, place, fact, *_ in rows('laender.txt'): add(code, 'laender-' + level, 'COUNTRY', names, place, fact)
for code, names, place, fact, *_ in rows('bundeslaender.txt'): add(code, 'bundeslaender', 'GERMAN_STATE', names, place, fact)
for code, names, place, fact, *_ in rows('us-staaten.txt'): add(code, 'us-staaten', 'US_STATE', names, place, fact)
for code, names, place, fact, *_ in rows('inseln.txt'): add(code, 'inseln', 'ISLAND', names, place, fact)

known = sorted({n for e in entries for n in e['accepted']} | set(ELSEWHERE))
for e in entries:
    own = {normalized(n) for n in e['accepted']}
    e['confusions'] = [n for n in known if normalized(n) not in own and any(distance(normalized(n), o) <= 2 for o in own)]

number = int(sys.argv[1])
order = [p for p, _ in PACKS]
entries.sort(key=lambda e: order.index(e['pack']))
def content(e):
    text = json.dumps({k: e[k] for k in ('kind', 'name', 'accepted', 'confusions', 'place', 'fact')}, ensure_ascii=False)
    assert '$q$' not in text
    return f"  ('{e['id']}', '{e['pack']}', $q$ {text} $q$)"
sql = f"""-- Do not change this migration once it has been delivered: Flyway refuses to start when the
-- checksum of an applied migration changes. Correct start entries with a new migration.
-- Built by scripts/laender/startbestand.py; the maps are in resources/countries/maps.json.

INSERT INTO outline_packs (id, name, position) VALUES
""" + ',\n'.join(f"  ('{p}', '{n}', {i})" for i, (p, n) in enumerate(PACKS, 1)) + ';\n\nINSERT INTO outline_entries (id, pack, content) VALUES\n' + ',\n'.join(map(content, entries)) + ';\n'
folder = ROOT / 'server/src/main/resources/db/migration'
for old in folder.glob('V*__outline_catalog_seed.sql'): old.unlink()
(folder / f'V{number}__outline_catalog_seed.sql').write_text(sql)

review = ['# Ländersache: alle Einträge zur Durchsicht', '', 'Die Sätze sind mit dem genannten Artikel der deutschen Wikipedia abgeglichen (`scripts/laender/pruefen.py`).']
for p, n in PACKS:
    mine = [e for e in entries if e['pack'] == p]
    review += ['', f'## {n} ({len(mine)})', '', '| Name | gilt auch | Hauptstadt oder größter Ort | Satz zur Auflösung |', '| --- | --- | --- | --- |']
    review += [f"| {e['name']} | {', '.join(e['accepted'][1:])} | {e['place']} | {e['fact']} |" for e in mine]
target = ROOT / 'openspec/changes/add-country-outlines/inhaltspakete'
target.mkdir(parents=True, exist_ok=True)
(target / 'zur-durchsicht.md').write_text('\n'.join(review) + '\n')
for p, n in PACKS: print(n, sum(e['pack'] == p for e in entries))
print({e['name']: e['confusions'] for e in entries if e['confusions']})
