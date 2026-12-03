package de.friendsduel.round.surveyboard;

import de.friendsduel.catalog.CatalogCategory;
import de.friendsduel.catalog.QuestionCatalog;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.surveyboard.SurveyBoardChoices.SurveyBoardCategory;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

@Component
class SurveyBoardRoundType implements RoundType<SurveyBoardSettings, SurveyBoard> {

  private static final Duration CATEGORIES_STAY_FRESH = Duration.ofMinutes(1);

  private record ReadCategories(List<CatalogCategory> categories, Instant readAt) {}

  private final QuestionCatalog catalog;
  private final Clock clock;
  private volatile @Nullable ReadCategories lastRead;

  SurveyBoardRoundType(QuestionCatalog catalog, Clock clock) {
    this.catalog = catalog;
    this.clock = clock;
  }

  @Override
  public String id() {
    return "surveyBoard";
  }

  @Override
  public String name() {
    return "Umfragebrett";
  }

  @Override
  public SurveyBoardSettings defaultSettings() {
    return new SurveyBoardSettings(3, null, null, null, 15, 25, 40, 60, true);
  }

  @Override
  public Class<SurveyBoardSettings> settingsType() {
    return SurveyBoardSettings.class;
  }

  @Override
  public void checkSettings(SurveyBoardSettings settings) {
    if (settings.category() == null) {
      return;
    }
    CatalogCategory category =
        categories().stream()
            .filter(known -> known.id().equals(settings.category()))
            .findFirst()
            .orElseThrow(
                () -> new RejectionException("Diese Kategorie gibt es im Fragenkatalog nicht."));
    if (!category.name().equals(settings.categoryName())) {
      throw new RejectionException("Diese Kategorie gibt es nicht.");
    }
  }

  @Override
  public Optional<Record> settingsChoices() {
    return Optional.of(
        new SurveyBoardChoices(
            categories().stream()
                .map(category -> new SurveyBoardCategory(category.id(), category.name()))
                .toList()));
  }

  @Override
  public Class<SurveyBoard> stateType() {
    return SurveyBoard.class;
  }

  @Override
  public SurveyBoard start(SurveyBoardSettings settings, RoundStart start) {
    return new SurveyBoard(settings);
  }

  @Override
  public RoundStep<SurveyBoard> handle(SurveyBoard state, RoundEvent event) {
    return RoundStep.withoutEffects(state);
  }

  @Override
  public boolean allows(SurveyBoard state, Nickname player, RoundAction action) {
    return false;
  }

  @Override
  public Record viewFor(SurveyBoard state, Viewer viewer) {
    return state;
  }

  @Override
  public Optional<TimeLimit> timeLimit(SurveyBoard state) {
    return Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(SurveyBoard state) {
    return Optional.of(Map.of());
  }

  private List<CatalogCategory> categories() {
    Instant now = clock.instant();
    ReadCategories read = lastRead;
    if (read == null || !now.isBefore(read.readAt().plus(CATEGORIES_STAY_FRESH))) {
      read = new ReadCategories(catalog.categories(), now);
      lastRead = read;
    }
    return read.categories();
  }
}
