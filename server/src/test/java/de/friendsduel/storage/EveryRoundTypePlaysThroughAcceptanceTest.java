package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.PlaylistEntry;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.round.Viewer;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.regex.MatchResult;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.TestFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import tools.jackson.databind.json.JsonMapper;

/**
 * Every registered round type, new ones included, comes to an end with points, whatever the players
 * do: nothing at all, playing as bots, or sending any input a changed app could send while others
 * leave. On the way every state survives being saved and every view can be sent.
 */
@SpringBootTest
class EveryRoundTypePlaysThroughAcceptanceTest {

  private static final Path SOURCES = Path.of("src", "main", "java");
  private static final Pattern TEXT_IN_SOURCE = Pattern.compile("\"([A-Za-z_]{1,20})\"");
  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");
  private static final int MOST_EVENTS = 60_000;
  private static final int STEPS_BETWEEN_SAVES = 97;
  private static final List<Nickname> RED =
      List.of(new Nickname("Anna"), new Nickname("Ben"), new Nickname("Carla"));
  private static final List<Nickname> BLUE = List.of(new Nickname("Dora"), new Nickname("Emil"));
  private static final List<Integer> NUMBERS =
      List.of(0, 1, 2, 3, 4, 5, 7, 10, 20, 50, 100, 1000, -1, 9999);
  private static final List<Integer> ODD_NUMBERS =
      List.of(Integer.MAX_VALUE, Integer.MIN_VALUE, -7, 123_456);
  private static final List<String> ODD_TEXTS =
      List.of(
          "🎉",
          "<b>x</b>",
          "' OR 1=1",
          "a  b",
          "ß",
          "%s",
          "NaN",
          "1e400",
          "-0",
          "٣",
          "x".repeat(200),
          "1 2 3 4 5 6 7 8 9",
          "99999999999999999999");

  @Autowired private RoundTypes roundTypes;
  @Autowired private JsonMapper json;
  @Autowired private JdbcClient jdbc;

  private enum Players {
    IDLE,
    BOTS,
    CHAOS
  }

  @TestFactory
  Stream<DynamicTest> everyRoundTypeEndsWithPoints() {
    return roundTypes.available().stream()
        .flatMap(type ->
            Stream.of(
                    new Case(type, Players.IDLE, 1),
                    new Case(type, Players.BOTS, 1),
                    new Case(type, Players.BOTS, 2),
                    new Case(type, Players.CHAOS, 1),
                    new Case(type, Players.CHAOS, 2),
                    new Case(type, Players.CHAOS, 3))
                .map(each -> DynamicTest.dynamicTest(each.toString(), () -> play(each))));
  }

  private record Case(RoundType<?, ?> type, Players players, int seed) {

    @Override
    public String toString() {
      return type.id() + " " + players + " " + seed;
    }
  }

  private void play(Case played) {
    var chance = new Random(played.seed());
    List<String> words = wordsOf(played.type());
    JsonMapper saving = RoomJson.mapperFrom(json, roundTypes);
    Round<?> round = started(played);
    var present = new ArrayList<>(Stream.concat(RED.stream(), BLUE.stream()).toList());
    Instant now = START;
    var lately = new ArrayList<RoundEvent>();
    for (int step = 0; step < MOST_EVENTS; step++) {
      if (step % STEPS_BETWEEN_SAVES == 0 || round.pointsOnceOver().isPresent()) {
        round = savedAndRead(round, saving);
        requireSendable(round);
      }
      Optional<Map<Team, Integer>> points = round.pointsOnceOver();
      if (points.isPresent()) {
        assertThat(points.get().values()).allMatch(each -> each >= 0);
        return;
      }
      RoundEvent due = nextDue(round, present, played.players());
      if (played.players() == Players.CHAOS && chance.nextInt(3) > 0) {
        Instant dueAt = atOf(due);
        long gap = Math.max(0, dueAt.toEpochMilli() - now.toEpochMilli());
        now = now.plusMillis(Math.min(gap, chance.nextInt(400)));
        if (present.size() > 2 && chance.nextInt(400) == 0) {
          Nickname leaving = present.remove(chance.nextInt(present.size()));
          round = after(round, new PlayerLeft(leaving, now), lately);
        } else {
          Nickname player = present.get(chance.nextInt(present.size()));
          round = withAttempt(round, player, words, chance, now, lately);
        }
      } else {
        now = atOf(due).isAfter(now) ? atOf(due) : now;
        round = after(round, due, lately);
      }
    }
    throw new AssertionError("The round never ends; last events: " + lately);
  }

  private Round<?> started(Case played) {
    return roundTypes.start(
        new PlaylistEntry(
            played.type().id(),
            played.players() == Players.BOTS
                ? roundTypes.settingsAgainstBotsOf(played.type())
                : roundTypes.defaultSettingsOf(played.type()),
            1),
        new RoundStart(Map.of(Team.RED, RED, Team.BLUE, BLUE), START, 4711L * played.seed()));
  }

  private static Round<?> after(Round<?> round, RoundEvent event, List<RoundEvent> lately) {
    if (lately.size() == 5) {
      lately.removeFirst();
    }
    lately.add(event);
    try {
      return round.after(event).state();
    } catch (RuntimeException failure) {
      throw new AssertionError("Fails after " + lately, failure);
    }
  }

  /** As the platform does it: refused input changes nothing, any other failure is a bug. */
  private static Round<?> withAttempt(
      Round<?> round,
      Nickname player,
      List<String> words,
      Random chance,
      Instant now,
      List<RoundEvent> lately) {
    List<RoundAction> allowed =
        Arrays.stream(RoundAction.values()).filter(each -> round.allows(player, each)).toList();
    if (allowed.isEmpty()) {
      return round;
    }
    RoundAction action = allowed.get(chance.nextInt(allowed.size()));
    RoundInput input = anyInput(words, chance);
    try {
      round.checkInput(player, action, input);
    } catch (RejectionException refused) {
      return round;
    } catch (RuntimeException failure) {
      throw new AssertionError("The check fails for " + action + " " + input, failure);
    }
    return after(round, new PlayerActed(player, action, input, now), lately);
  }

  private static RoundInput anyInput(List<String> words, Random chance) {
    return new RoundInput(
        chance.nextInt(5) == 0 ? null : anyText(words, chance),
        chance.nextBoolean() ? null : anyNumber(chance),
        chance.nextInt(3) == 0 ? anyNumber(chance) : null);
  }

  private static String anyText(List<String> words, Random chance) {
    if (chance.nextInt(8) == 0) {
      return ODD_TEXTS.get(chance.nextInt(ODD_TEXTS.size()));
    }
    var text = new StringBuilder(words.get(chance.nextInt(words.size())));
    for (int more = chance.nextInt(6); more > 0; more--) {
      text.append(' ')
          .append(
              chance.nextInt(3) == 0
                  ? words.get(chance.nextInt(words.size()))
                  : String.valueOf(anyNumber(chance)));
    }
    return text.length() > 200 ? text.substring(0, 200).strip() : text.toString();
  }

  private static int anyNumber(Random chance) {
    List<Integer> numbers = chance.nextInt(10) == 0 ? ODD_NUMBERS : NUMBERS;
    return numbers.get(chance.nextInt(numbers.size()));
  }

  /** The words a game listens to stand in its own sources, so new games need no entry here. */
  private static List<String> wordsOf(RoundType<?, ?> type) {
    Path sources = SOURCES.resolve(type.getClass().getPackageName().replace('.', '/'));
    try (Stream<Path> files = Files.walk(sources)) {
      List<String> words =
          new ArrayList<>(
              files
                  .filter(file -> file.toString().endsWith(".java"))
                  .flatMap(EveryRoundTypePlaysThroughAcceptanceTest::textsIn)
                  .distinct()
                  .sorted()
                  .toList());
      words.addAll(List.of("1", "42", "Haus", "Berlin"));
      return words;
    } catch (IOException unreadable) {
      throw new UncheckedIOException(unreadable);
    }
  }

  private static Stream<String> textsIn(Path file) {
    try {
      return TEXT_IN_SOURCE
          .matcher(Files.readString(file))
          .results()
          .map((MatchResult found) -> found.group(1));
    } catch (IOException unreadable) {
      throw new UncheckedIOException(unreadable);
    }
  }

  private static RoundEvent nextDue(Round<?> round, List<Nickname> present, Players players) {
    var due = new ArrayList<RoundEvent>();
    round.wakeUpAt().ifPresent(at -> due.add(new WakeUp(at)));
    round.timeLimit().ifPresent(limit -> due.add(new TimeUp(limit.end())));
    if (players == Players.BOTS) {
      for (Nickname bot : present) {
        round
            .botMove(bot, BotLevel.MEDIUM, BotMind.NONE)
            .filter(move -> round.allows(bot, move.action()))
            .ifPresent(
                move -> due.add(new PlayerActed(bot, move.action(), move.input(), move.at())));
      }
    }
    return due.stream()
        .min((one, other) -> atOf(one).compareTo(atOf(other)))
        .orElseThrow(() -> new AssertionError("Nothing ever happens in " + round.state()));
  }

  private static Instant atOf(RoundEvent event) {
    return switch (event) {
      case PlayerActed acted -> acted.at();
      case TimeUp up -> up.at();
      case WakeUp up -> up.at();
      case PlayerLeft left -> left.at();
    };
  }

  // Through the database as well: jsonb refuses some texts that JSON allows.
  private Round<?> savedAndRead(Round<?> round, JsonMapper saving) {
    String saved =
        jdbc.sql("SELECT CAST(? AS jsonb)::text")
            .param(saving.writeValueAsString(round))
            .query(String.class)
            .single();
    Round<?> read = saving.readValue(saved, Round.class);
    assertThat((Object) read.state()).isEqualTo(round.state());
    return read;
  }

  private void requireSendable(Round<?> round) {
    json.writeValueAsString(round.viewFor(new Viewer.Spectator()));
    RED.forEach(
        player -> json.writeValueAsString(round.viewFor(new Viewer.Player(player, Team.RED))));
    BLUE.forEach(
        player -> json.writeValueAsString(round.viewFor(new Viewer.Player(player, Team.BLUE))));
  }
}
