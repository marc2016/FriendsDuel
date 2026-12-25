package de.friendsduel.connection;

import de.friendsduel.account.Account;
import de.friendsduel.protocol.GameUsageView;
import de.friendsduel.protocol.LeaderboardEntryView;
import de.friendsduel.protocol.LeaderboardView;
import de.friendsduel.protocol.PastEveningView;
import de.friendsduel.protocol.PastTeamView;
import de.friendsduel.protocol.ProfileView;
import de.friendsduel.protocol.UsageDayView;
import de.friendsduel.protocol.UsageStatisticsView;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.stats.FinishedEvening;
import de.friendsduel.stats.GameUsage;
import de.friendsduel.stats.LeaderboardEntry;
import de.friendsduel.stats.Tally;
import de.friendsduel.stats.UsageStatistics;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

final class StatsProjection {

  private StatsProjection() {}

  static ProfileView profileViewOf(Account account, List<FinishedEvening> history) {
    Tally tally = Tally.of(account.id(), history);
    return new ProfileView(
        account.username(),
        account.nickname().value(),
        account.avatar(),
        tally.played(),
        tally.won(),
        tally.winRate(),
        history.stream().map(evening -> pastEveningViewOf(evening, account.id())).toList());
  }

  static LeaderboardView leaderboardViewOf(List<LeaderboardEntry> entries) {
    return new LeaderboardView(
        entries.stream()
            .map(entry ->
                new LeaderboardEntryView(
                    entry.place(),
                    entry.nickname().value(),
                    entry.won(),
                    entry.played(),
                    Objects.requireNonNull(
                        entry.tally().winRate(),
                        "Only accounts with at least one evening are on the leaderboard")))
            .toList());
  }

  static UsageStatisticsView usageViewOf(UsageStatistics usage, RoundTypes roundTypes) {
    Set<String> played =
        usage.games().stream().map(GameUsage::game).collect(Collectors.toUnmodifiableSet());
    return new UsageStatisticsView(
        usage.perDay().size(),
        usage.countedSince().map(Object::toString).orElse(null),
        usage.perDay().stream()
            .map(day -> new UsageDayView(day.day().toString(), day.rooms(), day.players()))
            .toList(),
        usage.games().stream()
            .map(game ->
                new GameUsageView(
                    game.game(),
                    nameOf(game.game(), roundTypes),
                    game.finished(),
                    game.skipped(),
                    game.abandoned()))
            .toList(),
        roundTypes.available().stream()
            .filter(game -> roundTypes.isOffered(game) && !played.contains(game.id()))
            .map(RoundType::name)
            .toList());
  }

  // A game that FriendsDuel no longer has keeps its counts under its id.
  private static String nameOf(String id, RoundTypes roundTypes) {
    return roundTypes.available().stream()
        .filter(game -> game.id().equals(id))
        .findFirst()
        .map(RoundType::name)
        .orElse(id);
  }

  private static PastEveningView pastEveningViewOf(FinishedEvening evening, UUID account) {
    return new PastEveningView(
        evening.id().toString(),
        evening.finishedAt().toEpochMilli(),
        evening.teamOf(account),
        evening.outcomeFor(account),
        Arrays.stream(Team.values())
            .map(team ->
                new PastTeamView(
                    team,
                    team.displayName(),
                    evening.scores().get(team),
                    evening.players().stream()
                        .filter(player -> player.team() == team)
                        .map(player -> player.nickname().value())
                        .toList()))
            .toList());
  }
}
