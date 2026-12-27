package de.friendsduel.content;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.UnaryOperator;
import java.util.stream.Collectors;
import org.jspecify.annotations.Nullable;

/**
 * How the entries of one game are edited.
 *
 * @param titleFields the fields that name an entry in a list
 * @param extendable whether entries can be added
 * @param completion fills in what the form does not ask for
 */
record ContentForm(
    String game,
    List<String> titleFields,
    boolean extendable,
    List<ContentField> fields,
    UnaryOperator<Map<String, Object>> completion) {

  private static final String ID = "id";

  /** The content to save, and what is missing in it. */
  record Filled(Map<String, Object> content, List<String> problems) {}

  String titleOf(Map<String, Object> content) {
    return titleFields.stream()
        .map(content::get)
        .filter(Objects::nonNull)
        .map(Object::toString)
        .collect(Collectors.joining(" – "));
  }

  /** Takes over the fields of the form; everything else in the stored content stays as it is. */
  Filled fill(Map<String, Object> stored, Map<String, Object> sent) {
    List<String> problems = new ArrayList<>();
    Map<String, Object> filled = new LinkedHashMap<>(stored);
    filled.putAll(valuesOf(fields, stored, sent, "", problems));
    return new Filled(problems.isEmpty() ? completion.apply(filled) : filled, problems);
  }

  private static Map<String, Object> valuesOf(
      List<ContentField> fields,
      Map<String, Object> stored,
      Map<String, Object> sent,
      String place,
      List<String> problems) {
    Map<String, Object> values = new LinkedHashMap<>();
    for (ContentField field : fields) {
      Object value = sent.get(field.name());
      values.put(
          field.name(),
          switch (field.kind()) {
            case LINE, TEXT, TIMELINE_ICON -> text(field, value, place, problems);
            case CHOICE -> choice(field, value, place, problems);
            case NUMBER, DECIMAL -> number(field, value, place, problems);
            case SWITCH -> Boolean.TRUE.equals(value);
            case LIST -> lines(field, value);
            case GROUPS -> items(field, stored.get(field.name()), value, place, problems);
          });
    }
    return values;
  }

  private static @Nullable List<String> lines(ContentField field, @Nullable Object value) {
    List<String> lines =
        listOf(value).stream()
            .filter(String.class::isInstance)
            .map(text -> oneLine((String) text))
            .filter(text -> !text.isEmpty())
            .toList();
    return lines.isEmpty() && field.optional() ? null : lines;
  }

  private static @Nullable String text(
      ContentField field, @Nullable Object value, String place, List<String> problems) {
    String text = "";
    if (value instanceof String typed) {
      text = field.kind() == ContentFieldKind.TEXT ? typed.strip() : oneLine(typed);
    }
    if (!text.isEmpty()) {
      return text;
    }
    if (!field.optional()) {
      problems.add("%s„%s“ fehlt.".formatted(place, field.label()));
    }
    return null;
  }

  private static @Nullable String choice(
      ContentField field, @Nullable Object value, String place, List<String> problems) {
    if (value instanceof String chosen && field.options().contains(chosen)) {
      return chosen;
    }
    problems.add("%sBitte wähle „%s“ aus.".formatted(place, field.label()));
    return null;
  }

  private static @Nullable Number number(
      ContentField field, @Nullable Object value, String place, List<String> problems) {
    if (value == null && field.optional()) {
      return null;
    }
    boolean whole = field.kind() == ContentFieldKind.NUMBER;
    if (value instanceof Integer || value instanceof Long || value instanceof Double && !whole) {
      return (Number) value;
    }
    problems.add(
        "%s„%s“ braucht eine %s.".formatted(place, field.label(), whole ? "ganze Zahl" : "Zahl"));
    return null;
  }

  private static List<Map<String, Object>> items(
      ContentField field,
      @Nullable Object stored,
      @Nullable Object sent,
      String place,
      List<String> problems) {
    List<Map<String, Object>> items = new ArrayList<>();
    int position = 0;
    for (Object item : listOf(sent)) {
      position++;
      Map<String, Object> fields = mapOf(item);
      Object name = field.key() == null ? position : fields.get(field.key());
      String placeOfItem = "%s%s %s: ".formatted(place, field.label(), name);
      Map<String, Object> values = new LinkedHashMap<>();
      if (fields.get(ID) instanceof String id && !id.isBlank()) {
        values.put(ID, id);
      }
      values.putAll(valuesOf(field.fields(), Map.of(), fields, placeOfItem, problems));
      items.add(values);
    }
    return field.key() == null ? items : merged(field.key(), stored, items);
  }

  private static List<Map<String, Object>> merged(
      String key, @Nullable Object stored, List<Map<String, Object>> sent) {
    Map<Object, Map<String, Object>> byKey = new LinkedHashMap<>();
    listOf(stored).forEach(item -> byKey.put(String.valueOf(mapOf(item).get(key)), mapOf(item)));
    sent.forEach(item -> byKey.put(String.valueOf(item.get(key)), item));
    return byKey.entrySet().stream()
        .sorted(Map.Entry.comparingByKey(Comparator.comparing(Object::toString)))
        .map(Map.Entry::getValue)
        .toList();
  }

  static List<?> listOf(@Nullable Object value) {
    return value instanceof List<?> list ? list : List.of();
  }

  static Map<String, Object> mapOf(@Nullable Object value) {
    Map<String, Object> map = new LinkedHashMap<>();
    if (value instanceof Map<?, ?> given) {
      given.forEach((name, held) -> map.put(String.valueOf(name), held));
    }
    return map;
  }

  private static String oneLine(String text) {
    return text.replaceAll("\\s+", " ").strip();
  }
}
