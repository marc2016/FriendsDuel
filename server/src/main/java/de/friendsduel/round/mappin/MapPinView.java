package de.friendsduel.round.mappin;

import de.friendsduel.places.MapPlace;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.mappin.MapPinPhase.Revealing;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What a participant sees. Before a place is revealed it holds neither where it is nor any pin but
 * the viewer's own.
 */
public record MapPinView(
    int placeNumber,
    int placeCount,
    @Nullable String question,
    boolean showStates,
    List<MapPinPlayer> players,
    List<String> locked,
    @Nullable MapPinOwn ownPin,
    Map<Team, Integer> roundPoints,
    @Nullable MapPinReveal reveal) {

  public record MapPinPlayer(String nickname, Team team) {}

  public record MapPinOwn(double latitude, double longitude, boolean locked) {}

  public record MapPinReveal(
      String answer,
      String region,
      String source,
      double latitude,
      double longitude,
      List<MapPinShown> pins,
      List<Team> winners,
      Map<Team, Integer> points) {}

  public record MapPinShown(
      String nickname,
      Team team,
      double latitude,
      double longitude,
      int kilometres,
      boolean closest,
      boolean bullseye) {}

  static MapPinView of(MapPin round, Viewer viewer) {
    boolean withoutPlaces = round.places().isEmpty();
    @Nullable MapPlace place = withoutPlaces ? null : round.place();
    return new MapPinView(
        withoutPlaces ? 0 : round.current() + 1,
        round.places().size(),
        place == null ? null : place.question(),
        round.settings().showStates(),
        Arrays.stream(Team.values())
            .flatMap(team ->
                round.participantsOf(team).stream()
                    .map(player -> new MapPinPlayer(player.value(), team)))
            .toList(),
        round.pins().stream()
            .filter(PlayerPin::locked)
            .map(PlayerPin::player)
            .map(Nickname::value)
            .toList(),
        ownPinOf(round, viewer),
        round.roundPoints(),
        round.phase() instanceof Revealing revealing && place != null
            ? revealOf(place, revealing.result())
            : null);
  }

  private static @Nullable MapPinOwn ownPinOf(MapPin round, Viewer viewer) {
    return viewer instanceof Viewer.Player player
        ? round
            .pinOf(player.nickname())
            .map(
                pin -> new MapPinOwn(pin.point().latitude(), pin.point().longitude(), pin.locked()))
            .orElse(null)
        : null;
  }

  private static MapPinReveal revealOf(MapPlace place, PinResult result) {
    return new MapPinReveal(
        place.answer(),
        place.region(),
        place.source(),
        place.point().latitude(),
        place.point().longitude(),
        result.pins().stream()
            .map(pin ->
                new MapPinShown(
                    pin.player().value(),
                    pin.team(),
                    pin.point().latitude(),
                    pin.point().longitude(),
                    pin.kilometres(),
                    pin.closest(),
                    pin.bullseye()))
            .toList(),
        result.winners(),
        result.points());
  }
}
