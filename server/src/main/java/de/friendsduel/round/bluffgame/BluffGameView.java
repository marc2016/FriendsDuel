package de.friendsduel.round.bluffgame;

import de.friendsduel.bluff.BluffQuestion;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.bluffgame.BallotAnswer.Kind;
import de.friendsduel.round.bluffgame.BluffPhase.Bluffing;
import de.friendsduel.round.bluffgame.BluffPhase.Over;
import de.friendsduel.round.bluffgame.BluffPhase.Revealing;
import de.friendsduel.round.bluffgame.BluffPhase.Voting;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Before the vote it holds no bluff but the viewer's own, no decoy and
 * nothing of the truth; in the vote neither the kind nor the authors of an answer nor anyone's vote
 * but the viewer's own; the reveal uncovers voters, then authors and decoys, then the truth.
 */
public record BluffGameView(
    int questionNumber,
    int questionCount,
    @Nullable String question,
    String phase,
    List<BluffGamePlayer> players,
    List<String> bluffed,
    List<String> voted,
    @Nullable String ownBluff,
    @Nullable String ownHint,
    List<BluffGameAnswer> ballot,
    @Nullable Integer ownVote,
    @Nullable BluffGameReveal reveal,
    Map<Team, Integer> roundPoints) {

  public record BluffGamePlayer(String nickname, Team team) {}

  public record BluffGameAnswer(int number, String text, boolean own) {}

  /**
   * The reveal of one question. {@code step} 1 shows the voters, 2 also authors and decoys, 3 also
   * the truth with its source and the points.
   */
  public record BluffGameReveal(
      int step,
      List<BluffGameRevealedAnswer> answers,
      @Nullable String truth,
      @Nullable String source,
      @Nullable List<String> variants,
      @Nullable List<String> hitTruth,
      @Nullable Map<Team, Integer> points) {}

  /** {@code kind} is "bluff" or "decoy" from step 2 and "truth" from step 3. */
  public record BluffGameRevealedAnswer(
      int number,
      List<BluffGamePlayer> voters,
      @Nullable List<BluffGamePlayer> authors,
      @Nullable String kind,
      @Nullable Integer points) {}

  static BluffGameView of(BluffGame round, Viewer viewer) {
    boolean withoutQuestions = round.questions().isEmpty();
    BluffPhase phase = round.phase();
    @Nullable BluffQuestion question =
        withoutQuestions || phase instanceof Over ? null : round.question();
    Optional<Nickname> self =
        viewer instanceof Viewer.Player player ? Optional.of(player.nickname()) : Optional.empty();
    Map<Nickname, Team> teamOf = round.teamOfEachPlayer();
    List<BallotAnswer> ballot =
        switch (phase) {
          case Voting voting -> voting.ballot();
          case Revealing revealing -> revealing.ballot();
          default -> List.of();
        };
    return new BluffGameView(
        withoutQuestions ? 0 : round.current() + 1,
        round.questions().size(),
        question == null ? null : question.question(),
        phaseName(phase),
        playersOf(round),
        phase instanceof Bluffing
            ? round.bluffs().stream()
                .map(bluff -> bluff.player())
                .filter(round::participates)
                .map(Nickname::value)
                .toList()
            : List.of(),
        phase instanceof Voting
            ? round.votes().stream()
                .map(vote -> vote.player())
                .filter(round::participates)
                .map(Nickname::value)
                .toList()
            : List.of(),
        self.flatMap(round::bluffOf).map(PlayerBluff::text).orElse(null),
        self.filter(player ->
                phase instanceof Bluffing
                    && round.hitTruth().contains(player)
                    && round.bluffOf(player).isEmpty())
            .map(player -> BluffGameRoundType.HIT_TRUTH)
            .orElse(null),
        ballot.stream()
            .map(answer ->
                new BluffGameAnswer(
                    answer.number(), answer.text(), self.map(answer::isBy).orElse(false)))
            .toList(),
        phase instanceof Voting || phase instanceof Revealing
            ? self.flatMap(round::voteOf).map(PlayerVote::choice).orElse(null)
            : null,
        phase instanceof Revealing revealing && question != null
            ? revealOf(question, revealing, round, teamOf)
            : null,
        round.roundPoints());
  }

  private static String phaseName(BluffPhase phase) {
    return switch (phase) {
      case Bluffing bluffing -> "bluffing";
      case Voting voting -> "voting";
      case Revealing revealing -> "revealing";
      case Over over -> "over";
    };
  }

  private static List<BluffGamePlayer> playersOf(BluffGame round) {
    return Arrays.stream(Team.values())
        .flatMap(team ->
            round.participants().getOrDefault(team, List.of()).stream()
                .map(player -> new BluffGamePlayer(player.value(), team)))
        .toList();
  }

  private static BluffGameReveal revealOf(
      BluffQuestion question, Revealing revealing, BluffGame round, Map<Nickname, Team> teamOf) {
    int step = revealing.step();
    boolean authorsShown = step >= 2;
    boolean truthShown = step >= 3;
    List<BluffGameRevealedAnswer> answers =
        revealing.ballot().stream()
            .map(answer -> {
              QuestionResult.AnswerResult result = revealing.result().of(answer.number());
              return new BluffGameRevealedAnswer(
                  answer.number(),
                  playersWithTeams(result.voters(), teamOf),
                  authorsShown ? playersWithTeams(answer.authors(), teamOf) : null,
                  kindShown(answer.kind(), step),
                  truthShown ? result.points() : null);
            })
            .toList();
    return new BluffGameReveal(
        step,
        answers,
        truthShown ? question.answer() : null,
        truthShown ? question.source() : null,
        truthShown ? question.variants() : null,
        truthShown ? round.hitTruth().stream().map(Nickname::value).sorted().toList() : null,
        truthShown ? revealing.result().points() : null);
  }

  private static @Nullable String kindShown(Kind kind, int step) {
    return switch (kind) {
      case TRUTH -> step >= 3 ? "truth" : null;
      case BLUFF -> step >= 2 ? "bluff" : null;
      case DECOY -> step >= 2 ? "decoy" : null;
    };
  }

  private static List<BluffGamePlayer> playersWithTeams(
      List<Nickname> players, Map<Nickname, Team> teamOf) {
    return players.stream()
        .filter(teamOf::containsKey)
        .map(player -> new BluffGamePlayer(player.value(), teamOf.get(player)))
        .toList();
  }
}
