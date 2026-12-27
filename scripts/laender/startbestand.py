"""Builds the start migration of "Ländersache" and the review list from the text files here.

    python3 scripts/laender/startbestand.py <number of the migration>
"""
import json, sys
from namen import ELSEWHERE, HERE, confusions, rows

ROOT = HERE.parent.parent
PACKS = [('laender-leicht', 'Länder: leicht'), ('laender-mittel', 'Länder: mittel'), ('laender-schwer', 'Länder: schwer'),
         ('bundeslaender', 'Bundesländer'), ('us-staaten', 'US-Bundesstaaten'), ('inseln', 'Inseln')]

entries = []
def add(code, pack, kind, names, place, fact):
    name, *others = names.split('/')
    entries.append(dict(id=code, pack=pack, kind=kind, name=name, accepted=[name, *others], place=place, fact=fact))
for code, level, names, place, fact, *_ in rows('laender.txt'): add(code, 'laender-' + level, 'COUNTRY', names, place, fact)
for code, names, place, fact, *_ in rows('bundeslaender.txt'): add(code, 'bundeslaender', 'GERMAN_STATE', names, place, fact)
for code, names, place, fact, *_ in rows('us-staaten.txt'): add(code, 'us-staaten', 'US_STATE', names, place, fact)
for code, names, place, fact, *_ in rows('inseln.txt'): add(code, 'inseln', 'ISLAND', names, place, fact)

known = sorted({n for e in entries for n in e['accepted']} | set(ELSEWHERE))
for e in entries: e['confusions'] = confusions(e['accepted'], known)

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
