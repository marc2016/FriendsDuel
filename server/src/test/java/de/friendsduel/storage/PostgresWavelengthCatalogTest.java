package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.wavelength.WavelengthPack;
import de.friendsduel.wavelength.WavelengthScale;
import java.time.Duration;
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
class PostgresWavelengthCatalogTest {

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresWavelengthCatalog catalog =
      new PostgresWavelengthCatalog(jdbc, JsonMapper.builder().build(), time, new Random(1));

  @Test
  void theCatalogStartsWithItsFivePacksOfMoreThan80Scales(CapturedOutput log) {
    assertThat(catalog.allPacks())
        .containsExactly(
            new WavelengthPack("essen", "Essen & Trinken", 82),
            new WavelengthPack("alltag", "Alltag & Zuhause", 83),
            new WavelengthPack("popkultur", "Popkultur & Freizeit", 82),
            new WavelengthPack("gefuehle", "Gefühle & Miteinander", 83),
            new WavelengthPack("quatsch", "Quatsch & Fantasie", 83));
    assertThat(log).doesNotContain("breaks the rules");
  }

  @Test
  void aScaleComesWithItsEndsAndItsExamplesFromLeftToRight() {
    jdbc.sql("UPDATE wavelength_scales SET enabled = false WHERE id <> 'wel-al-0001'").update();

    WavelengthScale scale = catalog.pick(Optional.empty(), 1).getFirst();

    assertThat(scale.pack()).isEqualTo("alltag");
    assertThat(scale.left()).isEqualTo("peinlich");
    assertThat(scale.right()).isEqualTo("cool");
    assertThat(scale.hints()).hasSize(5).contains("Socken in Sandalen");
  }

  @Test
  void aPackIsFilledUpFromTheOthersWhenItIsTooSmall() {
    jdbc.sql(
            "UPDATE wavelength_scales SET enabled = false WHERE pack = 'essen' AND id <> 'wel-es-0001'")
        .update();

    assertThat(catalog.pick(Optional.of("essen"), 3))
        .hasSize(3)
        .first()
        .extracting(WavelengthScale::id)
        .isEqualTo("wel-es-0001");
  }

  @Test
  void drawnScalesComeAgainOnlyAfterAllOthers() {
    Set<String> drawn = new HashSet<>();
    for (int evening = 0; evening < 42; evening++) {
      List<WavelengthScale> picked = catalog.pick(Optional.empty(), 10);
      picked.forEach(scale -> catalog.markDrawn(scale.id()));
      picked.forEach(scale -> drawn.add(scale.id()));
      time.advanceBy(Duration.ofMinutes(1));
    }

    assertThat(drawn).hasSize(413);
  }

  @Test
  void aBrokenScaleIsLeftOutAndWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE wavelength_scales SET content = jsonb_set(content, '{left}', '\"\"')"
                + " WHERE id = 'wel-es-0001'")
        .update();

    assertThat(catalog.allPacks()).contains(new WavelengthPack("essen", "Essen & Trinken", 81));
    assertThat(log).contains("wel-es-0001").contains("Ein Ende der Skala fehlt.");
  }

  @Test
  void markingAnUnknownScaleChangesNothing() {
    catalog.markDrawn("gibt-es-nicht");

    assertThat(jdbc.sql("SELECT count(*) FROM wavelength_usage").query(Integer.class).single())
        .isZero();
  }
}
