package de.friendsduel.signin;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.ArtificialTime;
import java.time.Duration;
import org.junit.jupiter.api.Test;

class FailedSignInsTest {

  private final ArtificialTime time = new ArtificialTime();
  private final FailedSignIns failedSignIns = new FailedSignIns(time);

  @Test
  void forgetsAnOriginOnceItsLockIsOver() {
    for (int attempt = 0; attempt < 5; attempt++) {
      failedSignIns.failed("203.0.113.1");
    }
    time.advanceBy(Duration.ofMinutes(5));

    failedSignIns.requireNotLocked("203.0.113.2");

    assertThat(failedSignIns.rememberedOrigins()).isZero();
  }
}
