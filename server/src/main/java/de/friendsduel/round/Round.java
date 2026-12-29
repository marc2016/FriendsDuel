package de.friendsduel.round;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public record Round<R>(RoundType<?, R> type, R state) {

  public RoundStep<Round<R>> after(RoundEvent event) {
    RoundStep<R> step = type.handle(state, event);
    return new RoundStep<>(new Round<>(type, step.state()), step.effects(), step.light());
  }

  public boolean allows(Nickname player, RoundAction action) {
    return type.allows(state, player, action);
  }

  public void checkInput(Nickname player, RoundAction action, RoundInput input) {
    type.checkInput(state, player, action, input);
  }

  public Optional<Round<R>> withLatePlayer(Nickname player, Team team) {
    return type.withLatePlayer(state, player, team).map(joined -> new Round<>(type, joined));
  }

  public Record viewFor(Viewer viewer) {
    return type.viewFor(state, viewer);
  }

  public Optional<TimeLimit> timeLimit() {
    return type.timeLimit(state);
  }

  public Optional<Instant> wakeUpAt() {
    return type.wakeUpAt(state);
  }

  public Optional<Instant> questionStartsAt() {
    return type.questionStartsAt(state);
  }

  public Optional<Instant> resultEndsAt() {
    return type.resultEndsAt(state);
  }

  public Optional<Instant> signalAt() {
    return type.signalAt(state);
  }

  public Optional<BotMove> botMove(Nickname bot, BotLevel level, BotMind mind) {
    if (level.thinks()) {
      return type.thinkingBotsCanPlay()
          ? type.thinkingBotMove(state, bot, level, mind)
          : Optional.empty();
    }
    return type.botsCanPlay() ? type.botMove(state, bot, level) : Optional.empty();
  }

  public List<CatalogEntry> entriesInPlay(Nickname player) {
    return type.entriesInPlay(state, player);
  }

  public Optional<Map<Team, Integer>> pointsOnceOver() {
    return type.pointsOnceOver(state);
  }
}
