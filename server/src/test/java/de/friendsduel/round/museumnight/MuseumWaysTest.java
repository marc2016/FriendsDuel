package de.friendsduel.round.museumnight;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.walking.Trips;
import de.friendsduel.round.walking.WorldPlace;
import org.junit.jupiter.api.Test;

class MuseumWaysTest {

  @Test
  void nobodyGetsStuckAtACornerOnTheWayThroughTheMuseum() {
    assertThat(Trips.withoutArrival(Museum.FLOOR, Museum.WAYS)).isEmpty();
  }

  @Test
  void everyExitAndEveryPictureCanBeReached() {
    var exit = Museum.MUSEUM.exits().getFirst();

    assertThat(Museum.MUSEUM.places())
        .allSatisfy(place ->
            assertThat(Museum.WAYS.length(exit, new WorldPlace(place.x(), place.y() + 12)))
                .isLessThan(Double.MAX_VALUE));
    assertThat(Museum.MUSEUM.exits())
        .allSatisfy(
            other -> assertThat(Museum.WAYS.length(exit, other)).isLessThan(Double.MAX_VALUE));
  }
}
