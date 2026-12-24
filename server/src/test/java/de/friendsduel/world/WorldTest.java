package de.friendsduel.world;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.world.WorldMessages.Move;
import de.friendsduel.world.WorldMessages.WalkerView;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class WorldTest {

  private static final Instant NOW = Instant.parse("2026-12-24T18:00:00Z");

  private final World world = new World(WorldMap.load(JsonMapper.builder().build()));

  private WalkerView only() {
    return world.moment(NOW).walkers().getFirst();
  }

  @Test
  void aNewWalkerStandsAtTheStart() {
    int id = world.enter(NOW).orElseThrow();

    assertThat(only()).isEqualTo(new WalkerView(id, 710, 430, 0, 100));
  }

  @Test
  void aStepMovesTheWalkerAndIsCounted() {
    int id = world.enter(NOW).orElseThrow();

    world.move(id, new Move(1, 100, 0), NOW);

    assertThat(only()).isEqualTo(new WalkerView(id, 716, 430, 100, 0));
    assertThat(world.moment(NOW).stateFor(id).step()).isEqualTo(1);
  }

  @Test
  void aLongerDirectionIsNoFaster() {
    int id = world.enter(NOW).orElseThrow();

    world.move(id, new Move(1, 100_000, 0), NOW);

    assertThat(only().x()).isEqualTo(716);
  }

  @Test
  void aStepDoesNotCountTwice() {
    int id = world.enter(NOW).orElseThrow();

    world.move(id, new Move(1, 100, 0), NOW);
    world.move(id, new Move(1, 100, 0), NOW);

    assertThat(only().x()).isEqualTo(716);
  }

  @Test
  void stepsThatComeTooFastAreCountedWithoutMoving() {
    int id = world.enter(NOW).orElseThrow();

    for (int step = 1; step <= 100; step++) {
      world.move(id, new Move(step, -100, 0), NOW);
    }

    assertThat(only().x()).isEqualTo(710 - StepAllowance.MOST * Walker.STEP);
    assertThat(world.moment(NOW).stateFor(id).step()).isEqualTo(100);
  }

  @Test
  void aSteadyWalkIsNeverRefused() {
    int id = world.enter(NOW).orElseThrow();

    for (int step = 1; step <= 80; step++) {
      world.move(id, new Move(step, -100, 0), NOW.plusMillis(50L * step));
    }

    assertThat(only().x()).isEqualTo(710 - 80 * Walker.STEP);
  }

  @Test
  void theWorldIsFullAfterTwelve() {
    for (int i = 0; i < World.MOST_WALKERS; i++) {
      assertThat(world.enter(NOW)).isPresent();
    }

    assertThat(world.enter(NOW)).isEmpty();
  }

  @Test
  void aPlaceIsFreeAgainAfterLeaving() {
    int id = world.enter(NOW).orElseThrow();
    world.leave(id);

    world.move(id, new Move(1, 100, 0), NOW);

    assertThat(world.moment(NOW).walkers()).isEmpty();
    assertThat(world.enter(NOW)).hasValue(id);
  }
}
