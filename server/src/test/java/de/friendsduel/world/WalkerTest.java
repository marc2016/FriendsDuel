package de.friendsduel.world;

import static org.assertj.core.api.Assertions.assertThat;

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
  private static final WorldMap MAP = WorldMap.load(JSON);

  record Walk(String name, List<Steps> steps, Walker end) {}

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
    for (Steps steps : walk.steps()) {
      for (int i = 0; i < steps.times(); i++) {
        walker = walker.step(steps.x(), steps.y(), MAP);
      }
    }
    assertThat(walker).isEqualTo(walk.end());
  }

  @Test
  void theStartIsFree() {
    Walker start = new Walker(MAP.start().x(), MAP.start().y());

    assertThat(start.step(1, 0, MAP).x()).isGreaterThan(start.x()).isLessThan(start.x() + 1);
  }
}
