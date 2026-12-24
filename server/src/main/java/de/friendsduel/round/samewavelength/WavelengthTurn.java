package de.friendsduel.round.samewavelength;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * One turn. {@code slot} is its place in the round and names its scale and target; {@code team} is
 * {@code null} when everybody plays together.
 */
record WavelengthTurn(
    int slot,
    @Nullable Team team,
    Nickname giver,
    @Nullable String hint,
    List<WavelengthPointer> pointers,
    List<WavelengthTip> tips) {

  WavelengthTurn {
    pointers = List.copyOf(pointers);
    tips = List.copyOf(tips);
  }

  static WavelengthTurn begun(int slot, @Nullable Team team, Nickname giver) {
    return new WavelengthTurn(slot, team, giver, null, List.of(), List.of());
  }

  WavelengthTurn hinted(String text) {
    return new WavelengthTurn(slot, team, giver, text, pointers, tips);
  }

  /** A pointer keeps its place in the list, because its colour on the screens goes by it. */
  WavelengthTurn pointing(Nickname player, int position, boolean locked) {
    WavelengthPointer changed = new WavelengthPointer(player.value(), position, locked);
    List<WavelengthPointer> all =
        pointerOf(player).isPresent()
            ? pointers.stream()
                .map(pointer -> pointer.player().equals(player.value()) ? changed : pointer)
                .toList()
            : Stream.concat(pointers.stream(), Stream.of(changed)).toList();
    return new WavelengthTurn(slot, team, giver, hint, all, tips);
  }

  WavelengthTurn tipping(Nickname player, WavelengthSide side) {
    return new WavelengthTurn(
        slot,
        team,
        giver,
        hint,
        pointers,
        Stream.concat(
                tips.stream().filter(tip -> !tip.player().equals(player.value())),
                Stream.of(new WavelengthTip(player.value(), side)))
            .toList());
  }

  /** Without the pointer and the tip of a player who was removed. */
  WavelengthTurn without(Nickname player) {
    return new WavelengthTurn(
        slot,
        team,
        giver,
        hint,
        pointers.stream().filter(pointer -> !pointer.player().equals(player.value())).toList(),
        tips.stream().filter(tip -> !tip.player().equals(player.value())).toList());
  }

  Optional<WavelengthPointer> pointerOf(Nickname player) {
    return pointers.stream().filter(pointer -> pointer.player().equals(player.value())).findFirst();
  }

  boolean hasLocked(Nickname player) {
    return pointerOf(player).filter(WavelengthPointer::locked).isPresent();
  }

  boolean hasTipped(Nickname player) {
    return tips.stream().anyMatch(tip -> tip.player().equals(player.value()));
  }
}
