# Design

## Context

Siehe proposal.md – Why und die Spec `player-avatars` (geänderte Anforderung „Figur bauen“, neu „Nur die Figur auf Start- und Beitrittsseite“, „Figur im Dialog übernehmen oder verwerfen“ und „Dialog der Figur mit Tastatur und Screenreader“) für das verlangte Verhalten. Ausgangslage im Code:

- `web/src/components/FigureField.tsx` zeigt die Figur 64 Bildpunkte breit (`w-16`) und daneben einen `Button` „Figur bearbeiten“ als `Dialog.Trigger` von Radix (`radix-ui`). Der Dialog „Figur“ ist schon heute ein Vollbild-Dialog mit `AvatarBuilder`, „Abbrechen“ (`Dialog.Close`) und „Fertig“. Er arbeitet auf einem Entwurf (`draft`): Öffnen kopiert die Figur, „Fertig“ ruft `onChange` mit dem Entwurf, Schließen verwirft ihn.
- `web/src/components/SeatForm.tsx` setzt das Formular für den Platz zusammen: Spitzname, `FigureField`, Team, Meldung, Knopf. Es merkt die Figur beim Abschicken auf dem Gerät (`rememberAvatar`) und schickt sie mit. Startseite (`HomePage`, „Raum eröffnen“) und Beitrittsseite (`JoinPage`, „Beitreten“) nutzen beide `SeatForm`.
- `web/src/pages/ProfilePage.tsx` nutzt `FigureField` direkt, ohne Team.
- `web/src/avatar/AvatarFigure.tsx` zeichnet die Figur als SVG in der Breite ihres Behälters und benennt sie zugänglich über `name` (`role="img"`). #31 ersetzt die Zeichnung durch Pixel-Art; die Schnittstelle (`avatar`, `team`, `name`) bleibt dabei.
- Die Browser-Tests öffnen den Dialog über die Hilfe `openFigureDialog` in `web/e2e/lobby.ts`, die den Knopf mit dem Namen „Figur bearbeiten“ sucht.
- Ein Icon-Paket gibt es im Projekt nicht; kleine Zeichen sind eigenes SVG (etwa in `Logo.tsx`, `Scoreboard.tsx`).

## Goals / Non-Goals

**Goals:**

- Die Figur ist auf Start- und Beitrittsseite groß und das einzige Element der Figur im Formular.
- Ein einziger Bedienweg zum Dialog: die Figur selbst, mit einem sichtbaren Hinweis, dass sie antippbar ist.
- Keine neue Logik für Entwurf, Übernehmen und Verwerfen; der bestehende Dialog bleibt, wie er ist.

**Non-Goals:**

- Kein Umbau von `AvatarBuilder` oder des Dialoginhalts.
- Keine Änderung an Server, Protokoll oder der Prüfung der Figur.
- Keine eigene Variante des Felds für die Profilseite.

## Decisions

### 1. `FigureField` wird zum großen Figur-Knopf; Dialog und Entwurf bleiben

`FigureField` behält Schnittstelle und Dialog und ändert nur den sichtbaren Teil vor dem Dialog:

| Teil | Heute | Neu |
|---|---|---|
| Figur | 64 px breit, links | 160 px breit (`w-40`), mittig, auf schmalen Geräten höchstens die halbe Formularbreite |
| Auslöser | Textknopf „Figur bearbeiten“ neben der Figur | Die Figur selbst ist der `Dialog.Trigger`: ein `button` mit `aria-label="Figur bearbeiten"`, darin die Figur |
| Hinweis | Text des Knopfs | Kleines Stift-Zeichen als eigenes, eckiges SVG unten rechts an der Figur, `aria-hidden` |
| Fokus | Ring am Textknopf | Fokusring um die Figur (`focus-visible:ring-2 ring-ring`), wie bei `Button` |
| Dialog „Figur“ | Vollbild, Abbrechen / Fertig, Entwurf | unverändert |

Die Figur im Knopf heißt weiter „Deine Figur“ (`role="img"`), damit bestehende Tests und die Anforderung „Figur ist zugänglich benannt“ gelten. Der Knopf trägt den Namen „Figur bearbeiten“ über `aria-label`; so bleibt `openFigureDialog` in den Browser-Tests gültig, und ein Screenreader sagt „Figur bearbeiten, Schalter“.

Fokus und Escape übernimmt Radix `Dialog`: Der Fokus wandert beim Öffnen in den Dialog, bleibt dort gefangen, Escape löst `onOpenChange(false)` aus und verwirft damit den Entwurf, und nach dem Schließen kehrt der Fokus auf den Auslöser zurück, jetzt die Figur. Das ist heute schon so und wird nur durch Tests am neuen Auslöser abgesichert.

Das Stift-Zeichen ist bewusst eckig (Rechtecke im SVG), damit es zum Pixel-Look aus #31 passt und dort nicht nachgezogen werden muss.

### 2. Die Figur steht oben im Formular für den Platz

`SeatForm` stellt `FigureField` an den Anfang des Formulars, vor den Spitznamen. Spitzname, Team, Meldung und Knopf bleiben in Reihenfolge und Verhalten gleich (Entscheidung Marc: nur die Figur geht in den Dialog). Weil Start- und Beitrittsseite dasselbe `SeatForm` nutzen, sehen beide Wege gleich aus, ohne dass eine Seite geändert wird.

Der Schal der großen Figur zeigt wie heute die Farbe des gewählten Teams, sobald eines gewählt ist; das Team wird weiter unten im Formular gewählt und färbt die Figur darüber sofort um.

### 3. Profilseite bekommt die große Figur mit

`ProfilePage` nutzt dasselbe `FigureField` und zeigt damit ebenfalls die große Figur mit Stift-Zeichen. Eine zweite, kleine Variante nur für das Profil wäre Code ohne Bedarf; das Profil ist der dritte Ort, an dem man seine Figur baut, und darf gleich aussehen. Auf der Profilseite bleibt die Figur an ihrer bisherigen Stelle im Formular.

### 4. Datenfluss bleibt

Die Figur lebt weiter als Zustand in `SeatForm` (Vorbelegung aus Konto, gemerkter Figur oder Zufall). `FigureField` hält nur den Entwurf, solange der Dialog offen ist, und meldet die übernommene Figur über `onChange`. Beim Abschicken merkt `SeatForm` die Figur und schickt sie an den Server; daran ändert sich nichts. Damit ist „die Änderung nach Fertig wird beim Eröffnen bzw. Beitreten verwendet“ schon heute erfüllt und wird nur durch Tests abgesichert.

### 5. Tests

| Ebene | Was | Wo |
|---|---|---|
| Komponente | Figur als Knopf „Figur bearbeiten“ mit Bild „Deine Figur“, kein weiterer Knopf, kein Baukasten-Teil vor dem Öffnen; Öffnen per Klick, Enter und Leertaste; Fertig übernimmt; Abbrechen und Escape verwerfen; Fokus nach dem Schließen auf der Figur | `FigureField.test.tsx` (Vitest, Testing Library, `userEvent`) |
| Seite | Startseite und Beitrittsseite zeigen vor dem Öffnen keine Teile des Baukastens (keine Radios des Baukastens), die Figur steht vor dem Spitznamen, und die nach „Fertig“ gewählte Figur geht mit `onOpenRoom` bzw. `onJoin` hinaus | `HomePage.test.tsx`, `JoinPage.test.tsx` |
| Browser | Ein Raum wird mit einer im Dialog geänderten Figur eröffnet und betreten, und die Lobby zeigt diese Figur; Bedienung nur mit Tastatur; Axe ohne Verstöße auf Start- und Beitrittsseite; kein waagerechtes Scrollen bei 360 × 640 | bestehende Specs in `web/e2e/` (`open-room.spec.ts`, `join-room.spec.ts`, `appearance.spec.ts`) mit der Hilfe `openFigureDialog` |

## Risks / Trade-offs

- [Nutzer erkennen nicht, dass die Figur antippbar ist] → Stift-Zeichen an der Figur, Zeiger als Hand, Fokusring; der zugängliche Name sagt „Figur bearbeiten“.
- [Die große Figur schiebt das Formular auf kleinen Handys nach unten] → 160 px Breite, die Figur ist höher als breit; das Formular bleibt ohne waagerechtes Scrollen bedienbar, und der Knopf „Raum eröffnen“ ist wie heute durch Scrollen erreichbar. Geprüft im Browser-Test bei 360 × 640.
- [#5 baut die Startseite um] → Die Figur sitzt im gemeinsamen `SeatForm`, nicht in `HomePage`; #5 kann das Formular verschieben, ohne die Figur neu zu bauen.
- [#31 zeichnet die Figur neu] → Das Feld nutzt `AvatarFigure` nur über seine Schnittstelle und skaliert sie über die Breite des Behälters; der Pixel-Stil kommt ohne Änderung an diesem Feld an.
- [Die Profilseite ändert sich mit, obwohl das Issue sie nicht nennt] → Bewusst so (Entscheidung 3); Marc bestätigt es im PR.
