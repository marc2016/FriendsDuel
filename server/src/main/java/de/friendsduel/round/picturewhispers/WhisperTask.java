package de.friendsduel.round.picturewhispers;

/**
 * The chain a player works on in a pass, by its index, and what they have drawn or typed so far.
 */
record WhisperTask(int chain, WhisperStep draft, boolean done) {

  WhisperTask withDraft(WhisperStep changed) {
    return new WhisperTask(chain, changed, done);
  }

  WhisperTask finished() {
    return new WhisperTask(chain, draft, true);
  }
}
