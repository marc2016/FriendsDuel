package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.whisper.WhisperPack;
import de.friendsduel.whisper.WhisperSentence;
import de.friendsduel.whisper.WhisperSentenceRules;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;

class PostgresWhisperCatalogTest {

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresWhisperCatalog catalog =
      new PostgresWhisperCatalog(jdbc, time, new Random(1));

  @Test
  void onTheFirstStartTheCatalogHoldsTheReviewedSentencesOfThe6PacksInTheirOrder() {
    assertThat(catalog.packs())
        .containsExactly(
            new WhisperPack("tiere", "Tiere", 72),
            new WhisperPack("alltag", "Alltag", 72),
            new WhisperPack("quatsch", "Quatsch", 72),
            new WhisperPack("berufe", "Berufe", 72),
            new WhisperPack("freizeit", "Freizeit", 72),
            new WhisperPack("maerchen", "Märchen & Fantasie", 72));
  }

  @Test
  void theStartHoldsAtLeast400DifferentSentencesAndEveryOneIsValid() {
    List<WhisperSentence> all = catalog.pick(Optional.empty(), 1000);

    assertThat(all).hasSizeGreaterThanOrEqualTo(400);
    assertThat(all).extracting(WhisperSentence::sentence).doesNotHaveDuplicates();
    assertThat(all)
        .allSatisfy(sentence -> assertThat(WhisperSentenceRules.violationsOf(sentence)).isEmpty());
  }

  @Test
  void anOfferedSentenceComesAfterAllThatWereNotOfferedYet() {
    WhisperSentence offered = catalog.pick(Optional.empty(), 1).getFirst();
    catalog.markOffered(offered.id());

    List<WhisperSentence> all = catalog.pick(Optional.empty(), 432);

    assertThat(all).hasSize(432);
    assertThat(all.getLast()).isEqualTo(offered);
  }

  @Test
  void aSentenceOfferedAgainMovesBehindTheOnesOfferedInBetween() {
    catalog.markOffered("whisper-ti-0001");
    time.advanceBy(Duration.ofMinutes(1));
    catalog.markOffered("whisper-ti-0002");
    time.advanceBy(Duration.ofMinutes(1));
    catalog.markOffered("whisper-ti-0001");

    assertThat(catalog.pick(Optional.empty(), 432).subList(430, 432))
        .extracting(WhisperSentence::id)
        .containsExactly("whisper-ti-0002", "whisper-ti-0001");
  }

  @Test
  void sentencesOfTheChosenPackComeFirstAndTheOtherPacksFillUp() {
    List<WhisperSentence> picked = catalog.pick(Optional.of("berufe"), 74);

    assertThat(picked.subList(0, 72)).allMatch(sentence -> sentence.pack().equals("berufe"));
    assertThat(picked.subList(72, 74)).noneMatch(sentence -> sentence.pack().equals("berufe"));
  }

  @Test
  void switchedOffSentencesAreNeverPicked() {
    jdbc.sql("UPDATE whisper_sentences SET enabled = FALSE WHERE id = 'whisper-ti-0001'").update();

    assertThat(catalog.pick(Optional.empty(), 432))
        .hasSize(431)
        .extracting(WhisperSentence::id)
        .doesNotContain("whisper-ti-0001");
  }

  @Test
  void aPackWithoutASelectableSentenceIsKeptOnlyForTheSettings() {
    jdbc.sql("UPDATE whisper_sentences SET enabled = FALSE WHERE pack = 'tiere'").update();

    assertThat(catalog.packs()).extracting(WhisperPack::id).doesNotContain("tiere");
    assertThat(catalog.allPacks().getFirst()).isEqualTo(new WhisperPack("tiere", "Tiere", 0));
  }

  @Test
  void aSentenceThatBreaksTheRulesIsNeitherPickedNorCounted() {
    jdbc.sql("UPDATE whisper_sentences SET sentence = ? WHERE id = 'whisper-ti-0001'")
        .param("a".repeat(61))
        .update();

    assertThat(catalog.pick(Optional.empty(), 432)).hasSize(431);
    assertThat(catalog.packs().getFirst().selectableSentences()).isEqualTo(71);
  }
}
