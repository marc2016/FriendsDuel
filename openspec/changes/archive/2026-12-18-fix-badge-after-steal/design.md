# Design

## Context

Siehe proposal.md – Why und die Spec `survey-board-round` (Anforderungen „Gewinner des Topfs ist für alle sichtbar“ und „Plakette am Fernseher nennt den Gewinner des Topfs“) für das verlangte Verhalten. Ausgangslage im Code (main mit Pixel als Standard-Look):

- Die Plakette am Fernseher baut `web/src/rounds/surveyBoard/PhaseBadge.tsx`. Sie steht in `StudioScene`, die `SurveyBoardSpectatorView` in allen drei Looks zeigt. Die Looks ändern nur Farben, Schriften und Rahmen über CSS (`[data-look=…]` in `web/src/index.css`), nicht die Plakette. Der Fehler ist deshalb in Pixel, Primetime und Comic-Pop derselbe.
- `badgeOf` liefert in der Phase `VERDICT` `teamPlays(controlTeam)`, also „Team X spielt“ mit dem Kontroll-Team.
- Auf dem Server ist `VERDICT` der Zustand `QuestionPlay.Verdict(next, until)`. Seine Sicht zeigt schon den folgenden Zustand (`shown()` liefert `next`). Nach dem Klauen ist `next` die Auflösung `QuestionPlay.Reveal`, gebaut in `TeamPlay.resolutionAfter` mit `stealing.controlTeam()`. `Reveal` kennt kein klauendes Team, `stealingTeam()` ist dort `null`.
- `SurveyBoardView.of` übernimmt `controlTeam` und `stealingTeam` aus `shown`. Nach gelungenem Klauen von Rot gegen Blau steht in der Sicht also `controlTeam = BLUE`, `stealingTeam = null`.

Ursache: Die Plakette liest in `VERDICT` nur `controlTeam`, und die Sicht trägt nach einer Entscheidung über den Topf keine Angabe, wer ihn bekommen hat. Der Hinweis im Issue, `stealingTeam` mitzulesen, reicht allein nicht, weil die Sicht in diesem Moment kein `stealingTeam` mehr enthält. Wer den Topf bekommt, steht nur im Effekt `SurveyBoardPotWon(team, pot)` aus `SurveyBoard.wonBy`. Dieser Show-Moment läuft 3 Sekunden und fehlt nach einem Neuladen.

Alle vier Wege zu einer Auflösung gehen über `SurveyBoard.wonBy` und `SurveyBoard.resolution`: alle Antworten gefunden (`TeamPlay.hit`), dritter Strike ohne Klauen (`TeamPlay`, Ende von `strike`), Klauen gelungen (`TeamPlay.stolen`) und Klauen misslungen (`TeamPlay.keptByControlTeam`).

## Goals / Non-Goals

**Goals:**

- Die Plakette nennt nach jeder Entscheidung über den Topf das Team, das ihn bekommt, in allen Looks gleich.
- Die Angabe kommt aus der Sicht, nicht aus einem Show-Moment, damit sie auch nach einem Neuladen stimmt.

**Non-Goals:**

- Kein Umbau von `Verdict`/`Reveal` und kein neuer Show-Moment.
- Keine Änderung an `controlTeam` in der Sicht. Es bleibt das Team, das die Frage gespielt hat; das Handy zeigt weiter „Kontrolle: Team Blau“.

## Decisions

### 1. Die Auflösung merkt sich, wer den Topf bekommt

`QuestionPlay.Reveal` bekommt ein Feld `potWinner` (`Team`, nullable). `SurveyBoard.resolution` nimmt das Team entgegen, das `wonBy` bekommt, und `revealing` reicht es weiter. `revealStep` und `Reveal.withFront` übernehmen es unverändert. `QuestionPlay` bekommt dazu `default @Nullable Team potWinner()` mit `null`; nur `Reveal` überschreibt es.

| Weg | `wonBy` | `potWinner` der Auflösung |
|---|---|---|
| Alle Antworten gefunden | Kontroll-Team | Kontroll-Team |
| Dritter Strike, Klauen aus oder kein Vorderer im anderen Team | Kontroll-Team | Kontroll-Team |
| Klauen gelungen | klauendes Team | klauendes Team |
| Klauen misslungen oder Zeit ohne Vorschlag | Kontroll-Team | Kontroll-Team |

Damit `wonBy` und Auflösung nicht auseinanderlaufen, gibt jede Aufrufstelle dasselbe Team an beide; ein Server-Test je Weg sichert das.

Gewählt, weil die Auflösung der einzige Zustand ist, der auf eine Entscheidung über den Topf folgt, und `Verdict` ihn ohnehin als `shown` zeigt. Eine Ableitung in der Oberfläche aus `lastResult` und `front` wäre unsicher: Bei abgelaufener Zeit beim Klauen reicht der häufigste Vorschlag eines beliebigen Spielers ein, dessen Team die Sicht nicht nennt.

### 2. Die Sicht nennt den Gewinner des Topfs

`SurveyBoardView` bekommt `@Nullable Team potWinner`, gefüllt aus `shown.potWinner()`. Die Angabe ist für alle Empfänger gleich (`ForEveryone`-Inhalt), denn das Banner zeigt sie ohnehin allen. Sie ist während `VERDICT` mit folgender Auflösung und während `REVEAL` gesetzt, sonst `null`. `web/src/generated/messages.ts` wird wie üblich aus den Java-Records erzeugt.

### 3. Plakette in `VERDICT`

`badgeOf` in `PhaseBadge.tsx`:

| Phase | Bedingung | Plakette |
|---|---|---|
| `VERDICT` | `potWinner` gesetzt | „Topf für Team Rot“ in der Farbe von `potWinner` |
| `VERDICT` | sonst, `controlTeam` gesetzt | „Team X spielt“ wie bisher (Strike oder Treffer im Teamspiel, Ausgang des Duells) |
| `VERDICT` | sonst | „Duell“ wie bisher |
| alle anderen | – | unverändert |

Der Text ist bewusst kurz, damit er neben „Frage x von y“ und dem Duell-Kopf in einer Zeile bleibt, und wiederholt das Banner nicht wörtlich. `ShowBadge` bleibt unverändert; die Farbe kommt wie bei den anderen Team-Plaketten über `team`.

### 4. Ältere gespeicherte Zustände

Eine Runde, die vor dem Update in `VERDICT` oder `REVEAL` gespeichert wurde, hat kein `potWinner`. Jackson liest das Feld dann als `null`. In `VERDICT` zeigt die Plakette dann wie bisher „Team X spielt“; das betrifft höchstens die 3 Sekunden eines Ergebnisses über einen Neustart hinweg und braucht keine Migration.

### 5. Tests

- Server: je Weg aus Entscheidung 1 ein Test in den bestehenden Klassen (`SurveyBoardStealTest`, `SurveyBoardTeamPlayTest`), der in `VERDICT` und danach in `REVEAL` `potWinner` der Sicht prüft, und ein Test, dass ein gespeicherter `Reveal` ohne `potWinner` lesbar bleibt.
- Oberfläche: Komponententests der Plakette (`surveyBoardViews.test.tsx`) für die Tabelle aus Entscheidung 3, mit der Sicht aus dem Issue (Blau mit Kontrolle, Rot klaut erfolgreich).
- Browser: Der bestehende Durchlauf in allen Looks (`web/e2e/every-look.spec.ts`) braucht keinen neuen Abschnitt; ein Steal am Fernseher ist dort nicht gespielt. Die Komponententests reichen, weil die Looks die Plakette nicht verändern.

## Risks / Trade-offs

- [Neues Feld in Sicht und gespeichertem Zustand] → nullable, mit Rückfall auf das bisherige Verhalten; ältere Zustände bleiben lesbar.
- [Zwei Angaben zum Team in der Sicht, `controlTeam` und `potWinner`] → Die Bedeutungen sind getrennt: wer gespielt hat, wer den Topf bekommt. Nur die Plakette liest `potWinner`.
