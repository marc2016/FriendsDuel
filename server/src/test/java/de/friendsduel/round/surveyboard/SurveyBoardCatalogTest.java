package de.friendsduel.round.surveyboard;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundStart;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class SurveyBoardCatalogTest {

  private static final RoundStart START =
      new RoundStart(
          Map.of(Team.RED, List.of(new Nickname("Anna")), Team.BLUE, List.of(new Nickname("Ben"))),
          Instant.parse("2026-12-03T20:00:00Z"),
          1);

  @Autowired private SurveyBoardRoundType surveyBoard;

  @Test
  void fiveEntriesOf10QuestionsFromTheCategoryOf50QuestionsInOneEveningNeverShareAQuestion() {
    SurveyBoardSettings tenFromIt =
        new SurveyBoardSettings(10, "it", "IT", null, 15, 25, 40, 60, true);

    List<String> asked = new ArrayList<>();
    for (int entry = 0; entry < 5; entry++) {
      surveyBoard.start(tenFromIt, START).questions().stream()
          .map(BoardQuestion::id)
          .forEach(asked::add);
    }

    assertThat(asked).hasSize(50).doesNotHaveDuplicates();
  }
}
