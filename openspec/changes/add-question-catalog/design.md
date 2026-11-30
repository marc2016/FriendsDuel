# Design

## Context

Siehe proposal.md – Why und specs/question-catalog/spec.md für das verlangte Verhalten. Ausgangslage im Code:

- Der Server speichert seit `switch-to-postgres` in PostgreSQL. Flyway legt das Schema an (`server/src/main/resources/db/migration/V1__rooms_and_seat_keys.sql`), die Stores nutzen `JdbcClient` und stehen hinter schmalen Schnittstellen. Ein Raum ist ein `jsonb`-Dokument je Zeile, und nicht lesbare Räume werden mit einer Warnung übersprungen.
- Pakete sind nach Fachgebiet geschnitten: `room`, `round`, `connection`, `siteadmin`, `storage`, `protocol`. Postgres-Umsetzungen liegen in `storage`, die Schnittstellen im Fachpaket.
- Die Zeit kommt überall aus der Spring-Bean `java.time.Clock` (`RoomRegistry`, `Participants`, `SiteAdminSignIn`). Tests ersetzen sie durch `ArtificialTime`.
- Tests: `TestDatabase` startet einen gemeinsamen PostgreSQL-Container je Testlauf und liefert frische, per Flyway migrierte Datenbanken (`migratedDataSource()`). `FreshDatabaseInitializer` gibt jedem Spring-Kontext eine eigene.
- Der Startbestand liegt als Entwurf in `openspec/changes/add-question-catalog/startbestand.json` (nach dem Archivieren im Archiv der Änderung). Er enthält `categories[]` mit `id`, `name` und `position` sowie `questions[]` mit `id`, `category`, `question`, `answers[]` (`id`, `text`, `points`, `synonyms[]`) und `source`. Die 60 Fragen aus „Bis der Sack platzt“ haben ihre alten Kennungen (bis `q0115`), die 340 neuen die Kennungen `q0116` bis `q0455`. `source` dient nur der Durchsicht und kommt nicht in die Datenbank.

## Goals / Non-Goals

**Goals:**

- Der Fragenkatalog ist ein eigenes Fachpaket mit einer schmalen Schnittstelle, gegen die später das Umfragebrett programmiert wird.
- Regeln und Auswahlreihenfolge sind reine, ohne Datenbank testbare Logik. Die Datenbank liefert nur Daten.
- Der Startbestand wird genau einmal eingespielt, auf demselben Weg wie das übrige Schema.

**Non-Goals:**

- Kein Abgleich freier Eingaben mit Antworten über die Synonyme. Das gehört zum Umfragebrett.
- Keine Schreibwege für Fragen in der App (Anlegen, Ändern, Schalten). In Tests wird direkt per SQL geschaltet.
- Kein Zwischenspeicher für den Katalog. Bei jeder Anfrage wird aus der Datenbank gelesen.

## Decisions

### 1. Fachpaket `de.friendsduel.catalog`

| Baustein | Art | Aufgabe |
|---|---|---|
| `CatalogCategory` | Record | Kennung, Anzeigename und Zahl der auswählbaren Fragen einer Kategorie. |
| `CatalogQuestion`, `CatalogAnswer` | Records | Eine Frage mit Kennung, Kategorie, Fragetext und Antworten, jede Antwort mit Kennung, Text, Punkten und Synonymen. Unveränderlich, Listen als Kopien. |
| `QuestionRules` | reine Logik | Prüft eine `CatalogQuestion` gegen die Regeln der Spec „Gültige Frage“ und liefert die Liste der Verstöße. Leer heißt gültig. Die Texte sind deutsch wie im Vorgängerspiel, damit sie in Warnungen und später auf der Pflege-Seite lesbar sind. |
| `QuestionSelection` | reine Logik | Ordnet auswählbare Fragen nach der Spec „Reihenfolge der Auswahl“ und „Fragen auswählen“: Kategorie zuerst, danach Auffüllen aus den übrigen Kategorien. Innerhalb jeder Gruppe kommen nie gestellte Fragen in zufälliger Reihenfolge, dann gestellte nach ältestem `lastAskedAt`. Ausgeschlossene Kennungen fallen weg, die Anzahl wird begrenzt. Den Zufall bekommt sie als `java.util.random.RandomGenerator` übergeben. |
| `QuestionCatalog` | Schnittstelle | `categories()` liefert `List<CatalogCategory>` in der Reihenfolge `position`, nur Kategorien mit mindestens einer auswählbaren Frage. `pick(Optional<String> category, int count, Set<String> excluded)` liefert `List<CatalogQuestion>`. `markAsked(String questionId)` vermerkt, dass die Frage gestellt wurde. |
| `PostgresQuestionCatalog` | Umsetzung in `de.friendsduel.storage` | Liest Fragen und Nutzung mit `JdbcClient`, wendet `QuestionRules` und `QuestionSelection` an und schreibt die Nutzung. Die Zeit kommt aus der `Clock`-Bean. Den Zufall erzeugt die Klasse selbst mit `new java.util.Random()`. Das ist thread-sicher, was nötig ist, weil der Katalog eine gemeinsam genutzte Bean ist und mehrere Räume gleichzeitig auswählen können. Ein zweiter, paketinterner Konstruktor nimmt einen festen `RandomGenerator` für Tests an, nach dem Muster von `RoomRegistry`. Eine neue Bean ist dafür nicht nötig. |

Die Fachlogik liegt nicht in SQL. So lässt sich die Reihenfolge ohne Datenbank und mit festem Zufall prüfen, und die Datenbankschicht bleibt so dünn wie bei den Räumen.

### 2. Datenbankschema (Flyway `V2__question_catalog.sql`)

| Tabelle | Spalten | Schlüssel und Bedingungen |
|---|---|---|
| `categories` | `id varchar(32)`, `name varchar(64) not null`, `position integer not null` | Primärschlüssel `id`, `position` eindeutig. |
| `questions` | `id varchar(16)`, `category varchar(32) not null` (Fremdschlüssel auf `categories(id)`), `enabled boolean not null default true`, `content jsonb not null` | Primärschlüssel `id`, also eindeutige Kennung. Kein weiterer Index, denn gefiltert wird in Java (Entscheidung 4). |
| `question_usage` | `question_id varchar(16)`, `last_asked_at timestamptz not null`, `times_asked integer not null` | Primärschlüssel `question_id`, Fremdschlüssel auf `questions(id)` mit `on delete cascade`. |

- `content` hält das Dokument einer Frage in der Form der Vorlage: `{"question": "...", "answers": [{"id", "text", "points", "synonyms": [...]}]}`. Kennung und Kategorie stehen nur in den Spalten, nicht doppelt im Dokument.
- Die Datenbank prüft die Regeln aus „Gültige Frage“ nicht. Eine spätere Pflege-Seite soll ungültige Fragen speichern und mit ihren Verstößen anzeigen können, und die Spec verlangt, dass ungültige Fragen im Katalog bleiben.
- Der Fremdschlüssel sorgt dafür, dass `markAsked` für eine unbekannte Kennung nichts anlegt.

### 3. Startbestand per Flyway `V3__question_catalog_seed.sql`

- Die Migration enthält die 8 Kategorien und die 400 Fragen als `INSERT`-Zeilen. Das Dokument steht als `jsonb`-Literal in Dollar-Quoting (`$q$…$q$`), damit Anführungszeichen und Apostrophe im Text nichts brechen.
- Sie wird einmalig aus `startbestand.json` erzeugt. Das Erzeugerskript liegt nicht im Repository, maßgeblich ist danach die SQL-Datei. Kennungen, Kategorien, Reihenfolge, Texte, Punkte und Synonyme werden unverändert übernommen.
- „Nur einmal“ ergibt sich aus Flyway: Jede Version läuft genau einmal, ihr Verlauf liegt in `flyway_schema_history`. Ein späterer Start setzt nichts zurück. Eine per `pg_dump` wiederhergestellte Datenbank enthält den Verlauf und wird ebenfalls nicht neu befüllt.
- Schema und Daten stehen in getrennten Versionen, damit das Schema lesbar bleibt.

### 4. Datenfluss

```
 Rundentyp (später Umfragebrett)
      |  pick(kategorie, n, ausgeschlossen)        markAsked(id)
      v                                                  |
 PostgresQuestionCatalog                                 |
      |  1 Abfrage: questions (enabled) LEFT JOIN         |
      |    question_usage                                 |
      v                                                  v
 Zeilen -> CatalogQuestion (Dokument lesen)       INSERT ... ON CONFLICT
      |  QuestionRules: ungültig -> Warnung, weg     (question_id) DO UPDATE
      v                                           times_asked + 1,
 QuestionSelection(Kategorie, Nutzung, Zufall)    last_asked_at = clock
      v
 List<CatalogQuestion>
```

- `pick` liest bei jeder Anfrage alle eingeschalteten Fragen mit ihrer Nutzung in einer Abfrage. Bei 400 bis wenigen tausend Fragen ist das billig, und es gibt keinen Zwischenspeicher, der veralten könnte.
- `categories()` nutzt dieselbe Lese- und Prüfstrecke, liest dazu Namen und Reihenfolge aus `categories` und zählt nur auswählbare Fragen, also gültige und eingeschaltete.
- Schreibend greift nur `markAsked` zu, und nur auf `question_usage`. Gegen gleichzeitige Meldungen aus mehreren Räumen hilft das atomare Upsert.

### 5. Fehlerverhalten

- **Dokument nicht lesbar** (fehlende Felder, falsche Typen; syntaktisch kaputtes JSON nimmt eine `jsonb`-Spalte gar nicht erst an): Die Frage wird mit einer Warnung im Log übersprungen, wie es `PostgresRoomStore` bei Räumen macht. Die übrigen Fragen bleiben auswählbar.
- **Frage verstößt gegen die Regeln:** Sie wird übersprungen, und die Warnung nennt Kennung und Verstöße. Die Frage bleibt in der Tabelle.
- **Unbekannte Kennung bei `markAsked`:** Der Fremdschlüssel verhindert die Zeile. Die Verletzung wird als „nichts zu tun“ behandelt und nicht als Fehler weitergereicht.
- **Datenbank nicht erreichbar:** Die Ausnahme geht an den Aufrufer weiter, wie bei den Stores. Der Server startet ohne Datenbank ohnehin nicht.

### 6. Tests

| Ebene | Gegenstand | Infrastruktur |
|---|---|---|
| Unit | `QuestionRules`: alle Regeln einschließlich der Grenzen | keine |
| Unit | `QuestionSelection`: Reihenfolge, Auffüllen, Ausschluss, Begrenzung, leerer Bestand | fester `RandomGenerator` |
| Datenbank | `PostgresQuestionCatalog`: Startbestand (400 Fragen, 8 Kategorien mit Namen und Reihenfolge, je 50, Beispielfrage `q0001`, alle gültig), Schalten, ungültige und unlesbare Zeilen, `markAsked` mit Neustart-Simulation (neue Instanz auf derselben Datenbank), unbekannte Kennung | `TestDatabase.migratedDataSource()` mit V1 bis V3, `ArtificialTime` |
| Spring-Kontext | Der Katalog ist als Bean verfügbar und liefert nach dem Start 8 Kategorien mit je 50 Fragen | `FreshDatabaseInitializer` |

Fragen werden in Datenbanktests per SQL abgeschaltet oder kaputt gemacht. Dafür braucht es keinen Schreibweg in der App.

## Risks / Trade-offs

- [Die Migration `V3` darf nach der Auslieferung nicht mehr geändert werden, sonst bricht Flyway wegen der Prüfsumme ab] → Korrekturen an Fragen gehen über eine neue Migration oder später über die Pflege-Seite. Ein Kommentar am Kopf von `V3` sagt das.
- [Ohne Pflege-Seite ändert man Fragen nur per SQL direkt in der Datenbank] → So gewollt (proposal.md). Das README nennt das.
- [Alles in Java zu ordnen skaliert nicht auf sehr große Kataloge] → Bei der erwarteten Größe von hunderten Fragen unkritisch. Wächst der Katalog stark, kann die Vorauswahl später in SQL wandern, ohne dass sich die Schnittstelle ändert.
- [Die zufällige Reihenfolge nie gestellter Fragen macht Tests unscharf] → `QuestionSelection` bekommt den Zufall übergeben, und Tests nutzen einen festen Startwert.

## Migration Plan

1. Mit der neuen Version legt Flyway beim nächsten Start `categories`, `questions` und `question_usage` an und spielt die 8 Kategorien und 400 Fragen ein. Das läuft ohne Zutun des Gastgebers und ohne neue Einstellung.
2. Die bestehende Sicherung per `pg_dump` umfasst den Katalog und seine Nutzung. Das README ergänzt dort einen Satz.
3. **Rückweg:** Die Vorversion auschecken und neu starten. Flyway (ab Version 9, hier 12.x) ignoriert beim Prüfen angewandte Migrationen, die es nicht kennt (`ignoreMigrationPatterns` ist standardmäßig `*:future`). Die Vorversion startet also normal und beachtet die Tabellen `categories`, `questions` und `question_usage` nicht. Katalog und Nutzung bleiben dabei erhalten, und ein erneutes Update findet V2 und V3 bereits angewandt vor. Eine Sicherung muss dafür nicht eingespielt werden. Wird trotzdem eine Sicherung von vor dem Update eingespielt, löscht `pg_dump --clean` nur Objekte, die in der Sicherung stehen. Die drei Tabellen bleiben dann zurück, während der Flyway-Verlauf auf V1 zurückfällt, und das nächste Update scheitert an `V2`. In diesem Fall müssen `question_usage`, `questions` und `categories` nach dem Einspielen von Hand gelöscht werden.
