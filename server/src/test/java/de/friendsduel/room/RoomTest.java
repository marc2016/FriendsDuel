package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.protocol.PlayerView;
import de.friendsduel.protocol.RoomView;
import de.friendsduel.protocol.TeamView;
import java.util.List;
import org.junit.jupiter.api.Test;

class RoomTest {

  @Test
  void lobbyViewShowsBothTeamsWithNameAndTheirPlayers() {
    var anna = new Player("Anna", Team.RED, true);
    var ben = new Player("Ben", Team.BLUE, false);
    var cleo = new Player("Cleo", Team.RED, false);
    var room = new Room("ABCDE", List.of(anna, ben, cleo));

    RoomView view = room.viewFor(ben);

    assertThat(view.teams())
        .containsExactly(
            new TeamView(
                Team.RED,
                "Rot",
                List.of(new PlayerView("Anna", true, false), new PlayerView("Cleo", false, false))),
            new TeamView(Team.BLUE, "Blau", List.of(new PlayerView("Ben", false, true))));
  }
}
