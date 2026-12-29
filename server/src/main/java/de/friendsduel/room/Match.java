package de.friendsduel.room;

import de.friendsduel.round.Round;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStarter;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.SplittableRandom;
import java.util.UUID;
import java.util.function.Predicate;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

public record Match(
    Map<Team, Integer> scores,
    int roundIndex,
    @Nullable Round<?> round,
    long seed,
    TurnOrder turnOrder,
    List<Nickname> ready,
    Pauses pauses,
    boolean roundSkipped,
    List<RoundTally> tallies,
    List<ScoreCorrection> corrections,
    @Nullable UUID evening,
    List<Integer> order) {

  // Evenings saved before they kept their rounds and corrections have none of either; those
  // started before there were accounts have no id and do not count.
  public Match {
    if (tallies == null) {
      tallies = List.of();
    }
    if (corrections == null) {
      corrections = List.of();
    }
    // Evenings saved before they kept an order play the playlist from top to bottom; the room
    // fills that in, since only it knows the length of the playlist.
    if (order == null) {
      order = List.of();
    }
  }

  /** Positions of the playlist in the order they are played: as arranged or as the wheel picks. */
  static List<Integer> orderOf(int entries, EveningOrder eveningOrder, long seed) {
    var positions = new ArrayList<Integer>();
    for (int position = 0; position < entries; position++) {
      positions.add(position);
    }
    if (eveningOrder == EveningOrder.WHEEL) {
      // A uniform shuffle is a wheel on which every remaining field is equally likely and the
      // field it lands on leaves the wheel. Drawn once from the chance of the evening, so the
      // result of every spin is fixed before any wheel turns, and no device can change it.
      var chance = new SplittableRandom(seed ^ WHEEL_SALT);
      for (int last = positions.size() - 1; last > 0; last--) {
        Collections.swap(positions, last, chance.nextInt(last + 1));
      }
    }
    return List.copyOf(positions);
  }

  private static final long WHEEL_SALT = 0x5EED_0F_3EE1L;

  Match withOrderIfMissing(int entries) {
    return order.size() == entries ? this : withOrder(orderOf(entries, EveningOrder.FIXED, seed));
  }

  /** The position in the playlist of the round with this index. */
  public int positionOf(int roundIndex) {
    return order.get(roundIndex);
  }

  // Before the first round the evening stands in the round break that announces it: no round runs
  // yet, and the next one has the index 0.
  static Match start(
      Map<Team, List<Nickname>> order, Instant now, long seed, List<Integer> positions) {
    return new Match(
        Team.perTeam(team -> 0),
        -1,
        null,
        seed,
        TurnOrder.fixedAt(order),
        List.of(),
        Pauses.none(),
        false,
        List.of(),
        List.of(),
        eveningIdOf(now, seed),
        positions);
  }

  boolean hasARound() {
    return round != null;
  }

  Match withNextRound(
      PlaylistEntry entry, Predicate<Nickname> connected, Instant now, RoundStarter roundStarter) {
    int nextIndex = roundIndex + 1;
    TurnOrder nextTurnOrder = turnOrder.forNextRound(connected);
    return new Match(
        scores,
        nextIndex,
        roundStarter.start(entry, roundStart(nextIndex, nextTurnOrder, now, seed)),
        seed,
        nextTurnOrder,
        List.of(),
        pauses.forNextRound(),
        false,
        tallies,
        corrections,
        evening,
        order);
  }

  Match withLateJoiner(Nickname player, Team team) {
    return withTurnOrder(turnOrder.withLateJoiner(player, team), ready);
  }

  /** Lets the player into the running round, if it still takes someone. */
  Match withLatePlayerInTheRound(Nickname player, Team team) {
    if (isOver() || takesPartInTheRound(player)) {
      return this;
    }
    return round
        .withLatePlayer(player, team)
        .map(joined -> withRound(joined, turnOrder.withPlayerInTheRound(player, team)))
        .orElse(this);
  }

  private Match withRound(Round<?> changedRound, TurnOrder changedTurnOrder) {
    return new Match(
        scores,
        roundIndex,
        changedRound,
        seed,
        changedTurnOrder,
        ready,
        pauses,
        roundSkipped,
        tallies,
        corrections,
        evening,
        order);
  }

  Match withoutPlayer(Nickname player) {
    return withTurnOrder(turnOrder.without(player), TurnOrder.withoutPlayer(ready, player));
  }

  Match withPlayerMovedTo(Nickname player, Team team) {
    return withTurnOrder(turnOrder.without(player).withLateJoiner(player, team), ready);
  }

  Match withReady(Nickname player) {
    if (ready.contains(player)) {
      return this;
    }
    return withTurnOrder(turnOrder, TurnOrder.appended(ready, player));
  }

  Match pausedAt(Instant now, PauseCause cause) {
    return withPauses(pauses.pausedAt(now, cause));
  }

  Match inIntroAt(Instant now, List<Greeting> greetings) {
    return withPauses(pauses.inIntroAt(now, greetings));
  }

  Match withPauseEndingAt(Instant end, List<Team> missingTeams) {
    return withPauses(pauses.endingAt(end, missingTeams));
  }

  Match withPauseCause(PauseCause cause) {
    return withPauses(pauses.withCause(cause));
  }

  Match resumedAt(Instant now, List<Team> missingTeams) {
    return withPauses(pauses.resumedAt(now, missingTeams));
  }

  Match withTurnEndingOnResume() {
    return withPauses(pauses.withTurnEndingOnResume());
  }

  Match withTeamsBack(List<Team> missingTeams) {
    return withPauses(pauses.withTeamsBack(missingTeams));
  }

  Match withScoreCorrected(Team team, int amount) {
    return new Match(
        Team.perTeam(each -> scores.get(each) + (each == team ? amount : 0)),
        roundIndex,
        round,
        seed,
        turnOrder,
        ready,
        pauses,
        roundSkipped,
        tallies,
        appended(corrections, new ScoreCorrection(roundIndex, team, amount)),
        evening,
        order);
  }

  Match withRoundSkipped() {
    return new Match(
        scores,
        roundIndex,
        round,
        seed,
        turnOrder,
        ready,
        pauses.withoutTurnEndingOnResume(),
        true,
        appended(tallies, new RoundTally(roundIndex, Map.of(), true)),
        corrections,
        evening,
        order);
  }

  boolean takesPartInTheRound(Nickname player) {
    return turnOrder.takesPartInTheRound(player);
  }

  Optional<TimeLimit> timeLimit() {
    return round.timeLimit().map(pauses::shifted);
  }

  Optional<Instant> wakeUpAt() {
    return round.wakeUpAt().map(pauses::shifted);
  }

  Optional<Instant> questionStartsAt() {
    return round.questionStartsAt().map(pauses::shifted);
  }

  Optional<Instant> resultEndsAt() {
    return round.resultEndsAt().map(pauses::shifted);
  }

  Optional<Instant> signalAt() {
    return round.signalAt().map(pauses::shifted);
  }

  boolean isOver() {
    return roundSkipped || round.pointsOnceOver().isPresent();
  }

  Optional<Team> leader() {
    if (scores.values().stream().distinct().count() == 1) {
      return Optional.empty();
    }
    return scores.entrySet().stream().max(Map.Entry.comparingByValue()).map(Map.Entry::getKey);
  }

  RoundStep<Match> after(RoundEvent event, int multiplier) {
    if (isOver()) {
      return RoundStep.withoutEffects(this);
    }
    RoundStep<? extends Round<?>> step = round.after(event);
    Round<?> roundAfter = step.state();
    Optional<Map<Team, Integer>> pointsOfRound =
        roundAfter
            .pointsOnceOver()
            .map(points -> Team.perTeam(team -> multiplier * points.getOrDefault(team, 0)));
    return new RoundStep<>(
        new Match(
            Team.perTeam(
                team -> scores.get(team) + pointsOfRound.map(points -> points.get(team)).orElse(0)),
            roundIndex,
            roundAfter,
            seed,
            turnOrder,
            ready,
            pauses,
            roundSkipped,
            pointsOfRound
                .map(points -> appended(tallies, new RoundTally(roundIndex, points, false)))
                .orElse(tallies),
            corrections,
            evening,
            order),
        step.effects(),
        step.light() && pointsOfRound.isEmpty());
  }

  private Match withTurnOrder(TurnOrder changedTurnOrder, List<Nickname> changedReady) {
    return new Match(
        scores,
        roundIndex,
        round,
        seed,
        changedTurnOrder,
        changedReady,
        pauses,
        roundSkipped,
        tallies,
        corrections,
        evening,
        order);
  }

  private Match withOrder(List<Integer> changedOrder) {
    return new Match(
        scores,
        roundIndex,
        round,
        seed,
        turnOrder,
        ready,
        pauses,
        roundSkipped,
        tallies,
        corrections,
        evening,
        changedOrder);
  }

  private Match withPauses(Pauses changedPauses) {
    return new Match(
        scores,
        roundIndex,
        round,
        seed,
        turnOrder,
        ready,
        changedPauses,
        roundSkipped,
        tallies,
        corrections,
        evening,
        order);
  }

  private static <T> List<T> appended(List<T> list, T element) {
    return Stream.concat(list.stream(), Stream.of(element)).toList();
  }

  // Derived like any chance from the seed, so that the same events lead to the same evening. The
  // seed drawn at random for every start keeps the evenings of the server apart.
  private static UUID eveningIdOf(Instant start, long seed) {
    return UUID.nameUUIDFromBytes((start + "/" + seed).getBytes(StandardCharsets.UTF_8));
  }

  // Each round draws its chance from its own seed, so that rounds do not repeat each other.
  private static RoundStart roundStart(int index, TurnOrder turnOrder, Instant now, long seed) {
    return new RoundStart(turnOrder.lineUp(), now, seed + index);
  }
}
