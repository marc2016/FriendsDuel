package de.friendsduel.content;

import de.friendsduel.room.RejectionException;
import de.friendsduel.storage.ContentStore;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

/**
 * The questions, terms and cards of all games with a catalog, for the site admin to edit. An entry
 * is found by the id of its round type and its own id; both stay the same whatever is changed.
 */
@Component
public class ContentLibrary {

  private static final TypeReference<Map<String, Object>> CONTENT = new TypeReference<>() {};

  private final ContentStore store;
  private final JsonMapper json;
  private final Map<String, ContentRules> rules;
  private final Map<String, ContentForm> forms =
      ContentForms.ALL.stream().collect(Collectors.toMap(ContentForm::game, Function.identity()));

  /** What is known about a game whose content can be edited. */
  public record Catalog(
      String game, boolean extendable, List<ContentStore.Pack> packs, List<ContentField> fields) {}

  /** The problems say why the game never plays the entry. */
  public record Entry(
      String game,
      String id,
      String pack,
      String title,
      boolean enabled,
      String version,
      Map<String, Object> content,
      List<String> problems) {}

  public record Results(int found, List<Entry> entries) {}

  /** What was asked for. Without a game or pack all are searched. */
  public record Search(
      String text, @Nullable String game, @Nullable String pack, ContentState state) {}

  /** An entry breaks the rules of its game and was not saved. */
  public static final class BrokenRulesException extends RuntimeException {

    private static final long serialVersionUID = 1L;
    private final transient List<String> problems;

    BrokenRulesException(List<String> problems) {
      super(String.join(" ", problems));
      this.problems = List.copyOf(problems);
    }

    public List<String> problems() {
      return problems;
    }
  }

  ContentLibrary(ContentStore store, JsonMapper json, List<ContentRules> rules) {
    this.store = store;
    this.json = json;
    this.rules = rules.stream().collect(Collectors.toMap(ContentRules::game, Function.identity()));
  }

  public List<Catalog> catalogs() {
    return ContentForms.ALL.stream()
        .map(form ->
            new Catalog(form.game(), form.extendable(), store.packs(form.game()), form.fields()))
        .toList();
  }

  /** The entries that hold every word of the text, in any field or in their id. */
  public Results search(Search search, int limit) {
    List<String> words =
        Stream.of(search.text().toLowerCase(Locale.GERMAN).split("\\s+"))
            .filter(word -> !word.isEmpty())
            .toList();
    List<Entry> found = new ArrayList<>();
    int count = 0;
    for (ContentForm form :
        search.game() == null ? ContentForms.ALL : List.of(form(search.game()))) {
      for (ContentStore.Entry stored : store.entries(form.game())) {
        if (search.pack() != null && !search.pack().equals(stored.pack())
            || !isInState(search.state(), form, stored)) {
          continue;
        }
        Map<String, Object> content = json.readValue(stored.content(), CONTENT);
        if (!words.isEmpty() && !holds(stored.id(), content, words)) {
          continue;
        }
        count++;
        if (found.size() < limit) {
          found.add(entryOf(form, stored, content));
        }
      }
    }
    return new Results(count, found);
  }

  public Entry entry(String game, String id) {
    ContentForm form = form(game);
    ContentStore.Entry stored = stored(game, id);
    return entryOf(form, stored, json.readValue(stored.content(), CONTENT));
  }

  public Entry switchEntry(String game, String id, boolean enabled) {
    form(game);
    if (!store.switchEntry(game, id, enabled)) {
      throw unknownEntry();
    }
    return entry(game, id);
  }

  /** Adds an entry, which its game may play from the next round on. */
  public Entry add(String game, String pack, Map<String, Object> sent) {
    ContentForm form = form(game);
    if (!form.extendable()) {
      throw new RejectionException("In diesem Spiel lassen sich keine Einträge ergänzen.");
    }
    String id = OwnId.create();
    store.add(game, id, pack, checked(form, id, pack, Map.of(), sent));
    return entry(game, id);
  }

  /** Corrects an entry, unless someone else has changed it since the given version was shown. */
  public Entry correct(
      String game, String id, String version, String pack, Map<String, Object> sent) {
    ContentForm form = form(game);
    ContentStore.Entry stored = stored(game, id);
    String content = checked(form, id, pack, json.readValue(stored.content(), CONTENT), sent);
    if (!store.replace(game, id, version, pack, content)) {
      throw new RejectionException(
          "Jemand hat diesen Eintrag inzwischen geändert. Öffne ihn noch einmal.");
    }
    return entry(game, id);
  }

  private String checked(
      ContentForm form,
      String id,
      String pack,
      Map<String, Object> stored,
      Map<String, Object> sent) {
    if (store.packs(form.game()).stream().noneMatch(known -> known.id().equals(pack))) {
      throw new BrokenRulesException(List.of("Bitte wähle ein Paket aus."));
    }
    ContentForm.Filled filled = form.fill(stored, sent);
    if (!filled.problems().isEmpty()) {
      throw new BrokenRulesException(filled.problems());
    }
    String content = json.writeValueAsString(filled.content());
    List<String> violations = rulesOf(form).violationsOf(id, pack, content);
    if (!violations.isEmpty()) {
      throw new BrokenRulesException(violations);
    }
    return content;
  }

  private boolean isInState(ContentState state, ContentForm form, ContentStore.Entry stored) {
    return switch (state) {
      case ALL -> true;
      case ON -> stored.enabled();
      case OFF -> !stored.enabled();
      case OWN -> stored.id().startsWith(OwnId.PREFIX);
      case NOT_PLAYABLE -> !problemsOf(form, stored).isEmpty();
    };
  }

  private Entry entryOf(ContentForm form, ContentStore.Entry stored, Map<String, Object> content) {
    return new Entry(
        form.game(),
        stored.id(),
        stored.pack(),
        form.titleOf(content),
        stored.enabled(),
        stored.version(),
        content,
        problemsOf(form, stored));
  }

  private List<String> problemsOf(ContentForm form, ContentStore.Entry stored) {
    return rulesOf(form).violationsOf(stored.id(), stored.pack(), stored.content());
  }

  private ContentRules rulesOf(ContentForm form) {
    return rules.get(form.game());
  }

  private ContentStore.Entry stored(String game, String id) {
    return store.entry(game, id).orElseThrow(ContentLibrary::unknownEntry);
  }

  private static RejectionException unknownEntry() {
    return new RejectionException("Diesen Eintrag gibt es nicht.");
  }

  private ContentForm form(String game) {
    ContentForm form = forms.get(game);
    if (form == null) {
      throw new RejectionException("Die Inhalte dieses Spiels lassen sich nicht bearbeiten.");
    }
    return form;
  }

  private static boolean holds(String id, Map<String, Object> content, List<String> words) {
    StringBuilder text = new StringBuilder(id);
    collect(content, text);
    String searched = text.toString().toLowerCase(Locale.GERMAN);
    return words.stream().allMatch(searched::contains);
  }

  private static void collect(@Nullable Object value, StringBuilder text) {
    switch (value) {
      case Map<?, ?> map -> map.values().forEach(held -> collect(held, text));
      case List<?> list -> list.forEach(held -> collect(held, text));
      case String string -> text.append('\n').append(string);
      case Number number -> text.append('\n').append(number);
      case null, default -> {
        // Switches are not searched.
      }
    }
  }
}
