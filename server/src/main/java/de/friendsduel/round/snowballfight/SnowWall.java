package de.friendsduel.round.snowballfight;

import de.friendsduel.room.Team;
import java.util.ArrayList;
import java.util.List;

/**
 * A wall of snow that protects a team from flat throws until it falls.
 *
 * @param x its middle along the field
 * @param z its middle across the field
 * @param left how much it still stands
 */
public record SnowWall(int id, Team team, double x, double z, int left) {

  static List<SnowWall> all() {
    List<SnowWall> walls = new ArrayList<>();
    for (Team team : Team.values()) {
      double x =
          team == SnowballFightRules.LEFT
              ? SnowballFightRules.WALL_FROM_EDGE
              : SnowballFightRules.LENGTH - SnowballFightRules.WALL_FROM_EDGE;
      for (int place = 0; place < SnowballFightRules.WALLS; place++) {
        double z = SnowballFightRules.WIDTH * (2 * place + 1) / (2 * SnowballFightRules.WALLS);
        walls.add(new SnowWall(walls.size(), team, x, z, SnowballFightRules.FULL_WALL));
      }
    }
    return List.copyOf(walls);
  }

  boolean isTouchedBy(Snowball ball, Snowball.Place place) {
    double radius = ball.kind().radius();
    return left > 0
        && Math.abs(place.x() - x) <= SnowballFightRules.HALF_WALL_THICKNESS + radius
        && Math.abs(place.z() - z) <= SnowballFightRules.HALF_WALL_LENGTH + radius
        && place.height() <= SnowballFightRules.WALL_HEIGHT + radius;
  }

  SnowWall damagedBy(SnowballKind kind) {
    return new SnowWall(id, team, x, z, Math.max(0, left - kind.damage()));
  }
}
