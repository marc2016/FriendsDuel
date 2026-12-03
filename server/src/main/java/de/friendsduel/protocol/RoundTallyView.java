package de.friendsduel.protocol;

import java.util.List;

public record RoundTallyView(
    int number, int multiplier, List<TeamScoreView> points, boolean skipped) {}
