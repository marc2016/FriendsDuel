package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.ArtificialTime;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.NullSource;
import org.junit.jupiter.params.provider.ValueSource;

class RoomRegistryTest {

  @Test
  void keepsNoRoomWhenOpeningIsRejected() {
    var codes = List.of("AAAAA", "AAAAA").iterator();
    var registry = new RoomRegistry(codes::next, new InMemoryRoomStore(), Clock.systemUTC());

    assertThatThrownBy(() -> registry.open(new Nickname("Marc"), null, null))
        .isInstanceOf(RejectionException.class);

    assertThat(registry.open(new Nickname("Marc"), Team.RED, null).code()).isEqualTo("AAAAA");
  }

  @Test
  void opensTheRoomWithTheFigureOfWhoeverOpensIt() {
    var registry = new RoomRegistry(new InMemoryRoomStore(), Clock.systemUTC());
    var figure = Avatar.fallbackFor(new Nickname("Ben"));

    Room opened = registry.open(new Nickname("Marc"), Team.RED, figure);

    assertThat(opened.players()).extracting(Player::avatar).containsExactly(figure);
  }

  @Test
  void givesEachRoomItsOwnCodeEvenWhenTheCodeSourceRepeatsItself() {
    var codes = List.of("AAAAA", "AAAAA", "BBBBB").iterator();
    var registry = new RoomRegistry(codes::next, new InMemoryRoomStore(), Clock.systemUTC());

    Room first = registry.open(new Nickname("Anna"), Team.RED, null);
    Room second = registry.open(new Nickname("Ben"), Team.BLUE, null);

    assertThat(first.code()).isEqualTo("AAAAA");
    assertThat(second.code()).isEqualTo("BBBBB");
  }

  @Test
  void doesNotGiveANewRoomTheCodeOfASavedRoomThatWasLeftOutAtTheRestart() {
    var codes = List.of("AAAAA", "BBBBB").iterator();
    var registry =
        new RoomRegistry(codes::next, new StoreHoldingAnUnreadableRoom(), Clock.systemUTC());

    Room opened = registry.open(new Nickname("Anna"), Team.RED, null);

    assertThat(opened.code()).isEqualTo("BBBBB");
  }

  @ParameterizedTest
  @NullSource
  @ValueSource(strings = {"", "   ", "\t"})
  void asksForTheCodeWhenTheSearchHasNone(String code) {
    var registry = new RoomRegistry(new InMemoryRoomStore(), Clock.systemUTC());

    assertThatThrownBy(() -> registry.find(code))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte gib einen Raum-Code ein.");
  }

  @Test
  void saysThatNoRoomExistsForAnUnknownCode() {
    var registry = new RoomRegistry(new InMemoryRoomStore(), Clock.systemUTC());

    assertThatThrownBy(() -> registry.find("NOROOM"))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Diesen Raum gibt es nicht. Prüfe den Code oder eröffne selbst einen Raum.");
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
    var time = new ArtificialTime();
    var registry = new RoomRegistry(new InMemoryRoomStore(), time);
    Instant opening = time.instant();
    String code = registry.open(new Nickname("Anna"), Team.RED, null).code();
    time.advanceBy(Duration.ofMinutes(1));

    Room unchanged = registry.change(code, room -> room);

    assertThat(unchanged.lastActivityAt()).isEqualTo(opening);
  }

  @Test
  void showsEveryChangeOfARoomBeforeAndAfterToTheHookBeforeTheRoomIsSaved() {
    var store = new InMemoryRoomStore();
    var seenByTheHook = new ArrayList<String>();
    var registry =
        new RoomRegistry(
            store,
            Clock.systemUTC(),
            (before, after) ->
                seenByTheHook.add(
                    before.players().size()
                        + " -> "
                        + after.players().size()
                        + ", saved with "
                        + store.all().getFirst().room().players().size()));
    String code = registry.open(new Nickname("Anna"), Team.RED, null).code();

    registry.change(code, room -> room.joinedBy(new Nickname("Ben"), Team.BLUE));

    assertThat(seenByTheHook).containsExactly("1 -> 2, saved with 1");
    assertThat(store.all().getFirst().room().players()).hasSize(2);
  }

  @Test
  void keepsALightChangeWithoutSavingItUntilItIsSavedOnPurpose() {
    var store = new InMemoryRoomStore();
    var registry = new RoomRegistry(store, Clock.systemUTC());
    String code = registry.open(new Nickname("Anna"), Team.RED, null).code();

    boolean firstUnsaved =
        registry.changeLightly(code, room -> room.joinedBy(new Nickname("Ben"), Team.BLUE));
    boolean secondUnsaved =
        registry.changeLightly(code, room -> room.joinedBy(new Nickname("Cleo"), Team.BLUE));

    assertThat(firstUnsaved).isTrue();
    assertThat(secondUnsaved).isFalse();
    assertThat(registry.find(code).players()).hasSize(3);
    assertThat(store.all().getFirst().room().players()).hasSize(1);
    registry.saveIfUnsaved(code);
    assertThat(store.all().getFirst().room().players()).hasSize(3);
  }

  @Test
  void aNormalChangeOrShuttingDownSavesALightChangeBeforeIt() {
    var store = new InMemoryRoomStore();
    var registry = new RoomRegistry(store, Clock.systemUTC());
    String code = registry.open(new Nickname("Anna"), Team.RED, null).code();
    registry.changeLightly(code, room -> room.joinedBy(new Nickname("Ben"), Team.BLUE));

    registry.change(code, room -> room);
    assertThat(store.all().getFirst().room().players()).hasSize(2);
    assertThat(registry.changeLightly(code, room -> room.joinedBy(new Nickname("Cleo"), Team.BLUE)))
        .isTrue();
    registry.close();

    assertThat(store.all().getFirst().room().players()).hasSize(3);
  }

  private static final class StoreHoldingAnUnreadableRoom implements RoomStore {

    @Override
    public void save(Room room, Instant savedAt) {}

    @Override
    public void delete(String code) {}

    @Override
    public List<SavedRoom> all() {
      return List.of();
    }

    @Override
    public boolean holds(String code) {
      return code.equals("AAAAA");
    }
  }
}
