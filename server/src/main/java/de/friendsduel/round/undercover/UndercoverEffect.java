package de.friendsduel.round.undercover;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.Map;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(UndercoverEffect.UndercoverClueGiven.class),
  @JsonSubTypes.Type(UndercoverEffect.UndercoverVoted.class),
  @JsonSubTypes.Type(UndercoverEffect.UndercoverUnmasked.class),
  @JsonSubTypes.Type(UndercoverEffect.UndercoverRevealed.class),
  @JsonSubTypes.Type(UndercoverEffect.UndercoverGuessAccepted.class)
})
public sealed interface UndercoverEffect {

  @JsonTypeName("clueGiven")
  record UndercoverClueGiven(String player, String text) implements UndercoverEffect {}

  @JsonTypeName("voted")
  record UndercoverVoted(String player) implements UndercoverEffect {}

  @JsonTypeName("unmasked")
  record UndercoverUnmasked(String spy) implements UndercoverEffect {}

  @JsonTypeName("revealed")
  record UndercoverRevealed(
      String spy, Team spyTeam, boolean unmasked, boolean guessRight, Map<Team, Integer> points)
      implements UndercoverEffect {}

  @JsonTypeName("guessAccepted")
  record UndercoverGuessAccepted(String spy, Map<Team, Integer> points)
      implements UndercoverEffect {}
}
