package de.friendsduel.round.timeline;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.timeline.TimelinePhase.Over;
import de.friendsduel.round.timeline.TimelinePhase.Placing;
import de.friendsduel.round.timeline.TimelinePhase.Revealing;
import de.friendsduel.round.timeline.TimelinePhase.Stealing;
import de.friendsduel.timeline.TimelineCard;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. The year, the fact and the source of the current card are missing until
 * it is revealed. The tips are open for everyone: the other team gets its chance only after it has
 * learned that the chosen gap is wrong.
 *
 * @param line the cards on the line by year, while a card is revealed with that card
 * @param teamAtTurn the team that may choose a gap right now
 * @param wrongGap the gap that cannot be chosen any more while the other team steals
 * @param points what the team at turn gets for the right gap
 */
public record TimelineView(
    int cardNumber,
    int cardCount,
    String phase,
    @Nullable TimelineOpenCard card,
    List<TimelineLineCard> line,
    @Nullable Team teamAtTurn,
    @Nullable Integer wrongGap,
    int points,
    boolean countsTwice,
    List<TimelinePlayer> players,
    List<TimelinePlayerTip> tips,
    @Nullable String me,
    @Nullable TimelineReveal reveal,
    Map<Team, Integer> roundPoints) {

  public record TimelineOpenCard(String title, String event, String icon) {}

  public record TimelineLineCard(
      String title, String event, String icon, int year, boolean about) {}

  public record TimelinePlayer(String nickname, Team team) {}

  public record TimelinePlayerTip(String nickname, int gap, boolean locked) {}

  /**
   * @param position the place of the card on the line
   * @param placer the team whose card it was
   * @param scorer the team that found the right gap, if any
   */
  public record TimelineReveal(
      int position, String fact, String source, Team placer, @Nullable Team scorer, int points) {}

  static TimelineView of(Timeline round, Viewer viewer) {
    boolean withoutCards = round.deck().isEmpty();
    @Nullable TimelineCard card = withoutCards ? null : round.card();
    @Nullable Team teamAtTurn = round.atTurn().orElse(null);
    return new TimelineView(
        withoutCards ? 0 : round.current() + 1,
        round.deck().size(),
        nameOf(round.phase()),
        card == null ? null : new TimelineOpenCard(card.title(), card.event(), card.icon()),
        round.line().stream()
            .map(lying ->
                new TimelineLineCard(
                    lying.title(), lying.event(), lying.icon(), lying.year(), lying.about()))
            .toList(),
        teamAtTurn,
        round.phase() instanceof Stealing stealing ? stealing.wrongGap() : null,
        round.phase() instanceof Stealing ? round.stealPoints() : round.points(),
        !withoutCards && round.countsTwice(),
        List.of(Team.values()).stream()
            .flatMap(team ->
                round.participantsOf(team).stream()
                    .map(player -> new TimelinePlayer(player.value(), team)))
            .toList(),
        round.tips().stream()
            .map(tip -> new TimelinePlayerTip(tip.player().value(), tip.gap(), tip.locked()))
            .toList(),
        viewer instanceof Viewer.Player player ? player.nickname().value() : null,
        card != null && round.phase() instanceof Revealing revealing
            ? revealOf(card, revealing.result())
            : null,
        round.roundPoints());
  }

  private static String nameOf(TimelinePhase phase) {
    return switch (phase) {
      case Placing placing -> "placing";
      case Stealing stealing -> "stealing";
      case Revealing revealing -> "revealing";
      case Over over -> "over";
    };
  }

  private static TimelineReveal revealOf(TimelineCard card, TimelineResult result) {
    return new TimelineReveal(
        result.position(),
        card.fact(),
        card.source(),
        result.placer(),
        result.scorer(),
        result.points());
  }
}
