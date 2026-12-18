package de.friendsduel.round.majoritygame;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(MajorityGameEffect.MajorityGameAnswered.class),
  @JsonSubTypes.Type(MajorityGameEffect.MajorityGameRevealed.class),
  @JsonSubTypes.Type(MajorityGameEffect.MajorityGameMerged.class)
})
public sealed interface MajorityGameEffect {

  @JsonTypeName("answered")
  record MajorityGameAnswered(String player) implements MajorityGameEffect {}

  @JsonTypeName("revealed")
  record MajorityGameRevealed(List<String> majority, Map<Team, Integer> points)
      implements MajorityGameEffect {}

  @JsonTypeName("merged")
  record MajorityGameMerged(String absorbed, String into) implements MajorityGameEffect {}
}
