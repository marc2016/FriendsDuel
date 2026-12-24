package de.friendsduel.round.hideandseek;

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
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.hideandseek.HideAndSeekEffect.Giggled;
import de.friendsduel.round.hideandseek.HideAndSeekEffect.HiddenWalks;
import de.friendsduel.round.hideandseek.HideAndSeekEffect.HiderCaught;
import de.friendsduel.round.hideandseek.HideAndSeekEffect.LitWalks;
import de.friendsduel.round.hideandseek.HideAndSeekEffect.NobodyCaught;
import de.friendsduel.round.walking.StepAllowance;
import de.friendsduel.round.walking.Walker;
import de.friendsduel.round.walking.WorldPlace;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class HideAndSeekRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DENNIS = new Nickname("Dennis");
  private static final Viewer AS_ANNA = new Viewer.Player(ANNA, Team.RED);
  private static final Viewer AS_CARLA = new Viewer.Player(CARLA, Team.BLUE);
  private static final Viewer AS_TV = new Viewer.Spectator();
  private static final Instant START = Instant.parse("2026-12-24T19:00:00Z");
  private static final Instant SEEKING = START.plusSeconds(30);

  private final HideAndSeekRoundType type = new HideAndSeekRoundType();
  private long steps = 1;

  // With this seed Anna and Ben hide first.
  private HideAndSeek started() {
    return type.start(
        type.defaultSettings(),
        new RoundStart(
            Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DENNIS)), START, 8));
  }

  private HideAndSeek after(HideAndSeek round, RoundEvent event) {
    return type.handle(round, event).state();
  }

  private HideAndSeek seeking() {
    return after(started(), new TimeUp(SEEKING));
  }

  private RoundStep<HideAndSeek> does(HideAndSeek round, Nickname player, String command) {
    return type.handle(
        round,
        new PlayerActed(player, RoundAction.SUGGEST, new RoundInput(command, null), round.now()));
  }

  private HideAndSeek tick(HideAndSeek round) {
    return after(round, new WakeUp(type.wakeUpAt(round).orElseThrow()));
  }

  /** One step and one tick after the other, as fast as a device sends them. */
  private HideAndSeek walk(HideAndSeek round, Nickname player, int x, int y, int times) {
    HideAndSeek now = round;
    for (int i = 0; i < times; i++) {
      now =
          does(tick(now), player, "walk " + now.half() + " " + steps++ + " " + x + " " + y).state();
    }
    return now;
  }

  private static HideAndSeek placed(HideAndSeek round, Nickname player, double x, double y) {
    return round.withFigure(
        player,
        each ->
            new Figure(
                player,
                each.seeks(),
                new Walker(x, y),
                100,
                0,
                each.step(),
                each.allowance(),
                each.costume(),
                each.movedAt(),
                each.darkUntil(),
                each.found()));
  }

  private static HideAndSeek withoutThings(HideAndSeek round) {
    return new HideAndSeek(
        round.settings(),
        round.teams(),
        round.seed(),
        round.half(),
        round.hiders(),
        round.edge(),
        round.figures(),
        List.of(),
        round.tick(),
        round.phase(),
        round.giggles(),
        round.removed(),
        round.results());
  }

  /** Carla looks to the right at Anna, 40 pixels away; the others are far off. */
  private HideAndSeek carlaBeforeAnna(String costume) {
    HideAndSeek round = does(withoutThings(started()), ANNA, "costume " + costume).state();
    round = after(round, new TimeUp(SEEKING));
    round = placed(round, CARLA, 600, 430);
    round = placed(round, ANNA, 640, 430);
    round = placed(round, BEN, 1300, 430);
    return placed(round, DENNIS, 100, 430);
  }

  private static List<Record> contents(RoundStep<HideAndSeek> step) {
    return step.effects().stream().map(RoundEffect::content).toList();
  }

  @Test
  void isOfferedWithThirtySecondsToHideNinetyToSeekAndTenPoints() {
    assertThat(type.id()).isEqualTo("hideAndSeek");
    assertThat(type.defaultSettings()).isEqualTo(new HideAndSeekSettings(30, 90, 10));
    assertThatThrownBy(() -> new HideAndSeekSettings(14, 90, 10))
        .hasMessage("Die Zeit zum Verstecken muss zwischen 15 und 60 Sekunden liegen.");
    assertThatThrownBy(() -> new HideAndSeekSettings(30, 181, 10))
        .hasMessage("Die Zeit zum Suchen muss zwischen 30 und 180 Sekunden liegen.");
    assertThatThrownBy(() -> new HideAndSeekSettings(30, 90, 0))
        .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
  }

  @Test
  void whileOneTeamHidesTheSeekersAndTheTvSeeTheThingsButNobody() {
    HideAndSeek round = started();

    assertThat(type.timeLimit(round)).contains(new TimeLimit(START, SEEKING));
    for (Viewer viewer : List.of(AS_CARLA, AS_TV)) {
      HideAndSeekView view = type.viewFor(round, viewer);
      assertThat(view.phase()).isEqualTo("hiding");
      assertThat(view.hiders()).isEqualTo(Team.RED);
      assertThat(view.figures()).isEmpty();
      assertThat(view.things()).isEqualTo(round.things()).isNotEmpty();
    }
    assertThat(type.viewFor(round, AS_ANNA).figures())
        .extracting(HideAndSeekFigure::nickname)
        .containsExactly("Anna", "Ben");
    RoundStep<HideAndSeek> step =
        type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow()));
    assertThat(step.light()).isTrue();
    assertThat(step.effects())
        .singleElement()
        .satisfies(effect -> {
          assertThat(effect).isInstanceOf(ForTeam.class);
          assertThat(((ForTeam) effect).team()).isEqualTo(Team.RED);
        });
  }

  @Test
  void ticksTwentyTimesASecondWithoutAddingUp() {
    HideAndSeek round = started();
    for (int tick = 1; tick < 600; tick++) {
      assertThat(type.wakeUpAt(round)).contains(START.plusMillis(tick * 50L));
      round = tick(round);
    }
    assertThat(type.wakeUpAt(round)).isEmpty();
  }

  @Test
  void hidersWalkWhileSeekersHaveToWait() {
    HideAndSeek round = started();
    double before = round.figureOf(ANNA).orElseThrow().walker().x();

    round = walk(round, ANNA, 100, 0, 5);
    HideAndSeek unchanged = does(round, CARLA, "walk 1 1 100 0").state();

    assertThat(round.figureOf(ANNA).orElseThrow().walker().x()).isEqualTo(before + 30);
    assertThat(unchanged).isEqualTo(round);
  }

  @Test
  void aCostumeSlidesAQuarterAsFast() {
    HideAndSeek round = does(started(), ANNA, "costume HAY").state();
    double before = round.figureOf(ANNA).orElseThrow().walker().x();

    round = walk(round, ANNA, 100, 0, 4);

    assertThat(round.figureOf(ANNA).orElseThrow().walker().x()).isEqualTo(before + 6);
  }

  @Test
  void stepsThatComeTooFastAreCountedWithoutMoving() {
    HideAndSeek round = started();
    double before = round.figureOf(ANNA).orElseThrow().walker().x();

    for (int step = 1; step <= 40; step++) {
      round = does(round, ANNA, "walk 1 " + step + " 100 0").state();
    }

    Figure anna = round.figureOf(ANNA).orElseThrow();
    assertThat(anna.step()).isEqualTo(40);
    assertThat(anna.walker().x()).isEqualTo(before + StepAllowance.MOST * Walker.STEP);
  }

  @Test
  void aStepOfTheOtherHalfStaysWithoutEffect() {
    HideAndSeek round = started();

    assertThat(does(round, ANNA, "walk 2 1 100 0").state()).isEqualTo(round);
  }

  @Test
  void rejectsWhatItDoesNotKnow() {
    for (String text : List.of("fly", "walk 1 x 0 0", "costume DRAGON", "catch me", "")) {
      assertThatThrownBy(() ->
              type.checkInput(started(), ANNA, RoundAction.SUGGEST, new RoundInput(text, null)))
          .hasMessage("Das geht beim Versteckspiel nicht.");
    }
  }

  @Test
  void aHiderInTheDarkIsInNoMessageToTheSeekersOrTheTv() {
    HideAndSeek round = placed(carlaBeforeAnna("NONE"), ANNA, 560, 330);
    round = placed(round, CARLA, 800, 430);

    for (Viewer viewer : List.of(AS_CARLA, AS_TV)) {
      String view = JSON.writeValueAsString(type.viewFor(round, viewer));
      assertThat(view).doesNotContain("Anna").doesNotContain("Ben").contains("Dennis");
    }
    RoundStep<HideAndSeek> step =
        type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow()));
    for (RoundEffect effect : step.effects()) {
      String content = JSON.writeValueAsString(effect.content());
      if (effect instanceof ForTeam forTeam) {
        assertThat(forTeam.team()).isEqualTo(Team.RED);
      } else {
        assertThat(content).doesNotContain("Anna").doesNotContain("Ben");
      }
    }
  }

  @Test
  void aHiderInTheLightIsShownButTheOtherIsNot() {
    HideAndSeekView view = type.viewFor(carlaBeforeAnna("NONE"), AS_CARLA);

    assertThat(view.figures())
        .extracting(HideAndSeekFigure::nickname)
        .containsExactlyInAnyOrder("Anna", "Carla", "Dennis");
  }

  @Test
  void aCostumeLooksExactlyLikeTheRealThing() {
    HideAndSeek dressed = carlaBeforeAnna("BARREL");
    HideAndSeek real = placed(carlaBeforeAnna("NONE"), ANNA, 1200, 430);
    real =
        new HideAndSeek(
            real.settings(),
            real.teams(),
            real.seed(),
            real.half(),
            real.hiders(),
            real.edge(),
            real.figures(),
            List.of(new Thing(Costume.BARREL, 640, 430)),
            real.tick(),
            real.phase(),
            real.giggles(),
            real.removed(),
            real.results());

    for (Viewer viewer : List.of(AS_CARLA, AS_TV)) {
      assertThat(JSON.writeValueAsString(type.viewFor(dressed, viewer)))
          .isEqualTo(JSON.writeValueAsString(type.viewFor(real, viewer)));
    }
    assertThat(publicEffects(dressed)).isEqualTo(publicEffects(real)).contains("BARREL");
    assertThat(JSON.writeValueAsString(type.viewFor(dressed, AS_ANNA))).contains("\"BARREL\"");
  }

  private String publicEffects(HideAndSeek round) {
    return JSON.writeValueAsString(
        type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow())).effects().stream()
            .filter(ForEveryone.class::isInstance)
            .map(RoundEffect::content)
            .toList());
  }

  @Test
  void thingsInTheDarkAreNotSentWhileSeeking() {
    HideAndSeek round = seeking();

    assertThat(type.viewFor(round, AS_CARLA).things().size()).isLessThan(round.things().size());
    assertThat(type.viewFor(round, AS_ANNA).things()).isEqualTo(round.things());
  }

  @Test
  void catchingACostumeTellsWhatItWas() {
    RoundStep<HideAndSeek> step = does(carlaBeforeAnna("BARREL"), CARLA, "catch");

    assertThat(contents(step)).containsExactly(new HiderCaught("Anna", "Carla", Costume.BARREL));
    assertThat(step.light()).isFalse();
    HideAndSeekView view = type.viewFor(step.state(), AS_CARLA);
    assertThat(view.found()).isEqualTo(1);
    assertThat(view.figures())
        .filteredOn(HideAndSeekFigure::found)
        .extracting(HideAndSeekFigure::nickname)
        .containsExactly("Anna");
  }

  @Test
  void aMissTurnsTheOwnLightOffForThreeSeconds() {
    HideAndSeek round = placed(carlaBeforeAnna("NONE"), ANNA, 900, 330);

    RoundStep<HideAndSeek> miss = does(round, CARLA, "catch");
    assertThat(contents(miss)).containsExactly(new NobodyCaught("Carla"));
    HideAndSeek dark = placed(miss.state(), ANNA, 640, 430);
    assertThat(does(dark, CARLA, "catch").state()).isEqualTo(dark);
    assertThat(type.viewFor(dark, AS_CARLA).figures())
        .extracting(HideAndSeekFigure::nickname)
        .doesNotContain("Anna");

    for (int tick = 1; tick <= 60; tick++) {
      RoundStep<HideAndSeek> step =
          type.handle(dark, new WakeUp(type.wakeUpAt(dark).orElseThrow()));
      // Only with a new view the player learns that the button works again.
      assertThat(step.light()).isEqualTo(tick < 60);
      dark = step.state();
    }
    assertThat(contents(does(dark, CARLA, "catch")))
        .containsExactly(new HiderCaught("Anna", "Carla", null));
  }

  @Test
  void nobodyIsCaughtBehindTheBackOrFromAfar() {
    HideAndSeek behind = placed(carlaBeforeAnna("NONE"), ANNA, 545, 430);
    HideAndSeek far = placed(carlaBeforeAnna("NONE"), ANNA, 680, 430);

    assertThat(contents(does(behind, CARLA, "catch"))).containsExactly(new NobodyCaught("Carla"));
    assertThat(contents(does(far, CARLA, "catch"))).containsExactly(new NobodyCaught("Carla"));
  }

  @Test
  void hidersGiggleEveryTwentySecondsAndRustleWhenTheyRun() {
    HideAndSeek round = carlaBeforeAnna("NONE");
    int giggles = 0;
    for (int tick = 1; tick <= 800; tick++) {
      RoundStep<HideAndSeek> step =
          type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow()));
      for (Record content : contents(step)) {
        if (content instanceof Giggled giggled) {
          giggles++;
          assertThat(tick % 400).isZero();
          assertThat(giggled.places())
              .containsExactly(new WorldPlace(640, 430), new WorldPlace(1300, 430));
        }
        if (content instanceof LitWalks walks) {
          assertThat(walks.rustles()).isEmpty();
        }
      }
      round = step.state();
    }
    assertThat(giggles).isEqualTo(2);

    round = walk(round, BEN, -100, 0, 9);
    List<WorldPlace> rustles = new ArrayList<>();
    for (int tick = 0; tick < 10; tick++) {
      RoundStep<HideAndSeek> step =
          type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow()));
      contents(step).stream()
          .filter(LitWalks.class::isInstance)
          .forEach(content -> rustles.addAll(((LitWalks) content).rustles()));
      round = step.state();
    }
    assertThat(rustles).singleElement().satisfies(place -> assertThat(place.x()).isEqualTo(1246));
  }

  @Test
  void theTeamsSwapAndThePointsFollowThePartFound() {
    HideAndSeek round = does(carlaBeforeAnna("NONE"), CARLA, "catch").state();
    round = after(round, new TimeUp(SEEKING.plusSeconds(90)));

    HideAndSeekView reveal = type.viewFor(round, AS_TV);
    assertThat(reveal.phase()).isEqualTo("reveal");
    assertThat(reveal.figures()).hasSize(4);
    assertThat(reveal.results())
        .containsExactly(new HalfResult(Team.BLUE, 1, 2, Map.of(Team.BLUE, 5, Team.RED, 5)));
    assertThat(type.viewFor(tick(round), AS_TV).shown()).isEqualTo(1);
    assertThat(type.wakeUpAt(tick(round))).isEmpty();

    Instant second = type.timeLimit(round).orElseThrow().end();
    assertThat(second).isEqualTo(SEEKING.plusSeconds(98));
    round = after(round, new TimeUp(second));
    assertThat(type.viewFor(round, AS_TV).hiders()).isEqualTo(Team.BLUE);
    assertThat(type.viewFor(round, AS_TV).half()).isEqualTo(2);
    assertThat(type.pointsOnceOver(round)).isEmpty();

    round = after(round, new TimeUp(second.plusSeconds(30)));
    round = after(round, new TimeUp(second.plusSeconds(120)));
    round = after(round, new TimeUp(second.plusSeconds(128)));
    assertThat(type.pointsOnceOver(round)).contains(Map.of(Team.RED, 5, Team.BLUE, 15));
  }

  @Test
  void sharesTenPointsSevenToThreeWhenTwoOfThreeAreFound() {
    assertThat(HalfResult.of(Team.BLUE, 2, 3, 10).points())
        .isEqualTo(Map.of(Team.BLUE, 7, Team.RED, 3));
    assertThat(HalfResult.of(Team.BLUE, 0, 0, 10).points())
        .isEqualTo(Map.of(Team.BLUE, 0, Team.RED, 0));
  }

  @Test
  void theHalfEndsOnceEverybodyIsFound() {
    HideAndSeek round = does(carlaBeforeAnna("NONE"), CARLA, "catch").state();
    round = placed(round, BEN, 640, 430);

    round = does(round, CARLA, "catch").state();

    assertThat(type.viewFor(round, AS_TV).phase()).isEqualTo("reveal");
    assertThat(round.results().getFirst().points()).containsEntry(Team.BLUE, 10);
  }

  @Test
  void removedPlayersNoLongerCount() {
    HideAndSeek round = does(carlaBeforeAnna("NONE"), CARLA, "catch").state();

    round = after(round, new PlayerLeft(BEN, SEEKING.plusSeconds(1)));

    assertThat(type.viewFor(round, AS_TV).phase()).isEqualTo("reveal");
    assertThat(round.results().getFirst().hidden()).isEqualTo(1);
    assertThat(type.allows(round, BEN, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void isOverAtOnceWithoutAnybodyToSeek() {
    HideAndSeek round =
        type.start(
            type.defaultSettings(), new RoundStart(Map.of(Team.RED, List.of(ANNA)), START, 8));

    assertThat(type.pointsOnceOver(round)).contains(Map.of());
  }

  @Test
  void survivesARestart() {
    HideAndSeek round = does(carlaBeforeAnna("BUSH"), CARLA, "catch").state();
    round = after(round, new PlayerLeft(DENNIS, SEEKING.plusSeconds(1)));

    assertThat(JSON.readValue(JSON.writeValueAsString(round), HideAndSeek.class)).isEqualTo(round);
    HideAndSeek reveal = after(round, new TimeUp(SEEKING.plusSeconds(90)));
    assertThat(JSON.readValue(JSON.writeValueAsString(reveal), HideAndSeek.class))
        .isEqualTo(reveal);
  }

  @Test
  void theHidersFollowTheirOwnTeam() {
    HideAndSeek round = carlaBeforeAnna("BARREL");

    assertThat(contents(type.handle(round, new WakeUp(type.wakeUpAt(round).orElseThrow()))))
        .filteredOn(HiddenWalks.class::isInstance)
        .singleElement()
        .satisfies(content ->
            assertThat(((HiddenWalks) content).figures())
                .extracting(HideAndSeekFigure::costume)
                .containsExactly(Costume.BARREL, null));
  }
}
