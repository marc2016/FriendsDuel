package de.friendsduel.round.hotpotato;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import org.jspecify.annotations.Nullable;

/** Where the round stands. */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
@JsonSubTypes({
  @JsonSubTypes.Type(HotPotatoPhase.Holding.class),
  @JsonSubTypes.Type(HotPotatoPhase.Popped.class),
  @JsonSubTypes.Type(HotPotatoPhase.Over.class)
})
sealed interface HotPotatoPhase {

  /**
   * Someone holds the potato.
   *
   * @param lastTapAt when the last counted tap of the holder came, empty before the first
   * @param heldSince when the holder got the potato
   * @param popsAt when it pops; secret, never in a view
   * @param jumps throws and jumps in this pass so far, so that every draw gets its own chance
   */
  @JsonTypeName("holding")
  record Holding(
      Nickname holder,
      int taps,
      @Nullable Instant lastTapAt,
      Instant heldSince,
      Instant popsAt,
      int jumps)
      implements HotPotatoPhase {

    Holding passedTo(Nickname next, Instant at) {
      return new Holding(next, 0, null, at, popsAt, jumps + 1);
    }

    boolean cool() {
      return taps >= HotPotatoRules.TAPS_NEEDED;
    }
  }

  /** The potato popped at {@code holder}; the next pass begins at {@code nextAt}. */
  @JsonTypeName("popped")
  record Popped(Nickname holder, Team team, Instant nextAt) implements HotPotatoPhase {}

  @JsonTypeName("over")
  record Over() implements HotPotatoPhase {}
}
