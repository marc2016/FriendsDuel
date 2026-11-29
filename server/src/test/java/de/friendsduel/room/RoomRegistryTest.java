package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.time.Clock;
import java.time.Instant;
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

  @Test
  void aRoomSavedBeforeRoomsKeptTheirTimesCountsAsOpenedAndLastActiveWhenItWasSaved() {
    var store = new InMemoryRoomStore();
    Instant savedAt = Instant.parse("2026-11-28T20:00:00Z");
    store.save(Room.openedBy("AAAAA", new Nickname("Anna"), Team.RED), savedAt);

    Room restored = new RoomRegistry(store, Clock.systemUTC()).find("AAAAA");

    assertThat(restored.openedAt()).isEqualTo(savedAt);
    assertThat(restored.lastActivityAt()).isEqualTo(savedAt);
  }

  @Test
  void aChangeThatLeavesTheRoomAsItIsIsNoActivity() {
    Instant opening = Instant.parse("2026-11-28T20:00:00Z");
    Clock clock = mock(Clock.class);
    when(clock.instant()).thenReturn(opening, opening.plusSeconds(60));
    var registry = new RoomRegistry(new InMemoryRoomStore(), clock);
    String code = registry.open(new Nickname("Anna"), Team.RED).code();

    Room unchanged = registry.change(code, room -> room);

    assertThat(unchanged.lastActivityAt()).isEqualTo(opening);
  }
}
