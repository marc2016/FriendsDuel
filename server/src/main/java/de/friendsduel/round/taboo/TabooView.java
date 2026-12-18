package de.friendsduel.round.taboo;

import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.taboo.TabooPhase.Closing;
import de.friendsduel.round.taboo.TabooPhase.Explaining;
import de.friendsduel.round.taboo.TabooPhase.Over;
import de.friendsduel.round.taboo.TabooPhase.Ready;
import de.friendsduel.taboo.ForbiddenWord;
import de.friendsduel.taboo.TabooCard;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.jspecify.annotations.Nullable;

/**
 * What one receiver sees. The running card goes only to the explainer and the guardians; variants,
 * word forms and later cards go to no one.
 */
public record TabooView(
    TabooStage phase,
    int turnNumber,
    int turnCount,
    @Nullable Team team,
    @Nullable String explainer,
    @Nullable TabooRole role,
    @Nullable TabooCardView card,
    TabooExplaining explaining,
    List<TabooLine> lines,
    int turnPoints,
    List<TabooDoneCard> doneCards,
    @Nullable TabooPreviousTurn previousTurn,
    Map<Team, Integer> roundPoints,
    int cardsLeft) {

  public record TabooCardView(String term, List<String> forbidden) {}

  static TabooView of(Taboo state, Viewer viewer) {
    Optional<TabooRole> role = roleOf(state, viewer);
    boolean seesCard = role.filter(seeing -> seeing != TabooRole.GUESSER).isPresent();
    TabooCardView card =
        seesCard ? state.runningCard().map(TabooView::cardView).orElse(null) : null;
    boolean showsTurn = !(state.phase() instanceof Closing) && !(state.phase() instanceof Over);
    return new TabooView(
        phaseName(state.phase()),
        Math.min(state.turn() + 1, state.turns().size()),
        state.turns().size(),
        showsTurn ? state.currentTurn().map(TabooTurn::team).orElse(null) : null,
        showsTurn ? state.currentTurn().map(turn -> turn.explainer().value()).orElse(null) : null,
        role.orElse(null),
        card,
        state.settings().explaining(),
        state.lines(),
        state.turnPoints(),
        state.doneCards(),
        state.phase() instanceof Ready || state.phase() instanceof Closing
            ? state.previousTurn()
            : null,
        state.points(),
        state.deck().size() - state.nextCard());
  }

  private static Optional<TabooRole> roleOf(Taboo state, Viewer viewer) {
    if (!(viewer instanceof Viewer.Player player)
        || !state.participates(player.nickname())
        || state.phase() instanceof Over
        || state.phase() instanceof Closing) {
      return Optional.empty();
    }
    if (state.isExplainer(player.nickname())) {
      return Optional.of(TabooRole.EXPLAINER);
    }
    if (state.isGuardian(player.nickname())) {
      return Optional.of(TabooRole.GUARDIAN);
    }
    return state.isGuesser(player.nickname()) ? Optional.of(TabooRole.GUESSER) : Optional.empty();
  }

  private static TabooCardView cardView(TabooCard card) {
    return new TabooCardView(
        card.term(), card.forbidden().stream().map(ForbiddenWord::word).toList());
  }

  private static TabooStage phaseName(TabooPhase phase) {
    return switch (phase) {
      case Ready ready -> TabooStage.READY;
      case Explaining explaining -> TabooStage.EXPLAINING;
      case Closing closing -> TabooStage.CLOSING;
      case Over over -> TabooStage.OVER;
    };
  }
}
