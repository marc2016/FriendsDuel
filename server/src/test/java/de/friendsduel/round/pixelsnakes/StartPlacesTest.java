package de.friendsduel.round.pixelsnakes;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.pixelsnakes.Snake.StartPlace;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class StartPlacesTest {

  @Test
  void nobodyStartsInFrontOfAnotherOrNearAWall() {
    for (int players = 1; players <= 12; players++) {
      Arena arena = Arena.of(players);
      List<StartPlace> places = StartPlaces.of(arena, players);
      assertThat(places).hasSize(players);
      for (StartPlace place : places) {
        for (int way = 0; way <= 100; way += 10) {
          Spot ahead = place.head().towards(place.heading(), way);
          assertThat(arena.holds(ahead, 20)).isTrue();
          assertThat(places)
              .filteredOn(other -> other != place)
              .allSatisfy(other ->
                  assertThat(other.trail())
                      .allMatch(body -> body.distanceTo(ahead) > PixelSnakesRules.CRASH_DISTANCE));
        }
      }
    }
  }

  @Test
  void thePlayersGetThePlacesAlternatelyByTeamThenTheRestOfTheLargerTeam() {
    Nickname anna = new Nickname("Anna");
    Nickname ben = new Nickname("Ben");
    Nickname carla = new Nickname("Carla");
    Nickname dirk = new Nickname("Dirk");
    Nickname emil = new Nickname("Emil");

    assertThat(
            StartPlaces.order(
                Map.of(Team.RED, List.of(anna, ben, emil), Team.BLUE, List.of(carla, dirk))))
        .containsExactly(anna, carla, ben, dirk, emil);
  }
}
