package de.friendsduel.round.countryoutlines;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(CountryOutlinesEffect.OutlineMissed.class),
  @JsonSubTypes.Type(CountryOutlinesEffect.OutlineSolved.class),
  @JsonSubTypes.Type(CountryOutlinesEffect.OutlineHintShown.class),
  @JsonSubTypes.Type(CountryOutlinesEffect.OutlineRevealed.class)
})
public sealed interface CountryOutlinesEffect {

  @JsonTypeName("missed")
  record OutlineMissed(String player) implements CountryOutlinesEffect {}

  @JsonTypeName("solved")
  record OutlineSolved(String player, Team team, int points) implements CountryOutlinesEffect {}

  @JsonTypeName("hintShown")
  record OutlineHintShown(int hints) implements CountryOutlinesEffect {}

  @JsonTypeName("revealed")
  record OutlineRevealed(boolean solved) implements CountryOutlinesEffect {}
}
