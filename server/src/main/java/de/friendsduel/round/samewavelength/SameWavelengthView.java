package de.friendsduel.round.samewavelength;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.samewavelength.WavelengthPhase.Adjusting;
import de.friendsduel.round.samewavelength.WavelengthPhase.Hinting;
import de.friendsduel.round.samewavelength.WavelengthPhase.LastCall;
import de.friendsduel.round.samewavelength.WavelengthPhase.Over;
import de.friendsduel.round.samewavelength.WavelengthPhase.Revealed;
import de.friendsduel.wavelength.WavelengthScale;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.jspecify.annotations.Nullable;

/**
 * What one receiver sees. Until a turn is revealed the target goes only to the giver, and the tips
 * of the other team only to that team; everybody sees who has tipped.
 */
public record SameWavelengthView(
    WavelengthStage phase,
    int turnNumber,
    int turnCount,
    boolean together,
    @Nullable Team team,
    @Nullable String giver,
    @Nullable WavelengthRole role,
    @Nullable String left,
    @Nullable String right,
    @Nullable Integer target,
    @Nullable String hint,
    List<WavelengthPointer> pointers,
    List<String> tipped,
    List<WavelengthTip> tips,
    @Nullable WavelengthResult result,
    Map<Team, Integer> roundPoints) {

  static SameWavelengthView of(SameWavelength state, Viewer viewer) {
    WavelengthTurn turn = state.turn();
    if (turn == null) {
      return new SameWavelengthView(
          WavelengthStage.OVER,
          0,
          0,
          state.together(),
          null,
          null,
          null,
          null,
          null,
          null,
          null,
          List.of(),
          List.of(),
          List.of(),
          null,
          state.points());
    }
    Optional<WavelengthRole> role =
        viewer instanceof Viewer.Player player ? state.roleOf(player.nickname()) : Optional.empty();
    WavelengthResult result = state.phase() instanceof Revealed revealed ? revealed.result() : null;
    boolean open = result != null || state.phase() instanceof Over;
    WavelengthScale scale = state.scale();
    return new SameWavelengthView(
        stageOf(state.phase()),
        turn.slot() + 1,
        state.scales().size(),
        state.together(),
        turn.team(),
        turn.giver().value(),
        role.orElse(null),
        scale.left(),
        scale.right(),
        open || role.filter(WavelengthRole.GIVER::equals).isPresent() ? state.target() : null,
        turn.hint(),
        turn.pointers(),
        turn.tips().stream().map(WavelengthTip::player).toList(),
        open || role.filter(WavelengthRole.OPPONENT::equals).isPresent() ? turn.tips() : List.of(),
        result,
        state.points());
  }

  private static WavelengthStage stageOf(WavelengthPhase phase) {
    return switch (phase) {
      case Hinting hinting -> WavelengthStage.HINTING;
      case Adjusting adjusting -> WavelengthStage.ADJUSTING;
      case LastCall lastCall -> WavelengthStage.LAST_CALL;
      case Revealed revealed -> WavelengthStage.REVEALED;
      case Over over -> WavelengthStage.OVER;
    };
  }
}
