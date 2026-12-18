package de.friendsduel.words;

import java.util.List;

public record WordCategory(
    String id, String pack, String name, String description, List<Letter> letters) {

  public WordCategory {
    letters = List.copyOf(letters);
  }

  public record Letter(String letter, String difficulty, List<WordEntry> entries) {

    public Letter {
      entries = List.copyOf(entries);
    }
  }
}
