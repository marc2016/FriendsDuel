package de.friendsduel.round.picturewhispers;

import de.friendsduel.drawing.Sheet;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.picturewhispers.WhisperStep.Drawing;
import de.friendsduel.round.picturewhispers.WhisperStep.Text;
import java.util.ArrayList;
import java.util.List;

/** A start sentence and what became of it, step by step; it belongs to who chose the sentence. */
record WhisperChain(List<WhisperStep> steps) {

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
    return new WhisperChain(more);
  }

  Nickname owner() {
    return steps.getFirst().player();
  }

  // What follows from the last step alone: a sentence is drawn, a drawing is described.
  WhisperStep emptyNextStepOf(Nickname player) {
    return switch (steps.getLast()) {
      case Text text -> new Drawing(player, Sheet.empty());
      case Drawing drawing -> new Text(player, "");
    };
  }
}
