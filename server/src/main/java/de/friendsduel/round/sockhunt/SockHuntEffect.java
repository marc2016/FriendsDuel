package de.friendsduel.round.sockhunt;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Team;
import java.util.List;
import org.jspecify.annotations.Nullable;

/** Where everyone aims, ten times a second, every throw, and the show moments. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({
  @JsonSubTypes.Type(SockHuntEffect.AimsMoved.class),
  @JsonSubTypes.Type(SockHuntEffect.PegThrown.class),
  @JsonSubTypes.Type(SockHuntEffect.PairCaught.class),
  @JsonSubTypes.Type(SockHuntEffect.GoldCaught.class),
  @JsonSubTypes.Type(SockHuntEffect.CatWoken.class)
})
public sealed interface SockHuntEffect {

  record SeenAim(String nickname, int x, int y) {}

  @JsonTypeName("aimsMoved")
  record AimsMoved(List<SeenAim> aims) implements SockHuntEffect {}

  /**
   * @param time when it was thrown, in milliseconds since the hunt began
   * @param sock the sock it caught, if any
   * @param points what it brought, less than nothing for the cat
   */
  @JsonTypeName("pegThrown")
  record PegThrown(
      String nickname,
      Team team,
      int x,
      int y,
      int time,
      @Nullable Integer sock,
      int points,
      boolean pair)
      implements SockHuntEffect {}

  @JsonTypeName("pairCaught")
  record PairCaught(String nickname, Team team) implements SockHuntEffect {}

  @JsonTypeName("goldCaught")
  record GoldCaught(String nickname, Team team) implements SockHuntEffect {}

  @JsonTypeName("catWoken")
  record CatWoken(String nickname, Team team) implements SockHuntEffect {}
}
