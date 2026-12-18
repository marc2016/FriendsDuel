package de.friendsduel.bluff;

import java.util.List;

/** A bluff question with its right answer, equal forms of it, decoys and source. */
public record BluffQuestion(
    String id,
    String pack,
    String question,
    String answer,
    List<String> variants,
    List<String> decoys,
    String source,
    String difficulty) {

  public BluffQuestion {
    variants = List.copyOf(variants);
    decoys = List.copyOf(decoys);
  }
}
