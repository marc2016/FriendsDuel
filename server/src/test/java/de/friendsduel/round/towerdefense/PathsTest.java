package de.friendsduel.round.towerdefense;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class PathsTest {

  static final int SMALL = TowerDefenseRules.PLAYER_FIELD_WIDTH;

  /** Place of column and row, both counted from 1 as in the spec. */
  static int at(int column, int row, int width) {
    return (row - 1) * width + (column - 1);
  }

  static int at(int column, int row) {
    return at(column, row, SMALL);
  }

  static Set<Integer> rowFiveFromColumnTwo() {
    Set<Integer> blocked = new HashSet<>();
    IntStream.rangeClosed(2, 7).forEach(column -> blocked.add(at(column, 5)));
    return blocked;
  }

  @Test
  void onAnEmptyFieldTheWayRunsStraightDownTheMiddle() {
    List<Integer> way = Paths.of(SMALL, Set.of()).wayFrom(Paths.gate(SMALL));

    assertThat(way).hasSize(14);
    assertThat(way).allMatch(place -> place % SMALL == 3);
    assertThat(way.getFirst()).isEqualTo(at(4, 1));
    assertThat(way.getLast()).isEqualTo(at(4, 14));
  }

  @Test
  void gateAndGoalSitInTheMiddleColumnOfTheTeamField() {
    assertThat(Paths.gate(15)).isEqualTo(at(8, 1, 15));
    assertThat(Paths.goal(15)).isEqualTo(at(8, 14, 15));
  }

  @Test
  void barriersMakeTheWayLongerThroughTheGap() {
    List<Integer> way = Paths.of(SMALL, rowFiveFromColumnTwo()).wayFrom(Paths.gate(SMALL));

    // 19 steps from the gate to the goal instead of 13
    assertThat(way).hasSize(20);
    assertThat(way).contains(at(1, 4), at(1, 5));
    assertThat(way.subList(0, 4)).containsExactly(at(4, 1), at(4, 2), at(4, 3), at(4, 4));
  }

  @Test
  void aMonsterGoesLeftFirstWhenItsWayDownIsBlocked() {
    Paths paths = Paths.of(SMALL, Set.of(at(4, 7)));

    assertThat(paths.nextStep(at(4, 6))).hasValue(at(3, 6));
  }

  @Test
  void closingTheLastGapLeavesNoWay() {
    Set<Integer> blocked = rowFiveFromColumnTwo();
    blocked.add(at(1, 5));

    assertThat(Paths.of(SMALL, blocked).open(List.of())).isFalse();
    assertThat(Paths.of(SMALL, blocked).wayFrom(Paths.gate(SMALL))).isEmpty();
  }

  @Test
  void aMonsterLockedInACornerHasNoWay() {
    // monster in the top left corner, its only exit below it is closed
    Set<Integer> blocked = Set.of(at(2, 1), at(1, 2));

    Paths paths = Paths.of(SMALL, blocked);

    assertThat(paths.reachesGoal(Paths.gate(SMALL))).isTrue();
    assertThat(paths.open(List.of(at(1, 1)))).isFalse();
  }

  @Test
  void aCannonReachesTwoPlacesInEveryDirection() {
    int cannon = at(3, 3);

    assertThat(Paths.inRange(SMALL, cannon, at(4, 1))).isTrue();
    assertThat(Paths.inRange(SMALL, cannon, at(5, 5))).isTrue();
    assertThat(Paths.inRange(SMALL, cannon, at(4, 6))).isFalse();
    assertThat(Paths.inRange(SMALL, cannon, at(6, 3))).isFalse();
  }
}
