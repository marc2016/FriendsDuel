package de.friendsduel.round.hideandseek;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.walking.Walker;
import de.friendsduel.round.walking.WorldEdge;
import de.friendsduel.round.walking.WorldMap;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;
import tools.jackson.databind.json.JsonMapper;

class WalkerTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final WorldMap MAP = World.MAP;

  record Walk(String name, List<Steps> steps, Walker end, boolean slides) {}

  record Steps(int x, int y, int times) {}

  static Stream<Walk> walks() throws IOException {
    try (InputStream file = WalkerTest.class.getResourceAsStream("/world/walks.json")) {
      return Stream.of(JSON.readValue(file, Walk[].class));
    }
  }

  @ParameterizedTest
  @MethodSource("walks")
  void endsWhereTheWebDoes(Walk walk) {
    Walker walker = new Walker(MAP.start().x(), MAP.start().y());
    double pace = walk.slides() ? HideAndSeekRules.PACE_IN_COSTUME : 1;
    for (Steps steps : walk.steps()) {
      for (int i = 0; i < steps.times(); i++) {
        walker = walker.step(steps.x(), steps.y(), pace, MAP);
      }
    }
    assertThat(walker).isEqualTo(walk.end());
  }

  @Test
  void aClosedPartOfTheWorldHoldsTheWalkerBack() {
    WorldEdge edge = HideAndSeekRules.edgeFor(2);
    Walker walker = new Walker(MAP.start().x(), MAP.start().y());

    for (int i = 0; i < 200; i++) {
      walker = walker.step(-100, 100, 1, MAP.openTo(edge));
    }

    assertThat(walker.x()).isEqualTo(edge.left() + 7.0);
    assertThat(walker.y()).isEqualTo((double) MAP.height() - edge.bottom());
  }
}
