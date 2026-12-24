package de.friendsduel.round.alienalarm;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class DefenderTest {

  @ParameterizedTest
  @ValueSource(ints = {1, 2, 3, 4, 5, 6, 7, 8})
  void nobodyStandsHiddenBehindTheReactor(int defenders) {
    for (int index = 0; index < defenders; index++) {
      Defender defender = Defender.at(new Nickname("Anna"), index, defenders);

      boolean behind = defender.y() < AlienAlarmRules.MIDDLE_Y;
      assertThat(behind && Math.abs(defender.x() - AlienAlarmRules.MIDDLE_X) < 15).isFalse();
    }
  }
}
