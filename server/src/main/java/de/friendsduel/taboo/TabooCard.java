package de.friendsduel.taboo;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * A taboo card: the term, the variants that count as right, and five forbidden words.
 *
 * @param termParts words the term is made of, such as "Staub" for "Staubsauger". They are forbidden
 *     too, but not printed on the card, because every player expects that.
 */
public record TabooCard(
    String id,
    String pack,
    String term,
    List<String> variants,
    List<ForbiddenWord> forbidden,
    @Nullable List<String> termParts,
    String difficulty) {

  public TabooCard {
    variants = List.copyOf(variants);
    forbidden = List.copyOf(forbidden);
    // A running round saved before cards had parts comes back without them.
    termParts = termParts == null ? List.of() : List.copyOf(termParts);
  }
}
