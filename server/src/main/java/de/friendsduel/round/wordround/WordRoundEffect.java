package de.friendsduel.round.wordround;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.Map;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(WordRoundEffect.WordRoundFilled.class),
  @JsonSubTypes.Type(WordRoundEffect.WordRoundStopped.class),
  @JsonSubTypes.Type(WordRoundEffect.WordRoundRevealed.class),
  @JsonSubTypes.Type(WordRoundEffect.WordRoundChallenged.class),
  @JsonSubTypes.Type(WordRoundEffect.WordRoundDecided.class),
  @JsonSubTypes.Type(WordRoundEffect.WordRoundScored.class)
})
public sealed interface WordRoundEffect {

  @JsonTypeName("filled")
  record WordRoundFilled(String player, int filled) implements WordRoundEffect {}

  @JsonTypeName("stopped")
  record WordRoundStopped(String player) implements WordRoundEffect {}

  @JsonTypeName("revealed")
  record WordRoundRevealed(String letter) implements WordRoundEffect {}

  @JsonTypeName("challenged")
  record WordRoundChallenged(int cell) implements WordRoundEffect {}

  @JsonTypeName("decided")
  record WordRoundDecided(int cell, String player, boolean valid) implements WordRoundEffect {}

  @JsonTypeName("scored")
  record WordRoundScored(Map<Team, Integer> points) implements WordRoundEffect {}
}
