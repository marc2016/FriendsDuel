package de.friendsduel.round;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class BotDiceTest {

  @Test
  void theSameMomentGivesTheSameDraws() {
    assertThat(diceOfWave(3).fraction()).isEqualTo(diceOfWave(3).fraction());
  }

  @Test
  void momentsThatFollowEachOtherGiveDrawsAllOverTheRange() {
    List<Integer> tenths =
        IntStream.range(0, 200).mapToObj(wave -> (int) (diceOfWave(wave).fraction() * 10)).toList();

    for (int tenth = 0; tenth < 10; tenth++) {
      assertThat(tenths).as("draws in tenth %d", tenth).contains(tenth);
    }
  }

  @Test
  void aBotHitsAboutAsOftenAsItsLevelSaysAndNotManyTimesInARow() {
    List<Boolean> hits =
        IntStream.range(0, 1000).mapToObj(wave -> diceOfWave(wave).hits()).toList();

    double share = hits.stream().filter(hit -> hit).count() / 1000.0;
    assertThat(share)
        .isBetween(BotLevel.MEDIUM.hitChance() - 0.06, BotLevel.MEDIUM.hitChance() + 0.06);
    long changes = IntStream.range(1, 1000).filter(i -> hits.get(i) != hits.get(i - 1)).count();
    assertThat(changes).isGreaterThan(300);
  }

  private static BotDice diceOfWave(int wave) {
    return BotDice.of(BotLevel.MEDIUM, "Byte", "wave", wave);
  }
}
