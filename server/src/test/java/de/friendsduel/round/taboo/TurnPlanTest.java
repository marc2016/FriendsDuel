package de.friendsduel.round.taboo;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;

class TurnPlanTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname EVA = new Nickname("Eva");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");

  @Test
  void theTeamsTakeTurnsAndInEachTeamTheExplainerGoesRound() {
    var teams = Map.of(Team.RED, List.of(ANNA, BEN, EVA), Team.BLUE, List.of(CARLA, DIRK));

    assertThat(TurnPlan.from(0, teams, Team.RED, 3, Set.of()))
        .containsExactly(
            new TabooTurn(0, Team.RED, ANNA),
            new TabooTurn(1, Team.BLUE, CARLA),
            new TabooTurn(2, Team.RED, BEN),
            new TabooTurn(3, Team.BLUE, DIRK),
            new TabooTurn(4, Team.RED, EVA),
            new TabooTurn(5, Team.BLUE, CARLA));
  }

  @Test
  void theTurnsOfATeamWithFewerThanTwoPlayersAreLeftOut() {
    var teams = Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA));

    assertThat(TurnPlan.from(0, teams, Team.BLUE, 2, Set.of()))
        .containsExactly(new TabooTurn(1, Team.RED, ANNA), new TabooTurn(3, Team.RED, BEN));
  }

  @Test
  void aRemovedPlayersPlaceGoesToTheNextOfTheTeam() {
    var teams = Map.of(Team.RED, List.of(ANNA, BEN, EVA), Team.BLUE, List.of(CARLA, DIRK));

    assertThat(TurnPlan.from(2, teams, Team.RED, 2, Set.of(BEN)))
        .containsExactly(new TabooTurn(2, Team.RED, EVA), new TabooTurn(3, Team.BLUE, DIRK));
  }

  @Test
  void theStartingTeamDependsOnlyOnTheSeed() {
    var teams = Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));

    assertThat(TurnPlan.startingTeam(teams, 7)).isEqualTo(TurnPlan.startingTeam(teams, 7));
    assertThat(
            java.util.stream.LongStream.range(0, 20)
                .mapToObj(seed -> TurnPlan.startingTeam(teams, seed))
                .distinct())
        .containsExactlyInAnyOrder(Team.RED, Team.BLUE);
  }
}
