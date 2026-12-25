package de.friendsduel.round.pixelsnakes;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;

/** The picture of the arena, twenty times a second, and the show moments of pixel snakes. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(PixelSnakesEffect.SnakesMoved.class),
  @JsonSubTypes.Type(PixelSnakesEffect.SnakeCrashed.class),
  @JsonSubTypes.Type(PixelSnakesEffect.SnakesWhistled.class)
})
public sealed interface PixelSnakesEffect {

  @JsonTypeName("snakesMoved")
  record SnakesMoved(SnakesPicture picture) implements PixelSnakesEffect {}

  /**
   * @param cause {@code wall}, {@code snake} or {@code head}
   */
  @JsonTypeName("snakeCrash")
  record SnakeCrashed(String player, String cause) implements PixelSnakesEffect {}

  @JsonTypeName("finalWhistle")
  record SnakesWhistled(List<Team> winners, Map<Team, Double> averages, List<String> longest)
      implements PixelSnakesEffect {}
}
