package de.friendsduel.round.taboo;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(TabooEffect.TabooTurnStarted.class),
  @JsonSubTypes.Type(TabooEffect.TabooCardDone.class),
  @JsonSubTypes.Type(TabooEffect.TabooHinted.class),
  @JsonSubTypes.Type(TabooEffect.TabooMissed.class),
  @JsonSubTypes.Type(TabooEffect.TabooTurnOver.class)
})
public sealed interface TabooEffect {

  @JsonTypeName("turnStarted")
  record TabooTurnStarted(Team team, String explainer) implements TabooEffect {}

  /** Names the term only once the card is done. */
  @JsonTypeName("cardDone")
  record TabooCardDone(
      Team team,
      String explainer,
      String term,
      TabooOutcome outcome,
      @Nullable String by,
      int turnPoints)
      implements TabooEffect {}

  @JsonTypeName("hinted")
  record TabooHinted(String player, String text) implements TabooEffect {}

  @JsonTypeName("missed")
  record TabooMissed(String player, String text) implements TabooEffect {}

  @JsonTypeName("turnOver")
  record TabooTurnOver(Team team, String explainer, int points) implements TabooEffect {}
}
