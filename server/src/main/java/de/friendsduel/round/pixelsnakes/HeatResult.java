package de.friendsduel.round.pixelsnakes;

import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;

/**
 * The result at the final whistle.
 *
 * @param lengths every snake of the round with its length, longest first
 * @param averages the average length per team, rounded to one decimal place
 * @param winners the team with the longer snakes on average, both on a tie
 * @param longest the players of the longest snakes
 * @param points per team: the points for the win plus the bonus for the longest snake
 */
record HeatResult(
    List<SnakeLength> lengths,
    Map<Team, Double> averages,
    List<Team> winners,
    List<String> longest,
    Map<Team, Integer> points) {

  record SnakeLength(String nickname, Team team, int length) {}
}
