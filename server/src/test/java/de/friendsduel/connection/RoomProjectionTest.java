package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.protocol.EveningFinished;
import de.friendsduel.protocol.PlayerView;
import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.RoundStarted;
import de.friendsduel.protocol.RoundTypeView;
import de.friendsduel.protocol.RoundView;
import de.friendsduel.protocol.TeamView;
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
import de.friendsduel.round.RoundTypes;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class RoomProjectionTest {

  private static final RoundTypes NO_ROUND_TYPES =
      new RoundTypes(List.of(), JsonMapper.builder().build());

  @Test
  void lobbyViewShowsBothTeamsWithNameAndTheirPlayers() {
    var anna = new Player(new Nickname("Anna"), Team.RED, true, true);
    var ben = new Player(new Nickname("Ben"), Team.BLUE, false, true);
    var cleo = new Player(new Nickname("Cleo"), Team.RED, false, true);
    var room =
        new Room("ABCDE", List.of(anna, ben, cleo), null, null, List.of(), null, null, null, 12);

    RoomView view = RoomProjection.viewFor(room, ben.nickname(), NO_ROUND_TYPES, Instant.EPOCH);

    assertThat(view.teams())
        .containsExactly(
            new TeamView(
                Team.RED,
                "Rot",
                List.of(
                    new PlayerView("Anna", true, false, true),
                    new PlayerView("Cleo", false, false, true))),
            new TeamView(Team.BLUE, "Blau", List.of(new PlayerView("Ben", false, true, true))));
  }

  @Test
  void lobbyViewShowsAPlayerWhoLostTheConnectionAsNotConnected() {
    var anna = new Player(new Nickname("Anna"), Team.RED, true, true);
    var ben = new Player(new Nickname("Ben"), Team.BLUE, false, false);
    var room = new Room("ABCDE", List.of(anna, ben), null, null, List.of(), null, null, null, 12);

    RoomView view = RoomProjection.viewFor(room, anna.nickname(), NO_ROUND_TYPES, Instant.EPOCH);

    assertThat(view.teams())
        .extracting(TeamView::players)
        .containsExactly(
            List.of(new PlayerView("Anna", true, true, true)),
            List.of(new PlayerView("Ben", false, false, false)));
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
    var anna = new Player(new Nickname("Anna"), Team.RED, true, true);
    var room = new Room("ABCDE", List.of(anna), null, null, List.of(), null, null, null, 12);
    var roundStarted = new MatchEffect.RoundStarted(2, 3);

    assertThat(RoomProjection.effectFor(roundStarted, room, anna.nickname()))
        .contains(new RoundStarted(2, 3));
    assertThat(RoomProjection.spectatorEffectFor(roundStarted)).contains(new RoundStarted(2, 3));
  }

  @Test
  void theEndOfTheEveningReachesPlayersAndScreensWithTheWinnerOrNoneForADraw() {
    var anna = new Player(new Nickname("Anna"), Team.RED, true, true);
    var room = new Room("ABCDE", List.of(anna), null, null, List.of(), null, null, null, 12);
    var wonByBlue = new MatchEffect.EveningFinished(Optional.of(Team.BLUE));
    var draw = new MatchEffect.EveningFinished(Optional.empty());

    assertThat(RoomProjection.effectFor(wonByBlue, room, anna.nickname()))
        .contains(new EveningFinished(Team.BLUE));
    assertThat(RoomProjection.spectatorEffectFor(draw)).contains(new EveningFinished(null));
  }

  private static Room withRecordingRoundStartedBy(Nickname admin, Nickname answerer, Room room) {
    var recordingRound = new RecordingRound();
    return room.withPlaylistEntryAddedBy(admin, "recordingRound", Map.of())
        .startedBy(
            admin,
            Instant.EPOCH,
            7,
            (entry, start) ->
                new Round<>(
                    recordingRound, recordingRound.start(recordingRound.defaultSettings(), start)))
        .withRoundActionBy(answerer, RoundAction.BUZZ, RoundInput.none(), Instant.EPOCH)
        .room();
  }
}
