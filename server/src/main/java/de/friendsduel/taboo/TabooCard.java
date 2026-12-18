package de.friendsduel.taboo;

import java.util.List;

/** A taboo card: the term, the variants that count as right, and five forbidden words. */
public record TabooCard(
    String id,
    String pack,
    String term,
    List<String> variants,
    List<ForbiddenWord> forbidden,
    String difficulty) {

  public TabooCard {
    variants = List.copyOf(variants);
    forbidden = List.copyOf(forbidden);
  }
}
