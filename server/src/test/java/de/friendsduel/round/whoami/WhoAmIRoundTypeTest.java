package de.friendsduel.round.whoami;

import static org.assertj.core.api.Assertions.assertThat;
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
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.whoami.WhoAmIChoices.WhoAmIChoicePack;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIAnswered;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIAsked;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIGuessed;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIMissed;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIRevealed;
import de.friendsduel.round.whoami.WhoAmIEffect.WhoAmIVoted;
import de.friendsduel.round.whoami.WhoAmIView.WhoAmILastResult;
import de.friendsduel.round.whoami.WhoAmIView.WhoAmIPlayerView;
import de.friendsduel.round.whoami.WhoAmIView.WhoAmIReveal;
import de.friendsduel.round.whoami.WhoAmIView.WhoAmIRevealedTerm;
import de.friendsduel.round.whoami.WhoAmIView.WhoAmITurn;
import de.friendsduel.whoami.WhoAmIPack;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.json.JsonMapper;

class WhoAmIRoundTypeTest {

  private static final Duration REVEAL = Duration.ofSeconds(15);
  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant ROUND_START = Instant.parse("2026-12-18T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Map<Team, List<Nickname>> FOUR_PLAYERS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final RoundStart START = new RoundStart(FOUR_PLAYERS, ROUND_START, 1);
  private static final Viewer ANNA_VIEWING = new Viewer.Player(ANNA, Team.RED);
  private static final Viewer BEN_VIEWING = new Viewer.Player(BEN, Team.RED);
  private static final Viewer DIRK_VIEWING = new Viewer.Player(DIRK, Team.BLUE);
  private static final Viewer SPECTATOR = new Viewer.Spectator();
  private static final Viewer FRITZ = new Viewer.Player(new Nickname("Fritz"), Team.RED);

  private final PlannedWhoAmICatalog catalog = new PlannedWhoAmICatalog();
  private final WhoAmIRoundType whoAmI = new WhoAmIRoundType(catalog, BotMind.NONE);

  @Test
  void whoAmIIsOfferedWhileTheCatalogNamesAPackWithSelectableTerms() {
    catalog.names(new WhoAmIPack("tiere", "Tierreich", 190));

    assertThat(whoAmI.offered()).isTrue();
  }

  @Test
  void whoAmIIsNotOfferedWhileNoTermIsSelectable() {
    catalog.names(new WhoAmIPack("tiere", "Tierreich", 0));

    assertThat(whoAmI.offered()).isFalse();
  }

  @Test
  void aNewEntryStartsWithAllPacks5Questions60SecondsPerTurn20ToVote15MinutesAnd5Plus3Points() {
    assertThat(whoAmI.defaultSettings())
        .isEqualTo(new WhoAmISettings(null, null, 5, 60, 20, 15, 5, 3));
  }

  @Test
  void eachPlayersViewNamesThatPlayerAndNoOtherViewNamesAnyone() {
    WhoAmI round = annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster();

    assertThat(whoAmI.viewFor(round, BEN_VIEWING).you()).isEqualTo("Ben");
    assertThat(whoAmI.viewFor(round, SPECTATOR).you()).isNull();
    assertThat(whoAmI.viewFor(round, FRITZ).you()).isNull();
  }

  @Test
  void aPackTheCatalogDoesNotKnowIsRejected() {
    catalog.names(new WhoAmIPack("tiere", "Tierreich", 190));

    assertThatThrownBy(
            () -> whoAmI.checkSettings(new WhoAmISettings("kochen", "Kochen", 5, 60, 20, 15, 5, 3)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es im Katalog nicht.");
  }

  @Test
  void aPackWhoseNameDoesNotMatchTheCatalogIsRejected() {
    catalog.names(new WhoAmIPack("tiere", "Tierreich", 190));

    assertThatThrownBy(
            () -> whoAmI.checkSettings(new WhoAmISettings("tiere", "Zoo", 5, 60, 20, 15, 5, 3)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es nicht.");
  }

  @Test
  void theChoicesNameEveryPackOfTheCatalogAndMarkThoseWithoutSelectableTerms() {
    catalog.names(
        new WhoAmIPack("promis", "Promis & Stars", 0), new WhoAmIPack("tiere", "Tierreich", 190));

    assertThat(whoAmI.settingsChoices())
        .contains(
            new WhoAmIChoices(
                List.of(
                    new WhoAmIChoicePack("promis", "Promis & Stars", false),
                    new WhoAmIChoicePack("tiere", "Tierreich", true))));
  }

  @Test
  void inARoundOfTierreichAnnaBenCarlaAndDirkEachHaveAnotherTermOfTierreichAllMarkedAsPlayed() {
    catalog.offers(Terms.PINGUIN, Terms.ELEFANT, Terms.GIRAFFE, Terms.EISBAER);

    WhoAmI round =
        whoAmI.start(new WhoAmISettings("tiere", "Tierreich", 5, 60, 20, 15, 5, 3), START);

    assertThat(catalog.pickedPack).contains("tiere");
    assertThat(catalog.pickedCount).isEqualTo(4);
    List<WhoAmIPlayerView> players = whoAmI.viewFor(round, FRITZ).players();
    assertThat(players)
        .extracting(WhoAmIPlayerView::nickname)
        .containsExactlyInAnyOrder("Anna", "Ben", "Carla", "Dirk");
    assertThat(players)
        .extracting(WhoAmIPlayerView::term)
        .containsExactlyInAnyOrder("Pinguin", "Elefant", "Giraffe", "Eisbär");
    assertThat(catalog.markedAsPlayed)
        .containsExactlyInAnyOrder("wer-ti-0096", "wer-ti-0001", "wer-ti-0002", "wer-ti-0003");
  }

  @Test
  void withOnly3SelectableTermsForFourPlayersTheRoundEndsAtOnceWithoutPoints() {
    catalog.offers(Terms.PINGUIN, Terms.ELEFANT, Terms.GIRAFFE);

    WhoAmI round = whoAmI.start(whoAmI.defaultSettings(), START);

    assertThat(whoAmI.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(whoAmI.timeLimit(round)).isEmpty();
    assertThat(catalog.markedAsPlayed).isEmpty();
  }

  @Test
  void whenOnlyAnnaIsConnectedAtTheStartTheRoundEndsAtOnceWithoutPoints() {
    catalog.offers(Terms.ANGELA_MERKEL, Terms.PINGUIN);

    WhoAmI round =
        whoAmI.start(
            whoAmI.defaultSettings(),
            new RoundStart(Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of()), ROUND_START, 1));

    assertThat(whoAmI.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(catalog.markedAsPlayed).isEmpty();
  }

  @Test
  void annaIsAtTurnFirstAndOnlySheMayAnswerFor60Seconds() {
    WhoAmI round = annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster();

    assertThat(whoAmI.allows(round, ANNA, RoundAction.ANSWER)).isTrue();
    assertThat(whoAmI.allows(round, CARLA, RoundAction.ANSWER)).isFalse();
    assertThat(whoAmI.timeLimit(round))
        .contains(new TimeLimit(ROUND_START, ROUND_START.plusSeconds(60)));
  }

  @Test
  void whenAnnaSendsBinIchEineEchtePersonTheVoteOnThatQuestionBeginsAndEveryoneSeesTheQuestion() {
    WhoAmI round = annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster();

    RoundStep<WhoAmI> step = asked(round, ANNA, "Bin ich eine echte Person?", 10);

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(
                new WhoAmIAsked("Anna", WhoAmIKind.TYPED_QUESTION, "Bin ich eine echte Person?")));
    for (Viewer viewer : List.of(BEN_VIEWING, SPECTATOR)) {
      assertThat(whoAmI.viewFor(step.state(), viewer).turn())
          .isEqualTo(
              new WhoAmITurn(
                  "Anna",
                  WhoAmITurnPhase.VOTING,
                  WhoAmIKind.TYPED_QUESTION,
                  "Bin ich eine echte Person?",
                  List.of()));
    }
    assertThat(whoAmI.allows(step.state(), BEN, RoundAction.SUGGEST)).isTrue();
    assertThat(whoAmI.timeLimit(step.state()))
        .contains(new TimeLimit(ROUND_START.plusSeconds(10), ROUND_START.plusSeconds(30)));
  }

  @Test
  void whenBenCarlaAndDirkVoteYesTheVoteEndsAtOnceWithYes3AndCarlaIsAtTurn() {
    WhoAmI round = annasQuestion("Bin ich eine echte Person?");
    round = voted(round, BEN, WhoAmIVote.YES, 12).state();
    round = voted(round, CARLA, WhoAmIVote.YES, 13).state();

    RoundStep<WhoAmI> step = voted(round, DIRK, WhoAmIVote.YES, 14);

    WhoAmIView view = whoAmI.viewFor(step.state(), BEN_VIEWING);
    assertThat(view.histories().get("Anna"))
        .containsExactly(
            new WhoAmIEntry(
                WhoAmIKind.TYPED_QUESTION,
                "Bin ich eine echte Person?",
                WhoAmIAnswer.YES,
                new WhoAmICounts(3, 0, 0),
                null));
    assertThat(view.turn().player()).isEqualTo("Carla");
    assertThat(view.turn().phase()).isEqualTo(WhoAmITurnPhase.ASKING);
    assertThat(whoAmI.timeLimit(step.state())).contains(new TimeLimit(at(14), at(74)));
    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new WhoAmIVoted("Dirk")),
            new ForEveryone(new WhoAmIAnswered("Anna", WhoAmIAnswer.YES)));
  }

  @Test
  void whenTheTimeToVoteRunsOutWithoutDirkAfterBenAndCarlaVotedNoTheAnswerIsNo2() {
    WhoAmI round = annasQuestion("Bin ich ein Tier?");
    round = voted(round, BEN, WhoAmIVote.NO, 12).state();
    round = voted(round, CARLA, WhoAmIVote.NO, 13).state();

    round = whoAmI.handle(round, new TimeUp(at(30))).state();

    assertThat(whoAmI.viewFor(round, BEN_VIEWING).histories().get("Anna"))
        .extracting(WhoAmIEntry::answer, WhoAmIEntry::counts)
        .containsExactly(tuple(WhoAmIAnswer.NO, new WhoAmICounts(0, 2, 0)));
  }

  @Test
  void whenTheTimeToVoteRunsOutWithoutAnyVoteTheAnswerIsUnclearAndTheQuestionIsUsed() {
    WhoAmI round = whoAmI.handle(annasQuestion("Bin ich alt?"), new TimeUp(at(30))).state();

    WhoAmIView view = whoAmI.viewFor(round, BEN_VIEWING);
    assertThat(view.histories().get("Anna"))
        .extracting(WhoAmIEntry::answer)
        .containsExactly(WhoAmIAnswer.UNCLEAR);
    assertThat(playerIn(view, "Anna").questionsUsed()).isEqualTo(1);
    assertThat(playerIn(view, "Anna").questionsLeft()).isEqualTo(4);
  }

  @Test
  void whenAnnaTapsQuestionAskedTheVoteBeginsAndHerHistoryShowsASpokenQuestion() {
    RoundStep<WhoAmI> step =
        whoAmI.handle(
            annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(),
            new PlayerActed(ANNA, RoundAction.ANSWER, new RoundInput(null, 1), at(10)));
    assertThat(whoAmI.viewFor(step.state(), SPECTATOR).turn())
        .isEqualTo(
            new WhoAmITurn(
                "Anna", WhoAmITurnPhase.VOTING, WhoAmIKind.SPOKEN_QUESTION, null, List.of()));
    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new WhoAmIAsked("Anna", WhoAmIKind.SPOKEN_QUESTION, null)));

    WhoAmI round = whoAmI.handle(step.state(), new TimeUp(at(30))).state();

    assertThat(whoAmI.viewFor(round, BEN_VIEWING).histories().get("Anna"))
        .extracting(WhoAmIEntry::kind, WhoAmIEntry::text)
        .containsExactly(tuple(WhoAmIKind.SPOKEN_QUESTION, null));
  }

  @Test
  void aQuestionOf121CharactersIsRejectedAndAnnaStaysAtTurn() {
    WhoAmI round = annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster();

    assertThatThrownBy(() ->
            whoAmI.checkInput(
                round, ANNA, RoundAction.ANSWER, new RoundInput("x".repeat(121), null)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Die Frage ist zu lang.");
    assertThat(whoAmI.allows(round, ANNA, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void whenAnnaTypesMerkelAfter2QuestionsHerGuessIsRightAtOnceAndEveryoneSeesSheWasAngelaMerkel() {
    WhoAmI round =
        withQuestionsUsed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, 2);

    RoundStep<WhoAmI> step = guessed(round, ANNA, "merkel", 10);

    assertThat(step.effects())
        .containsExactly(new ForEveryone(new WhoAmIGuessed("Anna", "Angela Merkel", 14)));
    for (Viewer viewer : List.of(ANNA_VIEWING, BEN_VIEWING, SPECTATOR)) {
      WhoAmIPlayerView anna = playerIn(whoAmI.viewFor(step.state(), viewer), "Anna");
      assertThat(anna.term()).isEqualTo("Angela Merkel");
      assertThat(anna.status()).isEqualTo(WhoAmIStatus.GUESSED);
      assertThat(anna.points()).isEqualTo(14);
    }
    assertThat(whoAmI.viewFor(step.state(), SPECTATOR).turn().player()).isEqualTo("Carla");
  }

  @Test
  void whenCarlaHasGuessedHerTermBenIsAtTurnAfterAnna() {
    WhoAmI round =
        annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster()
            .withPlayer(CARLA, player -> player.guessing(20));
    round = asked(round, ANNA, "Bin ich ein Tier?", 10).state();

    round = whoAmI.handle(round, new TimeUp(at(30))).state();

    assertThat(whoAmI.viewFor(round, SPECTATOR).turn().player()).isEqualTo("Ben");
  }

  @Test
  void when60SecondsPassWithoutAnnaAskingOrGuessingSheHasUsedAQuestionAndCarlaIsAtTurn() {
    WhoAmI round =
        whoAmI
            .handle(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), new TimeUp(at(60)))
            .state();

    WhoAmIView view = whoAmI.viewFor(round, BEN_VIEWING);
    assertThat(playerIn(view, "Anna").questionsUsed()).isEqualTo(1);
    assertThat(view.histories().get("Anna"))
        .containsExactly(new WhoAmIEntry(WhoAmIKind.TIME_UP, null, null, null, null));
    assertThat(view.turn().player()).isEqualTo("Carla");
    assertThat(whoAmI.timeLimit(round)).contains(new TimeLimit(at(60), at(120)));
  }

  @Test
  void whenAnnaTypesMuttiWhichIsNoValidFormAndBenCarlaAndDirkVoteYesHerGuessIsRight() {
    RoundStep<WhoAmI> step =
        guessed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, "Mutti", 10);
    assertThat(step.effects())
        .containsExactly(new ForEveryone(new WhoAmIAsked("Anna", WhoAmIKind.GUESS, "Mutti")));
    WhoAmI round = voted(step.state(), BEN, WhoAmIVote.YES, 12).state();
    round = voted(round, CARLA, WhoAmIVote.YES, 13).state();

    step = voted(round, DIRK, WhoAmIVote.YES, 14);

    assertThat(playerIn(whoAmI.viewFor(step.state(), SPECTATOR), "Anna").status())
        .isEqualTo(WhoAmIStatus.GUESSED);
    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new WhoAmIVoted("Dirk")),
            new ForEveryone(new WhoAmIGuessed("Anna", "Angela Merkel", 20)));
  }

  @Test
  void whenAnnaGuessesOlafScholzAfter2QuestionsAndMostVoteNoSheHasUsed3AndCarlaIsAtTurn() {
    WhoAmI round =
        withQuestionsUsed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, 2);
    round = guessed(round, ANNA, "Olaf Scholz", 10).state();
    round = voted(round, BEN, WhoAmIVote.NO, 12).state();
    round = voted(round, CARLA, WhoAmIVote.NO, 13).state();

    RoundStep<WhoAmI> step = voted(round, DIRK, WhoAmIVote.YES, 14);

    WhoAmIView annasView = whoAmI.viewFor(step.state(), ANNA_VIEWING);
    assertThat(playerIn(annasView, "Anna").questionsUsed()).isEqualTo(3);
    assertThat(annasView.histories().get("Anna"))
        .containsExactly(
            new WhoAmIEntry(
                WhoAmIKind.GUESS,
                "Olaf Scholz",
                WhoAmIAnswer.NO,
                new WhoAmICounts(1, 2, 0),
                false));
    assertThat(annasView.turn().player()).isEqualTo("Carla");
    assertThat(playerIn(annasView, "Anna").term()).isNull();
    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new WhoAmIVoted("Dirk")),
            new ForEveryone(new WhoAmIMissed("Anna", "Olaf Scholz", false)));
  }

  @Test
  void whenBenVotesYesCarlaNoAndDirkNotAtAllOnAnnasGuessMuttiTheGuessIsWrong() {
    WhoAmI round =
        guessed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, "Mutti", 10).state();
    round = voted(round, BEN, WhoAmIVote.YES, 12).state();
    round = voted(round, CARLA, WhoAmIVote.NO, 13).state();

    round = whoAmI.handle(round, new TimeUp(at(30))).state();

    assertThat(whoAmI.viewFor(round, BEN_VIEWING).histories().get("Anna"))
        .extracting(WhoAmIEntry::correct)
        .containsExactly(false);
    assertThat(playerIn(whoAmI.viewFor(round, BEN_VIEWING), "Anna").status())
        .isEqualTo(WhoAmIStatus.OPEN);
  }

  @Test
  void whenAnnaHasUsedAll5QuestionsAQuestionSheSendsAnywayIsRejected() {
    WhoAmI round =
        withQuestionsUsed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, 5);

    assertThatThrownBy(
            () -> whoAmI.checkInput(round, ANNA, RoundAction.ANSWER, new RoundInput(null, 1)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Du hast keine Frage mehr, gib einen Tipp ab.");
  }

  @Test
  void whenBenHasUsedAll5QuestionsAndTypesPinguinHeIsDoneWith5Points() {
    WhoAmI round = bensTurnWithAllQuestionsUsed();

    round = asked(round, BEN, "Pinguin", 130).state();

    WhoAmIPlayerView ben = playerIn(whoAmI.viewFor(round, SPECTATOR), "Ben");
    assertThat(ben.status()).isEqualTo(WhoAmIStatus.GUESSED);
    assertThat(ben.points()).isEqualTo(5);
  }

  @Test
  void whenBenWithAll5QuestionsUsedGuessesEisbaerAndMostVoteNoHeIsOutButStillVotes() {
    WhoAmI round = asked(bensTurnWithAllQuestionsUsed(), BEN, "Eisbär", 130).state();
    round = voted(round, ANNA, WhoAmIVote.NO, 131).state();
    round = voted(round, CARLA, WhoAmIVote.NO, 132).state();

    RoundStep<WhoAmI> step = voted(round, DIRK, WhoAmIVote.NO, 133);

    assertThat(step.effects()).contains(new ForEveryone(new WhoAmIMissed("Ben", "Eisbär", true)));
    WhoAmIPlayerView ben = playerIn(whoAmI.viewFor(step.state(), SPECTATOR), "Ben");
    assertThat(ben.status()).isEqualTo(WhoAmIStatus.OUT);
    assertThat(ben.questionsUsed()).isEqualTo(5);
    round = whoAmI.handle(step.state(), new TimeUp(at(193))).state();
    assertThat(whoAmI.viewFor(round, SPECTATOR).turn().player()).isEqualTo("Anna");
    round = asked(round, ANNA, "Bin ich ein Mensch?", 200).state();
    assertThat(whoAmI.allows(round, BEN, RoundAction.SUGGEST)).isTrue();
  }

  @Test
  void whenBensTimeRunsOutWithoutHisLastGuessHeIsOutWithoutPoints() {
    WhoAmI round = whoAmI.handle(bensTurnWithAllQuestionsUsed(), new TimeUp(at(180))).state();

    WhoAmIPlayerView ben = playerIn(whoAmI.viewFor(round, SPECTATOR), "Ben");
    assertThat(ben.status()).isEqualTo(WhoAmIStatus.OUT);
    assertThat(ben.questionsUsed()).isEqualTo(5);
  }

  @Test
  void annaWhoAskedMayNotVote() {
    assertThat(whoAmI.allows(annasQuestion("Bin ich alt?"), ANNA, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void benWhoVotedYesMayNotVoteAgainAndHisVoteStaysYes() {
    WhoAmI round = voted(annasQuestion("Bin ich alt?"), BEN, WhoAmIVote.YES, 12).state();

    assertThat(whoAmI.allows(round, BEN, RoundAction.SUGGEST)).isFalse();
    assertThat(whoAmI.viewFor(round, BEN_VIEWING).ownVote()).isEqualTo(WhoAmIVote.YES);
  }

  @Test
  void carlaWhoHasGuessedHerTermVotesOnAnnasQuestionLikeEveryoneElse() {
    WhoAmI round =
        annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster()
            .withPlayer(CARLA, player -> player.guessing(20));

    round = asked(round, ANNA, "Bin ich ein Tier?", 10).state();

    assertThat(whoAmI.allows(round, CARLA, RoundAction.SUGGEST)).isTrue();
  }

  @Test
  void
      whenDirkGuessesRightAfterAnnaBenAndCarlaAreDoneTheRevealBeginsAndEndsTheRoundAfter15Seconds() {
    WhoAmI round =
        annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster()
            .withPlayer(BEN, WhoAmIPlayer::out)
            .withPlayer(CARLA, player -> player.guessing(20));
    round = guessed(round, ANNA, "Angela Merkel", 10).state();

    RoundStep<WhoAmI> step = guessed(round, DIRK, "Toaster", 20);

    assertThat(step.effects()).contains(new ForEveryone(new WhoAmIRevealed()));
    assertThat(whoAmI.timeLimit(step.state())).contains(new TimeLimit(at(20), at(35)));
    assertThat(whoAmI.pointsOnceOver(step.state())).isEmpty();
    round = whoAmI.handle(step.state(), new TimeUp(at(35))).state();
    assertThat(whoAmI.pointsOnceOver(round)).isPresent();
  }

  @Test
  void theRevealShowsEveryTermWithItsHolderThePointsOfEachPlayerAndOfEachTeam() {
    WhoAmI round =
        withQuestionsUsed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, 2)
            .withPlayer(BEN, WhoAmIPlayer::out)
            .withPlayer(CARLA, player -> player.guessing(20));
    round = withQuestionsUsed(round, DIRK, 5);
    round = guessed(round, ANNA, "Angela Merkel", 10).state();

    round = asked(round, DIRK, "Toaster", 20).state();

    for (Viewer viewer : List.of(ANNA_VIEWING, BEN_VIEWING, SPECTATOR)) {
      assertThat(whoAmI.viewFor(round, viewer).reveal())
          .isEqualTo(
              new WhoAmIReveal(
                  List.of(
                      new WhoAmIRevealedTerm("Anna", Team.RED, "Angela Merkel", 14),
                      new WhoAmIRevealedTerm("Carla", Team.BLUE, "Pumuckl", 20),
                      new WhoAmIRevealedTerm("Ben", Team.RED, "Pinguin", 0),
                      new WhoAmIRevealedTerm("Dirk", Team.BLUE, "Toaster", 5)),
                  Map.of(Team.RED, 7, Team.BLUE, 13)));
    }
  }

  @Test
  void onceTheRevealIsOverEachTeamGetsTheRoundedAverageOfItsPlayers() {
    WhoAmI round =
        withQuestionsUsed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, 2)
            .withPlayer(BEN, WhoAmIPlayer::out)
            .withPlayer(CARLA, player -> player.guessing(20));
    round = withQuestionsUsed(round, DIRK, 5);
    round = guessed(round, ANNA, "Angela Merkel", 10).state();
    round = asked(round, DIRK, "Toaster", 20).state();

    round = whoAmI.handle(round, new TimeUp(at(35))).state();

    assertThat(whoAmI.pointsOnceOver(round)).contains(Map.of(Team.RED, 7, Team.BLUE, 13));
  }

  @Test
  void when15MinutesHavePassedDuringAVoteOnBensQuestionTheRevealBeginsWithoutAnswer() {
    WhoAmI round =
        guessed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, "Merkel", 10).state();
    round = guessed(round, CARLA, "Pumuckl", 20).state();
    round = asked(round, BEN, "Bin ich ein Tier?", 30).state();
    assertThat(whoAmI.wakeUpAt(round)).contains(ROUND_START.plus(Duration.ofMinutes(15)));

    RoundStep<WhoAmI> step =
        whoAmI.handle(round, new WakeUp(ROUND_START.plus(Duration.ofMinutes(15))));

    assertThat(step.effects()).containsExactly(new ForEveryone(new WhoAmIRevealed()));
    assertThat(whoAmI.wakeUpAt(step.state())).isEmpty();
    WhoAmIView bensView = whoAmI.viewFor(step.state(), BEN_VIEWING);
    assertThat(bensView.histories().get("Ben"))
        .extracting(WhoAmIEntry::answer)
        .containsExactly((WhoAmIAnswer) null);
    assertThat(playerIn(bensView, "Ben").term()).isEqualTo("Pinguin");
    assertThat(bensView.reveal().terms())
        .extracting(WhoAmIRevealedTerm::player, WhoAmIRevealedTerm::points)
        .contains(tuple("Ben", 0), tuple("Dirk", 0));
  }

  @Test
  void when15MinutesHavePassedDuringATurnTheRevealBegins() {
    RoundStep<WhoAmI> step =
        whoAmI.handle(
            annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(),
            new WakeUp(ROUND_START.plus(Duration.ofMinutes(15))));

    assertThat(whoAmI.viewFor(step.state(), SPECTATOR).reveal()).isNotNull();
  }

  @Test
  void annasDeviceReceivesNeitherAngelaMerkelNorAValidFormButTheTermsOfBenCarlaAndDirk() {
    WhoAmI round = annasQuestion("Bin ich ein Mensch?");

    WhoAmIView view = whoAmI.viewFor(round, ANNA_VIEWING);

    String received = JSON.writeValueAsString(view);
    assertThat(received).doesNotContain("Merkel", "Angie");
    assertThat(view.players())
        .extracting(WhoAmIPlayerView::nickname, WhoAmIPlayerView::term)
        .contains(tuple("Ben", "Pinguin"), tuple("Carla", "Pumuckl"), tuple("Dirk", "Toaster"));
  }

  @Test
  void aSpectatorReceivesPumucklWhichCarlaGuessedButNoTermNotGuessedYet() {
    WhoAmI round =
        annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster()
            .withPlayer(CARLA, player -> player.guessing(20));

    String received = JSON.writeValueAsString(whoAmI.viewFor(round, SPECTATOR));

    assertThat(received).contains("Pumuckl").doesNotContain("Angela Merkel", "Pinguin", "Toaster");
  }

  @Test
  void fritzWhoJoinedLaterSeesTheTermsOfAnnaBenCarlaAndDirkButHasNoTermAndNoVote() {
    WhoAmI round = annasQuestion("Bin ich ein Mensch?");

    WhoAmIView view = whoAmI.viewFor(round, FRITZ);

    assertThat(view.players())
        .extracting(WhoAmIPlayerView::nickname, WhoAmIPlayerView::term)
        .containsExactlyInAnyOrder(
            tuple("Anna", "Angela Merkel"),
            tuple("Ben", "Pinguin"),
            tuple("Carla", "Pumuckl"),
            tuple("Dirk", "Toaster"));
    assertThat(whoAmI.allows(round, new Nickname("Fritz"), RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void everyoneLearnsThatBenAndCarlaVotedAndAfterwardsTheCountsButNotWhoVotedYesOrNo() {
    WhoAmI round = annasQuestion("Bin ich ein Mensch?");
    RoundStep<WhoAmI> bensVote = voted(round, BEN, WhoAmIVote.NO, 12);
    round = voted(bensVote.state(), CARLA, WhoAmIVote.YES, 13).state();

    assertThat(bensVote.effects()).containsExactly(new ForEveryone(new WhoAmIVoted("Ben")));
    WhoAmIView dirksView = whoAmI.viewFor(round, DIRK_VIEWING);
    assertThat(dirksView.turn().voted()).containsExactly("Ben", "Carla");
    assertThat(dirksView.ownVote()).isNull();
    assertThat(whoAmI.viewFor(round, SPECTATOR).ownVote()).isNull();
    assertThat(whoAmI.viewFor(round, BEN_VIEWING).ownVote()).isEqualTo(WhoAmIVote.NO);
    round = whoAmI.handle(round, new TimeUp(at(30))).state();
    dirksView = whoAmI.viewFor(round, DIRK_VIEWING);
    assertThat(dirksView.histories().get("Anna"))
        .extracting(WhoAmIEntry::counts)
        .containsExactly(new WhoAmICounts(1, 1, 0));
    assertThat(dirksView.turn().voted()).isEmpty();
  }

  @Test
  void afterTheVoteEveryoneSeesItsResultAsTheLastResult() {
    WhoAmI round = whoAmI.handle(annasQuestion("Bin ich ein Mensch?"), new TimeUp(at(30))).state();

    assertThat(whoAmI.viewFor(round, SPECTATOR).lastResult())
        .isEqualTo(
            new WhoAmILastResult(
                "Anna",
                new WhoAmIEntry(
                    WhoAmIKind.TYPED_QUESTION,
                    "Bin ich ein Mensch?",
                    WhoAmIAnswer.UNCLEAR,
                    new WhoAmICounts(0, 0, 0),
                    null)));
  }

  @Test
  void whenAnnaIsRemovedWhileAtTurnCarlaIsAtTurnAtOnce() {
    RoundStep<WhoAmI> step =
        whoAmI.handle(
            annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), new PlayerLeft(ANNA, at(10)));

    assertThat(whoAmI.viewFor(step.state(), SPECTATOR).turn().player()).isEqualTo("Carla");
    assertThat(whoAmI.allows(step.state(), ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(whoAmI.timeLimit(step.state())).contains(new TimeLimit(at(10), at(70)));
  }

  @Test
  void whenAnnaIsRemovedDuringTheVoteOnHerQuestionTheVoteEndsWithoutAnswerAndCarlaIsAtTurn() {
    WhoAmI round = voted(annasQuestion("Bin ich ein Mensch?"), BEN, WhoAmIVote.YES, 12).state();

    RoundStep<WhoAmI> step = whoAmI.handle(round, new PlayerLeft(ANNA, at(15)));

    assertThat(step.effects()).isEmpty();
    WhoAmIView view = whoAmI.viewFor(step.state(), SPECTATOR);
    assertThat(view.turn())
        .isEqualTo(new WhoAmITurn("Carla", WhoAmITurnPhase.ASKING, null, null, List.of()));
    assertThat(whoAmI.timeLimit(step.state())).contains(new TimeLimit(at(15), at(75)));
  }

  @Test
  void whenDirkTheLastVoterMissingIsRemovedTheVoteEndsAtOnceWithTheVotesOfBenAndCarla() {
    WhoAmI round = voted(annasQuestion("Bin ich ein Mensch?"), BEN, WhoAmIVote.YES, 12).state();
    round = voted(round, CARLA, WhoAmIVote.YES, 13).state();

    RoundStep<WhoAmI> step = whoAmI.handle(round, new PlayerLeft(DIRK, at(15)));

    assertThat(step.effects())
        .containsExactly(new ForEveryone(new WhoAmIAnswered("Anna", WhoAmIAnswer.YES)));
    assertThat(whoAmI.viewFor(step.state(), SPECTATOR).histories().get("Anna"))
        .extracting(WhoAmIEntry::counts)
        .containsExactly(new WhoAmICounts(2, 0, 0));
  }

  @Test
  void theVoteOfDirkNoLongerCountsOnceHeIsRemoved() {
    WhoAmI round = voted(annasQuestion("Bin ich ein Mensch?"), DIRK, WhoAmIVote.NO, 12).state();
    round = whoAmI.handle(round, new PlayerLeft(DIRK, at(13))).state();
    assertThat(whoAmI.viewFor(round, SPECTATOR).turn().voted()).isEmpty();

    round = whoAmI.handle(round, new TimeUp(at(30))).state();

    assertThat(whoAmI.viewFor(round, SPECTATOR).histories().get("Anna"))
        .extracting(WhoAmIEntry::counts)
        .containsExactly(new WhoAmICounts(0, 0, 0));
  }

  @Test
  void dirkMayNoLongerVoteOnceHeIsRemoved() {
    WhoAmI round =
        whoAmI.handle(annasQuestion("Bin ich ein Mensch?"), new PlayerLeft(DIRK, at(13))).state();

    assertThat(whoAmI.allows(round, DIRK, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void whenOnlyAnnaAndBenTakePartAndBenIsRemovedTheRevealBegins() {
    WhoAmI round = annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster();
    round = whoAmI.handle(round, new PlayerLeft(CARLA, at(5))).state();
    round = whoAmI.handle(round, new PlayerLeft(DIRK, at(6))).state();
    assertThat(whoAmI.viewFor(round, SPECTATOR).reveal()).isNull();

    RoundStep<WhoAmI> step = whoAmI.handle(round, new PlayerLeft(BEN, at(7)));

    assertThat(step.effects()).containsExactly(new ForEveryone(new WhoAmIRevealed()));
    assertThat(whoAmI.timeLimit(step.state())).contains(new TimeLimit(at(7), at(22)));
  }

  @Test
  void whenBenTheLastOtherPlayerIsRemovedDuringTheVoteOnAnnasQuestionTheRevealBegins() {
    WhoAmI round = annasQuestion("Bin ich ein Mensch?");
    round = whoAmI.handle(round, new PlayerLeft(CARLA, at(11))).state();
    round = whoAmI.handle(round, new PlayerLeft(DIRK, at(12))).state();

    RoundStep<WhoAmI> step = whoAmI.handle(round, new PlayerLeft(BEN, at(13)));

    WhoAmIView view = whoAmI.viewFor(step.state(), SPECTATOR);
    assertThat(view.reveal()).isNotNull();
    assertThat(view.histories().get("Anna").getLast().answer()).isNull();
    assertThat(step.effects())
        .doesNotContain(new ForEveryone(new WhoAmIAnswered("Anna", WhoAmIAnswer.UNCLEAR)));
  }

  @Test
  void bensPointsNoLongerCountForRedOnceHeIsRemoved() {
    WhoAmI round =
        withQuestionsUsed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, 2);
    round = guessed(round, ANNA, "Merkel", 10).state();
    round = whoAmI.handle(round, new PlayerLeft(BEN, at(11))).state();
    round = whoAmI.handle(round, new WakeUp(ROUND_START.plus(Duration.ofMinutes(15)))).state();

    round =
        whoAmI
            .handle(round, new TimeUp(ROUND_START.plus(Duration.ofMinutes(15)).plus(REVEAL)))
            .state();

    assertThat(whoAmI.pointsOnceOver(round)).contains(Map.of(Team.RED, 14, Team.BLUE, 0));
  }

  @Test
  void onceDirkIsRemovedTheViewNoLongerListsHim() {
    WhoAmI round =
        whoAmI
            .handle(
                annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), new PlayerLeft(DIRK, at(5)))
            .state();

    WhoAmIView view = whoAmI.viewFor(round, BEN_VIEWING);

    assertThat(view.players())
        .extracting(WhoAmIPlayerView::nickname)
        .containsExactly("Anna", "Carla", "Ben");
    assertThat(view.histories()).doesNotContainKey("Dirk");
  }

  @Test
  void aGuessOf61CharactersIsRejected() {
    WhoAmI round = annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster();

    assertThatThrownBy(() ->
            whoAmI.checkInput(round, ANNA, RoundAction.ANSWER, new RoundInput("x".repeat(61), 2)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Der Tipp ist zu lang.");
  }

  @Test
  void aGuessWithoutTextIsRejected() {
    WhoAmI round = annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster();

    assertThatThrownBy(
            () -> whoAmI.checkInput(round, ANNA, RoundAction.ANSWER, new RoundInput(null, 2)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte gib einen Tipp ein.");
  }

  @Test
  void anAnswerWithAnotherChoiceIsRejected() {
    WhoAmI round = annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster();

    assertThatThrownBy(
            () -> whoAmI.checkInput(round, ANNA, RoundAction.ANSWER, new RoundInput("Ja", 0)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das ist gerade nicht erlaubt.");
  }

  @Test
  void anAnswerWithoutTextAndWithoutChoiceIsRejected() {
    WhoAmI round = annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster();

    assertThatThrownBy(() -> whoAmI.checkInput(round, ANNA, RoundAction.ANSWER, RoundInput.none()))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das ist gerade nicht erlaubt.");
  }

  @ParameterizedTest
  @NullSource
  @ValueSource(ints = {-1, 3})
  void aVoteWithoutYesNoOrDontKnowIsRejected(Integer choice) {
    WhoAmI round = annasQuestion("Bin ich ein Mensch?");

    assertThatThrownBy(
            () -> whoAmI.checkInput(round, BEN, RoundAction.SUGGEST, new RoundInput(null, choice)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Das ist gerade nicht erlaubt.");
  }

  @Test
  void aRoundDuringAVoteReadsBackWithTheSameTermsHistoriesVotesTimesAndPoints() {
    WhoAmI round =
        withQuestionsUsed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, 2);
    round = guessed(round, ANNA, "Merkel", 10).state();
    round = whoAmI.handle(round, new TimeUp(at(70))).state();
    round = asked(round, BEN, "Bin ich ein Tier?", 80).state();
    round = voted(round, ANNA, WhoAmIVote.YES, 82).state();
    round = whoAmI.handle(round, new PlayerLeft(DIRK, at(83))).state();

    WhoAmI readBack = JSON.readValue(JSON.writeValueAsString(round), WhoAmI.class);

    assertThat(readBack).isEqualTo(round);
  }

  @Test
  void duringTheVoteOnBinIchEinMenschBensViewHoldsTheQuestionAnnasTermAndAnnasHistory() {
    WhoAmI round = whoAmI.handle(annasQuestion("Bin ich eine Frau?"), new TimeUp(at(30))).state();
    round = whoAmI.handle(round, new TimeUp(at(90))).state();
    round = whoAmI.handle(round, new TimeUp(at(150))).state();
    round = whoAmI.handle(round, new TimeUp(at(210))).state();
    round = asked(round, ANNA, "Bin ich ein Mensch?", 220).state();

    WhoAmIView bensView = whoAmI.viewFor(round, BEN_VIEWING);

    assertThat(bensView.turn().text()).isEqualTo("Bin ich ein Mensch?");
    assertThat(playerIn(bensView, "Anna").term()).isEqualTo("Angela Merkel");
    assertThat(bensView.histories().get("Anna"))
        .extracting(WhoAmIEntry::text)
        .containsExactly("Bin ich eine Frau?");
    assertThat(whoAmI.allows(round, BEN, RoundAction.SUGGEST)).isTrue();
  }

  @Test
  void bensPointsNoLongerCountForRedWhenHeIsRemovedDuringTheReveal() {
    WhoAmI round =
        withQuestionsUsed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, 2);
    round = guessed(round, ANNA, "Merkel", 10).state();
    round = whoAmI.handle(round, new WakeUp(ROUND_START.plus(Duration.ofMinutes(15)))).state();
    round =
        whoAmI.handle(round, new PlayerLeft(BEN, ROUND_START.plus(Duration.ofMinutes(15)))).state();

    round =
        whoAmI
            .handle(round, new TimeUp(ROUND_START.plus(Duration.ofMinutes(15)).plus(REVEAL)))
            .state();

    assertThat(whoAmI.pointsOnceOver(round)).contains(Map.of(Team.RED, 14, Team.BLUE, 0));
  }

  private WhoAmI bensTurnWithAllQuestionsUsed() {
    WhoAmI round =
        withQuestionsUsed(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), BEN, 5);
    round = whoAmI.handle(round, new TimeUp(at(60))).state();
    return whoAmI.handle(round, new TimeUp(at(120))).state();
  }

  private static WhoAmI withQuestionsUsed(WhoAmI round, Nickname player, int questions) {
    WhoAmI used = round;
    for (int question = 0; question < questions; question++) {
      used = used.withPlayer(player, WhoAmIPlayer::usingAQuestion);
    }
    return used;
  }

  private RoundStep<WhoAmI> guessed(WhoAmI round, Nickname player, String guess, int second) {
    return whoAmI.handle(
        round, new PlayerActed(player, RoundAction.ANSWER, new RoundInput(guess, 2), at(second)));
  }

  private static WhoAmIPlayerView playerIn(WhoAmIView view, String nickname) {
    return view.players().stream()
        .filter(player -> player.nickname().equals(nickname))
        .findFirst()
        .orElseThrow();
  }

  private WhoAmI annasQuestion(String question) {
    return asked(annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster(), ANNA, question, 10)
        .state();
  }

  private RoundStep<WhoAmI> voted(WhoAmI round, Nickname voter, WhoAmIVote vote, int second) {
    return whoAmI.handle(
        round,
        new PlayerActed(
            voter, RoundAction.SUGGEST, new RoundInput(null, vote.ordinal()), at(second)));
  }

  private RoundStep<WhoAmI> asked(WhoAmI round, Nickname player, String question, int second) {
    return whoAmI.handle(
        round,
        new PlayerActed(player, RoundAction.ANSWER, new RoundInput(question, null), at(second)));
  }

  private static Instant at(int second) {
    return ROUND_START.plusSeconds(second);
  }

  private WhoAmI annaAngelaMerkelBenPinguinCarlaPumucklAndDirkToaster() {
    catalog.offers(Terms.ANGELA_MERKEL, Terms.PUMUCKL, Terms.PINGUIN, Terms.TOASTER);
    return whoAmI.start(whoAmI.defaultSettings(), START);
  }
}
