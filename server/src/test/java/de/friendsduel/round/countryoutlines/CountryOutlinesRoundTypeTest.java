package de.friendsduel.round.countryoutlines;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.geography.OutlineMaps;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.FakeBotMind;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.countryoutlines.CountryOutlinesEffect.OutlineHintShown;
import de.friendsduel.round.countryoutlines.CountryOutlinesEffect.OutlineMissed;
import de.friendsduel.round.countryoutlines.CountryOutlinesEffect.OutlineRevealed;
import de.friendsduel.round.countryoutlines.CountryOutlinesEffect.OutlineSolved;
import de.friendsduel.round.countryoutlines.CountryOutlinesView.OutlineSolver;
import de.friendsduel.round.countryoutlines.CountryOutlinesView.OutlineWrongGuess;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.json.JsonMapper;

class CountryOutlinesRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START_AT = Instant.parse("2026-12-24T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA));
  private static final Viewer SCREEN = new Viewer.Spectator();

  private final PlannedOutlineCatalog catalog = new PlannedOutlineCatalog();
  private final CountryOutlinesRoundType type =
      new CountryOutlinesRoundType(catalog, new OutlineMaps());

  @Test
  void theHintsComeOneByOneAndEachCostsAPoint() {
    CountryOutlines state = started();
    CountryOutlinesView outlineOnly = type.viewFor(state, SCREEN);
    assertThat(outlineOnly.worth()).isEqualTo(4);
    assertThat(outlineOnly.outline()).isNotBlank();
    assertThat(outlineOnly.land()).isNull();
    assertThat(outlineOnly.borders()).isNull();
    assertThat(outlineOnly.place()).isNull();
    assertThat(outlineOnly.firstLetter()).isNull();
    assertThat(type.wakeUpAt(state)).contains(START_AT.plusSeconds(10));

    state = wakeUp(state).state();
    CountryOutlinesView neighbours = type.viewFor(state, SCREEN);
    assertThat(neighbours.worth()).isEqualTo(3);
    assertThat(neighbours.land()).isNotBlank();
    assertThat(neighbours.borders()).isNotBlank();
    assertThat(neighbours.place()).isNull();

    state = wakeUp(state).state();
    CountryOutlinesView capital = type.viewFor(state, SCREEN);
    assertThat(capital.worth()).isEqualTo(2);
    assertThat(capital.place().name()).isEqualTo("Zagreb");
    assertThat(capital.firstLetter()).isNull();

    state = wakeUp(state).state();
    CountryOutlinesView letter = type.viewFor(state, SCREEN);
    assertThat(letter.worth()).isEqualTo(1);
    assertThat(letter.firstLetter()).isEqualTo("K");
    assertThat(letter.solution()).isNull();
    assertThat(type.wakeUpAt(state)).isEmpty();
    assertThat(type.timeLimit(state).orElseThrow().end()).isEqualTo(START_AT.plusSeconds(40));
  }

  @Test
  void noViewNamesTheAnswerBeforeItIsRevealed() {
    CountryOutlines state = started();
    for (int hints = 0; hints <= 3; hints++) {
      for (Viewer viewer : List.of(SCREEN, viewer(ANNA), viewer(CARLA))) {
        assertThat(JSON.writeValueAsString(type.viewFor(state, viewer)))
            .doesNotContain("Kroatien")
            .doesNotContain("\"HR\"");
      }
      state = hints < 3 ? wakeUp(state).state() : state;
    }
  }

  @Test
  void theFirstRightAnswerCountsForTheTeamAndTheOtherTeamGoesOnGuessing() {
    CountryOutlines state = started();

    RoundStep<CountryOutlines> solved = answer(state, BEN, "kroatien");
    state = solved.state();

    assertThat(solved.effects())
        .containsExactly(new ForEveryone(new OutlineSolved("Ben", Team.RED, 4)));
    assertThat(type.allows(state, ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(type.allows(state, CARLA, RoundAction.ANSWER)).isTrue();
    assertThat(viewOf(state, ANNA).solution().name()).isEqualTo("Kroatien");
    assertThat(viewOf(state, ANNA).solution().flag()).isNotNull();
    assertThat(viewOf(state, CARLA).solution()).isNull();
    assertThat(viewOf(state, CARLA).land()).isNull();
    assertThat(viewOf(state, CARLA).solvers())
        .containsExactly(new OutlineSolver("Ben", Team.RED, 4));
    assertThat(type.viewFor(state, SCREEN).solution()).isNull();

    state = wakeUp(state).state();
    RoundStep<CountryOutlines> both = answer(state, CARLA, "Kroatien");

    assertThat(both.effects())
        .containsExactly(
            new ForEveryone(new OutlineSolved("Carla", Team.BLUE, 3)),
            new ForEveryone(new OutlineRevealed(true)));
    CountryOutlinesView revealed = type.viewFor(both.state(), SCREEN);
    assertThat(revealed.phase()).isEqualTo(OutlineStage.REVEALED);
    assertThat(revealed.solution().name()).isEqualTo("Kroatien");
    assertThat(revealed.roundPoints()).containsEntry(Team.RED, 4).containsEntry(Team.BLUE, 3);
  }

  @Test
  void everybodyHasOneGuessForEachHint() {
    CountryOutlines state = started();

    RoundStep<CountryOutlines> missed = answer(state, ANNA, "Slowenien");
    state = missed.state();

    assertThat(missed.effects()).containsExactly(new ForEveryone(new OutlineMissed("Anna")));
    assertThat(type.allows(state, ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(type.allows(state, BEN, RoundAction.ANSWER)).isTrue();
    assertThat(viewOf(state, ANNA).ownWrong()).containsExactly("Slowenien");
    assertThat(viewOf(state, BEN).ownWrong()).isEmpty();
    assertThat(viewOf(state, BEN).tried()).containsExactly("Anna");
    assertThat(JSON.writeValueAsString(viewOf(state, CARLA))).doesNotContain("Slowenien");

    state = wakeUp(state).state();
    assertThat(type.allows(state, ANNA, RoundAction.ANSWER)).isTrue();
    assertThat(viewOf(state, BEN).tried()).isEmpty();
  }

  @Test
  void theNextHintComesAtOnceWhenEverybodyHasGuessed() {
    CountryOutlines state = started();
    state = answer(state, ANNA, "Slowenien").state();
    state = answer(state, BEN, "Serbien").state();

    RoundStep<CountryOutlines> last = answer(state, CARLA, "Bosnien");

    assertThat(last.effects())
        .containsExactly(
            new ForEveryone(new OutlineMissed("Carla")), new ForEveryone(new OutlineHintShown(1)));
    Instant now = START_AT.plusSeconds(4);
    assertThat(type.wakeUpAt(last.state())).contains(now.plusSeconds(10));
    assertThat(type.timeLimit(last.state()).orElseThrow().end()).isEqualTo(now.plusSeconds(30));
  }

  @Test
  void withoutARightAnswerTheOutlineIsRevealedWhenTheTimeIsUp() {
    CountryOutlines state = answer(started(), ANNA, "Slowenien").state();
    for (int hint = 0; hint < 3; hint++) {
      state = wakeUp(state).state();
    }

    RoundStep<CountryOutlines> over = timeUp(state);

    assertThat(over.effects()).containsExactly(new ForEveryone(new OutlineRevealed(false)));
    assertThat(type.viewFor(over.state(), SCREEN).solution().wrong())
        .containsExactly(new OutlineWrongGuess("Anna", "Slowenien"));
    assertThat(type.resultEndsAt(over.state())).contains(START_AT.plusSeconds(49));
    CountryOutlinesView next = type.viewFor(timeUp(over.state()).state(), SCREEN);
    assertThat(next.number()).isEqualTo(2);
    assertThat(next.hints()).isZero();
    assertThat(next.solution()).isNull();
    assertThat(next.land()).isNull();
  }

  @Test
  void afterTheLastOutlineTheRoundIsOverWithTheSumOfBothTeams() {
    CountryOutlines state = started();
    for (String name : List.of("Kroatien", "Irland", "Algerien")) {
      assertThat(type.pointsOnceOver(state)).isEmpty();
      state = answer(state, CARLA, name).state();
      state = timeUp(state).state();
      state = timeUp(state).state();
    }

    assertThat(type.pointsOnceOver(state)).contains(Map.of(Team.RED, 0, Team.BLUE, 12));
    assertThat(type.viewFor(state, SCREEN).phase()).isEqualTo(OutlineStage.OVER);
  }

  @Test
  void aCapitalThatGivesTheAnswerAwayStaysWithoutItsName() {
    catalog.entries = List.of(PlannedOutlineCatalog.ALGERIA);
    CountryOutlines state = wakeUp(wakeUp(started()).state()).state();

    assertThat(type.viewFor(state, SCREEN).place().name()).isNull();
    assertThat(type.viewFor(timeUp(state).state(), SCREEN).place().name()).isEqualTo("Algier");
  }

  @Test
  void theRoundGoesOnWithoutAPlayerWhoWasRemoved() {
    CountryOutlines state = answer(started(), BEN, "Kroatien").state();

    RoundStep<CountryOutlines> left =
        type.handle(state, new PlayerLeft(CARLA, START_AT.plusSeconds(5)));

    assertThat(left.effects()).containsExactly(new ForEveryone(new OutlineRevealed(true)));
    assertThat(viewOf(left.state(), ANNA).roundPoints()).containsEntry(Team.RED, 4);
  }

  @Test
  void theDrawnOutlinesAreMarkedAndComeFromTheChosenPack() {
    started();

    assertThat(catalog.pickedPack).contains("laender-leicht");
    assertThat(catalog.drawn).containsExactly("HR", "IE", "DZ");
  }

  @Test
  void withoutAnOutlineTheRoundIsOverAtOnce() {
    catalog.entries = List.of();

    assertThat(type.pointsOnceOver(started())).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void theStateSurvivesARestart() {
    CountryOutlines state = wakeUp(answer(started(), ANNA, "Slowenien").state()).state();

    assertThat(JSON.readValue(JSON.writeValueAsString(state), CountryOutlines.class))
        .isEqualTo(state);
  }

  @ParameterizedTest
  @ValueSource(
      strings = {"", "   ", "Kroatien Kroatien Kroatien Kroatien Kroatien Kroatien Kroatien"})
  void emptyAndEndlessAnswersAreRejected(String text) {
    CountryOutlines state = started();

    assertThatThrownBy(
            () -> type.checkInput(state, ANNA, RoundAction.ANSWER, new RoundInput(text, null)))
        .isInstanceOf(RejectionException.class);
  }

  @ParameterizedTest
  @CsvSource({"0,10", "16,10", "8,4", "8,31"})
  void settingsOutsideTheirLimitsAreRejected(int outlines, int seconds) {
    assertThatThrownBy(() -> new CountryOutlinesSettings(outlines, seconds, null, null))
        .isInstanceOf(RejectionException.class);
  }

  @Test
  void onlyAPackOfTheCatalogIsAccepted() {
    type.checkSettings(type.defaultSettings());
    type.checkSettings(new CountryOutlinesSettings(8, 10, null, null));

    assertThatThrownBy(() -> type.checkSettings(new CountryOutlinesSettings(8, 10, "mond", "Mond")))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(
            () -> type.checkSettings(new CountryOutlinesSettings(8, 10, "laender-leicht", "Mond")))
        .isInstanceOf(RejectionException.class);
  }

  @Test
  void aBotRecognisesMoreOutlinesWithEveryHintAndTheMoreTheStrongerItIs() {
    int[] easy = solvedByHints(BotLevel.EASY);
    int[] hard = solvedByHints(BotLevel.HARD);

    assertThat(easy[3]).isGreaterThan(easy[0]);
    assertThat(hard[3]).isGreaterThan(hard[0]).isGreaterThan(easy[3]);
    assertThat(hard[3]).isLessThan(200);
  }

  private int[] solvedByHints(BotLevel level) {
    int[] solved = new int[4];
    CountryOutlines state = started();
    for (int hints = 0; hints < 4; hints++) {
      for (int number = 0; number < 200; number++) {
        var bot = new Nickname("Bot " + number);
        var alone =
            new CountryOutlines(
                state.settings(),
                Map.of(Team.RED, List.of(bot)),
                state.entries(),
                0,
                state.phase(),
                List.of(),
                java.util.Set.of(),
                state.points());
        Optional<BotMove> move = type.botMove(alone, bot, level);
        if (move.isPresent()) {
          solved[hints]++;
          assertThat(move.get().input().text()).isEqualTo("Kroatien");
        }
      }
      state = hints < 3 ? wakeUp(state).state() : state;
    }
    return solved;
  }

  @Test
  void aThinkingBotTypesWhatTheModelSeesAndNeverTheSameWrongNameTwice() {
    CountryOutlines state = started();
    FakeBotMind silent = FakeBotMind.silent();
    type.thinkingBotMove(state, ANNA, BotLevel.QUIZ_ACE, silent);
    assertThat(silent.asked()).hasSize(1);
    var question = silent.asked().getFirst();
    assertThat(question.toString()).doesNotContain("Kroatien");
    assertThat(question.picture()).isNotNull();

    FakeBotMind wrong = FakeBotMind.answering(asked -> "Slowenien.");
    BotMove move = type.thinkingBotMove(state, ANNA, BotLevel.QUIZ_ACE, wrong).orElseThrow();
    assertThat(move.input().text()).isEqualTo("Slowenien");
    state = wakeUp(answer(state, ANNA, "Slowenien").state()).state();
    assertThat(type.thinkingBotMove(state, ANNA, BotLevel.QUIZ_ACE, wrong)).isEmpty();

    FakeBotMind unsure = FakeBotMind.answering(asked -> "UNKLAR");
    assertThat(type.thinkingBotMove(state, ANNA, BotLevel.QUIZ_ACE, unsure)).isEmpty();
  }

  private CountryOutlines started() {
    return type.start(
        new CountryOutlinesSettings(3, 10, "laender-leicht", "Länder: leicht"),
        new RoundStart(TEAMS, START_AT, 7));
  }

  private RoundStep<CountryOutlines> answer(CountryOutlines state, Nickname player, String text) {
    assertThat(type.allows(state, player, RoundAction.ANSWER)).isTrue();
    return type.handle(
        state,
        new PlayerActed(
            player, RoundAction.ANSWER, new RoundInput(text, null), START_AT.plusSeconds(4)));
  }

  private RoundStep<CountryOutlines> wakeUp(CountryOutlines state) {
    return type.handle(state, new WakeUp(type.wakeUpAt(state).orElseThrow()));
  }

  private RoundStep<CountryOutlines> timeUp(CountryOutlines state) {
    return type.handle(state, new TimeUp(type.timeLimit(state).orElseThrow().end()));
  }

  private CountryOutlinesView viewOf(CountryOutlines state, Nickname player) {
    return type.viewFor(state, viewer(player));
  }

  private static Viewer viewer(Nickname player) {
    return new Viewer.Player(player, player.equals(CARLA) ? Team.BLUE : Team.RED);
  }
}
