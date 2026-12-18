package de.friendsduel.round.majoritygame;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.majority.MajorityQuestion;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundStart;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class MajorityGameCatalogTest {

  private static final RoundStart START =
      new RoundStart(
          Map.of(Team.RED, List.of(new Nickname("Anna")), Team.BLUE, List.of(new Nickname("Ben"))),
          Instant.parse("2026-12-17T20:00:00Z"),
          1);

  @Autowired private MajorityGameRoundType majorityGame;

  @Test
  void twoEntriesOfMajorityWinsInOneEveningNeverShareAQuestion() {
    MajorityGameSettings defaults = majorityGame.defaultSettings();

    List<String> first = idsOf(majorityGame.start(defaults, START));
    List<String> second = idsOf(majorityGame.start(defaults, START));

    assertThat(first).hasSize(5);
    assertThat(second).hasSize(5).doesNotContainAnyElementsOf(first);
  }

  private static List<String> idsOf(MajorityGame round) {
    return round.questions().stream().map(MajorityQuestion::id).toList();
  }
}
