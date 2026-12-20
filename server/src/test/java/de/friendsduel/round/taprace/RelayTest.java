package de.friendsduel.round.taprace;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import java.util.List;
import org.junit.jupiter.api.Test;

class RelayTest {

  static final Nickname ANNA = new Nickname("Anna");
  static final Nickname BEN = new Nickname("Ben");
  static final Nickname CARLA = new Nickname("Carla");
  static final Nickname DIRK = new Nickname("Dirk");
  static final Nickname EMIL = new Nickname("Emil");

  @Test
  void theRunnersGoRoundInTheOrderOfTheRoundStartingWithTheNthPlayerInHeatN() {
    assertThat(Relay.runnersOf(List.of(CARLA, DIRK), 3, 1)).containsExactly(CARLA, DIRK, CARLA);
    assertThat(Relay.runnersOf(List.of(ANNA, BEN), 2, 2)).containsExactly(BEN, ANNA);
    assertThat(Relay.runnersOf(List.of(ANNA), 1, 1)).containsExactly(ANNA);
  }

  @Test
  void withoutARemovedRunnerTheNextOfTheTeamTakesOverFromTheCurrentLeg() {
    List<Nickname> runners = List.of(ANNA, BEN, EMIL);

    assertThat(Relay.withoutPlayer(runners, 1, List.of(ANNA, EMIL), BEN))
        .containsExactly(ANNA, EMIL, EMIL);
    assertThat(Relay.withoutPlayer(List.of(CARLA, DIRK), 0, List.of(DIRK), CARLA))
        .containsExactly(DIRK, DIRK);
    assertThat(Relay.withoutPlayer(List.of(CARLA), 0, List.of(), CARLA)).isEmpty();
  }
}
