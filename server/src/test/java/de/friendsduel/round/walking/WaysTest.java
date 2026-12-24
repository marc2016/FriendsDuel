package de.friendsduel.round.walking;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class WaysTest {

  @Test
  void nobodyGetsStuckAtACornerOnTheWayThroughTheWorldOfHideAndSeek() {
    WorldMap world = WorldMap.read("/world/world.json");

    assertThat(Trips.withoutArrival(world, new Ways(world))).isEmpty();
  }
}
