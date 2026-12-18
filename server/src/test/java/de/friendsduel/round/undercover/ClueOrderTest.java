package de.friendsduel.round.undercover;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

class ClueOrderTest {

  private static List<Nickname> names(String... names) {
    return Arrays.stream(names).map(Nickname::new).toList();
  }

  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, names("Anna", "Ben"), Team.BLUE, names("Carla", "Dirk"));

  @Test
  void inTheFirstPassRedBeginsAndTheTeamsTakeTurns() {
    assertThat(ClueOrder.of(TEAMS, 0, Set.of())).isEqualTo(names("Anna", "Carla", "Ben", "Dirk"));
  }

  @Test
  void inTheSecondPassBlueBegins() {
    assertThat(ClueOrder.of(TEAMS, 1, Set.of())).isEqualTo(names("Carla", "Anna", "Dirk", "Ben"));
  }

  @Test
  void theRestOfTheLargerTeamComesLast() {
    Map<Team, List<Nickname>> teams =
        Map.of(Team.RED, names("Anna", "Ben", "Emil"), Team.BLUE, names("Carla", "Dirk"));

    assertThat(ClueOrder.of(teams, 0, Set.of()))
        .isEqualTo(names("Anna", "Carla", "Ben", "Dirk", "Emil"));
  }

  @Test
  void removedPlayersAreLeftOut() {
    assertThat(ClueOrder.of(TEAMS, 0, Set.of(new Nickname("Carla"))))
        .isEqualTo(names("Anna", "Dirk", "Ben"));
  }
}
