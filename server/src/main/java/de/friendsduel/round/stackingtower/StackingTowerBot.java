package de.friendsduel.round.stackingtower;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.stackingtower.StackingPhase.Building;
import java.util.Optional;

/**
 * A bot waits until the brick swings over the tower and taps a little too early or too late, the
 * better it is the closer. As with a person, the same delay costs more the faster the brick swings.
 */
final class StackingTowerBot {

  private static final int FIRST_LOOK_MILLIS = 500;
  private static final int SEARCH_STEP_MILLIS = 5;
  private static final int LATEST_TAP_MILLIS = StackingTowerRules.THINKING_MILLIS - 500;
  private static final double TYPICAL_MISS_MILLIS = 110;

  private StackingTowerBot() {}

  static Optional<BotMove> moveOf(StackingTower state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Building) || state.removed().contains(bot)) {
      return Optional.empty();
    }
    Optional<Tower> tower = state.teamOf(bot).map(state::towerOf);
    PendingBrick swing = tower.map(Tower::swing).orElse(null);
    if (swing == null || !swing.player().equals(bot)) {
      return Optional.empty();
    }
    var dice = BotDice.of(level, bot.value(), state.afterAnchor(swing.startMillis()));
    double miss = (dice.fraction() + dice.fraction() - 1) * 2 * TYPICAL_MISS_MILLIS;
    int duration =
        overTheTower(tower.get(), swing.number())
            + Math.toIntExact(Math.round(miss * level.slowness()));
    long at = swing.startMillis() + duration;
    return at < state.buildEndMillis()
        ? Optional.of(
            new BotMove(
                RoundAction.BUZZ,
                new RoundInput(null, swing.number(), duration),
                state.afterAnchor(at)))
        : Optional.empty();
  }

  /** When the brick is right over the top brick for the first time, after a first look. */
  private static int overTheTower(Tower tower, int number) {
    Brick top = tower.top();
    int best = FIRST_LOOK_MILLIS;
    double closest = Double.MAX_VALUE;
    for (int millis = FIRST_LOOK_MILLIS; millis < LATEST_TAP_MILLIS; millis += SEARCH_STEP_MILLIS) {
      double off =
          Math.abs(Swing.exact(millis, top.width(), tower.height(), number) - top.position());
      if (off < closest) {
        closest = off;
        best = millis;
      } else if (closest < StackingTowerRules.PERFECT_TOLERANCE) {
        break;
      }
    }
    return best;
  }
}
