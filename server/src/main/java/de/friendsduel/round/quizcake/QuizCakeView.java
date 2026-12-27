package de.friendsduel.round.quizcake;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.quizcake.QuizCakePhase.Answering;
import de.friendsduel.round.quizcake.QuizCakePhase.Choosing;
import de.friendsduel.round.quizcake.QuizCakePhase.Over;
import de.friendsduel.round.quizcake.QuizCakePhase.Revealing;
import de.friendsduel.round.quizcake.QuizCakePhase.Voting;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Until the question is revealed the right answer is missing, and a player
 * sees only what the own team has tapped, a television nothing of it.
 *
 * @param topics the pieces of the cake in their order, empty until the vote is over
 * @param vote the vote on the topics, only while it runs
 * @param chooser who chooses the topic right now
 * @param topic the number of the piece the question is about
 * @param finished who has voted or answered
 */
public record QuizCakeView(
    String phase,
    int questionNumber,
    int questionCount,
    List<String> topics,
    @Nullable QuizCakeVote vote,
    @Nullable Team teamAtTurn,
    @Nullable String chooser,
    @Nullable Integer topic,
    @Nullable String question,
    List<String> options,
    List<QuizCakePlayer> players,
    List<String> finished,
    List<QuizCakePick> picks,
    Map<Team, List<Integer>> cakes,
    @Nullable String me,
    @Nullable QuizCakeReveal reveal,
    Map<Team, Integer> roundPoints) {

  public record QuizCakePlayer(String nickname, Team team) {}

  public record QuizCakePick(String nickname, Team team, int option) {}

  /**
   * @param own the topics this player wishes for, by their place in the list
   * @param most how many a player may wish for
   */
  public record QuizCakeVote(List<QuizCakeWishedTopic> topics, List<Integer> own, int most) {}

  public record QuizCakeWishedTopic(String name, int wishes) {}

  /**
   * @param teamOptions what counted as the answer of each team
   * @param pieceFor the team that gets the piece, if any
   * @param justFull the teams whose cake is full with it
   */
  public record QuizCakeReveal(
      int right,
      Map<Team, Integer> teamOptions,
      Map<Team, Integer> points,
      @Nullable Team pieceFor,
      List<Team> justFull) {}

  static QuizCakeView of(QuizCake round, Viewer viewer) {
    QuizCakePhase phase = round.phase();
    boolean playing = !(phase instanceof Voting || phase instanceof Over);
    boolean asked = phase instanceof Answering || phase instanceof Revealing;
    return new QuizCakeView(
        nameOf(phase),
        round.current() + 1,
        round.settings().questions(),
        round.pieces().stream().map(QuizPiece::name).toList(),
        phase instanceof Voting ? voteOf(round, viewer) : null,
        playing && round.hasPlayers() ? round.atTurn() : null,
        phase instanceof Choosing choosing ? choosing.chooser().value() : null,
        asked ? round.topic() : null,
        asked ? round.question().question() : null,
        asked ? round.optionsShown() : List.of(),
        round
            .participants()
            .map(player -> new QuizCakePlayer(player.value(), round.teamOf(player)))
            .toList(),
        finishedIn(round),
        asked ? picksFor(round, viewer) : List.of(),
        cakesOf(round),
        viewer instanceof Viewer.Player player ? player.nickname().value() : null,
        phase instanceof Revealing revealing ? revealOf(round, revealing.result()) : null,
        round.roundPoints());
  }

  private static String nameOf(QuizCakePhase phase) {
    return switch (phase) {
      case Voting voting -> "voting";
      case Choosing choosing -> "choosing";
      case Answering answering -> "answering";
      case Revealing revealing -> "revealing";
      case Over over -> "over";
    };
  }

  private static QuizCakeVote voteOf(QuizCake round, Viewer viewer) {
    return new QuizCakeVote(
        IntStream.range(0, round.offered().size())
            .mapToObj(topic ->
                new QuizCakeWishedTopic(
                    round.offered().get(topic).name(),
                    (int)
                        round.votes().values().stream()
                            .filter(wished -> wished.contains(topic))
                            .count()))
            .toList(),
        viewer instanceof Viewer.Player player
            ? round.votesOf(player.nickname()).stream().sorted().toList()
            : List.of(),
        QuizCakeRoundType.MOST_WISHES);
  }

  private static List<String> finishedIn(QuizCake round) {
    return round
        .participants()
        .filter(player ->
            round.phase() instanceof Voting
                ? round.finished().contains(player)
                : round.pickOf(player).isPresent())
        .map(Nickname::value)
        .toList();
  }

  private static List<QuizCakePick> picksFor(QuizCake round, Viewer viewer) {
    boolean open = round.phase() instanceof Revealing;
    return round.picks().stream()
        .map(pick ->
            new QuizCakePick(pick.player().value(), round.teamOf(pick.player()), pick.option()))
        .filter(
            pick -> open || viewer instanceof Viewer.Player player && player.team() == pick.team())
        .toList();
  }

  private static Map<Team, List<Integer>> cakesOf(QuizCake round) {
    Map<Team, List<Integer>> cakes = new EnumMap<>(Team.class);
    Arrays.stream(Team.values())
        .forEach(team -> cakes.put(team, round.cakeOf(team).stream().sorted().toList()));
    return cakes;
  }

  private static QuizCakeReveal revealOf(QuizCake round, QuizResult result) {
    return new QuizCakeReveal(
        round.rightOption(),
        result.teamOptions(),
        result.points(),
        result.pieceFor(),
        result.justFull().stream().sorted().toList());
  }
}
