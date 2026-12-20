package de.friendsduel.round.pixelsnakes;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.pixelsnakes.StartPlaces.StartPlace;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

class StartPlacesTest {

  @Test
  void theFieldGrowsWithThePlayers() {
    assertThat(PixelSnakesRules.fieldFor(4)).containsExactly(24, 14);
    assertThat(PixelSnakesRules.fieldFor(5)).containsExactly(28, 16);
    assertThat(PixelSnakesRules.fieldFor(8)).containsExactly(28, 16);
    assertThat(PixelSnakesRules.fieldFor(9)).containsExactly(32, 18);
    assertThat(PixelSnakesRules.fieldFor(12)).containsExactly(32, 18);
  }

  @Test
  void theTwelvePlacesNeverOverlapAndHaveThreeFreePlacesAheadOnEveryField() {
    for (int[] size : List.of(new int[] {24, 14}, new int[] {28, 16}, new int[] {32, 18})) {
      int width = size[0];
      int height = size[1];
      List<StartPlace> places = StartPlaces.of(width, height);
      assertThat(places).hasSize(12);
      Set<Integer> all = new HashSet<>();
      for (StartPlace place : places) {
        for (int cell : place.cellsAndAhead(width)) {
          assertThat(cell).isBetween(0, width * height - 1);
          assertThat(all.add(cell)).as("place %s on %dx%d", place, width, height).isTrue();
        }
        // No wrap-around: the snake and the places ahead lie in one row or one column.
        List<Integer> cells = place.cellsAndAhead(width);
        boolean oneRow = cells.stream().map(cell -> cell / width).distinct().count() == 1;
        boolean oneColumn = cells.stream().map(cell -> cell % width).distinct().count() == 1;
        assertThat(oneRow || oneColumn).isTrue();
      }
    }
  }

  @Test
  void theCornersComeFirstAndTheSnakesHeadForTheMiddle() {
    List<StartPlace> places = StartPlaces.of(24, 14);

    assertThat(places.get(0)).isEqualTo(new StartPlace(4, 1, Direction.RIGHT));
    assertThat(places.get(1)).isEqualTo(new StartPlace(19, 12, Direction.LEFT));
    assertThat(places.get(0).cells(24)).containsExactly(28, 27, 26);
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
