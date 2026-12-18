package de.friendsduel.round.wordround;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class WordScoringTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final int STADT = 0;
  private static final int LAND = 1;
  private static final int FLUSS = 2;

  private final List<Cell> cells = new ArrayList<>();

  @Test
  void theTurnWithBGivesAnna10Ben15Carla35Dirk10AndRed13Blue23() {
    written(ANNA, STADT, "Berlin");
    written(BEN, STADT, "Berlin");
    written(CARLA, STADT, "Bonn");
    written(ANNA, LAND, "Belgien");
    written(BEN, LAND, "Brasilien");
    written(CARLA, LAND, "Belgien");
    written(DIRK, LAND, "Bulgarien");
    written(CARLA, FLUSS, "Bode");

    List<Cell> scored = WordScoring.scored(cells);

    assertThat(List.of(ANNA, BEN, CARLA, DIRK))
        .map(player -> WordScoring.pointsOf(player, scored))
        .containsExactly(10, 15, 35, 10);
    assertThat(WordScoring.teamPoints(scored, TEAMS))
        .isEqualTo(Map.of(Team.RED, 13, Team.BLUE, 23));
  }

  @Test
  void carlasBodeGets20AndDirksRejectedBeverGets0() {
    written(CARLA, FLUSS, "Bode");
    written(DIRK, FLUSS, "Bever", CheckStatus.REJECTED);

    List<Cell> scored = WordScoring.scored(cells);

    assertThat(scored).extracting(Cell::points).containsExactly(20, 0);
  }

  @Test
  void redWithOnePlayerOf30Gets30AndBlueWithPlayersOf30And20And10Gets20() {
    Nickname emil = new Nickname("Emil");
    List<Cell> scored =
        List.of(pointsOf(emil, 30), pointsOf(ANNA, 30), pointsOf(BEN, 20), pointsOf(CARLA, 10));

    assertThat(
            WordScoring.teamPoints(
                scored, Map.of(Team.RED, List.of(emil), Team.BLUE, List.of(ANNA, BEN, CARLA))))
        .isEqualTo(Map.of(Team.RED, 30, Team.BLUE, 20));
  }

  private static Cell pointsOf(Nickname player, int points) {
    return new Cell(0, player, STADT, "Berlin", "berlin", CheckStatus.LISTED, points);
  }

  private void written(Nickname player, int category, String text) {
    written(player, category, text, CheckStatus.LISTED);
  }

  private void written(Nickname player, int category, String text, CheckStatus status) {
    cells.add(new Cell(cells.size(), player, category, text, text.toLowerCase(), status, 0));
  }
}
