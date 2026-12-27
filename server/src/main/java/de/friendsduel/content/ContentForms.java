package de.friendsduel.content;

import static de.friendsduel.content.ContentField.choice;
import static de.friendsduel.content.ContentField.groups;
import static de.friendsduel.content.ContentField.of;
import static de.friendsduel.content.ContentForm.listOf;
import static de.friendsduel.content.ContentForm.mapOf;

import de.friendsduel.words.WordCategoryRules;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.UnaryOperator;

/** The forms of all games with a catalog. A new game with a catalog gets its form here. */
final class ContentForms {

  private static final List<String> DIFFICULTIES = List.of("leicht", "mittel", "schwer");
  private static final ContentField DIFFICULTY =
      choice("difficulty", "Schwierigkeit", DIFFICULTIES);
  private static final UnaryOperator<Map<String, Object>> AS_IT_IS = UnaryOperator.identity();

  static final List<ContentForm> ALL =
      List.of(
          new ContentForm(
              "surveyBoard",
              List.of("question"),
              true,
              List.of(
                  of("question", "Frage", ContentFieldKind.TEXT),
                  groups(
                          "answers",
                          "Antwort",
                          of("text", "Antwort", ContentFieldKind.LINE),
                          of("points", "Punkte", ContentFieldKind.NUMBER),
                          of("synonyms", "Synonyme", ContentFieldKind.LIST).withHint("2 bis 6"))
                      .withHint("5 bis 8 Antworten, zusammen 70 bis 100 Punkte")),
              content -> sorted(withIds(content, "answers"), "answers", "points")),
          new ContentForm(
              "majorityGame",
              List.of("question"),
              true,
              List.of(
                  of("question", "Frage", ContentFieldKind.TEXT),
                  DIFFICULTY,
                  groups(
                          "likelyAnswers",
                          "Wahrscheinliche Antwort",
                          of("text", "Antwort", ContentFieldKind.LINE),
                          of("share", "Anteil in Prozent", ContentFieldKind.NUMBER),
                          of("variants", "Gleichwertige Formen", ContentFieldKind.LIST))
                      .withHint("5 bis 10 Antworten, zusammen höchstens 100 Prozent")),
              content -> sorted(content, "likelyAnswers", "share")),
          new ContentForm(
              "whoAmI",
              List.of("term"),
              true,
              List.of(
                  of("term", "Begriff", ContentFieldKind.LINE),
                  choice("category", "Kategorie", List.of("Person", "Figur", "Tier", "Gegenstand")),
                  DIFFICULTY,
                  of("accepted", "Gültige Formen", ContentFieldKind.LIST)),
              content -> {
                content.putIfAbsent("traits", Map.of());
                return withMainAnswer(content, "term", "accepted");
              }),
          new ContentForm(
              "estimationDuel",
              List.of("question"),
              true,
              List.of(
                  of("question", "Frage", ContentFieldKind.TEXT),
                  of("answer", "Richtige Zahl", ContentFieldKind.NUMBER),
                  of("unit", "Einheit", ContentFieldKind.LINE),
                  of("source", "Quelle", ContentFieldKind.LINE),
                  of("asOf", "Stand", ContentFieldKind.LINE).withHint("etwa 2025 oder zeitlos"),
                  DIFFICULTY),
              AS_IT_IS),
          new ContentForm(
              "undercover",
              List.of("civilian", "undercover"),
              true,
              List.of(
                  of("civilian", "Wort der Mehrheit", ContentFieldKind.LINE),
                  of("undercover", "Wort des Spions", ContentFieldKind.LINE),
                  DIFFICULTY),
              AS_IT_IS),
          new ContentForm(
              "wordRound",
              List.of("name"),
              true,
              List.of(
                  of("name", "Kategorie", ContentFieldKind.LINE),
                  of("description", "Beschreibung", ContentFieldKind.LINE),
                  groups(
                          "letters",
                          "Buchstabe",
                          choice("letter", "Buchstabe", WordCategoryRules.ALLOWED_LETTERS),
                          choice(
                              "difficulty",
                              "Schwierigkeit",
                              List.of("leicht", "mittel", "schwer", "zu wenig")),
                          groups(
                              "entries",
                              "Wort",
                              of("text", "Wort", ContentFieldKind.LINE),
                              of("variants", "Gleichwertige Formen", ContentFieldKind.LIST),
                              of("likely", "Fällt vielen ein", ContentFieldKind.SWITCH)))
                      .withHint("Ein Buchstabe ist ab 3 Wörtern spielbar.")
                      .toldApartBy("letter")),
              content -> {
                content.put(
                    "letters",
                    listOf(content.get("letters")).stream()
                        .map(letter -> withIds(mapOf(letter), "entries"))
                        .toList());
                return content;
              }),
          new ContentForm(
              "taboo",
              List.of("term"),
              true,
              List.of(
                  of("term", "Begriff", ContentFieldKind.LINE),
                  of("variants", "Gleichwertige Formen", ContentFieldKind.LIST),
                  groups(
                          "forbidden",
                          "Verbotenes Wort",
                          of("word", "Wort", ContentFieldKind.LINE),
                          of("forms", "Weitere Formen", ContentFieldKind.LIST))
                      .withHint("Genau 5 Wörter"),
                  of("termParts", "Teile des Begriffs", ContentFieldKind.LIST)
                      .notRequired()
                      .withHint("Auch verboten, stehen aber nicht auf der Karte"),
                  DIFFICULTY),
              AS_IT_IS),
          new ContentForm(
              "musicQuiz",
              List.of("title", "artist"),
              true,
              List.of(
                  of("title", "Titel", ContentFieldKind.LINE),
                  of("artist", "Interpret", ContentFieldKind.LINE),
                  of("year", "Jahr", ContentFieldKind.NUMBER),
                  DIFFICULTY,
                  of("acceptedTitles", "Weitere gültige Titel", ContentFieldKind.LIST),
                  of("acceptedArtists", "Weitere gültige Interpreten", ContentFieldKind.LIST),
                  of("confusions", "Verwechslungen", ContentFieldKind.LIST)
                      .withHint("Ähnliche Antworten, die falsch sind"),
                  of("deezerTrackId", "Nummer bei Deezer", ContentFieldKind.NUMBER)
                      .notRequired()
                      .withHint("Die Zahl am Ende der Adresse des Lieds auf deezer.com"),
                  of("search", "Suche bei Deezer", ContentFieldKind.LINE)
                      .notRequired()
                      .withHint("Wird gebraucht, wenn die Nummer fehlt")),
              AS_IT_IS),
          new ContentForm(
              "pictureZoom",
              List.of("answer"),
              true,
              List.of(
                  of("answer", "Lösung", ContentFieldKind.LINE),
                  of("accepted", "Richtige Antworten", ContentFieldKind.LIST),
                  of("tooGeneral", "Zu allgemeine Antworten", ContentFieldKind.LIST),
                  of("confusions", "Verwechslungen", ContentFieldKind.LIST),
                  DIFFICULTY,
                  of("file", "Bilddatei", ContentFieldKind.LINE)
                      .withHint("Name der Datei auf Wikimedia Commons, ohne „File:“"),
                  of("author", "Urheber", ContentFieldKind.TEXT).notRequired(),
                  of("licence", "Lizenz", ContentFieldKind.LINE)
                      .withHint("Erlaubt sind Public domain, CC0, CC BY und CC BY-SA"),
                  of("licenceUrl", "Adresse der Lizenz", ContentFieldKind.LINE).notRequired(),
                  of("focusX", "Bildmitte von links", ContentFieldKind.DECIMAL)
                      .notRequired()
                      .withHint("0 bis 1, leer ist die Mitte"),
                  of("focusY", "Bildmitte von oben", ContentFieldKind.DECIMAL)
                      .notRequired()
                      .withHint("0 bis 1, leer ist die Mitte")),
              content -> withMainAnswer(content, "answer", "accepted")),
          new ContentForm(
              "bluffGame",
              List.of("question"),
              true,
              List.of(
                  of("question", "Frage", ContentFieldKind.TEXT),
                  of("answer", "Richtige Antwort", ContentFieldKind.LINE),
                  of("variants", "Gleichwertige Formen", ContentFieldKind.LIST),
                  of("decoys", "Köder", ContentFieldKind.LIST)
                      .withHint("4 bis 8 falsche Antworten"),
                  of("source", "Quelle", ContentFieldKind.LINE),
                  DIFFICULTY),
              AS_IT_IS),
          new ContentForm(
              "drawingGuess",
              List.of("term"),
              true,
              List.of(
                  of("term", "Begriff", ContentFieldKind.LINE),
                  DIFFICULTY,
                  of("accepted", "Gleichwertige Formen", ContentFieldKind.LIST),
                  of("nearMisses", "Knapp daneben", ContentFieldKind.LIST)),
              AS_IT_IS),
          new ContentForm(
              "sameWavelength",
              List.of("left", "right"),
              true,
              List.of(
                  of("left", "Linkes Ende", ContentFieldKind.LINE),
                  of("right", "Rechtes Ende", ContentFieldKind.LINE),
                  of("hints", "Hinweise der Bots", ContentFieldKind.LIST)
                      .withHint("Genau 5, von ganz links bis ganz rechts")),
              AS_IT_IS),
          new ContentForm(
              "pictureWhispers",
              List.of("sentence"),
              true,
              List.of(of("sentence", "Satz", ContentFieldKind.LINE)),
              AS_IT_IS),
          new ContentForm(
              "timeline",
              List.of("title", "event"),
              true,
              List.of(
                  of("title", "Titel", ContentFieldKind.LINE),
                  of("event", "Ereignis", ContentFieldKind.LINE)
                      .withHint("etwa erfunden oder erschienen"),
                  of("year", "Jahr", ContentFieldKind.NUMBER).withHint("Vor Christus mit Minus"),
                  of("about", "Jahr ist nur ungefähr bekannt", ContentFieldKind.SWITCH),
                  of("fact", "Satz zur Auflösung", ContentFieldKind.TEXT),
                  of("source", "Quelle", ContentFieldKind.LINE),
                  of("icon", "Bild", ContentFieldKind.TIMELINE_ICON)),
              AS_IT_IS),
          new ContentForm(
              "mapPin",
              List.of("question"),
              true,
              List.of(
                  of("question", "Aufgabe", ContentFieldKind.LINE),
                  of("answer", "Name des Ortes", ContentFieldKind.LINE),
                  of("region", "Bundesland", ContentFieldKind.LINE),
                  of("latitude", "Breitengrad", ContentFieldKind.DECIMAL).withHint("etwa 52,5186"),
                  of("longitude", "Längengrad", ContentFieldKind.DECIMAL).withHint("etwa 13,4083"),
                  of("source", "Quelle", ContentFieldKind.LINE)),
              AS_IT_IS),
          new ContentForm(
              "countryOutlines",
              List.of("name"),
              false,
              List.of(
                  of("name", "Name", ContentFieldKind.LINE),
                  of("accepted", "Richtige Antworten", ContentFieldKind.LIST),
                  of("confusions", "Verwechslungen", ContentFieldKind.LIST),
                  of("place", "Hauptstadt oder größter Ort", ContentFieldKind.LINE),
                  of("fact", "Satz zur Auflösung", ContentFieldKind.TEXT)),
              content -> withMainAnswer(content, "name", "accepted")),
          new ContentForm(
              "quizCake",
              List.of("question"),
              true,
              List.of(
                  of("question", "Frage", ContentFieldKind.TEXT),
                  of("answer", "Richtige Antwort", ContentFieldKind.LINE),
                  of("wrong", "Falsche Antworten", ContentFieldKind.LIST).withHint("Genau 3"),
                  DIFFICULTY),
              AS_IT_IS));

  private ContentForms() {}

  // The rules of these games ask for the main answer among the right ones, the outlines first.
  private static Map<String, Object> withMainAnswer(
      Map<String, Object> content, String main, String accepted) {
    List<Object> answers = new ArrayList<>(listOf(content.get(accepted)));
    Object mainAnswer = content.get(main);
    answers.remove(mainAnswer);
    answers.addFirst(mainAnswer);
    content.put(accepted, answers);
    return content;
  }

  private static Map<String, Object> withIds(Map<String, Object> content, String groups) {
    List<Map<String, Object>> items = new ArrayList<>();
    for (Object item : listOf(content.get(groups))) {
      Map<String, Object> withId = mapOf(item);
      withId.computeIfAbsent("id", missing -> OwnId.create());
      items.add(withId);
    }
    content.put(groups, items);
    return content;
  }

  /** The most common answer comes first. */
  private static Map<String, Object> sorted(
      Map<String, Object> content, String groups, String number) {
    content.put(
        groups,
        listOf(content.get(groups)).stream()
            .map(ContentForm::mapOf)
            .sorted(
                Comparator.comparingLong(
                        (Map<String, Object> item) -> ((Number) item.get(number)).longValue())
                    .reversed())
            .toList());
    return content;
  }
}
