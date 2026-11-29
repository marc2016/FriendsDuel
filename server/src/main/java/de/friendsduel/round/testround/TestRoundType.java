package de.friendsduel.round.testround;

import de.friendsduel.round.RoundType;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnBooleanProperty("friendsduel.test-round.enabled")
class TestRoundType implements RoundType<TestRoundSettings> {

  @Override
  public String id() {
    return "testRound";
  }

  @Override
  public String name() {
    return "Testrunde";
  }

  @Override
  public TestRoundSettings defaultSettings() {
    return new TestRoundSettings(10);
  }

  @Override
  public Class<TestRoundSettings> settingsType() {
    return TestRoundSettings.class;
  }

  @Override
  public Record start(TestRoundSettings settings) {
    return new TestRound(settings.points());
  }
}
