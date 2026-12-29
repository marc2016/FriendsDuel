package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.protocol.EveningFinished;
import de.friendsduel.protocol.GreetingView;
import de.friendsduel.protocol.MatchView;
import de.friendsduel.protocol.PauseView;
import de.friendsduel.protocol.PlayerView;
import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.RoundStarted;
import de.friendsduel.protocol.RoundTallyView;
import de.friendsduel.protocol.RoundTypeView;
import de.friendsduel.protocol.RoundView;
import de.friendsduel.protocol.ScoreCorrected;
import de.friendsduel.protocol.ScoreCorrectionView;
import de.friendsduel.protocol.TeamScoreView;
import de.friendsduel.protocol.TeamView;
import de.friendsduel.protocol.Waved;
import de.friendsduel.room.Avatar;
import de.friendsduel.room.AvatarBuild;
import de.friendsduel.room.AvatarColour;
import de.friendsduel.room.AvatarExtra;
import de.friendsduel.room.AvatarHair;
import de.friendsduel.room.AvatarHairColour;
import de.friendsduel.room.AvatarSkin;
import de.friendsduel.room.AvatarTop;
import de.friendsduel.room.BuzzForPointsRound;
import de.friendsduel.room.MatchEffect;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Player;
import de.friendsduel.room.RecordingRound;
import de.friendsduel.room.Room;
import de.friendsduel.room.Team;
import de.friendsduel.round.CategoryRound;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStarter;
import de.friendsduel.round.RoundTypes;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class RoomProjectionTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final RoundTypes NO_ROUND_TYPES =
      new RoundTypes(List.of(), JsonMapper.builder().build());

  @Test
  void lobbyViewShowsBothTeamsWithNameAndTheirPlayers() {
    var anna = new Player(new Nickname("Anna"), Team.RED, true, true, null);
    var ben = new Player(new Nickname("Ben"), Team.BLUE, false, true, null);
    var cleo = new Player(new Nickname("Cleo"), Team.RED, false, true, null);
    var room =
        new Room(
            "ABCDE",
            List.of(anna, ben, cleo),
            null,
            null,
            List.of(),
            null,
            null,
            null,
            12,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null);

    RoomView view = RoomProjection.viewFor(room, ben.nickname(), NO_ROUND_TYPES, Instant.EPOCH);

    assertThat(view.teams())
        .containsExactly(
            new TeamView(
                Team.RED,
                "Rot",
                List.of(
                    new PlayerView(
                        "Anna", true, false, true, Avatar.fallbackFor(new Nickname("Anna")), null),
                    new PlayerView(
                        "Cleo",
                        false,
                        false,
                        true,
                        Avatar.fallbackFor(new Nickname("Cleo")),
                        null))),
            new TeamView(
                Team.BLUE,
                "Blau",
                List.of(
                    new PlayerView(
                        "Ben", false, true, true, Avatar.fallbackFor(new Nickname("Ben")), null))));
  }

  @Test
  void lobbyViewShowsAPlayerWhoLostTheConnectionAsNotConnected() {
    var anna = new Player(new Nickname("Anna"), Team.RED, true, true, null);
    var ben = new Player(new Nickname("Ben"), Team.BLUE, false, false, null);
    var room =
        new Room(
            "ABCDE",
            List.of(anna, ben),
            null,
            null,
            List.of(),
            null,
            null,
            null,
            12,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null);

    RoomView view = RoomProjection.viewFor(room, anna.nickname(), NO_ROUND_TYPES, Instant.EPOCH);

    assertThat(view.teams())
        .extracting(TeamView::players)
        .containsExactly(
            List.of(
                new PlayerView(
                    "Anna", true, true, true, Avatar.fallbackFor(new Nickname("Anna")), null)),
            List.of(
                new PlayerView(
                    "Ben", false, false, false, Avatar.fallbackFor(new Nickname("Ben")), null)));
  }

  @Test
  void playersAndTheSpectatorViewSeeTheFigureOfEveryPlayer() {
    var figure =
        new Avatar(
            AvatarBuild.ROUND,
            AvatarSkin.MINT,
            AvatarHair.AFRO,
            AvatarHairColour.GREEN,
            AvatarTop.STRIPES,
            AvatarColour.GOLD,
            List.of(AvatarExtra.SUNGLASSES));
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE, figure);

    RoomView ownView = RoomProjection.viewFor(room, ANNA, NO_ROUND_TYPES, Instant.EPOCH);
    RoomView spectatorView = RoomProjection.spectatorViewFor(room, NO_ROUND_TYPES, Instant.EPOCH);

    assertThat(ownView.teams())
        .flatExtracting(TeamView::players)
        .extracting(PlayerView::avatar)
        .containsExactly(Avatar.fallbackFor(ANNA), figure);
    assertThat(spectatorView.teams())
        .flatExtracting(TeamView::players)
        .extracting(PlayerView::avatar)
        .containsExactly(Avatar.fallbackFor(ANNA), figure);
  }

  @Test
  void viewShowsTheNumberOfPlacesTheRoomAdminSet() {
    var anna = new Nickname("Anna");
    Room room = Room.openedBy("ABCDE", anna, Team.RED).withMaxPlayersSetBy(anna, 6);

    RoomView view = RoomProjection.viewFor(room, anna, NO_ROUND_TYPES, Instant.EPOCH);

    assertThat(view.maxPlayers()).isEqualTo(6);
  }

  @Test
  void everyRoundTypeComesWithTheChoicesForItsSettingsFormOrWithoutAny() {
    var anna = new Nickname("Anna");
    var roundTypes =
        new RoundTypes(
            List.of(new CategoryRound(), new RecordingRound()), JsonMapper.builder().build());

    RoomView view =
        RoomProjection.viewFor(
            Room.openedBy("ABCDE", anna, Team.RED), anna, roundTypes, Instant.EPOCH);

    assertThat(view.roundTypes())
        .extracting(RoundTypeView::settingsChoices)
        .containsExactly(Map.of("categories", CategoryRound.CATEGORIES), null);
  }

  @Test
  void everyRoundTypeComesWithItsStepsSoGehts() {
    var anna = new Nickname("Anna");
    var recording = new RecordingRound();
    var roundTypes = new RoundTypes(List.of(recording), JsonMapper.builder().build());

    RoomView view =
        RoomProjection.viewFor(
            Room.openedBy("ABCDE", anna, Team.RED), anna, roundTypes, Instant.EPOCH);

    assertThat(view.roundTypes())
        .extracting(RoundTypeView::steps)
        .containsExactly(recording.presentation().steps());
  }

  @Test
  void anActionOnlyForTheRoomAdminIsOfferedOnlyToTheRoomAdminWithoutMakingThemAtTurn() {
    var anna = new Nickname("Anna");
    var ben = new Nickname("Ben");
    Room benAnswering =
        withRecordingRoundStartedBy(
            anna, ben, Room.openedBy("ABCDE", anna, Team.RED).joinedBy(ben, Team.BLUE));

    RoundView viewOfAnna =
        RoomProjection.viewFor(benAnswering, anna, NO_ROUND_TYPES, Instant.EPOCH).match().round();
    RoundView viewOfBen =
        RoomProjection.viewFor(benAnswering, ben, NO_ROUND_TYPES, Instant.EPOCH).match().round();

    assertThat(viewOfAnna.allowedActions()).containsExactly(RoundAction.ACCEPT_ANSWER);
    assertThat(viewOfBen.allowedActions()).containsExactly(RoundAction.ANSWER);
    assertThat(viewOfAnna.atTurn()).containsExactly("Ben");
    assertThat(viewOfAnna.everyoneAtTurn()).isFalse();
  }

  @Test
  void aSuggestionIsOfferedOnlyToTheTeammatesOfTheAnsweringPlayer() {
    var anna = new Nickname("Anna");
    var ben = new Nickname("Ben");
    var cleo = new Nickname("Cleo");
    Room benAnswering =
        withRecordingRoundStartedBy(
            anna,
            ben,
            Room.openedBy("ABCDE", anna, Team.RED)
                .joinedBy(ben, Team.BLUE)
                .joinedBy(cleo, Team.BLUE));

    RoundView viewOfAnna =
        RoomProjection.viewFor(benAnswering, anna, NO_ROUND_TYPES, Instant.EPOCH).match().round();
    RoundView viewOfCleo =
        RoomProjection.viewFor(benAnswering, cleo, NO_ROUND_TYPES, Instant.EPOCH).match().round();

    assertThat(viewOfCleo.allowedActions()).containsExactly(RoundAction.SUGGEST);
    assertThat(viewOfAnna.allowedActions()).doesNotContain(RoundAction.SUGGEST);
  }

  @Test
  void theStartOfARoundReachesPlayersAndScreensWithItsNumberAndTheNumberOfRounds() {
    var anna = new Player(new Nickname("Anna"), Team.RED, true, true, null);
    var room =
        new Room(
            "ABCDE",
            List.of(anna),
            null,
            null,
            List.of(),
            null,
            null,
            null,
            12,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null);
    var roundStarted = new MatchEffect.RoundStarted(2, 3);

    assertThat(RoomProjection.effectFor(roundStarted, room, anna.nickname()))
        .contains(new RoundStarted(2, 3));
    assertThat(RoomProjection.spectatorEffectFor(roundStarted)).contains(new RoundStarted(2, 3));
  }

  @Test
  void theEndOfTheEveningReachesPlayersAndScreensWithTheWinnerOrNoneForADraw() {
    var anna = new Player(new Nickname("Anna"), Team.RED, true, true, null);
    var room =
        new Room(
            "ABCDE",
            List.of(anna),
            null,
            null,
            List.of(),
            null,
            null,
            null,
            12,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null);
    var wonByBlue = new MatchEffect.EveningFinished(Optional.of(Team.BLUE));
    var draw = new MatchEffect.EveningFinished(Optional.empty());

    assertThat(RoomProjection.effectFor(wonByBlue, room, anna.nickname()))
        .contains(new EveningFinished(Team.BLUE));
    assertThat(RoomProjection.spectatorEffectFor(draw)).contains(new EveningFinished(null));
  }

  @Test
  void aCorrectionReachesPlayersAndScreensWithTeamAndAmount() {
    var anna = new Player(new Nickname("Anna"), Team.RED, true, true, null);
    var room =
        new Room(
            "ABCDE",
            List.of(anna),
            null,
            null,
            List.of(),
            null,
            null,
            null,
            12,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null);
    var corrected = new MatchEffect.ScoreCorrected(Team.BLUE, -20);

    assertThat(RoomProjection.effectFor(corrected, room, anna.nickname()))
        .contains(new ScoreCorrected(Team.BLUE, -20));
    assertThat(RoomProjection.spectatorEffectFor(corrected))
        .contains(new ScoreCorrected(Team.BLUE, -20));
  }

  @Test
  void aWaveReachesPlayersAndScreensWithWhoWavedAndWhen() {
    var anna = new Player(new Nickname("Anna"), Team.RED, true, true, null);
    var room =
        new Room(
            "ABCDE",
            List.of(anna),
            null,
            null,
            List.of(),
            null,
            null,
            null,
            12,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            null);
    var waved = new MatchEffect.Waved(ANNA, Instant.ofEpochMilli(1_234));

    assertThat(RoomProjection.effectFor(waved, room, anna.nickname()))
        .contains(new Waved("Anna", 1_234));
    assertThat(RoomProjection.spectatorEffectFor(waved)).contains(new Waved("Anna", 1_234));
  }

  @Test
  void everyRoundThatEndedShowsItsNumberMultiplierAndThePointsOfEachTeamWithTheMultiplier() {
    Room inSecondRoundBreak =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 30))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 40))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withMultiplierSetBy(ANNA, 1, 2)
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(ANNA, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
            .room()
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundActionBy(BEN, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
            .room();

    MatchView view =
        RoomProjection.viewFor(inSecondRoundBreak, ANNA, NO_ROUND_TYPES, Instant.EPOCH).match();

    assertThat(view.rounds())
        .containsExactly(
            new RoundTallyView(
                1,
                1,
                List.of(
                    new TeamScoreView(Team.RED, "Rot", 30),
                    new TeamScoreView(Team.BLUE, "Blau", 0)),
                false),
            new RoundTallyView(
                2,
                2,
                List.of(
                    new TeamScoreView(Team.RED, "Rot", 0),
                    new TeamScoreView(Team.BLUE, "Blau", 80)),
                false));
  }

  @Test
  void aSkippedRoundShowsAsSkippedWithoutPointsAndTheRunningRoundHasNoRowYet() {
    Room secondRoundRunning =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withRoundSkippedBy(ANNA, Instant.EPOCH)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start);

    MatchView view =
        RoomProjection.viewFor(secondRoundRunning, ANNA, NO_ROUND_TYPES, Instant.EPOCH).match();

    assertThat(view.rounds()).containsExactly(new RoundTallyView(1, 1, List.of(), true));
    assertThat(view.round().number()).isEqualTo(2);
  }

  @Test
  void everyCorrectionShowsWithTheNumberOfItsRoundItsTeamAndItsAmount() {
    Room corrected =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, BuzzForPointsRound::start)
            .withScoreCorrectedBy(ANNA, Team.RED, 20)
            .room();

    MatchView view = RoomProjection.viewFor(corrected, BEN, NO_ROUND_TYPES, Instant.EPOCH).match();

    assertThat(view.corrections()).containsExactly(new ScoreCorrectionView(1, Team.RED, 20));
  }

  @Test
  void aPhoneThatReloadsDuringTheGreetingSeesItWhereTheTvDoes() {
    Room inIntro =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.RED)
            .joinedBy(CARLA, Team.BLUE)
            .withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", 10))
            .startedBy(ANNA, Instant.EPOCH, 7, BuzzForPointsRound::start, true);
    Instant duringBensGreeting = inIntro.greetingStartsAt().orElseThrow().plusMillis(5_000);

    PauseView onBensPhone =
        RoomProjection.viewFor(inIntro, BEN, NO_ROUND_TYPES, duringBensGreeting).match().pause();
    PauseView onTheTv =
        RoomProjection.spectatorViewFor(inIntro, NO_ROUND_TYPES, duringBensGreeting)
            .match()
            .pause();

    assertThat(onBensPhone.greetingStartsAt())
        .isEqualTo(inIntro.greetingStartsAt().orElseThrow().toEpochMilli());
    assertThat(onBensPhone.greetings())
        .extracting(GreetingView::nickname)
        .containsExactly("Anna", "Ben", "Carla");
    assertThat(onBensPhone).isEqualTo(onTheTv);
  }

  private static Room withRecordingRoundStartedBy(Nickname admin, Nickname answerer, Room room) {
    var recordingRound = new RecordingRound();
    RoundStarter startsRecordingRound =
        (entry, start) ->
            new Round<>(
                recordingRound, recordingRound.start(recordingRound.defaultSettings(), start));
    return room.withPlaylistEntryAddedBy(admin, "recordingRound", Map.of())
        .startedBy(admin, Instant.EPOCH, 7, startsRecordingRound)
        .withNextRoundStartedBy(admin, Instant.EPOCH, startsRecordingRound)
        .withRoundActionBy(answerer, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
        .room();
  }
}
