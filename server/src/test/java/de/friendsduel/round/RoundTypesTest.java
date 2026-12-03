package de.friendsduel.round;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.RejectionException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class RoundTypesTest {

  private final RoundTypes roundTypes =
      new RoundTypes(List.of(new CategoryRound()), JsonMapper.builder().build());

  @Test
  void settingsThatTheRoundTypeRejectsAgainstDataOfTheServerAreRejectedWithItsMessage() {
    assertThatThrownBy(
            () -> roundTypes.validSettings("categoryRound", Map.of("category", "Kochen")))
        .isInstanceOf(RejectionException.class)
        .hasMessage(CategoryRound.UNKNOWN_CATEGORY);
  }
}
