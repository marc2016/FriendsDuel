package de.friendsduel.words;

import java.util.List;

public record WordEntry(String id, String text, List<String> variants, boolean likely) {

  public WordEntry {
    variants = List.copyOf(variants);
  }
}
