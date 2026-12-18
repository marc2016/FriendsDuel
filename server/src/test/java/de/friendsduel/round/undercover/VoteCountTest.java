package de.friendsduel.round.undercover;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import java.util.List;
import org.junit.jupiter.api.Test;

class VoteCountTest {

  static final Nickname ANNA = new Nickname("Anna");
  static final Nickname BEN = new Nickname("Ben");
  static final Nickname CARLA = new Nickname("Carla");
  static final Nickname DIRK = new Nickname("Dirk");

  @Test
  void theSpyAloneWithTheMostVotesIsUnmasked() {
    assertThat(
            VoteCount.unmasks(
                List.of(
                    new Vote(ANNA, CARLA),
                    new Vote(BEN, CARLA),
                    new Vote(DIRK, CARLA),
                    new Vote(CARLA, BEN)),
                CARLA))
        .isTrue();
  }

  @Test
  void aWrongSuspicionDoesNotUnmask() {
    assertThat(
            VoteCount.unmasks(
                List.of(
                    new Vote(CARLA, BEN),
                    new Vote(DIRK, BEN),
                    new Vote(ANNA, BEN),
                    new Vote(BEN, CARLA)),
                CARLA))
        .isFalse();
  }

  @Test
  void aTieProtectsTheSpy() {
    assertThat(
            VoteCount.unmasks(
                List.of(
                    new Vote(ANNA, CARLA),
                    new Vote(BEN, CARLA),
                    new Vote(CARLA, BEN),
                    new Vote(DIRK, BEN)),
                CARLA))
        .isFalse();
  }

  @Test
  void withoutVotesNobodyIsUnmasked() {
    assertThat(VoteCount.unmasks(List.of(), CARLA)).isFalse();
  }
}
