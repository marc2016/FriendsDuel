package de.friendsduel.round.whoami;

import de.friendsduel.whoami.WhoAmITerm;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

final class Terms {

  static final WhoAmITerm ANGELA_MERKEL =
      term("wer-pr-0001", "promis", "Angela Merkel", "Person", "Merkel", "Angie");
  static final WhoAmITerm PINGUIN = term("wer-ti-0096", "tiere", "Pinguin", "Tier");
  static final WhoAmITerm PUMUCKL = term("wer-fi-0010", "figuren", "Pumuckl", "Figur");
  static final WhoAmITerm TOASTER = term("wer-di-0006", "dinge", "Toaster", "Gegenstand");
  static final WhoAmITerm ELEFANT = term("wer-ti-0001", "tiere", "Elefant", "Tier");
  static final WhoAmITerm GIRAFFE = term("wer-ti-0002", "tiere", "Giraffe", "Tier");
  static final WhoAmITerm EISBAER = term("wer-ti-0003", "tiere", "Eisbär", "Tier");

  private Terms() {}

  private static WhoAmITerm term(
      String id, String pack, String term, String category, String... otherForms) {
    List<String> accepted = Stream.concat(Stream.of(term), Arrays.stream(otherForms)).toList();
    return new WhoAmITerm(id, pack, term, category, "leicht", accepted, Map.of());
  }
}
