package de.friendsduel.round.pixelrace;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.MethodSource;
import tools.jackson.databind.json.JsonMapper;

class CarTest {

  /** The same rides are checked against the web in car.test.ts. */
  record Ride(
      String name, TrackId track, double progress, double beside, List<Part> parts, Car end) {}

  record Part(int ticks, int steer, boolean turbo, boolean slips, boolean spins) {}

  static Stream<Ride> rides() throws IOException {
    try (InputStream file = CarTest.class.getResourceAsStream("/racing/rides.json")) {
      return Stream.of(JsonMapper.builder().build().readValue(file, Ride[].class));
    }
  }

  static Car driven(Ride ride) {
    Road road = Road.of(ride.track());
    Car car = Car.onRoad(road, ride.progress(), ride.beside());
    for (Part part : ride.parts()) {
      for (int tick = 0; tick < part.ticks(); tick++) {
        car = car.step(new Car.Drive(part.steer(), part.turbo(), part.slips(), part.spins()), road);
      }
    }
    return car;
  }

  @ParameterizedTest
  @MethodSource("rides")
  void drivesAsTheDevicesDo(Ride ride) {
    Car car = driven(ride);

    assertThat(car.x()).isCloseTo(ride.end().x(), within(1e-6));
    assertThat(car.y()).isCloseTo(ride.end().y(), within(1e-6));
    assertThat(car.heading()).isCloseTo(ride.end().heading(), within(1e-6));
    assertThat(car.speed()).isCloseTo(ride.end().speed(), within(1e-6));
    assertThat(car.progress()).isCloseTo(ride.end().progress(), within(1e-6));
  }

  @ParameterizedTest
  @EnumSource(TrackId.class)
  void everyTrackHasRoomForTwelveCarsBehindTheLine(TrackId id) {
    Road road = Road.of(id);
    for (int number = 0; number < 12; number++) {
      double beside = (number % RaceRules.ROW - 1) * RaceRules.ROW_WIDTH;
      Car car = Car.onRoad(road, -(number / RaceRules.ROW + 1) * 3, beside);
      assertThat(road.nearest(car.x(), car.y(), car.progress()).distance())
          .isLessThan(Road.HALF_WIDTH);
    }
    assertThat(road.boxSpots()).hasSize(9);
  }

  @Test
  void progressGoesOnOverTheLine() {
    Road road = Road.of(TrackId.SCHNEE);
    Spot spot = road.at(road.lap() + 1.5);

    assertThat(road.nearest(spot.x(), spot.y(), road.lap() - 0.5).progress())
        .isCloseTo(road.lap() + 1.5, within(1e-9));
  }
}
