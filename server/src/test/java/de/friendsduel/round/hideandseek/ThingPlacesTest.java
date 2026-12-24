package de.friendsduel.round.hideandseek;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class ThingPlacesTest {

  @ParameterizedTest
  @CsvSource({"2, 13", "6, 26", "12, 39"})
  void fillsTheOpenPartOfTheWorldWithEveryKind(int players, int expected) {
    WorldMap map = WorldMap.WORLD.openTo(HideAndSeekRules.edgeFor(players));

    LongStream.range(0, 50)
        .forEach(seed -> {
          List<Thing> things = ThingPlaces.in(map, seed);

          assertThat(things).hasSizeBetween(expected - 3, expected + 1);
          assertThat(things).extracting(Thing::kind).contains(Costume.values());
          assertThat(things)
              .allSatisfy(thing -> {
                assertThat(thing.x())
                    .isBetween(map.edge().left(), map.width() - map.edge().right());
                assertThat(thing.y())
                    .isBetween(map.edge().top(), map.height() - map.edge().bottom());
                assertThat(map.blocks())
                    .noneMatch(block -> block.isWithin(10, thing.x(), thing.y()));
              });
        });
  }

  @Test
  void theSameSeedGivesTheSamePlacesAndAnotherOneOthers() {
    assertThat(ThingPlaces.in(WorldMap.WORLD, 5)).isEqualTo(ThingPlaces.in(WorldMap.WORLD, 5));
    assertThat(ThingPlaces.in(WorldMap.WORLD, 5)).isNotEqualTo(ThingPlaces.in(WorldMap.WORLD, 6));
  }
}
