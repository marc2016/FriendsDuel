package de.friendsduel.round.museumnight;

import de.friendsduel.room.Nickname;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEffect.ForTeam;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.museumnight.MuseumNightEffect.MuseumSeen;
import de.friendsduel.round.museumnight.MuseumNightEffect.PicturesOut;
import de.friendsduel.round.museumnight.MuseumNightEffect.SneakerCaught;
import de.friendsduel.round.museumnight.MuseumNightEffect.SneakersMoved;
import de.friendsduel.round.walking.WorldPlace;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/** What happens in the museum on its own in a twentieth of a second. */
final class MuseumTick {

  private final List<RoundEffect> effects = new ArrayList<>();
  private MuseumNight round;

  private MuseumTick(MuseumNight before) {
    round = before.atTick(before.tick() + 1);
  }

  static RoundStep<MuseumNight> after(MuseumNight before) {
    return new MuseumTick(before).step(before);
  }

  private RoundStep<MuseumNight> step(MuseumNight before) {
    turnCameras();
    for (Figure sneaker : round.sneaking()) {
      if (!sneaker.isOut(round.tick()) && !isCaught(sneaker)) {
        hang(sneaker.player());
        bringOut(sneaker);
      }
    }
    round = Sight.withNoticedPlaces(round);
    long time = round.now().toEpochMilli();
    effects.add(
        new ForEveryone(new MuseumSeen(time, Sight.publicFigures(round), Sight.cameras(round))));
    effects.add(new ForTeam(round.sneakers(), new SneakersMoved(time, Sight.sneakers(round))));
    boolean viewsStay =
        round.pictures().equals(before.pictures()) && round.hasPower() == before.hasPower();
    return viewsStay ? RoundStep.light(round, effects) : new RoundStep<>(round, effects);
  }

  private void turnCameras() {
    if (!round.hasPower()) {
      return;
    }
    round =
        round.withCameras(
            round.cameras().stream()
                .map(camera ->
                    round.operators().isEmpty()
                        ? camera.swept()
                        : round.operators().stream()
                            .filter(operator -> operator.camera() == camera.number())
                            .findFirst()
                            .map(operator -> camera.turned(operator.turning()))
                            .orElse(camera))
                .toList());
  }

  private boolean isCaught(Figure sneaker) {
    Optional<Figure> guard = Sight.guardWithLightOn(round, sneaker);
    int lit = guard.isPresent() ? sneaker.lit() + 1 : Math.max(0, sneaker.lit() - 1);
    if (guard.isEmpty() || lit < MuseumNightRules.CAUGHT_TICKS) {
      round = round.withFigure(sneaker.player(), each -> each.lit(lit));
      return false;
    }
    WorldPlace exit = exitAwayFrom(guard.get());
    round =
        round
            .withPicturesBackFrom(sneaker.player())
            .withFigure(
                sneaker.player(),
                each -> each.caughtAndBackAt(exit, round.tick() + MuseumNightRules.OUT_TICKS));
    effects.add(
        new ForEveryone(new SneakerCaught(sneaker.player().value(), guard.get().player().value())));
    return true;
  }

  private static WorldPlace exitAwayFrom(Figure guard) {
    return Museum.MUSEUM.exits().stream()
        .max(
            Comparator.comparingDouble(
                exit -> Math.hypot(exit.x() - guard.walker().x(), exit.y() - guard.walker().y())))
        .orElseThrow();
  }

  private void hang(Nickname player) {
    Figure sneaker = round.figureOf(player).orElseThrow();
    if (!sneaker.isHanging()) {
      return;
    }
    Optional<Picture> picture = pictureInReach(round, sneaker);
    if (picture.isEmpty()) {
      round = round.withFigure(player, each -> each.hangingFrom(Figure.NOT_HANGING));
    } else if (round.tick() - sneaker.hangingSince() >= MuseumNightRules.HANGING_TICKS) {
      int place = picture.get().place();
      round =
          round
              .withPictures(each -> each.place() == place ? each.takenBy(player) : each)
              .withFigure(player, each -> each.hangingFrom(Figure.NOT_HANGING));
    }
  }

  /** The nearest picture this sneaker can take down right now. */
  static Optional<Picture> pictureInReach(MuseumNight round, Figure sneaker) {
    if (round.carriedBy(sneaker.player()) >= MuseumNightRules.MOST_CARRIED) {
      return Optional.empty();
    }
    return round.pictures().stream()
        .filter(Picture::hangs)
        .filter(picture -> sneaker.walker().y() > picture.hook().y())
        .filter(picture -> distance(sneaker, picture) <= MuseumNightRules.PICTURE_REACH)
        .min(Comparator.comparingDouble(picture -> distance(sneaker, picture)));
  }

  private static double distance(Figure sneaker, Picture picture) {
    return Math.hypot(
        sneaker.walker().x() - picture.hook().x(), sneaker.walker().y() - picture.hook().y());
  }

  private void bringOut(Figure sneaker) {
    int carried = round.carriedBy(sneaker.player());
    if (carried == 0 || !Museum.isOnTheMat(sneaker.walker())) {
      return;
    }
    round =
        round.withPictures(
            picture -> sneaker.player().equals(picture.carrier()) ? picture.broughtOut() : picture);
    effects.add(new ForEveryone(new PicturesOut(sneaker.player().value(), carried)));
  }
}
