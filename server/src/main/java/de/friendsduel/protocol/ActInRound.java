package de.friendsduel.protocol;

import de.friendsduel.round.RoundAction;
import java.util.Objects;
import org.jspecify.annotations.Nullable;

public record ActInRound(
    RoundAction action,
    @Nullable String text,
    @Nullable Integer choice,
    @Nullable Integer durationMillis)
    implements ClientMessage {

  public ActInRound(RoundAction action, @Nullable String text, @Nullable Integer choice) {
    this(action, text, choice, null);
  }

  public ActInRound {
    Objects.requireNonNull(action);
  }
}
