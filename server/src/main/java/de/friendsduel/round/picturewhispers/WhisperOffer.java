package de.friendsduel.round.picturewhispers;

import de.friendsduel.room.Nickname;
import de.friendsduel.round.picturewhispers.WhisperStep.Text;
import java.util.List;
import org.jspecify.annotations.Nullable;

/** The start sentences a player may choose from, and the number of the chosen one from 1 on. */
record WhisperOffer(Nickname player, List<String> sentences, @Nullable Integer chosen) {

  WhisperOffer {
    sentences = List.copyOf(sentences);
  }

  WhisperOffer withChoice(int number) {
    return new WhisperOffer(player, sentences, number);
  }

  WhisperChain chain() {
    String sentence = chosen == null ? sentences.getFirst() : sentences.get(chosen - 1);
    return new WhisperChain(List.of(new Text(player, sentence)));
  }
}
