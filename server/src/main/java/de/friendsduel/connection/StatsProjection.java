package de.friendsduel.connection;

import de.friendsduel.account.Account;
import de.friendsduel.protocol.LeaderboardEntryView;
import de.friendsduel.protocol.LeaderboardView;
import de.friendsduel.protocol.PastEveningView;
import de.friendsduel.protocol.PastTeamView;
import de.friendsduel.protocol.ProfileView;
import de.friendsduel.room.Team;
import de.friendsduel.stats.FinishedEvening;
import de.friendsduel.stats.LeaderboardEntry;
import de.friendsduel.stats.Tally;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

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
