package de.friendsduel.round.sockhunt;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;

/**
 * A player with a crosshair.
 *
 * @param colour the number of the own colour
 * @param pegs how many throws are left before reloading
 * @param readyAt when the pegs are reloaded, in milliseconds since the hunt began
 * @param points what the own throws brought, which can be less than nothing because of the cat
 * @param throwsMade all throws so far, hits and misses
 * @param lastThrow when the last one was
 */
record Hunter(
    Nickname player,
    Team team,
    int colour,
    int x,
    int y,
    int pegs,
    int readyAt,
    int points,
    int socks,
    int pairs,
    int throwsMade,
    int lastThrow) {

  static Hunter ready(Nickname player, Team team, int colour) {
    return new Hunter(
        player,
        team,
        colour,
        SockHuntRules.WIDTH / 2,
        SockHuntRules.HEIGHT / 2,
        SockHuntRules.PEGS,
        0,
        0,
        0,
        0,
        0,
        0);
  }

  boolean canThrow(int time) {
    return pegs > 0 && time >= readyAt;
  }

  Hunter aimed(int nextX, int nextY) {
    return new Hunter(
        player,
        team,
        colour,
        nextX,
        nextY,
        pegs,
        readyAt,
        points,
        socks,
        pairs,
        throwsMade,
        lastThrow);
  }

  /** The last peg is followed by new ones, so that nobody has to think of reloading. */
  Hunter afterThrowing(int time, int nextX, int nextY) {
    Hunter thrown =
        new Hunter(
            player,
            team,
            colour,
            nextX,
            nextY,
            pegs - 1,
            readyAt,
            points,
            socks,
            pairs,
            throwsMade + 1,
            time);
    return thrown.pegs == 0 ? thrown.reloaded(time) : thrown;
  }

  Hunter reloaded(int time) {
    return pegs == SockHuntRules.PEGS
        ? this
        : new Hunter(
            player,
            team,
            colour,
            x,
            y,
            SockHuntRules.PEGS,
            time + SockHuntRules.RELOAD_MILLIS,
            points,
            socks,
            pairs,
            throwsMade,
            lastThrow);
  }

  Hunter rewarded(int morePoints, int moreSocks, int morePairs) {
    return new Hunter(
        player,
        team,
        colour,
        x,
        y,
        pegs,
        readyAt,
        points + morePoints,
        socks + moreSocks,
        pairs + morePairs,
        throwsMade,
        lastThrow);
  }
}
