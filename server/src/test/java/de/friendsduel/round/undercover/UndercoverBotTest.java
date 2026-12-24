package de.friendsduel.round.undercover;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.FakeBotMind;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;

class UndercoverBotTest {

  private static final Instant START = Instant.parse("2026-12-18T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final List<Nickname> ALL = List.of(ANNA, BEN, CARLA, DIRK);
  private static final UndercoverSettings ONE_ROUND_OF_CLUES =
      new UndercoverSettings(2, null, null, 1, 30, 45, 20);

  private final PlannedWordPairCatalog catalog = new PlannedWordPairCatalog();

  @Test
  void aThinkingBotGivesTheClueOfTheModelWhenItIsItsTurn() {
    FakeBotMind mind = FakeBotMind.answering(question -> "„Morgenmuffel“");
    UndercoverRoundType undercover = new UndercoverRoundType(catalog);
    UndercoverRound round = atClues(undercover);
    Nickname first = round.atClue();

    BotMove move = undercover.thinkingBotMove(round, first, BotLevel.BLUFFER, mind).orElseThrow();

    assertThat(move.action()).isEqualTo(RoundAction.ANSWER);
    assertThat(move.input()).isEqualTo(new RoundInput("Morgenmuffel", null));
    assertThat(mind.asked().getFirst().situation()).contains(round.currentPass().wordOf(first));
    Nickname other = ALL.stream().filter(player -> !player.equals(first)).findFirst().orElseThrow();
    assertThat(undercover.thinkingBotMove(round, other, BotLevel.BLUFFER, mind)).isEmpty();
  }

  @Test
  void aClueThatHoldsTheBotsOwnWordIsNotGivenAndWithoutAReplyTheBotWaits() {
    UndercoverRoundType silent = new UndercoverRoundType(catalog);
    UndercoverRound round = atClues(silent);
    Nickname first = round.atClue();
    String word = round.currentPass().wordOf(first);
    UndercoverRoundType echoing = new UndercoverRoundType(catalog);

    assertThat(silent.thinkingBotMove(round, first, BotLevel.BLUFFER, FakeBotMind.silent()))
        .isEmpty();
    assertThat(
            echoing.thinkingBotMove(
                round, first, BotLevel.BLUFFER, FakeBotMind.answering(question -> word)))
        .isEmpty();
  }

  @Test
  void aThinkingBotVotesForThePlayerTheModelNamesAndNeverForItself() {
    UndercoverRoundType undercover = new UndercoverRoundType(catalog);
    UndercoverRound voting = allCluesGiven(undercover);

    BotMove move =
        undercover
            .thinkingBotMove(
                voting, ANNA, BotLevel.QUIZ_ACE, FakeBotMind.answering(question -> "Carla"))
            .orElseThrow();

    assertThat(move.action()).isEqualTo(RoundAction.SUGGEST);
    assertThat(move.input()).isEqualTo(new RoundInput(null, ALL.indexOf(CARLA)));
    BotMove carlasMove =
        undercover
            .thinkingBotMove(
                voting, CARLA, BotLevel.QUIZ_ACE, FakeBotMind.answering(question -> "Carla"))
            .orElseThrow();
    assertThat(carlasMove.input().choice()).isNotEqualTo(ALL.indexOf(CARLA));
  }

  @Test
  void theUnmaskedSpyGuessesTheWordOfTheOthers() {
    UndercoverRoundType undercover = new UndercoverRoundType(catalog);
    UndercoverRound round = allCluesGiven(undercover);
    for (Nickname voter : List.of(ANNA, BEN, DIRK)) {
      round = act(undercover, round, voter, new RoundInput(null, ALL.indexOf(CARLA)), 21);
    }
    round = act(undercover, round, CARLA, new RoundInput(null, ALL.indexOf(BEN)), 22);

    BotMove move =
        undercover
            .thinkingBotMove(
                round, CARLA, BotLevel.BLUFFER, FakeBotMind.answering(question -> "Kaffee"))
            .orElseThrow();

    assertThat(move.input()).isEqualTo(new RoundInput("Kaffee", null));
    assertThat(
            undercover.thinkingBotMove(
                round, ANNA, BotLevel.BLUFFER, FakeBotMind.answering(question -> "Kaffee")))
        .isEmpty();
  }

  private UndercoverRound atClues(UndercoverRoundType undercover) {
    UndercoverRound started =
        undercover.start(
            ONE_ROUND_OF_CLUES,
            new RoundStart(
                Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)),
                START,
                seedWithSpy(CARLA)));
    return undercover.handle(started, new TimeUp(START.plusSeconds(10))).state();
  }

  private UndercoverRound allCluesGiven(UndercoverRoundType undercover) {
    UndercoverRound round = atClues(undercover);
    int second = 12;
    while (round.atClue() != null) {
      round =
          undercover
              .handle(
                  round,
                  new PlayerActed(
                      round.atClue(),
                      RoundAction.ANSWER,
                      new RoundInput("Hinweis" + second, null),
                      START.plusSeconds(second++)))
              .state();
    }
    return round;
  }

  private static UndercoverRound act(
      UndercoverRoundType undercover,
      UndercoverRound round,
      Nickname player,
      RoundInput input,
      int second) {
    return undercover
        .handle(
            round, new PlayerActed(player, RoundAction.SUGGEST, input, START.plusSeconds(second)))
        .state();
  }

  private static long seedWithSpy(Nickname spy) {
    return LongStream.range(0, 1000)
        .filter(seed -> SpyDraw.spyOf(seed, 0, ALL, null).equals(spy))
        .findFirst()
        .orElseThrow();
  }
}
