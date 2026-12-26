package de.friendsduel.round.snowballfight;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import org.jspecify.annotations.Nullable;

/** Every change of a player, every ball from the throw to its end, and the show moments. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(SnowballFightEffect.ThrowerChanged.class),
  @JsonSubTypes.Type(SnowballFightEffect.SnowballThrown.class),
  @JsonSubTypes.Type(SnowballFightEffect.SnowballEnded.class),
  @JsonSubTypes.Type(SnowballFightEffect.BigHit.class),
  @JsonSubTypes.Type(SnowballFightEffect.GiantCaught.class),
  @JsonSubTypes.Type(SnowballFightEffect.WallFell.class)
})
public sealed interface SnowballFightEffect {

  @JsonTypeName("throwerChanged")
  record ThrowerChanged(SeenThrower thrower) implements SnowballFightEffect {}

  @JsonTypeName("snowballThrown")
  record SnowballThrown(Snowball ball) implements SnowballFightEffect {}

  /**
   * @param time when it ended, in milliseconds since the fight began
   * @param target who was hit, if anybody
   * @param points what the hit brought
   * @param wall the wall it hit, if any
   * @param balloon the balloon it hit, if any
   */
  @JsonTypeName("snowballEnded")
  record SnowballEnded(
      int ball,
      SnowballEnd end,
      int time,
      double x,
      double z,
      double height,
      @Nullable String target,
      int points,
      @Nullable SnowWall wall,
      @Nullable Integer balloon)
      implements SnowballFightEffect {}

  /** Somebody was hit by a ball of size 4 or 5. */
  @JsonTypeName("bigHit")
  record BigHit(String nickname, Team team, String target) implements SnowballFightEffect {}

  @JsonTypeName("giantCaught")
  record GiantCaught(String nickname, Team team) implements SnowballFightEffect {}

  /**
   * @param team whose wall it was
   */
  @JsonTypeName("wallFell")
  record WallFell(Team team) implements SnowballFightEffect {}
}
