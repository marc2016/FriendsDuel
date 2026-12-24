package de.friendsduel.round.drawingguess;

import de.friendsduel.drawing.DrawingTerm;
import de.friendsduel.drawing.Sheet;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.drawingguess.PicturePhase.Drawing;
import de.friendsduel.round.drawingguess.PicturePhase.Preparing;
import de.friendsduel.round.drawingguess.PicturePhase.Revealing;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.jspecify.annotations.Nullable;

// The state of a round: the pictures with their terms and the spare terms stay on the server,
// only viewFor decides what a device sees of them.
record DrawingGuess(
    DrawingGuessSettings settings,
    Map<Team, List<Nickname>> teams,
    List<Nickname> left,
    List<Picture> pictures,
    List<DrawingTerm> spares,
    int pictureIndex,
    Map<Team, Integer> nextDrawer,
    PicturePhase phase,
    Sheet sheet,
    List<Guess> guesses,
    Map<Team, Integer> points) {

  DrawingGuess {
    teams = Map.copyOf(teams);
    left = List.copyOf(left);
    pictures = List.copyOf(pictures);
    spares = List.copyOf(spares);
    nextDrawer = Map.copyOf(nextDrawer);
    guesses = List.copyOf(guesses);
    points = Map.copyOf(points);
  }

  Picture picture() {
    return pictures.get(pictureIndex);
  }

  List<Nickname> playersOf(Team team) {
    return teams.getOrDefault(team, List.of());
  }

  boolean takesPart(Nickname player) {
    return teamOf(player).isPresent() && !left.contains(player);
  }

  Optional<Team> teamOf(Nickname player) {
    return teams.entrySet().stream()
        .filter(team -> team.getValue().contains(player))
        .map(Map.Entry::getKey)
        .findFirst();
  }

  // The drawer's team guesses first, the others only once they may steal.
  boolean mayGuess(Nickname player, Drawing drawing) {
    return takesPart(player)
        && !player.equals(drawing.drawer())
        && (drawing.stealing() || teamOf(player).filter(picture().team()::equals).isPresent());
  }

  @Nullable Nickname drawer() {
    return switch (phase) {
      case Preparing preparing -> preparing.drawer();
      case Drawing drawing -> drawing.drawer();
      case Revealing revealing -> revealing.drawer();
      case PicturePhase.Over over -> null;
    };
  }

  boolean hasGuesserBesides(Team team, Nickname drawer) {
    return playersOf(team).stream()
        .anyMatch(player -> !player.equals(drawer) && !left.contains(player));
  }

  // The next player of the team who has not left, from the team's place on; empty if all left.
  Optional<Nickname> nextDrawerOf(Team team) {
    List<Nickname> players = playersOf(team);
    int from = nextDrawer.getOrDefault(team, 0);
    for (int step = 0; step < players.size(); step++) {
      Nickname candidate = players.get((from + step) % players.size());
      if (!left.contains(candidate)) {
        return Optional.of(candidate);
      }
    }
    return Optional.empty();
  }

  DrawingGuess in(PicturePhase changed) {
    return new DrawingGuess(
        settings,
        teams,
        left,
        pictures,
        spares,
        pictureIndex,
        nextDrawer,
        changed,
        sheet,
        guesses,
        points);
  }

  DrawingGuess with(Sheet changed) {
    return new DrawingGuess(
        settings,
        teams,
        left,
        pictures,
        spares,
        pictureIndex,
        nextDrawer,
        phase,
        changed,
        guesses,
        points);
  }

  DrawingGuess with(Guess guess) {
    List<Guess> more = new ArrayList<>(guesses);
    more.add(guess);
    return new DrawingGuess(
        settings,
        teams,
        left,
        pictures,
        spares,
        pictureIndex,
        nextDrawer,
        phase,
        sheet,
        more,
        points);
  }

  DrawingGuess withPointsFor(Team team, int gained) {
    Map<Team, Integer> more = new EnumMap<>(Team.class);
    more.putAll(points);
    more.merge(team, gained, Integer::sum);
    return new DrawingGuess(
        settings,
        teams,
        left,
        pictures,
        spares,
        pictureIndex,
        nextDrawer,
        phase,
        sheet,
        guesses,
        more);
  }

  DrawingGuess withLeft(Nickname player) {
    List<Nickname> more = new ArrayList<>(left);
    more.add(player);
    return new DrawingGuess(
        settings,
        teams,
        more,
        pictures,
        spares,
        pictureIndex,
        nextDrawer,
        phase,
        sheet,
        guesses,
        points);
  }

  DrawingGuess withSwappedTerm() {
    List<Picture> changed = new ArrayList<>(pictures);
    changed.set(pictureIndex, picture().withTerm(spares.getFirst()));
    return new DrawingGuess(
        settings,
        teams,
        left,
        changed,
        spares.subList(1, spares.size()),
        pictureIndex,
        nextDrawer,
        phase,
        sheet,
        guesses,
        points);
  }

  // Moves on to the picture at the index with a fresh sheet and history; the drawer's team
  // moves its place on to the player after the drawer.
  DrawingGuess atPicture(int index, Team team, Nickname drawer, PicturePhase changed) {
    List<Nickname> players = playersOf(team);
    Map<Team, Integer> moved = new EnumMap<>(Team.class);
    moved.putAll(nextDrawer);
    moved.put(team, (players.indexOf(drawer) + 1) % players.size());
    return new DrawingGuess(
        settings,
        teams,
        left,
        pictures,
        spares,
        index,
        moved,
        changed,
        Sheet.empty(),
        List.of(),
        points);
  }

  DrawingGuess over(int index) {
    return new DrawingGuess(
        settings,
        teams,
        left,
        pictures,
        spares,
        index,
        nextDrawer,
        new PicturePhase.Over(),
        sheet,
        guesses,
        points);
  }
}
