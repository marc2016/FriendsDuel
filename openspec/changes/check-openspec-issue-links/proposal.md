# Proposal

Issue: #2

## Why

Jede Änderung an FriendsDuel beginnt mit einem Issue und wird als OpenSpec-Change geplant. Die Verbindung zwischen beiden hängt bisher allein an der Sorgfalt: Die aktiven Changes nennen ihr Issue mit einer Zeile `Issue: #n` am Anfang des Proposals, die archivierten Changes vor Dezember tun es nicht. Fehlt die Zeile, findet man vom Change nicht zum Issue mit seiner Diskussion und seinen offenen Fragen. Und archiviert ein PR einen Change, ohne dessen Issue zu schließen, bleibt das Issue offen, obwohl die Arbeit fertig ist; die Liste der offenen Issues stimmt dann nicht mehr.

Eine Prüfung, die beides bei jedem PR erzwingt und sich ebenso lokal starten lässt, macht die Regel verlässlich, ohne dass jemand im Review darauf achten muss.

## What Changes

- **Issue im Proposal:** Jeder aktive OpenSpec-Change (alles unter `openspec/changes/` außer dem Archiv) nennt in den ersten zehn Zeilen seines `proposal.md` mindestens ein Issue in der Form `Issue: #<n>` (mehrere: `Issues: #<n>, #<m>`). Ein aktiver Change ohne Proposal oder ohne diese Zeile lässt die Prüfung fehlschlagen.
- **Archivierender PR schließt seine Issues:** Archiviert ein PR einen oder mehrere Changes, muss seine Beschreibung jedes Issue, das diese Changes nennen, mit einem Schlüsselwort schließen, das GitHub versteht (etwa `Closes #<n>`). Fehlt eines, schlägt die Prüfung fehl und nennt die fehlenden Issues.
- **Eine Prüfung für CI und lokal:** Ein kleines Skript ohne zusätzliche Abhängigkeiten führt beide Prüfungen aus. Die CI ruft es bei jedem PR und jedem Push auf `main` auf, auch wenn nur die PR-Beschreibung geändert wird. Lokal lässt es sich mit einem Befehl starten; die PR-Prüfung bekommt dort die Beschreibung als Datei.
- **Beschrieben:** Das README nennt die Regel und den Befehl.

Nicht Teil dieser Änderung:

- Archivierte Changes nachträglich mit Issue-Zeilen versehen; die Prüfung betrachtet nur aktive Changes und Changes, die der geprüfte PR archiviert.
- Prüfen, ob das genannte Issue auf GitHub existiert, offen ist oder zum Change passt. Die Prüfung liest nur Dateien und die PR-Beschreibung.
- Labels, Zuweisungen oder Status von Issues setzen.
- Die Inhalte der Changes prüfen; das macht weiter `openspec validate`.
- Commits oder Branch-Namen prüfen.

## Capabilities

### New Capabilities

- `contribution-process`: Regeln für den Weg einer Änderung vom Issue über den OpenSpec-Change bis zum PR, soweit sie automatisch geprüft werden. Diese Änderung legt die Verknüpfung von Changes mit Issues und das Schließen der Issues beim Archivieren fest.

### Modified Capabilities

Keine. Das Spiel ändert sich nicht.

## Impact

- **Repository:** ein Prüfskript mit Tests außerhalb von `server/` und `web/`.
- **CI:** ein neuer Workflow neben `.github/workflows/build.yml`, der bei PRs (auch bei geänderter Beschreibung) und bei Pushes auf `main` läuft.
- **Bestehende Changes:** `add-broadcast-primetime-look` (#18) und `add-pixel-look` (#34) erfüllen die Regel schon; das Archiv bleibt unberührt.
- **Dokumentation:** README.
- **Arbeitsweise:** PRs, die Changes archivieren, brauchen `Closes #<n>` für jedes Issue der archivierten Changes.
