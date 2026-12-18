package de.friendsduel.round.whoami;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class TurnOrderTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Nickname EMIL = new Nickname("Emil");

  @Test
  void annaAndBenInRedAndCarlaDirkAndEmilInBlueTakeTurnsAnnaCarlaBenDirkEmilAndThenAnnaAgain() {
    List<Nickname> order =
        TurnOrder.of(Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK, EMIL)));

    assertThat(order).containsExactly(ANNA, CARLA, BEN, DIRK, EMIL);
    assertThat(TurnOrder.next(order, EMIL, player -> true)).contains(ANNA);
  }

  @Test
  void whenCarlaHasGuessedHerTermBenFollowsAnna() {
    List<Nickname> order = List.of(ANNA, CARLA, BEN, DIRK);

    assertThat(TurnOrder.next(order, ANNA, player -> !player.equals(CARLA))).contains(BEN);
  }
}
