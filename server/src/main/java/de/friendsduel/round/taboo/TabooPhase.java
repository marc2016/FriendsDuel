package de.friendsduel.round.taboo;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.round.TimeLimit;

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

  /** A turn runs; {@code card} is the place of the running card in the deck. */
  @JsonTypeName("explaining")
  record Explaining(TimeLimit timeLimit, int card) implements TabooPhase {}

  /** After the last turn: its result, shown for a few seconds. */
  @JsonTypeName("closing")
  record Closing(TimeLimit timeLimit) implements TabooPhase {}

  @JsonTypeName("over")
  record Over() implements TabooPhase {}
}
