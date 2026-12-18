package de.friendsduel.round.whoami;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.whoami.WhoAmIPhase.Asking;
import de.friendsduel.round.whoami.WhoAmIPhase.Over;
import de.friendsduel.round.whoami.WhoAmIPhase.Revealing;
import de.friendsduel.round.whoami.WhoAmIPhase.Voting;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.jspecify.annotations.Nullable;

public record WhoAmIView(
    @Nullable String you,
    List<WhoAmIPlayerView> players,
    @Nullable WhoAmITurn turn,
    @Nullable WhoAmIVote ownVote,
    Map<String, List<WhoAmIEntry>> histories,
    @Nullable WhoAmILastResult lastResult,
    @Nullable WhoAmIReveal reveal) {

  public record WhoAmIPlayerView(
      String nickname,
      Team team,
      int questionsUsed,
      int questionsLeft,
      WhoAmIStatus status,
      @Nullable Integer points,
      @Nullable String term) {}

  public record WhoAmITurn(
      String player,
      WhoAmITurnPhase phase,
      @Nullable WhoAmIKind kind,
      @Nullable String text,
      List<String> voted) {}

  public record WhoAmILastResult(String player, WhoAmIEntry entry) {}

  public record WhoAmIReveal(List<WhoAmIRevealedTerm> terms, Map<Team, Integer> teamPoints) {}

  public record WhoAmIRevealedTerm(String player, Team team, String term, int points) {}

  static WhoAmIView of(WhoAmI round, Viewer viewer) {
    return new WhoAmIView(
        youOf(round, viewer),
        round.participants().stream()
            .map(player ->
                new WhoAmIPlayerView(
                    player.nickname().value(),
                    player.team(),
                    player.questionsUsed(),
                    round.questionsLeft(player.nickname()),
                    player.status(),
                    player.status() == WhoAmIStatus.GUESSED ? player.points() : null,
                    termFor(round, player, viewer)))
            .toList(),
        turnOf(round),
        ownVoteOf(round, viewer),
        round.participants().stream()
            .collect(
                Collectors.toUnmodifiableMap(
                    player -> player.nickname().value(), WhoAmIPlayer::history)),
        lastResultOf(round),
        round.phase() instanceof Revealing ? revealOf(round) : null);
  }

  private static @Nullable WhoAmILastResult lastResultOf(WhoAmI round) {
    Nickname noted = round.lastNoted();
    return noted == null
        ? null
        : new WhoAmILastResult(noted.value(), round.player(noted).history().getLast());
  }

  private static WhoAmIReveal revealOf(WhoAmI round) {
    return new WhoAmIReveal(
        round.participants().stream()
            .map(player ->
                new WhoAmIRevealedTerm(
                    player.nickname().value(), player.team(), player.term(), player.points()))
            .toList(),
        round.teamPoints());
  }

  private static @Nullable String termFor(WhoAmI round, WhoAmIPlayer player, Viewer viewer) {
    boolean visible =
        round.phase() instanceof Revealing
            || player.status() == WhoAmIStatus.GUESSED
            || viewer instanceof Viewer.Player other && !other.nickname().equals(player.nickname());
    return visible ? player.term() : null;
  }

  private static @Nullable String youOf(WhoAmI round, Viewer viewer) {
    return viewer instanceof Viewer.Player player
            && round.participants().stream()
                .anyMatch(participant -> participant.nickname().equals(player.nickname()))
        ? player.nickname().value()
        : null;
  }

  private static @Nullable WhoAmIVote ownVoteOf(WhoAmI round, Viewer viewer) {
    return round.phase() instanceof Voting voting && viewer instanceof Viewer.Player player
        ? voting.votes().get(player.nickname().value())
        : null;
  }

  private static @Nullable WhoAmITurn turnOf(WhoAmI round) {
    return switch (round.phase()) {
      case Asking asking ->
          new WhoAmITurn(asking.player().value(), WhoAmITurnPhase.ASKING, null, null, List.of());
      case Voting voting ->
          new WhoAmITurn(
              voting.player().value(),
              WhoAmITurnPhase.VOTING,
              voting.kind(),
              voting.text(),
              List.copyOf(voting.votes().keySet()));
      case Revealing revealing -> null;
      case Over over -> null;
    };
  }
}
