package de.friendsduel.round.wordround;

import static de.friendsduel.round.wordround.TestCategories.category;
import static de.friendsduel.round.wordround.TestCategories.letter;
import static de.friendsduel.round.wordround.TestCategories.likely;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.wordround.WordRoundChoices.WordRoundPack;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundChallenged;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundDecided;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundFilled;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundRevealed;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundScored;
import de.friendsduel.round.wordround.WordRoundEffect.WordRoundStopped;
import de.friendsduel.round.wordround.WordRoundView.WordRoundCell;
import de.friendsduel.round.wordround.WordRoundView.WordRoundPlayer;
import de.friendsduel.round.wordround.WordRoundView.WordRoundRow;
import de.friendsduel.round.wordround.WordRoundView.WordRoundVote;
import de.friendsduel.words.WordCategory;
import de.friendsduel.words.WordCategory.Letter;
import de.friendsduel.words.WordEntry;
import de.friendsduel.words.WordPack;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class WordRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant ROUND_START = Instant.parse("2026-12-18T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final RoundStart START =
      new RoundStart(
          Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)), ROUND_START, 1);
  private static final Viewer ANNAS_PHONE = new Viewer.Player(ANNA, Team.RED);

  private static final RoundInput STOPP = new RoundInput("stopp", null);
  private static final RoundInput FERTIG = new RoundInput("fertig", null);
  private static final int STADT = 0;
  private static final int LAND = 1;
  private static final int FLUSS = 2;

  private final PlannedWordCatalog catalog = new PlannedWordCatalog();
  private final WordRoundType wordRound = new WordRoundType(catalog, BotMind.NONE);

  @Test
  void stadtLandFlussIsOfferedWhileTheCatalogHasSelectableCategories() {
    catalog.names(new WordPack("klassiker", "Klassiker", 7));

    assertThat(wordRound.offered()).isTrue();
  }

  @Test
  void stadtLandFlussIsNotOfferedWhileNoCategoryOfTheCatalogIsSelectable() {
    catalog.names(new WordPack("klassiker", "Klassiker", 0));

    assertThat(wordRound.offered()).isFalse();
  }

  @Test
  void
      aNewEntryStadtLandFlussStartsWith3Turns5CategoriesFromAllPacks90SecondsToWriteAnd40ToCheck() {
    assertThat(wordRound.name()).isEqualTo("Stadt, Land, Fluss");
    assertThat(wordRound.defaultSettings())
        .isEqualTo(new WordRoundSettings(3, 5, null, null, 90, 40));
  }

  @Test
  void aPackThatTheCatalogDoesNotNameIsRejected() {
    catalog.names(new WordPack("klassiker", "Klassiker", 7));

    assertThatThrownBy(() ->
            wordRound.checkSettings(new WordRoundSettings(3, 5, "weltraum", "Weltraum", 90, 40)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es im Katalog nicht.");
  }

  @Test
  void aPackWhoseNameIsNotTheNameOfThatPackInTheCatalogIsRejected() {
    catalog.names(
        new WordPack("klassiker", "Klassiker", 7),
        new WordPack("essen-trinken", "Essen & Trinken", 5));

    assertThatThrownBy(() ->
            wordRound.checkSettings(
                new WordRoundSettings(3, 5, "klassiker", "Essen & Trinken", 90, 40)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es nicht.");
  }

  @Test
  void theChoicesNameThe4PacksOfTheCatalogWithTheirNamesAndMarkThoseWithoutCategories() {
    catalog.names(
        new WordPack("klassiker", "Klassiker", 7),
        new WordPack("essen-trinken", "Essen & Trinken", 5),
        new WordPack("alltag-zuhause", "Alltag & Zuhause", 0),
        new WordPack("freizeit-kultur", "Freizeit & Kultur", 4));

    assertThat(wordRound.settingsChoices())
        .contains(
            new WordRoundChoices(
                List.of(
                    new WordRoundPack("klassiker", "Klassiker", true),
                    new WordRoundPack("essen-trinken", "Essen & Trinken", true),
                    new WordRoundPack("alltag-zuhause", "Alltag & Zuhause", false),
                    new WordRoundPack("freizeit-kultur", "Freizeit & Kultur", true))));
  }

  @Test
  void aRoundOf5CategoriesFromKlassikerHasStadtLandAndFlussAndMarksAll5AsPlayed() {
    catalog.offers(
        category("slf-kl-tier", "Tier", letter("B", "Bär", "Biber", "Bison")),
        category("slf-kl-beruf", "Beruf", letter("B", "Bäcker", "Bauer", "Bergmann")),
        category("slf-kl-vorname", "Vorname", letter("B", "Bernd", "Berta", "Bruno")),
        category("slf-kl-pflanze", "Pflanze", letter("B", "Birke", "Buche", "Brennnessel")),
        category("slf-kl-stadt", "Stadt", letter("B", "Berlin", "Bonn", "Bremen")),
        category("slf-kl-land", "Land", letter("B", "Belgien", "Brasilien", "Bulgarien")),
        category("slf-kl-fluss", "Fluss", letter("B", "Bode", "Bober", "Brahmaputra")));

    WordRound round =
        wordRound.start(new WordRoundSettings(3, 5, "klassiker", "Klassiker", 90, 40), START);

    assertThat(catalog.pickedPack).contains("klassiker");
    assertThat(wordRound.viewFor(round, ANNAS_PHONE).categories())
        .hasSize(5)
        .contains("Stadt", "Land", "Fluss");
    assertThat(catalog.markedAsPlayed)
        .containsExactlyInAnyOrder(
            "slf-kl-stadt", "slf-kl-land", "slf-kl-fluss", "slf-kl-tier", "slf-kl-beruf");
  }

  @Test
  void theFirstTurnGivesEveryone90SecondsToWriteFromTheStartOfTheRound() {
    catalog.offers(stadtLandFluss());

    WordRound round = wordRound.start(wordRound.defaultSettings(), START);

    assertThat(wordRound.timeLimit(round))
        .contains(new TimeLimit(ROUND_START, ROUND_START.plusSeconds(90)));
    assertThat(wordRound.pointsOnceOver(round)).isEmpty();
  }

  @Test
  void aRoundStartingWithoutSelectableCategoriesIsOverAtOnceWithoutPoints() {
    WordRound round = wordRound.start(wordRound.defaultSettings(), START);

    assertThat(wordRound.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(wordRound.timeLimit(round)).isEmpty();
  }

  @Test
  void aRoundStartingWithoutSelectableCategoriesShowsNoTurn() {
    WordRound round = wordRound.start(wordRound.defaultSettings(), START);

    assertThat(wordRound.viewFor(round, ANNAS_PHONE).turnCount()).isZero();
  }

  @Test
  void aRoundWhoseCategoriesHaveNoLetterInCommonIsOverAtOnceWithoutPoints() {
    catalog.offers(
        category("slf-kl-stadt", "Stadt", letter("B", "Berlin", "Bonn", "Bremen")),
        category("slf-kl-land", "Land", letter("F", "Frankreich", "Finnland", "Fidschi")),
        category("slf-kl-fluss", "Fluss", letter("E", "Elbe", "Ems", "Eder")));

    WordRound round = wordRound.start(wordRound.defaultSettings(), START);

    assertThat(wordRound.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void whenAnnaWritesBerlinBelgienAndBodeHerThreeFieldsAreFilledAndEveryoneSeesIt() {
    WordRound round = turnWith("B");

    round = written(round, ANNA, STADT, "Berlin");
    round = written(round, ANNA, LAND, "Belgien");
    round = written(round, ANNA, FLUSS, "Bode");

    assertThat(wordRound.viewFor(round, new Viewer.Spectator()).players())
        .contains(
            new WordRoundPlayer("Anna", Team.RED, 3, 0),
            new WordRoundPlayer("Ben", Team.RED, 0, 0));
  }

  @Test
  void whenAnnaWritesBerlinOverBonnHerFieldStadtSaysBerlin() {
    WordRound round = turnWith("B");
    round = written(round, ANNA, STADT, "Bonn");

    round = written(round, ANNA, STADT, "Berlin");

    assertThat(wordRound.viewFor(round, ANNAS_PHONE).ownSheet()).containsExactly("Berlin", "", "");
  }

  @Test
  void whileWritingEveryPlayerOfTheRoundMaySuggestButNobodyMayBuzzOrAnswer() {
    WordRound round = turnWith("B");

    assertThat(wordRound.allows(round, ANNA, RoundAction.SUGGEST)).isTrue();
    assertThat(wordRound.allows(round, DIRK, RoundAction.SUGGEST)).isTrue();
    assertThat(wordRound.allows(round, new Nickname("Fritz"), RoundAction.SUGGEST)).isFalse();
    assertThat(wordRound.allows(round, ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(wordRound.allows(round, ANNA, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void parisForStadtInTheTurnWithBIsRejectedAndAnnasFieldStaysAsItWas() {
    WordRound round = turnWith("B");

    assertThatThrownBy(() -> checked(round, ANNA, new RoundInput("Paris", STADT)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das Wort muss mit B beginnen.");
    assertThat(wordRound.viewFor(round, ANNAS_PHONE).ownSheet()).containsExactly("", "", "");
  }

  @Test
  void dieElbeIsAcceptedForFlussInTheTurnWithEAndOesterreichForLandInTheTurnWithO() {
    WordRound turnWithE = turnWith("E");
    WordRound turnWithO = turnWith("O");

    assertThatCode(() -> checked(turnWithE, ANNA, new RoundInput("Die Elbe", FLUSS)))
        .doesNotThrowAnyException();
    assertThatCode(() -> checked(turnWithO, ANNA, new RoundInput("Österreich", LAND)))
        .doesNotThrowAnyException();
  }

  @Test
  void aWordOf41CharactersIsRejectedAsTooLongButOneOf40IsAccepted() {
    WordRound round = turnWith("B");

    assertThatThrownBy(() -> checked(round, ANNA, new RoundInput("B" + "a".repeat(40), STADT)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Antwort ist zu lang.");
    assertThatCode(() -> checked(round, ANNA, new RoundInput("B" + "a".repeat(39), STADT)))
        .doesNotThrowAnyException();
  }

  @Test
  void aCategoryNumberOutsideTheCategoriesOfTheRoundIsRejected() {
    WordRound round = turnWith("B");

    assertThatThrownBy(() -> checked(round, ANNA, new RoundInput("Berlin", 3)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Kategorie gibt es nicht.");
    assertThatThrownBy(() -> checked(round, ANNA, new RoundInput("Berlin", -1)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diese Kategorie gibt es nicht.");
  }

  @Test
  void whenCarlaStopsWith50SecondsLeftEveryoneSeesStoppCarlaAnd10SecondsLeft() {
    WordRound round = carlaHasFilledAllFields(turnWith("B"));

    RoundStep<WordRound> step = acted(round, CARLA, STOPP, 40);

    assertThat(wordRound.timeLimit(step.state()))
        .contains(new TimeLimit(ROUND_START, ROUND_START.plusSeconds(50)));
    assertThat(wordRound.viewFor(step.state(), new Viewer.Spectator()).stoppedBy())
        .isEqualTo("Carla");
    assertThat(step.effects()).containsExactly(new ForEveryone(new WordRoundStopped("Carla")));
  }

  @Test
  void whenCarlaStopsWith4SecondsLeftWritingStillEndsAfter4Seconds() {
    WordRound round = carlaHasFilledAllFields(turnWith("B"));

    RoundStep<WordRound> step = acted(round, CARLA, STOPP, 86);

    assertThat(wordRound.timeLimit(step.state()))
        .contains(new TimeLimit(ROUND_START, ROUND_START.plusSeconds(90)));
  }

  @Test
  void annaWithFlussStillEmptyCannotStop() {
    WordRound round = turnWith("B");
    round = written(round, ANNA, STADT, "Berlin");
    WordRound annaWithoutFluss = written(round, ANNA, LAND, "Belgien");

    assertThatThrownBy(() -> checked(annaWithoutFluss, ANNA, STOPP))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Fülle erst alle Felder aus.");
  }

  @Test
  void afterCarlasStoppAnnasStoppIsRejectedAndTheTimeLeftStaysAsItWas() {
    WordRound round = carlaHasFilledAllFields(turnWith("B"));
    round = written(round, ANNA, STADT, "Berlin");
    round = written(round, ANNA, LAND, "Belgien");
    round = written(round, ANNA, FLUSS, "Bode");
    WordRound stopped = acted(round, CARLA, STOPP, 40).state();

    assertThatThrownBy(() -> checked(stopped, ANNA, STOPP))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Es wurde schon Stopp gedrückt.");
    assertThat(wordRound.timeLimit(stopped))
        .contains(new TimeLimit(ROUND_START, ROUND_START.plusSeconds(50)));
  }

  @Test
  void aTextWithoutCategoryOtherThanStoppIsNotAllowedWhileWriting() {
    WordRound round = carlaHasFilledAllFields(turnWith("B"));

    assertThatThrownBy(() -> checked(round, CARLA, new RoundInput("fertig", null)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das ist gerade nicht erlaubt.");
  }

  @Test
  void aSuggestionWithoutTextIsNotAllowed() {
    WordRound round = turnWith("B");

    assertThatThrownBy(() -> checked(round, ANNA, new RoundInput(null, STADT)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das ist gerade nicht erlaubt.");
  }

  @Test
  void whenAnnaFillsHerSecondFieldEveryoneLearnsThatAnnaHasFilled2FieldsButNotTheWord() {
    WordRound round = written(turnWith("B"), ANNA, STADT, "Berlin");

    RoundStep<WordRound> step = acted(round, ANNA, new RoundInput("Belgien", LAND), 20);

    assertThat(step.effects()).containsExactly(new ForEveryone(new WordRoundFilled("Anna", 2)));
  }

  @Test
  void annasBerlinInSmallLettersStandsInTheTableAsListedOnceWritingEnds() {
    WordRound round = written(turnWith("B"), ANNA, STADT, "berlin");

    round = timeUp(round, 90);

    assertThat(cellsIn(round, STADT))
        .extracting(WordRoundCell::nickname, WordRoundCell::text, WordRoundCell::status)
        .containsExactly(tuple("Anna", "berlin", CheckStatus.LISTED));
    assertThat(wordRound.timeLimit(round))
        .contains(new TimeLimit(ROUND_START.plusSeconds(90), ROUND_START.plusSeconds(130)));
  }

  @Test
  void theTableShowsBerlinAtAnnaAndBenAsTheSameAnswerWith5EachBonnAtCarlaWith10AndLikelyAnswers() {
    WordRound round = turnWithB();

    round = timeUp(round, 90);

    WordRoundRow stadt = wordRound.viewFor(round, ANNAS_PHONE).table().get(STADT);
    assertThat(stadt.cells())
        .extracting(WordRoundCell::nickname, WordRoundCell::text, WordRoundCell::points)
        .containsExactly(
            tuple("Anna", "Berlin", 5), tuple("Ben", "Berlin", 5), tuple("Carla", "Bonn", 10));
    assertThat(stadt.cells().get(0).group()).isEqualTo(stadt.cells().get(1).group());
    assertThat(stadt.cells().get(2).group()).isNotEqualTo(stadt.cells().get(0).group());
    assertThat(stadt.likely()).containsExactly("Bremen", "Bochum", "Bielefeld");
  }

  @Test
  void bensPhoneMarksOnlyHisOwnBerlinAsHisOwnAndNotAnnasBerlinWithTheSameText() {
    WordRound round = timeUp(turnWithB(), 90);

    assertThat(
            wordRound.viewFor(round, new Viewer.Player(BEN, Team.RED)).table().get(STADT).cells())
        .extracting(WordRoundCell::nickname, WordRoundCell::text, WordRoundCell::own)
        .containsExactly(
            tuple("Anna", "Berlin", false),
            tuple("Ben", "Berlin", true),
            tuple("Carla", "Bonn", false));
  }

  @Test
  void theMainScreenMarksNoFieldAsItsOwn() {
    WordRound round = timeUp(turnWithB(), 90);

    assertThat(wordRound.viewFor(round, new Viewer.Spectator()).table())
        .flatExtracting(WordRoundRow::cells)
        .extracting(WordRoundCell::own)
        .isNotEmpty()
        .containsOnly(false);
  }

  @Test
  void whenWritingEndsEveryoneLearnsThatTheAnswersOfBAreRevealed() {
    RoundStep<WordRound> step =
        wordRound.handle(turnWithB(), new TimeUp(ROUND_START.plusSeconds(90)));

    assertThat(step.effects()).containsExactly(new ForEveryone(new WordRoundRevealed("B")));
  }

  @Test
  void bensBrasileinIsListedAsTheSameAnswerAsBrasilienAndDirksUnknownBeverCounts() {
    WordRound round = turnWith("B");
    round = written(round, ANNA, LAND, "Brasilien");
    round = written(round, BEN, LAND, "Brasilein");
    round = written(round, DIRK, FLUSS, "Bever");

    round = timeUp(round, 90);

    assertThat(cellsIn(round, LAND))
        .extracting(WordRoundCell::status, WordRoundCell::group, WordRoundCell::points)
        .containsExactly(tuple(CheckStatus.LISTED, 1, 5), tuple(CheckStatus.LISTED, 1, 5));
    assertThat(cellsIn(round, FLUSS))
        .extracting(WordRoundCell::nickname, WordRoundCell::status, WordRoundCell::points)
        .containsExactly(tuple("Dirk", CheckStatus.UNKNOWN, 20));
  }

  @Test
  void whenBenChallengesDirksUnknownBeverAllDevicesShowItChallengedWith0To1() {
    WordRound round = checkingWithBever();
    assertThat(wordRound.allows(round, BEN, RoundAction.SUGGEST)).isTrue();

    RoundStep<WordRound> step = acted(round, BEN, new RoundInput("nein", bever(round)), 100);

    assertThat(cellsIn(step.state(), FLUSS))
        .filteredOn(cell -> cell.nickname().equals("Dirk"))
        .extracting(WordRoundCell::status, WordRoundCell::valid, WordRoundCell::invalid)
        .containsExactly(tuple(CheckStatus.CHALLENGED, 0, 1));
    assertThat(step.effects())
        .containsExactly(new ForEveryone(new WordRoundChallenged(bever(round))));
  }

  @Test
  void whenBenChallengesAndAnnaVotesInvalidAndCarlaValidDirksBeverIsRejected2To1With0Points() {
    WordRound round = checkingWithBever();
    int bever = bever(round);
    round = acted(round, BEN, new RoundInput("nein", bever), 100).state();
    round = acted(round, ANNA, new RoundInput("nein", bever), 101).state();

    RoundStep<WordRound> step = acted(round, CARLA, new RoundInput("ja", bever), 102);

    assertThat(cellsIn(step.state(), FLUSS))
        .filteredOn(cell -> cell.nickname().equals("Dirk"))
        .extracting(
            WordRoundCell::status,
            WordRoundCell::valid,
            WordRoundCell::invalid,
            WordRoundCell::points)
        .containsExactly(tuple(CheckStatus.REJECTED, 1, 2, 0));
    assertThat(step.effects())
        .containsExactly(new ForEveryone(new WordRoundDecided(bever, "Dirk", false)));
  }

  @Test
  void whenBenChallengesCarlaVotesValidAndTheTimeRunsOutWithoutAnnaDirksBeverIsAccepted1To1() {
    WordRound round = checkingWithBever();
    int bever = bever(round);
    round = acted(round, BEN, new RoundInput("nein", bever), 100).state();
    round = acted(round, CARLA, new RoundInput("ja", bever), 101).state();

    round = timeUp(round, 130);

    assertThat(cellsIn(round, FLUSS))
        .filteredOn(cell -> cell.nickname().equals("Dirk"))
        .extracting(WordRoundCell::status, WordRoundCell::valid, WordRoundCell::invalid)
        .containsExactly(tuple(CheckStatus.ACCEPTED, 1, 1));
  }

  @Test
  void whenTheTimeRunsOutWithoutAnyoneElseVotingDirksChallengedBeverIsRejected1To0() {
    WordRound round = checkingWithBever();
    round = acted(round, BEN, new RoundInput("nein", bever(round)), 100).state();

    RoundStep<WordRound> step = wordRound.handle(round, new TimeUp(ROUND_START.plusSeconds(130)));

    assertThat(cellsIn(step.state(), FLUSS))
        .filteredOn(cell -> cell.nickname().equals("Dirk"))
        .extracting(WordRoundCell::status, WordRoundCell::valid, WordRoundCell::invalid)
        .containsExactly(tuple(CheckStatus.REJECTED, 0, 1));
    assertThat(step.effects())
        .contains(new ForEveryone(new WordRoundDecided(bever(round), "Dirk", false)));
  }

  @Test
  void bensChallengeOfAnnasListedBerlinIsRejected() {
    WordRound round = checkingWithBever();

    assertThatThrownBy(() -> checked(round, BEN, new RoundInput("nein", berlinOfAnna(round))))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Wort steht in der Wortliste.");
  }

  @Test
  void aVoteOnAFieldNumberThatDoesNotExistIsRejected() {
    WordRound round = checkingWithBever();

    assertThatThrownBy(() -> checked(round, BEN, new RoundInput("nein", 99)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Feld gibt es nicht.");
    assertThatThrownBy(() -> checked(round, BEN, new RoundInput("ja", -1)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Feld gibt es nicht.");
  }

  @Test
  void dirksVoteOnHisOwnChallengedBeverIsRejected() {
    WordRound unchallenged = checkingWithBever();
    int bever = bever(unchallenged);
    WordRound round = acted(unchallenged, BEN, new RoundInput("nein", bever), 100).state();

    assertThatThrownBy(() -> checked(round, DIRK, new RoundInput("ja", bever)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Über deine eigene Antwort stimmst du nicht ab.");
  }

  @Test
  void afterAnnaVotedInvalidOnDirksBeverHerSecondVoteValidIsRejectedAndHerVoteStays() {
    WordRound unchallenged = checkingWithBever();
    int bever = bever(unchallenged);
    WordRound challenged = acted(unchallenged, BEN, new RoundInput("nein", bever), 100).state();
    WordRound round = acted(challenged, ANNA, new RoundInput("nein", bever), 101).state();

    assertThatThrownBy(() -> checked(round, ANNA, new RoundInput("ja", bever)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das geht bei diesem Feld nicht.");
    assertThat(cellsIn(round, FLUSS))
        .filteredOn(cell -> cell.nickname().equals("Dirk"))
        .extracting(WordRoundCell::valid, WordRoundCell::invalid)
        .containsExactly(tuple(0, 2));
  }

  @Test
  void aValidVoteOnAnUnchallengedFieldIsRejected() {
    WordRound round = checkingWithBever();

    assertThatThrownBy(() -> checked(round, BEN, new RoundInput("ja", bever(round))))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das geht bei diesem Feld nicht.");
  }

  @Test
  void aTextOtherThanJaNeinOrFertigIsNotAllowedWhileChecking() {
    WordRound round = checkingWithBever();

    assertThatThrownBy(() -> checked(round, BEN, new RoundInput("vielleicht", bever(round))))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das ist gerade nicht erlaubt.");
    assertThatThrownBy(() -> checked(round, BEN, STOPP))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das ist gerade nicht erlaubt.");
  }

  @Test
  void whenAllFourReportDoneWith30SecondsLeftCheckingEndsAtOnceAndTheTurnScoreAppears() {
    WordRound round = checkingWithBever();
    round = acted(round, ANNA, FERTIG, 100).state();
    round = acted(round, BEN, FERTIG, 100).state();
    round = acted(round, CARLA, FERTIG, 100).state();
    assertThat(wordRound.timeLimit(round))
        .contains(new TimeLimit(ROUND_START.plusSeconds(90), ROUND_START.plusSeconds(130)));

    round = acted(round, DIRK, FERTIG, 100).state();

    assertThat(wordRound.timeLimit(round))
        .contains(new TimeLimit(ROUND_START.plusSeconds(100), ROUND_START.plusSeconds(108)));
    assertThat(wordRound.viewFor(round, ANNAS_PHONE).phase()).isEqualTo("showing");
  }

  @Test
  void anInputWithoutTextOrWithoutACategoryOrWhileTheScoreIsShownIsRejected() {
    WordRound writing = turnWithB();
    assertThatThrownBy(() -> checked(writing, ANNA, new RoundInput(null, STADT)))
        .hasMessage("Das ist gerade nicht erlaubt.");
    assertThatThrownBy(() -> checked(writing, ANNA, new RoundInput("Berlin", null)))
        .hasMessage("Das ist gerade nicht erlaubt.");

    WordRound showing = checkingWithBever();
    for (Nickname player : List.of(ANNA, BEN, CARLA, DIRK)) {
      showing = acted(showing, player, FERTIG, 100).state();
    }
    assertThat(wordRound.viewFor(showing, ANNAS_PHONE).phase()).isEqualTo("showing");
    WordRound shown = showing;
    for (RoundInput input : List.of(FERTIG, STOPP, new RoundInput("Bonn", STADT))) {
      assertThatThrownBy(() -> checked(shown, ANNA, input))
          .hasMessage("Das ist gerade nicht erlaubt.");
    }
  }

  @Test
  void whenEveryoneIsDoneButCarlaHasNotVotedOnDirksBeverHerVoteDecidesAndEndsChecking() {
    WordRound round = checkingWithBever();
    int bever = bever(round);
    round = acted(round, BEN, new RoundInput("nein", bever), 95).state();
    round = acted(round, ANNA, new RoundInput("nein", bever), 96).state();
    for (Nickname player : List.of(ANNA, BEN, CARLA, DIRK)) {
      round = acted(round, player, FERTIG, 97).state();
    }
    assertThat(wordRound.viewFor(round, ANNAS_PHONE).phase()).isEqualTo("checking");

    RoundStep<WordRound> step = acted(round, CARLA, new RoundInput("ja", bever), 100);

    assertThat(wordRound.viewFor(step.state(), ANNAS_PHONE).phase()).isEqualTo("showing");
    assertThat(step.effects())
        .contains(new ForEveryone(new WordRoundDecided(bever, "Dirk", false)));
  }

  @Test
  void
      eightSecondsAfterTheScoreOfTheFirstOf3TurnsTheSecondBeginsWithANewLetterAndTheSameCategories() {
    WordRound round = timeUp(timeUp(turnWithB(), 90), 130);
    assertThat(wordRound.timeLimit(round))
        .contains(new TimeLimit(ROUND_START.plusSeconds(130), ROUND_START.plusSeconds(138)));

    round = timeUp(round, 138);

    WordRoundView view = wordRound.viewFor(round, ANNAS_PHONE);
    assertThat(view.turnNumber()).isEqualTo(2);
    assertThat(view.turnCount()).isEqualTo(3);
    assertThat(view.letter()).isNotEqualTo("B");
    assertThat(view.categories()).containsExactly("Stadt", "Land", "Fluss");
    assertThat(view.ownSheet()).containsExactly("", "", "");
    assertThat(wordRound.timeLimit(round))
        .contains(new TimeLimit(ROUND_START.plusSeconds(138), ROUND_START.plusSeconds(228)));
  }

  @Test
  void aRoundOf5TurnsWhoseCategoriesFitOnly2LettersPlays2TurnsAndEndsEightSecondsAfterTheLast() {
    catalog.offers(
        category(
            "slf-kl-stadt",
            "Stadt",
            letter("B", "Berlin", "Bonn", "Bremen"),
            letter("F", "Fulda", "Fürth", "Freiburg")),
        category(
            "slf-kl-land",
            "Land",
            letter("B", "Belgien", "Brasilien", "Bulgarien"),
            letter("F", "Frankreich", "Finnland", "Fidschi")),
        category(
            "slf-kl-fluss",
            "Fluss",
            letter("B", "Bode", "Bober", "Brahmaputra"),
            letter("F", "Fulda", "Fils", "Fränkische Saale")));
    WordRound round = wordRound.start(new WordRoundSettings(5, 3, null, null, 90, 40), START);
    assertThat(wordRound.viewFor(round, ANNAS_PHONE).turnCount()).isEqualTo(2);

    round = timeUp(timeUp(timeUp(round, 90), 130), 138);
    round = timeUp(timeUp(round, 228), 268);
    assertThat(wordRound.pointsOnceOver(round)).isEmpty();

    round = timeUp(round, 276);

    assertThat(wordRound.pointsOnceOver(round)).isPresent();
    assertThat(wordRound.timeLimit(round)).isEmpty();
  }

  @Test
  void whenCheckingTheTurnWithBEndsWithoutVotesAnnaHas10Ben15Carla35Dirk10AndRed13Blue23() {
    RoundStep<WordRound> step =
        wordRound.handle(timeUp(turnWithB(), 90), new TimeUp(ROUND_START.plusSeconds(130)));

    WordRoundView view = wordRound.viewFor(step.state(), new Viewer.Spectator());
    assertThat(view.players())
        .extracting(WordRoundPlayer::nickname, WordRoundPlayer::points)
        .containsExactly(
            tuple("Anna", 10), tuple("Ben", 15), tuple("Carla", 35), tuple("Dirk", 10));
    assertThat(view.turnPoints()).isEqualTo(Map.of(Team.RED, 13, Team.BLUE, 23));
    assertThat(step.effects())
        .containsExactly(new ForEveryone(new WordRoundScored(Map.of(Team.RED, 13, Team.BLUE, 23))));
  }

  @Test
  void aRoundOf2TurnsGivesTheSumOfItsTurnsOnceItIsOver() {
    catalog.offers(stadtLandFluss());
    WordRound round = wordRound.start(new WordRoundSettings(2, 3, null, null, 90, 40), START);
    round = written(round, ANNA, STADT, "Berlin");
    round = written(round, CARLA, STADT, "Bonn");
    round = timeUp(timeUp(timeUp(round, 90), 130), 138);
    round = written(round, ANNA, STADT, "Oslo");

    round = timeUp(timeUp(timeUp(round, 228), 268), 276);

    assertThat(wordRound.pointsOnceOver(round)).contains(Map.of(Team.RED, 15, Team.BLUE, 5));
  }

  @Test
  void whenTheSecondOf3TurnsBeginsTheViewShowsThePointsOfTheFirstButTheRoundIsNotOver() {
    WordRound round = timeUp(timeUp(timeUp(turnWithB(), 90), 130), 138);

    assertThat(wordRound.viewFor(round, ANNAS_PHONE).roundPoints())
        .isEqualTo(Map.of(Team.RED, 13, Team.BLUE, 23));
    assertThat(wordRound.pointsOnceOver(round)).isEmpty();
  }

  @Test
  void whileCheckingTheViewShowsTheProvisionalTurnPointsAndRescoresWhenBeverIsRejected() {
    WordRound round = checkingWithBever();
    assertThat(wordRound.viewFor(round, ANNAS_PHONE).players())
        .extracting(WordRoundPlayer::points)
        .containsExactly(10, 15, 25, 20);
    assertThat(wordRound.viewFor(round, ANNAS_PHONE).turnPoints())
        .isEqualTo(Map.of(Team.RED, 13, Team.BLUE, 23));

    int bever = bever(round);
    round = acted(round, BEN, new RoundInput("nein", bever), 100).state();
    round = acted(round, ANNA, new RoundInput("nein", bever), 101).state();
    round = acted(round, CARLA, new RoundInput("nein", bever), 102).state();

    assertThat(wordRound.viewFor(round, ANNAS_PHONE).players())
        .extracting(WordRoundPlayer::points)
        .containsExactly(10, 15, 35, 10);
  }

  @Test
  void annasFrankfurtAmMainAndCarlasFrankfurtInTheTurnWithFCountAsTheSameAnswerWith5Each() {
    Letter stadtF =
        new Letter(
            "F",
            "leicht",
            List.of(
                new WordEntry("slf-kl-stadt-0132", "Frankfurt am Main", List.of("Frankfurt"), true),
                new WordEntry("slf-kl-stadt-0141", "Frankfurt (Oder)", List.of(), false),
                new WordEntry("slf-kl-stadt-0149", "Fulda", List.of(), false)));
    catalog.offers(
        category("slf-kl-stadt", "Stadt", stadtF),
        category("slf-kl-land", "Land", letter("F", "Frankreich", "Finnland", "Fidschi")),
        category("slf-kl-fluss", "Fluss", letter("F", "Fulda", "Fils", "Fränkische Saale")));
    WordRound round = wordRound.start(wordRound.defaultSettings(), START);
    round = written(round, ANNA, STADT, "Frankfurt am Main");
    round = written(round, CARLA, STADT, "frankfurt");

    round = timeUp(round, 90);

    assertThat(cellsIn(round, STADT))
        .extracting(WordRoundCell::group, WordRoundCell::points)
        .containsExactly(tuple(1, 5), tuple(1, 5));
  }

  @Test
  void othersFindNeitherAnnasBerlinNorAWordListEntryNorTheNextLetterButSeeAnnaFilled1Of3() {
    WordRound round = turnWith("B");
    RoundStep<WordRound> step = acted(round, ANNA, new RoundInput("Berlin", STADT), 10);

    for (Viewer other :
        List.of(
            new Viewer.Player(BEN, Team.RED),
            new Viewer.Player(CARLA, Team.BLUE),
            new Viewer.Spectator())) {
      WordRoundView view = wordRound.viewFor(step.state(), other);
      String json = JSON.writeValueAsString(view) + JSON.writeValueAsString(step.effects());
      assertThat(json).doesNotContain("Berlin", "Bremen", "Belgien", "Bode", "letters");
      assertThat(view.letter()).isEqualTo("B");
      assertThat(view.players()).contains(new WordRoundPlayer("Anna", Team.RED, 1, 0));
    }
  }

  @Test
  void othersSeeAnnasVoteOnDirksBeverOnlyAsACountWhileAnnaSeesHerOwnVote() {
    WordRound unchallenged = checkingWithBever();
    int bever = bever(unchallenged);
    WordRound challenged = acted(unchallenged, BEN, new RoundInput("nein", bever), 100).state();
    WordRound round = acted(challenged, ANNA, new RoundInput("nein", bever), 101).state();

    for (Viewer other :
        List.of(
            new Viewer.Player(BEN, Team.RED),
            new Viewer.Player(CARLA, Team.BLUE),
            new Viewer.Player(DIRK, Team.BLUE),
            new Viewer.Spectator())) {
      WordRoundView view = wordRound.viewFor(round, other);
      assertThat(JSON.writeValueAsString(view)).doesNotContain("voter");
      assertThat(view.table().get(FLUSS).cells())
          .filteredOn(cell -> cell.number() == bever)
          .extracting(WordRoundCell::invalid)
          .containsExactly(2);
    }
    assertThat(wordRound.viewFor(round, ANNAS_PHONE).ownVotes())
        .containsExactly(new WordRoundVote(bever, false));
    assertThat(wordRound.viewFor(round, new Viewer.Player(CARLA, Team.BLUE)).ownVotes()).isEmpty();
    assertThat(wordRound.viewFor(round, new Viewer.Spectator()).ownVotes()).isEmpty();
  }

  @Test
  void everyoneSeesThatAnnaReportedDone() {
    WordRound round = acted(checkingWithBever(), ANNA, FERTIG, 100).state();

    assertThat(wordRound.viewFor(round, new Viewer.Spectator()).done()).containsExactly("Anna");
  }

  @Test
  void whileTheTurnScoreIsShownNobodyMaySuggest() {
    WordRound round = timeUp(timeUp(turnWithB(), 90), 130);

    assertThat(wordRound.allows(round, ANNA, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void aRoundWithAChallengeAndADoneReportReadsBackFromJsonAsItWasSaved() {
    WordRound unchallenged = checkingWithBever();
    WordRound round =
        acted(unchallenged, BEN, new RoundInput("nein", bever(unchallenged)), 100).state();
    round = acted(round, ANNA, FERTIG, 101).state();

    WordRound readBack = JSON.readValue(JSON.writeValueAsString(round), wordRound.stateType());

    assertThat(readBack).isEqualTo(round);
  }

  @Test
  void aRoundWhileWritingAfterStoppReadsBackFromJsonAsItWasSaved() {
    WordRound round = acted(carlaHasFilledAllFields(turnWith("B")), CARLA, STOPP, 40).state();

    WordRound readBack = JSON.readValue(JSON.writeValueAsString(round), wordRound.stateType());

    assertThat(readBack).isEqualTo(round);
  }

  @Test
  void anEntryOf2TurnsAnd4CategoriesFromEssenTrinkenWith120And60SecondsIsPlayedExactlyLikeThat() {
    catalog.offers(
        category("slf-et-obst", "Obst", letter("B", "Banane", "Birne", "Brombeere")),
        category("slf-et-gemuese", "Gemüse", letter("B", "Bohne", "Brokkoli", "Blumenkohl")),
        category("slf-et-getraenk", "Getränk", letter("B", "Bier", "Buttermilch", "Bowle")),
        category("slf-et-gericht", "Gericht", letter("B", "Bratwurst", "Burger", "Borschtsch")),
        category("slf-et-gewuerz", "Gewürz", letter("B", "Basilikum", "Bärlauch", "Beifuß")));

    WordRound round =
        wordRound.start(
            new WordRoundSettings(2, 4, "essen-trinken", "Essen & Trinken", 120, 60), START);
    assertThat(wordRound.timeLimit(round))
        .contains(new TimeLimit(ROUND_START, ROUND_START.plusSeconds(120)));
    round = timeUp(round, 120);

    assertThat(catalog.pickedPack).contains("essen-trinken");
    assertThat(wordRound.viewFor(round, ANNAS_PHONE).categories())
        .containsExactly("Obst", "Gemüse", "Getränk", "Gericht");
    assertThat(wordRound.timeLimit(round))
        .contains(new TimeLimit(ROUND_START.plusSeconds(120), ROUND_START.plusSeconds(180)));
  }

  @Test
  void whenDirkIsRemovedWhileWritingHisSheetIsDiscardedAndHeMayNoLongerSuggest() {
    WordRound round = turnWithB();

    round = left(round, DIRK, 50);

    assertThat(wordRound.allows(round, DIRK, RoundAction.SUGGEST)).isFalse();
    assertThat(wordRound.viewFor(round, ANNAS_PHONE).players())
        .extracting(WordRoundPlayer::nickname)
        .containsExactly("Anna", "Ben", "Carla");
    assertThat(cellsIn(timeUp(round, 90), LAND))
        .extracting(WordRoundCell::nickname)
        .containsExactly("Anna", "Ben", "Carla");
  }

  @Test
  void whenDirkIsRemovedWhileCheckingHisFieldsAndTheVoteOnHisBeverEndAndCarlasBonnBrings10() {
    WordRound round = turnWith("B");
    round = written(round, ANNA, STADT, "Berlin");
    round = written(round, BEN, STADT, "Berlin");
    round = written(round, CARLA, STADT, "Bonn");
    round = written(round, DIRK, STADT, "Bonn");
    round = written(round, DIRK, FLUSS, "Bever");
    round = timeUp(round, 90);
    round = acted(round, BEN, new RoundInput("nein", bever(round)), 95).state();
    assertThat(cellsIn(round, STADT))
        .filteredOn(cell -> cell.nickname().equals("Carla"))
        .extracting(WordRoundCell::points)
        .containsExactly(5);

    round = left(round, DIRK, 100);

    WordRoundView view = wordRound.viewFor(round, new Viewer.Spectator());
    assertThat(view.table())
        .flatExtracting(WordRoundRow::cells)
        .extracting(WordRoundCell::nickname)
        .doesNotContain("Dirk");
    assertThat(view.table().get(FLUSS).cells()).isEmpty();
    assertThat(cellsIn(round, STADT))
        .extracting(WordRoundCell::nickname, WordRoundCell::points)
        .containsExactly(tuple("Anna", 5), tuple("Ben", 5), tuple("Carla", 10));
    assertThat(view.turnPoints()).isEqualTo(Map.of(Team.RED, 5, Team.BLUE, 10));
  }

  @Test
  void whenDirkIsRemovedHisVoteOnCarlasChallengedBeverNoLongerCounts() {
    WordRound round = timeUp(written(turnWith("B"), CARLA, FLUSS, "Bever"), 90);
    int bever = cellsIn(round, FLUSS).getFirst().number();
    round = acted(round, BEN, new RoundInput("nein", bever), 95).state();
    round = acted(round, DIRK, new RoundInput("ja", bever), 96).state();

    round = left(round, DIRK, 100);

    assertThat(cellsIn(round, FLUSS))
        .extracting(WordRoundCell::status, WordRoundCell::valid, WordRoundCell::invalid)
        .containsExactly(tuple(CheckStatus.CHALLENGED, 0, 1));
  }

  @Test
  void whenBenWhoAloneChallengedCarlasBeverIsRemovedTheChallengeEndsAndBeverIsUnknownAgain() {
    WordRound round = timeUp(written(turnWith("B"), CARLA, FLUSS, "Bever"), 90);
    int bever = cellsIn(round, FLUSS).getFirst().number();
    round = acted(round, BEN, new RoundInput("nein", bever), 95).state();

    round = left(round, BEN, 100);

    assertThat(cellsIn(round, FLUSS))
        .extracting(WordRoundCell::status, WordRoundCell::valid, WordRoundCell::invalid)
        .containsExactly(tuple(CheckStatus.UNKNOWN, 0, 0));
  }

  @Test
  void whenDirkWhoHasNotVotedIsRemovedTheVoteOnCarlasBeverIsDecidedByTheOthers() {
    WordRound round = timeUp(written(turnWith("B"), CARLA, FLUSS, "Bever"), 90);
    int bever = cellsIn(round, FLUSS).getFirst().number();
    round = acted(round, BEN, new RoundInput("nein", bever), 95).state();
    round = acted(round, ANNA, new RoundInput("nein", bever), 96).state();

    RoundStep<WordRound> step =
        wordRound.handle(round, new PlayerLeft(DIRK, ROUND_START.plusSeconds(100)));

    assertThat(cellsIn(step.state(), FLUSS))
        .extracting(WordRoundCell::status, WordRoundCell::points)
        .containsExactly(tuple(CheckStatus.REJECTED, 0));
    assertThat(step.effects())
        .containsExactly(new ForEveryone(new WordRoundDecided(bever, "Carla", false)));
  }

  @Test
  void whenEveryoneButDirkIsDoneWithoutOpenVoteRemovingDirkEndsCheckingAtOnce() {
    WordRound round = checkingWithBever();
    for (Nickname player : List.of(ANNA, BEN, CARLA)) {
      round = acted(round, player, FERTIG, 95).state();
    }

    RoundStep<WordRound> step =
        wordRound.handle(round, new PlayerLeft(DIRK, ROUND_START.plusSeconds(100)));

    assertThat(wordRound.viewFor(step.state(), ANNAS_PHONE).phase()).isEqualTo("showing");
    assertThat(wordRound.timeLimit(step.state()))
        .contains(new TimeLimit(ROUND_START.plusSeconds(100), ROUND_START.plusSeconds(108)));
    assertThat(step.effects())
        .containsExactly(new ForEveryone(new WordRoundScored(Map.of(Team.RED, 13, Team.BLUE, 35))));
  }

  @Test
  void whenDirkIsRemovedWhileTheTurnScoreIsShownTheScoreStaysAndHeNoLongerPlaysTheNextTurn() {
    WordRound round = timeUp(timeUp(turnWithB(), 90), 130);

    round = left(round, DIRK, 132);

    WordRoundView showing = wordRound.viewFor(round, ANNAS_PHONE);
    assertThat(showing.turnPoints()).isEqualTo(Map.of(Team.RED, 13, Team.BLUE, 23));
    assertThat(showing.table().get(LAND).cells())
        .extracting(WordRoundCell::nickname)
        .contains("Dirk");
    round = timeUp(round, 138);
    assertThat(wordRound.allows(round, DIRK, RoundAction.SUGGEST)).isFalse();
    assertThat(wordRound.viewFor(round, ANNAS_PHONE).players())
        .extracting(WordRoundPlayer::nickname)
        .containsExactly("Anna", "Ben", "Carla");
  }

  @Test
  void aRoundWithARemovedPlayerReadsBackFromJsonAndPlaysOnWithTheSameValues() {
    WordRound unchallenged = checkingWithBever();
    WordRound round =
        acted(unchallenged, BEN, new RoundInput("nein", bever(unchallenged)), 95).state();
    round = left(round, CARLA, 100);

    WordRound readBack = JSON.readValue(JSON.writeValueAsString(round), wordRound.stateType());

    assertThat(readBack).isEqualTo(round);
    assertThat(timeUp(readBack, 130)).isEqualTo(timeUp(round, 130));
    assertThat(wordRound.allows(readBack, CARLA, RoundAction.SUGGEST)).isFalse();
  }

  private int berlinOfAnna(WordRound round) {
    return cellsIn(round, STADT).getFirst().number();
  }

  private WordRound checkingWithBever() {
    return timeUp(written(turnWithB(), DIRK, FLUSS, "Bever"), 90);
  }

  private int bever(WordRound round) {
    return cellsIn(round, FLUSS).stream()
        .filter(cell -> cell.nickname().equals("Dirk"))
        .findFirst()
        .orElseThrow()
        .number();
  }

  private WordRound turnWithB() {
    WordRound round = turnWith("B");
    round = written(round, ANNA, STADT, "Berlin");
    round = written(round, BEN, STADT, "Berlin");
    round = written(round, CARLA, STADT, "Bonn");
    round = written(round, ANNA, LAND, "Belgien");
    round = written(round, BEN, LAND, "Brasilien");
    round = written(round, CARLA, LAND, "Belgien");
    round = written(round, DIRK, LAND, "Bulgarien");
    return written(round, CARLA, FLUSS, "Bode");
  }

  private WordRound timeUp(WordRound round, int second) {
    return wordRound.handle(round, new TimeUp(ROUND_START.plusSeconds(second))).state();
  }

  private WordRound left(WordRound round, Nickname player, int second) {
    return wordRound.handle(round, new PlayerLeft(player, ROUND_START.plusSeconds(second))).state();
  }

  private List<WordRoundCell> cellsIn(WordRound round, int category) {
    return wordRound.viewFor(round, new Viewer.Spectator()).table().get(category).cells();
  }

  private WordRound carlaHasFilledAllFields(WordRound round) {
    round = written(round, CARLA, STADT, "Bonn");
    round = written(round, CARLA, LAND, "Belgien");
    return written(round, CARLA, FLUSS, "Bode");
  }

  private void checked(WordRound round, Nickname player, RoundInput input) {
    wordRound.checkInput(round, player, RoundAction.SUGGEST, input);
  }

  private WordRound turnWith(String letter) {
    catalog.offers(stadtLandFluss());
    return LongStream.rangeClosed(1, 100)
        .mapToObj(seed ->
            wordRound.start(
                wordRound.defaultSettings(), new RoundStart(START.teams(), ROUND_START, seed)))
        .filter(round -> letter.equals(wordRound.viewFor(round, ANNAS_PHONE).letter()))
        .findFirst()
        .orElseThrow();
  }

  private WordRound written(WordRound round, Nickname player, int category, String word) {
    return acted(round, player, new RoundInput(word, category), 10).state();
  }

  private RoundStep<WordRound> acted(
      WordRound round, Nickname player, RoundInput input, int second) {
    return wordRound.handle(
        round,
        new PlayerActed(player, RoundAction.SUGGEST, input, ROUND_START.plusSeconds(second)));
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
