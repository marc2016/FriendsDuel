package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import de.friendsduel.TestDatabase;
import de.friendsduel.picture.PictureEntry;
import de.friendsduel.picture.PicturePack;
import java.time.Duration;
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
class PostgresPictureCatalogTest {

  private static final int START_PICTURES = 816;

  private final TestDatabase database = TestDatabase.createFresh();
  private final JdbcClient jdbc = JdbcClient.create(database.migratedDataSource());
  private final ArtificialTime time = new ArtificialTime();
  private final PostgresPictureCatalog catalog =
      new PostgresPictureCatalog(jdbc, JsonMapper.builder().build(), time, new Random(1));

  private int selectable() {
    return catalog.packs().stream().mapToInt(PicturePack::selectablePictures).sum();
  }

  @Test
  void onTheFirstStartAllStartPicturesAreThereValidAndEnabledInTheir6Packs(CapturedOutput log) {
    assertThat(catalog.packs())
        .extracting(PicturePack::name)
        .containsExactly(
            "Alltagsgegenstände",
            "Tiere",
            "Sehenswürdigkeiten",
            "Logos & Zeichen",
            "Berühmte Persönlichkeiten",
            "Essen & Trinken");
    assertThat(selectable()).isEqualTo(START_PICTURES);
    assertThat(log).doesNotContain("breaks the rules");
    assertThat(catalog.pick(Optional.empty(), START_PICTURES, Set.of()))
        .allSatisfy(picture -> {
          assertThat(picture.file()).isNotBlank();
          assertThat(picture.licence()).isNotBlank();
        });
  }

  @Test
  void aSwitchedOffPictureIsNeverPickedAndStaysSwitchedOffAfterARestart() {
    jdbc.sql("UPDATE pictures SET enabled = false WHERE id = 'pic-ti-0001'").update();

    assertThat(catalog.pick(Optional.of("tiere"), 1000, Set.of()))
        .extracting(PictureEntry::id)
        .doesNotContain("pic-ti-0001");
    var restarted = JdbcClient.create(database.migratedDataSource());
    assertThat(
            restarted
                .sql("SELECT enabled FROM pictures WHERE id = 'pic-ti-0001'")
                .query(Boolean.class)
                .single())
        .isFalse();
  }

  @Test
  void aPictureUnderANonCommercialLicenceStaysInTheCatalogButIsNeverPicked() {
    jdbc.sql(
            "UPDATE pictures SET content = jsonb_set(content, '{licence}', '\"CC BY-NC 4.0\"')"
                + " WHERE id = 'pic-ti-0001'")
        .update();

    assertThat(catalog.pick(Optional.empty(), 1000, Set.of()))
        .extracting(PictureEntry::id)
        .doesNotContain("pic-ti-0001");
    assertThat(jdbc.sql("SELECT count(*) FROM pictures").query(Integer.class).single())
        .isEqualTo(START_PICTURES);
  }

  @Test
  void aPackWithoutEnoughPicturesIsFilledUpFromTheOthers() {
    jdbc.sql("UPDATE pictures SET enabled = false WHERE pack = 'logos'").update();
    jdbc.sql("UPDATE pictures SET enabled = true WHERE id IN ('pic-lo-0002', 'pic-lo-0004')")
        .update();

    List<PictureEntry> picked = catalog.pick(Optional.of("logos"), 5, Set.of());

    assertThat(picked).hasSize(5);
    assertThat(picked.subList(0, 2)).extracting(PictureEntry::pack).containsOnly("logos");
    assertThat(picked.subList(2, 5)).extracting(PictureEntry::pack).doesNotContain("logos");
    assertThat(catalog.packs()).extracting(PicturePack::id).contains("logos");
  }

  @Test
  void neverShownPicturesComeFirstAndShownOnesAreMarkedAcrossARestart() {
    List<PictureEntry> animals = catalog.pick(Optional.of("tiere"), 1000, Set.of());
    animals.forEach(picture -> catalog.markShown(picture.id()));
    time.advanceBy(Duration.ofDays(1));
    catalog.markShown(animals.getFirst().id());
    catalog.markShown(animals.getFirst().id());

    var restarted =
        new PostgresPictureCatalog(
            JdbcClient.create(database.migratedDataSource()),
            JsonMapper.builder().build(),
            time,
            new Random(2));
    assertThat(restarted.pick(Optional.of("tiere"), 1, Set.of()))
        .extracting(PictureEntry::id)
        .doesNotContain(animals.getFirst().id());
    assertThat(
            jdbc.sql("SELECT times_shown FROM picture_usage WHERE picture_id = ?")
                .param(animals.getFirst().id())
                .query(Integer.class)
                .single())
        .isEqualTo(3);
  }
}
