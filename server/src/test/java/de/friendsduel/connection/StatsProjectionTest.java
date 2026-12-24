package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.account.Account;
import de.friendsduel.protocol.LeaderboardEntryView;
import de.friendsduel.protocol.LeaderboardView;
import de.friendsduel.protocol.PastEveningView;
import de.friendsduel.protocol.PastTeamView;
import de.friendsduel.protocol.ProfileView;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.stats.EveningPlayer;
import de.friendsduel.stats.FinishedEvening;
import de.friendsduel.stats.LeaderboardEntry;
import de.friendsduel.stats.Outcome;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class StatsProjectionTest {

  private static final Account MARC =
      new Account(
          UUID.fromString("00000000-0000-0000-0000-00000000000a"),
          "marc_l",
          new Nickname("Marc"),
          null,
          "$2a$10$abcdefghijklmnopqrstuuSomeHashOfThePasswordxxxxxxxxxxx",
          Instant.parse("2026-12-01T20:00:00Z"),
          false,
          false);

  @Test
  void theProfileShowsEachEveningWithItsIdTheOwnTeamTheOutcomeAndBothTeams() {
    var evening =
        new FinishedEvening(
            UUID.fromString("00000000-0000-0000-0000-0000000000e1"),
            "ABCDE",
            Instant.parse("2026-12-05T21:30:00Z"),
            Map.of(Team.RED, 120, Team.BLUE, 90),
            Team.RED,
            List.of(
                new EveningPlayer(new Nickname("Marc"), Team.RED, MARC.id()),
                new EveningPlayer(new Nickname("Ben"), Team.BLUE, null)));

    ProfileView profile = StatsProjection.profileViewOf(MARC, List.of(evening));

    assertThat(profile.played()).isEqualTo(1);
    assertThat(profile.won()).isEqualTo(1);
    assertThat(profile.winRate()).isEqualTo(100);
    assertThat(profile.history())
        .containsExactly(
            new PastEveningView(
                "00000000-0000-0000-0000-0000000000e1",
                Instant.parse("2026-12-05T21:30:00Z").toEpochMilli(),
                Team.RED,
                Outcome.WON,
                List.of(
                    new PastTeamView(Team.RED, "Rot", 120, List.of("Marc")),
                    new PastTeamView(Team.BLUE, "Blau", 90, List.of("Ben")))));
  }

  @Test
  void theLeaderboardShowsEachPlaceWithNicknameEveningsWonAndPlayedAndTheRoundedWinRate() {
    LeaderboardView leaderboard =
        StatsProjection.leaderboardViewOf(
            List.of(
                new LeaderboardEntry(1, new Nickname("Anna"), 5, 8),
                new LeaderboardEntry(2, new Nickname("Ben"), 1, 3)));

    assertThat(leaderboard.entries())
        .containsExactly(
            new LeaderboardEntryView(1, "Anna", 5, 8, 63),
            new LeaderboardEntryView(2, "Ben", 1, 3, 33));
  }
}
