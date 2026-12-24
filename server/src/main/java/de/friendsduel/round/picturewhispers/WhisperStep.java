package de.friendsduel.round.picturewhispers;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.drawing.Sheet;
import de.friendsduel.drawing.StrokePiece;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.RoundAction;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "kind")
@JsonSubTypes({
  @JsonSubTypes.Type(WhisperStep.Text.class),
  @JsonSubTypes.Type(WhisperStep.Drawing.class)
})
sealed interface WhisperStep {

  Nickname player();

  boolean blank();

  // Whether this is what a player changes with the action.
  boolean takes(RoundAction action);

  @JsonTypeName("text")
  record Text(Nickname player, String text) implements WhisperStep {

    @Override
    public boolean blank() {
      return text.isEmpty();
    }

    @Override
    public boolean takes(RoundAction action) {
      return action == RoundAction.SUGGEST || action == RoundAction.ANSWER;
    }
  }

  @JsonTypeName("drawing")
  record Drawing(Nickname player, Sheet sheet) implements WhisperStep {

    @Override
    public boolean blank() {
      return sheet.strokes().isEmpty();
    }

    @Override
    public boolean takes(RoundAction action) {
      return action == RoundAction.DRAW;
    }

    Drawing with(StrokePiece piece) {
      return new Drawing(player, sheet.with(piece));
    }

    Drawing withoutLastStroke() {
      return new Drawing(player, sheet.withoutLastStroke());
    }
  }
}
