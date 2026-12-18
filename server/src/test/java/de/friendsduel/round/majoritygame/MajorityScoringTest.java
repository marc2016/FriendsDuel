package de.friendsduel.round.majoritygame;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class MajorityScoringTest {

  private static final Instant ANSWERED_AT = Instant.parse("2026-12-17T20:00:00Z");
  private static final Map<Team, List<Nickname>> FIVE_PLAYERS =
      Map.of(Team.RED, nicknames("Anna", "Ben", "Emil"), Team.BLUE, nicknames("Carla", "Dirk"));

  @Test
  void milchOfAnnaBenAndCarlaIsTheMajorityAndRedGets8AndBlue6Of12Points() {
    var milch = group(1, "Milch", "Anna", "Ben", "Carla");
    var butter = group(2, "Butter", "Emil");
    var ketchup = group(3, "Ketchup", "Dirk");

    var score = MajorityScoring.scored(List.of(milch, butter, ketchup), FIVE_PLAYERS, 12);

    assertThat(score.majority()).containsExactly(1);
    assertThat(score.points()).isEqualTo(Map.of(Team.RED, 8, Team.BLUE, 6));
  }

  @Test
  void milchAndButterWithTwoPlayersEachAreBothTheMajorityAndRedGets8AndBlue12Of12Points() {
    var milch = group(1, "Milch", "Anna", "Carla");
    var butter = group(2, "Butter", "Ben", "Dirk");
    var eier = group(3, "Eier", "Emil");

    var score = MajorityScoring.scored(List.of(milch, butter, eier), FIVE_PLAYERS, 12);

    assertThat(score.majority()).containsExactly(1, 2);
    assertThat(score.points()).isEqualTo(Map.of(Team.RED, 8, Team.BLUE, 12));
  }

  @Test
  void fiveDifferentAnswersMakeNoMajorityAndNoTeamGetsPoints() {
    var groups =
        List.of(
            group(1, "Milch", "Anna"),
            group(2, "Butter", "Ben"),
            group(3, "Eier", "Emil"),
            group(4, "Käse", "Carla"),
            group(5, "Wurst", "Dirk"));

    var score = MajorityScoring.scored(groups, FIVE_PLAYERS, 12);

    assertThat(score.majority()).isEmpty();
    assertThat(score.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void redWith2Of5PlayersInTheMajorityGets5Of12PointsRoundedFrom4Point8() {
    var red = nicknames("Anna", "Ben", "Emil", "Fritz", "Gerd");
    var groups = List.of(group(1, "Milch", "Anna", "Ben"), group(2, "Butter", "Emil"));

    var score = MajorityScoring.scored(groups, Map.of(Team.RED, red), 12);

    assertThat(score.points()).containsEntry(Team.RED, 5);
  }

  @Test
  void aTeamWithoutParticipatingPlayersGetsNoPoints() {
    var groups = List.of(group(1, "Milch", "Anna", "Ben"));

    var score =
        MajorityScoring.scored(
            groups, Map.of(Team.RED, nicknames("Anna", "Ben"), Team.BLUE, List.of()), 12);

    assertThat(score.points()).isEqualTo(Map.of(Team.RED, 12, Team.BLUE, 0));
  }

  @Test
  void halfAPointIsRoundedUp() {
    var groups = List.of(group(1, "Milch", "Anna", "Carla"));

    var score = MajorityScoring.scored(groups, FIVE_PLAYERS, 5);

    assertThat(score.points()).containsEntry(Team.BLUE, 3);
  }

  private static AnswerGroup group(int number, String name, String... players) {
    return new AnswerGroup(
        number,
        name,
        Arrays.stream(players)
            .map(player -> new PlayerAnswer(new Nickname(player), name, ANSWERED_AT))
            .toList());
  }

  private static List<Nickname> nicknames(String... players) {
    return Arrays.stream(players).map(Nickname::new).toList();
  }
}
