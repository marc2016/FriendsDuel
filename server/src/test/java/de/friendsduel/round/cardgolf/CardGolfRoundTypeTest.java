package de.friendsduel.round.cardgolf;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.cardgolf.CardGolfEffect.GolfHoled;
import de.friendsduel.round.cardgolf.CardGolfEffect.GolfScored;
import de.friendsduel.round.cardgolf.CardGolfEffect.GolfStruck;
import de.friendsduel.round.cardgolf.CardGolfView.GolfPlayerState;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class CardGolfRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START = Instant.parse("2026-12-27T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA));

  /** The tee is at (4, 8), the cup at (4, 2); a bunker lies at (4, 5), rough at (3, 5). */
  private static final Course COURSE =
      Course.drawn(
          3,
          "RRRRRRRRR",
          "RRRGGGRRR",
          "RRRGHGRRR",
          "RRRGGGRRR",
          "RRRFFFRRR",
          "RRRRBFRRR",
          "RRRFFFRRR",
          "RRRFFFRRR",
          "RRRFSFRRR",
          "RRRFFFRRR",
          "RRRRRRRRR");

  private static final Field TEE = new Field(4, 8);
  private static final Field BUNKER = new Field(4, 5);

  private final CardGolfRoundType type = new CardGolfRoundType();

  @Test
  void settingsOutsideTheirLimitsAreRejected() {
    assertThat(type.defaultSettings()).isEqualTo(new CardGolfSettings(5, 75, 10));
    assertRejected(
        () -> new CardGolfSettings(0, 75, 10), "Die Zahl der Löcher muss zwischen 1 und 9 liegen.");
    assertRejected(
        () -> new CardGolfSettings(10, 75, 10),
        "Die Zahl der Löcher muss zwischen 1 und 9 liegen.");
    assertRejected(
        () -> new CardGolfSettings(5, 29, 10),
        "Die Zeit je Loch muss zwischen 30 und 180 Sekunden liegen.");
    assertRejected(
        () -> new CardGolfSettings(5, 75, 0),
        "Die Punkte je Loch müssen zwischen 1 und 100 liegen.");
  }

  @Test
  void everyHandHasFiveCardsOfTheSameWorth() {
    for (int number = 1; number <= 200; number++) {
      List<Integer> cards = Hand.dealt(7, "Anna", number).cards();
      assertThat(cards).hasSize(5).allMatch(card -> card >= 1 && card <= 6);
      assertThat(cards.stream().mapToInt(Integer::intValue).sum()).isEqualTo(15);
    }
    assertThat(Hand.dealt(7, "Anna", 1)).isEqualTo(Hand.dealt(7, "Anna", 1));
  }

  @Test
  void theGroundDecidesHowFarACardCarries() {
    assertThat(distances(Ground.FAIRWAY, 5)).containsExactly(5);
    assertThat(distances(Ground.ROUGH, 5)).containsExactly(4);
    assertThat(distances(Ground.ROUGH, 1)).containsExactly(1);
    assertThat(distances(Ground.BUNKER, 5)).containsExactly(3);
    assertThat(distances(Ground.BUNKER, 6)).containsExactly(3);
    assertThat(distances(Ground.GREEN, 3)).containsExactly(1, 2, 3);
  }

  @Test
  void aCardReachesItsFieldsInEveryDirectionOrOneFieldAsANudgeButNeverLeavesTheCourse() {
    assertThat(COURSE.reachable(TEE, 3))
        .contains(BUNKER, new Field(1, 5), new Field(7, 8), new Field(4, 7), new Field(5, 9))
        .doesNotContain(new Field(4, 6), new Field(4, 11), TEE)
        .allMatch(field -> field.row() < Course.ROWS);
  }

  @Test
  void aStrokeMovesTheBallAndUsesUpTheCard() {
    CardGolf round = with(ANNA, TEE, 0, 3, 2, 4, 5, 1);

    RoundStep<CardGolf> step = act(round, ANNA, "0 4 5");

    Golfer anna = step.state().golfer(ANNA).orElseThrow();
    assertThat(anna.ball()).isEqualTo(BUNKER);
    assertThat(anna.strokes()).isEqualTo(1);
    assertThat(anna.hand().cards()).containsExactly(0, 2, 4, 5, 1);
    assertThat(step.effects()).containsExactly(new ForEveryone(new GolfStruck("Anna", 3, true)));
  }

  @Test
  void aCardThatIsGoneOrAFieldOutOfReachIsRejected() {
    CardGolf round = with(ANNA, TEE, 0, 3, 0, 4, 5, 1);

    assertInputRejected(round, "1 4 7", "Bitte wähle eine deiner Karten.");
    assertInputRejected(round, "7 4 7", "Bitte wähle eine deiner Karten.");
    assertInputRejected(round, "Birdie", "Bitte wähle eine deiner Karten.");
    assertInputRejected(round, "0 4 6", "So weit kommt der Ball mit dieser Karte nicht.");
    type.checkInput(round, ANNA, RoundAction.ANSWER, input("0 4 5"));
  }

  @Test
  void newCardsComeOnlyOnceAllFiveArePlayed() {
    CardGolf round = with(ANNA, TEE, 0, 0, 0, 0, 1, 2);

    round = act(round, ANNA, "3 4 7").state();
    assertThat(round.golfer(ANNA).orElseThrow().hand().cards()).containsExactly(0, 0, 0, 0, 2);

    round = act(round, ANNA, "4 4 6").state();
    Hand next = round.golfer(ANNA).orElseThrow().hand();
    assertThat(next.number()).isEqualTo(2);
    assertThat(next.left()).isEqualTo(5);
  }

  @Test
  void theCardsGoAlongToTheNextHole() {
    CardGolf round = with(ANNA, new Field(4, 3), 2, 0, 2, 0, 5, 1);
    round = act(round, ANNA, "4 4 2").state();
    round = type.handle(round, new TimeUp(START.plusSeconds(75))).state();
    round = type.handle(round, new TimeUp(START.plusSeconds(83))).state();

    Golfer anna = round.golfer(ANNA).orElseThrow();
    assertThat(round.current()).isEqualTo(1);
    assertThat(anna.hand().cards()).containsExactly(0, 2, 0, 5, 0);
    assertThat(anna.ball()).isEqualTo(TEE);
    assertThat(anna.strokes()).isZero();
  }

  @Test
  void aBallInTheCupIsDone() {
    CardGolf round = with(ANNA, new Field(4, 3), 2, 3, 2, 0, 5, 1);

    RoundStep<CardGolf> step = act(round, ANNA, "0 4 2");

    assertThat(step.effects())
        .containsExactly(
            new ForEveryone(new GolfStruck("Anna", 3, false)),
            new ForEveryone(new GolfHoled("Anna", 3)));
    assertThat(type.allows(step.state(), ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(type.allows(step.state(), BEN, RoundAction.ANSWER)).isTrue();
  }

  @Test
  void whoNeedsTooManyStrokesPicksTheBallUp() {
    CardGolf round = with(ANNA, TEE, 6, 1, 2, 3, 4, 5);

    Golfer anna = act(round, ANNA, "0 4 7").state().golfer(ANNA).orElseThrow();

    assertThat(anna.state()).isEqualTo(Golfer.State.PICKED_UP);
    assertThat(anna.strokes()).isEqualTo(7);
  }

  @Test
  void onceEverybodyIsDoneTheTeamWithFewerStrokesPerPlayerWinsTheHole() {
    CardGolf round = with(ANNA, new Field(4, 3), 1, 1, 2, 3, 4, 5);
    round = place(round, BEN, new Field(4, 3), 4, 1, 2, 3, 4, 5);
    round = place(round, CARLA, new Field(4, 3), 2, 1, 2, 3, 4, 5);
    round = act(round, ANNA, "0 4 2").state();
    round = act(round, BEN, "0 4 2").state();
    assertThat(view(round, ANNA).result()).isNull();

    RoundStep<CardGolf> step = act(round, CARLA, "0 4 2");

    assertThat(step.effects()).contains(new ForEveryone(new GolfScored(List.of(Team.BLUE))));
    var result = view(step.state(), ANNA).result();
    assertThat(result.averages()).isEqualTo(Map.of(Team.RED, 3.5, Team.BLUE, 3.0));
    assertThat(result.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
  }

  @Test
  void teamsThatAreEvenBothGetThePoints() {
    CardGolf round = type.handle(started(), new TimeUp(START.plusSeconds(75))).state();

    assertThat(round.golfers()).allMatch(golfer -> golfer.strokes() == 7);
    assertThat(round.roundPoints()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 10));
  }

  @Test
  void whenTheTimeIsUpABallOnItsWayCountsWithTheMostStrokes() {
    CardGolf round = with(ANNA, new Field(4, 3), 1, 1, 2, 3, 4, 5);
    round = act(round, ANNA, "0 4 2").state();

    round = type.handle(round, new TimeUp(START.plusSeconds(75))).state();

    assertThat(round.golfer(ANNA).orElseThrow().strokes()).isEqualTo(2);
    assertThat(round.golfer(BEN).orElseThrow().strokes()).isEqualTo(7);
  }

  @Test
  void theRoundEndsAfterTheLastHoleWithThePointsOfAll() {
    CardGolf round = started();
    for (int hole = 0; hole < 2; hole++) {
      assertThat(type.pointsOnceOver(round)).isEmpty();
      round = type.handle(round, new TimeUp(START)).state();
      round = type.handle(round, new TimeUp(START)).state();
    }
    assertThat(type.pointsOnceOver(round)).contains(Map.of(Team.RED, 20, Team.BLUE, 20));
    assertThat(type.timeLimit(round)).isEmpty();
  }

  @Test
  void nobodyWaitsForAPlayerWhoHasLeft() {
    CardGolf round = with(ANNA, new Field(4, 3), 1, 1, 2, 3, 4, 5);
    round = act(round, ANNA, "0 4 2").state();
    round = type.handle(round, new PlayerLeft(BEN, START)).state();
    assertThat(view(round, ANNA).result()).isNull();

    round = type.handle(round, new PlayerLeft(CARLA, START)).state();

    assertThat(view(round, ANNA).result().winners()).containsExactly(Team.RED);
    assertThat(view(round, ANNA).players()).hasSize(1);
  }

  @Test
  void theCardsAreOnlyInTheViewOfTheirPlayer() {
    CardGolf round = with(ANNA, TEE, 0, 3, 0, 4, 5, 1);

    CardGolfView anna = view(round, ANNA);
    assertThat(anna.hand().cards())
        .extracting(CardGolfView.GolfCard::number)
        .containsExactly(3, 0, 4, 5, 1);
    assertThat(anna.hand().cards().get(1).reaches()).isEmpty();
    assertThat(view(round, BEN).hand()).isNotEqualTo(anna.hand());

    CardGolfView screen = type.viewFor(round, new Viewer.Spectator());
    assertThat(screen.hand()).isNull();
    assertThat(screen.players().getFirst())
        .isEqualTo(
            new CardGolfView.GolfPlayer(
                "Anna", Team.RED, new CardGolfView.GolfField(4, 8), 0, 4, GolfPlayerState.PLAYING));
  }

  @Test
  void theStateSurvivesARestart() {
    CardGolf round = act(with(ANNA, TEE, 0, 3, 2, 4, 5, 1), ANNA, "0 4 5").state();
    assertThat(JSON.readValue(JSON.writeValueAsString(round), CardGolf.class)).isEqualTo(round);
    CardGolf scored = type.handle(round, new TimeUp(START)).state();
    assertThat(JSON.readValue(JSON.writeValueAsString(scored), CardGolf.class)).isEqualTo(scored);
  }

  @Test
  void aRoundPicksDifferentHoles() {
    List<Course> courses = Courses.pick(9, 3);
    assertThat(courses).hasSize(9);
    assertThat(courses.stream().map(course -> unmirrored(course)).distinct()).hasSize(9);
    assertThat(Courses.pick(9, 3)).isEqualTo(courses);
  }

  @Test
  void everyHoleIsPlayableAndAStrongerBotNeedsFewerStrokes() {
    for (Course course : Courses.ALL) {
      double easy = strokesOf(course, BotLevel.EASY);
      double hard = strokesOf(course, BotLevel.HARD);
      assertThat(hard).as(String.join("\n", course.rows())).isLessThan(easy);
      assertThat(IntStream.rangeClosed(1, Hand.HIGHEST_CARD))
          .as("no card brings the ball from the tee into the cup")
          .noneMatch(card -> course.reachable(course.tee(), card).contains(course.cup()));
      assertThat(easy).isLessThan(course.mostStrokes());
      assertThat(hard).isLessThan(course.par() + 0.5);
    }
  }

  @Test
  void aBotPlaysOnlyStrokesTheRoundAllows() {
    CardGolf round = started();
    while (view(round, ANNA).result() == null) {
      for (Nickname bot : List.of(ANNA, BEN, CARLA)) {
        var move = type.botMove(round, bot, BotLevel.MEDIUM);
        assertThat(move.isPresent()).isEqualTo(type.allows(round, bot, RoundAction.ANSWER));
        if (move.isPresent()) {
          BotMove played = move.get();
          assertThat(played.at()).isAfter(round.golfer(bot).orElseThrow().since());
          type.checkInput(round, bot, played.action(), played.input());
          round =
              type.handle(round, new PlayerActed(bot, played.action(), played.input(), played.at()))
                  .state();
        }
      }
    }
    assertThat(round.golfers()).extracting(Golfer::state).contains(Golfer.State.HOLED);
  }

  private static double strokesOf(Course course, BotLevel level) {
    return IntStream.range(0, 30)
        .map(game -> {
          Field ball = course.tee();
          Hand hand = Hand.dealt(game, "Bot", 1);
          int strokes = 0;
          while (!ball.equals(course.cup()) && strokes < course.mostStrokes()) {
            Stroke stroke =
                CardGolfBot.strokeOf(course, ball, hand, BotDice.of(level, game, strokes));
            ball = stroke.to();
            strokes++;
            hand = hand.without(stroke.place());
            if (hand.left() == 0) {
              hand = Hand.dealt(game, "Bot", hand.number() + 1);
            }
          }
          return strokes;
        })
        .average()
        .orElseThrow();
  }

  private static Course unmirrored(Course course) {
    return Courses.ALL.contains(course) ? course : course.mirrored();
  }

  private static List<Integer> distances(Ground ground, int card) {
    return ground.distancesOf(card).boxed().toList();
  }

  private CardGolf started() {
    CardGolf round = type.start(new CardGolfSettings(2, 75, 10), new RoundStart(TEAMS, START, 1));
    return new CardGolf(
            round.settings(),
            round.seed(),
            round.teams(),
            List.of(COURSE, COURSE),
            0,
            round.phase(),
            round.golfers(),
            round.roundPoints())
        .eachGolfer(golfer -> golfer.teeingOff(COURSE, START));
  }

  private CardGolf with(Nickname player, Field ball, int strokes, Integer... cards) {
    return place(started(), player, ball, strokes, cards);
  }

  private static CardGolf place(
      CardGolf round, Nickname player, Field ball, int strokes, Integer... cards) {
    return round.eachGolfer(golfer ->
        golfer.player().equals(player)
            ? new Golfer(
                player,
                ball,
                strokes,
                new Hand(1, List.of(cards)),
                Golfer.State.PLAYING,
                golfer.since())
            : golfer);
  }

  private RoundStep<CardGolf> act(CardGolf round, Nickname player, String text) {
    type.checkInput(round, player, RoundAction.ANSWER, input(text));
    return type.handle(
        round, new PlayerActed(player, RoundAction.ANSWER, input(text), START.plusSeconds(5)));
  }

  private CardGolfView view(CardGolf round, Nickname player) {
    Team team = TEAMS.get(Team.RED).contains(player) ? Team.RED : Team.BLUE;
    return type.viewFor(round, new Viewer.Player(player, team));
  }

  private void assertInputRejected(CardGolf round, String text, String message) {
    assertRejected(() -> type.checkInput(round, ANNA, RoundAction.ANSWER, input(text)), message);
  }

  private static RoundInput input(String text) {
    return new RoundInput(text, null);
  }

  private static void assertRejected(Runnable action, String message) {
    assertThatThrownBy(action::run).isInstanceOf(RejectionException.class).hasMessage(message);
  }
}
