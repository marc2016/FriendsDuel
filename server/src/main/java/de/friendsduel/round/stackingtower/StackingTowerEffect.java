package de.friendsduel.round.stackingtower;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;

/** Show moments of the stacking tower. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(StackingTowerEffect.BrickDropped.class),
  @JsonSubTypes.Type(StackingTowerEffect.BrickExpired.class),
  @JsonSubTypes.Type(StackingTowerEffect.TowerFinished.class)
})
public sealed interface StackingTowerEffect {

  /**
   * A brick fell.
   *
   * @param outcome {@code perfect}, {@code cut} or {@code miss}
   * @param position where the brick fell
   * @param cutPosition where the part that fell off begins; the whole brick on a miss
   * @param cutWidth the width of that part, 0 when perfect
   */
  @JsonTypeName("dropped")
  record BrickDropped(
      Team team,
      String player,
      String outcome,
      int position,
      int width,
      int cutPosition,
      int cutWidth,
      int height)
      implements StackingTowerEffect {}

  @JsonTypeName("expired")
  record BrickExpired(Team team, String player) implements StackingTowerEffect {}

  @JsonTypeName("finished")
  record TowerFinished(List<Team> winners) implements StackingTowerEffect {}
}
