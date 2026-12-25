package de.friendsduel.content;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * A field of the form in which the site admin edits an entry.
 *
 * @param name the key in the content of the entry
 * @param options the values to choose from, for a choice
 * @param fields the fields of each item, for groups
 * @param key the field that tells the items of groups apart. With a key, only the items that are
 *     sent are replaced and all others stay, so that a large entry need not be sent as a whole.
 */
public record ContentField(
    String name,
    String label,
    ContentFieldKind kind,
    boolean optional,
    @Nullable String hint,
    List<String> options,
    List<ContentField> fields,
    @Nullable String key) {

  static ContentField of(String name, String label, ContentFieldKind kind) {
    return new ContentField(name, label, kind, false, null, List.of(), List.of(), null);
  }

  static ContentField choice(String name, String label, List<String> options) {
    return new ContentField(
        name, label, ContentFieldKind.CHOICE, false, null, options, List.of(), null);
  }

  static ContentField groups(String name, String label, ContentField... fields) {
    return new ContentField(
        name, label, ContentFieldKind.GROUPS, false, null, List.of(), List.of(fields), null);
  }

  ContentField withHint(String text) {
    return new ContentField(name, label, kind, optional, text, options, fields, key);
  }

  ContentField notRequired() {
    return new ContentField(name, label, kind, true, hint, options, fields, key);
  }

  ContentField toldApartBy(String field) {
    return new ContentField(name, label, kind, optional, hint, options, fields, field);
  }
}
