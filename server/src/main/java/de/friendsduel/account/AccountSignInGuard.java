package de.friendsduel.account;

import de.friendsduel.signin.FailedSignIns;
import java.time.Clock;
import org.springframework.stereotype.Component;

@Component
public class AccountSignInGuard {

  private final FailedSignIns failedSignIns;

  public AccountSignInGuard(Clock clock) {
    this.failedSignIns = new FailedSignIns(clock);
  }

  void requireNotLocked(String origin) {
    failedSignIns.requireNotLocked(origin);
  }

  void failed(String origin) {
    failedSignIns.failed(origin);
  }

  void succeeded(String origin) {
    failedSignIns.succeeded(origin);
  }
}
