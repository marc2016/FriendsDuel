package de.friendsduel.room;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;
import java.util.stream.IntStream;

public record Greeting(Nickname nickname, int sentence) {

  static List<Integer> sentenceNumbers(int people, int sentences, long seed) {
    var random = new Random(seed);
    var numbers = new ArrayList<Integer>();
    while (numbers.size() < people) {
      List<Integer> round = new ArrayList<>(IntStream.range(0, sentences).boxed().toList());
      Collections.shuffle(round, random);
      numbers.addAll(round);
    }
    return List.copyOf(numbers.subList(0, people));
  }
}
