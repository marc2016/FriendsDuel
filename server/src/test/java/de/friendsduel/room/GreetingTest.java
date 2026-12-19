package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class GreetingTest {

  @Test
  void withMorePeopleThanSentencesEveryoneGetsOneAndSentencesRepeatOnlyOnceAllWereHeard() {
    List<Integer> sentences = Greeting.sentenceNumbers(7, 3, 7);

    assertThat(sentences).hasSize(7);
    assertThat(sentences.subList(0, 3)).containsExactlyInAnyOrder(0, 1, 2);
    assertThat(sentences.subList(3, 6)).containsExactlyInAnyOrder(0, 1, 2);
    assertThat(sentences.get(6)).isBetween(0, 2);
  }

  @Test
  void theSentencesComeInAnotherOrderFromEveningToEvening() {
    assertThat(Greeting.sentenceNumbers(12, 12, 1))
        .isNotEqualTo(Greeting.sentenceNumbers(12, 12, 2));
  }
}
