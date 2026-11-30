package de.friendsduel.storage;

import de.friendsduel.catalog.CatalogAnswer;
import de.friendsduel.catalog.CatalogCategory;
import de.friendsduel.catalog.CatalogQuestion;
import de.friendsduel.catalog.QuestionCatalog;
import de.friendsduel.catalog.QuestionRules;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import tools.jackson.databind.DatabindException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

@Component
class PostgresQuestionCatalog implements QuestionCatalog {

  private static final Logger LOG = LoggerFactory.getLogger(PostgresQuestionCatalog.class);

  private final JdbcClient jdbc;
  private final JsonMapper json;

  PostgresQuestionCatalog(JdbcClient jdbc, JsonMapper json) {
    this.jdbc = jdbc;
    this.json =
        json.rebuild().enable(DeserializationFeature.FAIL_ON_NULL_CREATOR_PROPERTIES).build();
  }

  @Override
  public List<CatalogCategory> categories() {
    Map<String, Long> selectableByCategory =
        selectableQuestions().stream()
            .collect(Collectors.groupingBy(CatalogQuestion::category, Collectors.counting()));
    return jdbc
        .sql("SELECT id, name FROM categories ORDER BY position")
        .query((row, number) ->
            new CatalogCategory(
                row.getString("id"),
                row.getString("name"),
                selectableByCategory.getOrDefault(row.getString("id"), 0L).intValue()))
        .list()
        .stream()
        .filter(category -> category.selectableQuestions() > 0)
        .toList();
  }

  private List<CatalogQuestion> selectableQuestions() {
    return jdbc
        .sql("SELECT id, category, content::text AS content FROM questions WHERE enabled")
        .query((row, number) ->
            readable(row.getString("id"), row.getString("category"), row.getString("content")))
        .list()
        .stream()
        .flatMap(Optional::stream)
        .filter(PostgresQuestionCatalog::isValid)
        .toList();
  }

  private Optional<CatalogQuestion> readable(String id, String category, String content) {
    try {
      Content read = json.readValue(content, Content.class);
      return Optional.of(new CatalogQuestion(id, category, read.question(), read.answers()));
    } catch (DatabindException unreadable) {
      LOG.warn("Question {} could not be read", id, unreadable);
      return Optional.empty();
    }
  }

  private static boolean isValid(CatalogQuestion question) {
    List<String> violations = QuestionRules.violationsOf(question);
    if (!violations.isEmpty()) {
      LOG.warn(
          "Question {} is left out because it breaks the rules: {}", question.id(), violations);
    }
    return violations.isEmpty();
  }

  private record Content(String question, List<CatalogAnswer> answers) {}
}
