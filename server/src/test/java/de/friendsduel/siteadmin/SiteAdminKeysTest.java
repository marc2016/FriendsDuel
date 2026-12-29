package de.friendsduel.siteadmin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import de.friendsduel.ArtificialTime;
import de.friendsduel.storage.SiteAdminKeyStore;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.dao.DataAccessResourceFailureException;

class SiteAdminKeysTest {

  private final SiteAdminKeyStore store = mock(SiteAdminKeyStore.class);

  @Test
  void aKeyLetsInOnlyAsLongAsTheSecretIsTheSame() {
    String key = keysWith("Sesam öffne dich").issueTo(SiteAdmin.WITH_SECRET).orElseThrow();
    var hash = ArgumentCaptor.forClass(String.class);
    verify(store).add(hash.capture(), eq(SiteAdmin.WITH_SECRET), any());
    when(store.withKey(eq(hash.getValue()), any())).thenReturn(Optional.of(SiteAdmin.WITH_SECRET));

    assertThat(hash.getValue()).doesNotContain(key);
    assertThat(keysWith("Sesam öffne dich").resume(key)).contains(SiteAdmin.WITH_SECRET);
    assertThat(keysWith("ein neues Geheimnis").resume(key)).isEmpty();
  }

  @Test
  void withoutASecretNoKeyLetsIn() {
    when(store.withKey(any(), any())).thenReturn(Optional.of(SiteAdmin.WITH_SECRET));

    assertThat(keysWith("").resume("key")).isEmpty();
  }

  @Test
  void signingInWorksWithoutAKeyWhileTheDatabaseIsAway() {
    doThrow(new DataAccessResourceFailureException("away")).when(store).add(any(), any(), any());

    assertThat(keysWith("Sesam öffne dich").issueTo(SiteAdmin.WITH_SECRET)).isEmpty();
  }

  private SiteAdminKeys keysWith(String secret) {
    return new SiteAdminKeys(store, new ArtificialTime(), secret);
  }
}
