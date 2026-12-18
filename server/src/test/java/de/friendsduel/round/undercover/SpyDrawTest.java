package de.friendsduel.round.undercover;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;

class SpyDrawTest {

  private static final List<Nickname> PLAYERS =
      List.of(
          new Nickname("Anna"), new Nickname("Ben"), new Nickname("Carla"), new Nickname("Dirk"));

  @Test
  void theSameSeedAndPassDrawTheSameSpy() {
    assertThat(SpyDraw.spyOf(7, 1, PLAYERS, null)).isEqualTo(SpyDraw.spyOf(7, 1, PLAYERS, null));
  }

  @Test
  void theSpyOfThePassBeforeIsNeverDrawnAgain() {
    Nickname carla = new Nickname("Carla");
    LongStream.range(0, 200)
        .forEach(seed -> assertThat(SpyDraw.spyOf(seed, 1, PLAYERS, carla)).isNotEqualTo(carla));
  }

  @Test
  void everyPlayerCanBecomeSpy() {
    Set<Nickname> drawn = new HashSet<>();
    LongStream.range(0, 200).forEach(seed -> drawn.add(SpyDraw.spyOf(seed, 0, PLAYERS, null)));
    assertThat(drawn).containsExactlyInAnyOrderElementsOf(PLAYERS);
  }

  @Test
  void theOnlyPlayerLeftIsDrawnEvenIfHeWasSpyBefore() {
    Nickname anna = new Nickname("Anna");
    assertThat(SpyDraw.spyOf(3, 2, List.of(anna), anna)).isEqualTo(anna);
  }
}
