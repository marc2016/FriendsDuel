package de.friendsduel.round.stackingtower;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.stackingtower.Placement.Outcome;
import org.junit.jupiter.api.Test;

class PlacementTest {

  @Test
  void oneUnitOffEitherWayIsPerfectAndSitsExactly() {
    assertThat(Placement.of(Brick.BASE, 31))
        .isEqualTo(new Placement(Outcome.PERFECT, new Brick(30, 40, true), 31, 0));
    assertThat(Placement.of(Brick.BASE, 29).placed()).isEqualTo(new Brick(30, 40, true));
    assertThat(Placement.of(Brick.BASE, 32).outcome()).isEqualTo(Outcome.CUT);
  }

  @Test
  void anOverhangOnTheRightIsCutOff() {
    assertThat(Placement.of(Brick.BASE, 33))
        .isEqualTo(new Placement(Outcome.CUT, new Brick(33, 37, false), 70, 3));
  }

  @Test
  void anOverhangOnTheLeftIsCutOff() {
    assertThat(Placement.of(Brick.BASE, 20))
        .isEqualTo(new Placement(Outcome.CUT, new Brick(30, 30, false), 20, 10));
  }

  @Test
  void aBrickAsFarOffAsItIsWideMisses() {
    Brick top = new Brick(30, 10, false);
    assertThat(Placement.of(top, 90)).isEqualTo(new Placement(Outcome.MISS, null, 90, 10));
    assertThat(Placement.of(top, 40).outcome()).isEqualTo(Outcome.MISS);
    assertThat(Placement.of(top, 20).outcome()).isEqualTo(Outcome.MISS);
    assertThat(Placement.of(top, 39).placed()).isEqualTo(new Brick(39, 1, false));
  }
}
