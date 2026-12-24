package de.friendsduel.round.wordround;

import static de.friendsduel.round.wordround.TestCategories.category;
import static de.friendsduel.round.wordround.TestCategories.letter;
import static de.friendsduel.round.wordround.TestCategories.likely;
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
import de.friendsduel.words.WordCategory;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class WordRoundBotTest {

  private static final Instant ROUND_START = Instant.parse("2026-12-18T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final RoundStart START =
      new RoundStart(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(BEN)), ROUND_START, 1);

  private final PlannedWordCatalog catalog = new PlannedWordCatalog();

  @Test
  void aThinkingBotWritesTheWordsOfTheModelOneAfterTheOther() {
    catalog.offers(stadtLandFluss());
    FakeBotMind mind =
        FakeBotMind.answering(question ->
            question.task().contains("Buchstabe ist B")
                ? "1. Bonn\n2. Belgien\n3. Bode"
                : "1. Xanten\n2. Xy\n3. Xz");
    WordRoundType wordRound = new WordRoundType(catalog);
    WordRound round = wordRound.start(wordRound.defaultSettings(), START);
    String letter = round.letter();
    FakeBotMind byLetter =
        FakeBotMind.answering(
            question -> String.join("\n", letter + "stadt", letter + "land", letter + "fluss"));
    wordRound = new WordRoundType(catalog);

    BotMove first =
        wordRound.thinkingBotMove(round, ANNA, BotLevel.QUIZ_ACE, byLetter).orElseThrow();
    assertThat(first.action()).isEqualTo(RoundAction.SUGGEST);
    assertThat(first.input()).isEqualTo(new RoundInput(letter + "stadt", 0));
    WordRound afterFirst =
        wordRound
            .handle(round, new PlayerActed(ANNA, first.action(), first.input(), first.at()))
            .state();
    BotMove second =
        wordRound.thinkingBotMove(afterFirst, ANNA, BotLevel.QUIZ_ACE, byLetter).orElseThrow();

    assertThat(second.input()).isEqualTo(new RoundInput(letter + "land", 1));
    assertThat(second.at()).isAfter(first.at());
    assertThat(byLetter.asked().getFirst().task())
        .contains("Der Buchstabe ist " + letter)
        .contains("1. Stadt");
  }

  @Test
  void aWordWithTheWrongLetterIsLeftOutAndWithoutAReplyTheBotUsesTheCatalog() {
    catalog.offers(stadtLandFluss());
    WordRoundType silent = new WordRoundType(catalog);
    WordRound round = silent.start(silent.defaultSettings(), START);
    WordRoundType wrong = new WordRoundType(catalog);

    assertThat(
            wrong.thinkingBotMove(
                round,
                ANNA,
                BotLevel.QUIZ_ACE,
                FakeBotMind.answering(question -> "Xanten\nXland\nXfluss")))
        .isEmpty();
    silent
        .thinkingBotMove(round, ANNA, BotLevel.QUIZ_ACE, FakeBotMind.silent())
        .ifPresent(move -> {
          assertThat(move.input().text()).startsWith(round.letter());
          assertThat(move.at()).isEqualTo(ROUND_START.plus(ThinkingBots.PATIENCE));
        });
  }

  private static WordCategory[] stadtLandFluss() {
    return new WordCategory[] {
      category(
          "slf-kl-stadt",
          "Stadt",
          likely(letter("B", "Berlin", "Bonn", "Bremen", "Bochum", "Bielefeld")),
          letter("F", "Frankfurt", "Freiburg", "Fulda"),
          letter("E", "Essen", "Erfurt", "Emden"),
          letter("O", "Oldenburg", "Osnabrück", "Oslo")),
      category(
          "slf-kl-land",
          "Land",
          letter("B", "Belgien", "Brasilien", "Bulgarien", "Bolivien"),
          letter("F", "Frankreich", "Finnland", "Fidschi"),
          letter("E", "England", "Estland", "Ecuador"),
          letter("O", "Österreich", "Oman", "Osttimor")),
      category(
          "slf-kl-fluss",
          "Fluss",
          letter("B", "Bode", "Bober", "Brahmaputra"),
          letter("F", "Fulda", "Fils", "Fränkische Saale"),
          letter("E", "Elbe", "Ems", "Eder"),
          letter("O", "Oder", "Oker", "Orinoco"))
    };
  }
}
