package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class MatchTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(BEN));

  @Test
  void anEventOnARoundThatIsAlreadyOverAddsNoPointsAgain() {
    Match won =
        Match.start(
                BuzzForPointsRound.entryOf(10),
                TEAMS,
                player -> true,
                Instant.EPOCH,
                7,
                BuzzForPointsRound::start)
            .after(new PlayerActed(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH), 1)
            .state();

    Match afterwards = won.after(new TimeUp(Instant.EPOCH), 1).state();

    assertThat(afterwards.scores()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
  }
}
