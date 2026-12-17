package de.friendsduel.majority;

import java.util.List;

public record LikelyAnswer(String text, int share, List<String> variants) {

  public LikelyAnswer {
    variants = List.copyOf(variants);
  }
}
