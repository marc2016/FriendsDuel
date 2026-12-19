package de.friendsduel.protocol;

import de.friendsduel.room.Team;
import java.util.List;
import org.jspecify.annotations.Nullable;

public record MatchView(
    List<TeamScoreView> scores,
    RoundView round,
    @Nullable Team winner,
    @Nullable UpcomingRoundView upcoming,
    List<String> ready,
    @Nullable PauseView pause,
    boolean roundSkipped,
    List<RoundTallyView> rounds,
    List<ScoreCorrectionView> corrections,
    List<WheelFieldView> wheel,
    @Nullable LeadView lead) {}
