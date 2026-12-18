package de.friendsduel.round.whoami;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.whoami.WhoAmIPhase.Over;
import de.friendsduel.round.whoami.WhoAmIPhase.Voting;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.UnaryOperator;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

record WhoAmI(
    WhoAmISettings settings,
    List<WhoAmIPlayer> players,
    WhoAmIPhase phase,
    Instant deadline,
    @Nullable Nickname lastNoted,
    Set<Nickname> removed) {

  static WhoAmI overWithoutPlayers(WhoAmISettings settings, Instant start) {
    return new WhoAmI(settings, List.of(), new Over(), start, null, Set.of());
  }

  WhoAmI in(WhoAmIPhase next) {
    return new WhoAmI(settings, players, next, deadline, lastNoted, removed);
  }

  WhoAmI without(Nickname player) {
    return new WhoAmI(
        settings,
        players,
        phase,
        deadline,
        lastNoted,
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()));
  }

  WhoAmI noting(Nickname nickname, WhoAmIEntry entry) {
    WhoAmI noted = withPlayer(nickname, player -> player.noting(entry));
    return new WhoAmI(settings, noted.players, phase, deadline, nickname, removed);
  }

  WhoAmI withPlayer(Nickname nickname, UnaryOperator<WhoAmIPlayer> change) {
    return new WhoAmI(
        settings,
        players.stream()
            .map(player -> player.nickname().equals(nickname) ? change.apply(player) : player)
            .toList(),
        phase,
        deadline,
        lastNoted,
        removed);
  }

  WhoAmI missedBy(Nickname nickname, WhoAmIEntry entry) {
    boolean lastGuess = questionsLeft(nickname) == 0;
    return noting(nickname, entry)
        .withPlayer(nickname, player -> lastGuess ? player.out() : player.usingAQuestion());
  }

  Map<Team, Integer> teamPoints() {
    Map<Team, List<Integer>> playerPoints = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      playerPoints.put(
          team,
          participants().stream()
              .filter(player -> player.team() == team)
              .map(WhoAmIPlayer::points)
              .toList());
    }
    return WhoAmIScoring.teamPoints(playerPoints);
  }

  WhoAmIPlayer player(Nickname nickname) {
    return players.stream()
        .filter(player -> player.nickname().equals(nickname))
        .findFirst()
        .orElseThrow();
  }

  int questionsLeft(Nickname nickname) {
    return settings.questionsPerPlayer() - player(nickname).questionsUsed();
  }

  boolean isOpen(Nickname nickname) {
    return player(nickname).status() == WhoAmIStatus.OPEN && !removed.contains(nickname);
  }

  List<Nickname> turnOrder() {
    return players.stream().map(WhoAmIPlayer::nickname).toList();
  }

  boolean everyoneVoted(Voting voting) {
    return participants().stream()
        .map(WhoAmIPlayer::nickname)
        .filter(player -> !player.equals(voting.player()))
        .allMatch(player -> voting.votes().containsKey(player.value()));
  }

  List<WhoAmIPlayer> participants() {
    return players.stream().filter(player -> !removed.contains(player.nickname())).toList();
  }

  int remaining() {
    return participants().size();
  }

  boolean participates(Nickname player) {
    return !removed.contains(player)
        && players.stream().anyMatch(candidate -> candidate.nickname().equals(player));
  }
}
