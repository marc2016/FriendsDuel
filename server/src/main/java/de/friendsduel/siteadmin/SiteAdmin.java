package de.friendsduel.siteadmin;

import de.friendsduel.account.Account;
import java.util.UUID;
import org.jspecify.annotations.Nullable;

/** Who uses the admin area: a super admin with an account, or whoever knows the secret. */
public record SiteAdmin(@Nullable UUID account, @Nullable String username) {

  public static final SiteAdmin WITH_SECRET = new SiteAdmin(null, null);

  public static SiteAdmin of(Account account) {
    return new SiteAdmin(account.id(), account.username());
  }

  public boolean is(Account other) {
    return other.id().equals(account);
  }

  public String name() {
    return username == null ? "Geheimnis" : username;
  }
}
