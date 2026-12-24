package de.friendsduel.round;

import de.friendsduel.room.PlaylistEntry;

@FunctionalInterface
public interface RoundStarter {

  Round<?> start(PlaylistEntry entry, RoundStart start);

  /** Whether bots take part in rounds of this type; those that cannot sit the round out. */
  default boolean botsCanPlay(String roundTypeId) {
    return false;
  }

  /** Whether thinking bots take part in rounds of this type, see {@link BotMind}. */
  default boolean thinkingBotsCanPlay(String roundTypeId) {
    return botsCanPlay(roundTypeId);
  }

  /** Whether thinking bots take part in this very round, with its settings. */
  default boolean thinkingBotsCanPlay(PlaylistEntry entry) {
    return thinkingBotsCanPlay(entry.roundType());
  }
}
