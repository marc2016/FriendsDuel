package de.friendsduel.round.drawingguess;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.drawing.StrokePiece;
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
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;

class DrawingGuessBotTest {

  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BYTE = new Nickname("Byte");
  private static final Nickname CHIP = new Nickname("Chip");
  private static final String TOWER =
      """
      Hier ist die Zeichnung:
      schwarz linie 450,600 480,200 520,200 550,600
      - rot ellipse 500,170 60,30
      gelb linie 560,170 1200,100
      """;

  private final PlannedDrawingCatalog catalog = new PlannedDrawingCatalog();
  private final DrawingGuessRoundType type = new DrawingGuessRoundType(catalog);

  private DrawingGuess preparing(Nickname drawer, Nickname teammate) {
    catalog.offers(Terms.LEUCHTTURM, Terms.KATZE, Terms.APFEL, Terms.BIRNE);
    return type.start(
        type.defaultSettings(),
        new RoundStart(
            Map.of(Team.RED, List.of(drawer, teammate), Team.BLUE, List.of(CHIP)), START, 1));
  }

  private DrawingGuess act(DrawingGuess state, Nickname player, BotMove move, int s) {
    assertThat(type.allows(state, player, move.action())).isTrue();
    type.checkInput(state, player, move.action(), move.input());
    return type.handle(
            state, new PlayerActed(player, move.action(), move.input(), START.plusSeconds(s)))
        .state();
  }

  private DrawingGuess drawing(DrawingGuess preparing) {
    var go = new RoundInput(null, DrawingGuessRoundType.GO);
    return act(preparing, preparing.drawer(), new BotMove(RoundAction.DRAW, go, START), 0);
  }

  private DrawingGuess withStroke(DrawingGuess state, int stroke) {
    var line = new RoundInput(stroke + ":0:0000" + "0" + stroke + "0a", null);
    return act(state, state.drawer(), new BotMove(RoundAction.DRAW, line, START), 1);
  }

  private Optional<BotMove> moveOf(Nickname bot, DrawingGuess state, FakeBotMind mind) {
    return type.thinkingBotMove(state, bot, BotLevel.QUIZ_ACE, mind);
  }

  @Test
  void aBotDrawsTheDrawingOfTheModelStrokeByStroke() {
    FakeBotMind mind = FakeBotMind.answering(question -> TOWER);
    DrawingGuess state = preparing(BYTE, ANNA);
    BotMove go = moveOf(BYTE, state, mind).orElseThrow();
    assertThat(go.input().choice()).isEqualTo(DrawingGuessRoundType.GO);
    assertThat(mind.asked().getFirst().situation()).contains("Leuchtturm");

    state = act(state, BYTE, go, 0);
    Instant before = START;
    for (int stroke = 0; stroke < 3; stroke++) {
      BotMove move = moveOf(BYTE, state, mind).orElseThrow();
      assertThat(move.at()).isAfter(before);
      before = move.at();
      state = act(state, BYTE, move, 1);
    }

    assertThat(moveOf(BYTE, state, mind)).isEmpty();
    assertThat(state.sheet().strokes())
        .extracting(StrokePiece::tool)
        .containsExactly("0", "1", "4");
    assertThat(state.sheet().strokes().getLast().points()).endsWith("rs2s");
  }

  @Test
  void withoutADrawingABotLetsThePreparationRunOutAndDrawsAQuestionMark() {
    DrawingGuess state = preparing(BYTE, ANNA);
    assertThat(moveOf(BYTE, state, FakeBotMind.silent())).isEmpty();

    BotMove move = moveOf(BYTE, drawing(state), FakeBotMind.silent()).orElseThrow();

    assertThat(move.input().text()).isEqualTo(BotSketch.QUESTION_MARK.getFirst().text());
    assertThat(move.at()).isEqualTo(START.plus(ThinkingBots.PATIENCE));
  }

  @Test
  void aBotLooksAtThePictureAfterTheFirstThirdAndSixthStrokeOnly() {
    FakeBotMind mind = FakeBotMind.silent();
    DrawingGuess state = drawing(preparing(ANNA, BYTE));
    for (int stroke = 1; stroke <= 7; stroke++) {
      state = withStroke(state, stroke);
      moveOf(BYTE, state, mind);
    }

    assertThat(mind.asked().stream().map(question -> question.key()).distinct()).hasSize(3);
    assertThat(mind.asked())
        .allSatisfy(question -> {
          assertThat(question.key()).doesNotContain("Leuchtturm");
          assertThat(question.picture()).isNotNull();
        });
  }

  @Test
  void aBotWorksThroughItsTipsWithAPauseBetweenThem() {
    FakeBotMind mind = FakeBotMind.answering(question -> "Kerze\nPalme\nLeuchtturm");
    DrawingGuess state = withStroke(withStroke(drawing(preparing(ANNA, BYTE)), 1), 2);

    BotMove first = moveOf(BYTE, state, mind).orElseThrow();
    assertThat(first.input().text()).isEqualTo("Kerze");
    state = act(state, BYTE, first, 10);
    BotMove second = moveOf(BYTE, state, mind).orElseThrow();
    assertThat(second.input().text()).isEqualTo("Palme");
    assertThat(second.at()).isEqualTo(START.plusSeconds(15));
    state = act(state, BYTE, second, 15);
    state = act(state, BYTE, moveOf(BYTE, state, mind).orElseThrow(), 20);

    assertThat(state.points().get(Team.RED)).isPositive();
  }

  @Test
  void theOtherTeamsBotWaitsUntilItMaySteal() {
    FakeBotMind mind = FakeBotMind.answering(question -> "Kerze");
    DrawingGuess state = withStroke(withStroke(drawing(preparing(ANNA, BYTE)), 1), 2);

    assertThat(moveOf(CHIP, state, mind)).isEmpty();
  }

  @Test
  void thePictureShowsTheStrokesInTheirColours() throws IOException {
    byte[] png = SheetPicture.pngOf(BotSketch.strokesOf("rot linie 0,100 1000,100"));

    var image = ImageIO.read(new ByteArrayInputStream(png));
    assertThat(image.getWidth()).isEqualTo(500);
    assertThat(image.getRGB(250, 50) & 0xffffff).isEqualTo(0xe3342f);
    assertThat(image.getRGB(250, 200) & 0xffffff).isEqualTo(0xffffff);
  }
}
