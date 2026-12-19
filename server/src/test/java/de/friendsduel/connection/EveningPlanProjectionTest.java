package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.protocol.LeadView;
import de.friendsduel.protocol.PlaylistEntryView;
import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.WheelFieldView;
import de.friendsduel.room.BuzzForPointsRound;
import de.friendsduel.room.EveningOrder;
import de.friendsduel.room.EveningPreview;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Room;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundTypes;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class EveningPlanProjectionTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final RoundTypes NO_ROUND_TYPES =
      new RoundTypes(List.of(), JsonMapper.builder().build());
  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START = Instant.EPOCH;

  @Test
  void inTheLobbyOfASurpriseOthersGetFaceDownCardsWithTheMultiplierAndTheRoomAdminEverything() {
    Room lobby = surpriseLobby(EveningOrder.FIXED).withMultiplierSetBy(ANNA, 1, 3);

    RoomView ofBen = RoomProjection.viewFor(lobby, BEN, NO_ROUND_TYPES, START);
    RoomView ofScreen = RoomProjection.spectatorViewFor(lobby, NO_ROUND_TYPES, START);
    RoomView ofAnna = RoomProjection.viewFor(lobby, ANNA, NO_ROUND_TYPES, START);

    for (RoomView hidden : List.of(ofBen, ofScreen)) {
      assertThat(hidden.playlist())
          .containsExactly(
              new PlaylistEntryView(null, null, 1, true),
              new PlaylistEntryView(null, null, 3, true),
              new PlaylistEntryView(null, null, 1, true));
      assertThat(JSON.writeValueAsString(hidden)).doesNotContain("buzzForPoints");
    }
    assertThat(ofAnna.playlist()).extracting(PlaylistEntryView::hidden).containsOnly(false);
    assertThat(ofAnna.preview()).isEqualTo(EveningPreview.SURPRISE);
  }

  @Test
  void whileTheWheelSpinsNobodyButTheRoomAdminLearnsTheGameUntilItStops() {
    Room spinning =
        surpriseLobby(EveningOrder.WHEEL).startedBy(ANNA, START, 7, BuzzForPointsRound::start);
    int landed = spinning.match().positionOf(0);

    RoomView ofBen = RoomProjection.viewFor(spinning, BEN, NO_ROUND_TYPES, START.plusSeconds(1));
    assertThat(JSON.writeValueAsString(ofBen)).doesNotContain("buzzForPoints");
    assertThat(ofBen.match().wheel())
        .containsExactly(
            new WheelFieldView(0, 1, null),
            new WheelFieldView(1, 1, null),
            new WheelFieldView(2, 1, null));
    assertThat(ofBen.match().lead())
        .isEqualTo(new LeadView(0, 5_000, 8_000, true, landed, 1, null));
    assertThat(ofBen.match().round().content()).isEqualTo(Map.of());

    RoomView landedForBen =
        RoomProjection.viewFor(spinning, BEN, NO_ROUND_TYPES, START.plusSeconds(5));
    assertThat(landedForBen.match().lead().roundType()).isEqualTo("buzzForPoints");
    assertThat(landedForBen.playlist().get(landed).hidden()).isFalse();
    assertThat(landedForBen.playlist().stream().filter(PlaylistEntryView::hidden)).hasSize(2);
  }

  @Test
  void theWheelNamesNoNextRoundBeforeItSpinsNotEvenToTheRoomAdmin() {
    Room spinning =
        surpriseLobby(EveningOrder.WHEEL)
            .withEveningPreviewSetBy(ANNA, EveningPreview.SHOWN)
            .startedBy(ANNA, START, 7, BuzzForPointsRound::start);
    Room inBreak =
        spinning
            .withLeadEndedIfDue(START.plusSeconds(8))
            .room()
            .withRoundActionBy(
                ANNA,
                de.friendsduel.round.RoundAction.BUZZ,
                de.friendsduel.round.RoundInput.none(),
                START.plusSeconds(9))
            .room();

    RoomView ofAnna = RoomProjection.viewFor(inBreak, ANNA, NO_ROUND_TYPES, START.plusSeconds(9));

    assertThat(ofAnna.match().upcoming()).isNull();
    assertThat(ofAnna.match().lead()).isNull();
    assertThat(ofAnna.match().wheel()).hasSize(2).allMatch(field -> field.roundType() != null);
  }

  private static Room surpriseLobby(EveningOrder order) {
    Room room =
        Room.openedBy("ABCDE", ANNA, Team.RED)
            .joinedBy(BEN, Team.BLUE)
            .withEveningOrderSetBy(ANNA, order)
            .withEveningPreviewSetBy(ANNA, EveningPreview.SURPRISE);
    for (int points : List.of(10, 20, 30)) {
      room = room.withPlaylistEntryAddedBy(ANNA, "buzzForPoints", Map.of("points", points));
    }
    return room;
  }
}
