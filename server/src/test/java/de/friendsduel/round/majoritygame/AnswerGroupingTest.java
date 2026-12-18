package de.friendsduel.round.majoritygame;

import static de.friendsduel.round.majoritygame.FridgeQuestion.LIKELY_ANSWERS;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.majority.LikelyAnswer;
import de.friendsduel.room.Nickname;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class AnswerGroupingTest {

  private static final Instant QUESTION_START = Instant.parse("2026-12-17T20:00:00Z");

  @Test
  void milchDieMilchAndMilchWithExclamationMarkInCapitalsStandInTheSameGroup() {
    var answers = answers("Anna", "Milch", "Ben", "die Milch", "Carla", "MILCH!");

    assertThat(AnswerGrouping.groupsOf(answers, LIKELY_ANSWERS))
        .singleElement()
        .extracting(AnswerGroup::members)
        .isEqualTo(answers);
  }

  @Test
  void milchAndVollmilchStandInTheGroupMilch() {
    var answers = answers("Anna", "Milch", "Ben", "Vollmilch");

    assertThat(AnswerGrouping.groupsOf(answers, LIKELY_ANSWERS))
        .singleElement()
        .satisfies(group -> {
          assertThat(group.name()).isEqualTo("Milch");
          assertThat(group.members()).isEqualTo(answers);
        });
  }

  @Test
  void butterAndMagarineWithATypoStandInTheGroupButter() {
    var answers = answers("Anna", "Butter", "Emil", "Magarine");

    assertThat(AnswerGrouping.groupsOf(answers, LIKELY_ANSWERS))
        .singleElement()
        .satisfies(group -> {
          assertThat(group.name()).isEqualTo("Butter");
          assertThat(group.members()).isEqualTo(answers);
        });
  }

  @Test
  void gurkeAndGurkenUnknownToTheCatalogStandInTheSameGroup() {
    var answers = answers("Anna", "Gurke", "Ben", "Gurken");

    assertThat(AnswerGrouping.groupsOf(answers, LIKELY_ANSWERS))
        .singleElement()
        .extracting(AnswerGroup::members)
        .isEqualTo(answers);
  }

  @Test
  void milchAndButterStandInDifferentGroups() {
    var answers = answers("Anna", "Milch", "Ben", "Butter");

    assertThat(AnswerGrouping.groupsOf(answers, LIKELY_ANSWERS))
        .extracting(AnswerGroup::members)
        .containsExactlyInAnyOrder(List.of(answers.get(0)), List.of(answers.get(1)));
  }

  @Test
  void vollmilchInSmallLettersAloneIsNamedMilch() {
    var answers = answers("Ben", "vollmilch");

    assertThat(AnswerGrouping.groupsOf(answers, LIKELY_ANSWERS))
        .extracting(AnswerGroup::name)
        .containsExactly("Milch");
  }

  @Test
  void gurkenFirstThenGurkeTwiceIsNamedGurke() {
    var answers = answers("Anna", "Gurken", "Ben", "Gurke", "Carla", "Gurke");

    assertThat(AnswerGrouping.groupsOf(answers, LIKELY_ANSWERS))
        .extracting(AnswerGroup::name)
        .containsExactly("Gurke");
  }

  @Test
  void gurkenFirstThenGurkeOnceIsNamedAfterTheFirstSentGurken() {
    var answers = answers("Anna", "Gurken", "Ben", "Gurke");

    assertThat(AnswerGrouping.groupsOf(answers, LIKELY_ANSWERS))
        .extracting(AnswerGroup::name)
        .containsExactly("Gurken");
  }

  @Test
  void eiernIsThePluralOfTheShortAnswerEierAndStandsInItsGroup() {
    var answers = answers("Emil", "Eiern");

    assertThat(AnswerGrouping.groupsOf(answers, LIKELY_ANSWERS))
        .extracting(AnswerGroup::name)
        .containsExactly("Eier");
  }

  @Test
  void masseWithOneTypoFromBothTasseAndKasseCountsAsUnrecognizedAndNamesItsOwnGroup() {
    var likelyAnswers =
        List.of(new LikelyAnswer("Tasse", 40, List.of()), new LikelyAnswer("Kasse", 30, List.of()));

    assertThat(AnswerGrouping.groupsOf(answers("Anna", "Masse"), likelyAnswers))
        .extracting(AnswerGroup::name)
        .containsExactly("Masse");
  }

  @Test
  void anAnswerWithinTheTyposOfTwoLikelyAnswersStandsWithTheOneWithFewerTypos() {
    var likelyAnswers =
        List.of(
            new LikelyAnswer("Wassermalone", 40, List.of()),
            new LikelyAnswer("Wassermelone", 30, List.of()));

    assertThat(AnswerGrouping.groupsOf(answers("Anna", "Wassermeline"), likelyAnswers))
        .extracting(AnswerGroup::name)
        .containsExactly("Wassermelone");
  }

  @Test
  void groupsAreNumberedByTheirSizeAndThenByTheirEarliestAnswer() {
    var answers = answers("Emil", "Butter", "Dirk", "Ketchup", "Anna", "Milch", "Ben", "Vollmilch");

    assertThat(AnswerGrouping.groupsOf(answers, LIKELY_ANSWERS))
        .extracting(AnswerGroup::number, AnswerGroup::name)
        .containsExactly(tuple(1, "Milch"), tuple(2, "Butter"), tuple(3, "Ketchup"));
  }

  private static List<PlayerAnswer> answers(String... playersAndTexts) {
    List<PlayerAnswer> answers = new ArrayList<>();
    for (int index = 0; index < playersAndTexts.length; index += 2) {
      answers.add(
          new PlayerAnswer(
              new Nickname(playersAndTexts[index]),
              playersAndTexts[index + 1],
              QUESTION_START.plusSeconds(index)));
    }
    return answers;
  }
}
