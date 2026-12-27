"""The lists here and the names in them, for the scripts that build entries from them."""
import re, unicodedata
from pathlib import Path

HERE = Path(__file__).parent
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

def confusions(accepted, known):
    """The known names of other places that are so close to an accepted one that they look like a typo."""
    own = {normalized(n) for n in accepted}
    return [n for n in known if normalized(n) not in own and any(distance(normalized(n), o) <= 2 for o in own)]
