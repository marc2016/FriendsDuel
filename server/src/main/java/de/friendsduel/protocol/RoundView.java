package de.friendsduel.protocol;

import de.friendsduel.round.RoundAction;
import java.util.List;
import org.jspecify.annotations.Nullable;

public record RoundView(
    int number,
    int count,
    int multiplier,
    String roundType,
    @Nullable Long timeLimitStart,
    @Nullable Long deadline,
    @Nullable Long signalAt,
    List<String> atTurn,
    boolean everyoneAtTurn,
    List<RoundAction> allowedActions,
    Object content) {}
