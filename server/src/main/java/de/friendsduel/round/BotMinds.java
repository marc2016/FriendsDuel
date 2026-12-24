package de.friendsduel.round;

/** The language models behind thinking bots: that of the site and those of single rooms. */
public interface BotMinds {

  /** The mind for bots outside a room, set up by the site admin. */
  BotMind ofSite();

  /** The mind for the bots of a room: that of its admin if there is one, else that of the site. */
  BotMind ofRoom(String roomCode);

  BotMinds NONE =
      new BotMinds() {
        @Override
        public BotMind ofSite() {
          return BotMind.NONE;
        }

        @Override
        public BotMind ofRoom(String roomCode) {
          return BotMind.NONE;
        }
      };
}
