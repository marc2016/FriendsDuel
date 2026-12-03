package de.friendsduel.round;

import java.util.Map;

@FunctionalInterface
public interface SettingsValidator {

  Map<String, Object> validSettings(String roundTypeId, Map<String, Object> settings);
}
