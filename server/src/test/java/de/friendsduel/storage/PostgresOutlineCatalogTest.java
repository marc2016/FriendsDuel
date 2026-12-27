package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.geography.OutlineEntry;
import de.friendsduel.geography.OutlineMap;
import de.friendsduel.geography.OutlineMaps;
import de.friendsduel.geography.OutlinePack;
import java.time.Duration;
import java.util.BitSet;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;

@ExtendWith(OutputCaptureExtension.class)
class PostgresOutlineCatalogTest {

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final OutlineMaps maps = new OutlineMaps();
  private final PostgresOutlineCatalog catalog =
      new PostgresOutlineCatalog(jdbc, JsonMapper.builder().build(), time, maps, new Random(1));

  @Test
  void everyStartEntryKeepsToTheRules(CapturedOutput log) {
    assertThat(catalog.allPacks())
        .containsExactly(
            new OutlinePack("laender-leicht", "Länder: leicht", 40),
            new OutlinePack("laender-mittel", "Länder: mittel", 62),
            new OutlinePack("laender-schwer", "Länder: schwer", 50),
            new OutlinePack("bundeslaender", "Bundesländer", 16),
            new OutlinePack("us-staaten", "US-Bundesstaaten", 50),
            new OutlinePack("inseln", "Inseln", 47),
            new OutlinePack("oesterreich", "Österreichs Bundesländer", 9),
            new OutlinePack("schweiz", "Schweizer Kantone", 26),
            new OutlinePack("italien", "Regionen Italiens", 20));
    assertThat(log).doesNotContain("breaks the rules");
  }

  @Test
  void everyMapHasAShapeOnLandWithItsPlace() {
    for (OutlineEntry entry : catalog.pick(Optional.empty(), 1000)) {
      OutlineMap map = maps.mapOf(entry.id()).orElseThrow();
      BitSet outside = OutlineMap.cellsOf(map.outline());
      assertThat(outside.cardinality()).as(entry.name()).isGreaterThan(300);
      assertThat(outside.length()).isLessThanOrEqualTo(OutlineMap.COLUMNS * OutlineMap.ROWS);
      outside.andNot(OutlineMap.cellsOf(map.land()));
      assertThat(outside.isEmpty()).as(entry.name()).isTrue();
      assertThat(map.placeX()).isBetween(0, OutlineMap.COLUMNS - 1);
      assertThat(map.placeY()).isBetween(0, OutlineMap.ROWS - 1);
    }
  }

  @Test
  void noNameOfAnotherEntryOfThePackCountsAsRight() {
    List<OutlineEntry> all = catalog.pick(Optional.empty(), 1000);
    for (OutlineEntry entry : all) {
      assertThat(all)
          .filteredOn(other -> other.kind() == entry.kind() && !other.equals(entry))
          .filteredOn(other -> entry.isNamedBy(other.name()))
          .as(entry.name())
          .isEmpty();
    }
  }

  @Test
  void drawnEntriesComeAgainOnlyAfterAllOthersOfThePack() {
    Set<String> drawn = new HashSet<>();
    for (int round = 0; round < 5; round++) {
      List<OutlineEntry> picked = catalog.pick(Optional.of("laender-leicht"), 8);
      picked.forEach(entry -> catalog.markDrawn(entry.id()));
      picked.forEach(entry -> drawn.add(entry.id()));
      time.advanceBy(Duration.ofMinutes(1));
    }

    assertThat(drawn).hasSize(40);
  }

  @Test
  void aPackIsFilledUpFromTheOthersWhenItIsTooSmall() {
    jdbc.sql(
            "UPDATE outline_entries SET enabled = false WHERE pack = 'bundeslaender' AND id <> 'DE-BY'")
        .update();

    assertThat(catalog.pick(Optional.of("bundeslaender"), 3))
        .hasSize(3)
        .first()
        .extracting(OutlineEntry::name)
        .isEqualTo("Bayern");
  }

  @Test
  void aBrokenEntryIsLeftOutAndWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE outline_entries SET content = jsonb_set(content, '{place}', '\"\"') WHERE id = 'IT'")
        .update();

    assertThat(catalog.allPacks())
        .contains(new OutlinePack("laender-leicht", "Länder: leicht", 39));
    assertThat(log).contains("IT").contains("Der Ort fehlt.");
  }

  @Test
  void markingAnUnknownEntryChangesNothing() {
    catalog.markDrawn("gibt-es-nicht");

    assertThat(jdbc.sql("SELECT count(*) FROM outline_usage").query(Integer.class).single())
        .isZero();
  }
}
