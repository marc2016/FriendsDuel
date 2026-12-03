package de.friendsduel.protocol;

import de.friendsduel.round.RoundAction;
import java.util.Objects;
import org.jspecify.annotations.Nullable;

public record ActInRound(RoundAction action, @Nullable String text, @Nullable Integer choice)
    implements ClientMessage {

  public ActInRound {
    Objects.requireNonNull(action);
  }
}
