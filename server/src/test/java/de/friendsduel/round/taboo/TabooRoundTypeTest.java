package de.friendsduel.round.taboo;

import static de.friendsduel.round.taboo.Cards.STRAND;
import static de.friendsduel.round.taboo.Cards.ZAHNBUERSTE;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.taboo.TabooChoices.TabooChoicePack;
import de.friendsduel.round.taboo.TabooEffect.TabooCardDone;
import de.friendsduel.round.taboo.TabooEffect.TabooHinted;
import de.friendsduel.round.taboo.TabooEffect.TabooMissed;
import de.friendsduel.round.taboo.TabooEffect.TabooTurnOver;
import de.friendsduel.round.taboo.TabooEffect.TabooTurnStarted;
import de.friendsduel.round.taboo.TabooView.TabooCardView;
import de.friendsduel.taboo.TabooCard;
import de.friendsduel.taboo.TabooPack;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class TabooRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START_AT = Instant.parse("2026-12-18T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Map<Team, List<Nickname>> FOUR_PLAYERS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final long RED_STARTS =
      LongStream.range(0, 100)
          .filter(seed -> TurnPlan.startingTeam(FOUR_PLAYERS, seed) == Team.RED)
          .findFirst()
          .orElseThrow();
  private static final Viewer ANNA_VIEWING = new Viewer.Player(ANNA, Team.RED);
  private static final Viewer BEN_VIEWING = new Viewer.Player(BEN, Team.RED);
  private static final Viewer CARLA_VIEWING = new Viewer.Player(CARLA, Team.BLUE);
  private static final Viewer SPECTATOR = new Viewer.Spectator();
  private static final TabooSettings SPOKEN =
      new TabooSettings(2, 60, 5, TabooExplaining.SPOKEN, null, null);
  private static final TabooSettings TYPED =
      new TabooSettings(2, 60, 5, TabooExplaining.TYPED, null, null);

  private final PlannedTabooCatalog catalog = new PlannedTabooCatalog();
  private final TabooRoundType taboo = new TabooRoundType(catalog);

  @Test
  void tabooIsOfferedOnlyWhileTheCatalogHasASelectableCard() {
    catalog.names(new TabooPack("alltag", "Alltag & Zuhause", 340));
    assertThat(taboo.offered()).isTrue();

    catalog.names(new TabooPack("alltag", "Alltag & Zuhause", 0));
    assertThat(taboo.offered()).isFalse();
  }

  @Test
  void aNewEntryHas2TurnsPerTeam60Seconds5PointsSpokenAndAllPacks() {
    assertThat(taboo.defaultSettings()).isEqualTo(SPOKEN);
  }

  @Test
  void settingsOutsideTheirLimitsAreRejectedWithTheReason() {
    assertThatThrownBy(() -> new TabooSettings(0, 60, 5, TabooExplaining.SPOKEN, null, null))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Zahl der Züge je Team muss zwischen 1 und 5 liegen.");
    assertThatThrownBy(() -> new TabooSettings(2, 20, 5, TabooExplaining.SPOKEN, null, null))
        .hasMessage("Die Zeit je Zug muss zwischen 30 und 180 Sekunden liegen.");
    assertThatThrownBy(() -> new TabooSettings(2, 60, 51, TabooExplaining.SPOKEN, null, null))
        .hasMessage("Die Punkte je Begriff müssen zwischen 1 und 50 liegen.");
  }

  @Test
  void anUnknownPackIsRejectedAndAPackWithoutSelectableCardsStaysValid() {
    catalog.names(new TabooPack("profis", "Für Profis: Abstraktes & Redewendungen", 0));

    assertThatThrownBy(() ->
            taboo.checkSettings(
                new TabooSettings(2, 60, 5, TabooExplaining.SPOKEN, "kochen", "Kochen")))
        .hasMessage("Dieses Paket gibt es im Katalog nicht.");
    taboo.checkSettings(
        new TabooSettings(
            2, 60, 5, TabooExplaining.SPOKEN, "profis", "Für Profis: Abstraktes & Redewendungen"));
  }

  @Test
  void theChoicesNameEveryPackAndMarkThoseWithoutCards() {
    catalog.names(
        new TabooPack("alltag", "Alltag & Zuhause", 340),
        new TabooPack("profis", "Für Profis: Abstraktes & Redewendungen", 0));

    assertThat(taboo.settingsChoices())
        .contains(
            new TabooChoices(
                List.of(
                    new TabooChoicePack("alltag", "Alltag & Zuhause", true),
                    new TabooChoicePack(
                        "profis", "Für Profis: Abstraktes & Redewendungen", false))));
  }

  @Test
  void oneTurnPerTeamOf60SecondsDraws24CardsAndMarksNoneBeforeItIsShown() {
    catalog.offers(deck(30));

    Taboo round =
        taboo.start(
            new TabooSettings(1, 60, 5, TabooExplaining.SPOKEN, "alltag", "Alltag & Zuhause"),
            start());

    assertThat(catalog.pickedCount).isEqualTo(24);
    assertThat(catalog.pickedPack).contains("alltag");
    assertThat(round.deck()).hasSize(24);
    assertThat(catalog.markedAsDrawn).isEmpty();
  }

  @Test
  void onlyTheCardsShownAreMarkedAsDrawnEachOnce() {
    Taboo running = go(started(SPOKEN), START_AT).state();
    assertThat(catalog.markedAsDrawn).containsExactly(running.deck().get(0).id());

    running = suggest(running, ANNA, TabooRoundType.RIGHT, START_AT.plusSeconds(5)).state();
    running = suggest(running, ANNA, TabooRoundType.SKIP, START_AT.plusSeconds(9)).state();
    taboo.handle(running, new TimeUp(START_AT.plusSeconds(60)));

    assertThat(catalog.markedAsDrawn)
        .containsExactlyElementsOf(
            running.deck().subList(0, 3).stream().map(TabooCard::id).toList());
  }

  @Test
  void withoutCardsTheRoundIsOverAtOnceWithoutPoints() {
    Taboo round = taboo.start(SPOKEN, start());

    assertThat(taboo.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void beforeTheFirstTurnAllSeeWhoExplainsForWhichTeamAndOnlyTheExplainerMayStart() {
    Taboo round = started(SPOKEN);

    TabooView view = taboo.viewFor(round, SPECTATOR);
    assertThat(view.phase()).isEqualTo(TabooStage.READY);
    assertThat(view.team()).isEqualTo(Team.RED);
    assertThat(view.explainer()).isEqualTo("Anna");
    assertThat(view.turnCount()).isEqualTo(4);
    assertThat(taboo.timeLimit(round)).contains(new TimeLimit(START_AT, START_AT.plusSeconds(20)));
    assertThat(taboo.allows(round, ANNA, RoundAction.SUGGEST)).isTrue();
    assertThat(taboo.allows(round, BEN, RoundAction.SUGGEST)).isFalse();
    assertThat(taboo.allows(round, CARLA, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void losStartsTheTurnWithTheFirstCardForTheExplainerAndTheGuardiansOnly() {
    RoundStep<Taboo> step = go(started(SPOKEN), START_AT.plusSeconds(3));
    Taboo round = step.state();

    assertThat(step.effects())
        .containsExactly(new ForEveryone(new TabooTurnStarted(Team.RED, "Anna")));
    assertThat(taboo.timeLimit(round))
        .contains(new TimeLimit(START_AT.plusSeconds(3), START_AT.plusSeconds(63)));
    var card = new TabooCardView("Strand", List.of("Sand", "Meer", "Sonne", "Urlaub", "baden"));
    assertThat(taboo.viewFor(round, ANNA_VIEWING).card()).isEqualTo(card);
    assertThat(taboo.viewFor(round, CARLA_VIEWING).card()).isEqualTo(card);
    assertThat(taboo.viewFor(round, BEN_VIEWING).card()).isNull();
    assertThat(taboo.viewFor(round, SPECTATOR).card()).isNull();
    assertThat(taboo.viewFor(round, ANNA_VIEWING).role()).isEqualTo(TabooRole.EXPLAINER);
    assertThat(taboo.viewFor(round, CARLA_VIEWING).role()).isEqualTo(TabooRole.GUARDIAN);
    assertThat(taboo.viewFor(round, BEN_VIEWING).role()).isEqualTo(TabooRole.GUESSER);
  }

  @Test
  void theGuessersAndTheSpectatorFindNeitherTheRunningCardNorVariantsNorLaterCards() {
    Taboo round = go(started(SPOKEN), START_AT).state();

    for (Viewer viewer : List.of(BEN_VIEWING, SPECTATOR)) {
      String json = JSON.writeValueAsString(taboo.viewFor(round, viewer));
      assertThat(json).doesNotContain("Strand", "Strände", "Sand", "Zahnbürste", "Karte 3");
    }
    assertThat(JSON.writeValueAsString(taboo.viewFor(round, ANNA_VIEWING)))
        .doesNotContain("Strände", "gebadet", "Zahnbürste");
  }

  @Test
  void richtigScoresTheCardShowsTheNextAndLocksTheBuzzerFor2Seconds() {
    Taboo running = go(started(SPOKEN), START_AT).state();

    RoundStep<Taboo> step = suggest(running, ANNA, TabooRoundType.RIGHT, START_AT.plusSeconds(10));
    Taboo round = step.state();

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(
                new TabooCardDone(Team.RED, "Anna", "Strand", TabooOutcome.GUESSED, null, 5)));
    assertThat(taboo.viewFor(round, ANNA_VIEWING).card().term()).isEqualTo("Zahnbürste");
    assertThat(taboo.viewFor(round, SPECTATOR).doneCards())
        .containsExactly(new TabooDoneCard("Strand", TabooOutcome.GUESSED, null));
    assertThat(taboo.viewFor(round, SPECTATOR).turnPoints()).isEqualTo(5);
    assertThat(taboo.allows(round, CARLA, RoundAction.BUZZ)).isFalse();
    assertThat(taboo.wakeUpAt(round)).contains(START_AT.plusSeconds(12));

    Taboo unlocked = taboo.handle(round, new WakeUp(START_AT.plusSeconds(12))).state();
    assertThat(taboo.allows(unlocked, CARLA, RoundAction.BUZZ)).isTrue();
    assertThat(taboo.wakeUpAt(unlocked)).isEmpty();
  }

  @Test
  void weiterSkipsWithoutPoints() {
    Taboo running = go(started(SPOKEN), START_AT).state();

    Taboo round = suggest(running, ANNA, TabooRoundType.SKIP, START_AT.plusSeconds(5)).state();

    assertThat(taboo.viewFor(round, SPECTATOR).doneCards())
        .containsExactly(new TabooDoneCard("Strand", TabooOutcome.SKIPPED, null));
    assertThat(taboo.viewFor(round, SPECTATOR).turnPoints()).isZero();
  }

  @Test
  void aGuardiansBuzzerCountsAViolationNamingTheGuardian() {
    Taboo running = unlocked(go(started(SPOKEN), START_AT).state(), START_AT.plusSeconds(2));

    RoundStep<Taboo> step =
        taboo.handle(
            running,
            new PlayerActed(CARLA, RoundAction.BUZZ, RoundInput.none(), START_AT.plusSeconds(4)));

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(
                new TabooCardDone(
                    Team.RED, "Anna", "Strand", TabooOutcome.VIOLATION, "Carla", -5)));
    assertThat(taboo.viewFor(step.state(), SPECTATOR).roundPoints()).containsEntry(Team.RED, -5);
  }

  @Test
  void onlyTheExplainerHasButtonsAndOnlyTheGuardiansHaveTheBuzzer() {
    Taboo round = unlocked(go(started(SPOKEN), START_AT).state(), START_AT.plusSeconds(2));

    assertThat(taboo.allows(round, ANNA, RoundAction.SUGGEST)).isTrue();
    assertThat(taboo.allows(round, BEN, RoundAction.SUGGEST)).isFalse();
    assertThat(taboo.allows(round, CARLA, RoundAction.SUGGEST)).isFalse();
    assertThat(taboo.allows(round, CARLA, RoundAction.BUZZ)).isTrue();
    assertThat(taboo.allows(round, DIRK, RoundAction.BUZZ)).isTrue();
    assertThat(taboo.allows(round, BEN, RoundAction.BUZZ)).isFalse();
    assertThat(taboo.allows(round, ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(taboo.allows(round, BEN, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void losIsOnlyForReadyAndRichtigAndWeiterOnlyDuringATurn() {
    Taboo ready = started(SPOKEN);
    Taboo running = go(ready, START_AT).state();

    assertThatThrownBy(
            () -> taboo.checkInput(ready, ANNA, RoundAction.SUGGEST, new RoundInput(null, 1)))
        .hasMessage("Das ist gerade nicht erlaubt.");
    assertThatThrownBy(
            () -> taboo.checkInput(running, ANNA, RoundAction.SUGGEST, new RoundInput(null, 0)))
        .hasMessage("Das ist gerade nicht erlaubt.");
    assertThatThrownBy(() ->
            taboo.checkInput(running, ANNA, RoundAction.SUGGEST, new RoundInput("Sand", null)))
        .hasMessage("Das ist gerade nicht erlaubt.");
  }

  @Test
  void whenTheTimeIsUpTheRunningCardCountsAsTimedOutAndTheNextTeamGetsReady() {
    Taboo running = go(started(SPOKEN), START_AT).state();
    running = suggest(running, ANNA, TabooRoundType.RIGHT, START_AT.plusSeconds(10)).state();

    RoundStep<Taboo> step = taboo.handle(running, new TimeUp(START_AT.plusSeconds(60)));
    Taboo round = step.state();

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(
                new TabooCardDone(Team.RED, "Anna", "Zahnbürste", TabooOutcome.TIME_UP, null, 5)),
            new ForEveryone(new TabooTurnOver(Team.RED, "Anna", 5)));
    TabooView view = taboo.viewFor(round, SPECTATOR);
    assertThat(view.phase()).isEqualTo(TabooStage.READY);
    assertThat(view.team()).isEqualTo(Team.BLUE);
    assertThat(view.explainer()).isEqualTo("Carla");
    assertThat(view.turnNumber()).isEqualTo(2);
    assertThat(view.doneCards()).isEmpty();
    assertThat(view.previousTurn())
        .isEqualTo(
            new TabooPreviousTurn(
                Team.RED,
                "Anna",
                5,
                List.of(
                    new TabooDoneCard("Strand", TabooOutcome.GUESSED, null),
                    new TabooDoneCard("Zahnbürste", TabooOutcome.TIME_UP, null))));
  }

  @Test
  void withoutLosTheTurnStartsAfter20Seconds() {
    RoundStep<Taboo> step = taboo.handle(started(SPOKEN), new TimeUp(START_AT.plusSeconds(20)));

    assertThat(taboo.viewFor(step.state(), SPECTATOR).phase()).isEqualTo(TabooStage.EXPLAINING);
  }

  @Test
  void theExplainersGoRoundAndAfterTheLastTurnItsResultStands8SecondsThenPointsAtLeast0() {
    Taboo round = started(SPOKEN);
    Instant at = START_AT;
    List<String> explainers = new java.util.ArrayList<>();
    for (int turn = 0; turn < 4; turn++) {
      explainers.add(taboo.viewFor(round, SPECTATOR).explainer());
      round = go(round, at).state();
      round = unlocked(round, at.plusSeconds(2));
      if (turn == 1) {
        round =
            taboo
                .handle(
                    round,
                    new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), at.plusSeconds(3)))
                .state();
      } else {
        String explainer = explainers.getLast();
        round =
            suggest(round, new Nickname(explainer), TabooRoundType.RIGHT, at.plusSeconds(3))
                .state();
      }
      at = at.plusSeconds(60);
      round = taboo.handle(round, new TimeUp(at)).state();
    }

    assertThat(explainers).containsExactly("Anna", "Carla", "Ben", "Dirk");
    assertThat(taboo.viewFor(round, SPECTATOR).phase()).isEqualTo(TabooStage.CLOSING);
    assertThat(taboo.timeLimit(round)).contains(new TimeLimit(at, at.plusSeconds(8)));
    assertThat(taboo.pointsOnceOver(round)).isEmpty();

    Taboo over = taboo.handle(round, new TimeUp(at.plusSeconds(8))).state();
    assertThat(taboo.pointsOnceOver(over)).contains(Map.of(Team.RED, 10, Team.BLUE, 0));
  }

  @Test
  void typedAHintWithAForbiddenWordIsRejectedAndAnAllowedOneAppearsForEveryone() {
    Taboo running = go(started(TYPED), START_AT).state();

    assertThatThrownBy(() ->
            taboo.checkInput(
                running,
                ANNA,
                RoundAction.SUGGEST,
                new RoundInput("Kinder bauen dort Sandburgen", null)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dein Hinweis enthält das verbotene Wort „Sand“.");
    assertThatThrownBy(() ->
            taboo.checkInput(
                running, ANNA, RoundAction.SUGGEST, new RoundInput("x".repeat(101), null)))
        .hasMessage("Der Hinweis ist zu lang.");

    String hint = "Da liegt man im Liegestuhl am Wasser";
    taboo.checkInput(running, ANNA, RoundAction.SUGGEST, new RoundInput(hint, null));
    RoundStep<Taboo> step =
        taboo.handle(
            running,
            new PlayerActed(
                ANNA, RoundAction.SUGGEST, new RoundInput(hint, null), START_AT.plusSeconds(5)));

    assertThat(step.effects()).containsExactly(new ForEveryone(new TabooHinted("Anna", hint)));
    assertThat(taboo.viewFor(step.state(), BEN_VIEWING).lines())
        .containsExactly(new TabooLine("Anna", hint, true));
  }

  @Test
  void typedTheGuessersAnswerAndARightGuessScoresLikeRichtig() {
    Taboo running = go(started(TYPED), START_AT).state();
    assertThat(taboo.allows(running, BEN, RoundAction.ANSWER)).isTrue();
    assertThat(taboo.allows(running, ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(taboo.allows(running, CARLA, RoundAction.ANSWER)).isFalse();

    RoundStep<Taboo> missed = answer(running, BEN, "Küste", START_AT.plusSeconds(4));
    assertThat(missed.effects()).containsExactly(new ForEveryone(new TabooMissed("Ben", "Küste")));
    assertThat(taboo.viewFor(missed.state(), SPECTATOR).lines())
        .containsExactly(new TabooLine("Ben", "Küste", false));

    RoundStep<Taboo> hit = answer(missed.state(), BEN, "strände", START_AT.plusSeconds(6));
    assertThat(hit.effects())
        .containsExactly(
            new ForEveryone(
                new TabooCardDone(Team.RED, "Anna", "Strand", TabooOutcome.GUESSED, "Ben", 5)));
    assertThat(taboo.viewFor(hit.state(), SPECTATOR).lines()).isEmpty();
  }

  @Test
  void spokenThereIsNoAnswerFieldAndNoHint() {
    Taboo running = go(started(SPOKEN), START_AT).state();

    assertThat(taboo.allows(running, BEN, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void whenTheExplainerIsRemovedDuringTheTurnItEndsWithItsPointsAndNoTimeUpIsNeeded() {
    Taboo running = go(started(SPOKEN), START_AT).state();
    running = suggest(running, ANNA, TabooRoundType.RIGHT, START_AT.plusSeconds(5)).state();

    RoundStep<Taboo> step = taboo.handle(running, new PlayerLeft(ANNA, START_AT.plusSeconds(9)));

    assertThat(taboo.viewFor(step.state(), SPECTATOR).phase()).isEqualTo(TabooStage.READY);
    assertThat(taboo.viewFor(step.state(), SPECTATOR).roundPoints()).containsEntry(Team.RED, 5);
    assertThat(taboo.allows(step.state(), ANNA, RoundAction.SUGGEST)).isFalse();
    // Red has only Ben left now, so its second turn is dropped: Carla, then Dirk.
    assertThat(step.state().turns())
        .extracting(TabooTurn::explainer)
        .containsExactly(ANNA, CARLA, DIRK);
  }

  @Test
  void whenAFutureExplainerIsRemovedTheNextOfTheTeamExplains() {
    var three =
        Map.of(Team.RED, List.of(ANNA, BEN, new Nickname("Eva")), Team.BLUE, List.of(CARLA, DIRK));
    catalog.offers(deck(48));
    long seed =
        LongStream.range(0, 100)
            .filter(candidate -> TurnPlan.startingTeam(three, candidate) == Team.RED)
            .findFirst()
            .orElseThrow();
    Taboo round = taboo.start(SPOKEN, new RoundStart(three, START_AT, seed));

    Taboo without = taboo.handle(round, new PlayerLeft(BEN, START_AT.plusSeconds(1))).state();

    assertThat(without.turns())
        .extracting(TabooTurn::explainer)
        .containsExactly(ANNA, CARLA, new Nickname("Eva"), DIRK);
  }

  @Test
  void aRunningRoundSurvivesARestartWithCardLockAndPoints() {
    Taboo running = go(started(TYPED), START_AT).state();
    running = suggest(running, ANNA, TabooRoundType.RIGHT, START_AT.plusSeconds(5)).state();

    Taboo read = JSON.readValue(JSON.writeValueAsString(running), Taboo.class);

    assertThat(read).isEqualTo(running);
    assertThat(taboo.viewFor(read, ANNA_VIEWING).card().term()).isEqualTo("Zahnbürste");
    assertThat(taboo.wakeUpAt(read)).contains(START_AT.plusSeconds(7));
  }

  private Taboo started(TabooSettings settings) {
    catalog.offers(deck(48));
    return taboo.start(settings, start());
  }

  private static RoundStart start() {
    return new RoundStart(FOUR_PLAYERS, START_AT, RED_STARTS);
  }

  private static List<TabooCard> deck(int size) {
    return IntStream.range(0, size)
        .mapToObj(place ->
            switch (place) {
              case 0 -> STRAND;
              case 1 -> ZAHNBUERSTE;
              default -> Cards.card("tab-al-%04d".formatted(place + 100), "Karte " + (place + 1));
            })
        .toList();
  }

  private RoundStep<Taboo> go(Taboo round, Instant at) {
    Nickname explainer = round.currentTurn().orElseThrow().explainer();
    return suggest(round, explainer, TabooRoundType.GO, at);
  }

  private RoundStep<Taboo> suggest(Taboo round, Nickname player, int choice, Instant at) {
    RoundInput input = new RoundInput(null, choice);
    assertThat(taboo.allows(round, player, RoundAction.SUGGEST)).isTrue();
    taboo.checkInput(round, player, RoundAction.SUGGEST, input);
    return taboo.handle(round, new PlayerActed(player, RoundAction.SUGGEST, input, at));
  }

  private RoundStep<Taboo> answer(Taboo round, Nickname player, String text, Instant at) {
    RoundInput input = new RoundInput(text, null);
    taboo.checkInput(round, player, RoundAction.ANSWER, input);
    return taboo.handle(round, new PlayerActed(player, RoundAction.ANSWER, input, at));
  }

  private Taboo unlocked(Taboo round, Instant at) {
    return taboo.handle(round, new WakeUp(at)).state();
  }
}
