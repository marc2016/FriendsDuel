package de.friendsduel.round;

public interface RoundType<S extends Record> {

  String id();

  String name();

  S defaultSettings();

  Class<S> settingsType();

  Record start(S settings);
}
