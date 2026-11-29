package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class RoomTest {

  @Test
  void whoeverOpensARoomIsItsPlayerInTheChosenTeamAndItsAdmin() {
    Room room = Room.openedBy("ABCDE", new Nickname("Marc"), Team.BLUE);

    assertThat(room.players())
        .containsExactly(new Player(new Nickname("Marc"), Team.BLUE, true, true));
  }

  @Test
  void seatsATwelfthPlayer() {
    Room room = Room.openedBy("ABCDE", new Nickname("Spieler 1"), Team.RED);
    for (int number = 2; number <= 11; number++) {
      room = room.joinedBy(new Nickname("Spieler " + number), Team.RED);
    }

    assertThat(room.joinedBy(new Nickname("Spieler 12"), Team.BLUE).players()).hasSize(12);
  }
}
