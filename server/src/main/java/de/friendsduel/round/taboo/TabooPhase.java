package de.friendsduel.round.taboo;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;
import java.time.Instant;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(TabooPhase.Ready.class),
  @JsonSubTypes.Type(TabooPhase.Explaining.class),
  @JsonSubTypes.Type(TabooPhase.Closing.class),
  @JsonSubTypes.Type(TabooPhase.Over.class)
})
sealed interface TabooPhase {

  /** Before a turn: who explains next and the result of the turn before. */
  @JsonTypeName("ready")
  record Ready(TimeLimit timeLimit) implements TabooPhase {}

  /**
   * A turn runs; {@code card} is the place of the running card in the deck. The bots take their
   * time from when the card came up and when its latest hint was given; rounds saved before there
   * were such bots know neither.
   */
  @JsonTypeName("explaining")
  record Explaining(
      TimeLimit timeLimit, int card, @Nullable Instant shownAt, @Nullable Instant lastHintAt)
      implements TabooPhase {

    static Explaining showing(TimeLimit timeLimit, int card, Instant at) {
      return new Explaining(timeLimit, card, at, null);
    }

    Explaining hintedAt(Instant at) {
      return new Explaining(timeLimit, card, shownAt, at);
    }
  }

  /** After the last turn: its result, shown for a few seconds. */
  @JsonTypeName("closing")
  record Closing(TimeLimit timeLimit) implements TabooPhase {}

  @JsonTypeName("over")
  record Over() implements TabooPhase {}
}
