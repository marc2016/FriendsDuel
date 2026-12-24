package de.friendsduel.round.towerdefense;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.Viewer;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

/** A tick of a full room stays far below the second it has. */
class TickDurationTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  @Test
  void aTickWithTwelveFullFieldsAndAllViewsTakesFewMilliseconds() {
    List<Nickname> red = IntStream.range(0, 6).mapToObj(n -> new Nickname("Rot" + n)).toList();
    List<Nickname> blue = IntStream.range(0, 6).mapToObj(n -> new Nickname("Blau" + n)).toList();
    TowerDefenseRoundType type = new TowerDefenseRoundType();
    TowerDefense state =
        type.start(
            new TowerDefenseSettings(180, TowerDefenseSettings.PLAYER_FIELDS, 20),
            new RoundStart(Map.of(Team.RED, red, Team.BLUE, blue), Instant.EPOCH, 1));
    state = full(state);

    List<Viewer> viewers = new ArrayList<>();
    red.forEach(player -> viewers.add(new Viewer.Player(player, Team.RED)));
    blue.forEach(player -> viewers.add(new Viewer.Player(player, Team.BLUE)));
    viewers.add(new Viewer.Spectator());

    long slowest = 0;
    long total = 0;
    for (int tick = 0; tick < 60; tick++) {
      long started = System.nanoTime();
      state = state.ticked().state();
      String saved = JSON.writeValueAsString(state);
      for (Viewer viewer : viewers) {
        JSON.writeValueAsString(type.viewFor(state, viewer));
      }
      assertThat(saved).isNotEmpty();
      if (tick >= 10) {
        long took = System.nanoTime() - started;
        slowest = Math.max(slowest, took);
        total += took;
      }
    }

    Duration average = Duration.ofNanos(total / 50);
    System.out.printf(
        "Tick with 12 full fields and 13 views: average %s, slowest %s%n",
        average, Duration.ofNanos(slowest));
    assertThat(average).isLessThan(Duration.ofMillis(100));
  }

  /** Every field with barriers on every other row, a gap at the side, and 30 monsters. */
  private static TowerDefense full(TowerDefense state) {
    List<Field> fields =
        state.fields().stream()
            .map(field -> {
              List<Building> buildings = new ArrayList<>();
              for (int row = 2; row < TowerDefenseRules.ROWS - 1; row += 2) {
                int gap = row % 4 == 0 ? 0 : field.width() - 1;
                for (int column = 0; column < field.width(); column++) {
                  if (column != gap) {
                    buildings.add(
                        new Building(
                            row * field.width() + column,
                            column % 3 == 0
                                ? TowerDefenseBuildingKind.CANNON
                                : TowerDefenseBuildingKind.BARRIER));
                  }
                }
              }
              List<Monster> monsters =
                  IntStream.range(0, 30)
                      .mapToObj(
                          n -> new Monster(n, new Nickname("Blau0"), Team.BLUE, field.gate(), 40))
                      .toList();
              return new Field(
                  field.id(),
                  field.team(),
                  field.owner(),
                  field.width(),
                  1000,
                  buildings,
                  monsters,
                  List.of(),
                  0);
            })
            .toList();
    return new TowerDefense(
        state.settings(),
        state.teams(),
        state.colours(),
        state.removed(),
        fields,
        state.breakthroughs(),
        100,
        state.nextTick(),
        state.phase(),
        state.purchases());
  }
}
