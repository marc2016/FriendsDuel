package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.timeline.TimelineCard;
import de.friendsduel.timeline.TimelinePack;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;

@ExtendWith(OutputCaptureExtension.class)
class PostgresTimelineCatalogTest {

  private static final int ALL_CARDS = 834;
  private static final int CARDS_IN_MUSIK = 107;

  private final JdbcClient jdbc =
      JdbcClient.create(TestDatabase.createFresh().migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresTimelineCatalog catalog =
      new PostgresTimelineCatalog(jdbc, JsonMapper.builder().build(), time, new Random(1));

  @Test
  void theCatalogStartsWith834ValidCardsInEightPacks(CapturedOutput log) {
    assertThat(catalog.packs())
        .containsExactly(
            new TimelinePack("erfindungen", "Erfindungen & Technik", 106),
            new TimelinePack("entdeckungen", "Entdeckungen, Bücher & Kunst", 114),
            new TimelinePack("filme", "Filme & Serien", 124),
            new TimelinePack("musik", "Musik", CARDS_IN_MUSIK),
            new TimelinePack("spiele", "Spiele & Spielzeug", 97),
            new TimelinePack("essen", "Essen, Marken & Läden", 88),
            new TimelinePack("sport", "Sport", 94),
            new TimelinePack("bauwerke", "Bauwerke & Verkehr", 104));
    assertThat(catalog.deal(Optional.empty(), ALL_CARDS)).hasSize(ALL_CARDS);
    assertThat(log).doesNotContain("breaks the rules").doesNotContain("could not be read");
  }

  @Test
  void theYearsOfARoundLieAtLeastFourYearsApart() {
    List<Integer> years =
        catalog.deal(Optional.empty(), 13).stream().map(TimelineCard::year).sorted().toList();

    assertThat(years).hasSize(13);
    for (int i = 1; i < years.size(); i++) {
      assertThat(years.get(i) - years.get(i - 1)).isGreaterThanOrEqualTo(4);
    }
  }

  @Test
  void aChosenPackIsUsedAndFilledUpFromOthersOnlyIfItIsTooSmall() {
    assertThat(catalog.deal(Optional.of("musik"), 13))
        .hasSize(13)
        .allMatch(card -> card.pack().equals("musik"));

    assertThat(catalog.deal(Optional.of("musik"), CARDS_IN_MUSIK + 2))
        .filteredOn(card -> !card.pack().equals("musik"))
        .hasSize(2);
  }

  @Test
  void theOnlyCardNeverPlayedIsDealtFirst() {
    jdbc.sql(
            """
            INSERT INTO timeline_usage (card_id, last_played_at, times_played)
            SELECT id, now(), 1 FROM timeline_cards WHERE id <> 'zeit-mu-0042'
            """)
        .update();

    assertThat(catalog.deal(Optional.of("musik"), 13).getFirst().id()).isEqualTo("zeit-mu-0042");
  }

  @Test
  void playingACardIsCountedAndAnUnknownCardIsIgnored() {
    catalog.markPlayed("zeit-mu-0001");
    time.advanceBy(Duration.ofMinutes(5));
    catalog.markPlayed("zeit-mu-0001");
    catalog.markPlayed("zeit-xx-9999");

    assertThat(jdbc.sql("SELECT times_played FROM timeline_usage").query(Integer.class).list())
        .containsExactly(2);
  }

  @Test
  void switchedOffBrokenAndUnreadableCardsAreLeftOut(CapturedOutput log) {
    jdbc.sql("UPDATE timeline_cards SET enabled = false WHERE id = 'zeit-mu-0001'").update();
    jdbc.sql(
            "UPDATE timeline_cards SET content = jsonb_set(content, '{source}', '\"\"')"
                + " WHERE id = 'zeit-mu-0002'")
        .update();
    jdbc.sql("UPDATE timeline_cards SET content = '{\"title\": \"x\"}' WHERE id = 'zeit-mu-0003'")
        .update();

    assertThat(catalog.packs()).contains(new TimelinePack("musik", "Musik", CARDS_IN_MUSIK - 3));
    assertThat(catalog.deal(Optional.empty(), ALL_CARDS)).hasSize(ALL_CARDS - 3);
    assertThat(log)
        .contains("zeit-mu-0002")
        .contains("Die Quelle fehlt.")
        .contains("Timeline card zeit-mu-0003 could not be read");
  }

  @Test
  void aPackWithoutSelectableCardsIsOnlyNamedAmongAllPacks() {
    jdbc.sql("UPDATE timeline_cards SET enabled = false WHERE pack = 'musik'").update();

    assertThat(catalog.packs()).extracting(TimelinePack::id).doesNotContain("musik");
    assertThat(catalog.allPacks()).contains(new TimelinePack("musik", "Musik", 0));
  }
}
