package de.friendsduel.connection;

import static org.mockito.Mockito.after;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import de.friendsduel.room.RoomRegistry;
import org.junit.jupiter.api.Test;

class SiteAdminsTest {

  @Test
  void withoutASignedInSiteAdminAChangeOfARoomTakesNoOverview() {
    RoomRegistry rooms = mock(RoomRegistry.class);
    try (var siteAdmins = new SiteAdmins(rooms, mock(Participants.class))) {
      siteAdmins.roomsChanged();

      verify(rooms, after(300).never()).all();
    }
  }
}
