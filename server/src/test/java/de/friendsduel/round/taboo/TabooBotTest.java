package de.friendsduel.round.taboo;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.FakeBotMind;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.ThinkingBots;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class TabooBotTest {

  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BYTE = new Nickname("Byte");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final TabooSettings TYPED =
      new TabooSettings(1, 60, 5, TabooExplaining.TYPED, null, null);

  private final PlannedTabooCatalog catalog = new PlannedTabooCatalog();
  private final TabooRoundType taboo = new TabooRoundType(catalog);

  /** Red explains first: the first of the list explains, the second guesses. */
  private Taboo ready(List<Nickname> red) {
    catalog.offers(Cards.STRAND, Cards.ZAHNBUERSTE, Cards.MEER);
    Map<Team, List<Nickname>> teams = Map.of(Team.RED, red, Team.BLUE, List.of(CARLA));
    long seed = 0;
    while (TurnPlan.startingTeam(teams, seed) != Team.RED) {
      seed++;
    }
    Taboo state = taboo.start(TYPED, new RoundStart(teams, START, seed));
    assertThat(state.isExplainer(red.getFirst())).isTrue();
    return state;
  }

  private Taboo act(Taboo state, Nickname player, RoundAction action, RoundInput input, int s) {
    assertThat(taboo.allows(state, player, action)).isTrue();
    taboo.checkInput(state, player, action, input);
    return taboo
        .handle(state, new PlayerActed(player, action, input, START.plusSeconds(s)))
        .state();
  }

  private Taboo explaining(List<Nickname> red) {
    return act(
        ready(red),
        red.getFirst(),
        RoundAction.SUGGEST,
        new RoundInput(null, TabooRoundType.GO),
        0);
  }

  private BotMove moveOfByte(Taboo state, FakeBotMind mind) {
    BotMove move = taboo.thinkingBotMove(state, BYTE, BotLevel.QUIZ_ACE, mind).orElseThrow();
    assertThat(taboo.allows(state, BYTE, move.action())).isTrue();
    taboo.checkInput(state, BYTE, move.action(), move.input());
    return move;
  }

  @Test
  void thinkingBotsPlayOnlyWithTypedHints() {
    assertThat(taboo.botsCanPlay()).isFalse();
    assertThat(taboo.thinkingBotsCanPlay(TYPED)).isTrue();
    assertThat(taboo.thinkingBotsCanPlay(taboo.defaultSettings())).isFalse();
    assertThat(taboo.thinkingBotsCanPlay(taboo.settingsAgainstBots())).isTrue();
  }

  @Test
  void aBotBeginsItsTurnItselfAndAsksForHintsAlready() {
    FakeBotMind mind = FakeBotMind.silent();

    BotMove move = moveOfByte(ready(List.of(BYTE, ANNA)), mind);

    assertThat(move.input()).isEqualTo(new RoundInput(null, TabooRoundType.GO));
    assertThat(mind.asked().getFirst().situation()).contains("Strand", "Sonne");
  }

  @Test
  void aBotGivesItsHintsOneAfterTheOtherWithoutForbiddenOnesAndThenSkips() {
    FakeBotMind mind =
        FakeBotMind.answering(
            question -> "1. Viel Sand am Meer\n2. Hier baut man Burgen\n3. Handtuch ausbreiten");
    Taboo state = explaining(List.of(BYTE, ANNA));

    BotMove first = moveOfByte(state, mind);
    assertThat(first.input().text()).isEqualTo("Hier baut man Burgen");

    state = act(state, BYTE, first.action(), first.input(), 4);
    BotMove second = moveOfByte(state, mind);
    assertThat(second.input().text()).isEqualTo("Handtuch ausbreiten");
    assertThat(second.at()).isEqualTo(START.plusSeconds(12));

    state = act(state, BYTE, second.action(), second.input(), 12);
    BotMove third = moveOfByte(state, mind);
    assertThat(third.input()).isEqualTo(new RoundInput(null, TabooRoundType.SKIP));

    state = act(state, BYTE, third.action(), third.input(), 20);
    moveOfByte(state, mind);
    assertThat(mind.asked().getLast().situation()).contains("Zahnbürste");
  }

  @Test
  void withoutHintsABotSkipsTheCardOnceItGaveUpWaiting() {
    BotMove move = moveOfByte(explaining(List.of(BYTE, ANNA)), FakeBotMind.silent());

    assertThat(move.input()).isEqualTo(new RoundInput(null, TabooRoundType.SKIP));
    assertThat(move.at()).isEqualTo(START.plus(ThinkingBots.PATIENCE));
  }

  @Test
  void aBotGuessesOnceAfterEachHintAndNeverSeesTheCard() {
    FakeBotMind mind = FakeBotMind.answering(question -> "Küste\nStrand");
    Taboo state = explaining(List.of(ANNA, BYTE));
    assertThat(taboo.thinkingBotMove(state, BYTE, BotLevel.JOKER, mind)).isEmpty();

    state = act(state, ANNA, RoundAction.SUGGEST, new RoundInput("Dort liegt man", null), 5);
    BotMove first = moveOfByte(state, mind);
    assertThat(first.input().text()).isEqualTo("Küste");
    assertThat(first.at()).isAfter(START.plusSeconds(5));
    assertThat(mind.asked().getLast().key()).contains("Dort liegt man").doesNotContain("Strand");

    state = act(state, BYTE, first.action(), first.input(), 9);
    assertThat(taboo.thinkingBotMove(state, BYTE, BotLevel.JOKER, mind)).isEmpty();

    state = act(state, ANNA, RoundAction.SUGGEST, new RoundInput("Mit Handtuch", null), 14);
    BotMove second = moveOfByte(state, mind);
    assertThat(second.input().text()).isEqualTo("Strand");
    assertThat(act(state, BYTE, second.action(), second.input(), 18).doneCards())
        .singleElement()
        .satisfies(done -> assertThat(done.outcome()).isEqualTo(TabooOutcome.GUESSED));
  }

  @Test
  void aGuardianBotHasNothingToDo() {
    Taboo state = explaining(List.of(ANNA, BYTE));

    assertThat(taboo.thinkingBotMove(state, CARLA, BotLevel.JOKER, FakeBotMind.silent())).isEmpty();
  }
}
