package de.friendsduel.storage;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;

class KeptForAWhileTest {

  private final AtomicInteger reads = new AtomicInteger();

  @Test
  void readsOnceWhileTheValueIsKept() {
    var kept = new KeptForAWhile<>(reads::incrementAndGet, Duration.ofHours(1));

    assertThat(kept.value()).isEqualTo(1);
    assertThat(kept.value()).isEqualTo(1);
    assertThat(reads).hasValue(1);
  }

  @Test
  void readsAgainOnceTheValueIsTooOld() throws Exception {
    var kept = new KeptForAWhile<>(reads::incrementAndGet, Duration.ofMillis(5));

    assertThat(kept.value()).isEqualTo(1);
    Thread.sleep(10);

    assertThat(kept.value()).isEqualTo(2);
  }

  @Test
  void keepsNothingForNoTime() {
    var kept = new KeptForAWhile<>(reads::incrementAndGet, Duration.ZERO);

    kept.value();

    assertThat(kept.value()).isEqualTo(2);
  }
}
