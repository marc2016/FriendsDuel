package de.friendsduel.round.estimationduel;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.RejectionException;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class EstimateTextTest {

  @ParameterizedTest
  @CsvSource(
      delimiter = '|',
      value = {
        "2.400|2400",
        "2 400|2400",
        "2400|2400",
        "0|0",
        "007|7",
        "2\u00a0400\u202f000|2400000",
        "999.999.999.999|999999999999"
      })
  void aWholeNumberWithPointsOrSpacesBetweenThousandsCountsAsThatNumber(String typed, long value) {
    assertThat(EstimateText.valueOf(typed)).isEqualTo(value);
  }

  @ParameterizedTest
  @ValueSource(strings = {"etwa 2000", "2,5", "-3", "", "2..400", ".400", "2e3", "zwei"})
  void anythingElseIsRejectedAsNotAWholeNumber(String typed) {
    assertThatThrownBy(() -> EstimateText.valueOf(typed))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte gib eine ganze Zahl ein.");
  }

  @ParameterizedTest
  @ValueSource(strings = {"1.000.000.000.000", "1000000000000", "99999999999999999999999"})
  void aNumberAbove999999999999IsRejectedAsTooLarge(String typed) {
    assertThatThrownBy(() -> EstimateText.valueOf(typed))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Zahl ist zu groß.");
  }
}
