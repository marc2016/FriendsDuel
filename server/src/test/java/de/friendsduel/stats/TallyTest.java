package de.friendsduel.stats;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.jspecify.annotations.Nullable;
import org.junit.jupiter.api.Test;

class TallyTest {

  private static final UUID ACCOUNT_OF_BEN =
      UUID.fromString("00000000-0000-0000-0000-00000000000b");

  @Test
  void theWinRateIsRoundedToWholePercent() {
    assertThat(new Tally(1, 3).winRate()).isEqualTo(33);
  }

  @Test
  void withoutAnyEveningThereIsNoWinRate() {
    assertThat(new Tally(0, 0).winRate()).isNull();
  }

  @Test
  void aDrawCountsAsAnEveningPlayedButNotWon() {
    List<FinishedEvening> history =
        List.of(
            eveningOfBen(Team.BLUE),
            eveningOfBen(Team.BLUE),
            eveningOfBen(null),
            eveningOfBen(Team.RED));

    assertThat(Tally.of(ACCOUNT_OF_BEN, history)).isEqualTo(new Tally(2, 4));
  }

  private static FinishedEvening eveningOfBen(@Nullable Team winner) {
    return new FinishedEvening(
        UUID.randomUUID(),
        "ABCDE",
        Instant.EPOCH,
        Map.of(Team.RED, 10, Team.BLUE, 10),
        winner,
        List.of(
            new EveningPlayer(new Nickname("Anna"), Team.RED, null),
            new EveningPlayer(new Nickname("Ben"), Team.BLUE, ACCOUNT_OF_BEN)));
  }
}
