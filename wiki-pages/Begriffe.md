# Begriffe

| Begriff | Bedeutung |
|---|---|
| **Abend** | Ein Durchlauf der Playlist von „Abend starten“ bis zum Ergebnis. Danach kann im selben Raum der nächste Abend beginnen. |
| **Raum** | Der Ort, an dem sich Spieler treffen. Er hat einen Raum-Code und einen Einladungslink und besteht, bis er geschlossen wird oder 24 Stunden lang niemand verbunden war. |
| **Raum-Code** | Der kurze Code, mit dem man auf der Startseite einen Raum findet. Der Fernseher zeigt ihn groß. |
| **Raum-Admin** | Wer den Raum eröffnet hat oder dazu gemacht wurde. Stellt die Playlist zusammen, startet den Abend, hält an, überspringt und korrigiert Punkte. |
| **Hauptadmin** | Der Betreiber des Servers. Meldet sich unter `/admin` mit einem Geheimnis an, sieht alle Räume und Konten, hilft bei hängenden Abenden, schaltet Inhalte und das Musikquiz frei und sieht Statistik und Sterne. Sieht keine verdeckten Inhalte. |
| **Ich spiele selbst mit** | Schalter für den Raum-Admin. Aus heißt: Er leitet den Abend, meist vom Fernseher, ohne Platz und Team. |
| **Spiel wechseln** | Ein anderes Spiel nehmen, ohne neuen Raum, wenn die Playlist höchstens ein Spiel hat. |
| **Meine Räume** | Die Räume eines angemeldeten Spielers, auf der Startseite. |
| **Super-Admin** | Ein Spielerkonto, dem der Hauptadmin dieselben Rechte gegeben hat. Meldet sich mit Benutzername und Passwort an. |
| **Zuschaueransicht** | Die Ansicht für Fernseher, Beamer oder Tablet. Belegt keinen Platz, zeigt nichts Geheimes und spielt Ton und Moderator. Ihre Adresse endet auf `/zuschauen`. |
| **Playlist** | Die Liste der Runden eines Abends, jede mit eigenen Einstellungen und Multiplikator. |
| **Runde** | Ein Eintrag der Playlist, also ein Spiel mit seinen Einstellungen, etwa „Umfragebrett mit 3 Fragen“. Im Code heißt das Spiel *Rundentyp*. |
| **Spielebibliothek** | Alle Spiele mit Stufe, Suche und Filter, von der Startseite aus. Von dort startet ein Schnellspiel oder ein Spiel gegen Bots. |
| **Stufe** | Anfänger, Mittel oder Experte: wie schwer ein Spiel zu lernen ist. |
| **Abstimmung** | Die Spieler wählen die Spiele des Abends selbst, per Wunschzettel, Mehrheit, verteilten Stimmen oder Lostopf. |
| **Multiplikator** | ×1 bis ×5: So oft zählen die Punkte einer Runde. |
| **Rundenpause** | Die Pause zwischen zwei Runden. Sie zeigt, was als Nächstes kommt, und wartet auf „Bereit“. |
| **Glücksrad** | Reihenfolge, bei der vor jedem Spiel ein Rad das nächste aussucht. |
| **Überraschung** | Vorschau, bei der nur der Raum-Admin die Spiele kennt; alle anderen sehen verdeckte Karten. |
| **Bot** | Ein Mitspieler, den der Server spielt, in drei Stärken. Spielt die meisten Spiele mit und zählt in keiner Bestenliste. |
| **KI-Bot** | Quiz-Ass, Spaßvogel oder Bluffer: ein Bot, der mit einem Sprachmodell denkt. Braucht einen KI-Schlüssel. |
| **KI-Schlüssel** | Zugang zu einem Sprachmodell (OpenAI, Anthropic, Google, Mistral), vom Raum-Admin für seinen Raum oder vom Hauptadmin für alle. Nötig für KI-Bots und Antworten per Sprache. |
| **Moderator** | Die Figur, die durch die Show führt: begrüßt die Gäste, sagt jedes Spiel an und gratuliert, mit eigener Stimme. |
| **Sterne** | Die Bewertung eines Spiels mit 1 bis 5 Sternen nach dem Spiel, wenn „Spiele bewerten“ an ist. |
| **Gast** | Wer ohne Konto spielt. Für Gäste wird nichts gezählt. |
| **Konto** | Benutzername und Passwort, ohne E-Mail-Adresse. Bringt Profil, gezählte Abende und einen Platz in der Bestenliste. |
| **Look** | Das Aussehen aller Bildschirme: Pixel (Retro-Arcade), Trickfilm (wie ein 3D-Animationsfilm) oder 3D-Show (das Studio in echtem 3D, gezeichnet mit Godot). Gilt für den Raum, jeder kann für sein Gerät einen eigenen wählen. |
| **CRT-Filter** | Die Streifen wie auf einem Röhrenfernseher über dem Pixel-Look, je Gerät abschaltbar. |
| **Figur** | Die eigene Pixel-Figur aus dem Baukasten, die im Spiel für ihr Team auf der Bühne steht. |
| **Inhaltspaket** | Eine Sammlung von Fragen, Begriffen, Bildern oder Liedern für ein Spiel, etwa die Pakete im Bildzoom. |
| **Am Tisch / Online** | Die zwei Arten zu spielen: mit gemeinsamem großen Bildschirm oder jeder an seinem Gerät. Siehe [docs/spielmodi.md](https://github.com/marc2016/FriendsDuel/blob/main/docs/spielmodi.md). |
