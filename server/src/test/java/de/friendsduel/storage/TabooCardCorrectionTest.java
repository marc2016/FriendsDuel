package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.TestDatabase;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.DriverManagerDataSource;

class TabooCardCorrectionTest {

  private static final int CORRECTED_CARDS = 542;
  private static final int CARDS_WITH_ONE_PART = 316;

  private final TestDatabase database = TestDatabase.createFresh();
  private final DriverManagerDataSource dataSource =
      new DriverManagerDataSource(database.url(), database.username(), database.password());
  private final JdbcClient jdbc = JdbcClient.create(dataSource);

  @Test
  void everyDeliveredCardIsCorrectedAndACardTheSuperAdminEditedKeepsTheEditedText() {
    Flyway.configure().dataSource(dataSource).target("80").load().migrate();
    jdbc.sql("CREATE TABLE cards_before AS SELECT id, content FROM taboo_cards").update();
    jdbc.sql(
            "UPDATE taboo_cards SET content = jsonb_set(content, '{difficulty}', '\"mittel\"')"
                + " WHERE id = 'tab-al-0083'")
        .update();

    Flyway.configure().dataSource(dataSource).target("81").load().migrate();

    assertThat(contentOf("tab-al-0083")).contains("Flaschenöffner").contains("mittel");
    assertThat(contentOf("tab-al-0202")).contains("einschalten").doesNotContain("\"an\"");
    assertThat(contentOf("tab-al-0004"))
        .contains("\"term\": \"Staubsauger\"")
        .contains("{\"word\": \"putzen\"")
        .doesNotContain("{\"word\": \"Staub\"")
        .contains("\"termParts\": [\"Staub\", \"saugen\"");
    assertThat(contentOf("tab-fr-0185")).contains("\"term\": \"Berghütte\"");
    assertThat(
            jdbc.sql(
                    "SELECT count(*) FROM taboo_cards JOIN cards_before USING (id)"
                        + " WHERE taboo_cards.content <> cards_before.content")
                .query(Integer.class)
                .single())
        .isEqualTo(CORRECTED_CARDS + 1);
  }

  @Test
  void theLastPartsOfTheTermAreReplacedExceptOnACardTheSuperAdminEdited() {
    Flyway.configure().dataSource(dataSource).target("81").load().migrate();
    jdbc.sql("CREATE TABLE cards_before AS SELECT id, content FROM taboo_cards").update();
    jdbc.sql(
            "UPDATE taboo_cards SET content = jsonb_set(content, '{difficulty}', '\"schwer\"')"
                + " WHERE id = 'tab-al-0002'")
        .update();

    Flyway.configure().dataSource(dataSource).target("82").load().migrate();

    assertThat(contentOf("tab-al-0002")).contains("schwer").doesNotContain("termParts");
    assertThat(contentOf("tab-al-0001"))
        .contains("{\"word\": \"Bad\"")
        .doesNotContain("{\"word\": \"Zahn\"")
        .contains("\"termParts\": [\"Zahn\"");
    assertThat(
            jdbc.sql(
                    "SELECT count(*) FROM taboo_cards JOIN cards_before USING (id)"
                        + " WHERE taboo_cards.content <> cards_before.content")
                .query(Integer.class)
                .single())
        .isEqualTo(CARDS_WITH_ONE_PART);
  }

  private String contentOf(String id) {
    return jdbc.sql("SELECT content::text FROM taboo_cards WHERE id = :id")
        .param("id", id)
        .query(String.class)
        .single();
  }
}
