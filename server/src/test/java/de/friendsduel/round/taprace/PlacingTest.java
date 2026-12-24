package de.friendsduel.round.taprace;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class PlacingTest {

  private static final Instant START = Instant.parse("2026-12-19T20:00:00Z");

  static Lane lane(String owner, Team team, int taps, Long finishedAfterMillis) {
    return new Lane(
        owner,
        team,
        taps,
        finishedAfterMillis == null ? null : START.plusMillis(finishedAfterMillis),
        List.of(new Nickname(owner)),
        Bucket.emptyFrom(START));
  }

  @Test
  void finishedLanesComeFirstByTheirMomentAndTheRestByTaps() {
    List<Place> places =
        Placing.placesOf(
            List.of(
                lane("Anna", Team.RED, 120, 9600L),
                lane("Ben", Team.RED, 120, 9100L),
                lane("Carla", Team.BLUE, 120, 12000L),
                lane("Dirk", Team.BLUE, 100, null)));

    assertThat(places)
        .extracting(Place::owner, Place::place, Place::racePoints)
        .containsExactly(
            tuple("Ben", 1, 20), tuple("Anna", 2, 15), tuple("Carla", 3, 10), tuple("Dirk", 4, 5));
  }

  @Test
  void equallyFarLanesShareAPlaceAndTheNextIsLeftOut() {
    List<Place> places =
        Placing.placesOf(
            List.of(
                lane("Anna", Team.RED, 110, null),
                lane("Ben", Team.RED, 105, null),
                lane("Carla", Team.BLUE, 110, null),
                lane("Dirk", Team.BLUE, 90, null)));

    assertThat(places)
        .extracting(Place::owner, Place::place, Place::racePoints)
        .containsExactly(
            tuple("Anna", 1, 20), tuple("Carla", 1, 20), tuple("Ben", 3, 10), tuple("Dirk", 4, 5));
  }

  @Test
  void withoutATapThereAreNoRacePoints() {
    List<Place> places =
        Placing.placesOf(
            List.of(lane("Anna", Team.RED, 50, null), lane("Dirk", Team.BLUE, 0, null)));

    assertThat(places).extracting(Place::owner, Place::racePoints).contains(tuple("Dirk", 0));
  }

  @Test
  void theCurrentPlaceFollowsTheTaps() {
    List<Lane> lanes =
        List.of(
            lane("Anna", Team.RED, 85, null),
            lane("Ben", Team.RED, 90, null),
            lane("Carla", Team.BLUE, 60, null),
            lane("Dirk", Team.BLUE, 70, null));

    assertThat(Placing.currentPlaceOf(lanes, lanes.getFirst())).isEqualTo(2);
  }

  @Test
  void theTeamWithTheHigherAverageWinsEvenWhenSmaller() {
    assertThat(Placing.byAverage(Map.of(Team.RED, List.of(55, 40), Team.BLUE, List.of(45, 30))))
        .containsExactly(Team.RED);
    assertThat(Placing.byAverage(Map.of(Team.RED, List.of(20, 10, 5), Team.BLUE, List.of(15))))
        .containsExactly(Team.BLUE);
    assertThat(Placing.byAverage(Map.of(Team.RED, List.of(20, 10), Team.BLUE, List.of(15))))
        .containsExactly(Team.RED, Team.BLUE);
    assertThat(Placing.byAverage(Map.of(Team.RED, List.of(5), Team.BLUE, List.of())))
        .containsExactly(Team.RED);
  }

  @Test
  void inTheRelayMoreHeatsWonWinAndATieGivesBoth() {
    assertThat(Placing.byHeatsWon(Map.of(Team.RED, 2, Team.BLUE, 1))).containsExactly(Team.RED);
    assertThat(Placing.byHeatsWon(Map.of(Team.RED, 1, Team.BLUE, 1)))
        .containsExactly(Team.RED, Team.BLUE);
  }
}
