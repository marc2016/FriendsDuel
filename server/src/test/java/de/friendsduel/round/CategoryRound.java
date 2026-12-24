package de.friendsduel.round;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class CategoryRound implements RoundType<CategoryRound.Settings, CategoryRound.State> {

  public static final List<String> CATEGORIES = List.of("Film", "Sport");
  public static final String UNKNOWN_CATEGORY = "Diese Kategorie gibt es nicht.";

  public record Settings(String category) {}

  public record State(String category) {}

  public record Choices(List<String> categories) {}

  @Override
  public String id() {
    return "categoryRound";
  }

  @Override
  public String name() {
    return "Kategorierunde";
  }

  @Override
  public GameLevel level() {
    return GameLevel.BEGINNER;
  }

  @Override
  public RoundTypePresentation presentation() {
    return new RoundTypePresentation(
        "Eine Runde nur für Tests, in der die Plattform ihre Regeln zeigt.",
        List.of(
            "Eine Runde nur für Tests beginnt.",
            "Jeder spielt nach ihren Regeln.",
            "Am Ende gibt es Punkte."),
        Lineup.EVERYONE,
        1);
  }

  @Override
  public Settings defaultSettings() {
    return new Settings(CATEGORIES.getFirst());
  }

  @Override
  public Class<Settings> settingsType() {
    return Settings.class;
  }

  @Override
  public void checkSettings(Settings settings) {
    if (!CATEGORIES.contains(settings.category())) {
      throw new RejectionException(UNKNOWN_CATEGORY);
    }
  }

  @Override
  public Optional<Record> settingsChoices() {
    return Optional.of(new Choices(CATEGORIES));
  }

  @Override
  public Class<State> stateType() {
    return State.class;
  }

  @Override
  public State start(Settings settings, RoundStart start) {
    return new State(settings.category());
  }

  @Override
  public RoundStep<State> handle(State state, RoundEvent event) {
    return RoundStep.withoutEffects(state);
  }

  @Override
  public boolean allows(State state, Nickname player, RoundAction action) {
    return false;
  }

  @Override
  public Record viewFor(State state, Viewer viewer) {
    return state;
  }

  @Override
  public Optional<TimeLimit> timeLimit(State state) {
    return Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(State state) {
    return Optional.empty();
  }
}
