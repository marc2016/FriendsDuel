package de.friendsduel.round.bluffgame;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.room.Nickname;
import de.friendsduel.round.bluffgame.BallotAnswer.Kind;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;

class BallotBuilderTest {

  private static final Instant AT = Instant.parse("2026-12-18T20:00:00Z");
  private static final List<String> DECOYS =
      List.of("Bierkrug", "Ofenhaken", "Seemannsknoten", "Kinderkreisel", "Kartoffelstampfer");

  private static PlayerBluff bluff(String player, String text, int second) {
    return new PlayerBluff(new Nickname(player), text, AT.plusSeconds(second));
  }

  @Test
  void fourBluffsMakeABallotOfFiveWithoutDecoys() {
    List<BallotAnswer> ballot =
        BallotBuilder.build(
            "Saugglocke",
            List.of(
                bluff("Anna", "Bierkrug", 1),
                bluff("Ben", "Lockenwickler", 2),
                bluff("Carla", "Sitzsack", 3),
                bluff("Dirk", "Seemannsgarn", 4)),
            DECOYS,
            7,
            0);

    assertThat(ballot).extracting(BallotAnswer::number).containsExactly(1, 2, 3, 4, 5);
    assertThat(ballot)
        .extracting(BallotAnswer::text, BallotAnswer::kind)
        .containsExactlyInAnyOrder(
            tuple("Saugglocke", Kind.TRUTH),
            tuple("Bierkrug", Kind.BLUFF),
            tuple("Lockenwickler", Kind.BLUFF),
            tuple("Sitzsack", Kind.BLUFF),
            tuple("Seemannsgarn", Kind.BLUFF));
  }

  @Test
  void nearlyEqualBluffsAreMergedWithTheWordingOfTheFirstAndCountForBothAuthors() {
    List<BallotAnswer> ballot =
        BallotBuilder.build(
            "Saugglocke",
            List.of(bluff("Ben", "die Klobürste", 5), bluff("Anna", "Klobürste", 2)),
            DECOYS,
            7,
            0);

    assertThat(ballot)
        .filteredOn(answer -> answer.kind() == Kind.BLUFF)
        .singleElement()
        .satisfies(answer -> {
          assertThat(answer.text()).isEqualTo("Klobürste");
          assertThat(answer.authors()).containsExactly(new Nickname("Anna"), new Nickname("Ben"));
        });
  }

  @Test
  void decoysFillUpToFourWrongAnswersAndSkipThoseNearlyEqualToABluff() {
    List<BallotAnswer> ballot =
        BallotBuilder.build(
            "Saugglocke",
            List.of(bluff("Anna", "Bierkrüge", 1), bluff("Ben", "Ofenhaken", 2)),
            DECOYS,
            7,
            0);

    assertThat(ballot).hasSize(5);
    assertThat(ballot).filteredOn(answer -> answer.kind() == Kind.BLUFF).hasSize(2);
    assertThat(ballot)
        .filteredOn(answer -> answer.kind() == Kind.DECOY)
        .hasSize(2)
        .extracting(BallotAnswer::text)
        .doesNotContain("Bierkrug", "Ofenhaken");
  }

  @Test
  void withoutBluffsFourDecoysStandBesideTheTruth() {
    List<BallotAnswer> ballot = BallotBuilder.build("Saugglocke", List.of(), DECOYS, 7, 0);

    assertThat(ballot).filteredOn(answer -> answer.kind() == Kind.DECOY).hasSize(4);
    assertThat(ballot).filteredOn(answer -> answer.kind() == Kind.TRUTH).hasSize(1);
  }

  @Test
  void theSameEventsGiveTheSameOrderAndAnotherQuestionAnotherOne() {
    List<PlayerBluff> bluffs =
        List.of(bluff("Anna", "Bierkrug", 1), bluff("Ben", "Lockenwickler", 2));

    assertThat(BallotBuilder.build("Saugglocke", bluffs, DECOYS, 7, 0))
        .isEqualTo(BallotBuilder.build("Saugglocke", bluffs, DECOYS, 7, 0));
    assertThat(
            List.of(0, 1, 2, 3, 4, 5).stream()
                .map(question -> BallotBuilder.build("Saugglocke", bluffs, DECOYS, 7, question))
                .map(ballot -> ballot.stream().map(BallotAnswer::text).toList())
                .distinct()
                .count())
        .isGreaterThan(1);
  }
}
