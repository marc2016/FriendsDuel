package de.friendsduel.round.quizcake;

import static java.util.function.Predicate.not;

import de.friendsduel.quizcake.QuizQuestion;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.quizcake.QuizCakePhase.Answering;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;

/**
 * A round of the quiz. The right answer stays on the server; the views show it only once the
 * question is revealed.
 *
 * @param first the team that chooses the first topic; from then on the teams take turns
 * @param seed the only source of chance in the round
 * @param offered the topics the players vote on, empty without a vote
 * @param pieces the topics of the round, empty until the vote is over
 * @param asked all questions so far; the last one is the current one once its topic is chosen
 * @param optionsShown the four answers of the current question in the order they are shown
 * @param topic the number of the piece the current question is about, or -1 before it is chosen
 * @param votes the topics each player would like, by their place among the offered ones
 * @param finished the players who are done with their vote
 * @param cakes the numbers of the pieces each team already has
 */
record QuizCake(
    QuizCakeSettings settings,
    Map<Team, List<Nickname>> teams,
    Team first,
    long seed,
    List<QuizPiece> offered,
    List<QuizPiece> pieces,
    int current,
    List<QuizQuestion> asked,
    List<String> optionsShown,
    int topic,
    QuizCakePhase phase,
    Map<Nickname, Set<Integer>> votes,
    Set<Nickname> finished,
    List<QuizPick> picks,
    Map<Team, Set<Integer>> cakes,
    Set<Nickname> removed,
    Map<Team, Integer> roundPoints) {

  QuizQuestion question() {
    return asked.getLast();
  }

  int rightOption() {
    return optionsShown.indexOf(question().answer());
  }

  boolean isLastQuestion() {
    return current == settings.questions() - 1;
  }

  static Team opponentOf(Team team) {
    return team == Team.RED ? Team.BLUE : Team.RED;
  }

  /** The team whose question it is; a team without players leaves its turns to the other one. */
  Team atTurn() {
    return atTurn(current);
  }

  private Team atTurn(int question) {
    Team team = question % 2 == 0 ? first : opponentOf(first);
    return participantsOf(team).isEmpty() ? opponentOf(team) : team;
  }

  /** The players of a team take turns with choosing the topic. */
  Nickname chooser() {
    List<Nickname> players = participantsOf(atTurn());
    return players.get(current / 2 % players.size());
  }

  boolean hasPlayers() {
    return participants().findAny().isPresent();
  }

  List<Nickname> participantsOf(Team team) {
    return teams.getOrDefault(team, List.of()).stream().filter(not(removed::contains)).toList();
  }

  Stream<Nickname> participants() {
    return Stream.of(Team.values()).flatMap(team -> participantsOf(team).stream());
  }

  boolean participates(Nickname player) {
    return participants().anyMatch(player::equals);
  }

  Team teamOf(Nickname player) {
    return teams.getOrDefault(Team.RED, List.of()).contains(player) ? Team.RED : Team.BLUE;
  }

  Set<Integer> votesOf(Nickname player) {
    return votes.getOrDefault(player, Set.of());
  }

  boolean everyoneVoted() {
    return participants().allMatch(finished::contains);
  }

  Optional<QuizPick> pickOf(Nickname player) {
    return picks.stream().filter(pick -> pick.player().equals(player)).findFirst();
  }

  boolean mayAnswer(Nickname player) {
    return phase instanceof Answering && participates(player) && pickOf(player).isEmpty();
  }

  boolean everyoneAnswered() {
    return participants().allMatch(player -> pickOf(player).isPresent());
  }

  Set<Integer> cakeOf(Team team) {
    return cakes.getOrDefault(team, Set.of());
  }

  boolean isFull(Team team) {
    return !pieces.isEmpty() && cakeOf(team).size() == pieces.size();
  }

  /** The pieces a team still needs, by their numbers. */
  List<Integer> missingOf(Team team) {
    return IntStream.range(0, pieces.size()).boxed().filter(not(cakeOf(team)::contains)).toList();
  }

  /**
   * Whether the round ends after this question. With a full cake the other team still gets the turn
   * it is due, unless its own cake is full as well.
   */
  boolean endsAfterThis() {
    boolean anyFull = Stream.of(Team.values()).anyMatch(this::isFull);
    return isLastQuestion()
        || !hasPlayers()
        || anyFull && (current % 2 == 1 || isFull(atTurn(current + 1)));
  }

  /** The answer most of the team have tapped; of several, the one that was tapped first. */
  Optional<Integer> optionOf(Team team) {
    Map<Integer, List<QuizPick>> byOption =
        picks.stream()
            .filter(pick -> teamOf(pick.player()) == team)
            .collect(Collectors.groupingBy(QuizPick::option));
    return byOption.entrySet().stream()
        .min(
            Comparator.<Map.Entry<Integer, List<QuizPick>>>comparingInt(
                    entry -> -entry.getValue().size())
                .thenComparing(entry -> firstOf(entry.getValue()))
                .thenComparing(Map.Entry::getKey))
        .map(Map.Entry::getKey);
  }

  private static Instant firstOf(List<QuizPick> picks) {
    return picks.stream().map(QuizPick::at).min(Comparator.naturalOrder()).orElseThrow();
  }

  QuizCake in(QuizCakePhase next) {
    return new QuizCake(
        settings,
        teams,
        first,
        seed,
        offered,
        pieces,
        current,
        asked,
        optionsShown,
        topic,
        next,
        votes,
        finished,
        picks,
        cakes,
        removed,
        roundPoints);
  }

  /** Takes a topic among the wishes of a player, or takes it back. */
  QuizCake withVote(Nickname player, int choice) {
    Set<Integer> wished = new LinkedHashSet<>(votesOf(player));
    if (!wished.remove(choice)) {
      wished.add(choice);
    }
    Map<Nickname, Set<Integer>> changed = new HashMap<>(votes);
    changed.put(player, Set.copyOf(wished));
    return voted(changed, finished);
  }

  QuizCake withFinished(Nickname player) {
    return voted(votes, with(finished, player));
  }

  private QuizCake voted(Map<Nickname, Set<Integer>> changed, Set<Nickname> done) {
    return new QuizCake(
        settings,
        teams,
        first,
        seed,
        offered,
        pieces,
        current,
        asked,
        optionsShown,
        topic,
        phase,
        Map.copyOf(changed),
        done,
        picks,
        cakes,
        removed,
        roundPoints);
  }

  QuizCake withPieces(List<QuizPiece> chosen) {
    return new QuizCake(
        settings,
        teams,
        first,
        seed,
        offered,
        chosen,
        current,
        asked,
        optionsShown,
        topic,
        phase,
        votes,
        finished,
        picks,
        cakes,
        removed,
        roundPoints);
  }

  QuizCake asking(int piece, QuizQuestion question, List<String> options) {
    List<QuizQuestion> longer = new ArrayList<>(asked);
    longer.add(question);
    return new QuizCake(
        settings,
        teams,
        first,
        seed,
        offered,
        pieces,
        current,
        List.copyOf(longer),
        options,
        piece,
        phase,
        votes,
        finished,
        List.of(),
        cakes,
        removed,
        roundPoints);
  }

  QuizCake withPick(QuizPick pick) {
    return withPicks(Stream.concat(picks.stream(), Stream.of(pick)).toList());
  }

  private QuizCake withPicks(List<QuizPick> changed) {
    return new QuizCake(
        settings,
        teams,
        first,
        seed,
        offered,
        pieces,
        current,
        asked,
        optionsShown,
        topic,
        phase,
        votes,
        finished,
        changed,
        cakes,
        removed,
        roundPoints);
  }

  QuizCake withPieceFor(Team team) {
    Map<Team, Set<Integer>> changed = new EnumMap<>(cakes);
    changed.put(team, with(cakeOf(team), topic));
    return new QuizCake(
        settings,
        teams,
        first,
        seed,
        offered,
        pieces,
        current,
        asked,
        optionsShown,
        topic,
        phase,
        votes,
        finished,
        picks,
        Map.copyOf(changed),
        removed,
        roundPoints);
  }

  QuizCake scoring(Map<Team, Integer> points) {
    Map<Team, Integer> sum = new EnumMap<>(roundPoints);
    points.forEach((team, scored) -> sum.merge(team, scored, Integer::sum));
    return new QuizCake(
        settings,
        teams,
        first,
        seed,
        offered,
        pieces,
        current,
        asked,
        optionsShown,
        topic,
        phase,
        votes,
        finished,
        picks,
        cakes,
        removed,
        Map.copyOf(sum));
  }

  QuizCake withNextQuestion() {
    return new QuizCake(
        settings,
        teams,
        first,
        seed,
        offered,
        pieces,
        current + 1,
        asked,
        List.of(),
        -1,
        phase,
        votes,
        finished,
        List.of(),
        cakes,
        removed,
        roundPoints);
  }

  QuizCake without(Nickname player) {
    Map<Nickname, Set<Integer>> votesLeft = new HashMap<>(votes);
    votesLeft.remove(player);
    return new QuizCake(
        settings,
        teams,
        first,
        seed,
        offered,
        pieces,
        current,
        asked,
        optionsShown,
        topic,
        phase,
        Map.copyOf(votesLeft),
        finished,
        picks.stream().filter(pick -> !pick.player().equals(player)).toList(),
        cakes,
        with(removed, player),
        roundPoints);
  }

  private static <T> Set<T> with(Set<T> set, T added) {
    return Stream.concat(set.stream(), Stream.of(added)).collect(Collectors.toUnmodifiableSet());
  }
}
