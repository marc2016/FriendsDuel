package de.friendsduel.connection;

import static java.util.concurrent.TimeUnit.SECONDS;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.awaitility.Awaitility.await;
import static org.mockito.Mockito.after;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import de.friendsduel.account.Accounts;
import de.friendsduel.room.RoomRegistry;
import de.friendsduel.siteadmin.SiteAdmin;
import de.friendsduel.siteadmin.SiteAdminKeys;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.web.socket.WebSocketSession;

@ExtendWith(OutputCaptureExtension.class)
class SiteAdminsTest {

  @Test
  void withoutASignedInSiteAdminAChangeOfARoomTakesNoOverview() {
    RoomRegistry rooms = mock(RoomRegistry.class);
    try (var siteAdmins =
        new SiteAdmins(
            rooms, mock(Participants.class), mock(Accounts.class), mock(SiteAdminKeys.class))) {
      siteAdmins.roomsChanged();

      verify(rooms, after(300).never()).all();
    }
  }

  @Test
  void aChangeOfARoomWhileTheServerShutsDownDoesNotFail() {
    var siteAdmins =
        new SiteAdmins(
            mock(RoomRegistry.class),
            mock(Participants.class),
            mock(Accounts.class),
            mock(SiteAdminKeys.class));
    siteAdmins.signIn(mock(WebSocketSession.class), SiteAdmin.WITH_SECRET);
    siteAdmins.close();

    assertThatCode(siteAdmins::roomsChanged).doesNotThrowAnyException();
  }

  @Test
  void anOverviewThatCannotBeSentIsLogged(CapturedOutput output) {
    RoomRegistry rooms = mock(RoomRegistry.class);
    when(rooms.all()).thenThrow(new IllegalStateException("rooms could not be read"));
    try (var siteAdmins =
        new SiteAdmins(
            rooms, mock(Participants.class), mock(Accounts.class), mock(SiteAdminKeys.class))) {
      siteAdmins.signIn(mock(WebSocketSession.class), SiteAdmin.WITH_SECRET);

      await()
          .atMost(5, SECONDS)
          .until(() ->
              output.getOut().contains("ERROR")
                  && output.getOut().contains(SiteAdmins.class.getName())
                  && output.getOut().contains("rooms could not be read"));
    }
  }
}
