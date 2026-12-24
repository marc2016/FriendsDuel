package de.friendsduel.round.bluffgame;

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
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.bluffgame.BallotAnswer.Kind;
import de.friendsduel.round.bluffgame.BluffPhase.Voting;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class BluffGameBotTest {

  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BYTE = new Nickname("Byte");

  private final PlannedBluffCatalog catalog = new PlannedBluffCatalog();
  private final BluffGameRoundType bluffGame = new BluffGameRoundType(catalog);

  private BluffGame started() {
    catalog.offers(BluffGameRoundTypeTest.KNUST);
    return bluffGame.start(
        bluffGame.defaultSettings(),
        new RoundStart(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(BYTE)), START, 1));
  }

  private BotMove moveOfByte(BluffGame state, FakeBotMind mind) {
    BotMove move = bluffGame.thinkingBotMove(state, BYTE, BotLevel.BLUFFER, mind).orElseThrow();
    assertThat(bluffGame.allows(state, BYTE, move.action())).isTrue();
    bluffGame.checkInput(state, BYTE, move.action(), move.input());
    return move;
  }

  private BluffGame voting() {
    BluffGame bluffed =
        bluffGame
            .handle(
                started(),
                new PlayerActed(BYTE, RoundAction.ANSWER, new RoundInput("Kipfel", null), START))
            .state();
    return bluffGame.handle(bluffed, new TimeUp(START.plusSeconds(60))).state();
  }

  @Test
  void onlyThinkingBotsPlayTheBluffQuiz() {
    assertThat(bluffGame.botsCanPlay()).isFalse();
    assertThat(bluffGame.thinkingBotsCanPlay()).isTrue();
  }

  @Test
  void aBotBluffsWithAnIdeaOfTheModelButNeverWithTheTruthOrATooLongOne() {
    String tooLong = "x".repeat(41);
    FakeBotMind mind = FakeBotMind.answering(question -> "1. Knust\n2. Kanten\n3. " + tooLong);

    BotMove move = moveOfByte(started(), mind);

    assertThat(move.action()).isEqualTo(RoundAction.ANSWER);
    assertThat(move.input().text()).isEqualTo("Kanten");
  }

  @Test
  void theModelIsNotToldTheTruth() {
    FakeBotMind mind = FakeBotMind.answering(question -> "Kanten");

    moveOfByte(started(), mind);

    assertThat(mind.asked().getFirst().key())
        .contains("Endstück eines Brotlaibs")
        .doesNotContain("Knust", "Krüstel");
  }

  @Test
  void withoutAReplyABotBluffsWithADecoyOnceItGaveUpWaiting() {
    BotMove move = moveOfByte(started(), FakeBotMind.silent());

    assertThat(BluffGameRoundTypeTest.KNUST.decoys()).contains(move.input().text());
    assertThat(move.at()).isEqualTo(START.plus(ThinkingBots.PATIENCE));
  }

  @Test
  void aBotVotesForTheNumberOfTheModelAndDoesNotSeeItsOwnBluff() {
    BluffGame voting = voting();
    int truth =
        ((Voting) voting.phase())
            .ballot().stream()
                .filter(answer -> answer.kind() == Kind.TRUTH)
                .findFirst()
                .orElseThrow()
                .number();
    FakeBotMind mind = FakeBotMind.answering(question -> "Nummer " + truth + ".");

    BotMove move = moveOfByte(voting, mind);

    assertThat(move.input()).isEqualTo(new RoundInput(null, truth));
    assertThat(mind.asked().getFirst().situation()).contains("Knust").doesNotContain("Kipfel");
  }

  @Test
  void aVoteForItsOwnBluffOrNothingBecomesOneByChance() {
    BluffGame voting = voting();
    int own =
        ((Voting) voting.phase())
            .ballot().stream()
                .filter(answer -> answer.isBy(BYTE))
                .findFirst()
                .orElseThrow()
                .number();

    assertThat(moveOfByte(voting, FakeBotMind.answering(question -> "" + own)).input().choice())
        .isNotEqualTo(own);
    assertThat(moveOfByte(voting, FakeBotMind.silent()).input().choice()).isNotEqualTo(own);
  }
}
