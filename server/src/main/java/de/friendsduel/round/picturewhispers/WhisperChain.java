package de.friendsduel.round.picturewhispers;

import de.friendsduel.drawing.Sheet;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.round.CatalogEntry;
import de.friendsduel.round.picturewhispers.WhisperStep.Drawing;
import de.friendsduel.round.picturewhispers.WhisperStep.Text;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

/** A start sentence and what became of it, step by step; it belongs to who chose the sentence. */
record WhisperChain(
    List<WhisperStep> steps,
    // The id of the start sentence in the catalog; chains saved before there were reports have
    // none.
    @Nullable String sentenceId) {

  WhisperChain {
    steps = List.copyOf(steps);
  }

  // Whoever has nothing to pass on is skipped.
  WhisperChain with(WhisperStep step) {
    if (step.blank()) {
      return this;
    }
    List<WhisperStep> more = new ArrayList<>(steps);
    more.add(step);
    return new WhisperChain(more, sentenceId);
  }

  List<CatalogEntry> start() {
    return sentenceId != null && steps.getFirst() instanceof WhisperStep.Text sentence
        ? List.of(new CatalogEntry(sentenceId, sentence.text()))
        : List.of();
  }

  Nickname owner() {
    return steps.getFirst().player();
  }

  void checkVote(Nickname voter, @Nullable Integer number) {
    if (number == null || number < 1 || number > steps.size()) {
      throw new RejectionException("Diesen Schritt gibt es nicht.");
    }
    if (number == 1) {
      throw new RejectionException("Der Startsatz steht nicht zur Wahl.");
    }
    if (numberOfStepBy(voter).filter(number::equals).isPresent()) {
      throw new RejectionException("Das ist dein eigener Schritt.");
    }
  }

  boolean hasStepToVoteForBy(Nickname voter) {
    return steps.stream().skip(1).anyMatch(step -> !step.player().equals(voter));
  }

  // Counted from 1 on, as in the views and in a vote.
  Optional<Integer> numberOfStepBy(Nickname player) {
    return IntStream.rangeClosed(1, steps.size())
        .boxed()
        .filter(number -> steps.get(number - 1).player().equals(player))
        .findFirst();
  }

  // What follows from the last step alone: a sentence is drawn, a drawing is described.
  WhisperStep emptyNextStepOf(Nickname player) {
    return switch (steps.getLast()) {
      case Text text -> new Drawing(player, Sheet.empty());
      case Drawing drawing -> new Text(player, "");
    };
  }
}
