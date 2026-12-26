# Design

## Context

Vier Rundentypen nehmen ihre Antwort über das gemeinsame `AnswerField` der `MatchPage` entgegen. KI-Schlüssel liegen je Raum in `RoomAiKeys`, das Sprachmodell der Seite in `SiteSettings`. Issue #8 vergleicht Erkennung auf dem Gerät, im Browser und auf dem Server.

## Goals / Non-Goals

**Goals:** gleiche Erkennung für alle Geräte, keine erwarteten Antworten auf dem Handy, keine neue Pflicht-Infrastruktur, Antwort in etwa zwei bis drei Sekunden.

**Non-Goals:** eigenes Whisper-Abbild, Live-Mitschrift, Rückfrage vor dem Werten.

## Decisions

- **Der Server erkennt, das Handy schickt den Text.** `POST /spoken-answers` gibt nur Text zurück; das Handy sendet ihn als normale Aktion `ANSWER`. So bleiben Rundentypen, Prüfregeln und Protokoll unverändert. Verworfen: Audio über den WebSocket, weil dessen Nachrichten klein bleiben sollen und eine langsame Erkennung den Raum aufhielte.
- **WAV mit 16 kHz, mono.** Browser nehmen verschiedene Formate auf (WebM, MP4). Das Handy rechnet vor dem Senden um, weil WAV das einzige Format ist, das alle Anbieter nehmen.
- **Wer erkennt:** `friendsduel.speech.url`, sonst ein Schlüssel des Raums (zuerst der Anbieter der KI-Bots), sonst das Sprachmodell der Seite, solange „KI-Bots“ an ist. OpenAI, Mistral und eigene Server über `/audio/transcriptions`, Gemini über eine Chat-Nachricht mit Aufnahme. Claude nimmt keine Aufnahmen an und wird übersprungen.
- **Keine Hinweise auf die Lösung.** Die Erkennung erfährt weder Frage noch erwartete Antworten; sonst würde aus einer ähnlich klingenden falschen Antwort eine richtige.
- **Schutz der Schlüssel:** Nur ein Platz, der gerade antworten darf, bekommt eine Erkennung, eine zugleich, höchstens zehn Sekunden Ton, und je Zahler eine Tagesgrenze. Der Sitzungsschlüssel steht in einem eigenen Header, den fremde Seiten nicht mitschicken können.
- **Ende der Aufnahme:** 1,2 Sekunden Stille, gemessen am leisesten Moment, weil am Tisch der Fernseher läuft; spätestens nach acht Sekunden und drei Sekunden vor Ablauf der Antwortzeit.

## Risks / Trade-offs

- [Falsch verstanden zählt als falsche Antwort] → Beim Umfragebrett kann der Raum-Admin sie anerkennen; wer unsicher ist, tippt.
- [Erkennung dauert länger als die Restzeit] → Die Aufnahme endet drei Sekunden vorher; danach gilt die abgelaufene Zeit.
- [Ohne HTTPS kein Mikrofon] → Der Knopf erscheint dann nicht, die Anleitung sagt es.
