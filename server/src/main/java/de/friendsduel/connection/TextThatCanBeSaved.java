package de.friendsduel.connection;

import tools.jackson.core.JsonParser;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.deser.std.StdDeserializer;

/**
 * Reads texts of devices without what PostgreSQL cannot store in {@code jsonb}: the character zero
 * and half characters, as they are left when a device cuts a text off in the middle of an emoji.
 * One such text in a room would keep the whole room from being saved.
 */
final class TextThatCanBeSaved extends StdDeserializer<String> {

  TextThatCanBeSaved() {
    super(String.class);
  }

  @Override
  public String deserialize(JsonParser parser, DeserializationContext context) {
    String text = parser.getValueAsString();
    if (text == null) {
      return (String) context.handleUnexpectedToken(getValueType(context), parser);
    }
    return cleaned(text);
  }

  static String cleaned(String text) {
    if (text.codePoints().allMatch(TextThatCanBeSaved::canBeSaved)) {
      return text;
    }
    return text.codePoints()
        .filter(TextThatCanBeSaved::canBeSaved)
        .collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append)
        .toString();
  }

  private static boolean canBeSaved(int codePoint) {
    return codePoint != 0 && Character.getType(codePoint) != Character.SURROGATE;
  }
}
