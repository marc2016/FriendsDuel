# Umrisse für „Ländersache“

Die Karten kommen aus [Natural Earth](https://www.naturalearthdata.com/) (gemeinfrei), die Flaggen aus [flag-icons](https://github.com/lipis/flag-icons) (MIT). Was es zu raten gibt, steht in den Textdateien: `laender.txt`, `bundeslaender.txt`, `us-staaten.txt` und `inseln.txt`, seit dem Startbestand auch `oesterreich.txt`, `schweiz.txt` und `italien.txt`, die Orte in `orte.json`.

1. Die GeoJSON-Dateien von Natural Earth in einen Ordner legen, etwa `/tmp/ne`. Welche es sind, nennt `karten.mjs` in den Aufrufen von `read(…)`.
2. `node --max-old-space-size=6000 scripts/laender/karten.mjs /tmp/ne` ergänzt in `maps.json` die Karten, die dort noch fehlen. Soll eine neu gezeichnet werden, sie vorher aus der Datei nehmen. Die Regionen Italiens setzt das Skript aus den Provinzen zusammen.
3. `node scripts/laender/flaggen.cjs <Ordner flags/4x3 aus dem npm-Paket flag-icons>` schreibt `flags.json`.
4. `python3 -I scripts/laender/pruefen.py` prüft jeden Satz: Der genannte Artikel der deutschen Wikipedia muss das Stichwort enthalten.
5. `python3 scripts/laender/startbestand.py <nr>` schreibt die Migration mit dieser Nummer und die Liste zur Durchsicht.
6. `python3 scripts/laender/regionen.py <Ordner>` schreibt die Einträge für Österreich, die Schweiz und Italien als JSON, für eine eigene Migration.

Eine ausgelieferte Migration bleibt, wie sie ist. Spätere Korrekturen kommen in eine neue.
