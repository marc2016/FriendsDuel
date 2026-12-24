package de.friendsduel.connection;

import de.friendsduel.account.Accounts;
import de.friendsduel.protocol.ServerStatusView;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.storage.DatabaseSize;
import java.time.Clock;
import java.time.Instant;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
class ServerStatus {

  private final String version;
  private final Instant startedAt;
  private final RoomRegistry rooms;
  private final Accounts accounts;
  private final DatabaseSize databaseSize;

  ServerStatus(
      @Value("${friendsduel.version:}") String version,
      Clock clock,
      RoomRegistry rooms,
      Accounts accounts,
      DatabaseSize databaseSize) {
    this.version = version.isBlank() ? "Entwicklung" : version;
    this.startedAt = clock.instant();
    this.rooms = rooms;
    this.accounts = accounts;
    this.databaseSize = databaseSize;
  }

  ServerStatusView view() {
    Optional<Long> databaseBytes = databaseSize.inBytes();
    var open = rooms.all();
    return new ServerStatusView(
        version,
        startedAt.toEpochMilli(),
        databaseBytes.orElse(null),
        open.size(),
        (int)
            open.stream()
                .flatMap(room -> room.players().stream())
                .filter(player -> player.connected() && player.isHuman())
                .count(),
        databaseBytes.isPresent() ? accounts.count() : null);
  }
}
