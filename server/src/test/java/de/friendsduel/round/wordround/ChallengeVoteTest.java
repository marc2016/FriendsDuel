package de.friendsduel.round.wordround;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.Test;

class ChallengeVoteTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Set<Nickname> ALL_BUT_DIRK = Set.of(ANNA, BEN, CARLA);

  @Test
  void twoAgainstOneOnceAllHaveVotedIsRejected() {
    List<Vote> votes = List.of(new Vote(BEN, false), new Vote(ANNA, false), new Vote(CARLA, true));

    assertThat(ChallengeVote.outcome(votes, ALL_BUT_DIRK, false)).contains(CheckStatus.REJECTED);
  }

  @Test
  void aChallengeIsOpenWhileAnnaHasNotVotedAndTheTimeIsNotUp() {
    List<Vote> votes = List.of(new Vote(BEN, false), new Vote(CARLA, true));

    assertThat(ChallengeVote.outcome(votes, ALL_BUT_DIRK, false)).isEmpty();
  }
}
