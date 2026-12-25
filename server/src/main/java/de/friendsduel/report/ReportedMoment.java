package de.friendsduel.report;

import de.friendsduel.room.Match;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomPhase;
import de.friendsduel.round.CatalogEntry;
import de.friendsduel.round.Round;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/** Where the evening of a player stands: the running or latest round and what it is about. */
public record ReportedMoment(
    @Nullable UUID evening,
    @Nullable Integer roundIndex,
    @Nullable String game,
    List<CatalogEntry> entries) {

  public ReportedMoment {
    entries = List.copyOf(entries);
  }

  public static ReportedMoment of(Room room, Nickname player) {
    Match match = room.match();
    Round<?> round = match == null ? null : match.round();
    return round == null
        ? new ReportedMoment(null, null, null, List.of())
        : new ReportedMoment(
            match.evening(), match.roundIndex(), round.type().id(), round.entriesInPlay(player));
  }

  /** Whether this round is still being played there, so that its answers are still a secret. */
  public boolean isStillPlayedIn(Room room) {
    Match match = room.match();
    return room.phase() == RoomPhase.ROUND
        && match != null
        && roundIndex != null
        && match.roundIndex() == roundIndex
        && Objects.equals(match.evening(), evening);
  }
}
