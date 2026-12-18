package de.friendsduel.round.majoritygame;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.majority.LikelyAnswer;
import de.friendsduel.majority.MajorityCatalog;
import de.friendsduel.majority.MajorityQuestion;
import de.friendsduel.room.Nickname;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class AnswerGroupingOfAllPacksTest {

  private static final Instant ANSWERED_AT = Instant.parse("2026-12-17T20:00:00Z");

  @Autowired private MajorityCatalog catalog;

  @Test
  void everyFormOfEveryReviewedQuestionStandsInTheGroupOfItsOwnLikelyAnswer() {
    List<MajorityQuestion> questions = catalog.pick(Optional.empty(), Integer.MAX_VALUE, Set.of());

    List<String> misplaced =
        questions.stream()
            .flatMap(question ->
                question.likelyAnswers().stream()
                    .flatMap(
                        likely -> formsOf(likely).map(form -> misplaced(question, likely, form)))
                    .flatMap(Optional::stream))
            .toList();

    assertThat(questions).hasSize(584);
    assertThat(misplaced).isEmpty();
  }

  private static Optional<String> misplaced(
      MajorityQuestion question, LikelyAnswer likely, String form) {
    List<AnswerGroup> groups =
        AnswerGrouping.groupsOf(
            List.of(new PlayerAnswer(new Nickname("Anna"), form, ANSWERED_AT)),
            question.likelyAnswers());
    String name = groups.getFirst().name();
    return name.equals(likely.text())
        ? Optional.empty()
        : Optional.of("%s: „%s“ steht bei „%s“".formatted(question.id(), form, name));
  }

  private static Stream<String> formsOf(LikelyAnswer likely) {
    return Stream.concat(Stream.of(likely.text()), likely.variants().stream());
  }
}
