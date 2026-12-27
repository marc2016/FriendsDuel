package de.friendsduel.round.cardgolf;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

/** What a participant sees. The cards of a player are only in that player's own view. */
public record CardGolfView(
    int holeNumber,
    int holeCount,
    int par,
    int mostStrokes,
    List<String> rows,
    GolfField cup,
    GolfField tee,
    List<GolfPlayer> players,
    @Nullable GolfHand hand,
    Map<Team, Integer> roundPoints,
    @Nullable GolfResult result) {

  public record GolfField(int column, int row) {

    static GolfField of(Field field) {
      return new GolfField(field.column(), field.row());
    }
  }

  public enum GolfPlayerState {
    PLAYING,
    HOLED,
    PICKED_UP
  }

  public record GolfPlayer(
      String nickname,
      Team team,
      GolfField ball,
      int strokes,
      int cardsLeft,
      GolfPlayerState state) {}

  /** The first hand of the round has the number 1. */
  public record GolfHand(int number, List<GolfCard> cards) {}

  /** A card with the fields it reaches from where the ball lies; 0 has been played. */
  public record GolfCard(int number, List<GolfField> reaches) {}

  public record GolfResult(
      Map<Team, Double> averages, List<Team> winners, Map<Team, Integer> points) {}

  static CardGolfView of(CardGolf round, Viewer viewer) {
    Course course = round.course();
    return new CardGolfView(
        round.current() + 1,
        round.courses().size(),
        course.par(),
        course.mostStrokes(),
        course.rows(),
        GolfField.of(course.cup()),
        GolfField.of(course.tee()),
        Arrays.stream(Team.values())
            .flatMap(team ->
                round.golfersByTeam().getOrDefault(team, List.of()).stream()
                    .map(golfer -> playerOf(golfer, team)))
            .toList(),
        viewer instanceof Viewer.Player player
            ? round.golfer(player.nickname()).map(golfer -> handOf(golfer, course)).orElse(null)
            : null,
        round.roundPoints(),
        round.phase() instanceof CardGolfPhase.Scoring scoring
            ? new GolfResult(
                scoring.result().averages(), scoring.result().winners(), scoring.result().points())
            : null);
  }

  private static GolfPlayer playerOf(Golfer golfer, Team team) {
    return new GolfPlayer(
        golfer.player().value(),
        team,
        GolfField.of(golfer.ball()),
        golfer.strokes(),
        golfer.hand().left(),
        GolfPlayerState.valueOf(golfer.state().name()));
  }

  private static GolfHand handOf(Golfer golfer, Course course) {
    Hand hand = golfer.hand();
    return new GolfHand(
        hand.number(),
        IntStream.range(0, hand.cards().size())
            .mapToObj(place ->
                new GolfCard(
                    hand.cards().get(place),
                    hand.holds(place) && golfer.isPlaying()
                        ? course.reachable(golfer.ball(), hand.cards().get(place)).stream()
                            .map(GolfField::of)
                            .toList()
                        : List.of()))
            .toList());
  }
}
