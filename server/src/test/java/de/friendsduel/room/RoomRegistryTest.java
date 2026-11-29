package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Clock;
import java.util.List;
import org.junit.jupiter.api.Test;

class RoomRegistryTest {

  @Test
  void keepsNoRoomWhenOpeningIsRejected() {
    var codes = List.of("AAAAA", "AAAAA").iterator();
    var registry = new RoomRegistry(codes::next, new InMemoryRoomStore(), Clock.systemUTC());

    assertThatThrownBy(() -> registry.open(new Nickname("Marc"), null))
        .isInstanceOf(RejectionException.class);

    assertThat(registry.open(new Nickname("Marc"), Team.RED).code()).isEqualTo("AAAAA");
  }

  @Test
  void givesEachRoomItsOwnCodeEvenWhenTheCodeSourceRepeatsItself() {
    var codes = List.of("AAAAA", "AAAAA", "BBBBB").iterator();
    var registry = new RoomRegistry(codes::next, new InMemoryRoomStore(), Clock.systemUTC());

    Room first = registry.open(new Nickname("Anna"), Team.RED);
    Room second = registry.open(new Nickname("Ben"), Team.BLUE);

    assertThat(first.code()).isEqualTo("AAAAA");
    assertThat(second.code()).isEqualTo("BBBBB");
  }

  @Test
  void treatsAMissingCodeAsARoomThatDoesNotExist() {
    var registry = new RoomRegistry(new InMemoryRoomStore(), Clock.systemUTC());

    assertThatThrownBy(() -> registry.find(null))
        .isInstanceOf(RejectionException.class)
        .hasMessageContaining("Diesen Raum gibt es nicht");
  }
}
