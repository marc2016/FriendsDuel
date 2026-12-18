"""Writes the Flyway seed of the music catalog from the reviewed packs in this folder.

Run once before delivery: python3 startbestand.py > <migration>.sql. After delivery the SQL file
is what counts, and it is never changed again.
"""

import json
import pathlib

ORDER = ['achtziger', 'neunziger', 'zweitausender', 'deutsch', 'schlager-party', 'film-serie',
         'klassiker']
HERE = pathlib.Path(__file__).parent
packs = {}
for file in HERE.glob('*.json'):
    pack = json.loads(file.read_text(encoding='utf-8'))
    packs[pack['pack']] = pack

print('-- Do not change this migration once it has been delivered: Flyway refuses to start when the')
print('-- checksum of an applied migration changes. Correct start songs with a new migration.')
print()
print('INSERT INTO music_packs (id, name, position) VALUES')
print(',\n'.join(f"  ('{pid}', '{packs[pid]['name']}', {i + 1})" for i, pid in enumerate(ORDER)) + ';')
print()
rows = []
for pid in ORDER:
    pack = packs[pid]
    assert pack['reviewed'], pid
    for song in pack['songs']:
        content = {
            'title': song['title'],
            'artist': song['artist'],
            'year': song['year'],
            'difficulty': song['difficulty'],
            'acceptedTitles': song['acceptedTitles'],
            'acceptedArtists': song['acceptedArtists'],
            'confusions': song['confusions'],
            'search': song['source']['search'],
        }
        text = json.dumps(content, ensure_ascii=False)
        assert '$s$' not in text
        track = song['source']['trackId']
        rows.append(f"  ('{song['id']}', '{pid}', {track if track else 'NULL'}, $s$ {text} $s$)")
print('INSERT INTO music_songs (id, pack, deezer_track_id, content) VALUES')
print(',\n'.join(rows) + ';')
