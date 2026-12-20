package de.friendsduel.round.stackingtower;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.stackingtower.StackingPhase.Building;
import de.friendsduel.round.stackingtower.StackingPhase.Closing;
import de.friendsduel.round.stackingtower.StackingPhase.Countdown;
import de.friendsduel.round.stackingtower.StackingPhase.Over;
import de.friendsduel.round.stackingtower.StackingPhase.Result;
import java.util.ArrayList;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * What everyone sees of the stacking tower; nothing is hidden. The anchor itself comes as the
 * round's signal; every swing is given in milliseconds after it.
 *
 * @param phase {@code countdown}, {@code building}, {@code closing}, {@code result} or {@code over}
 * @param towers red first
 * @param buildEndMillis the end of the building time after the anchor
 * @param winners from the result on
 * @param points the points per team from the result on, red first
 * @param me the viewer's own nickname, empty on a main screen
 * @param myTeam the viewer's own team, empty on a main screen
 */
public record StackingTowerView(
    String phase,
    List<StackingTowerTower> towers,
    long buildEndMillis,
    StackingTowerRulesView rules,
    List<Team> winners,
    List<Integer> points,
    @Nullable String me,
    @Nullable Team myTeam) {

  /**
   * @param atTurn who sets the brick now or next
   * @param nextUp who comes after
   * @param swing the brick that swings now or soon
   */
  public record StackingTowerTower(
      Team team,
      List<Brick> bricks,
      int height,
      int perfect,
      @Nullable String atTurn,
      @Nullable String nextUp,
      @Nullable StackingTowerSwing swing) {}

  /**
   * @param startMillis when it begins to swing, in milliseconds after the anchor
   * @param height the height of the tower it swings over, for its speed
   */
  public record StackingTowerSwing(
      int number, String player, int width, long startMillis, int height) {}

  public record StackingTowerRulesView(
      int field,
      int baseSpeed,
      int speedPerBrick,
      int topSpeed,
      int thinkingMillis,
      int basePosition,
      int baseWidth) {}

  private static final StackingTowerRulesView RULES =
      new StackingTowerRulesView(
          StackingTowerRules.FIELD,
          StackingTowerRules.BASE_SPEED,
          StackingTowerRules.SPEED_PER_BRICK,
          StackingTowerRules.TOP_SPEED,
          StackingTowerRules.THINKING_MILLIS,
          StackingTowerRules.BASE_POSITION,
          StackingTowerRules.BASE_WIDTH);

  static StackingTowerView of(StackingTower state, Viewer viewer) {
    List<StackingTowerTower> towers = new ArrayList<>();
    for (Team team : Team.values()) {
      towers.add(towerView(state, state.towerOf(team)));
    }
    List<Team> winners =
        switch (state.phase()) {
          case Result result -> result.winners();
          case Over over -> over.winners();
          default -> List.of();
        };
    List<Integer> points =
        state.phase() instanceof Result || state.phase() instanceof Over
            ? List.of(
                StackingTowerScoring.pointsOf(state, Team.RED),
                StackingTowerScoring.pointsOf(state, Team.BLUE))
            : List.of();
    return new StackingTowerView(
        switch (state.phase()) {
          case Countdown countdown -> "countdown";
          case Building building -> "building";
          case Closing closing -> "closing";
          case Result result -> "result";
          case Over over -> "over";
        },
        towers,
        state.buildEndMillis(),
        RULES,
        winners,
        points,
        viewer instanceof Viewer.Player player ? player.nickname().value() : null,
        viewer instanceof Viewer.Player player ? player.team() : null);
  }

  private static StackingTowerTower towerView(StackingTower state, Tower tower) {
    List<Nickname> members = state.membersOf(tower.team());
    String atTurn = tower.turn() < 0 ? null : members.get(tower.turn()).value();
    String nextUp = null;
    if (tower.turn() >= 0) {
      int next = Turns.next(members, state.removed(), tower.turn());
      nextUp = next < 0 ? null : members.get(next).value();
    }
    PendingBrick swing = tower.swing();
    return new StackingTowerTower(
        tower.team(),
        tower.bricks(),
        tower.height(),
        (int) tower.perfect(),
        atTurn,
        nextUp,
        swing == null
            ? null
            : new StackingTowerSwing(
                swing.number(),
                swing.player().value(),
                tower.top().width(),
                swing.startMillis(),
                tower.height()));
  }
}
