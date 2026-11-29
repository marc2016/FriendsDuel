package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.protocol.PlayerView;
import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.TeamView;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Player;
import de.friendsduel.room.Room;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundTypes;
import java.time.Instant;
import java.util.List;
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
    var room = new Room("ABCDE", List.of(anna, ben, cleo), null, null, List.of(), null, null, null);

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
    var room = new Room("ABCDE", List.of(anna, ben), null, null, List.of(), null, null, null);

    RoomView view = RoomProjection.viewFor(room, anna.nickname(), NO_ROUND_TYPES, Instant.EPOCH);

    assertThat(view.teams())
        .extracting(TeamView::players)
        .containsExactly(
            List.of(new PlayerView("Anna", true, true, true)),
            List.of(new PlayerView("Ben", false, false, false)));
  }
}
