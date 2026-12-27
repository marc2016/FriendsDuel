package de.friendsduel.round.taboo;

import de.friendsduel.taboo.ForbiddenWord;
import de.friendsduel.taboo.TabooCard;
import java.util.List;

/** Cards for the tests, after the examples of the spec. */
final class Cards {

  static final TabooCard STRAND =
      new TabooCard(
          "tab-fr-0001",
          "freizeit",
          "Strand",
          List.of("Strände"),
          List.of(
              new ForbiddenWord("Sand", List.of()),
              new ForbiddenWord("Meer", List.of("Meere")),
              new ForbiddenWord("Sonne", List.of()),
              new ForbiddenWord("Urlaub", List.of()),
              new ForbiddenWord("baden", List.of("bade", "gebadet"))),
          List.of(),
          "leicht");

  static final TabooCard ZAHNBUERSTE =
      new TabooCard(
          "tab-al-0001",
          "alltag",
          "Zahnbürste",
          List.of("Zahnbürsten"),
          List.of(
              new ForbiddenWord("Zahn", List.of("Zähne")),
              new ForbiddenWord("putzen", List.of("geputzt", "putz")),
              new ForbiddenWord("Mund", List.of("Münder")),
              new ForbiddenWord("Zahnpasta", List.of()),
              new ForbiddenWord("Borste", List.of("Borsten"))),
          List.of(),
          "leicht");

  static final TabooCard MEER =
      new TabooCard(
          "tab-nw-0001",
          "natur-wissen",
          "Meer",
          List.of("Meere"),
          List.of(
              new ForbiddenWord("Wasser", List.of()),
              new ForbiddenWord("Welle", List.of("Wellen")),
              new ForbiddenWord("Salz", List.of()),
              new ForbiddenWord("Ozean", List.of()),
              new ForbiddenWord("Strand", List.of("Strände"))),
          List.of(),
          "leicht");

  static final TabooCard STAUBSAUGER =
      new TabooCard(
          "tab-al-0002",
          "alltag",
          "Staubsauger",
          List.of(),
          List.of(
              new ForbiddenWord("putzen", List.of("putz")),
              new ForbiddenWord("Beutel", List.of()),
              new ForbiddenWord("Boden", List.of()),
              new ForbiddenWord("Teppich", List.of()),
              new ForbiddenWord("Krümel", List.of())),
          List.of("Staub", "saugen", "saugt"),
          "leicht");

  private Cards() {}

  /** A card with the given id and term and five forbidden words that differ from it. */
  static TabooCard card(String id, String term) {
    return new TabooCard(
        id,
        "alltag",
        term,
        List.of(),
        List.of(
            new ForbiddenWord("Eins", List.of()),
            new ForbiddenWord("Zwei", List.of()),
            new ForbiddenWord("Drei", List.of()),
            new ForbiddenWord("Vier", List.of()),
            new ForbiddenWord("Fünf", List.of())),
        List.of(),
        "leicht");
  }
}
