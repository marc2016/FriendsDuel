package de.friendsduel.round.museumnight;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEffect.ForTeam;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.museumnight.MuseumNightEffect.AlarmRaised;
import de.friendsduel.round.museumnight.MuseumNightEffect.PicturesOut;
import de.friendsduel.round.museumnight.MuseumNightEffect.PowerCut;
import de.friendsduel.round.museumnight.MuseumNightEffect.SneakerCaught;
import de.friendsduel.round.museumnight.MuseumNightEffect.SneakersMoved;
import de.friendsduel.round.museumnight.MuseumNightPhase.Over;
import de.friendsduel.round.museumnight.MuseumNightPhase.Playing;
import de.friendsduel.round.museumnight.MuseumNightPhase.Ready;
import de.friendsduel.round.museumnight.MuseumNightPhase.Result;
import de.friendsduel.round.walking.Walker;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import tools.jackson.databind.json.JsonMapper;

class MuseumNightRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DENNIS = new Nickname("Dennis");
  private static final Viewer AS_ANNA = new Viewer.Player(ANNA, Team.RED);
  private static final Viewer AS_BEN = new Viewer.Player(BEN, Team.RED);
  private static final Viewer AS_CARLA = new Viewer.Player(CARLA, Team.BLUE);
  private static final Viewer AS_TV = new Viewer.Spectator();
  private static final Instant START = Instant.parse("2026-12-24T19:00:00Z");
  private static final Instant PLAYING = START.plusSeconds(5);

  // No camera and no torch gets here: Dennis looks down from the middle of the lower middle room.
  private static final double DARK_X = 200;
  private static final double DARK_Y = 60;

  private final MuseumNightRoundType type = new MuseumNightRoundType();
  private long steps = 1;

  // With this seed the red team sneaks first.
  private MuseumNight started(List<Nickname> red, List<Nickname> blue) {
    return type.start(
        type.defaultSettings(), new RoundStart(Map.of(Team.RED, red, Team.BLUE, blue), START, 8));
  }

  /** Anna and Ben sneak, Carla sits at the cameras and Dennis is the guard. */
  private MuseumNight playing() {
    return after(started(List.of(ANNA, BEN), List.of(CARLA, DENNIS)), new TimeUp(PLAYING));
  }

  private MuseumNight after(MuseumNight round, RoundEvent event) {
    return type.handle(round, event).state();
  }

  private RoundStep<MuseumNight> does(MuseumNight round, Nickname player, String command) {
    RoundInput input = new RoundInput(command, null);
    type.checkInput(round, player, RoundAction.SUGGEST, input);
    return type.handle(round, new PlayerActed(player, RoundAction.SUGGEST, input, round.now()));
  }

  private RoundStep<MuseumNight> tick(MuseumNight round) {
    return type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow()));
  }

  private MuseumNight ticks(MuseumNight round, int times) {
    MuseumNight now = round;
    for (int i = 0; i < times && now.phase() instanceof Playing; i++) {
      now = tick(now).state();
    }
    return now;
  }

  private MuseumNight walk(MuseumNight round, Nickname player, int x, int y, int times) {
    MuseumNight now = round;
    for (int i = 0; i < times; i++) {
      now =
          does(tick(now).state(), player, "walk %d %d %d %d".formatted(now.half(), steps++, x, y))
              .state();
    }
    return now;
  }

  private static MuseumNight placed(MuseumNight round, Nickname player, double x, double y) {
    return looking(round, player, x, y, 100, 0);
  }

  private static MuseumNight looking(
      MuseumNight round, Nickname player, double x, double y, int lookX, int lookY) {
    return round.withFigure(
        player,
        each ->
            new Figure(
                player,
                each.guards(),
                new Walker(x, y),
                lookX,
                lookY,
                each.step(),
                each.allowance(),
                each.movedAt(),
                each.hangingSince(),
                each.lit(),
                each.outUntil()));
  }

  /** Anna and Ben stand in the dark. */
  private MuseumNight hidden() {
    return placed(placed(playing(), ANNA, DARK_X, DARK_Y), BEN, DARK_X, DARK_Y + 20);
  }

  private static MuseumNight before(MuseumNight round, Nickname player, int place) {
    Museum.Hook hook = Museum.MUSEUM.places().get(place);
    return placed(round, player, hook.x(), hook.y() + 10.0);
  }

  private static int firstPicture(MuseumNight round) {
    return round.pictures().stream().filter(Picture::hangs).findFirst().orElseThrow().place();
  }

  private static MuseumNight carrying(MuseumNight round, Nickname player, int pictures) {
    List<Integer> places =
        round.pictures().stream()
            .filter(Picture::hangs)
            .limit(pictures)
            .map(Picture::place)
            .toList();
    return round.withPictures(
        picture -> places.contains(picture.place()) ? picture.takenBy(player) : picture);
  }

  private static List<Record> contents(RoundStep<?> step) {
    return step.effects().stream().map(RoundEffect::content).toList();
  }

  // Settings

  @ParameterizedTest
  @ValueSource(ints = {29, 181})
  void rejectsAHalfTooShortOrTooLong(int seconds) {
    assertThatThrownBy(() -> new MuseumNightSettings(seconds, 10))
        .hasMessage("Die Zeit je Hälfte muss zwischen 30 und 180 Sekunden liegen.");
  }

  @ParameterizedTest
  @ValueSource(ints = {0, 101})
  void rejectsPointsOutsideOfTheLimits(int points) {
    assertThatThrownBy(() -> new MuseumNightSettings(90, points))
        .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
  }

  // Halves

  @Test
  void nobodyWalksWhileEverybodyReads() {
    MuseumNight ready = started(List.of(ANNA), List.of(CARLA));

    MuseumNight after = does(ready, ANNA, "walk 1 1 0 -100").state();

    assertThat(ready.phase()).isInstanceOf(Ready.class);
    assertThat(after).isEqualTo(ready);
    assertThat(type.wakeUpAt(ready)).isEmpty();
  }

  @Test
  void eachTeamSneaksOnceAndThenTheRoundIsOver() {
    MuseumNight round = started(List.of(ANNA, BEN), List.of(CARLA, DENNIS));
    List<Team> sneakers = new ArrayList<>();
    while (!(round.phase() instanceof Over)) {
      if (round.phase() instanceof Ready) {
        sneakers.add(round.sneakers());
      }
      round = after(round, new TimeUp(type.timeLimit(round).orElseThrow().end()));
    }

    assertThat(sneakers).containsExactly(Team.RED, Team.BLUE);
    assertThat(round.results()).hasSize(2);
    assertThat(type.pointsOnceOver(round)).contains(Map.of(Team.RED, 10, Team.BLUE, 10));
    assertThat(type.timeLimit(round)).isEmpty();
  }

  @Test
  void theHalfEndsOnceEveryPictureIsOut() {
    MuseumNight round =
        playing().withPictures(picture -> picture.place() < 0 ? picture : picture.broughtOut());
    int last = round.pictures().getLast().place();
    round = round.withPictures(each -> each.place() == last ? each.takenBy(ANNA) : each);

    RoundStep<MuseumNight> step = tick(round);

    assertThat(contents(step)).contains(new PicturesOut("Anna", 1));
    assertThat(step.state().phase()).isInstanceOf(Result.class);
    assertThat(step.state().results().getFirst().points()).containsEntry(Team.RED, 10);
  }

  // Pictures

  @ParameterizedTest
  @CsvSource({"1, 5", "3, 11", "6, 20"})
  void hangsPicturesByTheNumberOfSneakers(int sneakers, int pictures) {
    List<Nickname> red =
        IntStream.range(0, sneakers).mapToObj(n -> new Nickname("Rot" + n)).toList();

    assertThat(started(red, List.of(CARLA)).pictures()).hasSize(pictures);
  }

  @Test
  void takesAPictureDownAfterThreeSeconds() {
    MuseumNight round = hidden();
    int place = firstPicture(round);
    round = does(before(round, ANNA, place), ANNA, "hang 1 on").state();

    MuseumNight almost = ticks(round, 59);
    MuseumNight done = ticks(almost, 1);

    assertThat(almost.carriedBy(ANNA)).isZero();
    assertThat(done.carriedBy(ANNA)).isEqualTo(1);
    assertThat(done.figureOf(ANNA).orElseThrow().isHanging()).isFalse();
  }

  @Test
  void keepsCountingWhenTheDeviceAsksAgain() {
    MuseumNight round = hidden();
    round = does(before(round, ANNA, firstPicture(round)), ANNA, "hang 1 on").state();
    round = does(ticks(round, 30), ANNA, "hang 1 on").state();

    assertThat(ticks(round, 30).carriedBy(ANNA)).isEqualTo(1);
  }

  @Test
  void beginsAnewAfterLettingGoOrWalking() {
    MuseumNight round = hidden();
    round = does(before(round, ANNA, firstPicture(round)), ANNA, "hang 1 on").state();
    round = ticks(round, 40);

    MuseumNight letGo = ticks(does(round, ANNA, "hang 1 off").state(), 30);
    MuseumNight walked = ticks(walk(round, ANNA, 10, 0, 1), 30);

    assertThat(letGo.carriedBy(ANNA)).isZero();
    assertThat(walked.carriedBy(ANNA)).isZero();
  }

  @Test
  void carriesAtMostTwo() {
    MuseumNight round = carrying(hidden(), ANNA, 2);
    round = does(before(round, ANNA, firstPicture(round)), ANNA, "hang 1 on").state();

    assertThat(ticks(round, 70).carriedBy(ANNA)).isEqualTo(2);
  }

  @Test
  void ofTwoSneakersOnlyOneGetsThePicture() {
    MuseumNight round = hidden();
    int place = firstPicture(round);
    round = before(before(round, ANNA, place), BEN, place);
    round = does(does(round, ANNA, "hang 1 on").state(), BEN, "hang 1 on").state();

    round = ticks(round, 60);

    assertThat(round.carriedBy(ANNA) + round.carriedBy(BEN)).isEqualTo(1);
  }

  @Test
  void walksSlowerWithEachPicture() {
    List<Double> ways =
        IntStream.rangeClosed(0, 2)
            .mapToObj(pictures -> {
              MuseumNight round = placed(carrying(playing(), ANNA, pictures), ANNA, 100, 200);
              return walk(round, ANNA, 0, -100, 10).figureOf(ANNA).orElseThrow().walker().y();
            })
            .toList();

    assertThat(ways.get(0)).isLessThan(ways.get(1));
    assertThat(ways.get(1)).isLessThan(ways.get(2));
  }

  // Cameras

  @ParameterizedTest
  @CsvSource({"1, 0, 1", "2, 1, 1", "3, 1, 2", "4, 2, 2", "8, 3, 5"})
  void sharesTheTasksOfTheWatchingTeam(int watching, int operators, int guards) {
    List<Nickname> blue =
        IntStream.range(0, watching).mapToObj(n -> new Nickname("Blau" + n)).toList();

    MuseumNight round = started(List.of(ANNA), blue);

    assertThat(round.operators()).hasSize(operators);
    assertThat(round.guarding()).hasSize(guards);
  }

  @Test
  void camerasSwingOnTheirOwnWithoutAnybodyAtThem() {
    MuseumNight round = after(started(List.of(ANNA), List.of(CARLA)), new TimeUp(PLAYING));
    List<Double> offsets = new ArrayList<>();
    for (int i = 0; i < 200; i++) {
      round = tick(round).state();
      offsets.add(round.cameras().getFirst().offset());
    }

    assertThat(offsets).contains(45.0, -45.0);
    assertThat(offsets).allMatch(offset -> Math.abs(offset) <= 45);
  }

  @Test
  void turnsTheChosenCameraWhileTheButtonIsHeld() {
    MuseumNight round = does(playing(), CARLA, "camera 1 2").state();
    round = ticks(does(round, CARLA, "turn 1 1").state(), 5);
    round = ticks(does(round, CARLA, "turn 1 0").state(), 5);

    assertThat(round.cameras()).extracting(Camera::offset).containsExactly(0.0, 0.0, 10.0);
  }

  @Test
  void nobodyTakesTheCameraOfAnother() {
    List<Nickname> blue = IntStream.range(0, 5).mapToObj(n -> new Nickname("Blau" + n)).toList();
    MuseumNight round = after(started(List.of(ANNA), blue), new TimeUp(PLAYING));

    round = does(round, blue.get(1), "camera 1 0").state();

    assertThat(round.operators()).extracting(Operator::camera).containsExactly(0, 1);
    assertThat(does(round, blue.get(1), "camera 1 9").state()).isEqualTo(round);
  }

  @Test
  void anAlarmShowsWhereTheSneakerIs() {
    // Camera 0 hangs in the corner of the upper middle room and looks down to the right.
    MuseumNight round = placed(hidden(), ANNA, 320, 110);

    RoundStep<MuseumNight> alarm = does(round, CARLA, "alarm 1");
    RoundStep<MuseumNight> again = does(ticks(alarm.state(), 59), CARLA, "alarm 1");
    RoundStep<MuseumNight> later = does(ticks(alarm.state(), 60), CARLA, "alarm 1");

    assertThat(alarm.effects())
        .containsExactly(new ForEveryone(new AlarmRaised("Carla", "Saal der Sonne", 320, 110)));
    assertThat(again.effects()).isEmpty();
    assertThat(later.effects()).hasSize(1);
  }

  @Test
  void anAlarmWithNobodyInThePictureDoesNothing() {
    MuseumNight round = hidden();

    RoundStep<MuseumNight> alarm = does(round, CARLA, "alarm 1");

    assertThat(alarm.state()).isEqualTo(round);
    assertThat(alarm.effects()).isEmpty();
  }

  @Test
  void aCameraCatchesNobody() {
    MuseumNight round = placed(hidden(), ANNA, 320, 110);

    round = ticks(round, 100);

    assertThat(round.figureOf(ANNA).orElseThrow().walker()).isEqualTo(new Walker(320, 110));
  }

  // Guards

  @Test
  void isCaughtAfterOneSecondInTheLight() {
    MuseumNight round = placed(carrying(hidden(), ANNA, 1), ANNA, 420, 300);
    round = looking(round, DENNIS, 360, 300, 100, 0);

    MuseumNight almost = ticks(round, 19);
    RoundStep<MuseumNight> step = tick(almost);

    assertThat(almost.carriedBy(ANNA)).isEqualTo(1);
    assertThat(contents(step)).contains(new SneakerCaught("Anna", "Dennis"));
    assertThat(step.state().carriedBy(ANNA)).isZero();
    assertThat(step.state().pictures()).allMatch(Picture::hangs);
    Figure anna = step.state().figureOf(ANNA).orElseThrow();
    assertThat(anna.walker()).isEqualTo(new Walker(601, 462));

    MuseumNight waiting = walk(step.state(), ANNA, 0, -100, 90);
    MuseumNight back = walk(waiting, ANNA, 0, -100, 20);
    assertThat(waiting.figureOf(ANNA).orElseThrow().walker()).isEqualTo(anna.walker());
    assertThat(back.figureOf(ANNA).orElseThrow().walker().y()).isLessThan(462);
  }

  @Test
  void theLightWearsOffAgain() {
    MuseumNight round = looking(placed(hidden(), ANNA, 420, 300), DENNIS, 360, 300, 100, 0);
    round = ticks(round, 15);

    round = ticks(looking(round, DENNIS, 360, 300, -100, 0), 10);

    assertThat(round.figureOf(ANNA).orElseThrow().lit()).isEqualTo(5);
  }

  @Test
  void noLightGoesThroughAWallOrAHighExhibit() {
    MuseumNight behindTheWall =
        looking(placed(hidden(), ANNA, 210, 300), DENNIS, 270, 300, -100, 0);
    MuseumNight behindTheGlobe =
        looking(placed(hidden(), ANNA, 420, 180), DENNIS, 420, 110, 0, 100);

    assertThat(ticks(behindTheWall, 30).figureOf(ANNA).orElseThrow().lit()).isZero();
    assertThat(ticks(behindTheGlobe, 30).figureOf(ANNA).orElseThrow().lit()).isZero();
  }

  @Test
  void nobodyIsCaughtOnTheMatOfAnExit() {
    MuseumNight round = looking(placed(hidden(), ANNA, 121, 462), DENNIS, 121, 400, 0, 100);

    assertThat(ticks(round, 60).figureOf(ANNA).orElseThrow().lit()).isZero();
  }

  // Power

  @Test
  void cutsThePowerOnceForFiveSeconds() {
    MuseumNight round = placed(hidden(), ANNA, 320, 110);

    RoundStep<MuseumNight> cut = does(round, ANNA, "power 1");

    assertThat(contents(cut)).containsExactly(new PowerCut("Anna"));
    assertThat(type.viewFor(cut.state(), AS_TV).dark()).isTrue();
    assertThat(seenByTheTv(ticks(cut.state(), 99))).doesNotContain("Anna");
    MuseumNight back = ticks(cut.state(), 100);
    assertThat(seenByTheTv(back)).contains("Anna");
    assertThat(does(back, BEN, "power 1").effects()).isEmpty();
    assertThat(does(round, CARLA, "power 1").effects()).isEmpty();
  }

  private List<String> seenByTheTv(MuseumNight round) {
    return type.viewFor(round, AS_TV).figures().stream().map(MuseumFigure::nickname).toList();
  }

  // Secrets

  @Test
  void nobodyLearnsAboutASneakerInTheDark() {
    MuseumNight round = hidden();
    for (int i = 0; i < 100; i++) {
      RoundStep<MuseumNight> step = tick(round);
      round = step.state();

      assertThat(JSON.writeValueAsString(type.viewFor(round, AS_CARLA).figures()))
          .doesNotContain("Anna", "Ben");
      assertThat(JSON.writeValueAsString(type.viewFor(round, AS_TV).figures()))
          .doesNotContain("Anna", "Ben");
      for (RoundEffect effect : step.effects()) {
        if (!(effect instanceof ForTeam(Team team, Record content)) || team != Team.RED) {
          assertThat(JSON.writeValueAsString(effect.content())).doesNotContain("Anna", "Ben");
        }
      }
      assertThat(contents(step)).anyMatch(content -> content instanceof SneakersMoved);
    }
    assertThat(type.viewFor(round, AS_BEN).figures())
        .extracting(MuseumFigure::nickname)
        .contains("Anna", "Ben", "Dennis");
  }

  @Test
  void everybodySeesASneakerInTheLightOfACamera() {
    MuseumNight round = placed(hidden(), ANNA, 320, 110);

    assertThat(seenByTheTv(round)).containsExactlyInAnyOrder("Anna", "Dennis");
    assertThat(type.viewFor(round, AS_CARLA).figures())
        .filteredOn(figure -> figure.nickname().equals("Anna"))
        .singleElement()
        .matches(MuseumFigure::onCamera);
  }

  @Test
  void anEmptyPlaceIsKnownOnlyOnceALightWasThere() {
    // Place 5 hangs in the upper middle room in front of camera 0, place 3 in the dark.
    MuseumNight round =
        new MuseumNight(
            hidden().settings(),
            hidden().teams(),
            8,
            1,
            Team.RED,
            hidden().phase(),
            hidden().figures(),
            hidden().operators(),
            List.of(new Camera(0, 45, 1)),
            List.of(Picture.at(3).takenBy(ANNA), Picture.at(5).takenBy(BEN)),
            0,
            false,
            0,
            null,
            hidden().removed(),
            List.of());

    MuseumNight dark = tick(round).state();
    RoundStep<MuseumNight> lit = tick(dark.withCameras(List.of(new Camera(0, -45, 1))));

    assertThat(type.viewFor(dark, AS_CARLA).empty()).isEmpty();
    assertThat(type.viewFor(dark, AS_ANNA).empty()).containsExactly(3, 5);
    assertThat(type.viewFor(lit.state(), AS_TV).empty()).containsExactly(5);
    assertThat(lit.light()).isFalse();
  }

  @Test
  void theResultShowsEverybody() {
    MuseumNight round = after(hidden(), new TimeUp(PLAYING.plusSeconds(90)));

    assertThat(seenByTheTv(round)).containsExactlyInAnyOrder("Anna", "Ben", "Dennis");
  }

  // Points and players

  @Test
  void sharesThePointsByThePartOfThePictures() {
    assertThat(MuseumResult.of(Team.RED, 6, 12, 10).points())
        .isEqualTo(Map.of(Team.RED, 5, Team.BLUE, 5));
    assertThat(MuseumResult.of(Team.BLUE, 1, 4, 10).points())
        .isEqualTo(Map.of(Team.BLUE, 3, Team.RED, 7));
  }

  @Test
  void theCameraOperatorBecomesTheGuardWhenNoneIsLeft() {
    MuseumNight round = after(playing(), new PlayerLeft(DENNIS, PLAYING));

    assertThat(round.phase()).isInstanceOf(Playing.class);
    assertThat(round.operators()).isEmpty();
    assertThat(round.guarding()).extracting(Figure::player).containsExactly(CARLA);
    assertThat(type.viewFor(round, AS_CARLA).role()).isEqualTo(MuseumRole.GUARD);
  }

  @Test
  void aRemovedSneakerLeavesThePicturesBehind() {
    MuseumNight round = after(carrying(hidden(), ANNA, 2), new PlayerLeft(ANNA, PLAYING));

    assertThat(round.pictures()).allMatch(Picture::hangs);
    assertThat(type.allows(round, ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(after(round, new PlayerLeft(BEN, PLAYING)).phase()).isInstanceOf(Result.class);
  }

  @ParameterizedTest
  @ValueSource(strings = {"", "fly 1", "walk 1 1 1", "hang 1 maybe", "camera 1 x", "alarm"})
  void rejectsWhatItDoesNotKnow(String command) {
    MuseumNight round = playing();
    RoundInput input = new RoundInput(command, null);

    assertThatThrownBy(() -> type.checkInput(round, ANNA, RoundAction.SUGGEST, input))
        .hasMessage("Das geht im Museum nicht.");
  }

  @Test
  void aCommandForTheOtherHalfDoesNothing() {
    MuseumNight round = placed(hidden(), ANNA, 320, 110);

    assertThat(does(round, CARLA, "alarm 2").state()).isEqualTo(round);
    assertThat(does(round, ANNA, "walk 2 1 100 0").state()).isEqualTo(round);
  }

  @Test
  void survivesARestart() {
    MuseumNight round =
        does(carrying(placed(hidden(), ANNA, 320, 110), ANNA, 1), CARLA, "alarm 1").state();

    assertThat(JSON.readValue(JSON.writeValueAsString(round), MuseumNight.class)).isEqualTo(round);
  }
}
