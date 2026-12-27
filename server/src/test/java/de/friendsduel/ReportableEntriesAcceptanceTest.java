package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.PlaylistEntry;
import de.friendsduel.room.Team;
import de.friendsduel.round.CatalogEntry;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundTypes;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.storage.ContentStore;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.junit.jupiter.api.DynamicTest;
import org.junit.jupiter.api.TestFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * A report about a round names entries that the admin area can open, during the whole round and
 * right after it.
 */
@SpringBootTest
class ReportableEntriesAcceptanceTest {

  private static final Instant START = Instant.parse("2026-12-25T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(
          Team.RED,
          List.of(ANNA, new Nickname("Carla")),
          Team.BLUE,
          List.of(new Nickname("Ben"), new Nickname("Dora")));
  private static final int MOST_STEPS = 5_000;

  // The songs of the music quiz need Deezer, so its round is over at once here.
  private static final List<String> GAMES =
      List.of(
          "surveyBoard",
          "majorityGame",
          "whoAmI",
          "estimationDuel",
          "undercover",
          "wordRound",
          "taboo",
          "pictureZoom",
          "bluffGame",
          "drawingGuess",
          "sameWavelength",
          "pictureWhispers",
          "timeline",
          "mapPin",
          "countryOutlines",
          "quizCake");

  @Autowired private RoundTypes roundTypes;
  @Autowired private ContentStore contents;

  @TestFactory
  Stream<DynamicTest> everyGameWithACatalogNamesItsEntriesUntilAfterTheRound() {
    return GAMES.stream().map(game -> DynamicTest.dynamicTest(game, () -> playIdly(game)));
  }

  private void playIdly(String game) {
    Round<?> round =
        roundTypes.start(
            new PlaylistEntry(game, roundTypes.defaultSettingsOf(roundTypes.roundType(game)), 1),
            new RoundStart(TEAMS, START, 7));
    List<String> rows = contents.entries(game).stream().map(ContentStore.Entry::id).toList();
    for (int step = 0; step < MOST_STEPS; step++) {
      List<CatalogEntry> entries = round.entriesInPlay(ANNA);
      if (!mayBeBetweenEntries(game)) {
        assertThat(entries).as(game + " step " + step).isNotEmpty();
      }
      assertThat(entries)
          .allSatisfy(entry -> {
            assertThat(rows).contains(entry.id());
            assertThat(entry.text()).isNotBlank();
          });
      if (round.pointsOnceOver().isPresent()) {
        assertThat(entries).isNotEmpty();
        return;
      }
      round = round.after(nextDue(round)).state();
    }
    throw new AssertionError("The round never ends");
  }

  // Before the first card of a turn is drawn and the first topic chosen nothing is in play.
  private static boolean mayBeBetweenEntries(String game) {
    return game.equals("taboo") || game.equals("quizCake");
  }

  private static RoundEvent nextDue(Round<?> round) {
    Instant never = Instant.MAX;
    Instant wakeUp = round.wakeUpAt().orElse(never);
    Instant timeUp = round.timeLimit().map(TimeLimit::end).orElse(never);
    return wakeUp.isAfter(timeUp) ? new TimeUp(timeUp) : new WakeUp(wakeUp);
  }
}
