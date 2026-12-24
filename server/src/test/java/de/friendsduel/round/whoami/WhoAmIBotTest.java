package de.friendsduel.round.whoami;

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
import de.friendsduel.round.whoami.WhoAmIPhase.Asking;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class WhoAmIBotTest {

  private static final Instant ROUND_START = Instant.parse("2026-12-18T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final RoundStart START =
      new RoundStart(
          Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)), ROUND_START, 1);

  private final PlannedWhoAmICatalog catalog = new PlannedWhoAmICatalog();

  @Test
  void aThinkingBotAsksTheQuestionOfTheModelOnItsTurnWithoutKnowingItsOwnTerm() {
    FakeBotMind mind = FakeBotMind.answering(question -> "FRAGE: Bin ich ein Tier?");
    WhoAmIRoundType whoAmI = new WhoAmIRoundType(catalog);
    WhoAmI round = started(whoAmI);
    Nickname bot = asker(round);

    BotMove move = whoAmI.thinkingBotMove(round, bot, BotLevel.QUIZ_ACE, mind).orElseThrow();

    assertThat(move.action()).isEqualTo(RoundAction.ANSWER);
    assertThat(move.input()).isEqualTo(new RoundInput("Bin ich ein Tier?", null));
    assertThat(move.at())
        .isEqualTo(ROUND_START.plus(ThinkingBots.THINKING.multipliedBy(4).dividedBy(5)));
    String own = round.player(bot).term();
    assertThat(mind.asked().getFirst().situation()).doesNotContain(own);
    assertThat(mind.asked().getFirst().task()).contains("Du hast noch 5 Fragen");
  }

  @Test
  void aThinkingBotGuessesWhenTheModelAnswersWithATip() {
    WhoAmIRoundType whoAmI = new WhoAmIRoundType(catalog);
    WhoAmI round = started(whoAmI);

    BotMove move =
        whoAmI
            .thinkingBotMove(
                round,
                asker(round),
                BotLevel.JOKER,
                FakeBotMind.answering(question -> "TIPP: Pumuckl."))
            .orElseThrow();

    assertThat(move.input()).isEqualTo(new RoundInput("Pumuckl", WhoAmIRoundType.GUESS));
  }

  @Test
  void withoutAReplyTheBotAsksAPlainQuestionOnceItGaveUpWaiting() {
    WhoAmIRoundType whoAmI = new WhoAmIRoundType(catalog);
    WhoAmI round = started(whoAmI);

    BotMove move =
        whoAmI
            .thinkingBotMove(round, asker(round), BotLevel.QUIZ_ACE, FakeBotMind.silent())
            .orElseThrow();

    assertThat(move.input()).isEqualTo(new RoundInput("Bin ich ein Mensch?", null));
    assertThat(move.at()).isEqualTo(ROUND_START.plus(ThinkingBots.PATIENCE));
  }

  @Test
  void aThinkingBotVotesOnTheQuestionOfAnotherPlayerKnowingThatPlayersTerm() {
    FakeBotMind mind = FakeBotMind.answering(question -> "Nein.");
    WhoAmIRoundType whoAmI = new WhoAmIRoundType(catalog);
    WhoAmI round = started(whoAmI);
    Nickname asker = asker(round);
    WhoAmI voting =
        whoAmI
            .handle(
                round,
                new PlayerActed(
                    asker,
                    RoundAction.ANSWER,
                    new RoundInput("Bin ich ein Tier?", null),
                    ROUND_START.plusSeconds(10)))
            .state();
    Nickname voter =
        List.of(ANNA, BEN, CARLA, DIRK).stream()
            .filter(p -> !p.equals(asker))
            .findFirst()
            .orElseThrow();

    BotMove move = whoAmI.thinkingBotMove(voting, voter, BotLevel.QUIZ_ACE, mind).orElseThrow();

    assertThat(move.action()).isEqualTo(RoundAction.SUGGEST);
    assertThat(move.input()).isEqualTo(new RoundInput(null, WhoAmIVote.NO.ordinal()));
    assertThat(mind.asked().getLast().task())
        .contains(voting.player(asker).term())
        .contains("Bin ich ein Tier?");
    assertThat(whoAmI.thinkingBotMove(voting, asker, BotLevel.QUIZ_ACE, mind)).isEmpty();
  }

  @Test
  void aRuleBasedBotSitsWhoAmIOutButAThinkingOneTakesPart() {
    WhoAmIRoundType whoAmI = new WhoAmIRoundType(catalog);

    assertThat(whoAmI.botsCanPlay()).isFalse();
    assertThat(whoAmI.thinkingBotsCanPlay()).isTrue();
  }

  private WhoAmI started(WhoAmIRoundType whoAmI) {
    catalog.offers(Terms.ANGELA_MERKEL, Terms.PUMUCKL, Terms.PINGUIN, Terms.TOASTER);
    return whoAmI.start(whoAmI.defaultSettings(), START);
  }

  private static Nickname asker(WhoAmI round) {
    return ((Asking) round.phase()).player();
  }
}
