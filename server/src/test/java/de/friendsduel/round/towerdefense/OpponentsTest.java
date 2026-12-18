package de.friendsduel.round.towerdefense;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;

class OpponentsTest {

  static final Nickname ANNA = new Nickname("Anna");
  static final Nickname BEN = new Nickname("Ben");
  static final Nickname CARLA = new Nickname("Carla");
  static final Nickname DIRK = new Nickname("Dirk");
  static final Nickname EMIL = new Nickname("Emil");

  static final Map<Team, List<Nickname>> FOUR =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));

  private static Optional<String> opponentOf(
      boolean teamFields, Map<Team, List<Nickname>> teams, Set<Nickname> removed, Nickname player) {
    return Opponents.of(teamFields, teams, removed, player).orElseThrow().opponentField();
  }

  @Test
  void withTeamFieldsEveryoneAttacksTheFieldOfTheOtherTeam() {
    assertThat(Opponents.of(true, FOUR, Set.of(), BEN).orElseThrow().field()).isEqualTo("team:RED");
    assertThat(opponentOf(true, FOUR, Set.of(), ANNA)).hasValue("team:BLUE");
    assertThat(opponentOf(true, FOUR, Set.of(), BEN)).hasValue("team:BLUE");
    assertThat(opponentOf(true, FOUR, Set.of(), CARLA)).hasValue("team:RED");
  }

  @Test
  void withEqualTeamsEachPlayerAttacksThePlayerAtTheSamePlace() {
    assertThat(opponentOf(false, FOUR, Set.of(), ANNA)).hasValue("player:Carla");
    assertThat(opponentOf(false, FOUR, Set.of(), BEN)).hasValue("player:Dirk");
    assertThat(opponentOf(false, FOUR, Set.of(), CARLA)).hasValue("player:Anna");
    assertThat(opponentOf(false, FOUR, Set.of(), DIRK)).hasValue("player:Ben");
  }

  @Test
  void withUnequalTeamsTheCountStartsAgain() {
    Map<Team, List<Nickname>> teams =
        Map.of(Team.RED, List.of(ANNA, BEN, EMIL), Team.BLUE, List.of(CARLA));

    assertThat(opponentOf(false, teams, Set.of(), ANNA)).hasValue("player:Carla");
    assertThat(opponentOf(false, teams, Set.of(), BEN)).hasValue("player:Carla");
    assertThat(opponentOf(false, teams, Set.of(), EMIL)).hasValue("player:Carla");
    assertThat(opponentOf(false, teams, Set.of(), CARLA)).hasValue("player:Anna");
  }

  @Test
  void afterARemovalTheOpponentsAreCountedAgain() {
    assertThat(opponentOf(false, FOUR, Set.of(CARLA), ANNA)).hasValue("player:Dirk");
    assertThat(opponentOf(false, FOUR, Set.of(CARLA), BEN)).hasValue("player:Dirk");
    assertThat(opponentOf(false, FOUR, Set.of(CARLA), DIRK)).hasValue("player:Anna");
    assertThat(Opponents.of(false, FOUR, Set.of(CARLA), CARLA)).isEmpty();
  }

  @Test
  void aTeamWithoutPlayersHasNoFieldToAttack() {
    Map<Team, List<Nickname>> teams = Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA));

    assertThat(opponentOf(true, teams, Set.of(CARLA), ANNA)).isEmpty();
    assertThat(opponentOf(false, teams, Set.of(CARLA), ANNA)).isEmpty();
  }
}
