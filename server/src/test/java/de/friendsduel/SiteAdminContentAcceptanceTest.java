package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.content.ContentLibrary;
import de.friendsduel.content.ContentLibrary.Entry;
import de.friendsduel.content.ContentLibrary.Search;
import de.friendsduel.content.ContentState;
import de.friendsduel.estimation.EstimationCatalog;
import de.friendsduel.estimation.EstimationQuestion;
import de.friendsduel.room.RejectionException;
import de.friendsduel.storage.ContentStore;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.function.Consumer;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(
    webEnvironment = WebEnvironment.RANDOM_PORT,
    properties = "friendsduel.site-admin.secret=" + SiteAdminContentAcceptanceTest.SECRET)
class SiteAdminContentAcceptanceTest {

  static final String SECRET = "Sesam öffne die Kataloge";

  @LocalServerPort private int port;
  @Autowired private ContentLibrary library;
  @Autowired private ContentStore store;
  @Autowired private EstimationCatalog estimations;
  @Autowired private JsonMapper json;

  @ParameterizedTest
  @ValueSource(
      strings = {
        "surveyBoard",
        "majorityGame",
        "whoAmI",
        "estimationDuel",
        "undercover",
        "wordRound",
        "taboo",
        "musicQuiz",
        "pictureZoom",
        "bluffGame",
        "drawingGuess",
        "sameWavelength",
        "pictureWhispers",
        "timeline",
        "mapPin",
        "countryOutlines",
        "quizCake"
      })
  void theFormOfEveryGameSavesADeliveredEntryWithoutChangingItAndAddsACopy(String game) {
    List<Entry> delivered =
        library.search(new Search("", game, null, ContentState.ON), 1_000).entries();
    int step = Math.max(1, delivered.size() / 20);

    for (int index = 0; index < delivered.size(); index += step) {
      Entry entry = delivered.get(index);
      Entry saved =
          library.correct(game, entry.id(), entry.version(), entry.pack(), entry.content());
      assertThat(json.<JsonNode>valueToTree(withoutOrder(saved.content())))
          .as(entry.id())
          .isEqualTo(json.valueToTree(withoutOrder(entry.content())));
      assertThat(saved.title()).isNotBlank();
      assertThat(saved.problems()).isEmpty();
    }
    Entry first = delivered.getFirst();
    if (game.equals("countryOutlines")) {
      assertThatThrownBy(() -> library.add(game, first.pack(), first.content()))
          .isInstanceOf(RejectionException.class);
      return;
    }
    Entry added = library.add(game, first.pack(), first.content());
    assertThat(added.id()).startsWith("eigen-").hasSizeLessThanOrEqualTo(16);
    assertThat(added.enabled()).isTrue();
    assertThat(added.problems()).isEmpty();
    assertThat(library.search(new Search("", game, null, ContentState.OWN), 10).entries())
        .extracting(Entry::id)
        .containsExactly(added.id());
  }

  @Test
  void aSearchFindsEntriesOfAllGamesByTheirWordsNumbersAndIdsWithoutRegardToCase() {
    assertThat(titlesOf(new Search("zugspitze METERN 2962", null, null, ContentState.ALL)))
        .containsExactly("Wie hoch ist die Zugspitze, Deutschlands höchster Berg, in Metern?");
    assertThat(titlesOf(new Search("wer-pr-0001", null, null, ContentState.ALL)))
        .containsExactly("Angela Merkel");
    assertThat(titlesOf(new Search("ÖLPREIS ÜBERNATÜRLICH", null, null, ContentState.ALL)))
        .isEmpty();
    assertThat(library.search(new Search("Zugspitze", null, null, ContentState.ALL), 50).entries())
        .extracting(Entry::game)
        .contains("estimationDuel", "mapPin");
  }

  @Test
  void aSearchCanBeLimitedToAPackAndToEntriesThatAreOffAndCountsWhatItDoesNotShow() {
    var heavy = library.search(new Search("", "whoAmI", "geschichte", ContentState.OFF), 5);

    assertThat(heavy.found()).isGreaterThan(5);
    assertThat(heavy.entries())
        .hasSize(5)
        .allSatisfy(entry -> {
          assertThat(entry.pack()).isEqualTo("geschichte");
          assertThat(entry.enabled()).isFalse();
        });
  }

  @Test
  void anEntryThatBreaksTheRulesOfItsGameIsFoundAsNotPlayableWithTheReason() {
    store.add("pictureWhispers", "zu-lang", "tiere", "{\"sentence\":\"" + "x".repeat(61) + "\"}");

    List<Entry> broken =
        library
            .search(new Search("", "pictureWhispers", null, ContentState.NOT_PLAYABLE), 10)
            .entries();

    assertThat(broken).extracting(Entry::id).containsExactly("zu-lang");
    assertThat(broken.getFirst().problems()).containsExactly("Der Satz ist länger als 60 Zeichen.");
  }

  @Test
  void aCorrectedQuestionIsPlayedAsCorrectedAndASwitchedOffOneNotAtAll() {
    Entry before = library.entry("estimationDuel", "est-de-0002");

    library.correct(
        before.game(),
        before.id(),
        before.version(),
        "welt-natur",
        changed(before, content -> content.put("answer", 1494)));

    assertThat(played("est-de-0002"))
        .hasValueSatisfying(question -> {
          assertThat(question.answer()).isEqualTo(1494);
          assertThat(question.pack()).isEqualTo("welt-natur");
        });
    library.switchEntry("estimationDuel", "est-de-0002", false);
    assertThat(played("est-de-0002")).isEmpty();
    library.switchEntry("estimationDuel", "est-de-0002", true);
    assertThat(played("est-de-0002")).isPresent();
  }

  @Test
  void onlyTheLettersThatAreSentAreReplacedAndNewWordsGetAnId() {
    Entry before = library.entry("wordRound", "slf-kl-fluss");
    int letters = ((List<?>) before.content().get("letters")).size();
    var words =
        List.of(
            Map.of("id", "slf-1", "text", "Aare", "variants", List.of(), "likely", true),
            Map.of("text", "Aller", "variants", List.of(), "likely", false),
            Map.of("text", "Amper", "variants", List.of(" ", "die  Ammer"), "likely", false));

    Entry saved =
        library.correct(
            before.game(),
            before.id(),
            before.version(),
            before.pack(),
            changed(
                before,
                content ->
                    content.put(
                        "letters",
                        List.of(Map.of("letter", "A", "difficulty", "mittel", "entries", words)))));

    JsonNode after = json.valueToTree(saved.content().get("letters"));
    assertThat(after).hasSize(letters);
    JsonNode entries = after.get(0).get("entries");
    assertThat(entries).hasSize(3);
    assertThat(entries.get(0).get("id").asString()).isEqualTo("slf-1");
    assertThat(entries.get(1).get("id").asString()).startsWith("eigen-");
    assertThat(entries.get(2).get("variants").toString()).isEqualTo("[\"die Ammer\"]");
  }

  @Test
  void answersAreSortedByTheirPointsAndTheMainAnswerIsAlwaysAccepted() {
    Entry question = library.entry("majorityGame", "maj-al-0001");
    List<?> turned = ((List<?>) question.content().get("likelyAnswers")).reversed();
    Entry sorted =
        library.correct(
            question.game(),
            question.id(),
            question.version(),
            question.pack(),
            changed(question, changes -> changes.put("likelyAnswers", turned)));
    assertThat(shares(sorted)).isSortedAccordingTo((one, other) -> Integer.compare(other, one));

    Entry term = library.entry("whoAmI", "wer-ti-0001");
    Entry renamed =
        library.correct(
            term.game(),
            term.id(),
            term.version(),
            term.pack(),
            changed(term, changes -> changes.put("term", "Umbenanntes Tier")));
    assertThat(renamed.content().get("accepted")).asString().contains("Umbenanntes Tier");
    assertThat(renamed.content().get("traits")).isEqualTo(term.content().get("traits"));
  }

  @Test
  void theSiteAdminSearchesOpensCorrectsAndSwitchesAnEntryAndTheLogNamesIt() throws Exception {
    try (var siteAdmin = BrowserConnection.open(port)) {
      siteAdmin.signInAsSiteAdmin(SECRET);

      JsonNode catalogs = ask(siteAdmin, "{\"type\":\"showContentCatalogs\"}", "contentCatalogs");
      assertThat(catalogs.get("catalogs")).hasSize(17);
      assertThat(catalogs.get("catalogs").get(0).get("name").asString()).isEqualTo("Umfragebrett");

      JsonNode results =
          ask(
              siteAdmin,
              "{\"type\":\"searchContent\",\"text\":\"uc-et-0001\",\"limit\":50}",
              "contentResults");
      assertThat(results.get("found").asInt()).isEqualTo(1);
      assertThat(results.get("entries").get(0).get("title").asString()).isEqualTo("Kaffee – Tee");

      JsonNode shown =
          ask(
              siteAdmin,
              "{\"type\":\"openContentEntry\",\"game\":\"undercover\",\"entry\":\"uc-et-0001\"}",
              "contentEntryShown");
      String version = shown.get("entry").get("version").asString();

      JsonNode refused = ask(siteAdmin, save(version, "Kaffee", "Kaffee"), "contentNotSaved");
      assertThat(refused.get("problems").get(0).asString())
          .isEqualTo("Die beiden Wörter sind gleich.");
      JsonNode incomplete = ask(siteAdmin, save(version, "Kaffee", " "), "contentNotSaved");
      assertThat(incomplete.get("problems").get(0).asString())
          .isEqualTo("„Wort des Spions“ fehlt.");

      JsonNode saved = ask(siteAdmin, save(version, "Kaffee\\u0000", "Kakao"), "contentSaved");
      assertThat(saved.get("entry").get("content").get("civilian").asString()).isEqualTo("Kaffee");
      assertThat(saved.get("entry").get("content").get("undercover").asString()).isEqualTo("Kakao");

      JsonNode late = ask(siteAdmin, save(version, "Kaffee", "Espresso"), "rejected");
      assertThat(late.get("message").asString())
          .isEqualTo("Jemand hat diesen Eintrag inzwischen geändert. Öffne ihn noch einmal.");

      JsonNode off =
          ask(
              siteAdmin,
              "{\"type\":\"switchContentEntry\",\"game\":\"undercover\",\"entry\":\"uc-et-0001\",\"enabled\":false}",
              "contentSaved");
      assertThat(off.get("entry").get("enabled").asBoolean()).isFalse();

      JsonNode log = ask(siteAdmin, "{\"type\":\"showAdminLog\"}", "adminLogView");
      assertThat(log.get("entries").findValuesAsString("text"))
          .containsSubsequence(
              "Inhalt ausgeschaltet: Undercover, „Kaffee – Kakao“ (uc-et-0001)",
              "Inhalt korrigiert: Undercover, „Kaffee – Kakao“ (uc-et-0001)");
    }
  }

  @Test
  void entriesThatDoNotExistAndGamesWithoutACatalogAreRejected() {
    assertThatThrownBy(() -> library.entry("undercover", "nichts"))
        .hasMessage("Diesen Eintrag gibt es nicht.");
    assertThatThrownBy(() -> library.switchEntry("undercover", "nichts", true))
        .hasMessage("Diesen Eintrag gibt es nicht.");
    assertThatThrownBy(() -> library.entry("posterRound", "matrix"))
        .hasMessage("Die Inhalte dieses Spiels lassen sich nicht bearbeiten.");
    assertThatThrownBy(() -> library.add("undercover", "nichts", Map.of()))
        .hasMessage("Bitte wähle ein Paket aus.");
  }

  @Test
  void withoutSigningInNobodySeesOrChangesContent() throws Exception {
    try (var visitor = BrowserConnection.open(port)) {
      for (String request :
          List.of(
              "{\"type\":\"showContentCatalogs\"}",
              "{\"type\":\"searchContent\",\"text\":\"\",\"limit\":50}",
              "{\"type\":\"openContentEntry\",\"game\":\"whoAmI\",\"entry\":\"wer-pr-0002\"}",
              "{\"type\":\"switchContentEntry\",\"game\":\"whoAmI\",\"entry\":\"wer-pr-0002\",\"enabled\":false}",
              save("", "Kaffee", "Kakao"))) {
        assertThat(ask(visitor, request, "rejected").get("message").asString())
            .isEqualTo("Das darf nur der Hauptadmin.");
      }
      assertThat(library.entry("whoAmI", "wer-pr-0002").enabled()).isTrue();
    }
  }

  private List<String> titlesOf(Search search) {
    return library.search(search, 50).entries().stream().map(Entry::title).toList();
  }

  private Optional<EstimationQuestion> played(String id) {
    return estimations.pick(Optional.empty(), 10_000, Set.of()).stream()
        .filter(question -> question.id().equals(id))
        .findFirst();
  }

  private List<Integer> shares(Entry entry) {
    return json.<JsonNode>valueToTree(entry.content().get("likelyAnswers"))
        .valueStream()
        .map(answer -> answer.get("share").asInt())
        .toList();
  }

  private static Map<String, Object> changed(Entry entry, Consumer<Map<String, Object>> change) {
    Map<String, Object> content = new LinkedHashMap<>(entry.content());
    change.accept(content);
    return content;
  }

  // The main answer may move to the front of the accepted ones; that changes nothing in the game.
  private static Map<String, Object> withoutOrder(Map<String, Object> content) {
    Map<String, Object> sorted = new LinkedHashMap<>(content);
    if (sorted.get("accepted") instanceof List<?> accepted) {
      sorted.put("accepted", accepted.stream().map(Object::toString).sorted().toList());
    }
    sorted.values().removeIf(Objects::isNull);
    return sorted;
  }

  private static String save(String version, String civilian, String undercover) {
    return """
    {"type":"saveContentEntry","game":"undercover","entry":"uc-et-0001",\
    "pack":"essen-trinken","version":"%s",\
    "content":{"civilian":"%s","undercover":"%s","difficulty":"leicht"}}
    """
        .formatted(version, civilian, undercover);
  }

  private static JsonNode ask(BrowserConnection device, String request, String answer)
      throws Exception {
    device.send(request);
    return device.nextMessageOfType(answer);
  }
}
