package de.friendsduel.round.picturezoom;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.picture.PictureCatalog;
import de.friendsduel.picture.PictureEntry;
import de.friendsduel.picture.PicturePack;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.FakeBotMind;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.picturezoom.commons.PictureImageTokens;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.junit.jupiter.api.Test;

class PictureZoomBotTest {

  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");
  private static final Instant ZOOM = START.plus(PictureZoomRoundType.COUNTDOWN);
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BYTE = new Nickname("Byte");

  private final PictureCatalog catalog =
      new PictureCatalog() {
        @Override
        public List<PicturePack> packs() {
          return List.of();
        }

        @Override
        public List<PicturePack> allPacks() {
          return List.of();
        }

        @Override
        public List<PictureEntry> pick(Optional<String> pack, int count, Set<String> excluded) {
          return List.of(PictureZoomRoundTypeTest.picture("pic-ti-0001", "Igel", "Igel.jpg"));
        }

        @Override
        public void markShown(String pictureId) {}
      };
  private final PictureZoomRoundType type =
      new PictureZoomRoundType(
          catalog,
          file -> true,
          new PictureImageTokens(),
          files -> {},
          image -> Optional.of(new byte[] {(byte) image.stage()}));

  /** With 25 seconds to the whole picture a stage takes 1.25 seconds. */
  private PictureZoom atStage(int stage) {
    PictureZoom started =
        type.start(
            new PictureZoomSettings(1, null, null, 25),
            new RoundStart(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(BYTE)), START, 1));
    PictureZoom zooming = type.handle(started, new TimeUp(ZOOM)).state();
    return type.handle(zooming, new WakeUp(ZOOM.plusMillis(1250L * stage))).state();
  }

  private Optional<BotMove> moveOf(PictureZoom state, FakeBotMind mind) {
    return type.thinkingBotMove(state, BYTE, BotLevel.QUIZ_ACE, mind);
  }

  @Test
  void aThinkingBotLooksAtEveryFourthStageAndIsNotToldTheAnswer() {
    FakeBotMind mind = FakeBotMind.silent();

    moveOf(atStage(3), mind);
    assertThat(mind.asked()).isEmpty();
    moveOf(atStage(9), mind);

    assertThat(mind.asked())
        .extracting(question -> question.picture().image().get()[0])
        .containsExactly((byte) 4, (byte) 8);
    assertThat(mind.asked())
        .allSatisfy(
            question -> assertThat(question.game() + question.situation()).doesNotContain("Igel"));
  }

  @Test
  void itBuzzesOnceItRecognisesSomethingAndNamesThat() {
    FakeBotMind mind =
        FakeBotMind.answering(
            question -> question.picture().image().get()[0] < 8 ? "unklar." : "Kaktus");
    assertThat(moveOf(atStage(4), mind)).isEmpty();

    PictureZoom state = atStage(8);
    BotMove buzz = moveOf(state, mind).orElseThrow();
    assertThat(buzz.action()).isEqualTo(RoundAction.BUZZ);
    Instant now = ZOOM.plusSeconds(10);
    assertThat(buzz.at()).isBefore(now);

    PictureZoom answering =
        type.handle(state, new PlayerActed(BYTE, buzz.action(), buzz.input(), now)).state();
    BotMove answer = moveOf(answering, mind).orElseThrow();
    assertThat(answer.input().text()).isEqualTo("Kaktus");
    assertThat(answer.at()).isAfter(now);
  }

  @Test
  void itDoesNotRepeatAWrongAnswerOfSomeoneElse() {
    Instant now = ZOOM.plusSeconds(10);
    PictureZoom state = atStage(8);
    state =
        type.handle(state, new PlayerActed(ANNA, RoundAction.BUZZ, RoundInput.none(), now)).state();
    state =
        type.handle(
                state,
                new PlayerActed(ANNA, RoundAction.ANSWER, new RoundInput("Kaktus", null), now))
            .state();

    assertThat(moveOf(state, FakeBotMind.answering(question -> "Kaktus"))).isEmpty();
  }

  @Test
  void withoutAnyReplyItPlaysByTheRulesAfterWaiting() {
    PictureZoom state = atStage(4);

    BotMove move = moveOf(state, FakeBotMind.silent()).orElseThrow();

    assertThat(move.action()).isEqualTo(RoundAction.BUZZ);
    assertThat(move.at()).isEqualTo(ZOOM.plusSeconds(5).plus(ThinkingBots.PATIENCE));
    assertThat(move.at()).isBefore(type.timeLimit(state).orElseThrow().end());
  }
}
