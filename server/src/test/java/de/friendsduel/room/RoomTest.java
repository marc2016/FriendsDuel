package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class RoomTest {

  @Test
  void whoeverOpensARoomIsItsPlayerInTheChosenTeamAndItsAdmin() {
    Room room = Room.openedBy("ABCDE", new Nickname("Marc"), Team.BLUE);

    assertThat(room.players()).containsExactly(new Player(new Nickname("Marc"), Team.BLUE, true));
    assertThat(room.admin()).isEqualTo(new Player(new Nickname("Marc"), Team.BLUE, true));
  }
}
