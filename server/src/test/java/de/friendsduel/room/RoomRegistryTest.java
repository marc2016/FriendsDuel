package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class RoomRegistryTest {

  private final RoomRegistry rooms = new RoomRegistry();

  @Test
  void keepsAnOpenedRoomWithItsOpener() {
    var opener = new Player("Marc", Team.RED, true);

    Room room = rooms.open(opener);

    assertThat(room.players()).containsExactly(opener);
    assertThat(rooms.count()).isEqualTo(1);
  }

  @Test
  void givesEachRoomItsOwnCodeEvenWhenTheCodeSourceRepeatsItself() {
    var codes = List.of("AAAAA", "AAAAA", "BBBBB").iterator();
    var registry = new RoomRegistry(codes::next);

    Room first = registry.open(new Player("Anna", Team.RED, true));
    Room second = registry.open(new Player("Ben", Team.BLUE, true));

    assertThat(first.code()).isEqualTo("AAAAA");
    assertThat(second.code()).isEqualTo("BBBBB");
  }
}
