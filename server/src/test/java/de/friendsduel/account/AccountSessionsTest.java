package de.friendsduel.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import de.friendsduel.ArtificialTime;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Set;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.socket.WebSocketSession;

class AccountSessionsTest {

  private final ArtificialTime time = new ArtificialTime();
  private final InMemoryAccountStore store = new InMemoryAccountStore();
  private final AccountSessions sessions = new AccountSessions(store, time);
  private final Account marc =
      Account.registered(
          "marc_l",
          "geheim12",
          new BCryptPasswordEncoder(4),
          Instant.parse("2026-12-06T20:00:00Z"));

  @Test
  void theSignInKeyOfOneConnectionSignsInAnotherConnectionToTheSameAccount() {
    store.addIfUsernameFree(marc);
    String signInKey = sessions.signIn(mock(WebSocketSession.class), marc).signInKey();

    assertThat(sessions.resume(mock(WebSocketSession.class), signInKey)).contains(marc);
  }

  @Test
  void onlyTheSha256HashOfASignInKeyIsStored() throws Exception {
    store.addIfUsernameFree(marc);

    String signInKey = sessions.signIn(mock(WebSocketSession.class), marc).signInKey();

    String hash =
        HexFormat.of()
            .formatHex(
                MessageDigest.getInstance("SHA-256")
                    .digest(signInKey.getBytes(StandardCharsets.UTF_8)));
    assertThat(store.withSignInKey(signInKey, time.instant())).isEmpty();
    assertThat(store.withSignInKey(hash, time.instant())).contains(marc);
  }

  @Test
  void aSignInKeyNotUsedForNinetyDaysExpires() {
    store.addIfUsernameFree(marc);
    String signInKey = sessions.signIn(mock(WebSocketSession.class), marc).signInKey();

    time.advanceBy(Duration.ofDays(90));

    assertThat(sessions.resume(mock(WebSocketSession.class), signInKey)).isEmpty();
  }

  @Test
  void eachUseOfASignInKeyStartsItsTimeAnew() {
    store.addIfUsernameFree(marc);
    String signInKey = sessions.signIn(mock(WebSocketSession.class), marc).signInKey();
    time.advanceBy(Duration.ofDays(89));
    sessions.resume(mock(WebSocketSession.class), signInKey);

    time.advanceBy(Duration.ofDays(89));

    assertThat(sessions.resume(mock(WebSocketSession.class), signInKey)).contains(marc);
  }

  @Test
  void signingOutEndsTheSignInKeyOfTheConnection() {
    store.addIfUsernameFree(marc);
    var phone = mock(WebSocketSession.class);
    String signInKey = sessions.signIn(phone, marc).signInKey();

    sessions.signOut(phone);

    assertThat(sessions.resume(mock(WebSocketSession.class), signInKey)).isEmpty();
  }

  @Test
  void signingOutOnAConnectionThatResumedTheAccountEndsTheSignInKey() {
    store.addIfUsernameFree(marc);
    String signInKey = sessions.signIn(mock(WebSocketSession.class), marc).signInKey();
    var reopenedPhone = mock(WebSocketSession.class);
    sessions.resume(reopenedPhone, signInKey);

    sessions.signOut(reopenedPhone);

    assertThat(sessions.resume(mock(WebSocketSession.class), signInKey)).isEmpty();
  }

  @Test
  void aClosedConnectionLeavesItsSignInKeyValid() {
    store.addIfUsernameFree(marc);
    var phone = mock(WebSocketSession.class);
    String signInKey = sessions.signIn(phone, marc).signInKey();

    sessions.forget(phone);
    sessions.signOut(phone);

    assertThat(sessions.resume(mock(WebSocketSession.class), signInKey)).contains(marc);
  }

  @Test
  void aMissingSignInKeyLeadsToNoAccount() {
    assertThat(sessions.resume(mock(WebSocketSession.class), null)).isEmpty();
  }

  @Test
  void signingInAgainOnTheSameConnectionEndsItsEarlierSignInKey() {
    store.addIfUsernameFree(marc);
    var phone = mock(WebSocketSession.class);
    String earlierKey = sessions.signIn(phone, marc).signInKey();

    sessions.signIn(phone, marc);

    assertThat(sessions.resume(mock(WebSocketSession.class), earlierKey)).isEmpty();
  }

  @Test
  void signingOutEndsTheSignInOfEveryConnectionUsingTheSameKeyAndReportsTheOthers() {
    store.addIfUsernameFree(marc);
    var phone = mock(WebSocketSession.class);
    var secondTab = mock(WebSocketSession.class);
    String signInKey = sessions.signIn(phone, marc).signInKey();
    sessions.resume(secondTab, signInKey);

    Set<WebSocketSession> signedOutElsewhere = sessions.signOut(phone);

    assertThat(signedOutElsewhere).containsExactly(secondTab);
    assertThat(sessions.signOut(secondTab)).isEmpty();
    assertThat(sessions.signOut(phone)).isEmpty();
  }

  @Test
  void signingInAgainReportsTheOtherConnectionsSignedOutWithTheEarlierKey() {
    store.addIfUsernameFree(marc);
    var phone = mock(WebSocketSession.class);
    var secondTab = mock(WebSocketSession.class);
    sessions.resume(secondTab, sessions.signIn(phone, marc).signInKey());

    var signIn = sessions.signIn(phone, marc);

    assertThat(signIn.signedOutElsewhere()).containsExactly(secondTab);
  }

  @Test
  void signingOutEverywhereElseEndsEveryOtherSignInKeyOfTheAccountButKeepsTheOwnConnection() {
    store.addIfUsernameFree(marc);
    var phone = mock(WebSocketSession.class);
    var laptop = mock(WebSocketSession.class);
    sessions.signIn(phone, marc);
    String keyOfTheLaptop = sessions.signIn(laptop, marc).signInKey();

    Set<WebSocketSession> signedOut = sessions.signOutEverywhereElse(phone, marc.id());

    assertThat(signedOut).containsExactly(laptop);
    assertThat(sessions.signedInAccount(phone)).contains(marc);
    assertThat(sessions.signedInAccount(laptop)).isEmpty();
    assertThat(sessions.resume(mock(WebSocketSession.class), keyOfTheLaptop)).isEmpty();
  }

  @Test
  void signingOutEverywhereEndsEverySignInKeyOfTheAccount() {
    store.addIfUsernameFree(marc);
    var phone = mock(WebSocketSession.class);
    var laptop = mock(WebSocketSession.class);
    sessions.signIn(phone, marc);
    sessions.signIn(laptop, marc);

    Set<WebSocketSession> signedOut = sessions.signOutEverywhere(marc.id());

    assertThat(signedOut).containsExactlyInAnyOrder(phone, laptop);
    assertThat(sessions.signedInAccount(phone)).isEmpty();
    assertThat(sessions.signedInAccount(laptop)).isEmpty();
  }
}
