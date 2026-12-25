package de.friendsduel.round.mappin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.places.MapPlace;
import de.friendsduel.places.MapPlacePack;
import de.friendsduel.places.MapPoint;
import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.FakeBotMind;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.ThinkingBots;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.mappin.MapPinChoices.MapPinPack;
import de.friendsduel.round.mappin.MapPinEffect.MapPinLocked;
import de.friendsduel.round.mappin.MapPinEffect.MapPinRevealed;
import de.friendsduel.round.mappin.MapPinView.MapPinShown;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class MapPinRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));

  private static final MapPlace KASSEL = place("map-1", "Kassel", 51.3158, 9.4979);
  private static final MapPlace HUSUM = place("map-2", "Husum", 54.4767, 9.0511);

  // About 6, 38, 110 and 390 km from Kassel.
  private static final String IN_KASSEL = "51.3700 9.5000";
  private static final String NEAR = "51.6500 9.4000";
  private static final String FAR = "52.3000 9.7000";
  private static final String FARTHEST = "48.1000 11.6000";

  private final PlannedMapPlaceCatalog catalog = new PlannedMapPlaceCatalog();
  private final MapPinRoundType type = new MapPinRoundType(catalog);

  @BeforeEach
  void offerTwoPlaces() {
    catalog.offers(KASSEL, HUSUM);
  }

  @Test
  void theGameIsOfferedWhileThereIsAPlaceToAskFor() {
    assertThat(type.offered()).isTrue();
    catalog.names(new MapPlacePack("staedte", "Städte", 0));
    assertThat(type.offered()).isFalse();
  }

  @Test
  void settingsOutsideTheirLimitsAreRejected() {
    assertRejected(
        () -> settings(0, 30, 10, 5), "Die Zahl der Orte muss zwischen 1 und 10 liegen.");
    assertRejected(
        () -> settings(11, 30, 10, 5), "Die Zahl der Orte muss zwischen 1 und 10 liegen.");
    assertRejected(
        () -> settings(5, 9, 10, 5), "Die Zeit je Ort muss zwischen 10 und 120 Sekunden liegen.");
    assertRejected(
        () -> settings(5, 121, 10, 5), "Die Zeit je Ort muss zwischen 10 und 120 Sekunden liegen.");
    assertRejected(
        () -> settings(5, 30, 0, 5), "Die Punkte je Ort müssen zwischen 1 und 100 liegen.");
    assertRejected(
        () -> settings(5, 30, 10, 101),
        "Der Bonus für einen Volltreffer muss zwischen 0 und 100 liegen.");
    assertRejected(
        () -> new MapPinSettings(5, null, "Städte", 30, 10, 5, true),
        "Dieses Paket gibt es nicht.");
  }

  @Test
  void onlyAPackOfTheCatalogUnderItsOwnNameIsAccepted() {
    type.checkSettings(type.defaultSettings());
    type.checkSettings(new MapPinSettings(5, "staedte", "Städte", 30, 10, 5, true));
    assertRejected(
        () -> type.checkSettings(new MapPinSettings(5, "mond", "Mond", 30, 10, 5, true)),
        "Dieses Paket gibt es im Katalog nicht.");
    assertRejected(
        () -> type.checkSettings(new MapPinSettings(5, "staedte", "Mond", 30, 10, 5, true)),
        "Dieses Paket gibt es nicht.");
  }

  @Test
  void theChoicesMarkPacksWithoutAPlace() {
    catalog.names(new MapPlacePack("staedte", "Städte", 3), new MapPlacePack("natur", "Natur", 0));

    assertThat(type.settingsChoices())
        .contains(
            new MapPinChoices(
                List.of(
                    new MapPinPack("staedte", "Städte", true),
                    new MapPinPack("natur", "Natur", false))));
  }

  @Test
  void aRoundPicksFromItsPackAndMarksThePlaces() {
    type.start(
        new MapPinSettings(2, "staedte", "Städte", 30, 10, 5, true),
        new RoundStart(TEAMS, START, 1));

    assertThat(catalog.pickedPack).contains("staedte");
    assertThat(catalog.markedAsAsked).containsExactly("map-1", "map-2");
  }

  @Test
  void withoutPlacesTheRoundIsOverAtOnce() {
    catalog.offers();
    MapPin round = started();

    assertThat(type.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(type.timeLimit(round)).isEmpty();
    assertThat(type.viewFor(round, new Viewer.Spectator()).question()).isNull();
  }

  @Test
  void onceEverybodyHasLockedTheClosestPinWins() {
    MapPin round = started();
    round = locked(round, ANNA, FAR, 3);
    round = locked(round, BEN, FARTHEST, 4);
    round = locked(round, DIRK, FARTHEST, 5);
    RoundStep<MapPin> last = type.handle(round, acted(CARLA, RoundAction.ANSWER, NEAR, 6));

    assertThat(last.effects())
        .containsExactly(
            new ForEveryone(new MapPinLocked("Carla")),
            new ForEveryone(new MapPinRevealed(List.of(Team.BLUE))));
    assertThat(type.timeLimit(last.state()))
        .contains(new TimeLimit(START.plusSeconds(6), START.plusSeconds(18)));
    assertThat(type.resultEndsAt(last.state())).contains(START.plusSeconds(18));
    var reveal = type.viewFor(last.state(), new Viewer.Spectator()).reveal();
    assertThat(reveal.answer()).isEqualTo("Kassel");
    assertThat(reveal.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
    assertThat(reveal.pins())
        .extracting(MapPinShown::nickname, MapPinShown::closest)
        .containsExactly(
            tuple("Carla", true), tuple("Anna", false), tuple("Ben", false), tuple("Dirk", false));
    assertThat(reveal.pins().getFirst().kilometres()).isBetween(35, 40);
  }

  @Test
  void aLoosePinMovesWithoutTellingAnybodyAndCountsWhenTheTimeIsUp() {
    MapPin round = started();
    RoundStep<MapPin> moved = type.handle(round, acted(ANNA, RoundAction.SUGGEST, FARTHEST, 2));
    assertThat(moved.light()).isTrue();
    assertThat(moved.effects()).isEmpty();
    round = type.handle(moved.state(), acted(ANNA, RoundAction.SUGGEST, NEAR, 3)).state();
    assertThat(type.viewFor(round, player(ANNA)).ownPin().locked()).isFalse();
    assertThat(type.viewFor(round, player(ANNA)).locked()).isEmpty();
    round = locked(round, CARLA, FAR, 4);

    round = after(round, new TimeUp(START.plusSeconds(30)));

    var reveal = type.viewFor(round, player(ANNA)).reveal();
    assertThat(reveal.pins()).extracting(MapPinShown::nickname).containsExactly("Anna", "Carla");
    assertThat(reveal.winners()).containsExactly(Team.RED);
  }

  @Test
  void aLockedPinStays() {
    MapPin round = locked(started(), ANNA, NEAR, 2);

    assertThat(type.allows(round, ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(type.allows(round, ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(type.allows(round, BEN, RoundAction.ANSWER)).isTrue();
    assertThat(type.allows(round, new Nickname("Fritz"), RoundAction.ANSWER)).isFalse();
    assertThat(type.allows(round, BEN, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void aBullseyeBringsTheBonusAndEqualDistancesBringBothTeamsThePoints() {
    MapPin round = started();
    round = locked(round, ANNA, IN_KASSEL, 1);
    round = locked(round, BEN, IN_KASSEL, 1);
    round = locked(round, CARLA, IN_KASSEL, 1);
    round = locked(round, DIRK, FAR, 1);

    var reveal = type.viewFor(round, new Viewer.Spectator()).reveal();
    assertThat(reveal.points()).isEqualTo(Map.of(Team.RED, 15, Team.BLUE, 15));
    assertThat(reveal.pins()).filteredOn(MapPinShown::bullseye).hasSize(3);
  }

  @Test
  void nobodyPinnedMeansNoPoints() {
    MapPin round = after(started(), new TimeUp(START.plusSeconds(30)));

    var reveal = type.viewFor(round, new Viewer.Spectator()).reveal();
    assertThat(reveal.pins()).isEmpty();
    assertThat(reveal.points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void theRoundAddsUpThePointsOfAllPlaces() {
    MapPin round = locked(started(), ANNA, NEAR, 1);
    round = after(round, new TimeUp(START.plusSeconds(30)));
    round = after(round, new TimeUp(START.plusSeconds(42)));

    MapPinView second = type.viewFor(round, player(ANNA));
    assertThat(second.placeNumber()).isEqualTo(2);
    assertThat(second.question()).isEqualTo("Husum");
    assertThat(second.ownPin()).isNull();
    assertThat(second.reveal()).isNull();
    assertThat(type.pointsOnceOver(round)).isEmpty();

    round = locked(round, DIRK, NEAR, 50);
    round = after(round, new TimeUp(START.plusSeconds(72)));
    round = after(round, new TimeUp(START.plusSeconds(84)));
    assertThat(type.pointsOnceOver(round)).contains(Map.of(Team.RED, 10, Team.BLUE, 10));
  }

  @Test
  void whoeverLeavesIsNotWaitedForAndDoesNotCount() {
    MapPin round = locked(started(), DIRK, IN_KASSEL, 1);
    round = locked(round, ANNA, NEAR, 2);
    round = locked(round, CARLA, FAR, 3);
    round = after(round, new PlayerLeft(DIRK, START.plusSeconds(4)));
    assertThat(type.viewFor(round, player(ANNA)).reveal()).isNull();

    round = after(round, new PlayerLeft(BEN, START.plusSeconds(5)));

    assertThat(type.viewFor(round, player(ANNA)).reveal().pins())
        .extracting(MapPinShown::nickname)
        .containsExactly("Anna", "Carla");
  }

  @Test
  void beforeTheRevealNoViewHoldsThePlaceOrThePinOfSomebodyElse() {
    MapPin round = locked(started(), ANNA, NEAR, 2);

    for (Viewer viewer : List.of(player(BEN), player(CARLA), new Viewer.Spectator())) {
      String json = JSON.writeValueAsString(type.viewFor(round, viewer));
      assertThat(json).doesNotContain("51.", "9.4", "Hessen", "Wikipedia", "Husum");
      assertThat(type.viewFor(round, viewer).locked()).containsExactly("Anna");
    }
    assertThat(type.viewFor(round, player(ANNA)).ownPin().latitude()).isEqualTo(51.65);
  }

  @Test
  void whatIsNoPointOnTheMapIsRejected() {
    MapPin round = started();
    for (String text : new String[] {null, "Kassel", "48.85 2.35"}) {
      for (RoundAction action : List.of(RoundAction.SUGGEST, RoundAction.ANSWER)) {
        assertRejected(
            () -> type.checkInput(round, ANNA, action, new RoundInput(text, null)),
            "Bitte steck deine Nadel in die Karte.");
      }
    }
  }

  @Test
  void aRunningRoundReadsBackFromJson() {
    MapPin running = locked(started(), ANNA, NEAR, 2);
    MapPin revealed = after(running, new TimeUp(START.plusSeconds(30)));

    for (MapPin state : List.of(running, revealed)) {
      assertThat(JSON.readValue(JSON.writeValueAsString(state), MapPin.class)).isEqualTo(state);
    }
  }

  @Test
  void aStrongerBotPinsCloser() {
    assertThat(averageMiss(BotLevel.HARD)).isLessThan(averageMiss(BotLevel.MEDIUM));
    assertThat(averageMiss(BotLevel.MEDIUM)).isLessThan(averageMiss(BotLevel.EASY));
  }

  @Test
  void aBotLocksOnePinInTime() {
    MapPin round = started();
    BotMove move = type.botMove(round, CARLA, BotLevel.EASY).orElseThrow();

    assertThat(move.at()).isBetween(START, START.plusSeconds(29));
    type.checkInput(round, CARLA, move.action(), move.input());
    round = locked(round, CARLA, move.input().text(), 10);
    assertThat(type.botMove(round, CARLA, BotLevel.EASY)).isEmpty();
  }

  @Test
  void aThinkingBotPinsWhereTheModelSaysWithoutBeingToldThePlace() {
    FakeBotMind mind = FakeBotMind.answering(question -> "Breite 51.3, Länge 9.5");

    BotMove move = type.thinkingBotMove(started(), CARLA, BotLevel.QUIZ_ACE, mind).orElseThrow();

    assertThat(move.input().text()).isEqualTo("51.3000 9.5000");
    assertThat(mind.asked().getFirst().key())
        .contains("Kassel")
        .doesNotContain("51.3158", "Hessen");
  }

  @Test
  void withoutUsableCoordinatesAThinkingBotFollowsTheRulesAfterWaiting() {
    BotMove move =
        type.thinkingBotMove(
                started(),
                CARLA,
                BotLevel.QUIZ_ACE,
                FakeBotMind.answering(question -> "Irgendwo in der Mitte"))
            .orElseThrow();

    assertThat(MapPoint.read(move.input().text()).orElseThrow().kilometresTo(KASSEL.point()))
        .isLessThanOrEqualTo(31);
    assertThat(move.at()).isEqualTo(START.plus(ThinkingBots.PATIENCE));
  }

  private static double averageMiss(BotLevel level) {
    double total = 0;
    for (int place = 0; place < 500; place++) {
      total +=
          MapPinBot.guessOf(KASSEL.point(), level, BotDice.of(level, place))
              .kilometresTo(KASSEL.point());
    }
    return total / 500;
  }

  private MapPin started() {
    return type.start(type.defaultSettings(), new RoundStart(TEAMS, START, 1));
  }

  private MapPin locked(MapPin round, Nickname player, String point, int second) {
    assertThat(type.allows(round, player, RoundAction.ANSWER)).isTrue();
    return after(round, acted(player, RoundAction.ANSWER, point, second));
  }

  private MapPin after(MapPin round, RoundEvent event) {
    return type.handle(round, event).state();
  }

  private static PlayerActed acted(Nickname player, RoundAction action, String text, int second) {
    return new PlayerActed(player, action, new RoundInput(text, null), START.plusSeconds(second));
  }

  private static Viewer player(Nickname nickname) {
    return new Viewer.Player(
        nickname, TEAMS.get(Team.RED).contains(nickname) ? Team.RED : Team.BLUE);
  }

  private static MapPinSettings settings(int places, int seconds, int points, int bonus) {
    return new MapPinSettings(places, null, null, seconds, points, bonus, true);
  }

  private static void assertRejected(
      org.assertj.core.api.ThrowableAssert.ThrowingCallable call, String message) {
    assertThatThrownBy(call).isInstanceOf(RejectionException.class).hasMessage(message);
  }

  private static MapPlace place(String id, String name, double latitude, double longitude) {
    return new MapPlace(
        id,
        "staedte",
        name,
        name,
        "Hessen",
        new MapPoint(latitude, longitude),
        "Wikipedia: " + name);
  }
}
