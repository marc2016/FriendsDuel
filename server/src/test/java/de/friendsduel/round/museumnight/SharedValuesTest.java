package de.friendsduel.round.museumnight;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import de.friendsduel.room.Nickname;
import java.io.InputStream;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

/** The web draws and walks with the same values; its museum.test.ts reads the same file. */
class SharedValuesTest {

  record CameraValues(double reach, double halfAngle) {}

  record TorchValues(double glow, double halfAngle, List<Double> reaches) {}

  record Values(
      double guardPace,
      List<Double> sneakerPaces,
      double pictureReach,
      CameraValues camera,
      TorchValues torch) {}

  @Test
  void theRulesHaveTheValuesTheWebKnows() throws Exception {
    Values values;
    try (InputStream file = getClass().getResourceAsStream("/museum/values.json")) {
      values = JsonMapper.builder().build().readValue(file, Values.class);
    }

    assertThat(MuseumNightRules.PACE_OF_A_GUARD).isEqualTo(values.guardPace());
    for (int carried = 0; carried <= MuseumNightRules.MOST_CARRIED; carried++) {
      assertThat(MuseumNightRules.paceOfASneaker(carried))
          .isEqualTo(values.sneakerPaces().get(carried), within(1e-9));
    }
    assertThat(MuseumNightRules.PICTURE_REACH).isEqualTo(values.pictureReach());
    Light camera = Light.of(Camera.at(0));
    assertThat(camera.reach()).isEqualTo(values.camera().reach());
    assertThat(camera.halfAngle()).isEqualTo(values.camera().halfAngle());
    Figure guard = MuseumNight.guardAt(0, new Nickname("Dennis"), Instant.EPOCH);
    for (int guards = 1; guards <= values.torch().reaches().size(); guards++) {
      Light torch = Light.of(guard, guards);
      assertThat(torch.reach()).isEqualTo(values.torch().reaches().get(guards - 1));
      assertThat(torch.halfAngle()).isEqualTo(values.torch().halfAngle());
      assertThat(torch.glow()).isEqualTo(values.torch().glow());
    }
  }
}
