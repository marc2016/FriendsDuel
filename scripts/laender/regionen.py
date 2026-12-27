"""Builds the entries of the regions that came after the start migration, one JSON file for each pack.

    python3 scripts/laender/regionen.py <target folder>

A migration then puts them into the catalog.
"""
import json, sys
from pathlib import Path
from namen import ELSEWHERE, confusions, rows

PACKS = {'oesterreich': 'AUSTRIAN_STATE', 'schweiz': 'SWISS_CANTON', 'italien': 'ITALIAN_REGION'}
STARTED_WITH = {'laender.txt': 2, 'bundeslaender.txt': 1, 'us-staaten.txt': 1, 'inseln.txt': 1}

new = {pack: rows(pack + '.txt') for pack in PACKS}
known = sorted({n for file, at in STARTED_WITH.items() for row in rows(file) for n in row[at].split('/')}
               | {n for pack in new.values() for row in pack for n in row[1].split('/')} | set(ELSEWHERE))
for pack, kind in PACKS.items():
    entries = []
    for code, names, place, fact, *_ in new[pack]:
        accepted = names.split('/')
        assert len(fact) <= 120 and len(accepted[0]) <= 40, code
        assert not any(n.lower() in fact.lower() for n in accepted), code
        entries.append(dict(id=code, kind=kind, name=accepted[0], accepted=accepted,
                            confusions=confusions(accepted, known), place=place, fact=fact))
    (Path(sys.argv[1]) / (pack + '.json')).write_text('[\n' + ',\n'.join(json.dumps(e, ensure_ascii=False) for e in entries) + '\n]\n')
    print(pack, len(entries), {e['name']: e['confusions'] for e in entries if e['confusions']})
