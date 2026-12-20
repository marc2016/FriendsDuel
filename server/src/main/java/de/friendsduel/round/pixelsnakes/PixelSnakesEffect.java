package de.friendsduel.round.pixelsnakes;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;

/** Show moments of pixel snakes. Eaten coins are none: they come too often. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(PixelSnakesEffect.SnakeCrashed.class),
  @JsonSubTypes.Type(PixelSnakesEffect.SnakesWhistled.class)
})
public sealed interface PixelSnakesEffect {

  /**
   * @param cause {@code wall}, {@code snake} or {@code head}
   * @param place where the head hit, -1 outside the field
   */
  @JsonTypeName("snakeCrash")
  record SnakeCrashed(String player, String cause, int place) implements PixelSnakesEffect {}

  @JsonTypeName("finalWhistle")
  record SnakesWhistled(List<Team> winners, Map<Team, Double> averages, List<String> longest)
      implements PixelSnakesEffect {}
}
