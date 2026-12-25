package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.places.MapPlace;
import de.friendsduel.places.MapPlacePack;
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
class PostgresMapPlaceCatalogTest {

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresMapPlaceCatalog catalog =
      new PostgresMapPlaceCatalog(jdbc, JsonMapper.builder().build(), time, new Random(1));

  @Test
  void theCatalogStartsWithItsSixPacks(CapturedOutput log) {
    assertThat(catalog.allPacks())
        .containsExactly(
            new MapPlacePack("grossstaedte", "Große Städte", 100),
            new MapPlacePack("staedte", "Kleine und mittlere Städte", 167),
            new MapPlacePack("wahrzeichen", "Sehenswürdigkeiten", 108),
            new MapPlacePack("natur", "Berge, Seen und Inseln", 115),
            new MapPlacePack("ortsnamen", "Kuriose Ortsnamen", 136),
            new MapPlacePack("woher", "Woher kommt das?", 117));
    assertThat(log).doesNotContain("breaks the rules");
  }

  @Test
  void aPlaceComesWithWhatIsAskedAndWhereItIs() {
    only("map-grossstaedte-0001");

    MapPlace place = catalog.pick(Optional.empty(), 1).getFirst();

    assertThat(place.question()).isEqualTo("Berlin");
    assertThat(place.region()).isEqualTo("Berlin");
    assertThat(place.point().latitude()).isBetween(52.4, 52.6);
    assertThat(place.point().longitude()).isBetween(13.3, 13.5);
  }

  @Test
  void placesThatWereAskedComeAgainOnlyAfterAllOthers() {
    Set<String> asked = new HashSet<>();
    for (int evening = 0; evening < 10; evening++) {
      List<MapPlace> picked = catalog.pick(Optional.of("grossstaedte"), 10);
      picked.forEach(place -> catalog.markAsked(place.id()));
      picked.forEach(place -> asked.add(place.id()));
      time.advanceBy(Duration.ofMinutes(1));
    }

    assertThat(asked).hasSize(100);
  }

  @Test
  void aPlaceBesideTheMapIsLeftOutAndWarnedAbout(CapturedOutput log) {
    jdbc.sql(
            "UPDATE map_places SET content = jsonb_set(content, '{latitude}', '60')"
                + " WHERE id = 'map-grossstaedte-0001'")
        .update();

    assertThat(catalog.allPacks().getFirst().selectablePlaces()).isEqualTo(99);
    assertThat(log)
        .contains("map-grossstaedte-0001")
        .contains("Der Ort liegt nicht auf der Karte.");
  }

  @Test
  void anUnreadablePlaceIsLeftOut(CapturedOutput log) {
    jdbc.sql("UPDATE map_places SET content = '{}' WHERE id = 'map-grossstaedte-0001'").update();

    assertThat(catalog.allPacks().getFirst().selectablePlaces()).isEqualTo(99);
    assertThat(log).contains("Place map-grossstaedte-0001 could not be read");
  }

  @Test
  void markingAnUnknownPlaceChangesNothing() {
    catalog.markAsked("gibt-es-nicht");

    assertThat(jdbc.sql("SELECT count(*) FROM map_place_usage").query(Integer.class).single())
        .isZero();
  }

  private void only(String id) {
    jdbc.sql("UPDATE map_places SET enabled = false WHERE id <> ?").param(id).update();
  }
}
