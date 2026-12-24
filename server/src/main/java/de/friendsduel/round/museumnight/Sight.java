package de.friendsduel.round.museumnight;

import java.util.List;
import java.util.Optional;
import java.util.stream.Stream;

/**
 * Decides who gets to know which sneaker and which empty place on the wall. Everything that leaves
 * the server about sneakers goes through here, so that nobody can read them out of the messages.
 */
final class Sight {

  private Sight() {}

  /** What everybody may know while the half runs, the TV included. */
  static List<MuseumFigure> publicFigures(MuseumNight round) {
    return round.figures().stream()
        .filter(figure -> figure.guards() || isSeen(round, figure))
        .map(figure -> viewOf(round, figure))
        .toList();
  }

  static List<MuseumFigure> sneakers(MuseumNight round) {
    return round.sneaking().stream().map(figure -> viewOf(round, figure)).toList();
  }

  static List<MuseumFigure> allFigures(MuseumNight round) {
    return round.figures().stream().map(figure -> viewOf(round, figure)).toList();
  }

  static List<MuseumCamera> cameras(MuseumNight round) {
    return round.cameras().stream()
        .map(camera ->
            new MuseumCamera(
                camera.number(),
                camera.mount().angle() + camera.offset(),
                round.operators().stream()
                    .filter(operator -> operator.camera() == camera.number())
                    .map(operator -> operator.player().value())
                    .findFirst()
                    .orElse(null)))
        .toList();
  }

  /** The places everybody knows to be empty. */
  static List<Integer> knownEmptyPlaces(MuseumNight round) {
    return placesOf(
        round.pictures().stream().filter(picture -> !picture.hangs() && picture.noticed()));
  }

  static List<Integer> emptyPlaces(MuseumNight round) {
    return placesOf(round.pictures().stream().filter(picture -> !picture.hangs()));
  }

  static List<Integer> allPlaces(MuseumNight round) {
    return placesOf(round.pictures().stream());
  }

  private static List<Integer> placesOf(Stream<Picture> pictures) {
    return pictures.map(Picture::place).sorted().toList();
  }

  /** The empty places a light has reached by now. */
  static MuseumNight withNoticedPlaces(MuseumNight round) {
    List<Light> lights = lights(round);
    return round.withPictures(picture ->
        !picture.hangs()
                && !picture.noticed()
                && lights.stream().anyMatch(light -> light.reaches(picture.hook()))
            ? picture.seenMissing()
            : picture);
  }

  static boolean isSeen(MuseumNight round, Figure sneaker) {
    return !sneaker.isOut(round.tick())
        && lights(round).stream().anyMatch(light -> light.reaches(sneaker));
  }

  /** The guard whose torch has this sneaker. On the mat of an exit nobody can be caught. */
  static Optional<Figure> guardWithLightOn(MuseumNight round, Figure sneaker) {
    return Museum.isOnTheMat(sneaker.walker())
        ? Optional.empty()
        : round.guarding().stream()
            .filter(guard -> torchOf(round, guard).reaches(sneaker))
            .findFirst();
  }

  static Light torchOf(MuseumNight round, Figure guard) {
    return Light.of(guard, round.guarding().size());
  }

  static List<Light> lights(MuseumNight round) {
    return Stream.concat(
            cameraLights(round), round.guarding().stream().map(guard -> torchOf(round, guard)))
        .toList();
  }

  private static Stream<Light> cameraLights(MuseumNight round) {
    return round.hasPower() ? round.cameras().stream().map(Light::of) : Stream.empty();
  }

  private static MuseumFigure viewOf(MuseumNight round, Figure figure) {
    boolean out = figure.isOut(round.tick());
    return new MuseumFigure(
        figure.player().value(),
        figure.guards(),
        figure.walker().x(),
        figure.walker().y(),
        figure.lookX(),
        figure.lookY(),
        figure.step(),
        round.carriedBy(figure.player()),
        figure.isHanging()
            ? (round.tick() - figure.hangingSince()) * 100 / MuseumNightRules.HANGING_TICKS
            : 0,
        figure.lit() * 100 / MuseumNightRules.CAUGHT_TICKS,
        figure.sneaks() && !out && cameraLights(round).anyMatch(light -> light.reaches(figure)),
        out);
  }
}
