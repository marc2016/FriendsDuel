package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.entry;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.drawing.DrawingPack;
import de.friendsduel.drawing.DrawingTerm;
import de.friendsduel.drawing.DrawingTermRules;
import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;

class PostgresDrawingCatalogTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresDrawingCatalog catalog =
      new PostgresDrawingCatalog(jdbc, JSON, time, new Random(1));

  @Test
  void onTheFirstStartTheCatalogHoldsTheReviewedTermsOfThe7PacksInTheirOrder() {
    assertThat(catalog.packs())
        .containsExactly(
            new DrawingPack("tiere", "Tiere", 154),
            new DrawingPack("gegenstaende", "Gegenstände & Alltag", 182),
            new DrawingPack("essen", "Essen & Trinken", 128),
            new DrawingPack("berufe", "Berufe & Figuren", 110),
            new DrawingPack("freizeit", "Freizeit, Orte & Fahrzeuge", 149),
            new DrawingPack("redewendungen", "Redewendungen & Wortbilder", 122),
            new DrawingPack("film-fantasie", "Film, Märchen & Fantasie", 78));
    DrawingTerm hund =
        catalog.pick(Optional.empty(), Optional.empty(), 923, Set.of()).stream()
            .filter(term -> term.id().equals("draw-ti-0001"))
            .findFirst()
            .orElseThrow();
    assertThat(hund.term()).isEqualTo("Hund");
    assertThat(hund.pack()).isEqualTo("tiere");
    assertThat(hund.difficulty()).isEqualTo("leicht");
    assertThat(hund.accepted()).contains("Hunde");
  }

  @Test
  void everyTermOfTheStartIsValid() {
    List<DrawingTerm> all = catalog.pick(Optional.empty(), Optional.empty(), 1000, Set.of());

    assertThat(all).hasSize(923);
    assertThat(all).allSatisfy(term -> assertThat(DrawingTermRules.violationsOf(term)).isEmpty());
  }

  @Test
  void picksThePackAndDifficultyFirstThenTheRestOfThePackThenTheDifficultyElsewhere() {
    List<DrawingTerm> picked =
        catalog.pick(Optional.of("tiere"), Optional.of("schwer"), 159, Set.of());

    long hardAnimals =
        picked.stream()
            .filter(term -> term.pack().equals("tiere") && term.difficulty().equals("schwer"))
            .count();
    assertThat(picked.subList(0, (int) hardAnimals))
        .allMatch(term -> term.pack().equals("tiere") && term.difficulty().equals("schwer"));
    assertThat(picked.subList((int) hardAnimals, 154))
        .allMatch(term -> term.pack().equals("tiere"));
    assertThat(picked.subList(154, 159))
        .allMatch(term -> !term.pack().equals("tiere") && term.difficulty().equals("schwer"));
    assertThat(picked).extracting(DrawingTerm::id).doesNotHaveDuplicates();
  }

  @Test
  void excludedAndSwitchedOffTermsAreNeverPicked() {
    jdbc.sql("UPDATE drawing_terms SET enabled = FALSE WHERE id = 'draw-ti-0002'").update();

    List<DrawingTerm> picked =
        catalog.pick(Optional.of("tiere"), Optional.empty(), 154, Set.of("draw-ti-0001"));

    assertThat(picked).extracting(DrawingTerm::id).doesNotContain("draw-ti-0001", "draw-ti-0002");
    assertThat(catalog.packs().getFirst().selectableTerms()).isEqualTo(153);
  }

  @Test
  void aDrawnTermComesLastAndUnknownTermsChangeNothing() {
    catalog.markDrawn("draw-ti-0001");
    time.advanceBy(Duration.ofMinutes(1));
    catalog.markDrawn("draw-ti-0001");
    catalog.markDrawn("draw-xx-9999");

    List<DrawingTerm> animals = catalog.pick(Optional.of("tiere"), Optional.empty(), 154, Set.of());

    assertThat(animals.getLast().id()).isEqualTo("draw-ti-0001");
    assertThat(
            jdbc.sql("SELECT term_id, times_drawn FROM drawing_usage")
                .query((row, number) -> entry(row.getString(1), row.getInt(2)))
                .list())
        .containsExactly(entry("draw-ti-0001", 2));
  }
}
