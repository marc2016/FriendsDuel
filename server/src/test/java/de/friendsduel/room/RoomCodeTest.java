package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.RepeatedTest;

class RoomCodeTest {

  @RepeatedTest(50)
  void randomCodeIsShortAndAvoidsCharactersThatLookAlike() {
    assertThat(RoomCode.random()).matches("[A-HJ-NP-Z2-9]{5}");
  }
}
